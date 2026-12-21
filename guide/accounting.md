---
title: Accounting
outline: deep
---

# Accounting

The **Accounting** menu tracks where your money is: cash drawers, bank accounts, card processors and mobile money. It also holds account types, exchange rates, transfers, manual transactions and the asset register. When the [Plaid](/guide/integrations/plaid) or [M-Pesa](/guide/payments#m-pesa-kenya) integrations are on, their bank feed, income check, payouts and paybill payments are under this menu too.

## Accounts

**Accounting → Accounts** lists every account with its current balance. Each account has:

- **Title**, **Type** (from Account Types) and **Reference** (e.g. bank account number)
- **Currency**: the app currency or another currency. See [Account currency](#account-currency).
- **Opening Balance**
- **Apply transaction fees**: fixed and/or percentage fees on credits, debits or both, e.g. card processing fees
- **Show this in offline payments**: offer this account to shop and booking customers who pay by transfer and upload a receipt

Assign a default account in **Settings** and an account per store on the store form.

### What posts to an account

Money movements post to accounts, not documents. A sale or purchase only affects an account when it is paid:

| Entry                                   | Effect on the account |
| --------------------------------------- | --------------------- |
| Customer payment, income                | Credit                |
| Supplier payment, expense               | Debit                 |
| Sale return refund, purchase return refund | Debit / Credit     |
| Payroll (net salaries and employer contributions), approved claims | Debit |
| Transfers between accounts              | Debit one, credit the other |
| Manual transactions                     | Debit or credit       |

### Account statement

Open an account to see its statement: date, description, debit, credit and running balance. Filter by date and print it.

## Account Types

Group accounts as you need, e.g. Cash, Bank, Card, Mobile Money. Each type has a name and code.

## Account currency

An account can hold a currency other than the app currency, for example a USD bank account in a shop that sells in EUR. Sales, payments and expenses stay in the app currency and are converted when they post to the account.

### Exchange Rates

**Accounting → Exchange Rates** keeps one rate per currency: how much of that currency one unit of the app currency buys (e.g. 1 EUR = 1.08 USD, enter `1.08`).

- New entries use the rate with the latest date. Entries already posted keep the rate they were posted at, so a new rate only affects later entries.
- Reversals (deleting or editing a payment) reuse the rate the original entry was posted at.

**Exchange Rate Settings**:

- **Update rates automatically**: once a day, fetches reference rates from [Frankfurter](https://frankfurter.dev) (European Central Bank data). When this is off, nothing is sent to an outside service.
- A rate that moves more than the set percentage is not used, and you get an alert to check it.
- **Keep these currencies manual**: currencies you always set by hand (e.g. ones Frankfurter does not cover).
- **Update now** fetches the rates at once.

::: tip
The app's default currency can't be changed once exchange rates exist.
:::

## Transfers

**Accounting → Transfers** moves money between your accounts, e.g. cash drawer to bank. When the two accounts use different currencies, enter the **Amount received** in the target account's currency.

## Transactions

**Accounting → Transactions** records manual debits and credits that are not a payment, expense or income, such as bank interest, bank charges or owner's drawings.

## Assets

Keep a register of the equipment your business owns.

- **Asset Categories**: e.g. Furniture, Computers, Vehicles. You can also add a category from the asset form.
- **Assets**: name, code, category, serial number, purchase cost and date, warranty expiry, condition and description.
- **Asset Allocations**: who an asset is given to, by whom, and when it is returned.
- **Asset Maintenances**: service and repair records with type, dates, cost and status.

## Related

- [Expenses, incomes and recurring transactions](/guide/sales-purchases#expenses)
- [Payment allocation and return settlement](/guide/sales-purchases#payments)
- [Plaid bank feed and reconciliation](/guide/integrations/plaid)
- [QuickBooks Online](/guide/integrations/quickbooks)
