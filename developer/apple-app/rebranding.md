---
title: "iOS & macOS App: Rebranding"
outline: deep
---

# iOS & macOS App: Rebranding

Everything that identifies the app as **Vendime** is listed below, in the order you'll want to change it. Work through the whole list before your first TestFlight build. Several of these identifiers can't be changed once a build is live on the App Store.

::: tip
After you finish, search the project for leftovers:

```bash
grep -rn -i vendime Vendime VendimeTests
```

:::

## 1. Brand settings

Most of the rebrand is one file: **`Config/Brand.xcconfig`**. The Xcode project, `Info.plist`, the entitlements and `App/AppConfig.swift` read from it.

| Setting | What it is |
|---|---|
| `BRAND_DISPLAY_NAME` | The name under the app icon |
| `BRAND_BUNDLE_ID` | Bundle ID of the app, for example `com.yourcompany.yourpos`. The keychain service and access group follow it, so changing it on an app you have already shipped signs everyone out |
| `BRAND_TESTS_BUNDLE_ID` | Bundle ID of the unit tests |
| `DEVELOPMENT_TEAM` | Your 10-character Apple Developer Team ID |
| `BRAND_SELF_HOSTED_PRODUCT_ID` | In-app purchase for self-hosted servers (see [below](#6-in-app-purchases)) |
| `BRAND_FREE_DOMAIN` | Servers on this domain and its subdomains connect without that purchase |
| `BRAND_CENTRAL_URL` | Central sign-up and subscription server (SaaS model only) |
| `BRAND_WEBSITE_NAME` | Website name at the bottom of the sign-in screen |
| `BRAND_TERMS_URL`, `BRAND_PRIVACY_URL` | Terms of service and privacy policy |
| `BRAND_SUPPORT_URL`, `BRAND_DOCS_URL`, `BRAND_CHANGELOG_URL` | Support, documentation and change log links |

`//` starts a comment in this file, so write web addresses **without** `https://`. The app adds it.

If you pick a team in Xcode under **Signing & Capabilities**, Xcode saves it in the project file, where it wins over this one. Set it here instead.

## 2. App name

`BRAND_DISPLAY_NAME` sets the name under the icon. You may also want to change:

| Where | What to change |
|---|---|
| Target name / scheme (optional) | Renaming the target renames the `.app`. It's safe, but it's a larger change, so most buyers keep the target name. |
| `Info.plist` usage descriptions | Camera, location, Bluetooth, Face ID and local-network prompts |

### In-app copy

Text that names the product falls back to "Vendime" when the server hasn't sent a site name. Most screens show **your SMA site name** (`/state` ▸ `settings.name`) once the user is signed in. Update these strings:

- `DesignSystem/SidebarBrandHeader.swift`, `Features/Auth/LoginView.swift`, `Features/Admin/Shell/AdminShellView.swift`, `Features/Auth/AuthStore.swift`: `?? "Vendime"` fallbacks
- `Features/Auth/BiometricLockView.swift`: "Vendime Locked"
- `Features/Auth/ServerURLView.swift`, `Features/Auth/ServerHostStatusRow.swift`
- `Features/Onboarding/WelcomeView.swift`: "Welcome to Vendime" and the subscription note
- `Core/Scanning/BarcodeScanSheet.swift`, `Features/Admin/Clock/ClockSelfieSheet.swift`: camera-permission explanations
- `DesignSystem/ConnectivityStatus.swift`, `App/AppDelegate.swift` (macOS menu bar tooltip), `App/WaveFillLogo.swift` (accessibility label)
- `Features/POS/Printing/ThermalTicket.swift`: receipt header fallback

These strings are localized, so changing the English text creates **new keys** in `Vendime/Resources/Localizable.xcstrings`. Translate them for ar/es/fr too (see [Localization](/developer/apple-app/localization)).

## 3. Server rules

`Vendime/Features/Auth/ServerHostPolicy.swift` decides which servers need the self-hosted purchase:

- `BRAND_FREE_DOMAIN` and its subdomains are free
- `.test` addresses (`localTLD`) are free in Debug builds only

## 4. Icons and artwork

| Asset | Location |
|---|---|
| App icon (iOS + macOS) | `Vendime/Resources/Assets.xcassets/AppIcon.appiconset` |
| macOS menu-bar icon | `Assets.xcassets/MenuBarIcon.imageset` (template image) |
| Splash icon | `Assets.xcassets/vendime_splash_icon.imageset` |
| Launch screen background | `Assets.xcassets/LaunchBackground.colorset` |
| Source artwork | `Vendime/Assets/icons/`, plus `icon.png`, `V.svg` and `Vendime-Icon-V-*.png` at the repo root |

The animated **"V" logo** on the boot splash is drawn in code, not loaded from an image:

- `App/VLogoShape.swift`: the V mark as two SVG paths (`bodyPathData` and `barPathData`) on a 1024×1024 viewBox, parsed by `App/SVGPath.swift`
- `App/WaveFillLogo.swift`, `App/WaveFillMarkLayer.swift`, `App/WaveShape.swift`: the wave-fill loading animation
- `App/BootSplashView.swift`: the splash that hosts it

To use your own mark, export your logo as SVG on a 1024×1024 artboard and paste its path `d` data into `bodyPathData`. Use `barPathData` for a second part; the splash animates the two parts separately. To use a static image instead, swap `WaveFillLogo` for an `Image` in `BootSplashView`.

The Welcome screen shows the **app icon** automatically. Its fallback, a text "V" in `Features/Onboarding/WelcomeView.swift`, only appears if the icon can't be loaded.

## 5. Colors

The brand color is the asset catalog's **`AccentColor`** (`Assets.xcassets/AccentColor.colorset`, currently `#327EE2`). SwiftUI picks it up everywhere as `.tint` and `Color.accentColor`, including buttons, toggles, selection and links. Change it once there.

Other color work:

- `DesignSystem/ButtonStyles.swift`: `.primaryAction` / `.secondaryAction` button styles
- Per-page accent gradients on the iPhone list pages (`*PhoneList.swift`)
- `LaunchBackground` colorset: launch screen background

## 6. In-app purchases

The app uses StoreKit 2 for two things. **Both product IDs must exist in your App Store Connect app**, or the purchase screens show nothing.

### Self-hosted server unlock (non-consumable)

- ID: `BRAND_SELF_HOSTED_PRODUCT_ID`
- Charged when a user connects to a server outside `BRAND_FREE_DOMAIN`

### Subscriptions (SaaS model only)

- The paywall reads plans from your central API (`GET /api/central/plans`). Each plan carries its monthly/yearly `app_store_product_id`, so **the IDs are configured on the server, not in the app**.
- After purchase, the app sends the StoreKit `transaction_id` to `POST /api/central/subscriptions`, where your server verifies it with Apple before creating the workspace.

### Local testing

`Vendime/Vendime.storekit` is a StoreKit configuration file for testing purchases without App Store Connect. Its product IDs are samples, so rename them to yours, then select it under **Product ▸ Scheme ▸ Edit Scheme ▸ Run ▸ Options ▸ StoreKit Configuration**. Xcode fills in your team ID when you sync the file with App Store Connect.

## 7. Checklist

- [ ] Every value in `Config/Brand.xcconfig` set
- [ ] Permission prompts in `Info.plist` checked
- [ ] Onboarding kept (SaaS) or bypassed (single server)
- [ ] App icon, menu-bar icon, splash and V logo replaced
- [ ] `AccentColor` set to your brand color
- [ ] In-app copy fallbacks changed and new strings translated
- [ ] StoreKit products created in App Store Connect (if used)
- [ ] `grep -rn -i vendime Vendime VendimeTests` finds nothing you didn't mean to keep
