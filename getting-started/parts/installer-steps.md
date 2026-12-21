Open the installer by adding `/install` to the app's address. `install` is a route, not a folder.

```sh
https://yourdomain.com/install
https://yourdomain.com/subfolder/install
https://subdomain.yourdomain.com/install
```

::: warning The installer doesn't open?
Check the folder path and the upload, then look for errors in `storage/logs/`. If SSL is on but not set up correctly, you can also get a redirect error.
:::

::: tip Rather not fill a form?
The first screen offers **Install with AI**. Tell the assistant about your server in plain language, and it checks the requirements, connects to your database and installs the app for you. You need an API key from Anthropic, OpenAI or DeepSeek.
:::

The installer has four steps:

1. **Get Started** lists what you need: your purchase details, your database details and your mail server details.
2. **Server** checks the PHP version, the PHP extensions and that `storage` and `bootstrap/cache` are writable. It also checks that the web root points at the `public` folder. If it shows an error, enable the extension or fix the folder permissions or web root, then check again.
3. **Settings**: fill in
   - **Purchase Verification**: your Tecdiary.com email or username, and your license key (purchase code).
   - **Database Server Details**: host, port, username, password and database name. Leave **Socket** empty unless your host gives you one.
   - **Mail Server Details**: SMTP (host, port, username, password and encryption) or SendMail (path). You can change this later in the settings.
   - **Create Admin Account**: your name, username, email and password.
4. **Finalize**: click **Add Default Data (minimal)** if you want a default account, store, category and product. Then click **Finalize**.

::: danger Server error?
Check the Laravel logs in `storage/logs/`. If you don't understand the error, ask at the [support portal](https://tecdiary.com/support) with the error details.

_Don't post private data in a question. Ask the question, then add the confidential details as a private reply._
:::
