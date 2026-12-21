---
title: SaaS Developer Reference
outline: deep
---

# SaaS Developer Reference

The Saas module (`modules/Saas`) turns the app into a multi-tenant platform. It resolves the tenant from the subdomain, isolates each tenant's data, handles subscriptions, and serves the central site and admin area. `SaasServiceProvider` registers it automatically.

For server setup, see [Installation](/saas-cloud-version/installation).

## Architecture

### Directory Structure

```
modules/Saas/
├── Console/Commands/                # tenant:run, tenant:migrate, tenant:provision, ...
├── Database/
│   ├── Factories/
│   ├── Seeders/
│   └── migrations/                  # Central (platform) migrations
│       ├── dump/                    # Base central schema
│       └── tenant-schema/           # Tenant column checkpoints, run in every tenant database
├── Http/
│   ├── Components/                  # Blade components
│   ├── Controllers/                 # Web, webhook and Api/ controllers
│   ├── Livewire/                    # Admin, Auth, Customer, Components, SaasMode
│   ├── Middleware/                  # Tenant resolution and central-site middleware
│   └── Requests/
├── Models/                          # Platform models (SaasTenant, SaasPlan, ...)
├── Tec/
│   ├── Cache/                       # TenantFileStore, TenantRedisStore
│   ├── Filesystem/                  # TenantDisks (per-tenant disk roots)
│   ├── Helpers/                     # Stripe/Paddle billable adapters
│   ├── Jobs/                        # SetupTenant, ProvisionTenantDatabase, RemoveTenant
│   ├── Listeners/
│   ├── Notifications/
│   ├── Queue/                       # TenantAwareQueue
│   ├── Services/                    # TenantManager, TenantSchema, TenantPresenceVerifier, ...
│   ├── Traits/                      # BelongsToTenant, BillableAdapter, SubscriptionAdapter
│   └── functions.php                # Helper functions
├── config/tenant.php                # Tenancy configuration
├── lang/
├── resources/                       # Central site views, components and assets
├── routes/
│   ├── api.php                      # Central onboarding API (/api/central)
│   ├── paddle.php                   # Paddle webhook route
│   ├── stripe.php                   # Stripe webhook route
│   └── web.php                      # Central site, billing and admin routes
└── SaasServiceProvider.php
```

## Configuration

All tenancy settings live in `modules/Saas/config/tenant.php` (merged as `config('tenant')`).

```env
CENTRAL_DOMAINS=yourdomain.com
DEFAULT_API_RATE_LIMIT=60
```

| Key                      | Purpose                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| `central_domains`        | Hosts served as the central site, never as a tenant subdomain                                |
| `column`                 | Tenant foreign key on tenant tables (`saas_tenant_id`)                                       |
| `central_connection`     | Connection that always holds the platform tables, even after a tenant database switch        |
| `tenant_connection`      | Connection name registered for a separate-database tenant                                    |
| `disks`                  | Filesystem disks given a per-tenant root (`asset`, `local`, `uploads`, `public`)                        |
| `migration_paths`        | Migration paths run inside each separate tenant database                                    |
| `default_api_rate_limit` | Per-minute API limit when the tenant's plan does not set one                                 |
| `allow_private_outbound_hosts` | Lets URLs set by a tenant reach private addresses. For local development only (`TENANT_ALLOW_PRIVATE_OUTBOUND_HOSTS`) |
| `tenant_tables`          | Every table that carries the tenant column; must match the schema (a guard test checks this) |

## Tenant Isolation

**No tenant can read or change another tenant's data.** Isolation is applied in layers, and each layer has a guard test in `tests/Isolation/` that fails when new code bypasses it.

### Database modes

- **Shared** (default): all tenants live in one database; every tenant row carries `saas_tenant_id`.
- **Separate**: when the plan allows it (`allow_separate_database`), the tenant gets its own database. `ProvisionTenantDatabase` creates and migrates it before `SetupTenant` seeds it, and `SwitchTenantConnection` points each request at it. Until `database_status` is `ready`, web and API requests to that tenant return 503 rather than falling back to the shared database. Rows are still stamped with the tenant id, so every rule below applies in both modes.

### Rules for application code

| What you write                                         | How it is scoped                                                                                                                           |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| An Eloquent model                                      | Use `BelongsToTenant` (`App\Models\Model` already does). It stamps `saas_tenant_id` on create and adds the `tenant` global scope.           |
| Dropping other global scopes                           | Use `withoutGlobalScopesExcept(['tenant'])`. `withoutGlobalScopes()` also drops the tenant scope and is banned outside a short allowlist. |
| `DB::table()`, `->join()`, `->from()` on a tenant table | Call `->whereCurrentTenant('<table or alias>')`. The query builder never sees model scopes.                                               |
| `exists:` / `unique:` validation rules                 | Scoped automatically by `TenantPresenceVerifier` for every table in `tenant_tables` except `users`.                                       |
| A rule that checks a user id                           | Use `existing_user_rule()`. Users belong to tenants through the `saas_tenant_user` pivot, so `exists:users` checks every tenant.          |
| A unique rule on users or a tenant table               | `unique_user_rule()` / `tenant_unique()`                                                                                                    |
| Bulk `insert()` / `upsert()`                           | No model events fire, so set `saas_tenant_id` yourself or loop `updateOrCreate`.                                                          |
| Cache keys                                             | Wrap in `tenant_cache_key()` (or `shop_cache_key()`). The file and Redis stores also prefix per tenant.                                    |
| Files                                                  | Use the tenant-aware disks in `config('tenant.disks')`. Never write tenant data to `public/`.                                             |
| Queued jobs and notifications                          | `TenantAwareQueue` carries the tenant into the worker. A worker without a tenant reads nothing.                                           |
| Console and maintenance commands                       | Run them per tenant with `php artisan tenant:run "<command>"`. Without a tenant, console queries are unfiltered.                          |
| Counters and sequences (e.g. fiscal invoice numbers)   | Keep them per tenant. Never derive them from a shared table such as `max(sales.id)`.                                                      |
| Payment and fiscal credentials                         | Come from the tenant's own settings. `ApplyTenantSettings` clears platform `.env` credentials before applying them.                       |

With no tenant resolved, the tenant scope limits queries to rows with no tenant (e.g. the Landlord user) on web requests, so the central admin never sees tenant data.

### Adding a table or model

1. Add the table to `tenant_tables` in `config/tenant.php`.
2. Add a dated checkpoint migration in `Database/migrations/tenant-schema/` that adds the tenant column and backfills existing rows from their parent.
3. Scope any unique index to `(saas_tenant_id, column)` unless the value is a global public token.
4. Use `BelongsToTenant` on the model, or add it to `CENTRAL_MODELS` in `tests/Isolation/ModelTenantScopeCoverageTest.php` with a reason if it is genuinely platform data.
5. Add isolation tests for the new model and its routes.

## Models

### SaasTenant

A tenant (workspace). Not tenant-scoped: it is the tenant registry itself.

- **Relationships:** `plan()`, `subscription()`, `user()` (owner), `users()` (members via `saas_tenant_user`)
- **Attributes:** `unique_id`, `subdomain`, `yearly`, `active`, `database_mode` (`shared`/`separate`), `database_status`, `metadata`
- **Scopes:** `active()`

### SaasPlan

Subscription plans.

- **Attributes:** `name`, `display_name`, `slug` (auto-generated), `monthly_price`, `yearly_price`, Stripe/Paddle/App Store product ids, plan limits (`users`, `stores`, `customers`, `sales`), module and channel flags, `modules`, `trial_days`, `api_rate_limit`, `max_upload_size`, `allow_separate_database`, `active`
- Cannot be deleted while tenants use it.
- **Scopes:** `active()`

### SaasSubscription / SaasPaddleSubscription

Extend the Cashier subscription models and track status, trials, plan changes and App Store original transaction ids (unique).

### Other Models

- `SaasPage`: dynamic pages with slug routing and shortcodes
- `SaasBlogPost`, `SaasBlogCategory`: the central blog
- `SaasShortLink`: short links
- `SaasNewsletterSubscriber`: newsletter subscriptions with signed confirmation
- `SaasSetting`: key-value platform settings
- `SaasPaddleCustomer`, `SaasTransaction`, `SaasSubscriptionItem`: Cashier billing models

All models in this module are platform data and are listed as central in the model coverage test. Tenant data lives in the application models, which are tenant-scoped.

## Controllers

- `SubscriptionController` / `PaddleController`: `store()`, `cancel()`, `resume()`, `update()`, `upgrade()`, `startPlan()`, `eraseData()`
- `SubdomainController`: subdomain availability check
- `ContactController`: contact form (throttled to 4 per minute)
- `NewsletterController`: signed confirm/unsubscribe
- `SettingController`: central admin settings
- `StripeWebhookController`, `PaddleWebhookController`: gateway webhooks
- `AppStoreWebhookController`: App Store Server Notifications V2 (authenticated by Apple's signed JWS payload)
- `Api\AuthController`, `Api\PlanController`, `Api\SubdomainController`, `Api\SubscriptionController`, `Api\AccountController`: central onboarding API

## Middleware

- **ResolveTenant**: resolves the tenant from the request subdomain, binds it to `TenantManager` and gives the tenant its own session cookie name.
- **SwitchTenantConnection**: switches the default connection to a separate-database tenant's database, or marks the request `tenant.database.pending` while that database is not ready (EnsureTenant and EnsureApiTenant then answer 503).
- **EnsureTenant**: returns 503 while a separate-database tenant's database is not connected; binds each session to the tenant it was first used on and logs out a session presented on another tenant; returns 403 when the signed-in user is not a member of the resolved tenant; sends a user with no tenant to their own workspace (or the central home).
- **EnsureCentralDomain**: restricts a route to the central domain.
- **SaasMode**: private and maintenance modes for the central site.
- **PageShortCode**: renders shortcodes in dynamic pages.

`ApplyTenantSettings` (in `app/Http/Middleware`) applies the tenant's settings (mail, payment, fiscal) after the tenant is resolved.

## Routes

### Central site (`routes/web.php`)

Registered only when the request host is a central domain: home, sign in/up, pages, billing, subscriptions, and the Landlord admin area under `/central/admin`.

### Central onboarding API (`routes/api.php`)

Prefix `/api/central`. These routes answer on central domains only; on a tenant subdomain they return 403.

```
POST /api/central/auth/register | login | forgot-password     (throttle:api-auth)
GET  /api/central/plans
POST /api/central/app-store/notifications                      (Apple signed payload)
DELETE /api/central/account                                    (delete the signed-in account)
     /api/central/auth/*, subdomain/check, subscriptions/*       (auth:sanctum + central ability)
```

### Webhooks

```
POST /saas/gateway/webhook → StripeWebhookController or PaddleWebhookController
```

## Services

### TenantManager

Holds the current tenant for the request, job or command.

```php
use Modules\Saas\Tec\Services\TenantManager;

$manager = app(TenantManager::class);

$manager->set($tenant);   // bind a tenant (also re-roots the tenant disks)
$manager->current();      // ?SaasTenant
$manager->id();           // ?int
$manager->check();        // bool
$manager->forget();       // unbind
```

### Other Services

- `TenantSchema`: memoised answer to "does this table carry the tenant column?"
- `TenantPresenceVerifier`: scopes `exists`/`unique` validation to the current tenant
- `TenantDatabaseConnector`: registers and switches separate tenant database connections
- `TenantProvisioningService`: chains database provisioning and tenant setup
- `CentralMessaging`, `CentralStorage`: platform-wide notification channels and storage buckets
- `AccountDeletion`, `WorkspaceErasure`: account and workspace deletion
- `StripeService`, `PaddleService`, `AppStoreService`, `EmailVerificationService`

## Artisan Commands

| Command                                     | Purpose                                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `tenant:run "<command>" [--tenant=]`        | Run any Artisan command once per tenant, in that tenant's context and settings              |
| `tenant:migrate [--tenant=] [--pretend] [--force]` | Run the tenant migrations against every separate-database tenant                           |
| `tenant:provision {tenant}`                 | Retry provisioning a separate-database tenant whose database failed or is stuck             |
| `tenant:migrate-files [--dry-run]`          | Move existing files into per-tenant roots on every tenant-aware disk                       |
| `saas:purge-personal-data`                  | Anonymize personal data for accounts self-deleted 14+ days ago (GDPR). Scheduled daily                       |
| `saas:close-ended-workspaces`               | Close workspaces whose API trial has ended, or whose Stripe subscription ended but the webhook was missed. Scheduled hourly |
| `saas:purge-deleted-workspaces`             | Erase workspaces deleted 14+ days ago, with all their data. Scheduled daily                 |
| `saas:copy-uploads [--dry-run]`             | Copy uploads on this server to the storage buckets                                          |
| `saas:db-seed`                              | Reset the SaaS settings to their defaults                                                                      |
| `saas:check-languages`                      | Find, translate and save missing translation keys                                           |

`route:cache` is refused, because central and tenant hosts register different routes for the same address. `optimize` skips that step.

Scheduled application commands are run through `tenant:run` so each tenant is processed in its own context.

## Payment Gateways

The gateway is a setting (**Site Settings → Payment Settings**), not a code change. `BillableAdapter` uses both Cashier for Stripe and Cashier for Paddle, and calls the one that is selected. Stripe is the default. See [Payment gateway](/saas-cloud-version/installation#payment-gateway) for the setup.

- **Stripe**: `SubscriptionController` creates the subscription and the workspace. Free trial days are set on the subscription. When Stripe sends `customer.subscription.deleted`, `StripeWebhookHandled` closes the workspace.
- **API trials**: `startPlan()` moves a trial workspace to a paid subscription through `TrialConversion`. Stripe converts it in the request, Paddle when `subscription.created` arrives with `trial_subscription_id`.
- **Paddle**: the workspace is created by `SubscriptionWebhookHandled` when Paddle sends `subscription.created`. Paddle keeps trials on the price, so a plan with free trial days also gets trial prices (`monthly_paddle_trial_id`, `yearly_paddle_trial_id`). `paddle_environment` records whether a plan's ids are from sandbox or live.
- **Apple App Store**: renewals, plan changes, expiry, refunds and revocations arrive as App Store Server Notifications V2 and update the matching `SaasSubscription`.

## Notifications

Located in `Tec/Notifications/`:

- `SubscriptionCreated`, `SubscriptionUpdated`, `SubscriptionCanceled`, `SubscriptionResumed`, `SubscriptionPlanChanged`
- `TenantWorkspaceSetupStarted`, `TenantDatabaseProvisioningFailed`
- `EmailVerificationCode`, `AccountDeleted`, `AccountDataDeleted`, `WorkspaceClosed`
- `NewsletterConfirmation`, `ContactEmail`
- `CentralMail`: marks platform mail so it uses platform branding instead of the tenant's

Application database notifications are tenant-scoped: a user who belongs to several tenants only sees the current tenant's notifications.

## Helper Functions

Located in `Tec/functions.php` (`existing_user_rule()` and `unique_user_rule()` are in `app/Tec/Helpers/functions.php`):

```php
tenant(): ?SaasTenant                         // current tenant
tenant(SaasTenant $tenant): ?SaasTenant       // bind a tenant
tenant_manager(): TenantManager
saas_tenant_id(): ?int
saas_is_central(): bool
tenant_url(?SaasTenant $tenant = null, string $path = ''): ?string
tenant_cache_key(string $key): string
tenant_unique(string $table, string $column, $ignore = null): Unique
existing_user_rule(): Exists                  // user id must be a member of the current tenant
plan_has_module($module): bool
resolve_api_rate_limit(?Request $request = null): array
saas_settings(string|array $keys = null)
saas_format_currency($amount)
saas_subdomain_url($subdomain = null, $path = '')
```

## Testing

Tenant isolation tests live in `tests/Isolation/`; SaaS feature tests are in `tests/Feature/Saas/`.

```bash
php artisan test --compact tests/Isolation/
```

The guard tests fail when new code bypasses isolation:

| Test                                    | Enforces                                                                                           |
| --------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `ModelTenantScopeCoverageTest`          | Every model is tenant-scoped or listed as central; no `withoutGlobalScopes()`; config matches schema |
| `RawQueryTenantScopeTest`               | Every raw query/join on a tenant table calls `whereCurrentTenant()`; no raw `exists:users`         |
| `ValidationPresenceIsolationTest`       | `exists`/`unique` rules only see the current tenant                                                |
| `TenantCacheKeyConventionTest`          | Cache keys are tenant-wrapped                                                                      |
| `UnscopedLookupIsolationTest`           | Lookups by reference never match another tenant's rows                                             |
| `NotificationIsolationTest`             | Notifications are stamped and read per tenant                                                      |
| `ZatcaInvoiceChainIsolationTest`        | Fiscal invoice counters and hash chains are per tenant                                             |
| `TenantSessionBoundaryTest`             | Connection switch before the session starts; per-tenant session cookie and binding; 503 while not ready |

Helpers in `tests/Concerns/InteractsWithTenants.php`: `createTenantWithUser()`, `createOtherTenant()`, `actAsTenant()`, `createSeparateDatabaseTenant()`.

Central web routes are only registered on a central host, so tests of central controllers register the routes they need in `beforeEach`.

## Security Considerations

1. **Tenant isolation**: enforced at the model, query builder, validation, cache, filesystem, queue and session layers, and guarded by tests
2. **Session binding**: each tenant has its own session cookie, and a session is bound to the tenant it was first used on; replaying it on another subdomain logs it out
3. **Workspace membership**: a signed-in user can only open workspaces they are a member of
4. **Tenant credentials**: payment and fiscal credentials come only from the tenant's own settings, never from the platform's `.env`
5. **Subdomain validation**: subdomains are validated before tenant resolution
6. **Signed URLs**: newsletter confirmation and other sensitive links are signed
7. **Rate limiting**: authentication, contact and API endpoints are throttled; API limits follow the tenant's plan
8. **Webhook verification**: Stripe and Paddle webhooks are verified with the configured signing secret; App Store notifications with Apple's signed payload
9. **Authentication**: Jetstream/Fortify with 2FA and Sanctum tokens; central API tokens carry the `central` ability

## Troubleshooting

### Tenant data missing after adding a table

Rows created before the table was tenant-scoped have no `saas_tenant_id` and are hidden. Backfill them from their parent in a `tenant-schema` migration.

For server and billing problems, see [Installation: Troubleshooting](/saas-cloud-version/installation#troubleshooting).
