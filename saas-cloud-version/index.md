---
title: SaaS/Cloud version to offer subscriptions to your clients
outline: deep
---

# SaaS/Cloud Version

The SaaS version lets you sell Stock Manager Advance as a subscription. Each customer gets their own **workspace** on a subdomain, such as `shop1.yourdomain.com`, and pays you through Stripe or Paddle.

## How it works

- **Central site**: your main domain. It has your landing page, pricing, blog, sign up, billing and the admin area.
- **Landlord**: you, the platform owner. You manage plans, customers and settings from the central site.
- **Workspace (tenant)**: one customer's copy of the app, on its own subdomain, with its own users, stores, products, settings and shop.

## Guides

| Guide                                                              | For                                                                           |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| [Installation](/saas-cloud-version/installation)                   | Setting up the server, wildcard domain, payment gateway and background jobs   |
| [Platform Admin](/saas-cloud-version/admin)                        | The Landlord: plans, tenants, site settings, notifications, storage and pages |
| [Customer Workspaces](/saas-cloud-version/workspaces)              | What your customers do: sign up, subscribe, change plan, cancel               |
| [Developer Reference](/saas-cloud-version/developer)               | Tenant isolation rules, models, routes, services and commands                 |

Inside a workspace, the app works as described in the [User Guide](/guide/).

## Features

- **Workspaces on subdomains**, created automatically when a customer subscribes
- **Strict isolation** between workspaces: data, files, cache, sessions and background jobs
- **Shared or dedicated database**: workspaces share one database by default, and a plan can give each of its workspaces its own
- **Subscriptions** through Stripe or Paddle, and Apple in-app purchases for the iOS app
- **Plans** with monthly and yearly prices, free trials, limits, included modules and API rate limits
- **Central notifications**: send email, SMS, WhatsApp and Telegram through your own accounts, or let each workspace use its own
- **Central storage**: keep all uploads in S3 compatible buckets
- **Marketing site**: editable landing page, custom pages, blog and newsletter
- **Privacy**: legal pages, cookie consent, account deletion and scheduled erasure of deleted data

## Support

For issues and feature requests, please visit [Item Support Page](https://tecdiary.com/support/questions/stock-manager-advance-with-all-modules).

## License

You can purchase from [Item Page](https://tecdiary.com/products/stock-manager-advance-with-all-modules).
