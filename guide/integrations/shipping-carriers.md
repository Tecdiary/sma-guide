# Shipping Carriers & Order Status — User Guide

How to track an order from the moment it is placed to the moment it is delivered, buy
shipping labels, and show customers live carrier rates at checkout.

The feature has two parts that work together:

| Part                  | What it does                                                                                                                 | Needs                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Order status**      | Moves a sale through Ordered → Reviewing → Processing → Shipped → Delivered → Completed and tells the customer at every step | Nothing, it is built in                   |
| **Shipping carriers** | Buys labels, tracks parcels and quotes live rates through **EasyPost** or **Shippo**                                         | The Shipping module and a carrier account |

You can use order status on its own, changing each status by hand. Connecting a carrier
adds labels and tracking, and the carrier then moves the order to Shipped, Delivered and so
on by itself.

---

## Order status

### The statuses

| Status              | Meaning                                                       |
| ------------------- | ------------------------------------------------------------- |
| **Ordered**         | The order has been received                                   |
| **Reviewing**       | Someone is checking the order (payment, stock, address)       |
| **On Hold**         | The order is paused, for example waiting for payment or stock |
| **Processing**      | The order is being picked and packed                          |
| **Shipped**         | The parcel has left                                           |
| **Delivery Failed** | The carrier could not deliver it                              |
| **Delivered**       | The parcel has arrived                                        |
| **Completed**       | The order is closed                                           |
| **Cancelled**       | The order was cancelled before it shipped                     |
| **Returned**        | The parcel came back to you, or the customer returned it      |

The customer sees the six main steps as a progress bar. On Hold, Delivery Failed,
Cancelled and Returned are shown as a coloured badge next to it.

### Which sales have a status

- **Shop orders** start at **Ordered** automatically when they are placed.
- **Every other sale** (POS, admin, API) has no status until you opt it in. Open the sale
  and click **Start Fulfilment** in the **Fulfilment** panel. Use this for any sale you
  deliver or post, for example a phone order.

A sale that is not in the workflow looks and works exactly as before.

### Changing the status

Open the sale (Sales & Purchases ▸ List All Sales, click the sale). The **Fulfilment**
panel at the top shows the progress bar and the full history.

1. Pick the new status in **Change status to...**. Only the statuses that make sense from
   the current one are listed, so you cannot jump from Ordered straight to Completed.
2. Optionally write a **Note to customer**. It is shown on their order page and in the
   notification, so keep it customer friendly.
3. Leave **Notify customer** ticked to send a notification, or untick it to change the
   status quietly.
4. Click **Update**.

| From            | Can move to                               |
| --------------- | ----------------------------------------- |
| Ordered         | Reviewing, On Hold, Processing, Cancelled |
| Reviewing       | Processing, On Hold, Cancelled            |
| On Hold         | Reviewing, Processing, Cancelled          |
| Processing      | Shipped, Delivered, On Hold, Cancelled    |
| Shipped         | Delivered, Delivery Failed, Returned      |
| Delivery Failed | Shipped, Delivered, Returned, Cancelled   |
| Delivered       | Completed, Returned                       |
| Completed       | Returned                                  |
| Cancelled       | — (closed)                                |
| Returned        | — (closed)                                |

Processing → Delivered is allowed for orders you hand over yourself without a carrier.

Changing the status needs the **update sales** permission. The panel is only shown when a
store is selected.

### Updates from the carrier

When a parcel is tracked through a carrier account, the carrier's updates change the status
for you:

| Carrier says                                   | Order moves to  |
| ---------------------------------------------- | --------------- |
| In transit, out for delivery, ready for pickup | Shipped         |
| Delivered                                      | Delivered       |
| Returned to sender                             | Returned        |
| Failure (address problem, refused, lost)       | Delivery Failed |

Carrier updates only ever move an order **forward**. A late "in transit" scan that arrives
after "delivered" is recorded in the history but does not move the order back. They also
never reopen a Completed, Cancelled or Returned order.

Every carrier scan ("Arrived at facility — Memphis, TN") is added to the order history, even
when it does not change the status.

### Automatic completion

A **Delivered** order moves to **Completed** automatically **7 days** after delivery. This
runs once a night.

To change the number of days, set `fulfilment_auto_complete_days` in the settings table.
`0` turns automatic completion off.

### Paid shop orders straight to Reviewing

Shop orders paid online (card, PayPal) can skip Ordered and go straight to Reviewing. Set
`shop_auto_review` to `1` in the settings table to turn this on. Cash on Delivery and bank
transfer orders always start at Ordered.

### What the customer sees

- **Order page** (Orders ▸ the order, or the link in their email, which also works for
  guests): the progress bar, the carrier and tracking number with a **Track Package** link,
  and the full history including every carrier scan.
- **Orders list**: a status badge next to each order.
- **Notifications** on every status change and on carrier scans. A burst of scans sends at
  most one message every 15 minutes. A new shop order is not notified at Ordered, because
  the customer already gets the order confirmation.

Notifications go by email, and also by SMS (Twilio), WhatsApp and Telegram when those are
set up. **WhatsApp needs a new approved template** named `sale_status_update`, with two
body variables (the order reference, then the status message) and a dynamic **Website**
button. Until it is approved, WhatsApp messages for status changes will fail.

### Finding orders by status

On the sales list, a status badge is shown next to each reference. Use the filter
(funnel icon) ▸ **Fulfilment Status** to list, for example, everything still in Processing.

---

## Shipping carriers

SMA connects to **EasyPost** and **Shippo**. Both are aggregators: one account gives you
rates and labels from many carriers (USPS, UPS, FedEx, DHL, Canada Post, Royal Mail and
more, depending on the country and what you enable in their dashboard).

You pay the aggregator for labels. SMA never stores card details for them.

### 1. Create an account with the aggregator

- **EasyPost**: sign up at easypost.com and copy your **API keys**. The **test key** starts
  with `EZTK`, the **production key** with `EZAK`.
- **Shippo**: sign up at goshippo.com and copy your **API token** from Settings ▸ API. The
  test token starts with `shippo_test_`.

Start with the test key. Test labels are free and are not sent to a real carrier.

### 2. Shipping settings

**Third-Party Integrations ▸ Shipping Carriers ▸ Settings.**

| Setting            | What it does                                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| **Weight Unit**    | The unit product weights are entered in. This is the same setting as Weight Unit in the main Settings page |
| **Dimension Unit** | The unit parcel sizes are entered in. The same setting as Dimension Unit in the main Settings page         |
| **Default Parcel** | Weight, length, width and height of your usual box                                                         |

The default parcel is used:

- **at checkout**, for every live rate quote. Its weight is used when the products in the
  cart have no weight;
- **when buying a label**, to fill in the parcel size (you can change it each time).

**Shippo needs a length, width and height.** Fill in all three if you use Shippo.

> Set a weight on your products (Products ▸ edit ▸ Weight) for accurate rates. When nothing
> in the cart has a weight and there is no default parcel weight, each item counts as 1 (1 kg,
> 1 lb… in your weight unit).

### 3. Add the carrier account

**Third-Party Integrations ▸ Shipping Carriers ▸ Add Shipping Account.**

| Field                   | What to enter                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------- |
| **Provider**            | EasyPost or Shippo                                                                      |
| **Name**                | Anything that helps you recognise it, e.g. "EasyPost US"                                |
| **API Key / API Token** | From step 1. Once saved it is never shown again; leave it blank when editing to keep it |
| **Label Format**        | PDF for normal printers, PNG for images, ZPL for thermal label printers                 |
| **Active**              | Off hides the account everywhere and ignores its webhooks                               |
| **Test mode**           | A reminder that this account uses test credentials. The key itself decides test or live |
| **Default account**     | The account selected first when buying labels                                           |

Click **Test** on the account row to check the key works.

Credentials are stored encrypted. Managing carrier accounts needs the **settings** permission.

### 4. Connect the webhook (tracking updates)

Each account row shows a **Webhook URL**. Click it to copy it, then paste it into the
aggregator:

- **EasyPost**: Account ▸ Webhooks ▸ Add Webhook. Paste the URL. Add it separately for test
  and production mode if you use both.
- **Shippo**: Settings ▸ API ▸ Webhooks ▸ Add webhook. Event type **Track Updated**
  (`track_updated`), mode Test or Live, and paste the URL.

The long random part at the end of the URL is the account's secret. Anyone with the URL can
send tracking updates for that account, so do not share it. Deleting and re-adding the
account gives it a new URL.

Without a webhook, SMA still checks every tracked parcel roughly every 30 minutes, but
updates arrive much later.

---

## Shipping an order

Open the sale. The **Shipments** panel sits under the Fulfilment panel. Click
**Add Shipment**.

### Buy a label

1. Check the **Ship To** address. Click **Edit** to correct it. This edits the customer's
   saved address, so their other orders using it change too.
2. Pick the carrier account.
3. Check the parcel. The weight is the total of the products on the sale (or the default
   parcel weight); length, width and height come from the default parcel.
4. Click **Get Rates**. Rates from every carrier your aggregator account has enabled are
   listed, cheapest first.
5. Pick a rate and click **Buy Label**.

The label is bought, saved in SMA and linked to the sale. The order moves to **Shipped**,
the customer is notified with the tracking number, and tracking starts automatically.

Click **Label** on the shipment to download or print it. A copy is kept in SMA, because the
aggregator's own link expires.

Rates are valid for 30 minutes. If you wait longer, click **Refresh Rates** first.

The label is paid for the moment you click Buy Label, including in live mode.

### Enter a tracking number

For parcels you shipped some other way, click **Enter Tracking Number**:

1. Choose **Track with** an account to have SMA follow the parcel, or **No tracking (record
   only)** to just save the number.
2. Enter the **Carrier**. When tracking with an account, pick from the suggestions (EasyPost
   uses names like `USPS`, `FedEx`; Shippo uses codes like `usps`, `dhl_express`).
3. Enter the **Tracking Number**, and a **Tracking URL** if the carrier has one (shown to the
   customer).
4. Click **Save Shipment**.

The order moves to Shipped. With an account, carrier updates start arriving. With record
only, you move the status on by hand.

### Managing shipments

Each shipment shows the carrier, tracking number (click it to open the carrier's tracking
page), its tracking status, the price paid and the estimated delivery.

| Action         | What it does                                                                       |
| -------------- | ---------------------------------------------------------------------------------- |
| **Refresh**    | Asks the aggregator for the latest tracking now                                    |
| **Void Label** | Refunds a label that has not been used yet. Only shown before the carrier scans it |
| **N Events**   | Shows every tracking scan                                                          |

Voiding does not change the order status, because you usually buy a replacement label
straight away.

Buying labels, entering tracking numbers, refreshing and voiding need the **update sales**
permission. Viewing shipments and downloading labels need **read sales**. Editing the
address needs **update addresses**.

---

## Live rates at shop checkout

A shop shipping method can charge the real carrier price instead of a fixed rate.

**Shop Module ▸ Shipping Methods ▸ edit a method ▸ Live Carrier Rates.** (This section only
appears when at least one active carrier account exists.)

| Field                     | What it does                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Shipping Account**      | The account to quote with. "None" keeps the method's fixed rate                                                                             |
| **Services**              | Optional, comma separated, e.g. `Ground, Priority`. Only rates whose carrier or service name contains one of these are used. Empty uses all |
| **Markup (%)**            | Added on top of the carrier price, e.g. `10` for 10%                                                                                        |
| **Markup (fixed amount)** | A fixed amount added after the percentage, e.g. packaging                                                                                   |

The customer is charged the **cheapest matching rate + markup**. The method's **Free Shipping
for Orders Over** amount still applies. The fixed **Rate** field is ignored for a live
method (enter 0).

Create several methods on the same account to offer choices, for example:

| Method name | Services            | Markup |
| ----------- | ------------------- | ------ |
| Standard    | `Ground, Parcel`    | 0      |
| Express     | `Express, Priority` | 10%    |

### How it behaves at checkout

- The price is only known once the customer has chosen or entered their address, so live
  methods appear after the address. Until then the checkout says _"Select the shipping
  address to see this rate."_
- On the cart page, a live method shows **(calculated at checkout)**.
- The quote is kept for 30 minutes, so the price the customer sees is the price they pay.
- **If no rate can be fetched, the method is not offered** and a message explains why. The
  order is never placed with free shipping by mistake. Fixed-rate methods keep working.

### When a live method does not appear

Staff (users with the **settings** permission) see the actual reason under the shipping
method field when they go through checkout; customers see a general "not available" message.

| Message                                             | Fix                                                                          |
| --------------------------------------------------- | ---------------------------------------------------------------------------- |
| _The shipping account is missing or inactive._      | Activate the account, or choose another one on the shipping method           |
| _The shop store is not set…_                        | Set the store in Shop Settings. Its address is the address parcels ship from |
| _The cart is empty…_                                | —                                                                            |
| _No rate matches the services …_                    | Check the Services spelling, or leave it empty                               |
| _The carrier returned no rates for this address._   | Check the address and that carriers are enabled in the aggregator dashboard  |
| _Shippo needs the parcel length, width and height._ | Fill in the default parcel size in Shipping Carriers ▸ Settings              |
| _EasyPost: …_ / _Shippo: …_                         | The aggregator's own error, e.g. an invalid key or address. Fix it there     |

A failed quote is remembered for **2 minutes** so the aggregator is not called on every page
load. After fixing the cause, wait up to 2 minutes or change the address or cart.

**Make sure the store the shop sells from has a full address** (Settings ▸ Stores): street,
city, postal code, state and country. It is the sender address for every rate and label.

---

## Testing before going live

1. Use the **test key** (EasyPost `EZTK…`, Shippo `shippo_test_…`).
2. Buy a label on a test sale. Test labels cost nothing.
3. For EasyPost, enter these tracking numbers with **Enter Tracking Number** (carrier
   `USPS`) to see each status arrive:

   | Tracking number | Simulates        |
   | --------------- | ---------------- |
   | EZ1000000001    | Pre-transit      |
   | EZ2000000002    | In transit       |
   | EZ3000000003    | Out for delivery |
   | EZ4000000004    | Delivered        |
   | EZ5000000005    | Returned         |
   | EZ6000000006    | Failure          |

4. Webhooks cannot reach a site on your own computer. To test them locally, expose the site
   (for example with `herd share`) and use that address in the aggregator's webhook
   settings.
5. When everything works, edit the account, paste the production key, turn **Test mode**
   off, and add the webhook again in the aggregator's live mode.

---

## Server requirements

Your server administrator should check these once:

- **The scheduler must run every minute** (`php artisan schedule:run` in cron). It runs the
  30-minute tracking check and the nightly automatic completion.
- **A queue worker should be running** if the queue is not `sync`. Tracking webhooks and
  customer notifications are processed on the queue.
- **Run the migrations** after installing: `php artisan migrate`.

---

## Frequently asked questions

**The customer did not get a notification.**
Check the customer has an email or phone number. The default walk-in customer is never
notified. Carrier scans notify at most once every 15 minutes. For WhatsApp, the
`sale_status_update` template must be approved.

**The order did not move to Delivered.**
Check the account's webhook is added in the aggregator and the account is active. Click
**Refresh** on the shipment to fetch the latest tracking straight away. A shipment entered
with _No tracking (record only)_ is never updated automatically.

**Can I move an order back, e.g. from Delivered to Shipped?**
No. Statuses only follow the table above, so the history always reads in order. Use
**Returned** for a returned parcel.

**Does it work without the Shop module?**
Yes. Order status and shipments work for any sale. Only live rates at checkout need the Shop
module.
