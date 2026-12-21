---
title: Installation Guide for Forge & Ploi
outline: deep
---

# Installation on a VPS using Laravel Forge or Ploi

Server management services like Laravel Forge and **_[Ploi.io](https://ploi.io/register?referrer=zSYvfFWKC1md6sOD1QD4)_** set up and manage your VPS for you. The examples below use Forge. Ploi, Cloudways and RunCloud have the same steps under similar names. Prefer a desktop app with no monthly fee? See [ViteVPS](/getting-started/installation-vitevps).

## Add Site

![Forge Site](/forge-site.png)

Add a site to your server, then link a git repository or upload the files manually. If you use git, keep the repository **private**.

::: info Using Git?
`vendor` and `public/assets` are not in version control, so the deployment script installs the dependencies with `composer install` and builds the app with `pnpm`. Make sure pnpm is installed on the server.
:::

::: warning Git repo error
If you get an error while installing the git repo, please disable the composer install command then try again.
:::

::: details VPS for this app only?
If you only want to use your VPS for this application then we can help you manage server using Laravel forge.
:::

### Deployment Script

Every server management service has a deployment script. Here is the Laravel Forge version:

```sh
cd /home/forge/yourdomain.com

# Using a git repository? If you upload the files manually, remove the line below
git pull origin $FORGE_SITE_BRANCH

# Install packages
$FORGE_COMPOSER install --no-dev --no-interaction --prefer-dist --optimize-autoloader

# Build the front end
pnpm install --frozen-lockfile
pnpm run build

# Prevent concurrent php-fpm reloads...
touch /tmp/fpmlock 2>/dev/null || true
( flock -w 10 9 || exit 1
    echo 'Reloading PHP FPM...'; sudo -S service $FORGE_PHP_FPM reload ) 9</tmp/fpmlock

if [ -f artisan ]; then
    $FORGE_PHP artisan storage:link --force

    # Migrate and cache only after the web installer has finished
    if grep -q '^APP_INSTALLED=true' .env; then
        $FORGE_PHP artisan migrate --force
        $FORGE_PHP artisan optimize
    fi

    $FORGE_PHP artisan queue:restart
fi

# Restart Inertia SSR, if you enabled it for the site
$FORGE_PHP artisan inertia:stop-ssr

echo "Deployed!"
```

::: info Why wait for the installer?
The installer creates the database tables and then sets `APP_INSTALLED=true`. Running migrations or caching the configuration before that breaks the installation. After the installer finishes, deploy once more.
:::

::: tip Changed the environment?
The deploy script caches the configuration, so changes to `.env` only apply after the next deploy (or `php artisan optimize`).
:::

### Zero-downtime deployments

Each zero-downtime deploy creates a new release folder. Forge keeps `storage` and `.env` between releases, but uploads (product images, logos) are saved in `public/asset`, which would start empty in every release. The script below keeps them in `storage/asset` and links `public/asset` to it:

```sh
$CREATE_RELEASE()

cd $FORGE_RELEASE_DIRECTORY

# Keep uploads between releases
mkdir -p storage/asset
rm -rf public/asset
ln -sfn ../storage/asset public/asset

$FORGE_COMPOSER install --no-dev --no-interaction --prefer-dist --optimize-autoloader
$FORGE_PHP artisan storage:link --force

pnpm install --frozen-lockfile
pnpm run build

if grep -q '^APP_INSTALLED=true' .env; then
    $FORGE_PHP artisan migrate --force
    $FORGE_PHP artisan optimize
fi

$ACTIVATE_RELEASE()

$RESTART_QUEUES()
```

::: warning Already deployed with zero downtime?
Before you deploy with this script for the first time, copy the images from the live release's `public/asset` folder into the shared `storage/asset` folder, so they aren't lost.
:::

### SSL, queue and scheduler

1. Install SSL for your site. Almost every service offers free Let's Encrypt certificates. Install over `https://`, because the installer saves the address you use as the app URL.
2. Add a **queue worker** for the site, with `--tries=3` and `--timeout=90`. With Redis, set `QUEUE_CONNECTION=redis` in the site's environment (`.env`) and use the `redis` connection for the worker.
3. Add the Laravel **scheduler**, running `schedule:run` every minute. In Forge it is on the site's **Scheduler** page; in Ploi, add a cron job. See [Cron job and queue worker](/guide/settings#cron-job-and-queue-worker).

## Create Database

Please create database and user then assign all privileges to the user on the database.

![Forge Server Database](/forge-server-database.png)

## Run the installer

<!--@include: ./parts/installer-steps.md-->

## Updating

If you deploy from git, update the code in your repository and deploy. Don't use **Check for Updates** or **Automatic Update** in the app. See [Deploying with git](/getting-started/update#deploying-with-git).

::: info Didn't understand any step?
If you need further assistance, please validate your purchase code at [support portal](https://tecdiary.com/support) and ask question there.
:::
