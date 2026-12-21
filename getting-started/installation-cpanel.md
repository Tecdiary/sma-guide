---
title: Installation Guide for cPanel
outline: deep
---

# Installation on cPanel

Please follow these steps. The examples use `cpaneluser` for your cPanel username and `sma` for the folder that holds the app's files. Change both to your own.

## 1. Choose PHP 8.4

1. In cPanel, open **MultiPHP Manager**, select your domain and set **PHP 8.4** or newer.
2. If your host has **Select PHP Version** (CloudLinux), select PHP 8.4 there too, and turn on these extensions: `curl`, `mbstring`, `openssl`, `pdo_mysql`, `tokenizer`, `xml`, `zip`, `ctype` and `json`.

## 2. Decide where the app lives

Upload the files to a folder **outside** `public_html`, for example `/home/cpaneluser/sma`. Only its `public` folder may be reachable from the web. Pick one of these:

### Main domain `https://yourdomain.com`

Replace `public_html` with a symbolic link to the app's `public` folder. Connect with SSH or open cPanel **Terminal**:

```sh
cd /home/cpaneluser
mv public_html public_html_old
ln -s /home/cpaneluser/sma/public /home/cpaneluser/public_html
```

The first command keeps your old `public_html` as `public_html_old`. Delete it once the app works.

### Subfolder `https://yourdomain.com/subfolder`

Create a symbolic link named `subfolder` inside `public_html` that points to the app's `public` folder. The `subfolder` folder must not exist yet:

```sh
ln -s /home/cpaneluser/sma/public /home/cpaneluser/public_html/subfolder
```

### Subdomain `https://subdomain.yourdomain.com`

When you create the subdomain in cPanel, set its **Document Root** to `/home/cpaneluser/sma/public`. No symbolic link is needed.

::: warning Don't put the app inside `public_html`
If the subdomain's root is something like `/home/cpaneluser/public_html/sma/public`, anyone can open `https://yourdomain.com/sma/` and read files such as `.env`. Keep the app outside `public_html`.
:::

### No SSH or Terminal?

You can create the symbolic link with a PHP script instead.

1. Create a file such as `createsymlink.php` in a folder you can open in the browser (for example, `public_html` for the subfolder setup).
2. Add this code and change the two paths:

   ```php
   <?php
   $targetFolder = '/home/cpaneluser/sma/public';
   $linkFolder = '/home/cpaneluser/public_html'; // or /home/cpaneluser/public_html/subfolder

   if (is_link($linkFolder)) {
       unlink($linkFolder);
   } elseif (file_exists($linkFolder)) {
       rename($linkFolder, $linkFolder . '_old'); // keep the old folder
   }

   echo symlink($targetFolder, $linkFolder)
       ? 'Symbolic link created successfully.'
       : 'Error while creating symbolic link.';
   ```

3. Open the file in your browser once, then delete it.

For the main domain, the script replaces `public_html`, so put it in another folder you can reach, such as a subdomain's folder.

## 3. Upload the files

1. Log in to cPanel and click **_File Manager_**
   ![File Manager](/1-file-manager.png)
2. Create the app's folder (for example `sma` in your home folder), open it and click **_Upload_**
3. Select the SMA download file and click **_Select File_**
   ![Upload File](/2-upload-file.png)
4. Once uploaded, go back to the folder
5. Right click on the uploaded zip and **_Extract_**
6. If it was extracted into another folder, open that folder
7. Select all files and **_Move_** them to the app's folder
   ![Public Html folder](/3-public_html-folder.png)

::: tip Hidden files
Click **Settings** in File Manager and tick **Show Hidden Files (dotfiles)**, so files like `.env.example` and `.htaccess` are moved too.
:::

## 4. Create the database and user

1. From the cPanel Home, click **_MySQL Database_** in the Databases section
   ![Databases](/4-mysql-db.png)
2. Add a new database
3. Add a new user and note the password
4. Add the user to the database: select the database and the user and click **_Add_**
5. Check the database and user, then select **_All Privileges_** and click **_Make Changes_**
   ![Database Privileges](/4-db-privileges.png)

## 5. Run the installer

<!--@include: ./parts/installer-steps.md-->

## 6. Cron job and queue

1. In cPanel, open **Cron Jobs** and add a job that runs **once per minute** (`* * * * *`):

   ```sh
   cd /home/cpaneluser/sma && /usr/local/bin/php artisan schedule:run >> /dev/null 2>&1
   ```

   The PHP path depends on your host. With MultiPHP it is often `/opt/cpanel/ea-php84/root/usr/bin/php`. Ask your host if you're not sure.

2. By default, queued work runs straight away during the request (`QUEUE_CONNECTION=sync` in `.env`). That works, but imports, PDFs and emails make the page wait. To run them in the background, set `QUEUE_CONNECTION=database` in `.env` and add a second cron job that runs once per minute:

   ```sh
   cd /home/cpaneluser/sma && /usr/local/bin/php artisan queue:work --stop-when-empty --tries=3 --timeout=50 >> /dev/null 2>&1
   ```

See [Cron job and queue worker](/guide/settings#cron-job-and-queue-worker) for more.

::: info Didn't understand any step?
If you need further assistance, please validate your purchase code at [support portal](https://tecdiary.com/support) and ask question there.
:::

::: details Want to request installation service?
We offer installation service for $20.00, you can [Open Ticket](https://tecdiary.com/support/tickets/create) to request installation.
:::
