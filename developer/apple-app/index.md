---
title: "iOS & macOS App: Setup"
outline: deep
---

# iOS & macOS App: Setup

This section is for developers who have the source code of the **Vendime** iOS and macOS app. To use the app, see the [user guide](/guide/apple-app/).

1. **Setup** (this page)
2. [Architecture](/developer/apple-app/architecture)
3. [Rebranding](/developer/apple-app/rebranding)
4. [Localization](/developer/apple-app/localization)
5. [Deployment](/developer/apple-app/deployment)

The app is written in Swift 6 and SwiftUI. It talks to SMA only through the REST API, see the [API Reference](/developer/api).

## 1. Requirements

- A Mac running a macOS version that supports **Xcode 26** or later
- **Xcode 26+**, which includes the iOS 26 / macOS 26 SDKs and Swift 6.2
- A **Stock Manager Advance (SMA)** installation with the `/api/v1` API module, reachable over HTTPS
- An **Apple Developer Program** membership if you want to run on a physical device, use in-app purchases, or ship to the App Store

## 2. Open and build

1. Unzip the package and open `Vendime.xcodeproj`. There's no workspace, CocoaPods or Carthage.
2. Xcode resolves the two Swift Package dependencies on first open: **GRDB 7** (offline database) and **Plaid LinkKit** (bank linking, iOS only). If it doesn't, choose **File ▸ Packages ▸ Resolve Package Versions**.
3. Pick a run destination: **My Mac**, an **iPhone/iPad simulator**, or a connected device.

Building from the command line:

```bash
# macOS (fastest)
xcodebuild -project Vendime.xcodeproj -scheme Vendime \
  -destination 'platform=macOS' -quiet build

# iOS Simulator
xcodebuild -project Vendime.xcodeproj -scheme Vendime \
  -destination 'generic/platform=iOS Simulator' -quiet build
```

There's one target for every platform. **Vendime** builds for iPhone, iPad and Mac (native macOS, not Catalyst). **VendimeTests** holds the unit tests.

## 3. Signing

The package ships with **no development team** and with sample identifiers. Before you build for a device or archive, set your team, bundle IDs and web addresses in **`Config/Brand.xcconfig`**. [Rebranding](/developer/apple-app/rebranding) explains each value. Then check the result in Xcode:

1. Select the project in the navigator, then the **Vendime** target, then **Signing & Capabilities**.
2. Check that your team is shown. If you haven't set one, fill in `DEVELOPMENT_TEAM` in `Config/Brand.xcconfig`.

Capabilities in use (the sandbox and device ones are in `Vendime/Resources/Vendime.entitlements`):

| Capability | Why |
|---|---|
| App Sandbox (macOS) | Required for the Mac App Store |
| Outgoing network connections | Talking to your SMA server |
| Camera | Barcode scanning and clock-in selfies |
| Location | Optional location stamp on clock-in/out |
| Bluetooth | BLE thermal printers |
| USB / serial (macOS) | USB and serial thermal printers |
| Printing | System print dialog for documents |
| Keychain access group | Stores tokens. It follows your bundle ID. Local Mac builds need a Mac development profile |
| User-selected files (read/write) | Import/export and saving PDFs |
| In-App Purchase (enable on the App ID) | Subscriptions and the self-hosted unlock (see Rebranding) |

The usage descriptions shown in permission prompts are in `Vendime/Resources/Info.plist`. Reword them for your product if you like, but keep them accurate, because App Review checks them.

## 4. Connecting to your SMA server

The app stores one **server URL** per device: the root of the SMA install, such as `https://pos.yourshop.com`, with no `/api/v1` suffix. Every API call is sent to `<server URL>/api/v1/...`.

### How users get to the sign-in screen

Out of the box, the app is set up for a hosted service:

- On a **fresh install** (no server URL saved yet), the app opens a *Welcome* funnel. It signs users up or in against a **central onboarding API** (`AppConfig.centralBaseURL`), takes a StoreKit subscription, creates a workspace, and then saves that workspace's URL as the server URL.
- Once a server URL is saved, the app opens the normal **workspace sign-in** screen instead. Users can change the server from the **server** button in that screen's toolbar.
- A server outside the free domain (`BRAND_FREE_DOMAIN` and its subdomains, plus `*.test` in Debug builds) needs a one-time **"self-hosted server"** in-app purchase before the app will connect to it.

You'll almost certainly change this. Pick the model that fits your business:

#### Option A: Single server or self-hosted (most buyers)

Your customers each run SMA, or you run one SMA for them, and they type in its address.

1. **Skip the Welcome funnel.** In `Vendime/Features/Onboarding/OnboardingRootView.swift`, make `initialMode` always return `.signIn`, so fresh installs open the sign-in screen and ask for a server URL.
2. **Set your domain.** Set `BRAND_FREE_DOMAIN` in `Config/Brand.xcconfig`. The `docs` folder of the source code explains the self-hosted purchase in more detail.
3. Optional: pre-fill your server by setting a default for `serverURLString` in `Vendime/Core/Storage/AppSettings.swift`.

#### Option B: Hosted multi-tenant service (SaaS)

You run SMA in multi-tenant mode with the central API (`/api/central/...`: register, plans, subscriptions) and sell subscriptions in the app.

1. Set `BRAND_CENTRAL_URL` in `Config/Brand.xcconfig` to your central domain. Debug and Release use the same value.
2. Set `BRAND_FREE_DOMAIN` to the domain your tenants live under.
3. Create matching subscription products in App Store Connect and return their IDs from your central `plans` endpoint (`app_store_product_id`). See [Rebranding ▸ In-app purchases](/developer/apple-app/rebranding#_6-in-app-purchases).

### Signing in

Users sign in with their **SMA username/email and password**. The app supports:

- **Two-factor authentication** (TOTP or recovery code) when it's enabled on the SMA account
- **Face ID / Touch ID** unlock and an idle lock
- **Refresh tokens**, so an expired session recovers silently behind a biometric check
- **Offline sign-in** once a user has signed in online on that device

Changing the server URL removes the old server's tokens, offline credentials, cached catalog and selected store. Queued offline sales, held carts and form drafts are **kept**. They are filed under their server and user (`Core/Storage/AccountScope.swift`), so they never show for another account and sync when that user signs in to that server again.

## 5. Local development over HTTPS

Running SMA locally with **Laravel Herd** or **Valet** gives you `https://*.test` hosts signed by a self-signed *Laravel Valet CA*.

- **macOS app:** works out of the box, because macOS trusts the CA from your login keychain.
- **iOS Simulator:** has its own trust store. Install the CA once per simulator (and again after erasing one):

  ```bash
  Scripts/trust-local-ca.sh          # every booted simulator
  Scripts/trust-local-ca.sh <udid>   # one simulator
  ```

- **Physical device:** AirDrop `LaravelValetCASelfSigned.pem` to the device, install the profile, then enable it under **Settings ▸ General ▸ About ▸ Certificate Trust Settings**.

Debug builds can also accept untrusted certificates from local hosts. Set the environment variable `VENDIME_ALLOW_INSECURE_LOCAL_TLS` to `1` in the scheme. This only covers the app's own networking. SwiftUI's `AsyncImage` can't be configured that way, so images only load once the CA is trusted. Release builds use normal certificate validation, and the app has no ATS exceptions.

## 6. Running the tests

```bash
xcodebuild -project Vendime.xcodeproj -scheme Vendime \
  -destination 'platform=macOS' test
```

Or press **⌘U** in Xcode. The tests use the **Swift Testing** framework and cover payload encoding, token refresh, two-factor login, offline storage, payment-terminal flows, localization bundle behaviour, and table sorting.

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| The app stops at launch with "… is missing. Check Config/Brand.xcconfig" | Fill in the value. Write web addresses without `https://` |
| "Signing for Vendime requires a development team" | Choose your team under Signing & Capabilities |
| Every request fails in the simulator against a `.test` host | Run `Scripts/trust-local-ca.sh` |
| Text loads but images don't in the simulator | Same: `AsyncImage` needs the CA installed |
| Sign-in reaches the server but a page shows an error or is empty | Your SMA version is missing that endpoint; update SMA and its API module |
| App asks to buy "Self-Hosted Server" | Expected for non-free domains; see [Option A](#option-a-single-server-or-self-hosted-most-buyers) |
| Changing the server signed the user out | Expected: tokens and cached data belong to one server |
| Sign-in is not remembered on a local Mac build | Check the keychain access group and use a Mac development profile |
