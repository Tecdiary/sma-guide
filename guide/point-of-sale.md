---
title: Point of Sale
outline: deep
---

# Point of Sale

Point of Sale (POS) has Simple and Modern designs, you can choose it in the POS Settings. Both offer the same functionality with different design. POS has registers, an onscreen keyboard, hold/suspend orders, a customer screen to display order details to customers, quick cash buttons, offline mode and a lock screen for switching users.

The top bar has search products/scan barcode input with sell gift card button, Customer View (table icon), Sales, Cash Register, Open Orders, POS Settings and User menus. Products can be scanned with a USB/Bluetooth scanner or with the device camera.

### Multiple Payment

POS can accept multiple payments. If the amount is less then payable then the modal will display `Add Another Payment` button. Once the total amount is equal to payable the button will hide.

Available payment methods include cash, card terminal, gift card, cheque, your static payment methods and, when configured, [Stripe Terminal, iPOS/Dejavoo terminals and M-Pesa](/guide/payments#pos-card-terminals).

![POS Payments](/screenshots/pos-payments.png)

### Registers

Each user opens a register with the cash in hand before selling, and closes it at the end of the shift with the counted cash, card slips and cheques. The register report compares expected and counted amounts for every payment method. Registers can also be closed from **Reports → Registers Report**.

### Hold and open orders

Hold an order to serve the next customer and pick it up later from **Open Orders**. Held orders keep their items, customer, table and notes. Turn on **Auto open new order after hold and sale** to start a fresh order straight away.

### Rounding

Set **Rounding** in POS Settings to round every POS total to the nearest 0.05, 0.10, 0.50, 1, 5, 10 or 100. For example, rounding to 0.05 turns 12.53 into 12.55. The rounding amount is shown on the receipt and posted to QuickBooks as its own line. The customer owes the rounded total, whatever the payment method.

### Lock screen and switching users

Use **Lock / Switch User** in the user menu (or let the POS lock itself after the minutes set in **Auto Lock After**). The next person signs in with the method chosen under **Lock Screen & Switch User** in POS Settings:

| Sign In Method               | How staff sign in                                       |
| ---------------------------- | ------------------------------------------------------- |
| Username and password        | Their normal login                                      |
| User tiles and password      | Tap their name, then type their password                |
| User tiles and PIN           | Tap their name, then enter their POS PIN                |
| Badge scan                   | Scan their badge                                        |
| Badge scan and PIN           | Scan their badge, then enter their POS PIN              |

Set a user's **POS PIN** and issue or print their **POS Badge** on the user form (**People → Users**). Reissuing or revoking a badge stops the old badge working at once.

Only users whose role has the **Easy login on POS lock screen** permission appear as tiles or can use a PIN or badge. Super Admins always sign in with their username and password. Username and password stays available as a fallback, and PIN sign-in is blocked after 10 wrong PINs in a row.

### Offline mode

Turn on **Enable offline support** in POS Settings. The POS then keeps a copy of products, customers, categories and settings in the browser, and keeps selling when the internet drops:

- Sales, held orders, new customers and register opening are saved on the device and sent to the server when the connection returns.
- A banner shows that you are offline and how many records are waiting to sync. Do not refresh the page while offline.
- Receipts print from the device copy.
- Anything the server refuses when it syncs (for example, a gift card already used elsewhere, or two offline orders on the same table) is listed for you to review before it can sync.
- Closing a register needs a connection, so every sale it made is counted. Sync first, then close.

Set how much is cached with **Cache Products Up To**, **Cache Customers Up To** and **Full Resync Every (hours)**.

::: tip
Card terminals, M-Pesa and other online payments are not available while offline. Use cash or record a manual card payment.
:::

### Restaurant features

Turn on **Enable restaurant features for POS** to use halls, tables, recipes, QR ordering and table reservations. See [Restaurant](/guide/restaurant).

### Printing

Print receipts with the browser print dialog or through the **POS Print Server** for silent printing to receipt printers. Turn on **Auto print or open browser print dialog** to print as soon as a sale is completed. Custom fields can be shown on the receipt.

#### Simple Design

![Dashboard](/screenshots/pos.png)

#### Customer View

The Customer View opens in a second window for a customer-facing screen and shows the order as it is built. Set the heading and message in POS Settings.

![Dashboard](/screenshots/pos-customer-view.png)

#### Modern Design

![Dashboard](/screenshots/pos-modern.png)

## POS Settings

**POS → Settings** has:

- **Design**: Modern or Simple, default category and default customer.
- **Pin Code**: the PIN used to approve protected actions such as deleting items from an order.
- **Product Grid Data**: _Minimal_ loads product details when a product is added (category grids load fast), _Full_ loads details with the grid (adding products is faster).
- **Quick Cash**: quick cash button values separated by a pipe, e.g. `10|20|50|100`.
- **Rounding**: see [Rounding](#rounding).
- **POS options**: offline support, play sound on order item, onscreen keyboard, allow sale without payment, print using POS Print Server, auto print, show order by default on small screens, auto open new order and restaurant features.
- **Lock Screen & Switch User**: sign in method and auto lock minutes.
- **Offline**: products and customers to cache, and how often to resync.
- **Reservations** and **QR Code Ordering**: see [Restaurant](/guide/restaurant).
- **Receipt Header/Footer** and **Customer View Screen Heading/Message**.
