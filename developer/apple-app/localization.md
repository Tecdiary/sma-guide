---
title: "iOS & macOS App: Localization"
outline: deep
---

# iOS & macOS App: Localization

For the languages of the web app, see [Adding Language](/developer/language).

The app ships in **English** (base), **Arabic** (right-to-left), **Spanish** and **French**, and every key in the catalog is translated. Users switch language **inside the app** and the UI updates immediately, without a relaunch:

- **macOS:** the **Language** menu in the menu bar
- **iOS/iPadOS:** the user menu ▸ Language

Text that comes from the server, such as product names, statuses and validation messages, isn't translated by the app. The app sends the user's language in an `Accept-Language` header, and SMA returns text that's already localized.

## How it's wired

| Piece | Location |
|---|---|
| String Catalog | `Vendime/Resources/Localizable.xcstrings` |
| Supported languages | `Core/Localization/AppLanguage.swift` |
| Live switching | `Core/Localization/LocalizationStore.swift`, `Bundle+Language.swift` |
| Environment injection | `App/VendimeApp.swift` sets `\.locale` and `\.layoutDirection` on every window |

Xcode **extracts strings automatically** when you build. Any literal passed to a SwiftUI text API becomes a catalog key:

```swift
Text("Today's sales")
Button("Save", action: save)
Label("Products", systemImage: "shippingbox")
.navigationTitle("Customers")
```

## Writing localizable copy

1. **SwiftUI literals:** just write them, as shown above.
2. **Plain `String`s** (toasts, alerts, errors, titles passed as `String`): wrap them, and always name the bundle:

   ```swift
   String(localized: "Sale saved", bundle: .appLanguage)
   String(localized: "Welcome to \(name)", bundle: .appLanguage)
   ```

   `bundle: .appLanguage` is **required**. Without it, `String(localized:)` resolves against the language the app launched in, and the text won't change when the user switches language in-app. `VendimeTests/LocalizationBundleTests.swift` locks this behaviour in.
3. **Reusable components** that take a label should declare the parameter as `LocalizedStringKey`, not `String`, so callers' literals get extracted.
4. **Don't build sentences with `+`.** `Text("a " + "b")` is a `String`, so it's never extracted. Use one literal with interpolation, or a multi-line literal.
5. **Format numbers, dates and currency** with `FormatStyle` (`.formatted(.number)`, `.formatted(date:time:)`). They follow the active locale automatically.

## Translating new strings

New keys arrive in the catalog with only the English value.

1. Build the app once (⌘B) so Xcode adds the new keys.
2. Open `Localizable.xcstrings`. Untranslated keys are flagged per language.
3. Fill in `ar`, `es` and `fr`, or export with **Product ▸ Export Localizations…**, translate the `.xcloc` bundles, and re-import.
4. Mark keys that shouldn't be translated (symbols, format-only keys) as **Don't Translate**.

Terminology used throughout the existing translations:

| English | Spanish | French |
|---|---|---|
| store | tienda | boutique |
| hall | salón | salle |
| register | caja | caisse |
| POS | TPV | PDV |
| gift card | tarjeta regalo | carte cadeau |
| supplier | proveedor | fournisseur |
| quotation | presupuesto | devis |
| return order | devolución | retour |
| transfer | traspaso | transfert |

French and Spanish use the typographic apostrophe `’`, not `'`.

## Adding a language

Example: German (`de`).

1. **`AppLanguage.swift`:** add `case german = "de"` and its endonym (`"Deutsch"`) in `displayName`. RTL direction is detected automatically.
2. **Project:** select the project ▸ **Info** ▸ **Localizations** ▸ **+** ▸ German. This updates `knownRegions` in the project file.
3. **`Info.plist`:** add `de` to `CFBundleLocalizations`.
4. **Catalog:** open `Localizable.xcstrings`. A German column appears; fill it in or use the export/import flow above.
5. Run the app, switch to German in the Language menu, and check the screens for truncation.

Keep the language lists in `AppLanguage`, `knownRegions` and `CFBundleLocalizations` in sync.

## Right-to-left

Arabic is fully supported. Layouts mirror automatically once the language is selected. When you build new screens:

- Use `.leading` / `.trailing`, never `.left` / `.right`.
- Check SF Symbols that imply a direction (`chevron.right`, `arrow.left`). Most mirror automatically, but custom drawings don't.
- Test with the in-app switcher, not just Xcode's "Right-to-Left Pseudolanguage". The app's own layout-direction injection is what users get.
- Thermal receipts render as raster images, so Arabic shaping prints correctly on any ESC/POS printer.
