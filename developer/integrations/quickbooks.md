# QuickBooks Online Integration — Technical Reference

For developers maintaining or extending the integration. The user guide is
[quickbooks.md](../../guide/integrations/quickbooks).

---

## Overview

A self-contained module in `modules/QuickBooks`, built like `modules/WooCommerce`. It loads
only when `modules/QuickBooks/QuickBooksServiceProvider.php` exists
(`bootstrap/providers.php`). There is no Intuit SDK: the client is Laravel `Http`.

Core touch points, and the only ones:

| File                            | Why                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------- |
| `bootstrap/providers.php`       | Registers the provider behind a `file_exists` guard                             |
| `phpunit.xml`, `tests/Pest.php` | Add `modules/QuickBooks/tests/Feature` to the suite                             |
| `resources/js/app.js`           | Resolves `QuickBooks::Settings/…` pages from `modules/*/resources/js/Pages`     |
| `resources/views/app.blade.php` | `@vite` maps `Module::Path` to `modules/{Module}/resources/js/Pages/{Path}.vue` |
| `resources/js/Core/menus.js`    | **Third-Party Integrations ▸ QuickBooks** menu entry (`settings` permission)    |

Decisions that shape the code:

- One way. The app is the source of truth; nothing is read back except lists for dropdowns.
- Scope: sales, customer payments, sale and purchase returns, purchases, supplier payments,
  expenses and incomes.
- Two posting modes: per transaction, or a daily-summary journal entry per store per day.
- Tax handled for every region: US (automated sales tax or not) vs TaxCode regions.
- Each install uses its own Intuit app credentials.
- Nothing dated before `sync_from` is ever sent.
- Default currency only.

---

## Schema

Migrations in `modules/QuickBooks/Database/migrations`.

### `quickbooks_connections`

A single row (`QboConnection::current()` takes the oldest, or returns an unsaved default).

| Column                                                          | Notes                                                                              |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `client_id`, `client_secret`                                    | `encrypted`, hidden                                                                |
| `sandbox`                                                       | Picks `sandbox-quickbooks.api.intuit.com` vs `quickbooks.api.intuit.com`           |
| `realm_id`, `company_name`, `country`, `automated_sales_tax`    | From `RefreshCompanyInfo` (CompanyInfo + `Preferences.TaxPrefs.PartnerTaxEnabled`) |
| `access_token`, `refresh_token` + `*_expires_at`                | `encrypted`, hidden                                                                |
| `oauth_state`, `oauth_state_expires_at`                         | sha256 of the single-use nonce, 15 min                                             |
| `connected_at`, `reconnect_required`                            | `reconnect_required` is set when a refresh is refused                              |
| `failure_notified_at`                                           | Alert throttle (3rd migration)                                                     |
| `enabled`, `sync_mode` (`transaction`/`summary`), `sync_from`   |                                                                                    |
| `sync_sales`, `sync_returns`, `sync_purchases`, `sync_expenses` | Flags; incomes ride on `sync_expenses`                                             |
| `item_type` (`non_inventory`/`inventory`)                       |                                                                                    |
| `rounding_mode` (`fail`/`adjust`)                               |                                                                                    |
| `class_tracking` (`none`/`class`/`department`)                  |                                                                                    |
| `accounts`                                                      | JSON, role → QBO account id; roles in `QboConnection::ACCOUNTS`                    |

Gates: `hasCredentials()` → `isConnected()` (+ realm, refresh token, not
`reconnect_required`) → `isActive()` (+ `enabled`). `postsTransaction($flag, $date)` and
`postsSummary($flag, $date)` add the mode, the flag and the `sync_from` check.

Account roles: `income`, `cogs`, `asset`, `deposit`, `gift_card`, `shipping`,
`other_income`, `tax_payable`, `rounding`, `expense`.

### `quickbooks_mappings`

Local record or setting ↔ QBO entity. Unique `(local_type, local_key)`; indexed
`(qbo_type, qbo_id)`. `local_key` is a model id, or a value for settings (a payment method
name, a tax key). `sync_token` is the last SyncToken we saw; `hash` is sha256 of the last
payload sent, used to skip no-op writes (null for adopted entities, so the first real change
always writes).

| `local_type`                                                         | Kind                                                       |
| -------------------------------------------------------------------- | ---------------------------------------------------------- |
| `tax`, `payment_method`, `account`, `store`, `expense_category`      | Manual (`MANUAL_TYPES`, Mappings page)                     |
| `customer`, `supplier`, `product`                                    | List entities, created on demand                           |
| `system_item`                                                        | `gift_card`, `shipping`, `rounding`, `other` Service items |
| `sale`, `payment`, `sale_return`, `return_refund`                    | Sales-side documents                                       |
| `purchase`, `supplier_payment`, `purchase_return`, `purchase_refund` | Purchase-side documents                                    |
| `expense`, `income`, `daily_summary`                                 | Other documents                                            |

Tax keys (`QboMapping::taxKey`): `none`, `<id>`, or sorted `<id>+<id>` for lines with
several taxes.

### `quickbooks_syncs`

The queue. Morph `syncable`, `action` (`save`/`delete`), `status`
(`pending`/`synced`/`failed`/`skipped`), `attempts`, `request_id` (uuid), `qbo_type`,
`qbo_id`, `last_error`, `available_at`, `synced_at`. Indexed `(status, available_at)`.

`QboSync::queue($record, $action, $delay)` folds repeated changes into the latest
pending/failed row and gives it a fresh `request_id`. `retry()` does the same for a finished
row.

### `quickbooks_logs`

Append-only. `action` (`connect`, `disconnect`, `token_refresh`, `connection_test`,
`settings`, `sync`, `backfill`, or the entity endpoint such as `invoice`), `status`,
`method`, `endpoint`, `http_status`, `intuit_tid`, `qbo_type`, `qbo_id`, nullable morph
`syncable`, `message`, `context` (request body, response), `user_id`.

### `quickbooks_daily_summaries`

One row per `(store_id, date)` (unique). `totals` JSON holds per-kind counts and journal
totals from the last post. The row is the `syncable` for summary syncs.

---

## Connection and OAuth

`Tec\QuickBooksOAuth` implements Intuit OAuth 2.0 (scope `com.intuit.quickbooks.accounting`).

- **Authorize:** `connect` (Super Admin only) stores `sha256(nonce)` with a 15-minute expiry
  and redirects (`Inertia::location`) to Intuit. `state` is
  `Crypt::encryptString({n: nonce, c: connection id, t: tenant id})`.
- **Callback** `GET /quickbooks/callback` (`quickbooks.callback`) has **no auth
  middleware**: the encrypted, single-use state proves who started the flow, so SaaS can
  serve it from the central domain (and must switch tenant from `t`).
  `consumeState()` clears the nonce whether or not it matched. A different `realmId` from
  the stored one calls `forgetCompany()` (tokens, company, **all mappings**). Then code
  exchange and `RefreshCompanyInfo`.
- **Access token:** reused until 5 minutes before expiry. **Refresh tokens rotate and a spent
  one is dead**, so refresh runs in a transaction with the connection row
  `lockForUpdate()`; a second worker waits, sees the token was replaced, and reuses it.
  On a 400/401 from the token endpoint, `reconnect_required` is written **outside** the
  transaction (which rolls back with the exception), logged, and
  `QuickBooksAlertNotification::reconnectRequired()` is sent.
- **API 401:** the client retries once with a forced refresh, passing the rejected token so
  a token another worker already rotated is reused.
- **Revoke:** on `disconnect` and on credential/environment change. `disconnect` keeps
  `realm_id` and mappings so reconnecting the same company continues; changing `client_id`
  or `sandbox` calls `forgetCompany()` and turns the sync off.

Only a Super Admin can save credentials (`SaveCredentialsRequest::authorize`), connect or
disconnect. Credentials and tokens never reach the browser (`has_client_id`,
`has_client_secret` only).

---

## API client

`Tec\QuickBooksClient` wraps the v3 Accounting API.

- Pinned `minorversion = 75`, 60 s timeout, bearer token.
- `query()` / `queryAll()` page by 1000; `findBy()` escapes values (`escape()`).
- `save($entity, $payload, $requestId)` creates, or updates when the payload has `Id`,
  `SyncToken`, `sparse: true`.
- `operation($entity, 'void'|'delete', $id, $syncToken)`.
- Every POST success and every failure is logged. Failures become `QuickBooksException`
  with `status`, `body`, `errorCode` (`Fault.Error[0].code`) and `intuitTid`.
- `isRetryable()`: no status (connection error), 429, or ≥ 500.

Intuit error codes handled:

| Code   | Constant                     | Handling                                                 |
| ------ | ---------------------------- | -------------------------------------------------------- |
| `5010` | `STALE_OBJECT`               | Re-read the entity, retry with its SyncToken (ours wins) |
| `6240` | `DUPLICATE_NAME`             | Entities: retry with a suffix from `uniqueSuffix()`      |
| `610`  | `OBJECT_NOT_FOUND` (private) | Update → create again; void/delete → treat as done       |

### Idempotency

`quickbooks_syncs.request_id` is sent as Intuit's `requestid`, so a retry after a timeout
returns the original result instead of creating a duplicate. Intuit replays the **first**
response for a repeated id, including a failure, so manual retry and re-queueing generate a
new uuid. Secondary writes in the same sync derive their own ids:

| Suffix | Used for                                                |
| ------ | ------------------------------------------------------- |
| `-2`   | Retry after a stale SyncToken or duplicate name         |
| `-r`   | Voiding the old document when the document type changes |
| `-a`   | Re-save with a rounding line after the totals check     |
| `-n`   | Re-create after the document was deleted in QBO         |
| `-p`   | Voiding a payment now carried by a sales receipt        |
| `-j`   | Sale return's refund journal entry                      |
| `-d`   | Purchase return's supplier refund deposit               |

---

## Sync pipeline

```
model event ─▶ QboSync::queue() ─▶ SyncRecord job (delayed, afterCommit)
                     │                         │
                     └─ quickbooks:sync ───────┴─▶ Syncer::run() ─▶ Pusher::push()/remove()
                        (every 5 min, ProcessQueue)
```

### Listeners (`QuickBooksServiceProvider`)

**List entities** (`WATCHED`): `Customer`, `Supplier`, `Product` (and
`Modules\Shop\Models\Product`, since Eloquent fires events under the concrete class). On
`saved`, a push is queued **only if already mapped** and a watched field changed
(`wasChanged`, which is false on insert). `deleted` queues a deactivate, `restored` a save.
New ones are created on demand by the transaction that first needs them.

> Don't use `wasRecentlyCreated` in a `saved` listener: it stays true on the instance, so
> later updates on the same instance are missed.

**Transactions**: `Sale`, `Purchase`, `Expense`, `Income`, `Payment` (by `payment_for`:
Customer → `payment`/`sync_sales`, Supplier → `supplier_payment`/`sync_purchases`),
`ReturnOrder` (by `type`: Sale/Purchase → `sync_returns`). On `saved`/`restored`/`deleted`:

1. `touchSummaries()` — in summary mode, queue the record's store-day, and the original
   store-day when the date or store changed (`getRawOriginal`). `postableAt()`: today or
   later → 00:10 tomorrow (app timezone); a past day → 1 minute.
2. In transaction mode, queue when the record is already mapped (so edits and deletes
   follow) or when it should be posted, with a **10 s delay**
   (`available_at` and job delay), after commit, so items and payments are saved first.
3. A customer payment also re-queues its sale, since it can turn a receipt into an invoice
   or back.

Repair and import paths that call `Sale::create` without a transaction still work: with a
`sync` queue driver the job returns early (the row isn't due yet) and `quickbooks:sync`
picks it up.

### `Syncer::run()`

1. Skips non-pending rows. Loads the record through `Records::find` (see traps).
2. `pusherFor()` picks the pusher. Missing record or no pusher → `skipped`.
3. `delete` action or a trashed record → `remove()`, else `push()`.
4. `SkipSync` → `skipped` with the reason. Success → `synced` with `qbo_type`/`qbo_id`.
5. Other exceptions: retryable and `attempts < MAX_ATTEMPTS (5)` → stays `pending`,
   `available_at = now + 2^attempts minutes`. Otherwise `failed` and
   `QuickBooksAlertNotification::syncFailed()` (throttled, and not while a reconnect is
   required).

`ProcessQueue::execute($limit)` runs due pending rows oldest first and stops the run as soon
as `reconnect_required` flips.

---

## Pushers

All implement `Tec\Pusher` (`push`, `remove`).

### Entities (`Tec\Entities`)

`EntityPusher` base: `ensure()` returns the mapped id or pushes. Create path **adopts** an
existing QBO record with the same name unless another local row already maps it; a
`6240` (name used by another entity type) retries with a suffix. Updates are sparse; a
`610` on update deletes the mapping and creates again. `remove()` sets `Active: false` (QBO
never deletes list entities). Names are cleaned (`:` and whitespace runs collapse).

| Pusher           | Entity   | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CustomerPusher` | Customer | `PartyPayload` shared with vendors                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `VendorPusher`   | Vendor   |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ItemPusher`     | Item     | Type: `Service` for service products; `Inventory` for Standard, stock-tracked products when `item_type = inventory`; else `NonInventory`. `IncomeAccountRef` = `income`; `ExpenseAccountRef` = `cogs` (required except for Service); `AssetAccountRef` = `asset` for inventory. Create-only: `Type`, and for inventory `TrackQtyOnHand`, `QtyOnHand` (balance at end of the day before `sync_from`, min 0) and `InvStartDate`. Updates never send `Type` or `QtyOnHand`. Name max 100, suffix `(P{id})`. |

`Tec\Documents\SystemItems` owns the Service items **Gift Card** (`gift_card` account),
**Shipping** (`shipping`, else `income`), **Rounding Adjustment** (`rounding`) and **Other
Sales** (`income`). An existing item of that name is adopted as is; items created here
follow later account-setting changes (tracked in the mapping `hash`).

### Documents (`Tec\Documents`)

`TransactionPusher` base:

- `save()` — if the mapped document has a different type, void/delete it first; skip when
  the payload hash is unchanged; write; then, when an expected total is given,
  `reconcile()` compares QBO's `TotalAmt` with ours.
- **Totals:** a difference under 0.01 passes. Otherwise, with `rounding_mode = adjust` and
  `|diff| ≤ ROUNDING_LIMIT (1.00)`, a rounding line is added and the document saved again
  (`-a`); else a 422 "Totals differ…" failure.
- `balanceLines()` — before sending (only when the app's tax is used, i.e. US), closes a gap
  between lines + tax and the expected total with a rounding line. Covers legacy sales with
  order-level discount, tax or rounding; current sales have
  `grand_total = Σ item totals + shipping`.
- `remove()` voids `Invoice`, `SalesReceipt`, `Payment`, `RefundReceipt`, `BillPayment`;
  deletes everything else. `610` is treated as already gone.
- `skip()` removes any earlier post, then throws `SkipSync`. This is what makes a mode
  switch or a record moved before `sync_from` clean itself up.

`LineBuilder`: `SalesItemLineDetail` lines (net of tax; app discounts already in the
subtotal), `ItemBasedExpenseLineDetail` purchase lines, `AccountBasedExpenseLineDetail`
lines, charge lines on system items, `ClassRef` / `DepartmentRef` from store mappings,
`depositAccount($method)` (mapped method → `deposit`), `mappedAccount($accountId)` (mapped
app account → `deposit`). `Qty` + `UnitPrice` are sent only when they reproduce the line
amount exactly, since QBO rejects a mismatch. `DocNumber` is the reference cut to 21 chars;
`PrivateNote` is `":label :reference (SMA #:id)"`.

| Pusher                  | Local record                      | QBO                                                 |
| ----------------------- | --------------------------------- | --------------------------------------------------- |
| `SalePusher`            | Sale                              | `SalesReceipt` or `Invoice`                         |
| `PaymentPusher`         | Payment, `payment_for = Customer` | `Payment` linked to invoices                        |
| `SaleReturnPusher`      | ReturnOrder, `type = Sale`        | `RefundReceipt`, or `CreditMemo` (+ `JournalEntry`) |
| `PurchasePusher`        | Purchase, `status = Received`     | `Bill`                                              |
| `SupplierPaymentPusher` | Payment, `payment_for = Supplier` | `BillPayment` linked to bills                       |
| `PurchaseReturnPusher`  | ReturnOrder, `type = Purchase`    | `VendorCredit` (+ `Deposit`)                        |
| `ExpensePusher`         | Expense                           | `Purchase`                                          |
| `IncomePusher`          | Income                            | `Deposit`                                           |

**Sales.** `receiptPayment()`: exactly one non-gift-card payment, whose allocation to this
sale equals its full amount, allocated to no other sale, and which with gift cards covers
`grand_total`. Then `SalesReceipt` with `DepositToAccountRef` from the method mapping and
`PaymentRefNum`; the payment's own QBO Payment is voided (`-p`) before the save.
Otherwise `Invoice` with `DueDate`. When a receipt becomes an invoice, the non-gift-card
payments are re-queued. Expected total = `grand_total − gift card redemptions`.

**Gift cards are always lines, never payments.** Sold: a line on the Gift Card item (income
account = liability). Redeemed: a negative Gift Card line on the sale.

**Payments.** Skipped unless Customer, received, positive, not a gift card, and in scope.
Each allocated sale's document is pushed on demand; if it is a SalesReceipt the payment is
skipped ("Paid on the sales receipt…"). Lines link `Invoice` with the pivot amount;
`TotalAmt` is the full payment, so any unallocated remainder stays as customer credit.

**Sale returns.** The app always credits `grand_total` to the customer. Full refund
(`return_payment_amount ≥ grand_total`) → `RefundReceipt` paid from
`depositAccount(return_payment_method)`. No refund → `CreditMemo`. Partial → `CreditMemo`
plus a `JournalEntry` (`return_refund` mapping): debit Accounts Receivable with the customer
as `Entity`, credit the refund account. The JE is removed when the refund goes away.

**Purchases.** `Bill` with `ItemBasedExpenseLineDetail`. US: tax kept in the line cost, no
tax code (QBO US has no purchase tax). Elsewhere: net lines with the mapped tax code and
`GlobalTaxCalculation = TaxExcluded`. The rounding line goes to the `rounding` **account**
(`PurchaseDocumentPusher::roundingLine`). `DueDate` from the purchase.

**Supplier payments.** `BillPayment`; each purchase's bill is pushed on demand. No linked
synced bill → skipped (QBO has no unapplied bill payment). `PayType` from the mapped
account's QBO `AccountType`: `Credit Card` → `CreditCard` with `CCAccountRef`; else `Check`
with `BankAccountRef`.

**Purchase returns.** `VendorCredit`. A supplier refund is a `Deposit`
(`purchase_refund` mapping) whose line is Accounts Payable with
`Entity {value, type: Vendor}`.

**Expenses.** QBO `Purchase`: `AccountRef` = mapped app account (→ `deposit`),
`PaymentType` = `CreditCard` for card accounts else `Cash`, one account line to the mapped
expense category (→ `expense`), `EntityRef` vendor when the expense has a supplier.

**Incomes.** `Deposit` into the mapped app account (→ `deposit`), crediting `other_income`
(→ `income`), with the customer as entity when set; outside the US the line carries the
exempt tax code.

### Tax (`TaxResolver`)

| Company                 | Line                       | Transaction                                            |
| ----------------------- | -------------------------- | ------------------------------------------------------ |
| US, automated sales tax | `TaxCodeRef` `TAX` / `NON` | `TxnTaxDetail.TotalTax` = our tax (overrides AST)      |
| US, no AST              | `TaxCodeRef` `TAX` / `NON` | `TxnTaxDetail {TxnTaxCodeRef: mapped rate, TotalTax}`  |
| Everywhere else         | Mapped TaxCode by `taxKey` | `GlobalTaxCalculation = TaxExcluded`; QBO computes tax |

`usesAppTax()` is true for US companies. Outside the US the post-save totals check
(`ROUNDING_LIMIT`) is what catches a code mapped to a different rate. An unmapped key fails
with a 422 naming the tax; an unmapped `none` sends no code.

### Daily summary (`Tec\Summary`)

`SummaryPusher` (a `TransactionPusher`) builds one `JournalEntry` per `QboDailySummary`,
`DocNumber = SMA-{store_id|0}-{yyyymmdd}` (≤ 21 chars), with the store's `DepartmentRef` /
`ClassRef` on every line. `JournalBuilder` works in cents, nets per account + entity, and
refuses an unbalanced entry.

| Source           | Debit                                                           | Credit                                                                          |
| ---------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Sale items       | A/R (customer)                                                  | `income` / `gift_card`; tax → `tax_payable`; shipping → `shipping` (→ `income`) |
| Customer payment | method account (→ `deposit`)                                    | A/R (customer)                                                                  |
| Sale return      | `income`, `tax_payable`                                         | A/R (customer); refund: A/R ↔ refund account                                    |
| Purchase items   | `asset` (inventory items) or `cogs`; non-US tax → `tax_payable` | A/P (supplier)                                                                  |
| Supplier payment | A/P (supplier)                                                  | method account                                                                  |
| Purchase return  | A/P (supplier); refund: refund account ↔ A/P                    | `asset`/`cogs`, `tax_payable`                                                   |
| Expense          | category account (→ `expense`)                                  | paid-from account (→ `deposit`)                                                 |
| Income           | paid-into account (→ `deposit`)                                 | `other_income` (→ `income`)                                                     |
| Inventory sold   | `cogs`                                                          | `asset`, by `total_cost`                                                        |

- A/R and A/P lines need an `Entity`; `CustomerPusher` / `VendorPusher` `ensure()` them, so
  a sale and its same-day payment net to zero per customer.
- A record whose lines don't add up to its total (legacy data) fails the summary unless
  rounding is `adjust` and the gap ≤ 1.00 per record.
- An empty day skips, which (via `skip()`) deletes the previously posted JE.
- Records already posted in transaction mode are removed by their own pusher's `skip()`
  when they next sync, so a mode switch does not double count.

### Backfill

`Tec\Actions\Backfill::execute($connection, $from, $to)` clamps `from` to `sync_from` and
`to` to today (app timezone). Transaction mode queues each unmapped record, in order:
received purchases, sales, received supplier payments, received customer payments (not gift
cards), sale returns, purchase returns, expenses, incomes. Summary mode queues each distinct
store-day. `quickbooks:backfill` runs it directly; the page dispatches `RunBackfill`, which
also runs `ProcessQueue(100)`.

---

## Records helper (traps)

`Tec\Records` exists because sync runs in queue workers with no session:

- The `OfStore`, `mine` and `customer_data` global scopes hide every row without a session
  (or scope to whoever triggered the job). Always load through `Records::query()`,
  `live()`, `find()` or `unscoped($relation)`.
- The app's `AppDate` cast returns display strings, not Carbon. Read dates with
  `Records::date($record, $column)` / `originalDate()`, which use the raw attribute.

Other traps:

- FormRequests run before the controller's `permissionAbility()`, so
  `SaveSettingsRequest` and `SaveMappingsRequest` check `can('settings')` themselves.
- Mappings are posted as lists of `{key, qbo_id}`, because payment method names can contain
  dots that array-key validation reads as nesting.
- Vite caches manifests per process: a test needing a custom manifest must use its own
  `useManifestFilename`.

---

## Routes and permissions

| Method | URI (`admin/integrations/quickbooks/…`) | Name                                     | Who            |
| ------ | --------------------------------------- | ---------------------------------------- | -------------- |
| GET    | `/`                                     | `settings.quickbooks`                    | settings       |
| GET    | `/settings`                             | `settings.quickbooks.settings`           | settings       |
| GET    | `/mappings`                             | `settings.quickbooks.mappings`           | settings       |
| GET    | `/queue`                                | `settings.quickbooks.queue`              | settings       |
| GET    | `/logs`                                 | `settings.quickbooks.logs`               | settings       |
| POST   | `/credentials`                          | `settings.quickbooks.credentials`        | Super Admin    |
| POST   | `/connect`                              | `settings.quickbooks.connect`            | Super Admin    |
| POST   | `/disconnect`                           | `settings.quickbooks.disconnect`         | Super Admin    |
| POST   | `/test`                                 | `settings.quickbooks.test`               | settings       |
| POST   | `/settings`                             | `settings.quickbooks.settings.store`     | settings       |
| POST   | `/mappings`                             | `settings.quickbooks.mappings.store`     | settings       |
| POST   | `/queue/process`                        | `settings.quickbooks.queue.process`      | settings       |
| POST   | `/queue/retry-failed`                   | `settings.quickbooks.queue.retry-failed` | settings       |
| POST   | `/queue/backfill`                       | `settings.quickbooks.queue.backfill`     | settings       |
| POST   | `/queue/{sync}/retry`                   | `settings.quickbooks.queue.retry`        | settings       |
| POST   | `/queue/{sync}/skip`                    | `settings.quickbooks.queue.skip`         | settings       |
| GET    | `quickbooks/callback`                   | `quickbooks.callback`                    | state-verified |

Credentials and connect are blocked on demo. The Settings and Mappings pages load QBO lists
(accounts, tax codes, classes, departments) as **deferred props**; a QBO error is shown in
place of the dropdowns instead of breaking the page.

`SaveSettingsRequest` requires: a connection and an `income` account to enable; `sync_from`
when enabled; `asset` for inventory items; `rounding` for `adjust`. Changing
`class_tracking` deletes the `store` mappings.

---

## Alerts

`Tec\QuickBooksAlertNotification` (database + mail) to active Super Admins:

- `failed` — on a final failure, at most once per `FAILURE_INTERVAL_HOURS` (6), tracked in
  `failure_notified_at`; links to the queue filtered by `failed`.
- `reconnect` — when a refresh is refused; links to the Connection tab.

---

## Scheduling and queues

| Command                         | When                                                   |
| ------------------------------- | ------------------------------------------------------ |
| `quickbooks:sync [--limit=300]` | every 5 minutes, `withoutOverlapping(30)`              |
| `quickbooks:prune-logs`         | daily; logs 90 days, synced/skipped queue rows 30 days |
| `quickbooks:backfill`           | manual                                                 |
| `qb:check-languages`            | manual; checks module translation files                |

Registered in `QuickBooksServiceProvider::registerSchedule()`.

Queued: `SyncRecord` (1 try; retries are the queue row's job, not the worker's),
`RunBackfill` (900 s timeout), `QuickBooksAlertNotification`.

## Tests

| File                                                       | Covers                                                                                                   |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `modules/QuickBooks/tests/Feature/ClientTest.php`          | Token, minor version, refresh and rotation, 401 retry, faults, retryability, escaping, paging            |
| `modules/QuickBooks/tests/Feature/OAuthTest.php`           | Consent URL, Super Admin only, callback, single-use/forged state, company switch, disconnect             |
| `modules/QuickBooks/tests/Feature/SettingsTest.php`        | Permissions, secrets, credential changes, settings validation, mappings, deferred lists, module manifest |
| `modules/QuickBooks/tests/Feature/EntitySyncTest.php`      | Customers, vendors, items, adoption, suffixes, stale tokens, listeners, backoff                          |
| `modules/QuickBooks/tests/Feature/TransactionSyncTest.php` | Invoices, receipts, payments, gift cards, edits, voids, tax by region, rounding, returns, queueing       |
| `modules/QuickBooks/tests/Feature/PurchaseSyncTest.php`    | Bills, bill payments, vendor credits, refunds, expenses, incomes                                         |
| `modules/QuickBooks/tests/Feature/SummarySyncTest.php`     | Daily journal entries, netting, inventory, legacy gaps, updates, deletes                                 |
| `modules/QuickBooks/tests/Feature/QueueTest.php`           | Queue page, retry, skip, sync now, backfill, alerts, reconnect stop, pruning                             |

All Intuit calls are faked with `Http::fake()`. Fixtures (`qboSale`, `qboPay`, `qboReturn`,
`qboPurchase`, `qboPaySupplier`, `qboPurchaseReturn`, `qboSync`, …) are in
`modules/QuickBooks/tests/Helpers.php`. Global helper names must stay unique across all
test files.

```bash
php artisan test --compact modules/QuickBooks/tests
```

### Not yet verified against a real QuickBooks company

Everything above is tested against faked responses only. Before relying on these, check them
in an Intuit sandbox:

- Voiding an invoice that has linked payments.
- A Service item whose income account is a liability (the Gift Card item).
- Sending `Qty` without `UnitPrice` when rounding makes them disagree.
- The `Entity {value, type: Vendor}` format on a Deposit line (supplier refunds).

### Known limitations

- One QuickBooks company per install.
- Default currency only.
- One way: nothing is imported from QuickBooks.
- Summary mode posts tax to a liability account, so QuickBooks' sales tax centre does not see
  it.
