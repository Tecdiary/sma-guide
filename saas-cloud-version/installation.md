---
title: SaaS Installation
outline: deep
---

# SaaS Installation

The SaaS version installs like the standard version, with extra steps for the wildcard domain, billing and background jobs. Use a VPS: shared hosting rarely offers wildcard SSL and a permanent queue worker.

## Requirements

- Everything in [Installation Requirements](/getting-started/#installation-requirements)
- A domain with **wildcard DNS** (`*.yourdomain.com`)
- A **wildcard SSL certificate**
- A **queue worker** and the **cron job**
- A **Stripe** or **Paddle** account

## 1. Set up the domain

Add two DNS records that point to your server:

| Type | Name | Value               |
| ---- | ---- | ------------------- |
| A    | `@`  | Your server's IP    |
| A    | `*`  | Your server's IP    |

Then make the site answer for both `yourdomain.com` and `*.yourdomain.com`, and install an SSL certificate that covers both. Let's Encrypt checks wildcard certificates through DNS, so your panel may ask for a DNS record or an API token.

::: tip Using ViteVPS?
Follow the [ViteVPS guide](/getting-started/installation-vitevps). Then, on the site's **Domains** tab, click **Edit** on the domain, turn **Wildcards** on, and click **Issue** to get the wildcard certificate.
:::

## 2. Install the app

1. Upload the files and create the database, as in the [Installation Guide](/getting-started/installation).
2. Copy `.env.example` to `.env` if there is no `.env` yet, and set your main domain:

   ```ini
   APP_URL=https://yourdomain.com
   CENTRAL_DOMAINS=yourdomain.com
   ```

3. Open `https://yourdomain.com/install` and complete the [installer](/getting-started/installation#_3-run-the-installer).

::: warning Install on your main domain
The installer saves the domain you open it on as the central domain. Don't run it on a subdomain unless that subdomain is your central site.
:::

The admin account you create is the **Landlord**. It manages the platform and isn't part of any workspace.

`CENTRAL_DOMAINS` accepts several domains, separated by commas. Any other host is treated as a workspace. Leave `SESSION_DOMAIN` empty (`null`), so each workspace keeps its own login session.

## 3. Start the background jobs

Creating a workspace, sending notifications and removing deleted data all run in the background.

1. Set the queue connection in `.env`. Use `redis` if you have it:

   ```ini
   QUEUE_CONNECTION=database
   ```

2. Keep a queue worker running and add the cron job. See [Cron job and queue worker](/guide/settings#cron-job-and-queue-worker).

The scheduler runs each workspace's jobs (recurring transactions, low stock alerts, exchange rates and so on) one workspace at a time. You need only one cron job for the whole platform.

## 4. Configure the site

Sign in on your main domain as the Landlord, then open **Site Settings** from the user menu.

1. **General Settings**: replace the sample name, phone, email and address with your own.
2. **Payment Settings**: choose your currency code and gateway, and enter the keys. See [Payment gateway](#payment-gateway).
3. Create at least one plan under **Manage Plans**. See [Plans](/saas-cloud-version/admin#plans).
4. Set up email under [Notification Channels](/saas-cloud-version/admin#notification-channels). Customers must verify their email address before they can subscribe.
5. Set **Mode** to **Public**.

::: warning The site starts in maintenance mode
After installation, visitors can't sign up until you change **Mode** to **Public** in **General Settings**.
:::

## Payment gateway

Choose **Stripe** or **Paddle** in **Site Settings → Payment Settings** before you create plans. Plans are created at the selected gateway when you save them.

Both use the same webhook URL:

```
https://yourdomain.com/saas/gateway/webhook
```

### Stripe

1. Enter the **Stripe Publishable Key** and **Stripe Secret Key**.
2. Create the webhook. This command adds it with every event the app needs:

   ```sh
   php artisan cashier:webhook --url "https://yourdomain.com/saas/gateway/webhook"
   ```

   You can also add it in the Stripe dashboard with these events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `customer.updated`, `customer.deleted`, `payment_method.automatically_updated`, `invoice.payment_action_required` and `invoice.payment_succeeded`.

3. Copy the webhook's signing secret to **Stripe Webhook Secret** and save.
4. In Stripe's billing settings, choose to **cancel the subscription** when all payment retries fail. If Stripe leaves it unpaid or past due instead, the workspace stays open.

### Paddle

1. Enter the **Paddle Seller ID**, **Paddle Client Side Token** and **Paddle API Key**. **Paddle Retain Key** is optional.
2. In Paddle, add a notification destination with the webhook URL and these events: customer updated, transaction completed, transaction updated, subscription created, subscription updated, subscription paused and subscription canceled.
3. Copy its secret to **Paddle Webhook Secret** and save.

To test, tick **Use Paddle sandbox environment** and use sandbox keys. Sandbox and live are separate Paddle accounts, so save each plan again after you switch.

::: danger Always set the webhook secret
Webhooks are refused without it. With Paddle, workspaces are created by the webhook, so no workspace is created until it works.
:::

## Dedicated databases

To give a plan's workspaces their own databases, the database user in `.env` must be allowed to create databases. The databases are created on the same server and named `tenant_<subdomain>_<id>`:

```sql
GRANT ALL PRIVILEGES ON `tenant\_%`.* TO 'your_db_user'@'localhost';
```

Then tick **Automatically provision a dedicated database for subscribers of this plan** on the plan.

## Updating

One-click and automatic updates are switched off in the SaaS version, because they only handle a single install. Update manually:

1. Back up the central database, every `tenant_…` database, `.env` and your uploads.
2. Replace the files with the new version, or deploy them [with git](/getting-started/update#deploying-with-git).
3. Run the migrations for the central database, then for the dedicated databases:

   ```sh
   php artisan migrate --force
   php artisan tenant:migrate --force
   ```

4. Clear the caches and restart the queue worker:

   ```sh
   php artisan optimize:clear
   php artisan queue:restart
   ```

If your deployment script runs the migrations, add the `tenant:migrate` line after `migrate`. `php artisan optimize` is safe to use: it skips the route cache, which the SaaS version doesn't support.

::: danger Don't run `saas:db-seed` on a live site
It puts the default site settings back and overwrites yours. The installer already runs it once.
:::

## Troubleshooting

### A workspace address doesn't open

1. Check that `*.yourdomain.com` points to the server and the certificate covers it.
2. Check that `CENTRAL_DOMAINS` in `.env` has your main domain only, without `https://`.
3. Clear the caches: `php artisan optimize:clear`.

An address with no active workspace is sent to your main site.

### A new workspace stays on "being setup"

Check that the queue worker is running, then look in `storage/logs/`.

### A workspace shows a 503 error

Its dedicated database isn't ready. Open **List Tenants** and click **Retry**, or run `php artisan tenant:provision <subdomain>`. If it fails again, check that the database user can create databases.

### A subscription isn't created

1. Check the gateway keys and the webhook secret in **Site Settings**.
2. Check in Stripe or Paddle that the webhook deliveries succeed.
3. Check `storage/logs/`.
