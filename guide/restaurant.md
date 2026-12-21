---
title: Restaurant
outline: deep
---

# Restaurant

Restaurant features add halls, tables, recipes, QR code ordering and online table reservations to the POS. Turn them on with **Enable restaurant features for POS** in **POS → Settings**.

## Halls and Tables

- **POS → Halls**: your dining areas (e.g. Main Hall, Terrace, Rooftop), with a sort order and active status.
- **POS → Tables**: the tables in each hall with their number of seats. The seats are also used to work out how many guests can reserve at once.

Halls and tables belong to a store. Select a store before adding them.

On the POS, pick a hall and table when you start an order, or enter a reference number for takeaway/delivery orders. Occupied tables are marked, and an order can be moved to another table with **Change Table**. Held orders keep their table, so several tables can be served at the same time.

## Recipes

Create a product with type **Recipe** and add the ingredient products with the quantity used. When a recipe is sold, stock is deducted from its ingredients, not from the recipe itself. Recipes can be imported with the product import.

**Combo** products work the same way for bundles of ready-made products.

## QR Codes

**POS → QR Codes** generates a QR code for every table, grouped by hall. Print them one by one or with **Print All**, and stick them on the tables. **Regenerate** replaces a table's code, so the old printed code stops working.

The page also shows which tables are occupied. Use **View Order** or **Open** to jump to the table's order in the POS.

## QR Code Ordering

With **Allow customers to order by scanning the table QR code** turned on (POS Settings → QR Code Ordering), a guest scans the code on the table and gets the menu on their phone. They browse the categories, add items and send the order without signing in.

New QR orders appear at the POS with a badge showing how many are waiting. Staff review and accept them into the table's order. Turn on **Auto accept and print new QR code orders at the POS** to accept and print them as soon as they arrive. Each order is printed once, even with several POS screens open.

**QR Menu Page Template** switches the guest menu between the default and modern designs.

## Table Reservations

Guests can reserve a table online at `https://your-domain.com/table/reservation`, and your team can add reservations by phone or walk-in under **POS → Reservations**.

### How online reservations work

1. The guest picks a date, a time slot and the party size, and adds their name, email or phone and any special requests.
2. They confirm with a one-time code sent by email or SMS. Unverified reservations do not hold any seats.
3. The reservation is **Pending** until staff confirm it, or **Confirmed** at once when **Auto confirm reservations once the customer verifies** is on.
4. The guest gets an email/SMS/WhatsApp when the status changes.

A time slot is offered only while there are enough free seats across the store's active tables for the party size.

### Managing reservations

**POS → Reservations** shows today's guests, those awaiting confirmation and upcoming reservations. Filter by status or date, and open a reservation to:

- Confirm or cancel it, with an optional note to the guest
- Assign it to a table
- Mark it **Seated**, **Completed** or **No Show**

### Reservation settings

In **POS → Settings → Reservations**:

| Setting                                 | Purpose                                                                    |
| --------------------------------------- | -------------------------------------------------------------------------- |
| Allow customers to book tables online   | Turns the public reservation page on                                       |
| Auto confirm reservations               | Confirms a reservation as soon as the guest verifies it                    |
| Opening / Closing Time                  | Hours shown on the reservation page                                        |
| Slot Interval (minutes)                 | Gap between time slots                                                     |
| Table Held For (minutes)                | How long each reservation keeps its seats                                  |
| Maximum Party Size                      | Largest party that can reserve online                                      |
| Minimum Notice (hours)                  | How soon before the time a guest can reserve                               |
| Reserve Up To (days ahead)              | How far ahead a guest can reserve                                          |
| Reservation Page Note                   | Shown at the top of the public reservation page                            |
| Reservation Page Template               | Default or modern design                                                   |
