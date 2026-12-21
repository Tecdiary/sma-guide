# Shipping Carriers & Order Status — Technical Reference

For developers maintaining or extending the feature. The user guide is
[shipping-carriers.md](../../guide/integrations/shipping-carriers).

---

## Overview

| Layer                 | Location                                           | Depends on                          |
| --------------------- | -------------------------------------------------- | ----------------------------------- |
| Order status (core)   | `app/`                                             | nothing                             |
| Shipping module       | `modules/Shipping`                                 | core; Shop only for checkout rates  |
| Live rate hook (Shop) | `modules/Shop/Tec/Services/ShippingCalculator.php` | nothing; Shipping registers into it |

The core never references the Shipping module. Shipments reach the sale timeline through
`UpdateSaleStatus` with a `shipment_id` and tracking details in `meta`. The Shop never
references Shipping either: Shipping registers a resolver into `ShippingCalculator`.

The module loads only when `modules/Shipping/ShippingServiceProvider.php` exists
(`bootstrap/providers.php`).

---

## Order status (core)

### Schema

- `sales.fulfillment_status` — `varchar(20)`, nullable, indexed. `null` means the sale is not
  in the workflow.
- `sale_status_logs` — one timeline per sale:

| Column                                   | Notes                                                                               |
| ---------------------------------------- | ----------------------------------------------------------------------------------- |
| `status`                                 | Status after the entry                                                              |
| `previous_status`                        | Equal to `status` for carrier events that did not change the status                 |
| `source`                                 | `manual`, `system` or `carrier` (`SaleStatusLog::SOURCE_*`)                         |
| `description`, `location`, `occurred_at` | Shown to the customer                                                               |
| `user_id`                                | Set for manual changes                                                              |
| `shipment_id`                            | No foreign key, so the core stays independent of the module                         |
| `fingerprint`                            | Unique per sale; dedupes carrier events                                             |
| `meta`                                   | JSON. Carrier entries carry `carrier`, `tracking_number`, `tracking_url`, `service` |

### Key classes

| Class                                                | Role                                                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `App\Tec\Enums\SaleStatus`                           | Statuses, labels, colours, `allowedTransitions()`, `canAdvanceTo()`, `options()` for the UI |
| `App\Tec\Actions\UpdateSaleStatus`                   | The **only** way to change a status or add a timeline entry                                 |
| `App\Models\Sma\Order\SaleStatusLog`                 | Timeline entry                                                                              |
| `App\Tec\Notifications\Order\SaleStatusNotification` | Queued; mail, database, Telegram, Twilio, WhatsApp                                          |
| `App\Tec\Console\Commands\CompleteDeliveredSales`    | `tec:complete-delivered-sales`, daily 03:15                                                 |

### Transition rules

`UpdateSaleStatus::execute($sale, $status, $source, $details)`:

- **manual** — must be in `SaleStatus::allowedTransitions()`, otherwise throws
  `ValidationException` (`status` key).
- **system** and **carrier** — forward only (`SaleStatus::canAdvanceTo()`, by rank); a
  disallowed move returns `null` silently. Late or out-of-order events are normal for
  carriers.
- From `null` only `Ordered` is allowed, and never from a carrier.
- Same status again returns `null` and writes nothing.
- The sale row is locked (`lockForUpdate`) for the change.

`recordEvent($sale, $details)` adds a carrier event that does not change the status. It is
deduplicated by `fingerprint` and notifies at most once per sale and shipment every
`CARRIER_NOTIFY_WINDOW_MINUTES` (15), using `Cache::add`.

`$details` keys: `description`, `location`, `occurred_at`, `meta`, `shipment_id`, `user_id`,
`notify` (default `true`), `fingerprint`.

Notifications are skipped for the default walk-in customer and for customers with neither
email nor phone, and sent `afterCommit`.

### Entry points

| Where                                                 | What                                                                                                           |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `Modules\Shop\Tec\Actions\AddSale`, `ConfirmCheckout` | `startShopOrder($sale, paid:)` — Ordered, then Reviewing if paid and `shop_auto_review` is on. No notification |
| `POST admin/sales/{sale}/status` (`sales.status`)     | `SaleController@status`, `SaleStatusRequest`, ability `update-sales`. JSON when `wantsJson()`                  |
| `PUT api/v1/sales/{sale}/status`                      | API equivalent                                                                                                 |
| `GET` sale show (web JSON and API)                    | Includes `fulfillment_status` and `status_logs`                                                                |
| `Sale::scopeFilter`                                   | `fulfillment_status` filter; `Sale::scopeFulfillable()`                                                        |

### Settings (no UI)

| Key                             | Default | Meaning                                          |
| ------------------------------- | ------- | ------------------------------------------------ |
| `fulfilment_auto_complete_days` | 7       | Delivered → Completed after N days; `0` disables |
| `shop_auto_review`              | off     | Paid shop orders move to Reviewing on creation   |

### UI

- Admin: `resources/js/Pages/Sma/Order/Sale/StatusPanel.vue`, mounted by `QuickView.vue` in
  the template's `#alerts` slot when a store is selected. It exposes `reload()`.
- Shop: `modules/Shop/resources/pages/customer/partials/order-status.blade.php`, included by
  `order.blade.php`; badge in `orders.blade.php`.

---

## Shipping module

```
modules/Shipping/
  ShippingServiceProvider.php     routes, migrations, command, schedule, Shop rate resolver
  routes/web.php                  admin (prefix admin, web + auth middleware)
  routes/webhooks.php             shipping/webhooks/{token} (installed + throttle, no web group)
  Models/                         ShippingAccount, Shipment, ShipmentEvent
  Http/Controllers/               SettingsController, ShipmentController, WebhookController
  Http/Requests/SaveAccountRequest.php
  Tec/Carriers.php                driver registry
  Tec/ShippingSettings.php        units + default parcel
  Tec/Drivers/CarrierDriver.php   abstract driver
  Tec/Drivers/EasyPost/EasyPostDriver.php
  Tec/Drivers/Shippo/ShippoDriver.php
  Tec/Data/                       Address, Parcel, Rate, Label, TrackingEvent, TrackingResult
  Tec/Actions/                    QuoteRates, BuyLabel, VoidLabel, AddTrackedShipment,
                                  MarkSaleShipped, ApplyTrackingResult, CheckoutRates
  Tec/Jobs/                       ProcessCarrierWebhook, RefreshTracking
  Console/Commands/PollTracking.php
  resources/js/Pages/Settings/    Accounts.vue, AccountForm.vue, SettingsForm.vue
  resources/js/Components/ShipmentsPanel.vue
  tests/                          Helpers.php + Feature tests
```

### Schema

**`shipping_accounts`** — `driver`, `name`, `credentials` (`encrypted:array`, hidden),
`webhook_token` (unique, random 48 chars, hidden), `settings` (JSON, only `label_format`),
`test_mode`, `active`, `is_default`.

**`shipments`** — `sale_id`, `shipping_account_id` (null = record only), `user_id`,
`carrier`, `service`, `tracking_number`, `tracking_url`, `provider_shipment_id`,
`provider_label_id` (what voiding needs: EasyPost shipment id, Shippo transaction id),
`provider_tracker_id`, `label_url`, `label_path`, `label_format`, `rate_amount`, `currency`,
`parcel` (JSON), `status` (normalised, see below), `est_delivery_at`, `shipped_at`,
`delivered_at`, `voided_at`, `last_event_at`, `last_polled_at`.

**`shipment_events`** — `shipment_id`, `status`, `description`, `location`, `occurred_at`,
`fingerprint` (unique per shipment), `raw` (provider payload).

**`shop_shipping_methods`** (Shop migration) — `shipping_account_id` (no FK), `carrier_services`,
`markup_percent`, `markup_fixed`.

**Settings** — `weight_unit` and `dimension_unit` are the application's own settings
(names like `Kilogram` or codes like `kg`, both accepted). `shipping_settings` (JSON, listed
in `json_settings_fields()`) holds only `default_parcel`.

### Normalised tracking status

`Shipment::PRE_TRANSIT, IN_TRANSIT, OUT_FOR_DELIVERY, AVAILABLE_FOR_PICKUP, DELIVERED,
RETURNED, FAILURE, CANCELLED, UNKNOWN`. `Shipment::saleStatusFor()` maps them to
`SaleStatus` (in transit/out for delivery/pickup → Shipped, delivered → Delivered, returned
→ Returned, failure → DeliveryFailed).

| EasyPost               | Shippo                                   | Normalised           |
| ---------------------- | ---------------------------------------- | -------------------- |
| `pre_transit`          | `PRE_TRANSIT`                            | pre_transit          |
| `in_transit`           | `TRANSIT`                                | in_transit           |
| `out_for_delivery`     | `TRANSIT` + substatus `out_for_delivery` | out_for_delivery     |
| `available_for_pickup` | —                                        | available_for_pickup |
| `delivered`            | `DELIVERED`                              | delivered            |
| `return_to_sender`     | `RETURNED`                               | returned             |
| `failure`, `error`     | `FAILURE`                                | failure              |
| `cancelled`            | —                                        | cancelled            |

### Drivers

`CarrierDriver` (abstract, constructed with the `ShippingAccount`):

| Method                            | Purpose                                                    |
| --------------------------------- | ---------------------------------------------------------- |
| `key()`, `displayName()`          | Registry identity                                          |
| `credentialFields()`              | Form fields; `secret` fields are never sent to the browser |
| `carriers()`                      | Suggestions for manual tracking numbers                    |
| `testConnection()`                | Returns a message or throws                                |
| `rates(Address, Address, Parcel)` | `Rate[]`, cheapest first                                   |
| `buyLabel(Rate, format)`          | `Label`                                                    |
| `voidLabel(Shipment)`             | Throws when refused                                        |
| `track(carrier, number)`          | Registers a tracker, returns `TrackingResult`              |
| `refresh(Shipment)`               | Current `TrackingResult`                                   |
| `parseWebhook(array)`             | `TrackingResult` or `null` for non-tracking events         |
| `verifyWebhook(Request)`          | Extra check after the URL token; default `true`            |

Both drivers use Laravel's HTTP client (no SDKs), a 15 second timeout, and throw
`Modules\Shipping\Tec\ShippingException` on any provider error, with the provider's message.

Units: EasyPost always receives ounces and inches (`Parcel::weightInOunces()`,
`inInches()`); Shippo receives the store's units, except tonnes, sent as kilograms
(`Parcel::withoutTonnes()`). Shippo requires all three dimensions.

**Adding a driver:** extend `CarrierDriver`, add it to `Carriers::DRIVERS`, map its statuses
to the `Shipment` constants, and add a test using `Http::fake()`.

### Flows

**Buy a label** — `ShipmentController@rates` → `QuoteRates` stores the quote server side
(`shipping-quote:{uuid}`, 30 minutes) and returns `quote_id` + rates. `@label` →
`BuyLabel` **pulls** the quote (single use), checks it belongs to the sale and the rate id is
in it, buys, creates the `Shipment`, downloads the label to
`storage/app/shipping/labels/{sale}/{shipment}.{pdf|png|zpl}` (a failed download keeps
`label_url`), then `MarkSaleShipped`. The browser never sends a price or provider shipment id.

**Manual tracking** — `AddTrackedShipment` creates the shipment, `MarkSaleShipped`, then with
an account calls `track()` and `ApplyTrackingResult`. A tracker failure keeps the shipment and
returns the error as a message.

**Webhook** — `POST shipping/webhooks/{token}`, CSRF-exempt (`bootstrap/app.php`), outside
the `web` group, throttled 120/min. The account is found by `webhook_token` (compared with
`hash_equals`); unknown token → 404. Inactive accounts answer 200 and are ignored. The
payload is queued as `ProcessCarrierWebhook` (3 tries), which parses it, finds the latest
non-voided shipment by account + tracking number, and applies it.

Webhooks are authenticated by the secret URL token rather than provider signatures:
EasyPost's current HMAC scheme and Shippo's HMAC (arranged through their account team) could
not be verified. Shippo documents URL tokens as a supported option. A driver can add a
signature check in `verifyWebhook()`.

**Polling** — `shipping:poll-tracking` every 30 minutes (`withoutOverlapping`): trackable
shipments (account, tracking number, not voided, not terminal) created in the last 60 days
with no poll and no event for `--quiet-hours` (6), up to `--limit` (100), each queued as
`RefreshTracking`.

**ApplyTrackingResult** — idempotent. Stores new `shipment_events` by fingerprint, updates the
shipment (status, tracking URL, tracker id, ETA, `shipped_at`, `delivered_at`,
`last_event_at`), starts the sale's workflow if needed, applies the mapped sale status as a
**carrier** change with the latest event as its description, then mirrors each new event with
a description through `recordEvent()`. When the status changed, the events do not notify, so
the customer gets one message.

**Void** — only while `pre_transit`, not voided and with a label; sets `voided_at` and status
`cancelled`. The sale status is left alone.

### Permissions

| Action                                 | Ability            |
| -------------------------------------- | ------------------ |
| Carrier accounts and shipping settings | `settings`         |
| Shipments index, label download        | `read-sales`       |
| Rates, buy label, add, refresh, void   | `update-sales`     |
| Change order status                    | `update-sales`     |
| Edit the Ship To address               | `update-addresses` |

`ShipmentController::callAction()` also checks that a `{shipment}`'s sale is visible in the
selected store (`OfStore` scope), returning 404 otherwise.

Routes use `{shippingAccount}`, not `{account}`. **Never register a global
`Route::model('account', …)`** — it rebinds the accounting module's `{account}` routes.
Likewise the account's driver is `ShippingAccount::carrier()`: a `driver()` method clashes with
the `driver` attribute under strict mode.

---

## Live checkout rates

`ShippingCalculator` (Shop) gained:

| Method                                                 | Purpose                                                         |
| ------------------------------------------------------ | --------------------------------------------------------------- |
| `resolveLiveRatesUsing(callable)`                      | Registered by `ShippingServiceProvider`                         |
| `isLive($method)`                                      | Method has a `shipping_account_id`                              |
| `cost($method, $items, $total, ?Address)`              | Now `?float`. **`null` means not available, never free**        |
| `reportLiveRateError()` / `liveRateError()`            | Why a live method could not be priced in this request           |
| `DEFAULT_ITEM_WEIGHT`, `totalWeight($items, $default)` | Items with no weight count as 1 per unit for per-weight methods |

A live method's cost is `null` until an address is known. `CheckoutRates::cost()`:

1. account (active) and shop store (`general.store_id`) must exist;
2. parcel weight = cart weight, else default parcel weight, else 1 per unit; size = default
   parcel;
3. quote from `from` = shop store address, cached 30 minutes under a hash of account,
   addresses and parcel (failures cached 2 minutes as the error message);
4. cheapest rate whose "carrier service" contains one of `carrier_services`;
5. `amount × (1 + markup_percent/100) + markup_fixed`, rounded to 2 places.

Every failure calls `reportLiveRateError()`.

Checkout (`Modules\Shop\Http\Livewire\Components\Cart\Checkout`):

- `shippingAddress()` — the selected saved address, or an unsaved `Address` from the guest
  form once country, city and address line 1 are filled. The cart page returns `null`.
- `dropUnpricedLiveMethods()` — removes unpriced live methods from `available_shipping`,
  clears the selection if needed, and fills `$live_shipping_errors` (provider reason for users
  who can `settings`, a generic message otherwise).
- `BuildSaleForm` throws a `ValidationException` on `shop_shipping_method_id` when the cost is
  `null` — the order fails closed instead of shipping free.

Because the quote is cached, the amount shown and the amount frozen into `PrepareCheckout` /
`AddSale` come from the same quote.

---

## Scheduling and queues

| Command                        | When             | Registered in             |
| ------------------------------ | ---------------- | ------------------------- |
| `tec:complete-delivered-sales` | daily 03:15      | `routes/console.php`      |
| `shipping:poll-tracking`       | every 30 minutes | `ShippingServiceProvider` |

Queued: `ProcessCarrierWebhook`, `RefreshTracking` (sync from the Refresh button),
`SaleStatusNotification`.

## Tests

| File                                                       | Covers                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| `tests/Feature/Sma/Order/SaleStatusTest.php`               | Transitions, sources, dedupe, debounce, route, auto-complete, notification |
| `tests/Feature/Shop/ShopOrderStatusTest.php`               | Customer order page, guest link                                            |
| `modules/Api/tests/Feature/V1/SaleTest.php`                | API status endpoint                                                        |
| `modules/Shipping/tests/Feature/DriverTest.php`            | EasyPost and Shippo requests, parsing, units                               |
| `modules/Shipping/tests/Feature/TrackingFlowTest.php`      | Webhooks, idempotency, ordering, polling                                   |
| `modules/Shipping/tests/Feature/ShipmentEndpointsTest.php` | Quotes, labels, tampering, void, permissions, settings                     |
| `modules/Shipping/tests/Feature/CheckoutRatesTest.php`     | Live rates, caching, fail closed, errors, Livewire checkout                |
| `tests/Feature/Shop/ShopShippingWeightTest.php`            | Per-weight methods, default item weight                                    |

All provider calls are faked with `Http::fake()`; nothing calls EasyPost or Shippo. Helpers
are in `modules/Shipping/tests/Helpers.php` (`shippingAccount()`, `shippableSale()`,
`easyPostTracker()`, `shippoTrack()`).

```bash
php artisan test --compact modules/Shipping/tests tests/Feature/Sma/Order/SaleStatusTest.php tests/Feature/Shop/ShopOrderStatusTest.php
```

### Known limitations

- One parcel per shipment.
- The rate a customer chose at checkout is not stored; staff quote again when buying the label.
- Checkout rates assume the aggregator's currency is the shop currency.
- Tracking has only been exercised with faked payloads; test with sandbox accounts before
  going live.
