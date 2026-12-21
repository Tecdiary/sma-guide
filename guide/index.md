---
title: User Guide
outline: deep
prev: false
---

# User Guide

## Dashboard

Stock Manager Advance dashboard has overview for the sales, purchases, payments and expense. The top with total value for all times, last 7 days, last 30 days and last 60 days. All show spark line chart except all times.

The chart display sales, purchases, payments and expense accordingly grouped by day (monthly) or month (yearly). These are graphical representation for detailed view please refer to reports.

When clock in/out is enabled, employees also see a **Clock In/Out** card on the dashboard. See [Clock In/Out](/guide/hr/clock-in-out).

![Dashboard](/screenshots/dashboard.png)

### Dashboard search

The search box on the dashboard finds sales, purchases, payments, return orders and quotations by reference, customer or supplier.

### Store selection

With more than one store, pick a store from the top bar to work in it. With no store selected, lists, account balances and stock show the totals for all stores. Forms that need a store (such as add sale or add transfer) ask you to choose one first.

## Table design

You can search the table with search input at the top bar, The table column heading are clickable to sort the column. First click will sort the column ascending and clicking again will sort in descending order.

![Dashboard](/screenshots/sales.png)

### Bulk actions

Most list pages (sales, purchases, payments, quotations, return orders, expenses, incomes, products, customers, suppliers, repairs, accounts, POS halls/tables/reservations, HR & payroll lists, stores, taxes and custom fields) have checkboxes on each row. Select rows, or use **Select all**, then choose:

- **Delete**: moves the records to trash
- **Restore**: brings trashed records back
- **Delete permanently**: deletes trashed records for good (this can't be undone)

Records that can't be deleted (for example a product used in sales) are skipped.

## Notifications

The bell icon in the top bar shows your notifications with a badge for unread ones: low stock alerts, unpaid sales and purchases, new shop orders, recurring transactions created, sales assigned to you, failed integration syncs and more. Click a notification to open the record. See [Notifications](/guide/notifications).

## Invoice Templates

There are eight sale templates: Minimal and Templates One to Seven. Choose the default under **Settings → Sale Template**. Shop orders, receipts and order PDFs use the selected template, and payslips have their own templates.

## Soft Deletes

SMA marks the records as trashed on delete. Trashed records are highlighted in the list. To see them, click the filter icon (funnel) at the top right and select `With Trashed` or `Only Trashed`. From there you can **Restore** a record or delete it again to remove it permanently.

Restoring a product brings back its variations, store prices and stock settings too.

::: info
Reports never include trashed records.
:::
