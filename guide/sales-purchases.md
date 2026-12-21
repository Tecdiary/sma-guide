---
title: Sales & Purchases
outline: deep
---

# Sales & Purchases

Sales (Invoices) to manage the sales and payments received. Add sale will automatically decrease the product quantity from the store. If your product has variants that will be synchronized.

Purchases (Inventories/Purchase Orders) to manage the incoming stock. Add purchase will automatically increase the product quantity in the store. If your product has variants that will be synchronized.

## List Sales (listing page)

List sales table is sortable by column headings (default sorting is latest records first). Each row has actions column to email, add delivery, edit and delete record. To view packaging list, please click the row to view and packaging (archive icon). The table row will have green background if paid, yellow if due and theme color for non-paid and non-due (pending) sales. The list shows the paid and due amounts of each sale.

::: info Add payment
The total column for pending and due sale is action button to add payment.
:::

Select rows with the checkboxes to delete, restore or permanently delete several records at once. See [Bulk actions](/guide/#bulk-actions).

![Dashboard](/screenshots/sales.png)

## Sale Form (add/edit)

Sale form has Date, Reference (leave blank to auto generate), Customer (searchable by company, name, email and phone), Due Date, Assigned To, Attachments, Products (search or scan barcode) and details fields.

Once product is added by search/scan barcode, you can click the product name to change price, unit, apply discount, taxes, select serials and add comments.

If a reference is already used (for example by another user saving at the same time), the next free reference is suggested.

![Dashboard](/screenshots/add-sale.png)

### Sale view

The sale view shows payments, return orders, the settled amount, shipping and shipping tax, and optionally the customer's previous due and unpaid sales (see **Receipt/Sale View** in Settings). Choose from the sale templates (Minimal, One to Seven) and print or download the PDF. When **Email Attachments** is on, the PDF is attached to the email.

### Assigning a sale

Set **Assigned To** to hand a sale to an employee, e.g. the person who will pack, deliver or follow it up. The assignee gets a notification and sees the sale in their own records, even when their role only shows their own records.

### Fulfilment status

Sales can follow a fulfilment workflow: **Ordered → Reviewing → On Hold → Processing → Shipped → Delivered → Completed**, with **Delivery Failed**, **Cancelled** and **Returned** for exceptions. Shop orders start in the workflow automatically. For other sales use **Start Fulfilment** on the sale view, then **Change status to...** as the order moves.

The customer is notified when the status changes. Delivered sales move to Completed automatically after 7 days. With the [Shipping](/guide/integrations/shipping-carriers) module, you can also buy labels and track parcels, and carrier tracking updates the status for you.

## List Purchases (listing page)

List purchases table is sortable by column headings (default sorting is latest records first). Each row has actions column to email, edit and delete record. The table row will have yellow background for unpaid and green background for paid.

::: info Add payment
The total column for unpaid purchase orders is action button to add payment.
:::

Purchase emails go to the supplier, with the purchase order PDF attached when enabled.

![Dashboard](/screenshots/purchases.png)

## Payments

List payments table is sortable by column headings (default sorting is latest records first). Each row has actions column to email, edit and delete record. To view packaging list, please click the row to view and packaging (archive icon). The table row will have green background for received and primary color background for sent. The default theme color for non-received payments.

::: info For column
For column is Customer company for incoming and Supplier company for outgoing payments.
:::

### How payments are allocated

A payment can be added for a sale or purchase, or for the customer/supplier as a whole:

- A payment for a sale pays that sale first, and anything left over goes to the customer's oldest unpaid sales.
- A payment for the customer pays their oldest unpaid sales first.
- Anything still left stays on the customer's balance as credit for future sales.

The payment view lists the sales or purchases it paid. Only the money movement posts to accounts, not the sale or purchase itself. See [Accounting](/guide/accounting#what-posts-to-an-account).

![Dashboard](/screenshots/payments.png)

## Deliveries

List deliveries table is sortable by column headings (default sorting is latest records first). Each row has actions column to edit and delete record.

**_Delivery can be added for any sale from the list sales page._**

For carrier labels and parcel tracking, see [Shipping Carriers](/guide/integrations/shipping-carriers) and the **Shipments** page.

## Quotations

_Quotations are same as sales but quotations won't have any effect on stock._ List quotation table is sortable by column headings (default sorting is latest records first). Each row has actions column to email, add delivery, edit and delete record.

- Customers can sign a quotation with a digital **Signature**.
- **Convert to Sale** turns an accepted quotation into a sale. A quotation can be converted only once.

## Expenses

Stock Manager Advance has option to record business expenses. List Expenses table is sortable by column headings (default sorting is latest records first). Supplier field is optional. Each row has actions column to edit and delete record.

Group expenses with **Expense Categories**. The category is shown on the expense details and on the expense report. Each expense is debited from the selected account.

## Incomes

Record money that is not from a sale, such as rent received, commissions or grants. Each income is credited to the selected account and is shown on the income report and the profit & loss report.

## Recurring Transactions

**Sales → Recurring Transactions** repeats a sale, purchase, expense or income on a schedule.

- **Frequency**: daily, weekly, monthly, quarterly or yearly, with **Repeat every** (e.g. every 2 weeks)
- **Start from**, **End on** (optional) and **Maximum occurrences** (optional)
- For sales and purchases, every cycle copies the order, its items and totals onto a new unpaid sale or purchase
- For expenses and incomes, set the account and category

The list shows when each one runs next and how many have been generated. **Pause** a recurring transaction to stop it for a while, or **Generate Now** to create the next one straight away. You get a notification each time one is created.

::: warning
Recurring transactions are created by the scheduler, so the [cron job](/guide/settings#cron-job-and-queue-worker) must be running.
:::

## Gift Cards

Gift cards are used for payment. Customer can purchase them and make payment for orders. You can also turn a customer's award points into a gift card. Each card has a log of where it was used.

## Return Orders

Return orders can be added for sales and purchases. The products stock will be synced automatically. Link a return to its sale or purchase with **Sale No/Ref** or **Purchase No/Ref**. Only items and quantities from that order can be returned.

When saving a sale return, choose how the return amount is settled:

- **Refund the money**: record the refund amount and method. Card payments are refunded to the original card, and M-Pesa payments back to the phone.
- **Keep as Credit**: the amount comes off what the customer owes, or stays as credit on their account.

Purchase returns work the same way, with **Supplier refunds the money** or credit. The sale and purchase views show the return total and the amount refunded, and returns are netted in the reports.
