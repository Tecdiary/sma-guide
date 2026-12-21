---
title: Shop (eCommerce) Module
outline: deep
---

# Shop (eCommerce) Module

Shop module has full functionality of shopping cart, with selectable themes, a home page builder, light and dark modes, multi-currency display, coupons, shipping methods (including live carrier rates), and payments by card, PayPal, M-Pesa and offline methods.

![Home](/screenshots/shop-home.png)

It show the category in drawer when use want to Shop by category. The menu also shows brand images and, when bookings are on, a **Book an appointment** link.

![Home](/screenshots/shop-categories-drawer.png)

### Search

Shop modules has search input at top that will show suggestion products as dropdown and submit will bring the user to products page with result of the search.

![Home](/screenshots/shop-search.png)

## Themes

**Shop → Settings → Theme** chooses the storefront theme (Default, Bazaar or Verti) and customises its look, such as the **Primary Color**. **Reset customizations to theme defaults** undoes your changes.

## Home Builder

**Shop → Home Builder** lets you add, remove and reorder the sections of your shop home page, Section types: hero slider, featured products, latest products, brands & categories, CTA banner and custom HTML. Use **Add Section** to add one, and **Move up**/**Move down** to change the order.

## Products (Listing Page)

Products page will list all the products with filter options at the left side. Inactive products, and inactive brands and categories, are not shown. Out of stock products can be hidden with **Hide out of stock products in store** in Settings.

![Products](/screenshots/shop-products.png)

## Product Details Page

Product details page will show the breadcrumb at top, then photos (left) and product main details (name, price, description, variants and add to cart and wish list) at right. Then displays the products features.

The products details are the third section and if there are shipping and return configure that will be displayed in the tabs.

The last section is related products (other products from same category and brand).

When a product is out of stock, customers can ask to be told when it is **back in stock**.

![Product](/screenshots/shop-product.png)

## Shopping Cart

The cart button at the top right will open the drawer to show the cart items with option to go to full cart page and/or to checkout.

![Home](/screenshots/shop-cart-drawer.png)

## Checkout

Checkout page required shipping address, shipping and payment method. It has the option to apply coupon code for discounts along with any instructions (sale details) and your checkout custom fields. **Guest Checkout** lets customers order without an account.

::: info Charge Amount
Shop and Checkout show the values in user selected currency but ths charge amount will be in your default currency.
:::

### Card payment checkout

**Card Payment Checkout** chooses how card orders are taken:

- **Pay on the checkout page, then create the order** (recommended): the card is charged on the checkout page and the order is created once it is paid, with no pending checkout left behind. Gateways that finish on their own page, such as Razorpay or PayU, are opened straight from the checkout and keep the checkout pending until they confirm. PayPal still uses the payment page.
- **Pending checkout, pay on the next page**: the checkout is saved first and the customer pays on the next page.

Stock is held for the minutes set in **Checkout Stock Hold** while the customer pays. Every payment is confirmed with the gateway, and paying twice for one checkout is prevented.

### Pending checkouts

**Shop → Checkouts** lists checkouts that are waiting for payment or failed to become an order. Abandoned checkouts release their stock automatically. A paid checkout that could not become an order is retried; if it still fails, refund the customer in the payment gateway first and then cancel the checkout.

### Offline payments

**Cash on Delivery** and **Offline & Other Payments** can each be turned on or off and given their own label and instructions (e.g. bank account details). Customers place the order, pay using the instructions and upload a payment receipt. The order is created at once, holds its stock, and counts towards **Max Unpaid Orders**. **Cancel Unpaid Offline Orders (hours)** cancels it if no receipt is uploaded in time.

### Shipping

Shipping methods can be a fixed cost, a cost by weight, or free shipping over an order amount. With the [Shipping](/guide/integrations/shipping-carriers) module you can also show live carrier rates from EasyPost or Shippo. When a shipping tax is set in Settings, it is added to the shipping fee.

![Product](/screenshots/shop-checkout.png)

## Address

Shop allow user to manage their addresses for shipping and billing address.

![Product](/screenshots/shop-addresses.png)

## Shop Orders

The orders menu under user's menu dropdown to list the user order with option to view them. The non-paid shop order can be cancelled by the user. Please set the **Max Unpaid Orders** per customer to lower values like one (1).

Customers can also see their bookings, and enable two-factor authentication on their account.

![Product](/screenshots/shop-orders.png)

## SEO and AI search

The shop is built for search engines and AI answers:

- Product, category, brand, breadcrumb, FAQ and organization structured data (JSON-LD)
- **Publish sitemap.xml** and **Publish llms.txt**
- A setting to allow or block AI crawlers (GPTBot, ClaudeBot, PerplexityBot and others) in `robots.txt`. Search engines are unaffected.
- A **Social Share Image** for the home page and the products page. Products, categories and brands use their own photo.
- Uploaded product, brand, category and shop images are converted to WebP.

## Manage (Shop Settings)

The **Shop** menu in the admin area has Shop Settings, Home Builder, Checkouts, Coupons, Currencies and Shipping Methods.

![Product](/screenshots/shop-settings.png)

![Product](/screenshots/shop-pages.png)

![Product](/screenshots/shop-shipping-methods.png)
