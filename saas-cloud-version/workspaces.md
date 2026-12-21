---
title: Customer Workspaces
outline: deep
---

# Customer Workspaces

This page explains what your customers see, from signing up to closing a workspace.

## Sign up and subscribe

1. The customer signs up on your main domain and verifies their email address.
2. With Stripe, they add a payment card under **Billing**. With Paddle, they enter it at checkout.
3. They choose a plan, monthly or yearly, and a subdomain for the workspace.
4. The workspace is set up in the background. The **Subscriptions** page refreshes on its own until it's ready.

A subdomain has 5 to 25 letters, numbers or hyphens. Names such as `admin`, `billing` and `support` are reserved.

If the plan has a free trial, it applies to the customer's first subscription only. One account can have several workspaces, each with its own subscription.

## A new workspace

The customer becomes the workspace's **Super Admin**. The workspace starts with a default account, store, category, brand, unit and walk-in customer, so they can start right away. They should then review the [Settings](/guide/settings) and add their [users and roles](/guide/people).

Only members of a workspace can open it. Signing in to one workspace doesn't sign the user in to another.

### Modules & Menus

A workspace's Super Admin can hide what they don't use, under **Settings → Modules & Menus**:

- **Modules**: switch off a module to hide it from everyone in the workspace. Modules that aren't in the plan show **Not included in your plan**.
- **Menu Visibility**: untick menu items to hide them from the sidebar. Hidden pages still open from direct links.

### Notifications

Whether a workspace enters its own email, SMS, WhatsApp and Telegram credentials depends on your [Notification Channels](/saas-cloud-version/admin#notification-channels) settings and its plan.

## Manage the subscription

Customers manage their plan on your main domain, from the user menu.

- **Billing**: update the payment method, see the upcoming invoice and download past invoices. With Stripe, **Billing Portal** opens Stripe's own page.
- **Subscriptions**: change the plan, switch between monthly and yearly, cancel or resume. Plan changes are charged on a prorated basis.

Subscriptions bought in the iOS app are changed and cancelled in the App Store.

## Pay for a trial started in an app

A free trial started in the desktop app has no payment card. To keep the workspace, the customer signs in on your main site, opens **Subscriptions** and clicks **Choose a plan**. The workspace, its data and its address stay the same.

- Billing starts right away, even if there are free days left.
- With Stripe, the customer needs a payment card under **Billing** first. Paddle asks for it at checkout.
- After the trial ends, the workspace closes. The customer can still choose a plan for **14 days**, which opens it again.

## Cancel or delete

| Action                           | What happens                                                                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Cancel**                       | The workspace stays open until the end of the paid period or trial, then it closes. Until then, the customer can **Resume**.  |
| **Unsubscribe & Delete My Data** | Billing is cancelled immediately and the workspace is deleted. The customer confirms with their password.                    |
| **Delete Account**               | Under **Profile**, once the customer has no workspace or active subscription. Their personal data is erased after 14 days.   |

A workspace also closes when a free trial started in an app ends, or when the payment gateway ends a subscription after failed payments. The customer gets an email when Stripe or an expired trial closes the workspace.

A closed workspace is kept for **14 days**, then erased with all its data. Until then, the Landlord can [restore it](/saas-cloud-version/admin#tenants).
