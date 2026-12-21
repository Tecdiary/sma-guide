---
title: Update Guide
outline: deep
---

# Update Guide

::: danger Can't update v3 to v4
Version 4 can't be installed over version 3. Install version 4 fresh, then use **Settings → Import Data from SMA v3** to copy your products, customers, suppliers, sales, purchases and other records from the v3 database.
:::

::: info SaaS version?
The SaaS version has its own steps. See [Updating](/saas-cloud-version/installation#updating).
:::

## One click update (recommended)

From version 4.0.0-rc.8, go to **Settings → System Update** and click **Check for Updates**. Install each new version from the list. The site goes into maintenance mode while an update installs, then runs its migrations and clears the caches.

::: warning Backup First!
Make sure you have a recent backup of your database and files before updating.
:::

### Automatic updates

On the same page, **Automatic Update** installs new versions on the days and at the time you choose. It is off by default. Pick a quiet time, and make sure the [cron job](/guide/settings#cron-job-and-queue-worker) runs every minute.

## Manual update

Use the manual steps if you are on a version older than 4.0.0-rc.8, or if the one click update can't write to your files.

::: warning Backup First!
Please backup your database, `.env` file, `public/asset` and `storage/app` folders.
:::

1. Upload the **_latest files & folders_** to replace the old ones.

2. Run the **_migration command_**

   ```sh
   # cd /path/to/uploaded/folder
   php artisan migrate --force

   ```

   ::: info Info!
   If you get the output `INFO  Nothing to migrate.` then you are fine as there is no database change made in the current update.
   :::

3. Restore the `.env`, `public/asset` and `storage/app` folders.

4. Restart the queue worker so it loads the new code:

   ```sh
   php artisan queue:restart
   ```

## Deploying with git

If you deploy from a git repository (Forge, Ploi, ViteVPS or your own script), update through the repository:

1. Download the new version and copy its files over your repository folder.
2. Commit and push.
3. Deploy. Your deployment script runs `composer install`, builds the front end and runs the migrations.

::: warning Don't use the one-click update with git deploys
**Check for Updates** and **Automatic Update** change the files on the server only. The next deploy brings back the old code from your repository, while the database stays on the newer version. Keep **Automatic Update** off.
:::

::: info Didn't understand any step?
If you need further assistance, please validate your purchase code at [support portal](https://tecdiary.com/support) and ask question there.
:::
