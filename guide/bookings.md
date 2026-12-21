---
title: Service Bookings
outline: deep
---

# Service Bookings

Bookings let customers book appointments for your services online (a haircut, a repair check, a consultation) and let your team manage them on a calendar. A completed booking becomes an invoice with one click.

The **Bookings** menu has **Bookings** (list), **Calendar** and **Booking Staff**.

## Setting up

### 1. Services

A service is a product with type **Service**. On the product form set:

- **Duration (minutes)**: how long the service takes. Empty uses the default duration from Booking Settings.
- **Concurrent Bookings Allowed**: how many customers can book the same slot for this service. Empty falls back to the booking setting.

Other services can be added to a booking as **Addon Services**.

### 2. Booking staff

**Bookings → Booking Staff** lists the people customers can book with. For each one set the store, skills (optional), description and **Weekly Schedule** (start and end time for each day). A staff member is offered only for the times they work.

### 3. Booking settings

See [Booking Settings](#booking-settings) below, then open the public booking page at:

```
https://your-domain.com/service/booking
```

When the Shop module is installed, the shop menu shows a **Book an appointment** link, and signed in customers see their bookings under their account.

## How a customer books

1. Choose a category (optional), a service, any addon services, a staff member or **No preference**, then a date and time slot.
2. Enter their name, email and phone.
3. Verify with the 6-digit code sent by SMS or email. **A booking does not hold its slot until it is verified.**
4. If **Require Advance Payment on Booking** is on, pay the deposit (at least the **Minimum Advance Payment (%)**) by card, PayPal, or an offline payment account with an uploaded payment receipt.
5. The booking is **Awaiting confirmation** until staff confirm it, or **Confirmed** straight away when **Auto confirm booking once the customer verifies** is on.

The customer gets a link to their booking page, where they can check its status or cancel it.

## Managing bookings

**Bookings → Bookings** shows today's bookings, those awaiting confirmation and upcoming ones, with filters for status, service, staff and date. **Calendar View** shows them on a calendar.

Open a booking to:

- Change its status: **Pending**, **Confirmed**, **In Progress**, **Completed**, **Cancelled** or **No Show**
- Assign or change the staff member
- Review uploaded payment receipts and **Approve** or **Reject** them, with an optional note to the guest
- **Save & Notify** to email/SMS the customer about the change

Staff can also add bookings for walk-in or phone customers, and link them to an existing customer.

### Invoicing a booking

Once a booking is **Completed**, use **Generate Invoice** to create a sale for the service and addons. Deposits already paid are moved to the customer's payments and applied to the invoice, and the invoice shows on the customer's statement.

## Booking Settings

**Settings → Booking Settings**:

| Setting                                  | Purpose                                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| Enable Customer Booking                  | Turns the public booking page on                                                         |
| Start/Open Time, End/Close Time          | Opening hours                                                                            |
| Break Start Time, Break End Time         | No slots are offered during the break                                                    |
| Slot Interval (minutes)                  | Gap between time slots                                                                   |
| Default Duration (minutes, minimum)      | Used for services with no duration                                                       |
| Max. Bookings Per Slot (fallback)        | Used for services with no concurrent bookings limit                                      |
| Maximum Allowed Bookings Per Slot        | A cap per weekday for the whole store, across all services. Set `-1` to close that day   |
| Off days                                 | Dates when all stores are closed (holidays)                                              |
| Minimum Notice (hours)                   | How soon before the time a customer can book                                             |
| Book Up To (days ahead)                  | How far ahead a customer can book                                                        |
| Display Booking Time as                  | Buttons or a dropdown                                                                    |
| Booking Page Template                    | Default or modern design                                                                 |
| Display Categories Page, Go to next step on select | Booking page flow                                                              |
| Success Page URL, Auto redirect          | Where the customer goes after booking                                                    |
| Require Advance Payment, Minimum Advance Payment (%) | Deposit before the booking is held                                           |
| Auto confirm booking                     | Confirm as soon as the customer verifies                                                 |
| Bookings Info, Bookings Disclaimer       | Text shown on the booking page                                                           |
| Phone Validation                         | Force international dialling code, default country                                       |

Turn on **Enable Bookings settings per store** to give each store its own hours, slot limits and booking page settings on the store form.
