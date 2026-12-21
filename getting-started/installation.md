---
title: Installation Guide
outline: deep
---

# Installation steps

Check the [Installation Requirements](/getting-started/#installation-requirements) first. There are step-by-step guides for [cPanel](/getting-started/installation-cpanel), [Forge/Ploi](/getting-started/installation-forge-ploi) and [ViteVPS](/getting-started/installation-vitevps) too.

::: info Using Git?
`vendor` and `public/assets` are not in version control, so install the dependencies with `composer install` and build the app with `pnpm i && pnpm build` on every deploy. Uploads are saved in `public/asset`: keep that folder between deploys. Read [Deploying with git](/getting-started/update#deploying-with-git) before you update.
:::

## 1. Upload the files

Upload **_all the files & folders_** to your server.

::: tip Root path
Set the root path of your domain or subdomain to the `public` folder. For a subfolder, send all traffic to its `public` folder, and don't allow web access to the folder that holds the uploaded files.
:::

## 2. Create the database

Create a MySQL or MariaDB database and a user, then give the user all privileges on the database.

## 3. Run the installer

<!--@include: ./parts/installer-steps.md-->

::: info Didn't understand any step?
If you need further assistance, please validate your purchase code at [support portal](https://tecdiary.com/support) and ask question there.
:::

::: details Not familiar with Servers?
We offer installation service for $20.00, you can [Open Ticket](https://tecdiary.com/support/tickets/create) to request installation.
:::

## After Installation

1. Set up the [cron job and queue worker](/guide/settings#cron-job-and-queue-worker). Recurring transactions, alerts, emails, imports and integrations need them.
2. Add your account, store and taxes.
3. Check the settings: app, mail, payment and scale barcode.
4. Add brands, categories, units and products.
