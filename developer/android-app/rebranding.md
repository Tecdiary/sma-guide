---
title: "Android App: Rebranding"
outline: deep
---

# Android App: Rebranding

Everything that says **Vendime**, in the order to change it. Do all of it before the first upload to Google Play: an application ID and product IDs can't be changed afterwards.

## 1. brand.properties

Copy `brand.properties.example` to `brand.properties` and fill in your own:

| Line | What |
| --- | --- |
| `application.id` | The ID of the app in Google Play, such as `com.yourcompany.yourpos` |
| `website` | Shown beside the version on the sign-in and profile pages |
| `privacy.url` | Your privacy policy. Google Play requires one |
| `terms.url` | Your terms of service, for creating an account |
| `central.url` | The central API for accounts and subscriptions, for a hosted service |
| `free.domains` | Servers that need no purchase, separated by commas, or `*` for all |
| `license.product` | The ID of the one-time purchase for other servers |

Git ignores the file, so keep a copy somewhere safe. An update of the app must have the same `application.id`, or Google Play takes it for another app. Everything in the file can be read from the finished app too, so never put a secret there.

What to do with the last three depends on your business: see [Connecting to your server](/developer/android-app/#_4-connecting-to-your-server).

Leave every `namespace` and the Kotlin packages as they are. Users never see them, and renaming them touches every file.

## 2. Name

| Where | What |
| --- | --- |
| `app/src/main/res/values/strings.xml` | `app_name`, the name under the icon |
| `feature/auth/.../SignInScreen.kt` | The name shown until the server sends that of the shop |
| `feature/admin-shell/.../AdminMenu.kt` | The name shown when the shop has none |
| `core/designsystem/src/main/res/values*/` | Texts that name the app, in `strings.xml` and `strings_android.xml` of all four languages |

To find them all:

```sh
grep -rnw --include='strings*.xml' Vendime app/src core/designsystem/src/main/res
grep -rn --include='*.kt' '"[^"]*Vendime' app/src/main core/*/src/main feature/*/src/main
```

Change the text, not the `name` of a text: the code uses that.

## 3. Icon and logo

These are vector drawables. Android Studio makes one from an SVG with **New > Vector Asset**.

| File | Where it is seen |
| --- | --- |
| `app/src/main/res/drawable/ic_launcher_foreground.xml` | The app icon. Keep the logo within the middle two thirds, as Android cuts the edges |
| `app/src/main/res/drawable/ic_splash.xml` | While the app starts |
| `core/designsystem/src/main/res/drawable/ic_vendime.xml` | The welcome and sign-in pages. A shop's own logo replaces it on the latter |
| `app/src/main/res/values/colors.xml` and `values-night/colors.xml` | Colours of the icon and the start, light and dark |
| `core/designsystem/src/main/res/values/colors.xml` and `values-night/colors.xml` | `vendime_mark`, a colour in the logo |

The icon also serves as the single-colour one of Android's themed icons. If yours has several colours, give `<monochrome>` in `app/src/main/res/mipmap-anydpi/ic_launcher.xml` a drawable of its own.

## 4. Colours

All colours are in `core/designsystem/.../VendimeTheme.kt`, in a light and a dark scheme. Change `primary`, `onPrimary`, `primaryContainer`, `onPrimaryContainer`, `inversePrimary` and `surfaceTint` in both. Google's [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) works out a whole scheme from one colour. Keep every role set: Material's purple shows up in place of a missing one.

## 5. Products in Google Play

**The one-time purchase for other servers.** Its ID is `license.product` in `brand.properties`. Create a one-time product with it in Play Console. Not needed if you accept every server.

**Subscriptions**, for a hosted service only. Create one per plan in Play Console, with a monthly and a yearly base plan. The app has no list of them. It asks your server for `/api/central/plans`, where each plan has:

| Field | What |
| --- | --- |
| `play_store_product_id` | The product ID of the subscription |
| `play_store_monthly_id`, `play_store_yearly_id` | The IDs of its base plans |

How your server checks these purchases is explained in the guides that come with the source code.

## 6. Checklist

- [ ] `brand.properties` filled in, and a copy kept
- [ ] Name and texts changed in four languages
- [ ] Servers decided: option A or B
- [ ] Icon, start and logo replaced, and looked at in light and dark
- [ ] Colours changed
- [ ] Products created in Play Console, if used
- [ ] `./gradlew test :app:lintDebug :app:assembleRelease` passes
- [ ] The release build connects to your server
