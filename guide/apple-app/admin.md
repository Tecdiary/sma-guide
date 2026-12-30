---
title: Admin (iOS & macOS App)
outline: deep
---

# Admin in the App

The admin area of the [iOS and macOS app](/guide/apple-app/) has the same pages as the SMA web admin. Changes you make in the app show on the web, and the other way round.

![Dashboard on an iPad](/screenshots/apple-app/dashboard-ipad-light.webp){.light-only}
![Dashboard on an iPad](/screenshots/apple-app/dashboard-ipad-dark.webp){.dark-only}

## Find your way around

- **Mac and iPad**: use the sidebar.
- **iPhone**: tap **Menu**.
- **Store**: pick the store in the toolbar. Pages that need a store ask you to choose one first.
- **Search**: the search field searches the page you are on. On the dashboard it finds sales, purchases, payments, return orders and quotations.
- **Bell**: shows your [notifications](/guide/notifications).

On iPhone, the search field, the create button and the user menu are at the bottom of the screen:

![Dashboard on an iPhone](/screenshots/apple-app/dashboard-iphone-light.webp){.light-only .phone-shot}
![Dashboard on an iPhone](/screenshots/apple-app/dashboard-iphone-dark.webp){.dark-only .phone-shot}

## What you can do

| Menu                         | Pages                                                                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Point of Sale**            | POS, orders, POS settings, halls, tables, table QR codes and reservations                                                      |
| **Sales & Purchases**        | Sales, purchases, payments, deliveries, shipments, quotations, return orders, expenses, incomes, recurring transactions, gift cards |
| **Bookings**                 | Bookings and booking staff                                                                                                   |
| **Products**                 | Products, adjustments, transfers, stock counts, brands, categories, units, labels and promotions                              |
| **Repair Services**          | Repair orders, technicians and service types                                                                                 |
| **People**                   | Customers, suppliers, customer groups, users and user roles                                                                  |
| **Accounting**               | Accounts, account types, exchange rates, transfers, transactions, bank transactions, income verification, M-Pesa and assets   |
| **HR & Payroll**             | Schedules, employees, attendance, kiosk, leaves, payroll, deductions, claims and HR settings                                  |
| **Settings**                 | General, modules and menus, booking, payments, storage, notifications, fiscal, scale barcode, stores, taxes and custom fields |
| **Third-Party Integrations** | QuickBooks, WooCommerce, shipping carriers and Plaid                                                                         |
| **Reports**                  | Sales, purchases, payments, registers, products, customers, staff, profit and loss, and more                                  |

You only see the pages your role allows. Some pages also need a module or setting to be on in SMA, for example **Restaurant**, **Bookings**, **clock in/out** or an integration. Menus hidden in **Modules & Menus** are hidden in the app too.

::: info
On iPhone and iPad you connect a bank with Plaid inside the app. On a Mac, **Link a Bank** opens the web admin instead.
:::

## Lists

- **Mac** shows a table. Click a column heading to sort, and click again to reverse the order.
- **iPad** shows a table or a grid. Switch with the **Layout** button in the toolbar. Your choice applies to every list.
- **iPhone** shows cards. Swipe a card or touch and hold it for its actions.

### Bulk actions

Select rows to **Delete**, **Restore** or **Delete Permanently** several records at once. Deleted records stay in the list, marked as trashed, until you restore them or delete them permanently. Records that are in use are skipped, and the app tells you which.

## Forms

- A field the server doesn't accept is marked in red with the reason.
- Add forms save a draft on the device. If you close a half-filled sale or product by accident, it is there when you open the form again.
- Custom fields show on the forms you selected for them in SMA.

## Documents

Open a sale, quotation, purchase or other document to preview it with your SMA template. From there you can print it or save it as a PDF. Sales also have **Email Sale** in their actions.

On a Mac, use **File → Print…** or **File → Export to PDF…**.

## Clock in/out and kiosk

Employees clock in and out from the card on the dashboard. If your store needs a photo or a location, the app asks for it.

**HR & Payroll → Attendance Kiosk** turns a shared iPad or Mac into a kiosk. Choose the store, then staff tap their name and enter their PIN. On iPad and Mac it opens in its own window.

::: warning
Unlike the [web kiosk link](/guide/hr/attendance-kiosk), the kiosk in the app runs under a signed-in user. Don't leave it open under an admin user.
:::

Clocking in needs the clock feature to be on, see [Clock In/Out](/guide/hr/clock-in-out).
