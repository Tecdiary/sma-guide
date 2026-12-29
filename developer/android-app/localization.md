---
title: "Android App: Localization"
outline: deep
---

# Android App: Localization

For the languages of the web app, see [Adding Language](/developer/language).

The app comes in English, Arabic (right to left), Spanish and French. Users choose the language in the app, or in Android's settings from Android 13 on.

What comes from the server, such as statuses and error messages, isn't translated by the app. The app sends the chosen language in the `Accept-Language` header, and SMA answers in it.

## Where the texts are

All in `core/designsystem/src/main/res`, in one folder per language:

| Folder | Language |
| --- | --- |
| `values` | English |
| `values-ar` | Arabic |
| `values-es` | Spanish |
| `values-fr` | French |

Each has two files, `strings.xml` and `strings_android.xml`. The app treats them alike. Texts the iOS app has too are in the first, and those only Android has in the second.

## Changing or adding a text

1. Change it in all four languages. Lint fails the build when a translation is missing.
2. Use it with `stringResource(R.string.name)`, and `UiText(R.string.name)` in a ViewModel. The `R` is that of the module `core:designsystem`.

- Keep placeholders such as `%1$s` in every language. Their order may differ.
- Write an apostrophe as `\'`, or use `’`.
- Use `<plurals>` where a number changes the words. Arabic has six forms.
- Never join pieces of a sentence, as the order of words differs between languages.

## Adding a language

For German (`de`):

1. Copy `values` to `values-de`, and translate `strings.xml` and `strings_android.xml`. Delete other files from the copy.
2. Add it to `AppLanguage` in `core/designsystem/.../AppLanguage.kt`:

   ```kotlin
   German("de", "Deutsch"),
   ```

3. Add a block `<de-DE>` to each new version in `CHANGELOG.md`, and `de-DE` to the list of languages in `tools/release.sh`.
4. Check that your server has the language too.

Android's own language settings get it by themselves.

## Right to left

Compose turns the layout around for Arabic. Use `start` and `end`, never `left` and `right`, and set `autoMirrored` on icons that point sideways. Phone numbers and amounts beside other text go through `leftToRight()`.
