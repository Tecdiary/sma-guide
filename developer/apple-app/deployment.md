---
title: "iOS & macOS App: Deployment"
outline: deep
---

# iOS & macOS App: Deployment

One target builds the iPhone, iPad and Mac apps, so a single App Store Connect record can ship all three as a **Universal Purchase**: one bundle ID, one purchase, available on every platform.

## 1. Before your first build

Work through the [Rebranding checklist](/developer/apple-app/rebranding#_7-checklist) first. At a minimum:

- your values in `Config/Brand.xcconfig`
- your app icon

## 2. Versioning

| Setting | Where | Meaning |
|---|---|---|
| `MARKETING_VERSION` | Project ▸ Build Settings | The user-facing version (`CFBundleShortVersionString`) |
| `CURRENT_PROJECT_VERSION` | Project and test target build settings | The build number (`CFBundleVersion`); must increase with every upload |

`Info.plist` reads both through `$(…)`, so change them in **Build Settings**, not in the plist.

```bash
# bump the build number everywhere, 7 is the new number
perl -pi -e 's/(CURRENT_PROJECT_VERSION = )\d+;/${1}7;/' Vendime.xcodeproj/project.pbxproj
```

## 3. App Store Connect setup

1. **Certificates, Identifiers & Profiles:** register your App ID and enable **In-App Purchase**. Enable **App Groups** or other capabilities only if you add features that need them.
2. **App Store Connect ▸ Apps ▸ +:** create a new app with both **iOS** and **macOS** platforms on the same bundle ID.
3. **In-app purchases** (if you kept them): create the non-consumable self-hosted unlock and, for the SaaS model, your subscription group and products. See [Rebranding ▸ In-app purchases](/developer/apple-app/rebranding#_6-in-app-purchases).
4. **Privacy:**
   - Fill in the **App Privacy** questionnaire. The app collects what your SMA server stores (contact info, purchases, and optionally location and photos for clock-in). Answer for your own server and for any payment or bank services you turn on.
   - Review the **privacy manifest** (`Vendime/Resources/PrivacyInfo.xcprivacy`). Update it if you collect more data or use more *required-reason* APIs.
   - Export compliance is pre-answered: `ITSAppUsesNonExemptEncryption = NO` in `Info.plist`, because the app uses standard HTTPS only.
5. **Review notes:** App Review needs a working demo. Give them a **demo SMA server URL with a test account** in *App Review Information*. Explain how to reach the sign-in screen, and if you kept the self-hosted unlock, tell them the demo server is on your free domain.

## 4. Archive and upload

### iOS / iPadOS

1. Choose the destination **Any iOS Device (arm64)**.
2. **Product ▸ Archive**.
3. In the Organizer, choose **Distribute App ▸ App Store Connect ▸ Upload**.

### macOS

1. Choose the destination **My Mac** (or **Any Mac**).
2. **Product ▸ Archive**.
3. In the Organizer, choose **Distribute App**, then either:
   - **App Store Connect**: the Mac App Store. The app is already sandboxed.
   - **Direct Distribution**: a notarized `.app` you host yourself. Xcode signs it with your Developer ID and submits it for notarization.

### Command line

```bash
# iOS
xcodebuild -project Vendime.xcodeproj -scheme Vendime -configuration Release \
  -destination 'generic/platform=iOS' -archivePath build/Vendime-iOS.xcarchive archive

# macOS
xcodebuild -project Vendime.xcodeproj -scheme Vendime -configuration Release \
  -destination 'generic/platform=macOS' -archivePath build/Vendime-macOS.xcarchive archive

# upload (needs an ExportOptions.plist with method "app-store-connect")
xcodebuild -exportArchive -archivePath build/Vendime-iOS.xcarchive \
  -exportOptionsPlist ExportOptions.plist -exportPath build/export
```

## 5. Release-build behaviour

Release builds differ from Debug in a few ways worth knowing:

| | Debug | Release |
|---|---|---|
| `.test` servers | Free to connect | Need the self-hosted unlock |
| Untrusted local certificates (`*.test`, LAN) | Accepted when `VENDIME_ALLOW_INSECURE_LOCAL_TLS` is `1` | Rejected: normal certificate validation |
| StoreKit | The local `.storekit` file, if selected in the scheme | The real App Store / sandbox |

Make sure your production SMA server has a **valid public TLS certificate**. The app has no App Transport Security exceptions.

## 6. TestFlight

After the upload finishes processing, add internal testers in **TestFlight**. In-app purchases in TestFlight use the sandbox and aren't charged. For a customer pilot on real store hardware, use an **external** TestFlight group, which needs a short beta review.
