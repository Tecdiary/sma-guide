---
title: Products
outline: deep
---

# Products

Products are anything a company sells—whether physical items, digital products, or services. In retail, you'll often hear products called consumer goods or merchandise. Retailers choose their merchandise based on market demand and what their customers want, from everyday essentials to luxury items.

Manufacturers use the term "product" for both the raw materials they buy for production and the finished goods they sell. These two sides of commerce take different approaches to product development and marketing to succeed. We have plans to add manufacturing related features but at the moment SMA might not have much for manufacturing use. Please try the live demo to check if the feature you need already added in the Stock Manager Advance.

## General

Stock Manage Advance has option to manage 5 types of products

1. **Standard** - _stock trackable_
2. **Service** - _no stock tacking, can be booked online with a duration_ (see [Bookings](/guide/bookings))
3. **Digital** - _optional stock tacking with_
4. **Combo** - _combination of other products_
5. **Recipe** - _combination of standard products, stock is deducted from the ingredients_ (see [Restaurant](/guide/restaurant#recipes))

New products are **active** by default. Inactive products are hidden from the POS, the shop and product search.

### Variants/Attributes

Standard products can have variants like Color, Size etc. If the product has variants then system will track quantity for each variations and you need to select them when adding product to order list.

The product quantity is the sum of its variation quantities, and the overselling check uses the variation's own stock. Adding the same variation twice to an order merges the lines.

Turn on **Enable unique variation codes** in Settings to give each variation its own code, so scanning its barcode adds that exact variation.

### Serials

Standard products can have serial numbers. If the product has serials then system will track them and auto set the first available serial on order. You can pick a different serial on the sale form, and select serials when completing shop orders.

### SEO

Product has SEO section where you can set title, description, keywords, noindex, nofollow options.

### Store prices and taxes

With more than one store, a product can have a different price, taxes and **Alert (Low Stock) Quantity** per store. Stores without their own values use the product's.

### Photos

Uploaded product, brand and category photos are converted to WebP to keep pages fast.

## List Products (listing page)

List products table is sortable by column headings (default sorting is latest records first). Each row has actions column to tracking (stock movement), edit and delete record. Select rows to delete, restore or permanently delete several products at once. Restoring a product brings back its variations and store settings. If you have selected the store then the quantity column will show the available stock in the selected store. If the store is not selected then the sum of quantity will be displayed.

::: info Low Stock Products
To view the low stock products, please click the application alerts (bell icon) in the top bar.
:::

![Dashboard](/screenshots/products.png)

## Product form (add/edit)

Product form has divided in few section. First section has input field for type, name, code, brand, category and details etc. The second section has the options for features, variants and serials. The last section has search engine optimization input fields like title, meta description and keywords etc.

## Import Products (listing page)

You can import products with excel. The import products page has the details for excel file columns and required data, and a link to download a template file. Imports run in the background, and you get a notification if one fails. Recipes and single variant products can be imported too.

The product export includes the stock of each product.

![Dashboard](/screenshots/import-products.png)

## Product Catalog PDF

On the products list, generate a PDF catalog of your products as a **Product Catalog** (grid) or a **Product Details Catalog**. It is generated in the background and you get a notification when it is ready to download. A store can generate a new catalog every 10 minutes, and each user up to 3 per day.

Choose DOMPDF or Browsershot under **Settings → PDF Generator**.

## Adjustments

This feature helps to manage the damage and other issues with your stock. The adjustments are used to correct the quantity/stock for the products.

## Transfers

If you have multiple stores, you might need to transfer/move products from one store to another. This module will help to manage these tasks. You can add transfer to record the transfer details.

## Stock Count

The stock count is the physical verification of the quantities and condition of items held in an inventory or store. Stock count may be performed as an intensive annual end of year procedure or may be done continuously by means of a cycle count. An annual end of year stock count is typically done for use in a company's financial statements.

Once count has been completed, you can add adjustment to update your current stock. Stock counts can be deleted.

## Brands & Categories

The brands and categories are used to group the products. Organizing your online store by product type helps customers find what they need faster, makes your promotions more compelling, and drives sales.

![Dashboard](/screenshots/brands.png)

## Units

You can add product measuring units and then select the base unit while adding/editing the products. This feature will help you to manage the quantity well, while purchasing and selling in different units.

For example, you purchase coke as a box of 12 bottles and you sell them as bottle. You can add base unit of box/bottle and then add other with conversion. Add the products and select new base unit. You even can select the default purchase and sale units on add/edit product page.

![Dashboard](/screenshots/units.png)

## Labels (Barcode Printing)

Product labels has few pre-built templates with custom option. The custom option can be used for any width and height. It has a switch to add page break after each label (continuous feed) for single column label printers.

You can select products and choose any page template and print with any desktop printer. The page has option to show/hide product details like name, code, price, photo and to show barcode or qrcode.

![Dashboard](/screenshots/labels.png)

![Dashboard](/screenshots/labels2.png)

![Dashboard](/screenshots/labels-preview.png)

## Promotions

Promotions are marketing communications designed to inform, persuade, and remind target audiences about a product, service, or brand, with the goal of creating awareness, driving sales, or fostering customer loyalty.

Stock Manager Advance has 4 types of promotion

1. Simple - Flat discount
2. Advance - Quantity based discount
3. Buy X Get X (BXGX) - Buy product X to get X/Y/Z product free
4. Spent X Amount to Get Discount (SXGD) - Spent X amount to get X% discount

**_All the discount can be set for selected products and categories, in selected stores, for any period of time._**
