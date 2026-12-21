---
title: Notifications
outline: deep
---

# Notifications

SMA notifies customers, suppliers and staff about orders, payments, bookings and other events. Channels are set up under **Settings → Notification Settings**.

## Channels

| Channel        | Used for                              | Setup                                                                    |
| -------------- | ------------------------------------- | ------------------------------------------------------------------------ |
| Email          | Customers, suppliers and staff        | Mail driver: SMTP, SES, Mailgun, Postmark, Resend, MailerSend or SendMail |
| SMS (Twilio)   | Customers (verification codes, status updates) | Twilio account SID, auth token and from number or messaging service |
| WhatsApp       | Customers (transactional updates)     | Meta WhatsApp Cloud API. See [WhatsApp Notifications](/guide/whatsapp)   |
| Telegram       | Staff alerts                          | Bot token from @BotFather                                                |
| In-app         | Staff                                 | Always on: the bell icon in the top bar                                  |

Each channel has its own **Enable** toggle. Use **Test Mail Settings** to check your email setup.

## Customer and supplier messages

- Sale, purchase, quotation, payment, transfer and return order emails, with the PDF attached when **Email Attachments** is on in Settings
- **Payment received** confirmation
- **Sale status** changes in the fulfilment workflow (ordered, shipped, delivered…)
- **Quotation signed**
- **Booking** and **table reservation** verification codes and status changes
- **Payment receipt** approved or rejected (offline payments with an uploaded receipt)
- **Back in stock**: customers who asked to be told when an out of stock product returns
- **Fiscal document** delivery, where the fiscal service requires it

## Staff notifications

Staff get in-app notifications (and Telegram, when on) for:

- New shop orders
- Low stock: products at or below their alert quantity (per store, when set)
- Sales assigned to them, and status changes on those sales
- Recurring transactions created
- Uploaded payment receipts waiting for review
- Register closed
- Failed imports and finished product catalog PDFs
- Exchange rates that moved more than the allowed percentage
- Fiscal documents rejected by the tax authority
- Integration problems (QuickBooks, WooCommerce, Plaid or M-Pesa)

::: tip
Low stock alerts and other scheduled notifications need the [cron job](/guide/settings#cron-job-and-queue-worker), and all notifications are sent by the queue worker.
:::
