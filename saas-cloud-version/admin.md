---
title: SaaS Platform Admin
outline: deep
---

# Platform Admin

The **Landlord** manages the platform from the central site. Sign in on your main domain, then open the user menu. The admin pages are under `https://yourdomain.com/central/admin`.

## Dashboard

Shows the active monthly and yearly subscriptions, the subscriptions per plan and the latest ones.

## Plans

Open **Manage Plans** to add or edit a plan. When you save, the app creates the product and its prices at your payment gateway. If you change a price later, new customers pay the new one and existing subscriptions keep the old one.

| Field                                | What it does                                                                                             |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| **Name**, **Display Name**           | The plan's name, and the name visitors see                                                               |
| **Order No**                         | Lower numbers appear first on the home page                                                              |
| **Summary**, **Features**            | The text shown with the plan's price                                                                     |
| **Monthly Price**, **Yearly Price**  | The price for each billing period                                                                        |
| **Free Trial Days**                  | Up to 365 days, for a customer's first subscription only                                                 |
| **Allowed Users, Stores, Customers** | The most a workspace can have. Leave empty or enter 0 for unlimited. Shop customers don't count as users |
| **Allowed Sales**                    | The most sales, and separately the most purchases, a workspace can have in total                         |
| **API Rate Limit (per minute)**      | API requests a workspace can make per minute. The default is 60                                          |
| **Max Upload Size (KB)**             | The largest upload. The default is 5120 KB, and the server's own limit still applies                     |
| **Active**                           | Only active plans can be bought                                                                          |

Choose what the plan includes:

- **Point of Sale** and **Shop (eCommerce)**
- **SMS**, **WhatsApp** and **Telegram** notifications. Email is in every plan.
- **Modules**: Service Bookings, Repair Services, HR & Attendance, Payroll & Claims (needs HR), Accounting, Asset Management, WooCommerce, QuickBooks, Shipping Carriers and Plaid Banking
- **Automatically provision a dedicated database for subscribers of this plan**. See [Dedicated databases](/saas-cloud-version/installation#dedicated-databases).

A plan can't be deleted while a workspace uses it. Untick **Active** to stop selling it.

### Plans in the iOS app

The iOS app sells subscriptions through Apple. Enter the App Store product IDs on the plan, set the `APP_STORE_…` keys in `.env`, and point App Store Server Notifications (version 2) at:

```
https://yourdomain.com/api/central/app-store/notifications
```

## Tenants

**List Tenants** shows every workspace with its plan, owner and database.

- **Database** is **Shared** or **Dedicated**. A dedicated database is **Ready**, **Provisioning** or **Failed**. Click **Retry** if it failed.
- **Show deleted** lists closed workspaces with the date they'll be erased. Click **Restore** to bring one back with its data. If the owner's account was deleted too, restore that first under **Manage Users**.

Closed workspaces are erased after 14 days and can't be restored after that. Restoring a workspace doesn't restart a cancelled subscription, and the workspace then stays open until you or the customer deletes it.

## Users

**Manage Users** lists the accounts on the platform. You can edit an account, change its password, delete it or restore it. **Hide tenant users** leaves only the customers who sign up on your site.

## Site settings

| Section             | What you set                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **General**         | Name, mode, phone, email, address, language and captcha (local, Google reCAPTCHA or Cloudflare Turnstile)                 |
| **Logo & Icon**     | Logos and icons for light and dark mode                                                                                   |
| **SEO**             | Home page title and description, and the image shown when a page is shared                                                |
| **Banner**          | A message with a button at the top of the site                                                                            |
| **Payment**         | Currency, gateway and keys. See [Payment gateway](/saas-cloud-version/installation#payment-gateway)                       |
| **Social Links**    | Links to your social media pages                                                                                          |
| **Cookie Consent**  | The cookie banner, its button texts and your cookie policy page                                                           |
| **Miscellaneous**   | Turn off registration, or show the newsletter form                                                                        |

**Mode** controls who can use the central site:

- **Public**: open to everyone.
- **Private**: visitors see a private page. Signed-in users can continue.
- **Maintenance**: only the Landlord can use the sign up, billing and subscription pages.

Workspaces keep working in every mode.

## Notification channels

Open **Notification Channels** to choose, for email, SMS, WhatsApp and Telegram, who provides the account:

- **Each workspace**: every workspace enters its own credentials and pays its provider.
- **Central (all workspaces)**: every workspace sends through the account you enter here, and you pay for the usage. Workspaces don't see the credential fields.
- **Let workspaces use their own**: with a central channel, workspaces can switch to their own credentials.

Central email goes out from your address under the workspace's name, and replies go to the workspace's email. Use a from address on a domain you verified with your email provider (SPF and DKIM), or messages may land in spam.

Credentials are stored encrypted. If `APP_KEY` in `.env` changes, enter them again.

## Storage

Open **Storage Settings** to choose where uploads are kept:

- **On this server**: the default.
- **S3 compatible buckets**: AWS S3, Cloudflare R2, DigitalOcean Spaces, Wasabi or MinIO. Create a **public** bucket for product photos, logos and shop images, and a **private** one for attachments, payment receipts and digital products.

Enter the access key, region, endpoint (leave it blank for AWS) and both buckets, click **Test buckets**, then save. To move existing uploads, run:

```sh
php artisan saas:copy-uploads --dry-run
php artisan saas:copy-uploads
```

The first command only counts the files. Imports, exports, catalogs and shipping labels always stay on the server.

## Website content

### Landing page

Sign in as the Landlord and open the home page. Turn on edit mode with the button at the bottom right, change the header, sections and footer, then save. A warning lists the sections that still have no content.

### Pages

**Manage Pages** adds pages at `/page/<slug>`, written in Markdown. Privacy Policy and Terms of Service are included: review them before you go live. Two short codes are available:

```html
<!-- [contact-form] -->
<!-- [map:Your address] -->
```

### Blog

**Manage Blog** has posts and categories. Posts are written in Markdown and can have an image and a **Publish At** date, so you can schedule them.

### Custom code

**Custom Code** adds your own code to the head and the end of the body of every central page, for analytics or a chat widget. It isn't added to workspaces.
