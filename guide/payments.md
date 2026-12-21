---
title: Payments
outline: deep
---

# Payments

Payment gateways and card terminals are set up under **Settings → Payment Settings**. Keys and secrets are stored encrypted. Leave a secret field blank to keep the saved value.

## Online card gateway

**Credit Card Gateway** chooses the gateway for card payments on the shop checkout, booking deposits and online invoice payments:

- Stripe
- PayPal REST
- Authorize.net
- Razorpay
- PayU India
- Paystack
- Flutterwave
- iPOSpays (online)

Set **Disabled** to turn card payments off. Gateways with webhooks (Paystack, PayU, Flutterwave) list the webhook URL to add in the provider's dashboard.

Payments are confirmed with the gateway before an order is marked paid. A payment that is still pending never settles the order, and the amount paid must match the amount due.

### PayPal

Tick **Enable PayPal Payments**, add the client ID and secret, and tick **Sandbox Mode** while testing with sandbox credentials.

## POS card terminals

### Stripe Terminal

For Stripe smart readers (WisePOS E, S700 and others).

1. Register your readers in the Stripe Dashboard under **Terminal**, in a location for each store.
2. In Payment Settings tick **Enable Stripe Terminal** and add the publishable key, secret key and webhook signing secret.
3. On each store form, set the **Stripe Terminal Location ID** so the POS lists only that store's readers.

On the POS choose **Stripe Terminal**, pick the reader and the customer taps or inserts their card. The payment is captured when the sale is saved, and cancelled if the sale is not completed.

**Test Mode** uses your Stripe test keys for card and terminal payments, so no real payments are taken.

### iPOS Terminal (iPOSpays)

For Dejavoo terminals boarded with iPOSpays.

1. Tick **Enable iPOS Terminal**, add the API key and secret key (iPOSpays portal: Settings → Generate API & Secret Key), and, for online payments, the CloudPOS TPN and Ecom Token.
2. On each store form, **Add terminal** with a label, the terminal's TPN, an optional Register ID and the auth key.

The terminal can ask for tips. Returns paid on the terminal are refunded to the card on the terminal. Turn **Test Mode (Sandbox / UAT)** off for live payments. Keys, TPNs and terminals must come from the same environment.

### Dejavoo Terminal

For Dejavoo terminals on any other processor (SPIn). Tick **Enable Dejavoo Terminal** and add the terminals on each store form the same way. Returns are refunded on the terminal with the card.

## M-Pesa (Kenya)

Tick **Enable M-Pesa (Kenya)** and fill in the details from the [Daraja portal](https://developer.safaricom.co.ke):

- **Environment**: Sandbox or Production
- **Consumer Key** and **Consumer Secret** from your app under My Apps
- **Business ShortCode** and **Passkey** for M-Pesa Express (the PIN prompt)
- **Customers Pay To**: Paybill or Till (Buy Goods), with the till number

Use **Test Connection**, then save.

### Taking payments

- **POS, sales and shop checkout**: choose M-Pesa and enter the customer's phone. They get a PIN prompt on their phone, and the payment is recorded once M-Pesa confirms it.
- **Paybill / Till (C2B)**: tick **Match payments made to the paybill or till** and click **Register C2B URLs**. Payments customers make by hand appear under **Accounting → M-Pesa Inbox**, matched to a sale by the account number, or waiting for you to assign or ignore them.

### Payouts and refunds

Fill in the **Payouts (B2C, B2B and refunds)** section (Party A shortcode, initiator name and password) to:

- Refund sale returns to the customer's phone
- Pay suppliers and employees from **Accounting → M-Pesa Payouts**
- Pay net salaries from a payroll with **Pay by M-Pesa**

Optional safeguards: **Maximum per Payout**, **Manual and payroll payouts need approval by a second user**, and **Allowed Callback IPs**.

::: warning
Callback URLs must be public HTTPS addresses. M-Pesa can't reach a site on your own computer.
:::

## Pay by Bank (Plaid, US)

With the Plaid module, customers in the US can pay from their bank account. See [Plaid Banking](/guide/integrations/plaid).

## Offline payment methods

On the shop checkout and booking pages, customers can also pay by:

- **Cash on Delivery**
- **Bank transfer / other**: any account with **Show this in offline payments** ticked. The customer picks the account and uploads their payment receipt. Staff approve or reject it.

Each offline method can be enabled or disabled in the shop settings. Offline orders reserve their stock. **Cancel Unpaid Offline Orders (hours)** cancels an offline order and returns its stock when no receipt is uploaded in time (0 never cancels).

## Default currency

**Default Currency** is the currency of all documents. It can't be changed once exchange rates exist. To keep a bank account in another currency, see [Account currency](/guide/accounting#account-currency).
