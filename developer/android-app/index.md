---
title: "Android App: Setup"
outline: deep
---

# Android App: Setup

This section is for developers who have the source code of the **Vendime** Android app. To use the app, see the [user guide](/guide/android-app/).

1. **Setup** (this page)
2. [Architecture](/developer/android-app/architecture)
3. [Rebranding](/developer/android-app/rebranding)
4. [Localization](/developer/android-app/localization)
5. [Deployment](/developer/android-app/deployment)

The app is written in Kotlin and Jetpack Compose. It talks to SMA only through the REST API, see the [API Reference](/developer/api).

## 1. Requirements

- JDK 21
- The Android SDK. The level needed is `COMPILE` in `build-logic/src/main/kotlin/Sdk.kt`
- Android Studio, recent enough for the Android Gradle Plugin in `gradle/libs.versions.toml` (`agp`)
- A Stock Manager Advance (SMA) server with the `/api/v1` API module, over HTTPS
- A Google Play developer account, if you want to publish the app

The app runs on Android 9 (API 28) and later. Gradle comes with the package. Always use `./gradlew` (`gradlew.bat` on Windows). The scripts in `tools/` need macOS or Linux.

## 2. Build and run

Open the folder in Android Studio and run the `app` configuration, or use a terminal:

| Task | Command |
| --- | --- |
| Debug build | `./gradlew :app:assembleDebug` |
| Install it on a connected device | `./gradlew :app:installDebug` |
| Release build | `./gradlew :app:assembleRelease` |

Whose app it is stands in `brand.properties`: its ID, addresses and the servers it accepts. Copy `brand.properties.example` to it and fill in your own. A debug build works without, with the values of the example. A release build doesn't. Git ignores the file. What each line is for is in [Rebranding](/developer/android-app/rebranding#_1-brand-properties).

Without Android Studio, create `local.properties` in the folder yourself:

```properties
sdk.dir=/Users/you/Library/Android/sdk
```

A debug build has its own application ID, ending in `.debug`, so it installs beside the released app.

`tools/run/emulator.sh <name>` builds the app and opens it on an emulator. `tools/run/phone.sh` and `tools/run/tablet.sh` do so for emulators named `Vendime_Phone_API28` and `Vendime_Tablet_API37`, which you create in Android Studio.

## 3. Signing

Debug builds need no key of yours. A release build is unsigned until you make one: see [Deployment](/developer/android-app/deployment).

## 4. Connecting to your server

The app keeps one server address: the root of the SMA installation, such as `https://pos.yourshop.com`, without `/api/v1`. Only HTTPS is accepted.

The app is made for a hosted service, and as well for servers of one's own:

- After installing, it opens a welcome page to create an account at your central address, subscribe in Google Play and get a workspace. One can also go to the sign-in page from there and enter a server.
- `free.domains` in `brand.properties` says which servers it accepts. In the example that is every server. With domains of yours, a **release** build asks for a one-time purchase in Google Play before it connects to any other server. **Debug** builds accept every server, so test this with a release build.

Choose what fits your business.

### Option A: your own server, or customers with their own servers

Most buyers want this: the app opens the sign-in page and connects to any server, without a purchase.

1. **Accept every server.** Keep `free.domains=*` in `brand.properties`. To accept only your own domain for free and sell the use of others, enter the domain instead, and the ID of the purchase as `license.product`.
2. **Skip the welcome page.** In `app/src/main/kotlin/com/tecdiary/vendime/MainActivity.kt`, delete the function `SignedOut` and show the sign-in page directly in `Root`:

   ```kotlin
   SessionState.Status.SignedOut -> SignInScreen()
   ```

3. **Remove the button for a new workspace.** In `SignInScreen.kt` in `feature/auth`, delete `TextButton(onCreateWorkspace)` and the parameter `onCreateWorkspace`.
4. **Remove "Delete account" from the profile.** It deletes an account at the central address, not one on your server. In `profile/ProfileScreen.kt` in `feature/auth`, delete `TextButton(onDeleteAccount)` and the parameter `onDeleteAccount`. In `MainActivity.kt`, delete `isDeletingAccount` and `DeleteAccountDialog`.
5. **Delete the imports** that nothing uses any more.
6. **If you sell the use of other servers, change the texts** `host_vendime` and `self_hosted_note`, which explain the rule to users. See [Localization](/developer/android-app/localization).

The module `feature/onboarding` stays, unused apart from the purchase for other servers.

### Option B: a hosted service with subscriptions

You run SMA for many tenants with its central API (`/api/central/...`), and sell subscriptions in the app.

1. Enter your central domain as `central.url` in `brand.properties`.
2. Enter as `free.domains` the domain your tenants are under. Release builds refuse a workspace outside it.
3. Create the subscriptions in Google Play and enter their IDs on your server. See [Rebranding](/developer/android-app/rebranding#_5-products-in-google-play).

## 5. Local servers

Debug builds can use `*.test` sites made with Laravel Herd or Valet. Add to `local.properties`:

```properties
# The certificate (.pem, never the .key) that signs your *.test sites. This is Herd's. Valet's is in ~/.config/valet/CA.
vendime.devCa=/Users/you/Library/Application Support/Herd/config/valet/CA/LaravelValetCASelfSigned.pem
# Where these sites are. The default, 10.0.2.2, is your computer as the emulator sees it.
# For a real device, use the network address of your computer.
vendime.devHost=10.0.2.2
# Optional, for option B: the central API to use in debug builds.
vendime.central=https://central.test
```

Release builds ignore all three.

From Android 17 on, an app reaches the local network only with permission. Without it, connections time out. `tools/run/emulator.sh` grants it. Otherwise, do it once after installing:

```sh
adb shell pm grant com.yourcompany.yourpos.debug android.permission.ACCESS_LOCAL_NETWORK
```

**No receipt printer?** Run `tools/run/printer.py` and add a network printer in the app with the host `10.0.2.2` and the port 9100. Every ticket is saved as a picture in `build/tickets`.

## 6. Tests

| Task | Command |
| --- | --- |
| All unit tests | `./gradlew test` |
| Lint | `./gradlew :app:lintDebug` |
| Everything, as the included GitHub workflow does | `./gradlew test :app:lintDebug :app:assembleDebug :app:assembleRelease --continue` |
| Storage, database and printing, on a connected device | `./gradlew :core:storage:connectedDebugAndroidTest :core:database:connectedDebugAndroidTest :core:printing:connectedDebugAndroidTest` |

## 7. What the server needs

Most pages need only the API module of SMA. These need more:

| Feature | Needs |
| --- | --- |
| Restaurant, bookings, repairs, HR and other modules | The module turned on in SMA |
| QuickBooks, WooCommerce, shipping carriers, Plaid | An account there, set up in SMA. See [Integrations](/developer/integrations/quickbooks) |
| Stripe Terminal | Stripe keys in SMA, and registered readers |
| iPOSpays and Dejavoo | Their details and terminals in SMA |
| Accounts and subscriptions in the app | The central API of the [SaaS/Cloud Version](/saas-cloud-version/). See [Option B](#option-b-a-hosted-service-with-subscriptions) |

## 8. Common problems

| Problem | Solution |
| --- | --- |
| "SDK location not found" | Create `local.properties`, as in section 2 |
| "brand.properties is missing" | Copy `brand.properties.example` to it and fill in your own, as in section 2 |
| The build stops at a warning | Warnings fail the build on purpose. Fix the cause, often an import that is no longer used |
| The app asks for a purchase before connecting | Expected outside `free.domains`. See [option A](#option-a-your-own-server-or-customers-with-their-own-servers) |
| "No Vendime server answers at this address" | Open `<address>/api/v1` in a browser. The API module has to be installed, and the certificate valid |
| A `*.test` site doesn't open | Set `vendime.devCa`, and use a debug build |
| Connections to a local server or printer time out on Android 17 | The local network permission is missing. See section 5 |
| One page shows an error and others work | The server may be older than the app. Update SMA and its API module |
