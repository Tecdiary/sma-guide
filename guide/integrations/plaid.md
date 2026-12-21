# Plaid Banking — User Guide

How to bring your business bank accounts into this app, match each bank line to the
payment, expense or transfer it belongs to, and reconcile every account month by month.

There are two ways to feed a bank account:

| Feed                  | How lines arrive                                                        | Needs Plaid keys |
| --------------------- | ----------------------------------------------------------------------- | ---------------- |
| **Linked bank**       | Plaid reads the bank for you, several times a day                       | Yes              |
| **Statement account** | You upload the CSV statement exported from your online banking yourself | No               |

Both kinds get the same matching, rules and reconciliation. Linked banks also get live balance
checks, payroll checks and Pay by Bank. Income verification is a separate Plaid product for
checking a customer's income before giving credit.

The technical reference for developers is [plaid-technical.md](../../developer/integrations/plaid).

---

## Before you start

- The **Plaid** module must be on in **Manage Modules**.
- The scheduler and a queue worker must run (see [Server requirements](#server-requirements)).
- A **Super Admin** login is needed to save the Plaid keys and to link or disconnect banks.
  Anyone with the **settings** permission can change the options, rules and statement accounts.
- Each bank account is matched against one **app account** (Accounting ▸ Accounts). Create the
  app accounts first, or create them while linking.

For linked banks you also need:

- A **Plaid account** at [dashboard.plaid.com](https://dashboard.plaid.com). Each installation
  uses its own keys.
- **https** in production, so that Plaid can send its updates (webhooks) to the app.

Statement accounts need none of this: skip to [Statement accounts](#_3-statement-accounts).

---

## 1. Plaid keys

Open **Third-Party Integrations ▸ Plaid Banking**. The page has five tabs: **Banks**, **Bank
Transactions**, **Rules**, **Pay by Bank** and **Logs**.

On the **Banks** tab, under **Plaid API Keys**, as a Super Admin:

1. Copy the **Client ID** and the **Secret** from the Keys page of the Plaid Dashboard. The
   secret differs per environment.
2. Choose the **Environment**: **Sandbox** for Plaid's test banks, **Production** for real banks.
3. Tick the **Bank countries** whose banks should appear when linking. None are ticked by
   default and at least one is needed. Production only allows the countries Plaid approved for
   your keys. If a ticked country is not approved, linking fails with a message telling you to
   untick it or request access in the Plaid Dashboard.
4. Click **Save**. Saved keys are never shown again; leave the fields blank to keep them.

You can't change the Client ID or the environment while banks are linked. Disconnect every bank
first.

### Bank sign-in (OAuth)

Some banks, mostly outside the US and the large US banks, sign you in on their own site or app.
Plaid only sends you back to addresses listed in its Dashboard, so add each value you use there
first, or linking fails:

| Setting                       | Where to add it in the Plaid Dashboard | When you need it                                    |
| ----------------------------- | -------------------------------------- | --------------------------------------------------- |
| **Use the OAuth return page** | Allowed redirect URIs                  | Phones and in-app browsers, where no popup can open |
| **iOS Redirect URI**          | Allowed redirect URIs                  | The iOS app's universal link                        |
| **Android Package Name**      | Allowed Android package names          | The Android app                                     |

In production the return page must be served over https.

### Webhook URL

The **Webhook URL** at the top of the Banks tab is where Plaid sends bank updates. It is set on
each bank automatically as it is linked. Pay by Bank needs it too, but there you add it in the
Plaid Dashboard yourself (see [Pay by Bank](#pay-by-bank-us)).

---

## 2. Link a bank

1. Click **Link a Bank**. Plaid Link opens; pick the bank, sign in and choose the accounts to share.
2. Back on the Banks tab, each shared account is listed under the bank. For each one choose:
   - **App Account**: the app account its lines are matched against. One bank account per app
     account. **New account** creates an app account for it (needs the **create-accounts**
     permission). Its opening balance should be the balance on the Sync From date; the form
     starts it at the current bank balance.
   - **Sync From**: lines dated earlier are never imported.
3. Click **Save**. The first lines arrive within a few minutes.

Lines then keep arriving by themselves: Plaid tells the app when a bank has new lines, and the app
also checks every 4 hours. **Sync now** on the Bank Transactions page asks for an update straight
away.

### Bank status

| Status              | Meaning                                                    | What to do                               |
| ------------------- | ---------------------------------------------------------- | ---------------------------------------- |
| **Connected**       | Updating normally. _Access valid until …_ shows any expiry | Nothing                                  |
| **Login required**  | The bank wants the login confirmed again; updates stopped  | **Reconnect**                            |
| **Access expiring** | The bank's consent ends soon                               | **Reconnect** before the date shown      |
| **Access revoked**  | Access was withdrawn at the bank                           | **Disconnect**, then link the bank again |
| **Error**           | Plaid reported another problem                             | See **Logs**; reconnect if it persists   |

When the bank has new accounts, the bank shows _New accounts are available at this bank_.
**Reconnect** and pick them. **Refresh** reads the account list again. An account the bank stops
sharing shows _No longer shared by the bank_.

**Disconnect** tells Plaid to stop sharing the bank and unlinks its accounts from the app
accounts. App records are never changed.

Super Admins get an email and an app notification when a bank needs reconnecting, its access is
about to expire or was revoked, or it has new accounts.

---

## 3. Statement accounts

For a bank Plaid doesn't cover, or one you'd rather not link, add a statement account and upload
its CSV statements. No Plaid keys are needed.

On the Banks tab, under **Statement Accounts**, click **Add statement account**:

- **Bank account name**, for example _HSBC Current_.
- **Last digits** of the account number (optional), to tell accounts apart.
- **Account**: the app account its lines are matched against. It can't also be linked to a Plaid
  bank. It can't be changed once any of its lines are matched; unmatch them first.

The account's currency is taken from the app account.

**Delete** removes the account with its uploaded lines, matches and draft reconciliations. App
records are not changed. It is refused while the account has completed reconciliations; reopen
them first.

Uploading is described under [Upload a statement](#upload-a-statement).

---

## 4. Options

**Plaid Options** on the Banks tab. They appear once keys are saved or a statement account exists.

| Option                                               | Default               | What it does                                                                                          |
| ---------------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------- |
| **Date window (days)**                               | 3                     | How far a record's date may be from the bank line's date (0–15) and still count as a close match      |
| **Bank fee category**                                | None                  | Expense category for bank fees booked while matching                                                  |
| **Store for booked records**                         | First store           | Store given to records booked by automatic rules, which run without a session store                   |
| **Match automatically when exactly one record fits** | On                    | Auto-match new lines (see [Automatic matching](#automatic-matching))                                  |
| **Lock records in reconciled periods**               | On                    | Records cleared in a completed reconciliation can't be edited or deleted until the period is reopened |
| **Check balances**                                   | Daily                 | Off, Hourly, Every 4 hours or Daily. Plaid bills each balance check                                   |
| **Alert above a difference of**                      | 0                     | Balance differences smaller than this are not alerted                                                 |
| **Warn before supplier payments from**               | 1000                  | Supplier payments of at least this amount are checked against the bank's available balance            |
| **Salaries leave the bank as**                       | One debit per payroll | Or **One debit per employee**                                                                         |
| **Alert when no debit after (days)**                 | 5                     | Days after a payroll is paid before its missing debit is alerted                                      |
| **Offer Pay by Bank on the payment page**            | Off                   | US only, needs Plaid Transfer approved for your keys                                                  |
| **Network**                                          | Same-day ACH          | Or Standard ACH, for Pay by Bank                                                                      |
| **Suggested limit, share of monthly net income**     | 0.25                  | Income verification suggests this share of monthly net income as the credit limit                     |
| **Keep reports for (days)**                          | 365                   | Income reports are deleted after this. The decision (suggested and applied limit) is kept             |

---

## Bank Transactions

**Accounting ▸ Bank Transactions** (permission **Bank Transactions**, `plaid-bank-lines`).

Pick the bank account at the top. The header shows the app account it is matched against and the
bank's balance (**Statement balance** for a statement account). The buttons are **Sync now**
(linked banks), **Upload statement** and **Uploaded files** (statement accounts), **Reconcile**
and **Rules**.

Filter the lines by status, search text, dates and amount range. Money in is positive, money out
is negative.

| Status           | Meaning                                                                 |
| ---------------- | ----------------------------------------------------------------------- |
| **Unmatched**    | Not yet tied to anything                                                |
| **Matched**      | Tied to one or more app records                                         |
| **Ignored**      | Set aside on purpose; still counts as cleared in a reconciliation       |
| **Pending**      | Not yet posted at the bank; can't be matched until it posts             |
| **Needs review** | The bank changed or removed the line after something was booked from it |
| **Removed**      | The bank removed the line                                               |

### What a line can be matched to

Records that moved money on the line's app account and aren't matched yet: customer and supplier
payments, expenses, incomes, account transfers, account transactions, refunds on returns, payroll
and claims. The amount compared is what the record booked to that account, after any edits.

### Match a line

Click **Match** on a line. The window lists:

- **Records that add up to this line**: sets of records from the date window that together make
  the line's amount, such as a day of card sales settled as one deposit.
- Every open record within 45 days, best first; **Strong match** marks the likely one. Use
  **Search records** to find by reference, customer, supplier, details or amount.

Tick one or more records and click **Match these**. If the bank side is short, as when a card
processor deposits the takings less its fee, tick **Book the difference as a bank fee**. An
expense for the difference is booked in the **Bank fee category** and matched along with them.

To match **several lines to one record**, tick the lines in the list and click **Match to one
record** (_Match {count} lines to one record_). One line to many records, or many lines to one
record, are allowed; many to many is not.

**Unmatch** puts a line back to unmatched. The records themselves are not changed.

### Book a line

For a line with no record yet, such as a bank fee, interest or a transfer between your own
accounts, click **Book**:

| Money out                   | Money in                      |
| --------------------------- | ----------------------------- |
| Expense                     | Income                        |
| Transfer to another account | Transfer from another account |

Choose the expense category, store, other account and details. The record is created on the line's
date and matched to it. You need the create permission for that kind of record.

**Ignore** sets a line aside, for example a line already covered elsewhere. **Restore** brings it
back to unmatched.

### Needs review

When the bank changes or removes a line after it was matched, automatic and hand matches are
released and the line goes back to unmatched. Records booked from the line (by hand or by a rule),
and matches in a reconciled period, are kept and flagged **Needs review**. Check the record, fix it if
needed and click **Reviewed**.

### Automatic matching

New lines first go through the automatic [rules](#rules). Then, with **Match automatically when
exactly one record fits** on, a line is matched by itself when exactly one open record has the
same amount, is dated within the date window and is a strong match. A record on the same day, or
whose reference or customer/supplier name appears in the bank text, scores higher. When two
records fit equally the line is left for you.

For an app account in a foreign currency, records within 2% of the line are suggested but never
matched automatically.

---

## Upload a statement

For statement accounts only. Export the statement from your online banking as **CSV**. Excel files
are not read; save them as CSV first. Files can be up to 5 MB and 10,000 lines.

1. On Bank Transactions, pick the statement account and click **Upload statement**.
2. Choose the **Statement file**. A preview opens with the file's first rows (**File contents**)
   and the lines as they will be imported.
3. Check the columns. The app guesses them from the file, and remembers your choice for the
   account's next upload:

| Setting                   | Notes                                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Separator**             | Comma, Semicolon, Tab or Pipe                                                                                   |
| **Header row**            | The row with the column names. Rows above it, such as the bank's title, are skipped                             |
| **Date**, date format     | The date column and how it is written, e.g. `31/10/2026`, `10/31/2026`, `2026-10-31`, `31 Oct 2026`, `20261031` |
| **Description**           | The bank's text for the line                                                                                    |
| **Payee**, **Ref**        | Optional. The reference is shown as Ref and helps matching                                                      |
| **Amounts**               | **One column** (signed amounts) or **Money in and out columns**                                                 |
| **Money out is positive** | For a single column where the bank writes payments as positive amounts                                          |
| **Balance**               | Optional running balance. Fills the statement balance and the reconciliation's opening and closing balances     |
| **Decimal separator**     | `1,234.56` or `1.234,56`                                                                                        |

Amounts like `(12.50)`, `12.50-`, `12.50 DR` and `12.50 CR` are understood.

4. Each preview line is marked **New**, **Already imported**, **Reconciled period** or skipped with
   the reason (**Row {row}: …**), such as a title or total row with no date. The totals show the
   lines that will be added and the money in and out.
5. Click **Import {count} lines**.

After importing, the new lines go through the rules and automatic matching like a Plaid sync.

**Overlapping files are fine.** A line already imported (same date, amount and description) is
skipped, so you can upload a statement that repeats last month's last days. Two identical lines on
the same day in one file are both kept. Lines dated inside a completed reconciliation are left out.

If you later map a different description column for the account, lines already imported won't be
recognised as duplicates. Keep the mapping the same between uploads.

**Uploaded files** lists the account's recent uploads with their period and counts. **Remove
lines** deletes the lines that file added. It is refused while any of them is matched (unmatch them
first) or in a reconciled period (reopen it first).

---

## Rules

**Rules** tab (permission **settings**). Rules book repeating lines such as bank fees, rent,
interest and transfers.

**When a bank line** (all that are set must fit):

- **Contains text**: found anywhere in the bank's description or merchant name, case ignored
- **Direction**: Money in, Money out or Either
- **Amount from** / **Amount to**: the size of the amount, whatever its direction
- **Bank Account**: one account, or Any

**Then**: create an expense (category, supplier), an income (customer), a transfer to or from
another account, or ignore the line. **Store** defaults to the store in the options.

**Run automatically as lines arrive** books matching lines as they come in. Otherwise the rule is
offered on the line. Rules run in their **Order**; the first that fits wins. **Run now** applies a
rule to the unmatched lines already imported. Deleting a rule keeps the records it booked.

---

## Reconciliation

**Reconcile** on Bank Transactions (permission **Reconcile Accounts**, `plaid-reconcile`).

Reconciling proves that the bank statement and the app agree for a period, and locks that period.

1. Click **Reconcile {account}**, then **Continue reconciling** or **Reconcile next period**. A new
   period starts the day after the last completed one (the first starts on **Sync From**) and runs
   to the end of that month, or today.
2. Enter the **Statement opening balance** and **Statement closing balance** from the bank
   statement and click **Update**. The opening balance is the last period's closing balance. For a
   linked bank the closing balance starts as Plaid's current balance when the period ends today;
   for a statement account both come from the balance column, when the file has one.
3. The summary shows:
   - **Cleared bank lines**: matched and ignored lines dated in the period
   - **Opening + cleared**, and the **Difference** from the closing balance
   - **Unmatched bank lines**: match, book or ignore them (**Match lines** opens Bank Transactions)
   - **App records not on the bank**: records in the period with no bank line yet, such as an
     uncashed cheque. They don't stop the period completing; they stay open for the next one.
4. When the difference is zero, click **Complete reconciliation**.

A completed period's matches are stamped with it. With **Lock records in reconciled periods** on,
their records can't be edited (amount, date, account and similar fields) or deleted, and the
lines can't be unmatched or removed. **Reopen period** unlocks it; only the latest completed period
can be reopened. **Delete draft** removes a draft period and leaves its matches as they are.

**Download PDF** gives the reconciliation report for the period.

---

## Live balance (linked banks)

With **Check balances** on, the app asks Plaid for each linked account's balance on that schedule
and compares it with the app:

> bank current balance − (app account balance − app records not on the bank + unmatched and ignored lines)

Anything left is a difference no open item explains, usually a missing or duplicated record. Above
the **Alert above a difference of** amount, Super Admins are alerted, at most once a day per
account. Accounts whose bank and app account currencies differ are not alerted.

- The **Dashboard** shows a **Bank Balances** card for users with **read-accounts**: each account's
  bank balance, book balance and the unexplained difference.
- Users with **settings** can refresh a bank's balances by hand, once every 10 minutes.
- When a payroll is marked paid, and on supplier payments of at least **Warn before supplier
  payments from**, the form warns when the bank shows less available than the amount.

---

## Payroll checks (linked banks)

Every morning the app checks payrolls marked paid from a linked account. If no matching debit has
reached the bank after **Alert when no debit after (days)**, Super Admins are alerted once for that
payroll.

- **One debit per payroll**: the payroll's net pay is matched to one bank line like any record.
- **One debit per employee**: the separate salary debits around the pay date that add up to the
  net pay are matched to the payroll together, when exactly one set of them does.

---

## Pay by Bank (US)

Customers pay an invoice straight from their US bank account on the payment page, through Plaid
Transfer (ACH). Your Plaid keys need **Transfer** approved.

1. Turn on **Offer Pay by Bank on the payment page** and choose the **Network**.
2. In the Plaid Dashboard, set the Transfer webhook to the **Webhook URL** shown on the Banks tab.

The customer opens the payment link, picks **Pay by bank**, enters the account holder name and
signs in to their bank. The payment stays awaiting until the transfer **settles**, usually in one to
three business days; then it is marked received. A transfer the bank later **returns** puts the
payment back to awaiting, and Super Admins are alerted.

The **Pay by Bank** tab lists the transfers and their status (pending, posted, settled, failed,
cancelled, returned). **Check transfers now** reads Plaid's events straight away; otherwise every
15 minutes. **Refund** sends money back for a settled transfer, up to the amount paid. Record the
return in the app as usual.

---

## Income verification (US)

**Accounting ▸ Income Verification** (permission **Income Reports**, `plaid-income-reports`).
Needs **Plaid Check** enabled for your keys.

1. Click **Verify a customer**, choose the customer and enter their legal name, date of birth,
   email, phone (with country code, e.g. `+14155550123`) and US address.
2. Confirm that the customer asked for credit and agreed to the check (permissible purpose under
   the FCRA), then click **Email the link**.
3. The customer finishes on their own device. When Plaid's report is ready, the verification shows
   the income streams and a suggested **Credit limit**: monthly net income × the share in the
   options, rounded down to 10.
4. Enter the limit and click **Apply**. It sets the customer's credit limit.

Every view of a report is logged. Reports are deleted after **Keep reports for (days)**; the
suggested and applied limits stay. If the report leads you to give less credit than asked for,
send the customer an adverse action notice.

---

## Permissions

| Permission (role form)                      | Allows                                                                                    |
| ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Super Admin** role                        | Plaid keys, linking, reconnecting and disconnecting banks                                 |
| **settings**                                | Plaid settings, options, statement accounts, rules, Pay by Bank list, refreshing balances |
| **Bank Transactions** (`plaid-bank-lines`)  | Bank Transactions page, matching, booking, uploading statements                           |
| **Reconcile Accounts** (`plaid-reconcile`)  | Reconciliation                                                                            |
| **Income Reports** (`plaid-income-reports`) | Income verification                                                                       |
| **read-accounts**                           | Bank Balances card and the payment balance warning                                        |

Booking a line also needs the create permission of the record (expense, income or transfer).

---

## Logs

The **Logs** tab records every call to Plaid, every webhook, statement uploads and every settings
change, with the result. Filter by action, status, date or text. A failed call shows Plaid's
request ID; quote it to Plaid support. Access tokens are never logged. Logs older than 90 days are
deleted.

---

## Server requirements

The scheduler (`php artisan schedule:run` every minute) and a queue worker must run:

| Task                               | When                                             |
| ---------------------------------- | ------------------------------------------------ |
| Sync every linked bank             | Every 4 hours (and on each Plaid update, queued) |
| Check balances                     | Hourly, following **Check balances**             |
| Read Pay by Bank transfers         | Every 15 minutes                                 |
| Payroll debit check                | Daily at 07:00                                   |
| Delete old income reports and logs | Daily                                            |

Uploading statements needs neither: the file is read and imported while you wait.

---

## Testing before going live

1. Save **Sandbox** keys and tick **United States**.
2. Link a bank with Plaid's sandbox login (`user_good` / `pass_good`), choose app accounts and a
   **Sync From** date, and click **Sync now**.
3. Record a few payments and expenses on those app accounts matching sandbox lines, and try
   matching, booking, rules and a reconciliation.
4. For statement accounts, export a month from your online banking and upload it twice: the second
   upload should add nothing.
5. Switch to **Production** keys only after disconnecting the sandbox banks.

---

## Frequently asked questions

**A line won't match the payment I expect.**
The payment must have booked to the same app account the bank account is linked to. Check its
payment method's account in Settings ▸ Payment ▸ Payment Method Accounts. Search the record by
amount in the Match window.

**The bank deposited one amount for a day's card sales.**
Open **Match** on the deposit: the sets under _Records that add up to this line_ usually include
it. If the processor kept a fee, tick the records and **Book the difference as a bank fee**.

**I can't edit a payment: _This record is part of a reconciled bank period_.**
It was cleared in a completed reconciliation. Reopen the period (and any later ones), make the
change and reconcile again.

**The reconciliation won't complete.**
The difference must be zero. Check the statement balances you entered, then work through
**Unmatched bank lines**.

**My upload says _No line could be read with these columns_.**
Check the **Header row**, the **Date** column and the date format: a `10/31/2026` date read as
`d/m/Y` fails.

**I uploaded the wrong file.**
Open **Uploaded files** and **Remove lines** for it.

**Can a statement account be switched to a Plaid link later?**
No. Add the linked bank as a new account. Linking the same app account needs the statement account
deleted first, which removes its lines.

**Which countries are supported?**
Linked banks: the 20 countries Plaid covers, as ticked under **Bank countries** and approved for
your keys. Pay by Bank and income verification: US only. Statement accounts: any bank that exports
CSV.
