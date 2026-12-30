---
title: Point of Sale (iOS & macOS App)
outline: deep
---

# Point of Sale in the App

The POS in the [iOS and macOS app](/guide/apple-app/) works like the [web POS](/guide/point-of-sale) and shares its settings, registers and orders. This page covers what is different.

![Point of Sale on an iPad](/screenshots/apple-app/pos-ipad-light.webp){.light-only}
![Point of Sale on an iPad](/screenshots/apple-app/pos-ipad-dark.webp){.dark-only}

## Open a register

Choose a store, open **POS**, enter the cash in hand and tap **Open Register**. If your store has Stripe readers, you can pick the reader for this register here.

If you already have a register open in another store, the app offers to switch to that store.

To close it, tap **Register** in the toolbar, check the totals, enter the counted amounts and tap **Close Register**. Closing needs a connection.

## Toolbar

| Button               | Opens                                                                  |
| -------------------- | ---------------------------------------------------------------------- |
| **Last Receipt**     | The receipt of the last sale                                           |
| **Register**         | Register details and closing                                           |
| **Orders**           | Open and held orders                                                   |
| **Offline Sales**    | Sales waiting to sync. Only shown when there are some                  |
| **QR Orders**        | Orders placed from table QR codes, when QR ordering is on              |
| **POS Settings**     | POS settings, for users with the settings permission                   |
| **Customer Display** | A second window for the customer (iPad and Mac)                        |
| **Lock**             | Locks the POS or switches user                                         |

## Add products

- Tap a product, or pick a category first.
- Search by name or code.
- Scan with a Bluetooth or USB barcode scanner, or tap the scan button to use the camera.

Tap a line in the order to change its quantity, unit, price, discount or comment, as far as the user's role allows.

Removing items or deleting an order needs the delete orders permission. Without it, the app asks for the POS **Pin Code** when one is set.

## Take payment

Tap **Payment**, choose the method and enter the amount. Use **Add Payment** to split a sale over several methods. The app shows the change to give back.

Cash, card, gift card and your own payment methods are always available. When they are set up in SMA, you can also use:

- **Stripe Terminal** readers
- **iPOS and Dejavoo** terminals
- **M-Pesa** prompts on the customer's phone

See [Payments](/guide/payments#pos-card-terminals) to set them up. These need a connection.

::: warning
If the app loses contact with a card terminal, look at the terminal before you try again. If it shows an approval, the customer has already paid.
:::

## Receipt printers

The app prints directly to ESC/POS thermal printers. The POS Print Server is not needed.

| Connection    | iPhone and iPad | Mac | You need                                       |
| ------------- | :-------------: | :-: | ---------------------------------------------- |
| **Network**   |       Yes       | Yes | The printer's IP address. The port is usually 9100 |
| **Bluetooth** |       Yes       | Yes | A Bluetooth Low Energy (BLE) printer           |
| **USB**       |       No        | Yes | The printer added in macOS System Settings     |
| **Serial**    |       No        | Yes | The serial port and baud rate                  |

::: info
Printers that only support classic Bluetooth do not work with the app. Use a BLE or network printer.
:::

### Add a printer

1. Open **POS Settings → Thermal Printers** and tap **Add Printer**.
2. Give it a name and choose the connection type.
3. Set the paper width (58 mm or 80 mm), cutting, text size and blank lines after the print.
4. Turn on **Open cash drawer** if a drawer is connected to the printer.
5. Tap **Test Print**, then save.

Opening POS Settings needs the settings permission, so an admin may have to add the printers. Printers are saved on the device only, so repeat this on every till.

### Choose what prints where

Under **Print To**, choose a printer for each document:

- **Receipt**: prints after checkout
- **Bill**: prints from the order before payment
- **Kitchen Order**: can use several printers, each printing its own categories. For example, drinks at the bar and food in the kitchen

A document with no printer uses the normal print dialog, so you can print to AirPrint printers too.

If **auto print** for QR orders is on in SMA, only a device with a kitchen printer accepts and prints them.

## Customer display

On iPad and Mac, tap **Customer Display** to open a second window that shows the order as you build it. Move the window to the screen facing the customer. The heading and message come from POS Settings.

iPhone can't show a second window.

## Lock and switch user

Tap **Lock** to lock the POS, or let it lock by itself after the time set in POS Settings. The next person signs in with the method your store uses: username and password, name tile with password or PIN, or badge with or without PIN. On iPad and iPhone a badge can be scanned with a connected scanner.

Finish or cancel a payment before locking. Sign-in methods, PINs and badges are set up in SMA, see [Lock screen and switching users](/guide/point-of-sale#lock-screen-and-switching-users).

## Offline mode

Turn on **Enable offline support** in POS Settings. The app then keeps a copy of products and customers on the device and keeps selling when the connection drops.

1. Go online once and open a register. This saves the copy.
2. When the connection drops, a banner shows that you are offline. Keep selling.
3. When it comes back, the app sends the sales by itself.

Tap **Offline Sales** to see what is waiting. If the server rejects a sale, tap it to fix the problem and send it again. Removing it deletes the sale for good.

### What doesn't work offline

- Any payment other than **cash**. Offline sales accept cash only
- Products with variants and products with serial numbers
- Customers that are not in the saved copy
- Closing a register

Set a default customer in POS Settings, because offline sales need one. If your shop has more products than **Cache Products Up To** allows, offline mode is not available.

::: tip
Sync all sales before you delete the app or reset the device. Offline sales are only on that device until they sync.
:::

## Mac shortcuts

| Shortcut  | Action                                            |
| --------- | ------------------------------------------------- |
| `⌘ 1`     | Dashboard                                         |
| `⌘ 2`     | Point of Sale                                     |
| `⌘ 3`     | Customer View                                     |
| `⌘ Return` | Go to payment, or confirm the open payment window |
| `⌃ ⌘ L`   | Lock the POS                                      |
| `⌘ P`     | Print the open document                           |
| `⇧ ⌘ E`   | Export the open document to PDF                   |
| `⌘ ,`     | Settings                                          |
