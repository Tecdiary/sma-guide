---
title: Point of Sale (Android App)
outline: deep
---

# Point of Sale in the App

The POS in the [Android app](/guide/android-app/) works like the [web POS](/guide/point-of-sale) and shares its settings, registers and orders. This page covers what is different.

![Point of Sale on a phone](/screenshots/android-app/pos-phone-light.webp){.light-only .phone-shot}
![Point of Sale on a phone](/screenshots/android-app/pos-phone-dark.webp){.dark-only .phone-shot}

## Open a register

Choose a store, open **POS**, enter the cash in hand and tap **Open Register**. If your store has Stripe, iPOS or Dejavoo terminals, you can pick the one for this register here.

If you already have a register open in another store, the app offers to switch to that store.

To close it, open **Register Details**, check the totals, enter the counted amounts and tap **Close Register**. Opening and closing a register need a connection.

## Top bar

| Button               | Opens                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------- |
| **Tables**           | Halls and tables, and which are occupied. Only for restaurants                         |
| **Opened Orders**    | Open and held orders                                                                   |
| **QR Orders**        | Orders placed from table QR codes, when QR ordering is on. A badge counts the new ones |
| **Register Details** | Register details and closing                                                           |

The menu with three dots has the rest:

| Entry                | What it does                                                    |
| -------------------- | --------------------------------------------------------------- |
| **Last Receipt**     | Shows the receipt of the last sale                              |
| **Thermal Printers** | Adds the [receipt printers](#receipt-printers) of this device   |
| **Customer Display** | Shows the order on a [second screen](#customer-display)         |
| **Lock**             | Locks the POS or switches user                                  |

On phones, restaurants find **Register Details** in this menu too.

![Tables of a restaurant on a tablet](/screenshots/android-app/tables-tablet.webp)

## Add products

- Tap a product, or pick a category first.
- Search by name or code.
- Scan with a Bluetooth or USB barcode scanner that works as a keyboard, or tap the scan button to use the camera.

Tap a line in the order to change its quantity, unit, price, discount or comment, as far as the user's role allows. On a phone, tap **Cart** at the bottom to see the order.

![An order on a phone](/screenshots/android-app/order-phone.webp){.phone-shot}

Removing items or deleting an order needs the delete orders permission. Without it, the app asks for the POS **Pin Code** when one is set.

## Take payment

Tap **Payment**, choose the method and enter the amount. Use **Add Payment** to split a sale over several methods. The app shows the change to give back.

![Payment on a tablet](/screenshots/android-app/payment-tablet.webp)

![Payment on a phone](/screenshots/android-app/payment-phone.webp){.phone-shot}

Cash, card, gift card and your own payment methods are always available. When they are set up in SMA, you can also use:

- **Stripe Terminal** readers
- **iPOS and Dejavoo** terminals
- **M-Pesa** prompts on the customer's phone

See [Payments](/guide/payments#pos-card-terminals) to set them up. These need a connection.

::: warning
If the app loses contact with a card terminal, look at the terminal before you try again. If it shows an approval, the customer has already paid.
:::

If the app closes during a card payment, it checks that payment when you open the POS again and tells you what happened to it.

After the sale, the receipt opens with the change. Print it, or tap **New Sale** to go on.

![Receipt on a phone](/screenshots/android-app/receipt-phone.webp){.phone-shot}

## Receipt printers

The app prints directly to ESC/POS thermal printers. The POS Print Server is not needed.

| Connection    | You need                                                                            |
| ------------- | ----------------------------------------------------------------------------------- |
| **Network**   | The printer's IP address. The port is usually 9100                                  |
| **Bluetooth** | A classic Bluetooth or Bluetooth Low Energy (BLE) printer                           |
| **USB**       | A printer connected to the USB port of the device, with an adapter if it needs one  |

::: info
Printers built into all-in-one tills often work only with the software of their maker. Use a network, Bluetooth or USB printer if yours is not found.
:::

### Add a printer

1. In the POS, open the menu with three dots and tap **Thermal Printers**. Admins also find it in **POS Settings**.
2. Tap **Add Printer**, give it a name and choose the connection type.
3. Enter the address of a network printer, or choose the Bluetooth or USB printer from the list. Allow the access that Android asks for.
4. Set the paper width (58 mm or 80 mm), text size, cutting and blank lines after the print.
5. Turn on **Open cash drawer** if a drawer is connected to the printer.
6. Tap **Test Print**, then save.

If the test prints nothing or strange characters, change **Printer command** and try again.

Printers are saved on the device only, so repeat this on every till.

### Choose what prints where

Under **Print To**, choose a printer for each document:

- **Receipt**: prints after checkout, when auto print is on in POS Settings
- **Bill**: prints from the order before payment
- **Kitchen Orders**: can use several printers, each printing its own categories. For example, drinks at the bar and food in the kitchen

A document with no printer opens Android's print screen, so you can use any printer that Android knows, or save a PDF. If a thermal printer fails, the app says so and lets you print again.

If **auto print** for QR orders is on in SMA, only a device with a kitchen printer accepts and prints them.

## Customer display

Connect a second screen to the device, or use a till with a screen for the customer. Then choose **Customer Display** in the menu with three dots. It shows the order as you build it, and what to do while paying by card or M-Pesa. The heading and message come from POS Settings.

If no second screen is connected, it opens as soon as you connect one.

## Lock and switch user

Choose **Lock** in the menu to lock the POS, or let it lock by itself after the time set in POS Settings. The next person signs in with the method your store uses: username and password, name tile with password or PIN, or badge with or without PIN. A badge can be scanned with a connected scanner or the camera.

An order that is not finished is kept for the user who made it. The next user starts with an empty one.

Without a connection, only the user who locked the POS can unlock it. Sign-in methods, PINs and badges are set up in SMA, see [Lock screen and switching users](/guide/point-of-sale#lock-screen-and-switching-users).

## Offline mode

Turn on **Enable offline support** in POS Settings. The app then keeps a copy of products and customers on the device and keeps selling when the connection drops.

1. Go online once and open a register. This saves the copy.
2. When the connection drops, a bar shows that you are offline. Keep selling.
3. When it comes back, the app sends the sales by itself.

Tap the bar to open **Offline Sales** and see what is waiting. **Sync Now** sends them straight away. If the server rejects a sale, edit it to fix the problem and complete it again. Removing it deletes the sale for good.

### What doesn't work offline

- Any payment other than **cash**. Offline sales accept cash only
- Products with serial numbers
- Customers that are not in the saved copy, and adding new ones
- QR orders, and held orders that are on the server
- Opening or closing a register
- Switching to another user

Set a default customer in POS Settings, because offline sales need one. If your shop has more products than **Cache Products Up To** allows, offline mode is not available.

::: tip
Sync all sales before you uninstall the app, clear its data or reset the device. Offline sales are only on that device until they sync.
:::
