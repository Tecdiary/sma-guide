# QuickBooks Online Integration — User Guide

How to connect QuickBooks Online so that your sales, payments, returns, purchases, expenses
and incomes are posted to your books automatically.

The integration is **one way**: this app is the source of truth, and QuickBooks receives a
copy. Edits and deletes here are carried over; changes made in QuickBooks to posted
documents are overwritten the next time the record changes here.

You can choose between two ways of posting:

| Posting mode              | What QuickBooks gets                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Each transaction**      | One QuickBooks document per record: invoices, sales receipts, payments, credit memos, bills, expenses… |
| **Daily summary journal** | One journal entry per store per day, posted after the day ends                                         |

---

## Before you start

You need:

- A **QuickBooks Online** company (Simple Start, Essentials, Plus or Advanced). Inventory
  items need **Plus** or **Advanced**.
- An **Intuit developer account** (free, at [developer.intuit.com](https://developer.intuit.com)),
  to create your own app keys. Each installation uses its own keys.
- A **Super Admin** login here to enter the keys and connect. After that, anyone with the
  **settings** permission can change the sync settings and mappings.
- The app must use **https** for a production connection. Intuit only accepts http
  redirect addresses for development (sandbox) keys.
- Your QuickBooks company's home currency should be the same as this app's default
  currency. Only the default currency is posted.

---

## 1. Create the Intuit app

1. Sign in at [developer.intuit.com](https://developer.intuit.com) and open **Dashboard ▸
   Create an app**. Choose **QuickBooks Online and Payments** and tick the
   **Accounting** scope (`com.intuit.quickbooks.accounting`).
2. In this app, open **Third-Party Integrations ▸ QuickBooks**. The **Connection** tab shows
   the **Redirect URI** (it ends in `/quickbooks/callback`). Copy it with the copy button.
3. In the Intuit app, open **Keys & credentials** (or **Settings ▸ Redirect URIs**) and add
   that exact address as a redirect URI.
4. Copy the **Client ID** and **Client Secret**.

Intuit gives two sets of keys:

| Keys            | Use with                                                                           | Sandbox switch here |
| --------------- | ---------------------------------------------------------------------------------- | ------------------- |
| **Development** | Intuit's free sandbox companies, for testing                                       | On                  |
| **Production**  | Your real QuickBooks company (Intuit asks you to complete an app assessment first) | Off                 |

---

## 2. Connect

On the **Connection** tab, as a Super Admin:

1. Under **Intuit App Credentials**, paste the **Client ID** and **Client Secret**, set
   **Sandbox (development keys)** to match the keys, and click **Save**.
2. Click **Connect to QuickBooks**. You are sent to Intuit to sign in and pick the company.
3. After you approve, you come back here and see **Connected to _Company name_**, with the
   company ID, country, _Sandbox_ if it applies, and _Automated sales tax_ if the company
   uses it.

**Test Connection** reads the company details again and confirms the connection works.

The connection renews itself every time the app talks to QuickBooks. The page shows
**Authorization valid until** a date; if nothing is posted for that long, or someone
revokes access in QuickBooks, you see _QuickBooks authorization has expired or was revoked_
and Super Admins get an alert. Click **Connect to QuickBooks** again. Nothing is lost:
records wait in the queue and are posted once you reconnect.

| Action                                             | Effect on existing links to QuickBooks records                   |
| -------------------------------------------------- | ---------------------------------------------------------------- |
| **Disconnect**                                     | Kept. Reconnecting the same company carries on where it stopped. |
| **Reconnect** to the same company                  | Kept                                                             |
| Connect to a **different company**                 | All cleared, since they point at the old company's records       |
| Change the **Client ID** or the **Sandbox** switch | Disconnects, clears everything and turns the sync off            |

Disconnecting also turns the sync off.

---

## 3. Settings

Open the **Settings** tab.

| Setting                            | Choices and meaning                                                                                                                                           |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Enable QuickBooks Sync**         | Master switch. Needs a connection and a **Sales Income** account.                                                                                             |
| **Sync records from**              | Required. Only records dated on or after this date are posted. Nothing earlier is ever sent.                                                                  |
| **Track stores as**                | **None**, **Class** or **Location (Department)**. Tags each transaction with the store's QuickBooks class or location. Changing it clears the store mappings. |
| **Posting**                        | **Each transaction** or **Daily summary journal** (see below)                                                                                                 |
| **Products as**                    | **Non-inventory**, or **Inventory (with cost)**, which makes QuickBooks track quantities and cost of goods sold                                               |
| **When totals differ by rounding** | **Stop and flag it** (the record fails and waits for you), or **Post a rounding line** of up to 1.00 to the Rounding Adjustments account                      |

Then choose what to post:

- **Sales and customer payments**
- **Sale and purchase returns**
- **Purchases and supplier payments**
- **Expenses and incomes**

### Default accounts

These lists are loaded live from your QuickBooks chart of accounts.

| Account                            | Account types offered                        | Used for                                                                                   | Required                           |
| ---------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------- |
| **Sales Income**                   | Income, Other Income                         | Product sales                                                                              | Yes, to enable                     |
| **Cost of Goods Sold / Purchases** | Cost of Goods Sold, Expense                  | Product purchases; cost of goods sold with inventory items                                 | Yes, for products                  |
| **Inventory Asset**                | Other Current Asset                          | Stock value of inventory items                                                             | With inventory items               |
| **Default Deposit Account**        | Bank, Other Current Asset, Credit Card       | Payments whose method is not mapped; refunds; expenses/incomes whose account is not mapped | Strongly recommended               |
| **Gift Card Liability**            | Other Current Liability                      | Gift cards sold and redeemed                                                               | When you sell or accept gift cards |
| **Shipping Income**                | Income, Other Income                         | Shipping charged on sales (falls back to Sales Income)                                     | No                                 |
| **Other Income (incomes)**         | Income, Other Income                         | Records under Incomes (falls back to Sales Income)                                         | No                                 |
| **Tax Payable (daily summary)**    | Other Current Liability                      | Tax in daily summary mode (shown only in that mode)                                        | In summary mode, if you charge tax |
| **Rounding Adjustments**           | Expense, Other Expense, Income, Other Income | Rounding lines (shown only with **Post a rounding line**)                                  | With rounding lines                |
| **Default Expense Account**        | Expense, Other Expense, Cost of Goods Sold   | Expenses whose category is not mapped                                                      | Unless every category is mapped    |

Click **Save**.

> **Inventory items** open in QuickBooks with the stock you held at the end of the day
> before **Sync records from**. From then on, synced purchases and sales keep the quantity
> in step. Products marked _Don't track stock_ and non-standard products stay
> non-inventory; **Service** products become service items.

---

## 4. Mappings

Open the **Mappings** tab. Each list pairs something in this app with a QuickBooks record.

| Section                                                      | Map each…                                                | To a QuickBooks…                                 | If not mapped                         |
| ------------------------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------ | ------------------------------------- |
| **Payment Methods**                                          | Payment method (Cash, Credit Card, …)                    | Bank, Other Current Asset or Credit Card account | Default Deposit Account               |
| **Cash & Bank Accounts**                                     | Account under Accounting here                            | Bank, Other Current Asset or Credit Card account | Default Deposit Account               |
| **Taxes** (not shown with automated sales tax)               | Tax rate, and each combination of taxes used on one line | Tax code (or sales tax rate in the US)           | The record fails with _Map the tax …_ |
| **Stores → Classes / Locations** (only when tracking stores) | Store                                                    | Class or Location                                | Not tagged                            |
| **Expense Categories**                                       | Expense category                                         | Expense, Other Expense or COGS account           | Default Expense Account               |

Notes:

- **Gift Card** is never listed as a payment method. Gift cards always go to the
  **Gift Card Liability** account.
- **No tax / exempt** is the code used for untaxed lines, gift cards, shipping and rounding.
  Outside the US, map it to your zero-rated or exempt code.
- A line carrying two taxes (for example _GST + PST_) is listed as its own row. Map it to a
  QuickBooks **tax group** with the same combined rate.
- A supplier payment method mapped to a **Credit Card** account is posted as a card
  payment; any other account is posted as a cheque.

Customers, suppliers and products are **not** mapped here. They are created in QuickBooks
automatically the first time a transaction needs them (see below).

---

## 5. Post older records (optional)

Records are posted as they are saved from the moment the sync is enabled. To post records
from before that (but not before **Sync records from**), open **Sync Queue**, fill in the
**From** and **To** dates under **Backfill** and click **Start Backfill**.

- In **Each transaction** mode, every record in the range that is not in QuickBooks yet is
  queued. Purchases go first, so stock is bought before it is sold. Records already in
  QuickBooks are left alone.
- In **Daily summary** mode, every store-day in the range is queued. Days already posted are
  only updated if they changed.

---

## What gets posted — each transaction mode

| Here                                                          | In QuickBooks                                                                                                                         |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Sale paid in full by **one** payment that pays only this sale | **Sales Receipt**, deposited to the payment method's account                                                                          |
| Any other sale (unpaid, part paid, split payments)            | **Invoice**, and each payment as a **Payment** applied to it                                                                          |
| Customer payment                                              | **Payment** applied to the invoices of the sales it paid, split as it was split here; any unallocated amount stays as customer credit |
| Gift card sold                                                | A line on the **Gift Card** item, posted to Gift Card Liability                                                                       |
| Gift card redeemed                                            | A negative **Gift Card** line on the sale (never a payment)                                                                           |
| Shipping on a sale                                            | A line on the **Shipping** item                                                                                                       |
| Sale return, not refunded                                     | **Credit Memo** (credit stays on the customer)                                                                                        |
| Sale return, fully refunded                                   | **Refund Receipt**, paid from the refund method's account                                                                             |
| Sale return, partly refunded                                  | **Credit Memo** plus a **Journal Entry** paying the refunded part out of it                                                           |
| Purchase with status **Received**                             | **Bill**                                                                                                                              |
| Supplier payment                                              | **Bill Payment** against the bills of the purchases it paid (cheque or card)                                                          |
| Purchase return                                               | **Vendor Credit**; money the supplier refunds is a **Deposit** against Accounts Payable                                               |
| Expense                                                       | **Expense** (a QuickBooks _Purchase_), paid from the mapped account, posted to the category's account, with the supplier if set       |
| Income                                                        | **Deposit** into the mapped account, credited to Other Income                                                                         |
| Customer / supplier                                           | **Customer** / **Vendor**                                                                                                             |
| Product                                                       | **Item** (Service, Non-inventory or Inventory)                                                                                        |

Every document carries the reference from this app as its number (first 21 characters) and a
private note such as _Sale SL-0042 (SMA #42)_.

What is **not** posted: sales and purchases dated before **Sync records from**, purchases
that are not yet _Received_, unreceived or zero payments, and supplier payments not
allocated to any synced purchase (QuickBooks has no unapplied bill payment).

### Changes and deletes

- **Editing** a posted record updates the same QuickBooks document. A save that changes
  nothing QuickBooks cares about sends nothing.
- If a payment turns a sale from receipt to invoice (or back), the old document is voided and
  the new one posted, with its payments re-posted against it.
- **Deleting** a record voids its QuickBooks document (invoices, sales receipts, payments,
  refund receipts, bill payments) or deletes it (bills, credit memos, vendor credits,
  expenses, deposits, journal entries).
- If someone deleted the document in QuickBooks, the next change here posts it again.
- **Customers, suppliers and products** are only sent again when a field QuickBooks uses
  changes (name, company, email, phone, address; for products name, code, price, cost, type,
  stock tracking). Deleting one here makes it **inactive** in QuickBooks, which never
  deletes list records.
- If QuickBooks already has a customer, vendor or item with the same name, it is **reused**
  rather than duplicated. If the name is taken by a different kind of record (a vendor with
  the customer's name), a suffix is added, such as `(P12)` for product 12.

### Tax

How tax is sent depends on the QuickBooks company's country, which is read when you connect.

| Company                             | How tax is posted                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **US, with automated sales tax**    | Lines are marked taxable or not, and this app's tax total is sent and used as is. No tax mapping needed.            |
| **US, without automated sales tax** | Lines are marked taxable or not, and the transaction names the mapped **sales tax rate** with this app's tax total. |
| **Other countries**                 | Every line carries its mapped **tax code**, and QuickBooks calculates the tax from its own rates.                   |

Outside the US QuickBooks calculates the tax itself, so after saving, its total is compared
with this app's. A difference is handled by **When totals differ by rounding**. A
difference of more than 1.00 always fails; it means a tax code is mapped to the wrong rate.

On US purchases the tax paid is included in the cost of each line, since QuickBooks US does
not track purchase tax.

---

## Daily summary mode

Instead of individual documents, each store's day is posted as **one journal entry**,
numbered `SMA-{store id}-{yyyymmdd}` (for example `SMA-1-20260927`).

- A day is posted at **00:10 the next morning** (in the app's time zone). A change to an
  earlier day re-posts that day about a minute later, updating the same journal entry.
- If a record moves to another day or store, both days are re-posted.
- A day with nothing left to post has its journal entry deleted.

What the journal entry contains:

| From                 | Debit                                                       | Credit                                                   |
| -------------------- | ----------------------------------------------------------- | -------------------------------------------------------- |
| Sales                | Accounts Receivable (per customer)                          | Sales Income, Gift Card Liability, Shipping, Tax Payable |
| Customer payments    | Payment method account                                      | Accounts Receivable (per customer)                       |
| Sale returns         | Sales Income, Tax Payable                                   | Accounts Receivable; refunds out of the refund account   |
| Purchases            | COGS / Inventory Asset; tax (outside the US) to Tax Payable | Accounts Payable (per supplier)                          |
| Supplier payments    | Accounts Payable (per supplier)                             | Payment method account                                   |
| Purchase returns     | Accounts Payable                                            | COGS / Inventory Asset, Tax Payable                      |
| Expenses             | Category / Default Expense account                          | Paid-from account                                        |
| Incomes              | Paid-into account                                           | Other Income                                             |
| Inventory items sold | COGS                                                        | Inventory Asset (at cost)                                |

QuickBooks requires a name on receivable and payable lines, so those lines are per customer
or supplier. A sale and its same-day payment cancel out.

Things to know:

- Tax goes to the **Tax Payable** account, not to QuickBooks' tax agencies, so QuickBooks'
  own sales tax reports will not include it. Use this app's tax reports.
- Customers and suppliers still appear in QuickBooks (they are needed on the receivable and
  payable lines). Products are not created as items, so QuickBooks does not track
  quantities. With **Inventory (with cost)**, stock value is kept on the Inventory Asset
  account and moved to COGS as goods are sold.
- You can switch between modes. Records already posted individually are removed from
  QuickBooks when they next change, so nothing is counted twice, but set **Sync records
  from** to the switch date to keep things clean.

---

## Sync queue

The **Sync Queue** tab lists everything waiting to be posted or already handled.

| Status      | Meaning                                                                            |
| ----------- | ---------------------------------------------------------------------------------- |
| **pending** | Waiting. Transactions wait about 10 seconds after saving; retries wait longer.     |
| **synced**  | Posted. The QuickBooks document type and ID are shown.                             |
| **failed**  | Could not be posted. The reason is shown.                                          |
| **skipped** | Deliberately not posted, with the reason (for example _Paid on the sales receipt_) |

Click a status count to filter by it, or filter by record type.

- **Retry** sends a failed or skipped row again.
- **Skip** marks a failed or pending row as skipped. It is not posted unless the record
  changes again.
- **Retry all failed** re-queues every failed row, for example after fixing a mapping.
- **Sync now** posts up to 50 due rows immediately.
- **Backfill** queues older records (see step 5).

**Automatic retries:** network errors, QuickBooks outages and rate limits are retried up to
5 times, waiting 2, 4, 8 and 16 minutes. Anything else (a missing mapping, a validation error
from QuickBooks) fails straight away, because it would fail the same way again. Fix the
cause, then **Retry**.

If the authorization expires, posting stops and rows stay pending until you reconnect.

Finished (synced and skipped) rows are removed after 30 days. Failed and pending rows stay
until someone deals with them.

### Alerts

Active Super Admins get an in-app notification and an email:

- when a record **fails for good** (at most one alert every 6 hours, however many fail), with
  a link to the failed rows;
- when QuickBooks needs **reconnecting**.

The **Connection** tab also shows _N records failed to sync_ with a link to the queue.

---

## Logs

The **Logs** tab records every write to QuickBooks and every failure: the action, HTTP
status, QuickBooks record type and ID, and the request that was sent. Failures include
Intuit's error code and **intuit_tid**, which Intuit support asks for. It also records
connects, disconnects, token refreshes, settings changes, skips and backfills.

Logs older than 90 days are deleted every night.

---

## Server requirements

Your server administrator should check these once:

- **Run the migrations** after installing: `php artisan migrate`.
- **The scheduler must run every minute** (`php artisan schedule:run` in cron). It posts
  due records every 5 minutes and cleans up logs nightly.
- **A queue worker should be running** if the queue is not `sync`. Records are posted
  through the queue within seconds; without a worker they wait for the 5-minute run.
- The site must use **https** for production keys.

Useful commands:

| Command                                                           | Does                                       |
| ----------------------------------------------------------------- | ------------------------------------------ |
| `php artisan quickbooks:sync [--limit=300]`                       | Posts due rows now                         |
| `php artisan quickbooks:backfill [--from=Y-m-d] [--to=Y-m-d]`     | Queues older records not yet in QuickBooks |
| `php artisan quickbooks:prune-logs [--days=90] [--queue-days=30]` | Deletes old logs and finished queue rows   |

---

## Testing before going live

1. In the Intuit developer dashboard, open **Sandbox** and create a sandbox company for your
   country. Use the app's **development** keys and turn **Sandbox** on here.
2. Connect, set a **Sync records from** date, map accounts and taxes, and enable the sync.
3. Create a few test records: a paid sale, an unpaid sale and its payment, a return, a
   received purchase and its payment, an expense. Check each appears in the sandbox company
   and in the **Sync Queue** as _synced_.
4. When you are happy, switch to the **production** keys, turn **Sandbox** off and connect
   your real company. This clears the sandbox links, so nothing points at the sandbox.

---

## Frequently asked questions

**A sale failed with _Totals differ: ours is X, QuickBooks has Y_.**
Outside the US, QuickBooks calculated a different tax. Check the tax mapping points at a code
with the same rate. For a difference of a few cents, choose **Post a rounding line** and set
the Rounding Adjustments account, then **Retry**.

**A record failed with _Map the tax …_ or _Set the … account_.**
Add the mapping or account named in the message, then click **Retry all failed**.

**A payment shows as skipped: _Paid on the sales receipt_.**
That's expected. The sale was posted as a sales receipt that already includes the payment.

**A supplier payment is skipped: _not allocated to a synced purchase_.**
Allocate the payment to a received purchase dated on or after **Sync records from**.

**I changed a document in QuickBooks and it was overwritten.**
This app is the source of truth. Make changes here instead.

**Can I post to more than one QuickBooks company?**
No. One company per installation.

**Can I pull data from QuickBooks into this app?**
No. Only QuickBooks lists (accounts, tax codes, classes, locations) are read, for the
dropdowns. Nothing else comes back.

**Records in a foreign currency?**
Only the default currency is supported. Amounts are posted as they are, in the company's
home currency.
