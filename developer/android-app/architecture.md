---
title: "Android App: Architecture"
outline: deep
---

# Android App: Architecture

## At a glance

- Kotlin and Jetpack Compose with Material 3. No XML layouts and no Fragments.
- Many small modules: `core` for what is shared, `feature` for pages, and `app` to connect them.
- Hilt for dependency injection, Retrofit and OkHttp for the network, Room and DataStore for storage, WorkManager to send offline sales.
- The server decides. The app keeps settings, tokens, drafts and what is needed to sell offline.
- Versions of libraries are in `gradle/libs.versions.toml`, and Android versions in `build-logic/src/main/kotlin/Sdk.kt`.

## Modules

```
app/                    Entry point, dependency injection, build types, choosing the page for each menu entry
core/
  calc/                 Tax, discount, total, payslip and unit calculations
  common/               Reading numbers, formatting money
  network/              HTTP clients, token renewal, errors, tolerant JSON
  session/              Sign-in, permissions, menu, selected store, locks, server address
  storage/              Encrypted secrets, device settings
  database/             Unsent sales, held orders, drafts, catalogue
  printing/             Tickets, printer commands and connections, print queue
  scanning/             Camera scanner, selfie camera, keyboard scanners
  designsystem/         Theme, icons, all texts, shared UI
  testing/              Fake server and stores, for tests only
feature/
  auth/                 Sign-in, locks, profile
  onboarding/           Accounts, plans and purchases, workspaces
  pos/                  The till
  payments-terminal/    Card terminals and M-Pesa. Shared
  customers/            Finding and adding customers. Shared
  documents/            Product lines, previews and printing of documents. Shared
  admin-*/              The back office, one module per part of the menu
build-logic/            Gradle plugins with the settings all modules share
tools/                  Emulators, a stand-in printer, releases
```

`core` never depends on `feature`. Features depend on each other only where marked as shared. `calc`, `common`, `network`, `session` and `testing` have no Android code, which keeps their tests fast.

## How data flows

```
Screen  ── events ──▶  ViewModel  ──▶  Repository  ──▶  Retrofit interface  ──▶  /api/v1
   ▲                       │
   └────── UiState ◀───────┘
```

- A screen shows one immutable `UiState` from its ViewModel, and holds no logic.
- Only repositories use Retrofit. They wrap calls in `apiCall { }`, which turns failures into an `ApiException`: `Offline`, `Unauthorized`, `Validation` or `Http`.
- Fields of the server can be missing or of another type. The `Lenient…` types read them anyway, and every field has a default.

## Rules worth knowing

- **Money is `BigDecimal`**, never `Double`. All sums are in `core:calc`. `GoldenTest` compares them with `golden.json`, made by the iOS app's own calculations. The script that made it isn't in this package. If you change how something is calculated on purpose, change the expected figures too.
- **Permissions** are only checked by `AccessGate`, for pages and buttons alike. The server checks again.
- **The session** belongs to `SessionRepository`. It renews tokens and stores a new pair before using it.
- **Local data has an owner**, the server and the user, so that nobody sees or sends the data of another.
- **The database holds sales that exist nowhere else.** A changed table needs a higher version, a migration and a test. Commit the new file in `core/database/schemas`. Never use destructive migration.
- **Card numbers** never pass through the app. Terminals and the server handle them.

## Adding a page to the back office

1. Declare the endpoints in the module's Retrofit interface, and the calls in a repository.
2. For a list, use `Records` (`core:network`) with `RecordList` and `RecordListPage` (`core:designsystem`). Searching, sorting, paging, the trash and the form come with them. The pages of `feature/admin-products` are good examples.
3. For a form, use `RecordFormDialog` with a `RecordForm`, and a `FormSaver` in the ViewModel.
4. Add the texts in all languages. See [Localization](/developer/android-app/localization).
5. Add an `AdminDestination` if it is a new entry in the menu, with its permission.
6. Open the page from `AdminPages.kt` in `app`.

A page of settings is a `SettingsPage`, and a report a `Report`. Both are written as data and need no screen of their own.

For a new module, copy the build file of a similar one and include the module in `settings.gradle.kts`.

## Tests

JUnit 4, with fakes from `core:testing` in place of a mocking library. MockWebServer plays the server.
