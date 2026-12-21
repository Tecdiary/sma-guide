---
title: Installation Guide for ViteVPS
outline: deep
---

# Installation on a VPS using ViteVPS

[ViteVPS](https://vitevps.com) is our app for Mac, Windows, Linux, iPhone, iPad and Android. It sets up a new Ubuntu server over SSH, with nginx, PHP, MySQL, Valkey (Redis), Node, a firewall, fail2ban and free SSL certificates. Then it deploys your sites from git, with zero downtime. There is no monthly panel fee: one server and two websites are free.

This guide takes you from a new VPS to a running Stock Manager Advance.

::: info What you need

- **ViteVPS** installed on your computer.
- A **new VPS** with Ubuntu 24.04 or 26.04 and at least **2 GB RAM**. Building the front end needs the memory. See [Server Recommendation](/getting-started/#server-recommendation).
- A **domain or subdomain** whose DNS you can change.
- A **GitHub or GitLab account**: ViteVPS deploys from a git repository.
- Your **Tecdiary.com email or username** and your **license key** (purchase code).

:::

## 1. Put the files in a private repository

ViteVPS deploys every site from git. Extract the Stock Manager Advance download and push it to a new **private** repository.

::: danger Keep the repository private
The files are licensed to you. Never push them to a public repository.
:::

```sh
cd stock-manager-advance
git init
git add .
git commit -m "Stock Manager Advance"
git branch -M main
git remote add origin git@github.com:your-name/sma.git
git push -u origin main
```

`vendor`, `node_modules`, the built `public/assets`, uploads in `public/asset` and `.env` must not go into the repository. The `.gitignore` file in the download already keeps them out; it's a hidden file, so check it was extracted. The server installs and builds these on every deploy.

::: tip Connect your git account first
In ViteVPS, open **Settings → Source control** and connect GitHub or GitLab with a personal access token. The site form can then list your repositories, and ViteVPS adds the deploy key to the repository for you.
:::

## 2. Add and set up the server

1. In ViteVPS, open **Servers → Add server**. Enter a name, choose the **App** type and enter the server's IP address. The SSH user is `root`.

   Or choose **New server at a cloud provider** to order the server from Hetzner, DigitalOcean, Vultr or Linode inside ViteVPS.

2. Follow the wizard to add the SSH key to the server, then click **Test connection**.
3. On the server's **Overview**, click **Provision this server** and choose:
   - **PHP**: 8.4 or newer.
   - **Database**: **MySQL 8.4**. The installer works with MySQL only, so don't choose PostgreSQL. On an arm64 server, MySQL 8.4 needs Ubuntu 26.04.
   - **Cache**: Valkey.
   - **Timezone**: yours.
4. Start it and wait for **The server is ready**. ViteVPS installs everything, then turns off root and password login.

::: warning Failed logins
The server runs fail2ban. Five failed SSH logins block your IP address for one hour.
:::

### Install pnpm

The front end is built with pnpm. Open the server's **Settings** tab and install **pnpm** for the server's Node version.

## 3. Add the site

1. Point your domain's **A record** to the server's IP address.
2. Click **Add site** on the server and fill in the form:
   - **Domain**: for example `pos.yourdomain.com`. This can't be changed later.
   - **Repository** and **Branch**: the private repository from step 1, branch `main`.
   - **Type**: **Laravel**. ViteVPS picks it for you from `composer.json`.
   - **PHP**: 8.4 or newer.
   - **Database**: leave it on. ViteVPS creates the database and user, and writes them into the site's `.env`.
3. Create the site.
4. Open the site's **Domains** tab and click **Add certificates** to get a free Let's Encrypt certificate.

::: tip Get the certificate before you install
The installer saves the address you open it with as the app URL. Install over `https://` so the app URL is right from the start.
:::

## 4. Prepare the site before the first deploy

### Shared path for uploads

Product images, logos and other uploads are saved in `public/asset`. Each deploy creates a new release folder, so this folder must be shared between releases, or uploads disappear after the next deploy.

Open the site's **Settings** tab, click **Manage** next to **Shared paths**, then **Add path**. Enter `public/asset` and click **Save**. Keep `.env` and `storage` in the list.

### Deploy script

Open **Deploy → Deploy script** and replace it with:

```sh
$VITEVPS_COMPOSER install --no-dev --no-interaction --no-progress --prefer-dist --optimize-autoloader

pnpm install --frozen-lockfile
pnpm run build

# Uploads are kept in shared/public/asset (see Shared paths)
mkdir -p "$VITEVPS_SITE_PATH/shared/public/asset"

$VITEVPS_PHP artisan storage:link --force

# Migrate and cache only after the web installer has finished
if grep -q '^APP_INSTALLED=true' .env; then
    $VITEVPS_PHP artisan migrate --force
    $VITEVPS_PHP artisan optimize:clear
fi
```

::: info Why wait for the installer?
The installer creates the database tables and then sets `APP_INSTALLED=true`. Running migrations or caching the configuration before that breaks the installation.
:::

### Environment

Open the **Environment** tab. ViteVPS starts sessions and the cache in the database, but the tables don't exist until the installer creates them. Change these two lines and save:

```ini
SESSION_DRIVER=file
CACHE_STORE=file
```

The installer switches them back to `database` when it finishes.

Note the `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD` values: you need them in the installer.

## 5. Deploy

Click **Deploy**. The first deploy installs the Composer packages and builds the front end, which takes a few minutes. You can follow the log.

The log may warn that `.env` lacks some keys from `.env.example`. That's expected: the app has defaults for them.

## 6. Run the installer

Open `https://yourdomain.com/install`. In the **Settings** step, the database host is `127.0.0.1` and the port is `3306`. The database name, username and password are the `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD` values from the **Environment** tab. ViteVPS installs every PHP extension the **Server** step checks.

<!--@include: ./parts/installer-steps.md-->

## 7. After installation

1. **Deploy once more.** The installer has now set `APP_INSTALLED=true`, so this deploy runs the migrations.
2. **Scheduler**: on the site's **Overview**, turn on **Scheduler** in the **Laravel** panel. It runs recurring transactions, alerts, exchange rates, fiscal reporting, integrations and more.
3. **Queue worker**: on the site's **Overview**, click **+** on **Background processes**, choose **Queue worker**, set `--tries` to `3` and `--timeout` to `90`, and save. ViteVPS restarts it after every deploy.
4. **Push to deploy** (optional): turn it on under **Deploy → Push to deploy** to deploy every time you push to the branch.
5. **Backups**: add a database backup on the server's **Backups** tab, then turn on **Back up the database before each deploy** on the site's **Deploy** tab.
6. **Protect this site** (optional): on the site's **Settings** tab. ViteVPS then asks before every change and refuses deletes.

Then set up your account, store, taxes and settings, as in [After Installation](/getting-started/installation#after-installation).

::: details Inertia SSR (optional)
Server-side rendering makes the first page load faster. To use it, change `pnpm run build` in the deploy script to `pnpm run build:ssr`, turn on **Inertia SSR** in the **Laravel** panel on the site's **Overview**, then deploy.
:::

## Updating

With ViteVPS, the code comes from your repository. Update it there:

1. Download the new version and copy its files over your repository folder.
2. Commit and push.
3. Click **Deploy**, or let push-to-deploy run. The deploy script runs the migrations.

::: warning Don't use the one-click update with ViteVPS
**Check for Updates** and **Automatic Update** (in **Settings → System Update**) change the files of the live release only. The next deploy brings back the old code from your repository, and the database is then newer than the code. Keep **Automatic Update** off.
:::

If a deploy goes wrong, **Roll back** (next to **Deploy**) makes the previous release live in a few seconds. A rollback doesn't undo migrations, so restore a backup if the older code can't work with the newer database.

## Troubleshooting

- **The installer or the app shows an error**: open the site's **Logs** tab. It shows `storage/logs`, nginx and PHP-FPM logs live.
- **The deploy fails at `pnpm`**: check that pnpm is installed for the server's Node version (step 2). If the build is killed, the server needs more memory.
- **Uploaded images are gone after a deploy**: check that `public/asset` is in **Shared paths**, then upload them again.
- **Changes to `.env` have no effect**: if the configuration is cached. Run `php artisan optimize` on the **Commands** tab, or deploy.
- **ViteVPS can't connect to the server**: you may be blocked by fail2ban after failed logins. Wait one hour, or unblock your address from another device on the server's **Security** tab.

::: info Need help?
For ViteVPS, see its user guide in the app. For Stock Manager Advance, validate your purchase code at the [support portal](https://tecdiary.com/support) and ask there.
:::
