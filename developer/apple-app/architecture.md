---
title: "iOS & macOS App: Architecture"
outline: deep
---

# iOS & macOS App: Architecture

## At a glance

- **SwiftUI only.** One app target builds natively for iOS, iPadOS and macOS. UIKit/AppKit appear only where SwiftUI has no equivalent, behind `#if os(...)`.
- **Swift 6 strict concurrency.** The networking client is an `actor`. Stores are `@MainActor @Observable` classes. All asynchronous work uses async/await, with no GCD and no Combine.
- **Server-driven.** SMA is the source of truth. The app keeps little local state: settings, tokens in the Keychain, form drafts, and the offline POS database (GRDB/SQLite).
- **Permission-aware.** Every page and action checks the signed-in user's SMA permissions (`auth.can("create-halls")`), so the UI matches what the server allows.

## Folder layout

```
Config/             Brand.xcconfig: name, bundle ID, team, web addresses
Vendime/
├── App/            entry point (VendimeApp), RootView, AppState, AppConfig,
│                   splash and logo
├── Core/           app-agnostic plumbing; depends on nothing app-specific
│   ├── Networking/     APIClient (actor), Endpoint, APIError, multipart,
│   │                   connectivity, import/export
│   ├── Pagination/     Page, PaginationBar, PagedListStore, TableSort, Bulk/
│   ├── Storage/        AppSettings, KeychainStore, drafts, offline DB (GRDB)
│   ├── Localization/   AppLanguage, LocalizationStore, Bundle+Language
│   ├── Printing/       ESC/POS encoder, BLE/network/USB/serial transports
│   ├── Barcodes/       barcode encoders (labels, receipts)
│   ├── Scanning/       camera barcode scanner
│   └── Formatting/     shared FormatStyle helpers
├── DesignSystem/   reusable UI only: fields, buttons, sheet scaffolds,
│                   AdminListScreen, table headers, RemoteImage, toasts
├── Models/         Shared/ (used by 2+ features), POS/, Admin/
├── Resources/      Info.plist, entitlements, Assets.xcassets,
│                   Localizable.xcstrings
└── Features/
    ├── Auth/           sign-in, 2FA, biometrics, server URL, self-hosted unlock
    ├── Onboarding/     central sign-up, paywall, workspace setup (SaaS)
    ├── AccountDeletion/ in-app account deletion (SaaS)
    ├── Customers/      customer domain shared by POS and Admin
    ├── POS/            Terminal, Cart, Checkout, Register, Offline,
    │                   Lock, Printing, CustomerDisplay, QROrders
    ├── CardTerminal/   shared card-terminal flow
    ├── StripeTerminal/ Stripe Terminal readers
    ├── SpinTerminal/   iPOSpays / Dejavoo SPIn terminals
    ├── Mpesa/          M-Pesa payments
    └── Admin/          one folder per page family (Sales, Products,
                        Reports, Payroll, Settings, Shell, …)
```

**Dependency rules:** `Core` depends on nothing in the app. `DesignSystem` depends on SwiftUI and `Core` only. Features depend on both, but **never on each other's internals**. Shared domains such as customers get their own feature folder.

> The `Vendime/` folder is a **file-system synchronized group**. Files you add,
> move or delete on disk join or leave the target automatically. You never
> need to edit `project.pbxproj` to add a file.

## Data flow

```
View ──reads──▶ @Observable store ──calls──▶ Service / API endpoint ──▶ APIClient (actor) ──▶ SMA /api/v1
  ▲                    │
  └──── re-renders ◀───┘  (Observation tracks the properties the view reads)
```

### App-wide state

`VendimeApp` creates the long-lived stores and injects them with `.environment(...)`:

| Store | Role |
|---|---|
| `AuthStore` | Session, user, permissions (`can(_:)`, `canView(_:)`), site settings from `/state` |
| `AppSettings` | Device preferences: server URL, selected store, layout choices |
| `LocalizationStore` | Active language, locale and layout direction |
| `ToastCenter` | Transient success/error banners |
| `ConnectivityMonitor` | Online/offline status that drives the offline POS |
| `CustomerDisplayBridge` | Mirrors the live cart to the customer-facing window |
| `POSLockStore` | POS lock screen and switching users |
| `AccountDeletionPresenter` | Presents the delete account flow |

Read them in a view with `@Environment(AuthStore.self) private var auth`.

### Networking

- **`Endpoint`** (`Core/Networking/Endpoint.swift`) is a value type: method, path, query, body, content type. `enum API {}` is an empty namespace.
- **Each feature declares its own endpoints** in an `API+<Feature>.swift` extension inside its folder:

  ```swift
  extension API {
    static func halls(page: Int = 1, search: String? = nil) -> Endpoint {
      var items = [URLQueryItem(name: "page", value: String(page))]
      if let search, !search.isEmpty { items.append(.init(name: "search", value: search)) }
      return Endpoint(path: "/api/v1/halls", query: items)
    }
  }
  ```

- **`APIClient`** is an `actor` with a `shared` instance. It attaches the bearer token, the selected store (`X-Store-Id`) and the language (`Accept-Language`), decodes JSON, maps errors into `APIError`, and transparently **refreshes an expired token once** and replays the request.
- **Views never call `APIClient` directly.** Fetching lives in a store (`PagedListStore`, feature stores) or a small service struct such as `CustomerService`. Each takes `client: APIClient = .shared`, so tests can inject a stub.

### Errors and validation

Laravel `422` responses arrive as `APIError.validation(message:errors:)`. Every form maps them to inline, per-field errors, and falls back to the general message only when no field matched:

```swift
@State private var fieldErrors: [String: String] = [:]

// on submit
fieldErrors = [:]
do {
  try await onSave(payload)
} catch let APIError.validation(message, errors) {
  fieldErrors = errors.compactMapValues(\.first)
  if fieldErrors.isEmpty { errorMessage = message }
}

// iOS row, keyed by its payload name
FormTextRow(label: "Name", text: $name, error: fieldErrors["name"])
// macOS legacy field
AppInputField(systemImage: "person") { TextField("Name", text: $name) }
  .appFieldError(fieldErrors["name"])
```

Save closures **throw**. Don't flatten the error into a `Bool` before the form sees it.

## UI conventions

### Platform-split forms

Forms are **native on iOS and desktop-style on macOS**, from the same file:

- **iOS:** a grouped `Form` inside `NativeFormSheetScaffold`, built from `FormTextRow`, `FormPickerRow` and `Toggle`, with Cancel/Save in the navigation bar.
- **macOS:** `FormSheetScaffold` with bordered fields and a CANCEL/SAVE footer.
- The two branches sit behind `#if os(iOS)` / `#if os(macOS)`. State, validation and submit logic always stay in the owning view. Large macOS branches move to a sibling `<Name>MacLayout.swift`.

**Reference:** `Features/Admin/Suppliers/SupplierFormSheet.swift`.

### List pages

Admin list pages are a `PagedListStore<Item>` plus `AdminListScreen`. Together they handle pagination, search, server-side sorting, create/edit/delete sheets, delete confirmation, empty and loading states, and the iPhone and iPad layouts.

| Device | Layout |
|---|---|
| Mac | Scrollable table with sortable headers |
| iPad | Table **or** tile grid (toggle in the toolbar, remembered across pages) |
| iPhone | Card list with swipe and context-menu actions |

**Reference:** `Features/Admin/Restaurant/HallsView.swift`. For a hand-built list with all three layouts, see `Features/Admin/Sales/`.

### Sheets

Sheets size themselves to their content. Mark the scroll content `.measuresSheetHeight()` and the sheet root `.fittedSheetSizing()`. On macOS, give the root a `minWidth` only.

### Sortable tables

Clicking a column heading re-sorts on the server (`sort=column:asc|desc`). The state lives in `Core/Pagination/TableSort.swift`, and headings use `DesignSystem/TableHeaderCell.swift`. Pass a `column:` key that's a real database column (or a one-hop relation such as `customer.company`). Leave it out for computed columns.

### Bulk actions

SMA soft deletes, and its lists return trashed rows. To give a list bulk delete, restore and permanent delete, pass `bulkResource:` in the store config and `canBulkDelete:` to `AdminListScreen`. The API must have a `<resource>/delete/many` route, and its rows must include `id` and `deleted_at`. The code is in `Core/Pagination/Bulk/` and `DesignSystem/Bulk/`.

## Offline POS

- **Database:** `Core/Storage/OfflineDatabase.swift` (GRDB/SQLite) holds the catalog copy and the queue of offline sales.
- **Selling offline:** `Features/POS/Terminal/POSStore+Offline.swift` decides what can be sold. Offline sales accept cash only.
- **Ownership:** `AccountScope` keys sales, held carts and drafts by server and user, so one user's work is never sent as another.

## Recipe: adding an admin page

Say you're adding **Widgets**, a simple CRUD list.

1. **Folder:** `Vendime/Features/Admin/Widgets/`
2. **Model:** `AdminWidget.swift`, a `Decodable & Identifiable & Sendable` struct. Decode defensively, because SMA sometimes returns numbers as strings. `AdminHall` shows the pattern.
3. **Endpoints:** `API+Widgets.swift` with list/create/update/delete functions, copying `API+Restaurant.swift`.
4. **List page:** `WidgetsView.swift`. Copy `HallsView.swift`, swap the model, endpoints, permissions and copy, and adjust the table header and row.
5. **Form:** `WidgetFormSheet.swift`. Copy `SupplierFormSheet.swift`.
6. **Phone and iPad layouts** (optional, recommended): `WidgetsPhoneList.swift` and `WidgetsTileGrid.swift`, copying the Halls/Units versions, passed to `AdminListScreen` through `phoneList:` / `tileGrid:`.
7. **Navigation** (`Features/Admin/Shell/`):
   - `AdminMenu.swift`: add `case widgets` to `AdminSection`, plus its title (`String(localized: …, bundle: .appLanguage)`), SF Symbol, `viewPermissions`, and its place in a menu group.
   - `AdminContent.swift`: `case .widgets: WidgetsView(searchText: searchText)`
   - `AdminSection+Modules.swift`: set `menuName` to the web menu's name, and `module` if the page belongs to an SMA module. This is how **Modules & Menus** hides it.
   - If the page depends on an SMA setting, add it to `sectionEnabled` in `AuthStore`.
8. **Server:** make sure your SMA API exposes `/api/v1/widgets` and the `read-/create-/update-/delete-widgets` permissions.
9. **Strings:** build once so the new copy lands in the String Catalog, then translate it (see [Localization](/developer/apple-app/localization)).

## Recipe: adding an endpoint to an existing feature

1. Add a `static func` to the feature's `API+<Feature>.swift`.
2. Call it from the feature's store or service, never from a view:
   ```swift
   struct WidgetService {
     var client: APIClient = .shared
     func widget(id: Int) async throws -> AdminWidget {
       try await client.request(API.widget(id: id), as: AdminWidget.self)
     }
   }
   ```
3. For paginated lists, use `PagedListStore` rather than decoding pages yourself. `Page.decode` already normalizes SMA's paginator shapes. If a response shape is unusual, check the SMA controller or resource class that serves it.

## Code style

- `@Observable` + `@MainActor` stores. No `ObservableObject` / `@Published`.
- `foregroundStyle`, `clipShape(.rect(cornerRadius:))`, `NavigationStack`, value-based `navigationDestination(for:)`, the `Tab` API.
- `FormatStyle` for numbers and dates (`value.formatted(.number)`), never `DateFormatter`/`NumberFormatter` or `String(format:)`.
- `Button` rather than `onTapGesture`. Icon buttons always carry a text label (`Button("Add", systemImage: "plus", action: add)`).
- Dynamic Type, no fixed font sizes. Let SwiftUI choose padding and spacing unless a design requires otherwise.
- Split views into small `View` structs rather than computed properties. Keep files under roughly 300 lines by extracting sibling files.
- Missing values render as an empty string, never a dash.
- Write unit tests (Swift Testing, in `VendimeTests/`) for logic: payload building, decoding, calculations.
