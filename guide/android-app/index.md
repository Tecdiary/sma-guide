---
title: Android App
outline: deep
---

# Android App

**Vendime** is the native SMA app for Android phones, tablets and tills. It has the point of sale and the admin area in one app, and works with the data on your SMA server through the [REST API](/guide/api-mcp).

![Point of Sale on an Android tablet](/screenshots/android-app/pos-tablet-light.webp){.light-only}
![Point of Sale on an Android tablet](/screenshots/android-app/pos-tablet-dark.webp){.dark-only}

This section covers the parts that are specific to the app:

- **Install and sign in** (this page)
- [Point of Sale in the app](/guide/android-app/point-of-sale): selling, printers, card terminals and offline mode
- [Admin in the app](/guide/android-app/admin): menus, lists, forms and documents

Products, taxes, roles and settings work the same as on the web, so the rest of the [User Guide](/guide/) applies to the app too.

## Requirements

|                | Needs                                                                     |
| -------------- | ------------------------------------------------------------------------- |
| **Device**     | A phone, tablet or till with Android 9 or later                           |
| **SMA server** | An up-to-date SMA with the API module, on a public address with valid SSL |
| **User**       | An active SMA user. The role decides what the user sees in the app        |

::: warning
The app needs `https://` with a valid certificate. A self-signed certificate will not work.
:::

## Install

Install [Vendime from Google Play](https://play.google.com/store/apps/details?id=com.tecdiary.vendime) on each device.

## Connect to your server

### Your own SMA server

1. Open the app and tap **Connect using a server URL**.
2. Enter the full address of your SMA, for example `https://sma.yourshop.com`. Do not add `/api` or `/login` at the end.
3. Tap **Continue**, then sign in with your SMA username (or email) and password.

Servers outside `vendime.com` need a one-time purchase in Google Play. The button shows **Unlock** with the price instead of **Continue**. The purchase is good for any number of servers. If you have already paid, tap **Restore Purchase** with the same Google account.

### A Vendime cloud workspace

1. Tap **I already have an account** and sign in with your Vendime account.
2. Choose your workspace.
3. Sign in to the workspace.

To start a new workspace, tap **Get Started** instead. The app takes you through sign up, email verification, choosing a plan and naming the workspace. Subscriptions bought in the app are changed and cancelled in Google Play.

### Change the server

Tap the server address on the sign-in screen and enter the new one. The app signs you out and removes the product and customer copy and the selected store of the old server from the device.

Offline sales that are not synced yet are kept. They sync when the user who made them signs in to the old server again.

## Sign in

- **Remember me** fills in the username next time.
- **Two-factor authentication**: if it is turned on for the user, the app asks for the code from the authenticator app. A recovery code works too.
- **Forgot password?** emails a reset link. The new password is set in the browser.
- **Offline sign in**: a user who has signed in on this device before can sign in again without internet, with the same password. After five wrong passwords in a row, the app makes you wait before you can try again offline.

### Fingerprint and face unlock

Open **Profile** from the account menu and turn on **Unlock with fingerprint or face**. Then set **Auto-lock when idle** to 1, 5 or 15 minutes, or **Off**. Add a fingerprint or face in the settings of the device first.

This lock is for the whole app on one device. To let several staff share a till, use the [POS lock screen](/guide/android-app/point-of-sale#lock-and-switch-user) instead.

## Language

The app is available in English, Arabic (right to left), Spanish and French. Choose the language in the account menu. On Android 13 and later you can also set it in the settings of the device, under the languages of the app.

Product names and other data stay as entered in SMA. Messages from the server come in the chosen language.

## Profile and account

The account menu has **Profile**, **Sign Out** and the languages. In **Profile** you change your name, email, photo and password.

If there are offline sales that are not synced yet, the app warns you before you sign out. They stay on the device until you sign in again.

**Delete Account** in the profile is for Vendime cloud accounts. Erase each of your workspaces first, then delete the account. This can't be undone, and a Google Play subscription keeps billing until you cancel it in the Play Store.

## Permissions the app asks for

| Permission                             | Used for                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Camera**                             | Scanning barcodes, and the clock in/out photo when your store needs it                                        |
| **Nearby devices**                     | Bluetooth receipt printers. From Android 17 on, also network printers and servers on your own network         |
| **Location**                           | Clock in/out location when your store needs it. On Android 11 and older, also finding new Bluetooth printers  |

You can say no to any of these. Only the related feature stops working. Change them later in the Android settings, under **Apps → Vendime → Permissions**.

## Troubleshooting

| Problem                                      | What to do                                                                                                       |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| The app can't connect to the server          | Open the same address in Chrome on the device. It must load without a certificate warning                        |
| "No Vendime server answers at this address"  | Open your address with `/api/v1` at the end in a browser. Check that the API module is installed and up to date  |
| A server or printer on your own network can't be reached on Android 17 | Allow access to nearby devices for the app in the Android settings                     |
| A menu or button is missing                  | Check the user's role in **People → User Roles**, and that the module is on in SMA                               |
| A page shows an error but the others work    | Update SMA. The app may need a newer version of the API                                                          |
| The app asks to unlock a server you paid for | Tap **Restore Purchase**, signed in to Google Play with the account used to buy it                               |
| The printer isn't found                      | See [Receipt printers](/guide/android-app/point-of-sale#receipt-printers)                                        |

If you still need help, open a ticket at the [support portal](https://tecdiary.com/support).
