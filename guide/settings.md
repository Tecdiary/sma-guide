---
title: Application Settings
outline: deep
---

# Settings

The **Settings** menu holds the application settings plus separate pages for Booking, Payment, Storage, Notification, Fiscal and Scale Barcode settings, along with Stores, Taxes and Custom Fields. POS, Shop and HR & Payroll keep their settings in their own menus.

### General Settings

**Settings → Settings** holds the main application settings:

- **Branding**: icon and logo (each with a dark mode version) and the social share image shown when a link to the admin app is shared (cropped to 1200 × 630).
- **Company details**: name, short name, company, registration number, phone, email and address. **Hide lot no. and street fields on address forms** shortens every address form.
- **Locale**: timezone, default currency, default account, default store, language, **RTL Support**, date & number locale and date format.
- **Reference**: the reference number format, such as `SequenceNumber`, `Year/SequenceNumber` or `Year-Month-SequenceNumber`. Run `php artisan app:reset-reference-number` to reset numbers yearly or monthly.
- **Sale Template**: the default invoice template (Minimal or Templates One to Seven).
- **PDF Generator**: DOMPDF (built in, no server requirements) or Browsershot (needs Node.js and Chrome, more accurate layout). Used for catalog PDFs, report PDFs and email attachments.
- **Inventory Accounting Method**: FIFO, LIFO or AVCO.
- **Numbers**: rows per page, search delay, decimal places, quantity fraction, maximum discount, dimension and weight units.
- **Captcha**: provider (reCAPTCHA or Cloudflare Turnstile) with site and secret keys.
- **Taxes**: default product taxes, inclusive tax formula, **Shipping Tax** and shipping tax method. When a shipping tax is set, it is added on top of the shipping fee and included in the order tax.
- **Options**: track stock, allow overselling, enable impersonation, hide out of stock products in the shop, require country & state (needed for state level taxes), **Enable unique variation codes** (scan a variation barcode to add that exact variation), sidebar and top bar style.
- **Receipt/Sale View**: show image, tax column, tax summary, discount column, reference barcode, zero value taxes, customer previous due, previous unpaid sales, product code as barcode, item sequence number column and QR code. Fiscal service QR codes are always shown.
- **Email Attachments**: attach the PDF of the record to its email for sales, payments, purchases, quotations and return orders.
- **Loyalty Points**: points earned per sale amount, for customers and for staff.
- **AI/MCP Server**: see [API & MCP](/guide/api-mcp).
- **Headers and footers**: for sales, purchases, payments and quotations.

The top of the page has links to **Import Data from SMA v3**, **Manage Modules** and **System Update**.

![Settings](/screenshots/settings.png)

### Booking Settings

Service booking settings: opening/closing and break times, slot interval, default duration, minimum notice, how far ahead customers can book, off days, advance payment and phone validation. See [Bookings](/guide/bookings#booking-settings).

### Payment Settings

Default currency, the credit card gateway, PayPal, Stripe Terminal, iPOS/Dejavoo terminals and M-Pesa. See [Payments](/guide/payments).

::: tip
The default currency can't be changed after you add exchange rates, because every rate is relative to it.
:::

### Storage Settings

By default uploads are stored on your server. Choose **S3 or compatible** to store them on Amazon S3, Cloudflare R2 (region `auto`), MinIO (tick **Use path style endpoint**), DigitalOcean Spaces or similar.

You need two buckets:

| Bucket  | Holds                                                                                    | Access                                                      |
| ------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Public  | Product, category and brand photos, logos and shop images                                | Must be publicly readable; set a custom domain/CDN if you have one |
| Private | Attachments, signatures, payslips, imports and other private files                       | Private; files are served through the app                   |

Use **Test both buckets** before saving. Files uploaded before the switch stay on your server and keep working. To copy them to the buckets, run:

```sh
php artisan tec:move-uploads
```

### Notification Settings

One page for every channel:

- **Mail Settings**: from name and address, and the mail driver. Drivers: log (writes emails to `storage/logs/`), SMTP, SendMail, Amazon SES, Mailgun, Postmark, Resend and MailerSend. Use **Test Mail Settings** to send a test email.
- **Twilio SMS**: account SID, auth token, from number and an optional messaging service SID.
- **WhatsApp**: access token and phone number ID from Meta's WhatsApp Cloud API. See [WhatsApp Notifications](/guide/whatsapp).
- **Telegram**: bot token from @BotFather.

See [Notifications](/guide/notifications) for which events are sent and to whom.

### Fiscal Settings

Electronic invoicing (e-invoice) for Malaysia (MyInvois), Saudi Arabia (ZATCA Phase 2), Costa Rica and the Dominican Republic (e-CF). See [Fiscal Services](/guide/fiscal-services).

### Scale Barcode Settings

Tell the app how to read barcodes printed by weighing scales: the prefix, where the product code sits and whether the rest is weight or price.

### POS Settings

POS settings are under the POS menu. See [Point of Sale](/guide/point-of-sale#pos-settings).

### HR & Payroll Settings

Clock in/out, kiosk and payroll settings are under **HR & Payroll → Settings**. See [HR & Payroll](/guide/hr/#settings).

## Stores

SMA can manage multiple stores and tracks the quantity for each one. Each store can have its own account, price group, address, logo, receipt header/footer and coordinates (use **Use current location** to fill them in). Coordinates are needed if staff must clock in within a set distance of the store.

When you have more than one store and no store is selected, the app asks you to pick one before opening an add form. Lists and reports then show the total for all stores.

![Stores](/screenshots/stores.png)

## Taxes

SMA allows you to have multiple taxes per product but you should add them first in the settings and then assign to the product while adding/editing/selling them.

The taxes can be configure for state level like in the Canada & India. Products can also have different taxes and prices per store.

## Custom Fields

You can add custom fields to sales, purchases, quotations, payments, return orders, deliveries, expenses, products, customers, suppliers, stores, adjustments, transfers, stock counts and repairs. Field types: text, textarea, number, email, URL, date, time, select, checkbox and radio. Custom fields can be shown on POS receipts and on the shop checkout.

## Manage Modules

**Settings → Manage Modules** turns the optional modules (API, WooCommerce, QuickBooks, Shipping and Plaid) on or off. A disabled module has no routes, menus or background jobs. Turning a module on runs its database migrations.

## System Update

**Settings → System Update** checks for new versions and installs them with one click. The site is in maintenance mode while an update installs. Take a backup of your files and database first.

**Automatic Update** (off by default) installs new versions on the days and at the time you choose. Pick a quiet time and make sure the cron job is running.

::: info
One click updates need version 4.0.0-rc.8 or later. Update older versions manually. See the [Update Guide](/getting-started/update).
:::

## Import Data from SMA v3

**Settings → Import Data from SMA v3** copies your products, customers, suppliers, sales, purchases and other records from an SMA v3 database into v4.

---

## Cron job and queue worker

::: warning Setup CRON Job
The app uses Laravel's scheduler for recurring transactions, low stock alerts, fiscal reporting, exchange rates, integrations and automatic updates. Add a single cron entry to your server that runs `schedule:run` every minute.

```sh
* * * * * php /path/to/project/artisan schedule:run >> /dev/null 2>&1

# OR

* * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
```

:::

::: warning Run a queue worker
Imports, catalog and report PDFs, emails, notifications and integration syncs are queued. Keep a queue worker running with Supervisor (or your panel's daemon tool):

```sh
php /path/to/project/artisan queue:work --tries=3 --timeout=90
```

If you have Redis, Laravel Horizon is supported too. Restart the worker after each update with `php artisan queue:restart`.
:::
