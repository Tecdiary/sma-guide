# WooCommerce Integration — User Guide

How to connect a WooCommerce store so that its stock always matches this app and its
orders arrive here as sales.

The integration works in two directions:

| Direction               | What happens                                                                                                |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Stock → WooCommerce** | Every stock change in one chosen store is sent to WooCommerce within seconds. This app is the stock master. |
| **Orders → this app**   | Paid or accepted WooCommerce orders are imported as sales. Cancelled or refunded orders reverse the sale.   |

Both directions can be turned on and off separately.

---

## Before you start

You need:

- A WooCommerce store (WordPress with WooCommerce 3.5 or later) that this app can reach
  over the internet.
- A WordPress administrator login, to create REST API keys.
- The **settings** permission in this app.
- Products whose **SKU in WooCommerce** is the same as the **product code** here. This is
  how the two systems recognise each other's products.

This app must also be reachable from the WooCommerce site, because WooCommerce sends orders
to it. A site on your own computer (for example `sma.test`) cannot receive them. Orders are
still picked up every 10 minutes by polling, so you can test without that.

---

## 1. Create the WooCommerce API keys

1. In WordPress, open **WooCommerce ▸ Settings ▸ Advanced ▸ REST API**.
2. Click **Add key**.
3. Enter a description (for example _SMA_), choose an administrator user and set
   **Permissions** to **Read/Write**.
4. Click **Generate API key** and keep the page open. You need the **Consumer key**
   (`ck_…`) and **Consumer secret** (`cs_…`). The secret is shown only once.

---

## 2. Connect

Open **Third-Party Integrations ▸ WooCommerce**. The **Connection** tab has these fields:

| Field                 | What to enter                                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Store URL**         | The address of the WordPress site, e.g. `https://shop.example.com`. Use the final address: if the site redirects, you get an error. |
| **Consumer Key**      | The `ck_…` key. Leave blank later to keep the saved one.                                                                            |
| **Consumer Secret**   | The `cs_…` secret. Leave blank later to keep the saved one.                                                                         |
| **Stock Store**       | The store here whose stock is sent to WooCommerce. Imported orders are also recorded in this store.                                 |
| **Sales Recorded By** | The user shown as the creator of imported sales. If empty, the first Super Admin is used.                                           |
| **Fallback Customer** | The customer used when an order cannot be matched to a customer. If empty, the default walk-in customer is used.                    |

And these switches:

| Switch                                          | Effect                                                              |
| ----------------------------------------------- | ------------------------------------------------------------------- |
| **Enable WooCommerce Integration**              | Master switch. Nothing is sent or imported while it is off.         |
| **Push stock changes to WooCommerce**           | Sends stock of linked products to WooCommerce.                      |
| **Import WooCommerce orders as sales**          | Imports orders and reverses cancelled ones.                         |
| **Create customers from order billing details** | Creates a new customer when a paid order's email is not known here. |

Click **Save**, then **Test Connection**. A working connection shows
_Connected, N products on WooCommerce._

When you save with the integration enabled, the app registers two webhooks in WooCommerce
(_order created_ and _order updated_) pointing at the **Webhook URL** shown on the page. You
do not need to add them yourself. You can see them in WordPress under **WooCommerce ▸
Settings ▸ Advanced ▸ Webhooks**, named _SMA order.created_ and _SMA order.updated_.

> **http or https?** Both work. Sites on `https://` are signed in with the keys directly;
> plain `http://` sites use the signed (OAuth 1.0a) method that WooCommerce requires there.
> Use `https://` for any live store.

---

## 3. Link products

Open the **Products** tab and click **Link Products**. The app reads every WooCommerce
product and matches it:

- **Simple products** link to a product here with the same code. Only **Standard** products
  are linked; services, combos and digital products are not.
- **Variable products** link each variation separately:
  1. by the variation's own SKU, matched against variation codes here, or
  2. by its attributes (for example _Color: Black, Size: M_) against the variation options
     here. Names and values are compared without regard to case. If the attribute names
     differ but the values match exactly one variation, that one is used.

  The parent product is linked too, and WooCommerce shows it with the total of its
  variations.

The tab then shows:

| Figure                        | Meaning                                               |
| ----------------------------- | ----------------------------------------------------- |
| **Linked**                    | Number of links (products and variations)             |
| **Local products not linked** | Standard products here that have no WooCommerce match |
| **Last linked**               | When linking last ran                                 |
| **Last stock push**           | When stock was last sent                              |

Below that, **Unmatched WooCommerce items** lists every WooCommerce product or variation that
found no match, with its SKU. Fix the SKU on either side and click **Link Products** again.

Run **Link Products** again whenever you add products or change SKUs. Linking is not
scheduled. A link whose WooCommerce product has gone is removed on the next run.

---

## 4. Send stock

Click **Push All Stock Now** once after linking. This sends the current stock of every
linked product, even if it has not changed.

From then on stock is sent by itself:

- **On every change.** Any stock movement in the Stock Store (sale, purchase, return,
  transfer, adjustment, stock count) sends that product's new quantity about 5 seconds
  later. Several changes to the same product in quick succession are sent as one.
- **Every 15 minutes** a check sends any product whose quantity differs from what was last
  sent. This catches anything missed while WooCommerce was down.

What is sent:

- The **total quantity** in the Stock Store, not the change. Sending the same number twice
  does no harm.
- Whole numbers only. Fractions are rounded down (2.7 becomes 2).
- For a variable product, each variation gets its own quantity, and the parent gets the sum
  of its variations (negative variations count as zero).
- A product marked **Don't track stock** here is set in WooCommerce to _not manage stock_
  and _In stock_.

Only the Stock Store counts. Stock in your other stores is never sent.

---

## 5. Orders

### How orders arrive

- **Instantly**, through the webhooks, when an order is created or changed in WooCommerce.
- **Every 10 minutes**, by asking WooCommerce for orders changed since the last check. This
  is the safety net for missed webhooks.

Each order is read fresh from WooCommerce before anything is done, so a late or repeated
delivery always acts on the order as it is now. An order is never imported twice.

### What happens for each order status

| WooCommerce status             | What the app does                                                          |
| ------------------------------ | -------------------------------------------------------------------------- |
| Processing, On hold, Completed | Imports the order as a sale (once)                                         |
| Cancelled, Refunded, Failed    | Deletes the imported sale and its WooCommerce payment, returning the stock |
| Pending payment, Draft, others | Nothing                                                                    |

If a cancelled order is later reopened in WooCommerce, the same sale is restored.

A sale is **not** reversed automatically if someone has recorded another payment on it in
this app. The order shows an error on the **Orders** tab and you reverse the sale by hand.

### The imported sale

| Sale field | Taken from                                                                      |
| ---------- | ------------------------------------------------------------------------------- |
| Date       | The order's creation date                                                       |
| Reference  | `WC-` and the order number, e.g. `WC-1234`                                      |
| Store      | The Stock Store                                                                 |
| Created by | **Sales Recorded By**                                                           |
| Customer   | See below                                                                       |
| Items      | Each order line, at the price WooCommerce charged including tax                 |
| Discount   | Coupon discounts, per item                                                      |
| Tax        | WooCommerce's tax on each line, as charged; your tax rates here are not applied |
| Shipping   | WooCommerce shipping, shipping tax and any fees, added together                 |
| Details    | The customer's order note                                                       |
| Payment    | One payment by method **WooCommerce** for the full amount, if the order is paid |

WooCommerce has already sold the goods, so the import never refuses a sale for low stock.
Stock here can go negative. The stock change is then sent back to WooCommerce like any
other.

### Which customer

| Situation                                                                                       | Customer used                           |
| ----------------------------------------------------------------------------------------------- | --------------------------------------- |
| Paid order, email matches a customer here                                                       | That customer                           |
| Email not known here and **Create customers** is on                                             | A new customer from the billing details |
| No email, **Create customers** off, or an unpaid order whose email matches an existing customer | The **Fallback Customer**               |

Unpaid orders are never put on an existing customer's account, because WooCommerce does not
check that the buyer owns the email address.

### Orders tab

Lists the 50 most recent orders received, with their WooCommerce status, the sale they
became and any error. It refreshes itself every 10 seconds and shows the time of the last
poll.

An order that failed, for example because a line is not linked to a product, shows the
reason and a **Retry** link. Fix the cause (usually: set the SKU and run **Link Products**),
then click **Retry**.

---

## Logs

The **Logs** tab records every exchange with WooCommerce: stock pushes (with the quantity
before and after), order webhooks, imports, cancellations, polls, linking, webhook
registration, connection tests and settings changes. Filter by action, status (success,
failed, skipped), direction (inbound, outbound, internal), date or text. Click a row to see
its details, such as WooCommerce's exact error response.

The page refreshes itself every 10 seconds. Logs older than 90 days are deleted every night.

---

## Server requirements

Your server administrator should check these once:

- **Run the migrations** after installing: `php artisan migrate`.
- **The scheduler must run every minute** (`php artisan schedule:run` in cron). It runs the
  10-minute order poll, the 15-minute stock check and the nightly log clean-up.
- **A queue worker must be running** if the queue is not `sync`. Stock pushes and order
  imports run on the queue.
- The WooCommerce site must be able to reach this app's **Webhook URL**.

Useful commands:

| Command                                                      | Does                                                 |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| `php artisan woocommerce:link`                               | Links products, same as the **Link Products** button |
| `php artisan woocommerce:push-stock [--force]`               | Sends changed stock; `--force` sends everything      |
| `php artisan woocommerce:import-orders [--since=2026-09-01]` | Polls orders now, optionally from a given date       |
| `php artisan woocommerce:prune-logs [--days=90]`             | Deletes old logs                                     |

---

## Frequently asked questions

**Test Connection says the store URL redirects.**
Enter the address the site redirects to, usually with or without `www`, or `https://`
instead of `http://`.

**Test Connection answers 401.**
The keys are wrong, were revoked, or have only _Read_ permission. Create new keys with
_Read/Write_ access.

**Stock is not changing in WooCommerce.**
Check that the integration and **Push stock changes** are on, the product appears as linked,
and the stock change happened in the **Stock Store**. The **Logs** tab shows each push and
any error from WooCommerce.

**An order did not become a sale.**
Open the **Orders** tab. If it is not listed, check the webhooks exist in WooCommerce, or
wait for the 10-minute poll. If it shows an error, fix the cause and click **Retry**. Orders
in _Pending payment_ are not imported until they are paid or put on hold.

**I edited an order in WooCommerce after it was imported.**
The sale here is not changed. Edit it here by hand, or cancel the order in WooCommerce and
create a new one.

**A customer got a partial refund in WooCommerce.**
Only a full refund (order status _Refunded_) reverses the sale. Record a partial refund as a
sale return here.

**The sale total differs slightly from the WooCommerce total.**
WooCommerce and this app round per-item prices differently. The import log records both
totals and the difference.

**Can I connect more than one WooCommerce store?**
No. One WooCommerce site per installation, fed from one Stock Store.

**Are products or prices sent to WooCommerce?**
No. Only stock quantities are sent. Create and price products in WooCommerce.
