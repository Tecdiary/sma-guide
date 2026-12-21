---
title: API Reference
outline: deep
---

# API Module

REST API for the SMA application, consumed by the mobile POS client and any external integration. It is a self-contained module under `modules/Api` that reuses the application's models, form requests, actions and services rather than duplicating business logic.

---

## Contents

1. [Module layout](#module-layout)
2. [Registration and bootstrapping](#registration-and-bootstrapping)
3. [Base URL and versioning](#base-url-and-versioning)
4. [Request headers](#request-headers)
5. [Authentication](#authentication)
6. [Store and register context](#store-and-register-context)
7. [Authorization](#authorization)
8. [Rate limiting](#rate-limiting)
9. [Response conventions](#response-conventions)
10. [Endpoint reference](#endpoint-reference)
11. [POS and offline workflows](#pos-and-offline-workflows)
12. [Import and export](#import-and-export)
13. [Extending the module](#extending-the-module)
14. [Known quirks and gaps](#known-quirks-and-gaps)

---

## Module layout

```
modules/Api/
├── ApiServiceProvider.php          # rate limiter, middleware aliases, route loading
├── routes/api.php                  # every v1 route
├── Http/
│   ├── Controllers/
│   │   ├── Controller.php          # base controller (uses ApiAuthorizable)
│   │   └── V1/                     # versioned controllers, grouped by domain
│   │       ├── Accounting/  Hr/  Order/  People/  Pos/
│   │       ├── Product/  Repair/  Report/  Setting/
│   │       └── AuthController, StateController, SearchController, …
│   ├── Middleware/
│   │   ├── SetStoreContext.php     # soft store resolution (global)
│   │   ├── InjectStoreContext.php  # hard store requirement (`api.store`)
│   │   ├── InjectRegisterContext.php # open-register requirement (`api.register`)
│   │   └── RefreshApiToken.php     # sliding token expiry (`api.refresh`)
│   ├── Requests/V1/                # API-specific form requests
│   └── Resources/V1/               # API resources (JSON shaping)
├── Tec/
│   ├── Services/SaleService.php    # POS sale payload preparation
│   └── Traits/ApiAuthorizable.php  # permission derivation from URI + method
└── tests/Feature/V1/               # Pest feature tests
```

Controllers deliberately delegate to the web layer where behaviour must match exactly — e.g. `V1\SearchController` calls `App\Http\Controllers\Sma\Search\SearchController`, `V1\DashboardController` calls `HomeController`/`AjaxController`, and `V1\RegisterController::close()` calls `PosRegisterController::close()`. Shared form requests (`App\Http\Requests\Sma\*`) are reused for validation, so API and web validation stay in lockstep.

## Registration and bootstrapping

`ApiServiceProvider` is registered conditionally in `bootstrap/providers.php`:

```php
if (file_exists(base_path('modules/Api/ApiServiceProvider.php'))) {
    $providers[] = Modules\Api\ApiServiceProvider::class;
}
```

On boot it does three things:

| Step | Effect |
| --- | --- |
| `registerRateLimiter()` | Defines the `api` limiter (60 requests/minute). |
| `registerMiddleware()` | Aliases `api.refresh`, `api.store`, `api.register`, and inserts `SetStoreContext` **before** `SubstituteBindings` in the kernel priority list. |
| `registerRoutes()` | Loads `routes/api.php` under prefix `api` with the `api` middleware group plus `SetStoreContext`. |

The `SetStoreContext` priority ordering matters: the `OfStore` global scope reads the selected store from the session, and route-model binding (e.g. `sales/{sale}`) must resolve against the correct store. Moving it ahead of `SubstituteBindings` makes store-scoped bindings resolve correctly on the stateless API.

The root `routes/api.php` is empty — all API routing lives in the module.

## Base URL and versioning

```
{APP_URL}/api/v1/...
```

All routes are wrapped in `Route::prefix('v1')->as('api.v1.')`. Only `v1` exists today. New versions should be added as a sibling prefix/namespace (`V2`) rather than by mutating `V1`.

## Request headers

| Header | Required | Purpose |
| --- | --- | --- |
| `Authorization: Bearer <token>` | For all routes except the three public ones | Sanctum personal access token. |
| `Accept: application/json` | Recommended | Forces JSON error responses (validation errors, 401, 403). |
| `X-Store-Id` | Required on write/POS routes (see below) | Selects the active store. Read routes accept it optionally. |
| `X-Language` | Optional | Used by `GET /state` to resolve RTL support for the requested locale. |

## Authentication

Sanctum personal access tokens. There is no cookie/session flow on this API.

### Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "admin",          // username or email
  "password": "secret",
  "device_name": "pos-ios"      // optional, defaults to "pos-api"
}
```

```json
{
  "token": "12|xxxxxxxxxxxxxxxxxxxx",
  "token_type": "Bearer",
  "expires_at": "2026-08-02T10:15:00+00:00",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@example.com",
    "username": "admin",
    "locale": "en",
    "permissions": ["read-products", "create-sales", "..."],
    "opened_register": null,
    "profile_photo_url": "https://…",
    "roles": ["Super Admin"],
    "stores": [{ "id": 1, "name": "Main Store", "active": true, "color": "#000" }]
  }
}
```

An account with two-factor authentication gets `422` with `"two_factor": true` until the same request also carries `"code"` (the current authenticator code) or `"recovery_code"` (an unused recovery code, consumed on use).

Failures throw a `ValidationException` (HTTP 422) keyed on the Fortify username field:

- Inactive account → `Account is not active!`
- Bad credentials → `These credentials do not match our records.`

A successful login writes an activity-log entry. The token is created with the `*` ability and an `expires_at` of `now() + sanctum.idle_expiration`.

### Token lifetime

Configured in `config/sanctum.php`:

| Setting | Env | Default | Meaning |
| --- | --- | --- | --- |
| `expiration` | `SANCTUM_EXPIRATION` | 43200 min (30 days) | Absolute cap, measured from `created_at`. Enforced by Sanctum's guard; never extended. |
| `idle_expiration` | `SANCTUM_IDLE_EXPIRATION` | 1440 min (24 h) | Sliding idle window stored on `expires_at`. |
| `refresh_interval` | `SANCTUM_REFRESH_INTERVAL` | 60 min | Minimum gap between idle-window rewrites, to avoid a DB write per request. |

The `api.refresh` middleware (`RefreshApiToken`) slides `expires_at` forward on authenticated requests, but only once `refresh_interval` minutes have elapsed since the last extension. `TransientToken` (first-party session / `Sanctum::actingAs`) is skipped by design.

### Session endpoints

| Method | Endpoint | Notes |
| --- | --- | --- |
| `GET` | `/state` | Public bootstrap payload (no token). |
| `GET` | `/auth/state` | Same controller, authenticated — includes the user, opened register and assigned stores. |
| `GET` | `/auth/me` | Current user resource. |
| `POST` | `/auth/logout` | Deletes the current access token. |
| `PUT` | `/auth/profile` | Delegates to Fortify's `UpdatesUserProfileInformation` (`name`, `email`, `photo`). |
| `PUT` | `/auth/password` | Delegates to Fortify's `UpdatesUserPasswords` (`current_password`, `password`, `password_confirmation`). |
| `POST` | `/auth/forgot-password` | Public. Mirrors Fortify's `PasswordResetLinkController` over the `fortify.passwords` broker — Fortify's own route is on the `web` group (session + CSRF), which an API client cannot satisfy. Takes `email`; returns `{"message": "We have emailed your password reset link."}` or a 422 on `email`. Reset itself happens in the browser via the emailed link. |

`GET /state` returns application bootstrap data: `demo`, `base`, `default_currency`, public `settings`, `captcha_src` (guests only), `user`, `opened_register`, `available_stores`, `selected_store`, `languages`, `language`, `methods` (payment methods), `rtl_support`, `pos_module`, `shop_module`.

## Store and register context

Three layers of store/register resolution:

### 1. `SetStoreContext` — global, soft

Applied to every `api/*` request. If `X-Store-Id` is present **and** the store exists, it merges `store_id` into the request, sets the `selected_store_id` request attribute and puts it in the session (which the `OfStore` global scope reads). Requests without the header pass through untouched.

### 2. `api.store` (`InjectStoreContext`) — hard requirement

Applied to the write-heavy group in `routes/api.php`. It **requires** `X-Store-Id`:

- Missing header → 422 `{"message": "…", "errors": {"store_id": ["The X-Store-Id header is required."]}}`
- User has assigned stores but the requested store is not among them → 422 `The selected store is invalid.`
- User has no assigned stores → the store is resolved with `Store::findOrFail()` (404 if unknown).

Routes behind `api.store`: all `POST`/`PUT` on sales, purchases, payments, quotations, incomes, expenses, return orders, deliveries, adjustments, transfers, stock counts, repair orders, halls, tables, QR code regeneration, `verify-pin`, the `register/*` group, and everything under `pos/*`.

### 3. `api.register` (`InjectRegisterContext`) — open register required

Wraps the `pos/*` group. Resolves the caller's open register into the session/request attributes (`open_register_id`). With no open register it short-circuits:

```json
HTTP 422
{ "error": "No open register found." }
```

The `pos/*` group additionally carries `can:read-pos`.

## Authorization

`Modules\Api\Tec\Traits\ApiAuthorizable` (used by the module's base `Controller`) mirrors the web `App\Tec\Traits\Authorizable`, but derives the permission from the **request URI and controller method** instead of the route name — API routes are largely unnamed.

It hooks `callAction()`, so authorization runs before every controller action on any controller extending `Modules\Api\Http\Controllers\Controller`.

### Derivation rules

1. **Controller override** — `permissionAbility(string $method)` returning a string (force), `false` (skip), or `null` (fall through to derivation).
2. **Public segments** — no check when the first segment after `api/v1` is one of: `auth`, `state`, `search`, `dashboard`, `alerts`, `emails`, `repair-status`.
3. **`payments/methods`** — skipped; it is a lookup, not the payments resource.
4. **`pos` / `register` / `admin`** → `read-pos`.
5. **`settings`** → `settings`.
6. **`reports`** → `{second-segment}-report` (kebab-cased), e.g. `reports/profit-loss` → `profit-loss-report`.
7. **Everything else** → `{action}-{resource}`, where `resource` is the first URI segment kebab-cased (`gift_cards` → `gift-cards`) and `action` comes from the method map below, falling back to the HTTP verb.

Authorization is **fail-closed**: an authorizable route whose ability cannot be derived is denied with 403.

### Method → action map

| Controller method | Action |
| --- | --- |
| `index`, `show`, `statement`, `statementPdf`, `export`, `template`, `details`, `logs`, `attendanceSummary` | `read` |
| `create`, `store`, `import`, `save`, `saveImport`, `bulkStore` | `create` |
| `edit`, `update`, `approve`, `markPaid`, `topup`, `adjust`, `generateInvoice` | `update` |
| `destroy`, `destroyMany`, `destroyPermanently`, `restore`, `restoreMany` | `delete` |

HTTP verb fallback: `GET`/`HEAD` → `read`, `POST` → `create`, `PUT`/`PATCH` → `update`, `DELETE` → `delete`.

`edit`, and any `POST`, `PUT` or `PATCH` on a record in the URL other than restore, return `403` on a trashed record. Restore the record first. `POST /deliveries`, `/payments` and `/recurring_transactions` also refuse a trashed `sale_id` or `purchase_id` with `422`, and `POST /sales` refuses a trashed `quotation_id`.

### Ability replacements

| Derived | Authorized as |
| --- | --- |
| `create-pos` | `read-pos` |
| `read-settings`, `create-settings` | `settings` |
| `daily-sales-report`, `monthly-sales-report` | `sales-report` |

### Controller overrides in use

| Controller | Behaviour |
| --- | --- |
| `Pos\SnapshotController` | Always `read-pos`. |
| `Pos\SettingController` | Always `settings`. |
| `Pos\PosController` | `verifyPinCode` skips the check; everything else derives normally. |
| `Repair\RepairOrderController` | `downloadAttachment` → `read-repair-orders`, `deleteAttachment` → `delete-repair-orders`. |
| `Integration\WooCommerceController`, `Integration\QuickBooksController`, `Integration\ShippingController`, `Integration\PlaidController` | Always `settings`. |
| `Order\ShipmentController` | `index`, `download` → `read-sales`; everything else → `update-sales`. |

### Super Admin

`AppServiceProvider` registers a `Gate::before` that returns `true` for the `Super Admin` role, so that role bypasses every check above.

### Controllers outside the trait

`V1\DashboardController` and `V1\Pos\ProductController` extend `Illuminate\Routing\Controller` directly, so they are **not** covered by `ApiAuthorizable`. `DashboardController` performs its own `see-dashboard` check on each action; `Pos\ProductController` relies on the group-level `can:read-pos` middleware.

## Rate limiting

```php
RateLimiter::for('api', fn (Request $request) => Limit::perMinute(60)
    ->by($request->user()?->getAuthIdentifier() ?: $request->ip()));
```

60 requests per minute, keyed per user when authenticated and per IP otherwise. Exceeding it returns 429 with the standard `X-RateLimit-*` / `Retry-After` headers.

## Response conventions

The API grew alongside the web app and uses **three** response shapes. Check the endpoint before writing a client.

### 1. API resource collections

Used by `products`, `pos/products`, `pos/product-categories` and similar:

```json
{
  "data": [ … ],
  "links": { "first": "…", "last": "…", "prev": null, "next": "…" },
  "meta": { "current_page": 1, "per_page": 15, "total": 120, … },
  "custom_fields": [],
  "stores": [{ "value": 1, "label": "Main Store" }]
}
```

Extra top-level keys come from `->additional([...])` and vary per endpoint.

### 2. Paginator envelope

Most list endpoints (`sales`, `purchases`, `gift_cards`, `orders`, `pos/orders`, …) return a raw Laravel paginator under a `pagination` key, alongside lookup data:

```json
{
  "custom_fields": [],
  "payment_fields": [],
  "pagination": {
    "current_page": 1,
    "data": [ … ],
    "per_page": 15,
    "total": 42,
    "links": [ … ]
  }
}
```

### 3. Mutation envelope

```json
// success
{ "success": true, "message": "Sale has been created.", "sale": { … } }

// failure (400, or 200 on a few older endpoints)
{ "success": false, "error": "The record can not be deleted." }
```

`show` actions on the order-family controllers return the model directly (no envelope).

### Nested records in lists

Related records embedded in list rows carry only their selected columns. For example, `sales` → `pagination.data[].customer` is `{ "id", "name", "company" }` and `.user` is `{ "id", "name" }`. Computed attributes (`balance`, `points`, `allPermissions`, `profile_photo_url`) are left off nested customers, suppliers, users and accounts, because each one costs a query per row.

These values are still returned where an endpoint exposes them deliberately: customer `balance`/`points` in the customer resource and `snapshots/customers`, product `stock`, and user `points`/`allPermissions` in `users`. Fetch the record itself (e.g. `GET customers/{id}`) when a client needs a balance that a list row doesn't include.

### Error responses

| Status | Body | Cause |
| --- | --- | --- |
| 401 | `{"message": "Unauthenticated."}` | Missing/expired token. |
| 403 | `{"message": "This action is unauthorized."}` | Failed ability check (including abilities that cannot be derived — fail-closed). |
| 404 | `{"message": "…"}` | Route-model binding miss. Store-scoped bindings can 404 when `X-Store-Id` points elsewhere. |
| 422 | `{"message": "…", "errors": {"field": ["…"]}}` | Validation failure, missing `X-Store-Id`, invalid store. |
| 422 | `{"error": "No open register found."}` | `api.register` with no open register. |
| 429 | `{"message": "Too Many Attempts."}` | Rate limit. |

### Pagination inputs

Standard Laravel: `?page=2`. `GET /pos/products` also accepts `per_page` (clamped to 1–100, default 24). Most other endpoints use the model default (15) and are not client-configurable.

---

## Endpoint reference

All paths are relative to `/api/v1`. The **Permission** column is the ability derived by `ApiAuthorizable`; Super Admin bypasses all of them.

### Public (no token)

| Method | Endpoint | Notes |
| --- | --- | --- |
| `GET` | `/state` | Bootstrap payload for the login screen. |
| `POST` | `/auth/login` | Issues a bearer token. |
| `POST` | `/auth/forgot-password` | Emails a password reset link (`email`). Throttled to 6/min. |
| `GET` | `/repair-status` | Repair status list (public lookup). |

### Auth and session

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` | `/auth/state` | — |
| `GET` | `/auth/me` | — |
| `POST` | `/auth/logout` | — |
| `PUT` | `/auth/profile` | — |
| `PUT` | `/auth/password` | — |

### Dashboard

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` | `/alerts` | `see-dashboard` (explicit) |
| `GET` | `/dashboard/data` | `see-dashboard` (explicit) |
| `GET` | `/dashboard/chart` | `see-dashboard` (explicit) |

### Search (lookup helpers, all `POST`)

No permission check. Accept `search` and, for some, `id` to hydrate a selection.

`/search/fields` · `/search/products` · `/search/countries` · `/search/customers` · `/search/suppliers` · `/search/categories` · `/search/technicians` · `/search/price_groups` · `/search/customer_groups`

`/search/countries` is the only source of countries (each with its `states`); no other response includes them. It is cached server-side for a day, so clients should fetch it once and keep it.

### Products and catalogue

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` | `/products` | `read-products` |
| `GET` | `/products/create` | `create-products` |
| `POST` | `/products` | `create-products` |
| `GET` | `/products/{product}` | `read-products` |
| `PUT\|PATCH` | `/products/{product}` | `update-products` |
| `DELETE` | `/products/{product}` | `delete-products` |
| `GET` | `/products/{product}/track` | `read-products` |
| `GET` | `/products/export` | `read-products` |
| `POST` | `/products/import` | `create-products` |
| `GET` | `/products/catalog` | `read-products` (PDF catalog menu state for the `X-Store-Id` store; all three catalog routes require the header, `422` without it) |
| `POST` | `/products/catalog/export` | `read-products` (`type`: `grid` or `detailed`; `202` queued, `429` with `message` while limited) |
| `GET` | `/products/catalog/{catalog}/download` | `read-products` (the PDF; `404` unless completed for this store) |
| `GET` | `/product-categories` | `read-pos` (POS category tree) |
| `GET\|POST\|PUT\|DELETE` | `/promotions`, `/promotions/{promotion}` | `*-promotions` |
| `GET\|POST\|PUT\|DELETE` | `/units`, `/units/{unit}` | `*-units` |
| `GET` `POST` | `/units/export`, `/units/import` | `read-units`, `create-units` |
| `GET\|POST\|PUT\|DELETE` | `/brands`, `/brands/{brand}` | `*-brands` |
| `GET` `POST` | `/brands/export`, `/brands/import` | `read-brands`, `create-brands` |
| `GET\|POST\|PUT\|DELETE` | `/categories`, `/categories/{category}` | `*-categories` |
| `GET` `POST` | `/categories/export`, `/categories/import` | `read-categories`, `create-categories` |
| `DELETE` | `/products/delete/many`, `/promotions/delete/many`, `/units/delete/many`, `/brands/delete/many`, `/categories/delete/many`, `/adjustments/delete/many`, `/transfers/delete/many`, `/stock_counts/delete/many` | `delete-*` — same body and rules as `/sales/delete/many`. Records in use are counted in `failed`. Deleting an adjustment or transfer reverses its stock |
| `PUT` | `/products/restore/many`, `/promotions/restore/many`, `/units/restore/many`, `/brands/restore/many`, `/categories/restore/many`, `/adjustments/restore/many`, `/transfers/restore/many`, `/stock_counts/restore/many` | `delete-*` — same body and rules as `/sales/restore/many`. Restoring an adjustment or transfer applies its stock again |
| `PUT` | `/products/{product}/restore`, `/promotions/{promotion}/restore`, `/units/{unit}/restore`, `/brands/{brand}/restore`, `/categories/{category}/restore`, `/adjustments/{adjustment}/restore`, `/transfers/{transfer}/restore`, `/stock_counts/{stock_count}/restore` | `delete-*` |

`GET /products` filters: `search`, `barcode`, `type`, `trashed`, `store`, `category_id`, `reorder`, `sort`, `products`. When `store` is absent it falls back to the session store. Response adds `custom_fields` and `stores`.

`GET /products/{product}?with=promotions` additionally eager-loads valid promotions for the product and its category.

`GET /promotions` filters: `search`, `trashed`, `sort`. Trashed promotions are left out unless `trashed` is `with` or `only`.

### People and access control

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET\|POST\|PUT\|DELETE` | `/users`, `/users/{user}` | `*-users` |
| `GET\|POST\|DELETE` | `/users/{user}/pos-badge` | `update-users` — read (`code` for printing, `null` when none), issue (replaces any earlier badge) or revoke the POS lock screen badge. Super Admins and two-factor accounts get 422. Set or clear the POS PIN through `/users/{user}` with `pos_pin` (4–8 digits) or `pos_pin_remove: true`; rows carry `has_pos_pin` and `has_pos_badge` |
| `GET\|POST\|PUT\|DELETE` | `/roles`, `/roles/{role}` | `*-roles` |
| `GET\|POST\|PUT\|DELETE` | `/customers`, `/customers/{customer}` | `*-customers` |
| `GET` | `/customers/{customer}/statement` | `read-customers` |
| `GET` | `/customers/{customer}/statement/pdf` | `read-customers` — the statement PDF (latest 1,000 entries); `hidden[]` drops columns by header |
| `GET` `POST` | `/customers/export`, `/customers/import` | `read-customers`, `create-customers` |
| `GET\|POST\|PUT\|DELETE` | `/suppliers`, `/suppliers/{supplier}` | `*-suppliers` |
| `GET` | `/suppliers/{supplier}/statement` | `read-suppliers` |
| `GET` | `/suppliers/{supplier}/statement/pdf` | `read-suppliers` — as the customer statement PDF |
| `GET` `POST` | `/suppliers/export`, `/suppliers/import` | `read-suppliers`, `create-suppliers` |
| `GET\|POST\|PUT\|DELETE` | `/customer_groups`, `/customer_groups/{customer_group}` | `*-customer-groups` |
| `DELETE` | `/customers/delete/many`, `/suppliers/delete/many`, `/customer_groups/delete/many`, `/users/delete/many`, `/roles/delete/many` | `delete-*` — `selection` (ids, max 100) soft deletes live records; with `force` permanently deletes trashed ones. Records with related data count as failed |
| `PUT` | `/customers/restore/many`, `/suppliers/restore/many`, `/customer_groups/restore/many`, `/users/restore/many`, `/roles/restore/many` | `delete-*` — `selection` (ids, max 100) |
| `PUT` | `/customers/{customer}/restore`, `/suppliers/{supplier}/restore`, `/customer_groups/{customer_group}/restore`, `/users/{user}/restore`, `/roles/{role}/restore` | `delete-*` |
| `GET\|POST\|PUT\|DELETE` | `/price_groups`, `/price_groups/{price_group}` | `*-price-groups` |
| `GET\|POST\|PUT\|DELETE` | `/addresses`, `/addresses/{address}` | `*-addresses` ⚠ not seeded |
| `PUT` | `/addresses/{address}/restore` | `delete-addresses` ⚠ not seeded |

### Sales, purchases and money

Write verbs (`POST`, `PUT`) require `X-Store-Id`.

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` | `/sales` | `read-sales` — filters: `search`, `store_id`, `sort`, `fulfillment_status`, `assigned_to`, `unpaid=1`, `overdue=1` (the alerts tiles) |
| `POST` | `/sales` | `create-sales` — store context |
| `POST` | `/sales/sync` | explicit `create-sales` — store context |
| `GET` | `/sales/create` | `create-sales` — the form lookups: `taxes`, `custom_fields`, `customer_fields`, `assignees` (active employees, `{ id, name }`, for `assigned_to`) |
| `GET` | `/sales/{sale}` | `read-sales` |
| `GET` | `/sales/{sale}/edit` | `update-sales` — `taxes`, `custom_fields`, `assignees` and the sale as `current` |
| `PUT` | `/sales/{sale}` | `update-sales` — store context |
| `DELETE` | `/sales/{sale}` | `delete-sales` |
| `DELETE` | `/sales/delete/many` | `delete-sales` — `selection` (ids, max 100) soft deletes live sales; with `force` permanently deletes trashed ones. Sales with related data are counted in `failed` |
| `PUT` | `/sales/restore/many` | `delete-sales` — `selection` (ids, max 100) restores trashed sales |
| `DELETE` | `/purchases/delete/many`, `/payments/delete/many`, `/deliveries/delete/many`, `/quotations/delete/many`, `/expenses/delete/many`, `/incomes/delete/many`, `/recurring_transactions/delete/many`, `/gift_cards/delete/many`, `/return_orders/delete/many` | `delete-*` — same body and rules as `/sales/delete/many`. Each record goes through the model's own `delete()`, so a purchase takes its payments and return orders with it |
| `PUT` | `/purchases/restore/many`, `/payments/restore/many`, `/deliveries/restore/many`, `/quotations/restore/many`, `/expenses/restore/many`, `/incomes/restore/many`, `/recurring_transactions/restore/many`, `/gift_cards/restore/many`, `/return_orders/restore/many` | `delete-*` — same body and rules as `/sales/restore/many` |
| `PUT` | `/sales/{sale}/status` | `update-sales` — moves the fulfilment status (`status`, `description`, `notify`) |
| `GET` `POST` `GET` `PUT` `DELETE` | `/purchases`… | `*-purchases` |
| `GET` `POST` `GET` `PUT` `DELETE` `PUT …/restore` | `/payments`… | `*-payments` |
| `GET` | `/payments/methods` | none (lookup) |
| `GET` `POST` `GET` `PUT` `DELETE` | `/quotations`… | `*-quotations` — index rows carry `sales_count` and `sale_id` (the sale it was converted into). Converting is a plain `POST /sales` with `quotation_id`, which stamps `converted_at` |
| `GET` `POST` `GET` `PUT` `DELETE` `PUT …/restore` | `/incomes`… | `*-incomes` |
| `GET` `POST` `GET` `PUT` `DELETE` `PUT …/restore` | `/expenses`… | `*-expenses` |
| `GET` `POST` `GET` `PUT` `DELETE` `PUT …/restore` | `/return_orders`… | `*-return-orders` — send `settlement` as `refund` (needs `return_payment_amount` and `return_payment_method`) or `credit` (no money moves). Left out, an amount means a refund and no amount means credit. A return against the default customer can't keep credit. `GET /return_orders/{id}`, `/sales/{id}` and `/purchases/{id}` include `return_settlement` (`linked`, `paid`, `refunded`, `due`, `returnable`, `credit`, `walk_in`) so a client can show what the return can do with the money. |
| `GET` `POST` `GET` `PUT` `DELETE` `PUT …/restore` | `/deliveries`… | `*-deliveries` |

### Gift cards

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` `POST` | `/gift_cards` | `read-gift-cards`, `create-gift-cards` |
| `GET` `PUT` `DELETE` | `/gift_cards/{gift_card}` | `read/update/delete-gift-cards` |
| `GET` | `/gift_cards/{number}/details` | `read-gift-cards` — lookup by card **number** |
| `GET` | `/gift_cards/{gift_card}/logs` | `read-gift-cards` |
| `POST` | `/gift_cards/{gift_card}/topup` | `update-gift-cards` |
| `PUT` | `/gift_cards/{gift_card}/restore` | `delete-gift-cards` |

### Inventory

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` `POST` `GET` `PUT` `DELETE` | `/adjustments`… | `*-adjustments` (writes need store context) |
| `GET` `POST` `GET` `PUT` `DELETE` | `/transfers`… | `*-transfers` (writes need store context) |
| `GET` `POST` `GET` `PUT` `DELETE` | `/stock_counts`… | `*-stock-counts` (writes need store context) |
| `POST` | `/stock_counts/{stock_count}/adjust` | `update-stock-counts` |
| `GET` | `/stock_counts/{stock_count}/export` | `read-stock-counts` |
| `GET` | `/stock_counts/{stock_count}/download` | `read-stock-counts` |

### POS

Everything under `/pos/*` requires `X-Store-Id`, an **open register**, and `read-pos`.

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` | `/pos` | `read-pos` — POS screen bootstrap (last sale, taxes, custom fields, categories, halls) |
| `GET` | `/pos/orders` | `read-pos` — caller's held orders |
| `POST` | `/pos/orders` | `read-pos` — create/update a held order |
| `GET` `DELETE` | `/pos/orders/{order}` | `read-pos` |
| `GET` | `/pos/products` | `read-pos` — `search`, `category_id`, `barcode`, `per_page` (1–100, default 24) |
| `GET` | `/pos/product/{product}` | `read-pos` |
| `GET` | `/pos/product-categories` | `read-pos` |
| `GET` | `/pos/qr-orders` | `read-pos` — pending/processing QR orders |
| `GET` | `/pos/qr-orders/count` | `read-pos` |
| `POST` | `/pos/qr-orders/claim` | `read-pos` — flips up to 20 pending QR orders to processing for this register and returns them for printing; 404 unless `qr_order_auto_print` is on |
| `POST` | `/pos/qr-orders/{order}/accept` | `read-pos` — 422 if already completed or not a QR order |
| `GET` | `/pos/register/{register?}` | `read-pos` — defaults to the caller's open register |
| `PUT` | `/pos/register` | `read-pos` — close |
| `POST` | `/verify-pin` | none (store context still required) |

Register lifecycle (store context, no open-register requirement):

| Method | Endpoint | Permission | Body |
| --- | --- | --- | --- |
| `POST` | `/register/open` | `read-pos` | `cash_in_hand` (required, numeric, ≥0). 422 with the existing register if one is already open. |
| `POST` | `/register/{register}/close` | `read-pos` | `cash_in_register`, `cash_submitted`, `cc_payments_submitted`, `stripe_payments_submitted`, `other_payments_submitted` (all required numeric), `note` optional. |
| `GET` | `/register/{register}/summary` | `read-pos` | Non-Super-Admins may only read their own current register (403 otherwise). |

Admin POS and offline snapshots:

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` | `/admin/pos/registers` | `read-pos` |
| `GET` | `/admin/pos/registers/{id}` | `read-pos` |
| `PUT` | `/admin/pos/registers/{register}/close` | `read-pos` |
| `GET` `POST` | `/admin/pos/settings` | `settings` — `pos_lock_mode` (`password`, `tiles_password`, `tiles_pin`, `badge`, `badge_pin`) sets how the POS lock screen signs users in, a locked session reaches no page but the lock screen; `pos_auto_lock` locks it after that many idle minutes (0 = never) |
| `GET` | `/pos/lock` | a user who may use the POS in the `X-Store-Id` store (required, else `422`; a login that may not use the POS gets `403`) — the lock screen: `mode`, `methods` (the `method` values `/pos/unlock` takes; `password` always works), `scope` (always `all`: a locked client should show no other screen), `auto_lock`, `roster` (`id`, `name`, `photo`, `password_only`; only in the tile modes), `store` and the `locked` user. A token has no session, so the client holds the lock itself |
| `POST` | `/pos/unlock` | same; throttled `30,1` plus per-user, per-token and per-address limits. `method` with `user_id`, `username`, `password`, `pin`, `badge` and `code` (two-factor, password methods only) as the web lock screen takes them, plus optional `device_name`. The same user answers `{ switched: false }`; anyone else answers `switched: true` with a new `token` and `user` (the login response's shape), and the calling token is revoked. PIN and badge never sign in a Super Admin or a two-factor account |
| `GET` | `/snapshots/products` | `read-pos` |
| `GET` | `/snapshots/customers` | `read-pos` |
| `GET` `POST` `GET` `PUT` `DELETE` | `/orders`… (admin order list) | `*-orders` (⚠ `create-orders`/`update-orders` not seeded) |

Restaurant / QR menu:

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` `GET` `DELETE` | `/halls`, `/halls/{hall}` | `read/delete-halls` |
| `POST` `PUT` | `/halls`, `/halls/{hall}` | `create/update-halls` — store context |
| `GET` `GET` `DELETE` | `/tables`, `/tables/{table}` | `read/delete-tables` — each listed table has `status` (`occupied`, `available`) and `current_order_id` |
| `POST` `PUT` | `/tables`, `/tables/{table}` | `create/update-tables` — store context |
| `DELETE` | `/halls/delete/many`, `/tables/delete/many`, `/reservations/delete/many` | `delete-*` — `selection` (ids, max 100) soft deletes live records; with `force` permanently deletes trashed ones. Only records of the user's store; a hall with tables, or a hall or table with orders, sales or reservations, counts as failed |
| `PUT` | `/halls/restore/many`, `/tables/restore/many`, `/reservations/restore/many` | `delete-*` — `selection` (ids, max 100) |
| `DELETE` | `/orders/delete/many` | `delete-orders` — `selection` (ids, max 100) permanently deletes the orders, as `DELETE /orders/{order}` does. Orders of other stores, or ones the user may not update, count as failed |
| `GET` | `/qr-codes` | `read-qr-codes` ⚠ not seeded |
| `POST` | `/qr-codes/{table}/regenerate` | `create-qr-codes` ⚠ not seeded — store context |

### Repair

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` `POST` `GET` `PUT` `DELETE` `PUT …/restore` | `/service_types`… | `*-service-types` |
| `GET` `POST` `GET` `PUT` `DELETE` `PUT …/restore` | `/technicians`… | `*-technicians` |
| `GET` `POST` `GET` `PUT` `DELETE` `PUT …/restore` | `/repair_orders`… | `*-repair-orders` (writes need store context) |
| `DELETE` | `/service_types/delete/many`, `/technicians/delete/many`, `/repair_orders/delete/many` | `delete-*` — `selection` (ids, max 100) soft deletes live records; with `force` permanently deletes trashed ones. Records with related data count as failed |
| `PUT` | `/service_types/restore/many`, `/technicians/restore/many`, `/repair_orders/restore/many` | `delete-*` — `selection` (ids, max 100) |
| `POST` | `/repair_orders/{repair_order}/generate-invoice` | `update-repair-orders` |
| `GET` | `/repair_order_attachments/{attachment}` | `read-repair-orders` (override) |
| `DELETE` | `/repair_order_attachments/{attachment}` | `delete-repair-orders` (override) |

### Accounting

Full `apiResource` CRUD plus `PUT {id}/restore` for each:

| Resource | Permission prefix | Notes |
| --- | --- | --- |
| `/accounts` | `*-accounts` | plus `GET /accounts/{account}/statement` and `/statement/pdf` → `read-accounts`; `currency_code` is empty for the app currency, needs a saved rate, and cannot change once the account has entries; balances and statements are in the account's currency; `GET` answers `currencies` |
| `/exchange_rates` | `read-accounts`, `update-accounts` to change | `currency_code`, `rate` (one unit of the app currency buys this much), `date`; `PUT` cannot change `currency_code` and makes the rate `source: manual`; the last rate of a currency an account uses answers `422` on `DELETE`; `GET` also answers `rate_settings` and `tracked`; `POST /exchange_rates/settings` takes `auto_update` and `manual_currencies`; `POST /exchange_rates/refresh` fetches now and answers `updated`, `held`, `missing`, with `429` inside five minutes of the last call and `502` if the fetch fails; `default_currency` cannot change in `/settings/payment` while rates exist, and that route answers `has_exchange_rates`. Expense, income, recurring, claim and payroll `accounts` options carry `currency_code` and `exchange_rate` |
| `/account_types` | `*-account-types` | |
| `/account_transactions` | `*-account-transactions` | no `update` route |
| `/account_transfers` | `*-account-transfers` | no `update` route; `amount` is in the source account's currency; `to_amount` is required, in the destination's, when the two differ |
| `/assets` | `*-assets` | |
| `/asset_categories` | `*-asset-categories` | |
| `/asset_allocations` | `*-asset-allocations` | |
| `/asset_maintenances` | `*-asset-maintenances` | |

Each resource except `/exchange_rates` also takes `DELETE {resource}/delete/many` and `PUT {resource}/restore/many`, needing `delete-*`. `selection` (ids, max 100) soft deletes live records; with `force` it permanently deletes trashed ones. Records with related data count as failed. An account can't be trashed while it is a default for a store, payment method or setting. `DELETE /exchange_rates/delete/many` needs `update-accounts` and permanently deletes the selected rates, keeping a currency's last rate if an account uses it.

### HR

Each of `/employees`, `/attendances`, `/leaves`, `/leave_types`, `/claims`, `/payrolls`, `/payroll_deductions`, `/work_schedules`, `/shift_groups`, `/early_leave_requests` exposes the same shape:

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` `POST` | `/{resource}` | `read-*`, `create-*` |
| `GET` `PUT` `DELETE` | `/{resource}/{id}` | `read/update/delete-*` |
| `PUT` | `/{resource}/{id}/restore` | `delete-*` |
| `DELETE` | `/{resource}/delete/many` | `delete-*` — `selection` (ids, max 100) soft deletes live records; with `force` permanently deletes trashed ones. Responds `{ success, count, failed, message }` |
| `PUT` | `/{resource}/restore/many` | `delete-*` — `selection` (ids, max 100) restores trashed records |
| `DELETE` | `/{resource}/{id}/permanently` | `delete-*` |

Extras:

| Method | Endpoint | Permission |
| --- | --- | --- |
| `POST` | `/leaves/{leave}/approve` | `update-leaves` |
| `POST` | `/claims/{claim}/approve` | `update-claims` |
| `POST` | `/attendances/bulk` | `create-attendances` |
| `POST` | `/payrolls/{payroll}/mark-paid` | `update-payrolls` |
| `GET` | `/payrolls/attendance-summary` | `read-payrolls` |
| `GET` | `/payrolls/payslip-draft` | `read-payrolls` — worked/OT hours rounded to the `payroll_hours_rounding` step |
| `GET` `POST` | `/leaves/port/template`, `/leaves/port/import` | `read-leaves`, `create-leaves` |
| `GET` `POST` | `/attendances/port/template`, `/attendances/port/import` | `read-attendances`, `create-attendances` |

⚠ `/leave_types` derives `*-leave-types`, which is not a seeded permission.

A permanent delete, single or bulk, is refused (and counts as failed) while other data would be cascaded or orphaned: an employee with leaves, attendance, payslips, claims or early leave requests; a leave type with leaves; a shift group with employees; a work schedule with shift groups or attendance; an early leave request linked to attendance; a payroll deduction used on a payslip. Only a `draft` payroll can be deleted, trashed or permanently, on any route; a `processed` or `paid` one is refused (a trashed one can still be restored). Trashing and restoring an approved claim reverses and re-posts its account entry.

`/payroll_deductions` has the same CRUD shape but every action authorizes on `settings` (company-wide payroll setup, as on the web). Payroll `store`/`update` drop any client item carrying a `payroll_deduction_id` and recompute the active deductions server-side (`PayrollDeductionCalculator`), along with `total_deductions`, `employer_contributions` and `net_salary`. Employees accept `employee_number`, `id_number` and `payroll_deductions: [{ payroll_deduction_id, excluded, employee_value, employer_value }]`; only exclusions and overrides are kept, and omitting the key leaves them untouched. `GET /payrolls/{id}` includes `store` and the default `payslip_template`.

### Reports

All read-only. Ability = `{segment}-report`.

Cost is only sent to users with `show-cost`; for anyone else the key is absent, not zero. That covers `totals.cost` and each row's `total_cost` on `/reports/sales`, `cost` on every daily/monthly entry, `cost`/`total_cost` on `/reports/products`, `sale_items_sum_total_cost` on `/reports/categories` and `/reports/brands` (whose profit is `sale_items_sum_subtotal` minus it), and the cost/profit columns of `/reports/customer-products`.

| Endpoint | Permission |
| --- | --- |
| `GET /reports/sales`, `/reports/sales/{id}` | `sales-report` |
| `GET /reports/daily-sales/{month?}/{year?}` | `sales-report` |
| `GET /reports/monthly-sales/{year?}` | `sales-report` |
| `GET /reports/purchases`, `/reports/purchases/{id}` | `purchases-report` |
| `GET /reports/payments`, `/reports/payments/{id}` | `payments-report` |
| `GET /reports/incomes`, `/reports/incomes/{id}` | `incomes-report` |
| `GET /reports/expenses`, `/reports/expenses/{id}` | `expenses-report` |
| `GET /reports/return-orders`, `/reports/return-orders/{id}` | `return-orders-report` |
| `GET /reports/adjustments`, `/reports/adjustments/{id}` | `adjustments-report` |
| `GET /reports/transfers`, `/reports/transfers/{id}` | `transfers-report` |
| `GET /reports/products` | `products-report` |
| `GET /reports/categories` | `categories-report` |
| `GET /reports/brands` | `brands-report` |
| `GET /reports/customers` | `customers-report` |
| `GET /reports/customer-products` | `customer-products-report` |
| `GET /reports/suppliers` | `suppliers-report` |
| `GET /reports/staff` | `staff-report` |
| `GET /reports/activities` | `activities-report` |
| `GET /reports/profit-loss` | `profit-loss-report` |
| `GET /reports/inventory-accounting` | `inventory-accounting-report` |

### Settings

Every route under `/settings` authorizes on the single `settings` ability.

| Method | Endpoint |
| --- | --- |
| `GET` `POST` | `/settings` |
| `PUT` | `/settings/support` |
| `GET` | `/settings/notifications` — `current` (mail) and `channels` (Telegram, Twilio SMS, WhatsApp) |
| `POST` | `/settings/notifications/mail`, `/settings/notifications/mail/test` |
| `POST` | `/settings/notifications/telegram`, `/settings/notifications/sms`, `/settings/notifications/whatsapp` |
| `GET` `POST` | `/settings/mail`, `POST /settings/mail/test` — older aliases of the notification mail routes |
| `GET` `POST` | `/settings/fiscal` — fiscal service driver and its settings (no longer part of `/settings`) |
| `POST` | `/settings/fiscal/test` — connection test of the saved driver (throttled 10/min) |
| `GET` `POST` | `/settings/clock` — clock in/out, `payroll_hours_rounding`, `payslip_template` |
| `GET` `POST` | `/settings/booking` |
| `GET` `POST` | `/settings/payment` |
| `GET` `POST` | `/settings/barcode` |
| `DELETE` | `/settings/stores/{store}/logo` |

Standalone setting resources (own permissions):

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET\|POST\|PUT\|DELETE` | `/stores`, `/stores/{store}` | `*-stores` |
| `GET\|POST\|PUT\|DELETE` | `/taxes`, `/taxes/{tax}` | `*-taxes` |
| `GET\|POST\|PUT\|DELETE` | `/custom_fields`, `/custom_fields/{custom_field}` | `*-custom-fields` |

Each of the three also takes `trashed` (`not`, `with`, `only`; default `with`), `search` and `sort` on the list, plus `PUT /{resource}/{id}/restore`, `PUT /{resource}/restore/many`, `DELETE /{resource}/delete/many` and `DELETE /{resource}/{id}/permanently` (`delete-*`), shaped like the HR bulk actions. A permanent delete, single or bulk, is refused (and counts as failed) while other data would be cascaded or orphaned: a store with sales, purchases, stock history, staff, floor plan or other documents; a tax used on products, order lines, quotations, returns, repairs or bookings, or set as a shipping tax.

### Third-party integrations

The WooCommerce, QuickBooks, Shipping and Plaid modules are optional
(`bootstrap/providers.php` loads each only when its folder exists), so each
group below is registered only while its module's provider is loaded.
`GET /auth/state` reports which are under `integrations`
(`{ woocommerce, quickbooks, shipping, plaid }`, `null` when signed out).

Each controller is the API face of its module's web `SettingsController` /
`QueueController`: same models, actions and form requests. An Inertia page
becomes a JSON read and a flash-and-redirect becomes
`{ success, message }`; a failure the web page flashes as an error (a failed
connection test, say) is a `422` with `{ success: false, message }`. Secrets
(consumer keys, client secrets, carrier credentials) are never returned, only
`has_*` / `saved_credentials` flags, and a blank secret on save keeps the
stored one.

All `integrations/*` routes authorize on `settings`, except the Plaid bank, reconciliation, income and balance routes, which name their own permission below.

| Method | Endpoint | Notes |
| --- | --- | --- |
| `GET` `POST` | `/integrations/woocommerce` | connection, webhook URL, store and user options |
| `POST` | `/integrations/woocommerce/test` | |
| `GET` | `/integrations/woocommerce/products` | link stats and the last unmatched items |
| `POST` | `/integrations/woocommerce/link`, `/push` | `push` queues a full stock push |
| `GET` | `/integrations/woocommerce/orders` | latest 50 received orders |
| `POST` | `/integrations/woocommerce/orders/{order}/retry` | |
| `GET` | `/integrations/woocommerce/logs` | paginated; `action`, `status`, `direction`, `from`, `to`, `search` |
| `GET` | `/integrations/quickbooks` | connection state, redirect URI, `is_super_admin` |
| `POST` | `/integrations/quickbooks/credentials` | Super Admin only |
| `POST` | `/integrations/quickbooks/connect` | Super Admin only; answers `{ url }` to open in a browser |
| `POST` | `/integrations/quickbooks/disconnect`, `/test` | `disconnect` is Super Admin only |
| `GET` `POST` | `/integrations/quickbooks/settings` | |
| `GET` `POST` | `/integrations/quickbooks/mappings` | |
| `GET` | `/integrations/quickbooks/lists?for=settings\|mappings` | QuickBooks' accounts, tax codes, classes, departments; `{ error }` when unreachable |
| `GET` | `/integrations/quickbooks/queue` | paginated (25); `status`, `type` |
| `POST` | `/integrations/quickbooks/queue/process`, `/retry-failed`, `/backfill` | |
| `POST` | `/integrations/quickbooks/queue/{sync}/retry`, `/skip` | |
| `GET` | `/integrations/quickbooks/logs` | paginated; `action`, `status`, `from`, `to`, `search` |
| `GET` | `/integrations/shipping` | accounts, drivers and their credential fields, units, default parcel |
| `POST` | `/integrations/shipping/settings` | units and default parcel |
| `POST` `PUT` `DELETE` | `/integrations/shipping/accounts`, `/accounts/{shippingAccount}` | |
| `POST` | `/integrations/shipping/accounts/{shippingAccount}/test` | |
| `GET` | `/integrations/plaid` | key flags, webhook URL, linked banks and their accounts, `statement_accounts`, app accounts, account types |
| `POST` | `/integrations/plaid/credentials` | Super Admin only; keys, environment, bank countries (`country_codes`, from the `countries` list on `GET /integrations/plaid`; left alone when absent) and the OAuth targets (`use_oauth_page`, `ios_redirect_uri`, `android_package_name`); refused while banks are linked if the Client ID or environment changes |
| `POST` | `/integrations/plaid/link-token` | Super Admin only; `{ link_token, expiration }`; `item` for update mode, `platform` (`web`, `ios`, `android`) for where a bank's OAuth sign-in returns |
| `POST` | `/integrations/plaid/link` | Super Admin only; `public_token` and Link's `institution`; answers the linked `item` |
| `POST` | `/integrations/plaid/items/{plaidItem}/refresh` | Super Admin only; after update mode |
| `DELETE` | `/integrations/plaid/items/{plaidItem}` | Super Admin only; removes the item at Plaid too |
| `POST` | `/integrations/plaid/accounts` | `accounts[]` of `{ id, account_id, sync_from }` |
| `POST` | `/integrations/plaid/accounts/{plaidAccount}/create-account` | needs `create-accounts` too; answers the new `account` |
| `POST` | `/integrations/plaid/statement-accounts` | a bank account fed by uploaded CSV statements instead of Plaid; `name`, `mask`, `account_id` (an app account not linked to another bank); works without Plaid keys |
| `PUT` | `/integrations/plaid/statement-accounts/{plaidAccount}` | same fields; the app account is locked once lines are matched |
| `DELETE` | `/integrations/plaid/statement-accounts/{plaidAccount}` | deletes its lines, matches and draft reconciliations; refused while a period is reconciled |
| `GET` | `/integrations/plaid/logs` | paginated; `action`, `status`, `from`, `to`, `search` |
| `POST` | `/integrations/plaid/options` | matching, lock, balance schedule, payroll, Pay by Bank and income options |
| `GET` | `/integrations/plaid/bank/{plaidAccount?}` | `plaid-bank-lines`; lines filtered by `status`, `from`, `to`, `search`, `min`, `max` |
| `POST` | `/integrations/plaid/bank/{plaidAccount}/sync` | `plaid-bank-lines`; queues a sync; refused for statement accounts |
| `POST` | `/integrations/plaid/bank/{plaidAccount}/statements/preview` | `plaid-bank-lines`; multipart `file` (CSV, 5 MB) and optional `mapping`; answers the `mapping` (the account's last one, or a guess), `columns`, raw `rows`, the first parsed `lines` with a `state` (`new`, `duplicate`, `locked`, `skipped`), `totals` and row `errors` |
| `POST` | `/integrations/plaid/bank/{plaidAccount}/statements` | `plaid-bank-lines`; multipart `file` and `mapping` (`delimiter`, `header_row`, `date`, `date_format`, `description`, `payee`, `reference`, `amount_type` single or split, `amount` + `invert` or `debit` + `credit`, `balance`, `decimal`; columns are zero-based); adds the new lines, then runs rules and auto-match |
| `DELETE` | `/integrations/plaid/statements/{statementImport}` | `plaid-bank-lines`; removes an uploaded file's lines, refused while any is matched or reconciled |
| `GET` | `/integrations/plaid/lines/{line}/candidates` | `plaid-bank-lines`; ranked records, `search`, and with `groups=1` sets that add up |
| `POST` | `/integrations/plaid/lines/match` | `plaid-bank-lines`; `lines[]`, `records[]` of `{ type, id }`, `book_fee` |
| `POST` | `/integrations/plaid/lines/{line}/book` | `plaid-bank-lines` and the create permission of the record; `action` expense, income, transfer or ignore |
| `POST` | `/integrations/plaid/lines/{line}/unmatch`, `/restore`, `/reviewed` | `plaid-bank-lines` |
| `GET` `POST` `PUT` `DELETE` | `/integrations/plaid/rules`, `/rules/{plaidRule}` | `POST /rules/{plaidRule}/apply` runs a rule over imported lines |
| `GET` | `/integrations/plaid/balances` | `read-accounts`; latest check per linked account |
| `POST` | `/integrations/plaid/items/{plaidItem}/balances` | live balance check, once every 10 minutes per bank |
| `GET` | `/integrations/plaid/balance-check` | `read-accounts`; `amount` with `account_id` or `method` and `store_id`; `supplier=1` applies the warning threshold |
| `GET` | `/integrations/plaid/reconcile/{plaidAccount}` | `plaid-reconcile`; periods |
| `POST` | `/integrations/plaid/reconcile/{plaidAccount}/start` | `plaid-reconcile`; the open draft, or a new one after the last completed period |
| `GET` `PUT` `DELETE` | `/integrations/plaid/reconciliations/{reconciliation}` | `plaid-reconcile`; summary, cleared and unmatched lines, uncleared records |
| `POST` | `/integrations/plaid/reconciliations/{reconciliation}/complete`, `/reopen` | `plaid-reconcile`; completing needs a zero difference and locks its matches |
| `GET` | `/integrations/plaid/reconciliations/{reconciliation}/pdf` | `plaid-reconcile` |
| `GET` | `/integrations/plaid/bank-payments` | Pay by Bank transfers; `status` |
| `POST` | `/integrations/plaid/bank-payments/sync`, `/bank-payments/{plaidPayment}/refund` | `refund` takes `amount`, settled transfers only |
| `GET` `POST` | `/integrations/plaid/income` | `plaid-income-reports`; `POST` emails the customer a hosted Link |
| `GET` | `/integrations/plaid/income/{verification}` | `plaid-income-reports`; every read is logged |
| `POST` | `/integrations/plaid/income/{verification}/apply` | `plaid-income-reports`; sets the customer's `due_limit` |

`connect` differs from the web in one way: the Intuit URL it answers carries a
flag in its encrypted state, and a callback with that flag ends on a plain
"return to the app" page rather than redirecting to the web settings page,
which the browser the app opened is usually not signed in to.

Plaid linking runs Plaid Link in the client with Plaid's own SDK: ask
`link-token` for a token, open Link with it, then post the public token to
`link`. A reconnect asks `link-token` with `item`, opens Link in update mode,
then calls `items/{plaidItem}/refresh`; the access token never leaves the
server. Send `platform` so banks that sign in on their own site return to
the app: `ios` adds the saved iOS redirect URI (a universal link), `android`
the saved package name. Each is sent only once set, since Plaid accepts only
values listed in its Dashboard.

The shipments panel of a sale and the shipments list (Shipping module). All
but the list are behind `api.store`; carrier errors come back as a `422` keyed
`carrier`, as on the web.

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` | `/shipments` | `read-sales` — every shipment on the visible sales (no store needed); `search`, `status` (or `on_the_way`), `account_id`, `start`, `end`, `sort` |
| `GET` | `/sales/{sale}/shipments` | `read-sales` |
| `POST` | `/sales/{sale}/shipments` | `update-sales` — record a tracking number |
| `POST` | `/sales/{sale}/shipments/rates`, `/label` | `update-sales` — quote, then buy from that quote; `parcels[]` (up to 20, one label each) or a single top-level `weight`/`length`/`width`/`height` |
| `PUT` | `/sales/{sale}/shipments/address` | `update-sales` — ship to another of the customer's saved addresses (`address_id`) |
| `POST` | `/sales/{sale}/shipments/address` | `update-sales` + `create-addresses` — add an address for the sale's customer and ship to it |
| `POST` | `/shipments/{shipment}/refresh`, `/void` | `update-sales` |
| `GET` | `/shipments/{shipment}/label` | `read-sales` — the stored label file |

### Attachments

| Method | Endpoint | Permission |
| --- | --- | --- |
| `GET` | `/attachments/{attachment?}` | `read-attachments` ⚠ not seeded — `?view=yes` streams inline, otherwise downloads |
| `DELETE` | `/attachments/{attachment}` | `delete-attachments` ⚠ not seeded — also checked explicitly in the controller |

### Emails

No permission check by the trait (`emails` is a public segment), but authentication is required.

`POST /emails/email/sale/{sale}` · `/emails/email/payment/{payment}` · `/emails/email/purchase/{purchase}` · `/emails/email/quotation/{quotation}` · `/emails/email/return_order/{return_order}` · `/emails/email/transfer/{transfer}`

---

## POS and offline workflows

### Snapshot mirroring

`GET /snapshots/products` and `GET /snapshots/customers` back the client-side offline cache.

- Refuses to serve when the table exceeds 1000 rows:
  `{"success": false, "message": "You can not store 1000+ records locally for offline use."}` (HTTP 200).
- Full sync: no query string → `{ "total": n, "ids": null, "pagination": {…} }`, page size 50.
- Incremental sync: `?since=<ISO-8601>` → only rows with `updated_at > since`, and `ids` is populated with the complete current id list so the client can prune deletions locally.

### Offline sale replay

`POST /sales/sync` replays a sale captured while the device was offline. It mirrors the web `Sma\Pos\SaleSyncController`:

- Requires `create-sales` (checked explicitly, not via the trait) and `X-Store-Id`.
- **Idempotent on `reference`.** A duplicate flush from the client outbox returns the existing sale rather than creating a second one:
  ```json
  { "synced": true, "duplicate": true, "id": 42, "reference": "SALE/2026/0042" }
  ```
- New sales validate against `SaleRequest::rules()` directly, run through `OrderCalculator::calculate($validated, 'price')`, then `SaveSale`. Overselling is tolerated and gift-card side effects are skipped — the offline sale already physically happened (cash-only, default customer).

### Held orders

`POST /pos/orders` upserts by `number` (with `%`, `"` and `'` stripped) and enforces `reference` uniqueness. The full request body is stored in the order's `data` column. When the restaurant setting is on, `hall_id`/`table_id` must exist.

### Sale payload preparation

`Modules\Api\Tec\Services\SaleService` prepares a POS sale payload before `SaveSale`: it resolves per-store price and tax overrides, expands variations, sums variation quantities into the line quantity, and collects stock shortfalls into a single `ValidationException` on `items` (unless `dont_track_stock` is set). It wraps the save in a DB transaction.

## Import and export

Export/import endpoints exist for products, units, brands, categories, customers and suppliers, plus HR leaves and attendances.

- `GET /{resource}/export` streams an `.xlsx` download. Pass `?template` to get an empty import template instead (`template_products.xlsx`).
- `POST /{resource}/import` expects multipart `excel` (`xls`/`xlsx`, required). The file is stored under `imports/` and **queued**, so the response is an acknowledgement, not a result:
  ```json
  { "success": true, "message": "Products are being imported in the background." }
  ```
- HR uses `GET /{resource}/port/template` and `POST /{resource}/port/import`.

## Extending the module

To add a resource:

1. **Controller** — create under `modules/Api/Http/Controllers/V1/{Domain}/` and extend `Modules\Api\Http\Controllers\Controller` so `ApiAuthorizable` applies. Reuse the app's `App\Http\Requests\Sma\*` form request and `App\Tec\Actions\*` action rather than reimplementing validation or persistence.
2. **Route** — register in `modules/Api/routes/api.php`. Put it inside the `auth:sanctum` group; add it to the `api.store` group if it mutates store-scoped data, and to the `api.register` group if it requires an open register.
3. **Permission** — confirm the derived ability (`{action}-{kebab-plural-resource}`) exists in the seeded permission set. If the resource name or action does not map cleanly, either add an entry to `$replace`/`$methodActions` in `ApiAuthorizable`, or override `permissionAbility()` on the controller. Remember the trait is fail-closed.
4. **Resource** — add an `Http/Resources/V1/*Resource.php` when the payload should be shaped; otherwise follow the existing `{ "pagination": … }` convention for lists.
5. **Test** — add a feature test under `modules/Api/tests/Feature/V1/` covering the happy path plus the 403 for a user without the ability.
6. Run `vendor/bin/pint --dirty --format agent` before finishing.

## Known quirks and gaps

Things that will surprise a client author or a maintainer. Listed as observed, not as recommendations.

1. **Three response shapes.** Resource collections (`data`/`meta`), the `pagination` envelope, and bare models. There is no single documented contract; check each endpoint.
2. **Abilities that are never granted.** `ApiAuthorizable` derives `read-attachments`, `delete-attachments`, `*-addresses`, `*-leave-types`, `*-qr-codes`, `create-orders` and `update-orders`, none of which exist in the seeded permission set. Because the trait is fail-closed and Super Admin bypasses the gate, those routes are effectively **Super Admin only** for every other role.
3. **API and web abilities diverge.** The web side has `export-products`, `import-products`, `statement-customers` and `registers-report`; the API derives `read-products`, `create-products`, `read-customers` and `read-pos` for the same operations.
4. **`DELETE /quotations/{qutation}`** — the route parameter is misspelled (`qutation`), so `QuotationController::destroy()` receives no bound model. The path itself still matches normally.
5. **`PUT /repair_orders/{repair_order}`** is registered twice (once by `apiResource`, once in the `api.store` group). The `api.store` registration wins, so updates require `X-Store-Id`.
6. **`GET /attachments/{attachment?}`** declares an optional parameter with a `uuid` binding key but the controller signature requires an `Attachment`.
7. **`/state` `selected_store`** is resolved with `firstWhere('id', $storeId)` against a header string; a loose comparison is what makes it match.
8. **`GET /register/current`** and `POST` register creation in `Pos\RegisterController` are commented out — use `/register/open` and `/pos/register/{register?}`.
9. **Session usage on a stateless API.** Store and register context are stashed in the session because the `OfStore` global scope reads from there. With `SESSION_DRIVER` set to a per-request driver this works, but it means context does not persist between requests — every store-scoped call must resend `X-Store-Id`.
10. **`Pos\ProductController` and `DashboardController`** bypass `ApiAuthorizable` entirely (they extend the framework controller). Their protection comes from group middleware and inline checks respectively.
