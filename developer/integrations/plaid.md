# Plaid Banking — Technical Reference

For developers maintaining or extending the module. The user guide is [plaid.md](../../guide/integrations/plaid).

---

## Overview

A self-contained module in `modules/Plaid`, built like `modules/QuickBooks`. There is no Plaid
SDK: `Tec\PlaidClient` is Laravel `Http`. It loads when `module_active('plaid')` and the provider
file exists (`bootstrap/providers.php`), so it can be switched off in Manage Modules.

| Feature                       | Main classes                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| Keys, Link, items, accounts   | `Tec\Actions\{SaveKeys, LinkItem, LinkAccounts, RefreshAccounts, DisconnectItem}`                     |
| Bank feed (Plaid)             | `Tec\Actions\SyncTransactions`, `Tec\Jobs\SyncItem`, `Tec\Actions\HandleWebhook`                      |
| Bank feed (CSV statements)    | `Tec\Statements\*`                                                                                    |
| Matching, booking, rules      | `Tec\Matching\{Matcher, OpenRecords, Record}`, `Tec\Actions\{CreateFromLine, ApplyRule, SettleLines}` |
| Reconciliation                | `Tec\Reconciliation\{Reconciler, ReconciliationData, ReconciliationPdf, RecordLock}`                  |
| Live balance                  | `Tec\Actions\CheckBalances`, `Tec\BalanceData`                                                        |
| Payroll check                 | `Console\Commands\CheckPayrollDebits`, `Matcher::matchPayrollDebits()`                                |
| Pay by Bank (US)              | `Tec\PayByBank\{StartBankPayment, SyncTransferEvents, RefundBankPayment}`                             |
| Income verification (US)      | `Tec\Income\{IncomeVerifier, IncomeData}`, `Tec\Jobs\FetchIncomeReport`                               |
| Page data (web and Api alike) | `Tec\SettingsData`, `Tec\BankData`, `Tec\RuleData`, `Tec\Reconciliation\ReconciliationData`           |

Web controllers and the Api controllers (`modules/Api/Http/Controllers/V1/Integration/Plaid*`)
are thin and share these classes. Keep new logic in `Tec`, never in a controller.

Decisions that shape the code:

- Each install brings its own Plaid keys (one `plaid_connections` row via `PlaidConnection::current()`).
- A bank line uses the statement sign: money in is positive (Plaid's own sign is flipped on import).
- An app account's statement is the cash book. A line matches a record's **net** account entries
  on that account, on the record's own date.
- One bank account per app account (`plaid_accounts.account_id` unique).
- Statement accounts are `plaid_accounts` rows with no item; everything after import is shared.
- Pay by Bank and Plaid Check are US only and ignore the bank country list.

### Core touch points

| File                                                                  | Why                                                                                            |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `bootstrap/providers.php`                                             | Registers the provider behind `module_active('plaid')` and `file_exists`                       |
| `phpunit.xml`, `tests/Pest.php`                                       | Add `modules/Plaid/tests/Feature` to the suite                                                 |
| `resources/js/Core/menus.js`                                          | Accounting ▸ Bank Transactions / Income Verification; Third-Party Integrations ▸ Plaid Banking |
| `resources/js/Pages/Sma/People/Role/Form.vue`                         | The three Plaid permissions, behind `route().has('settings.plaid')`                            |
| `resources/js/Components/Bank/BankBalances.vue`                       | Dashboard card (`plaid.balances`)                                                              |
| `resources/js/Components/Bank/BankBalanceWarning.vue`                 | Payroll MarkPaidModal and supplier payment form (`plaid.balance-check`)                        |
| `resources/js/Pages/Sma/Order/Payment/PayByBank.vue`, `QuickView.vue` | Pay by Bank tab on the public payment page                                                     |
| `app/Tec/Services/PaymentAccounts.php`                                | `extend()` hook adds the `Pay by Bank` method                                                  |
| `app/Models/Sma/Accounting/Account.php`                               | Lists Plaid columns that reference accounts (no FKs across modules)                            |

---

## Schema

Migrations in `modules/Plaid/Database/migrations`.

| Table                     | Notes                                                                                                                                                                                                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plaid_connections`       | `client_id`, `secret` (`encrypted`, hidden), `environment`, `country_codes`, `webhook_token` (random 48), OAuth targets (`use_oauth_page`, `ios_redirect_uri`, `android_package_name`), `settings` JSON (keys and defaults in `PlaidConnection::SETTINGS`)                                                                |
| `plaid_items`             | One per linked bank: `access_token` (encrypted), `status` (`good`, `login_required`, `pending_expiration`, `revoked`, `error`), `error_code`, `consent_expires_at`, `new_accounts_available`, `transactions_cursor`, `last_synced_at`                                                                                     |
| `plaid_accounts`          | `plaid_item_id` (**nullable**: null = statement account), `plaid_account_id` (Plaid's id, or `statement-{uuid}`), `account_id` (app account, unique), `sync_from`, balances, `revoked_at`, `statement_mapping` JSON                                                                                                       |
| `plaid_bank_transactions` | `transaction_id` (unique per account), `pending_transaction_id`, `date`, `amount` (statement sign), `name`, `merchant_name`, `check_number` (the reference for CSV lines), `pending`, `status` (`unmatched`, `matched`, `ignored`), `needs_review`, `plaid_rule_id`, `removed_at`, `plaid_statement_import_id`, `balance` |
| `plaid_matches`           | Line ↔ record (`matchable` morph), `amount`, `source` (`auto`, `manual`, `created`, `rule`), `plaid_reconciliation_id`                                                                                                                                                                                                    |
| `plaid_rules`             | Conditions (`text`, `direction`, `amount_min/max`, `plaid_account_id`), `action` (`expense`, `income`, `transfer`, `ignore`) and its fields, `auto_apply`, `sort`, `active`, `user_id`                                                                                                                                    |
| `plaid_reconciliations`   | `period_start/end`, `opening/closing_balance`, `cleared_total`, `difference`, `status` (draft/completed), `completed_by/at`                                                                                                                                                                                               |
| `plaid_balance_checks`    | Each check: bank current/available, `app_balance`, `uncleared_total`, `bank_only_total`, `pending_total`, `difference`, `source`, `alerted`                                                                                                                                                                               |
| `plaid_statement_imports` | One per uploaded file: `file_name`, `added`, `duplicates`, `skipped`, `date_from/to`, `user_id`                                                                                                                                                                                                                           |
| `plaid_payments`          | Pay by Bank transfer per payment: ids, `network`, `amount`, `status`, return/failure, `last_event_id`, refund fields, `settled_at`                                                                                                                                                                                        |
| `plaid_verifications`     | Income checks: `plaid_user_id`, `status` (`sent`, `ready`, `failed`, `purged`), hosted link, `report` (`encrypted:array`), `summary`, suggested/applied limit                                                                                                                                                             |
| `plaid_logs`              | `action`, `status` (`success`, `failed`, `skipped`), `endpoint`, `http_status`, `request_id`, `error_code`, `message`, `context`. Tokens never logged                                                                                                                                                                     |

New-model DB defaults (`status`, `alerted`) are not loaded on create; set them explicitly.

---

## Connection and Link

- **Keys:** `SaveKeys` refuses a Client ID or environment change while items exist. A connection
  starts with no countries; a Link token is refused until one is ticked.
  `PlaidException::refusedCountries()` turns Plaid's country error into a hint.
- **Link token:** products `transactions`, the ticked countries, the webhook URL and
  `PlaidConnection::oauthTarget($platform)`. Each OAuth target is sent only once set, because
  Plaid rejects values missing from the Dashboard allowlist. Update mode (`item` given) uses
  `account_selection_enabled`, then `items/{id}/refresh`.
- **Web OAuth:** `settings.plaid.oauth` (`OAuth.vue`) reopens Link with `receivedRedirectUri`
  and the token kept in localStorage by `plaidLink.js`. `link` and `refresh` redirect to
  `settings.plaid`, not `back()`, so finishing from the return page doesn't reopen Link.
- **Linking** is Super Admin only. `LinkItem` exchanges the public token; `LinkAccounts` saves the
  app account and `sync_from` per account and can create the app account.
- **Disconnect** calls `/item/remove`. `ITEM_NOT_FOUND` / `INVALID_ACCESS_TOKEN` still removes the
  item locally.

### Webhooks

`POST plaid/webhook/{token}` sits outside the `web` group (no session or CSRF), throttled 120/min.
`WebhookVerifier` checks Plaid's ES256 JWT with plain openssl (JWK → PEM, r||s → DER) and the body
hash. Keys are cached 24h per environment and `kid`; a failed key lookup is not cached. The work is
queued (`ProcessWebhook` → `HandleWebhook`):

| Type / code                                             | Effect                                                   |
| ------------------------------------------------------- | -------------------------------------------------------- |
| `TRANSACTIONS` `SYNC_UPDATES_AVAILABLE`                 | Queue `SyncItem`                                         |
| `ITEM` `ERROR`                                          | `login_required` on `ITEM_LOGIN_REQUIRED`, else `error`  |
| `ITEM` `PENDING_EXPIRATION`, `PENDING_DISCONNECT`       | `pending_expiration`, `consent_expires_at`               |
| `ITEM` `USER_PERMISSION_REVOKED` / `LOGIN_REPAIRED`     | `revoked` / back to `good`                               |
| `ITEM` `NEW_ACCOUNTS_AVAILABLE`, `USER_ACCOUNT_REVOKED` | Flag the item / stamp the account's `revoked_at`         |
| `TRANSFER` `TRANSFER_EVENTS_UPDATE`                     | Queue `SyncTransfers`                                    |
| `CHECK_REPORT`/`CRA_REPORT` `*_READY` / `*_FAILED`      | Queue `FetchIncomeReport` / mark the verification failed |

Alerts go to Super Admins only when an item's status actually changes.

---

## Bank feed

### Plaid sync

`SyncItem` (ShouldBeUnique per item) runs `SyncTransactions`:

- Fetches every `/transactions/sync` page before saving; restarts on
  `TRANSACTIONS_SYNC_MUTATION_DURING_PAGINATION`; moves the cursor only at the end.
- Skips lines dated before the account's `sync_from`.
- A posted line deletes its pending line.
- A removed or changed line calls `release()`: matches with no reconciliation and source `auto` or
  `manual` are deleted; `created`, `rule` and reconciled matches stay and the line gets
  `needs_review`.
- New lines go to `SettleLines`.

Queued by the webhook, by linking, by **Sync now** (`plaid.bank.sync`, refused for statement
accounts) and by `plaid:sync` every 4 hours.

### CSV statements (`Tec\Statements`)

| Class               | Job                                                                                                                                                                                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `StatementReader`   | Reads the upload with Laravel Excel (`Excel::CSV`, `StatementSheet`: string value binder, so references keep leading zeros and formulas are not evaluated). Sniffs the delimiter from the first 10 lines unless the mapping names one; UTF-8, else Windows-1252. Trims trailing empty cells, drops empty rows. Max 10,000 rows |
| `StatementMapping`  | `DELIMITERS`, `DATE_FORMATS`, `COLUMNS`, header hints, validation `rules()`, `normalize()`, `guess()` (header row, columns, date format: the one parsing most values, preferring one that keeps dates sorted), `parseDate()` (`!fmt+`), `parseAmount()` (`1,234.56`, `1.234,56`, `(12)`, `12-`, `DR`/`CR`, unicode minus)      |
| `StatementParser`   | Rows → `{row, date, description, payee, reference, amount, balance, error}`. Split columns are read as sizes (in − out); `invert` flips a single column. Rows without a date or amount, or with zero, carry an `error`                                                                                                         |
| `ImportStatement`   | `preview()` and `execute()` share one plan; `undo()`; `balanceOn()`; `refreshBalance()`                                                                                                                                                                                                                                        |
| `StatementAccounts` | Create, update, delete. Currency from the app account; app account locked once matched; delete refused with completed reconciliations                                                                                                                                                                                          |

`ImportStatement` details:

- `transaction_id` = `csv-{account id}-sha1(date|amount|description|occurrence)`, where
  occurrence counts identical lines within the file. Re-uploading or overlapping files therefore
  hit the unique key and count as duplicates, while two identical same-day lines in one file both
  import.
- States: `new`, `duplicate`, `locked` (dated inside a completed reconciliation), `skipped`.
- A file whose dates run newest first is reversed, so balances and occurrence order are stable.
- `execute()` writes a `plaid_statement_imports` row, inserts the lines, saves the mapping on the
  account, lowers `sync_from` to the earliest date while no period is reconciled, refreshes `current_balance` from the latest
  balance column, runs `SettleLines` and the payroll matcher, and logs action `statement`.
- `undo()` refuses while any of the file's lines is matched or reconciled.
- `balanceOn($account, $date)` gives the balance column at the end of a day; `Reconciler::draft()`
  uses it for the opening (day before start) and closing balance of statement accounts.

`UploadStatementRequest` takes `file` (`extensions:csv,txt`, max 5120 KB). `mapping` is required
except on routes ending `/preview`, which guess one (or reuse the account's saved mapping).

Statement accounts are excluded by `PlaidAccount::fromPlaid()` from sync, `BalanceData`,
`CheckBalances` and `CheckPayrollDebits`. Scopes: `uploaded()`, `fromPlaid()`; helper `isUploaded()`.

---

## Matching

### Open records (`OpenRecords`)

Reads the app account's `tracks` grouped by `reference_type`/`reference_id` (net of edit reversals),
less amounts already in `plaid_matches`. Anything with ≥ 0.005 left is open. Any trackable model
works, so payments, expenses, incomes, transfers, account transactions, return refunds, payroll and
claims all appear without special cases. A record's date is its own `date` column, else its first
track's `created_at`.

### Scoring (`Matcher`)

- Amount must match to the cent. For an app account with its own currency, a record within 2%
  (`EXCHANGE_TOLERANCE`) is scored but capped below the auto threshold.
- Score = 50 + up to 30 for closeness within `match_window_days` + 10 per shared word (≥ 3 letters,
  max 20) between the record's reference/party and the bank text.
- `autoMatch()` only matches when exactly one exact-amount candidate in the window scores ≥ 70
  (`AUTO_THRESHOLD`) and the line is posted and its account linked.
- `candidates()` for the UI searches ±45 days (`SEARCH_DAYS`), optional text search.
- `groups()`: bounded subset-sum (pool 25, size ≤ 6, 20,000 steps) over same-direction records in
  the window, grouped by payment method first.
- `matchByHand()`: 1 line → N records or N lines → 1 record, never N:M. A short bank side can be
  booked as a fee expense (`CreateFromLine::fee()`, category `fee_expense_category_id`).
- `matchPayrollDebits()`: per-employee payroll; the unmatched debits around the pay date (pool 30)
  whose subset adds up to net pay, only when exactly one subset does.

### Booking and rules

- `CreateFromLine` books an expense, income or transfer from a line and matches it (source
  `created`, or `rule`). Amounts are converted for foreign-currency accounts and rounding settled.
  Store: rule's store → `settings.store_id` → session store → first store (queued rules have no
  session). A rule needs `rule.user_id`.
- `PlaidRule::matches()` — all set conditions must fit; text is case-insensitive over name +
  merchant name; amount bounds compare the absolute amount.
- `SettleLines` (shared by Plaid sync and CSV import): first active `auto_apply` rule in `sort`
  order wins, then `Matcher::autoMatch()` when `auto_match` is on; `payrolls()` runs the per-employee
  matcher.
- `ApplyRule` (**Run now**) runs a rule over existing unmatched lines.

---

## Reconciliation

- `Reconciler::draft()` returns the open draft or starts one the day after the last completed
  period (else `sync_from`, else month start), ending at month end or today. Opening = previous
  closing; statement accounts use `ImportStatement::balanceOn()`; a Plaid account's closing starts
  at `current_balance` when the period ends today.
- `summary()`: cleared = matched + ignored lines in the period, excluding lines another completed
  period already cleared; unmatched lines; uncleared = `OpenRecords` in the period.
  Difference = closing − (opening + cleared).
- `complete()` needs a zero difference, stamps `plaid_reconciliation_id` on the matches. `update()`
  refuses overlap with the last completed period. Only the latest completed period reopens.
- `RecordLock::register()` adds `updating`/`deleting` listeners on Payment, Expense, Income,
  ReturnOrder, AccountTransfer, AccountTransaction, Payroll and Claim. While `lock_reconciled` is on
  and the record has a reconciled match, changing the money fields (`RecordLock::FIELDS`) or
  deleting throws a `ValidationException`. Core models are untouched.
- `ReconciliationPdf` extends the core `ReportPdf`.

---

## Live balance

`plaid:check-balances` runs hourly and gates on `balance_schedule` (`CheckBankBalances::SCHEDULES`:
minutes since the last check); `--force` checks every bank now. `CheckBalances` per item:

```
difference = bank current − (app balance − uncleared records + unmatched/ignored posted lines)
```

An alert is sent once per account per 24h when `|difference| ≥ balance_tolerance`, unless
`PlaidAccount::currencyWarning()` fires. An `ITEM_LOGIN_REQUIRED` error flips the item status.
Manual refresh (`plaid.balances.refresh`, `settings`) is limited to once per 10 minutes per item.
`plaid.balance-check` (`read-accounts`) answers the payment warning; with `supplier=1` it answers
`known: false` below `large_payment_amount`.

---

## Pay by Bank

- Public routes `plaid/pay/{id}/{hash}` (`config`, `link-token`, `start`), `web` + throttle 20/min,
  gated on `pay_by_bank` and a live customer payment.
- `StartBankPayment`: Link with product `transfer` and `US`, exchange, `/transfer/authorization/create`
  (web ACH debit for exactly the payment's amount), `/transfer/create`, then `/item/remove`. The
  payment stays unreceived.
- `SyncTransferEvents` reads `/transfer/event/sync` from `settings.transfer_event_cursor`:
  `settled` → payment received (exact amount only); `returned` → received false + `bank_return`
  alert. Runs every 15 minutes and on `TRANSFER_EVENTS_UPDATE`.
- `RefundBankPayment`: `/transfer/refund/create`, settled transfers only, up to the remaining amount.
- The `Pay by Bank` method is added via `PaymentAccounts::extend()`. It is deliberately not in
  `PaymentMethods`, which would offer it as a Shop gateway.

## Income verification

`IncomeVerifier`: `/user/create` with identity, then a hosted Link token with `cra_base_report` +
`cra_income_insights` and `EXTENSION_OF_CREDIT`, emailed by `IncomeLinkNotification`. The
`*_REPORT_READY` webhook queues `FetchIncomeReport` (`/cra/report/get`); the report is stored
encrypted, the summary comes from `user_summary.income_metrics[0]`, and the suggested limit is
`floor(monthly_net × income_limit_ratio / 10) × 10`. `apply()` sets the customer's `due_limit`.
Every read logs `income_view`; `plaid:purge-reports` clears reports after `income_retention_days`.

---

## Routes and permissions

Web routes are under `admin/integrations/plaid` (`routes/web.php`). Controllers use the app's
`permissionAbility()` convention:

| Controller                                                                                    | Ability                                                          |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `SettingsController`, `StatementAccountController`, `RuleController`, `BankPaymentController` | `settings` (link/disconnect/keys also Super Admin)               |
| `BankController`, `StatementController`                                                       | `plaid-bank-lines` (booking also the record's create permission) |
| `ReconciliationController`                                                                    | `plaid-reconcile`                                                |
| `IncomeController`                                                                            | `plaid-income-reports`                                           |
| `BalanceController`                                                                           | `read-accounts`; `refresh` needs `settings`                      |

`SettingsController::saveOptions` is allowed once keys are saved **or** a statement account exists.

The Api mirrors every web route except `GET /oauth` (apps pass `platform` to `link-token`). See the
Plaid table in `modules/Api/README.md`. Any change to a web route needs the same change and test
in the Api.

---

## Scheduling and queues

Registered in `PlaidServiceProvider::registerSchedule()`:

| Command                | Schedule                                                              |
| ---------------------- | --------------------------------------------------------------------- |
| `plaid:sync`           | Every 4 hours                                                         |
| `plaid:check-balances` | Hourly (gated by setting)                                             |
| `plaid:sync-transfers` | Every 15 minutes                                                      |
| `plaid:check-payrolls` | Daily 07:00 (one alert per payroll, deduped by a `payroll_alert` log) |
| `plaid:purge-reports`  | Daily                                                                 |
| `plaid:prune-logs`     | Daily, keeps 90 days                                                  |

`plaid:check-languages` exists but calls Google Translate. Add lang keys to `modules/Plaid/lang/*.json`
by hand instead.

## Tests

`modules/Plaid/tests/Feature` (Pest): Settings, BankFeed, Reconciliation, Balance, Currency,
PayByBank, Income, Webhook, ItemWebhook and StatementUpload. Api coverage is in
`modules/Api/tests/Feature/V1/IntegrationTest.php`.

Helpers in `modules/Plaid/tests/Helpers.php`: `plaidConnection()` (calls
`Http::preventStrayRequests()`, allowing only Inertia SSR; defaults to `['US']`),
`plaidStatementAccount()` and `plaidCsv()`.

Traps:

- Fake every Plaid call; an unfaked Link test once reached the real sandbox.
- Pay by Bank and Income tests use `['GB']` to prove the US override.
- Api tests that switch users need `app('auth')->forgetGuards()`.
- Set `status` / `alerted` explicitly on new models (DB defaults are not loaded).
- `Excel::toArray()` needs the import object to implement `ToArray`, even with a no-op `array()`.

### Known limitations

- CSV only for statements; no OFX/QIF/Excel.
- Duplicate detection depends on the mapped description column.
- Optional Plaid Auth check for payroll accounts is not built.
