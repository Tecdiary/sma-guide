---
title: iOS & macOS App
outline: deep
---

# iOS & macOS App

**Vendime** is the native SMA app for iPhone, iPad and Mac. It has the point of sale and the admin area in one app, and works with the data on your SMA server through the [REST API](/guide/api-mcp).

::: info
The app is being tested now and is coming soon. See [Future Plans](/future-plans/).
:::

![Point of Sale on a Mac](/screenshots/apple-app/pos-mac.webp)

This section covers the parts that are specific to the app:

- **Install and sign in** (this page)
- [Point of Sale in the app](/guide/apple-app/point-of-sale): selling, printers, card terminals and offline mode
- [Admin in the app](/guide/apple-app/admin): menus, lists, forms and documents

Products, taxes, roles and settings work the same as on the web, so the rest of the [User Guide](/guide/) applies to the app too.

## Requirements

|                | Needs                                                                    |
| -------------- | ------------------------------------------------------------------------ |
| **iPhone/iPad** | iOS or iPadOS 26 or later                                               |
| **Mac**        | macOS 26 or later                                                        |
| **SMA server** | An up-to-date SMA with the API module, on a public address with valid SSL |
| **User**       | An active SMA user. The role decides what the user sees in the app       |

::: warning
The app needs `https://` with a valid certificate. A self-signed certificate will not work.
:::

## Connect to your server

### Your own SMA server

1. Open the app and tap **I already have an account**.
2. Tap **Connect using a server URL**.
3. Enter the full address of your SMA, for example `https://sma.yourshop.com`. Do not add `/api` or `/login` at the end.
4. Tap **Continue**, then sign in with your SMA username (or email) and password.

Servers outside `vendime.com` need a one-time in-app purchase. The button shows **Unlock** with the price instead of **Continue**. If you have already paid, tap **Restore Purchase** with the same Apple Account.

### A Vendime cloud workspace

1. Tap **I already have an account** and sign in with your Vendime account.
2. Choose your workspace and tap **Connect**.
3. Sign in to the workspace.

To start a new workspace, tap **Get Started** instead. The app takes you through sign up, email verification, choosing a plan and naming the workspace. Subscriptions bought in the app are changed and cancelled in the App Store.

### Change the server

Tap the server button on the sign-in screen and enter the new address. The app signs you out and removes the product and customer copy and the selected store of the old server from the device.

Offline sales that are not synced yet are kept. They sync when the user who made them signs in to the old server again.

## Sign in

- **Remember me** fills in the username next time.
- **Two-factor authentication**: if it is turned on for the user, the app asks for the code from the authenticator app. A recovery code works too.
- **Forgot password?** emails a reset link. The new password is set in the browser.
- **Offline sign in**: a user who has signed in on this device before can sign in again without internet, with the same password.

### Face ID and Touch ID

Open **Profile** from the user menu and turn on **Sign in with Face ID** (or Touch ID). Then set **Auto-lock when idle** to 1, 5 or 15 minutes, or **Off**.

This lock is for the whole app on one device. To let several staff share a till, use the [POS lock screen](/guide/apple-app/point-of-sale#lock-and-switch-user) instead.

## Language

The app is available in English, Arabic (right to left), Spanish and French. The change applies straight away.

- **iPhone and iPad**: user menu → **Language**
- **Mac**: **Language** menu in the menu bar

Product names and other data stay as entered in SMA. Messages from the server come in the chosen language.

## Profile and account

The user menu has **Profile**, **Change Password** and **Logout**.

On Vendime cloud workspaces it also has **Delete Account**. Erase each of your workspaces first, then delete the account. This can't be undone, and an App Store subscription keeps billing until you cancel it in the App Store.

## Permissions the app asks for

| Permission        | Used for                                                              |
| ----------------- | --------------------------------------------------------------------- |
| **Camera**        | Scanning barcodes, and the clock in/out photo when your store needs it |
| **Bluetooth**     | Bluetooth receipt printers                                            |
| **Local network** | Network receipt printers                                              |
| **Location**      | Clock in/out location when your store needs it                        |
| **Face ID**       | Unlocking the app                                                     |

You can say no to any of these. Only the related feature stops working. Change them later in the **Settings** app (iPhone and iPad) or **System Settings → Privacy & Security** (Mac).

## Troubleshooting

| Problem                                        | What to do                                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The app can't connect to the server            | Open the same address in Safari on the device. It must load without a certificate warning          |
| A menu or button is missing                    | Check the user's role in **People → User Roles**, and that the module is on in SMA                 |
| A page shows an error but the others work       | Update SMA. The app may need a newer version of the API                                           |
| The app asks to unlock a server you paid for   | Tap **Restore Purchase**, signed in with the Apple Account used to buy it                          |
| "You don't have permission to access the POS terminal" | Give the role access to the POS                                                          |
| The printer isn't found                        | See [Receipt printers](/guide/apple-app/point-of-sale#receipt-printers)                            |

If you still need help, open a ticket at the [support portal](https://tecdiary.com/support).
