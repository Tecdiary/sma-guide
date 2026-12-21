---
title: REST API & MCP
outline: deep
---

# REST API & MCP

## REST API

The API module gives mobile apps and other software access to SMA over a JSON REST API. It covers products, people, sales, purchases, payments, inventory, POS and registers, accounting, HR, repairs, bookings, settings and reports, with the same validation and permissions as the web app.

Turn the module on or off under **Settings → Manage Modules**.

### Base URL

```
https://your-domain.com/api/v1/
```

### Signing in

Sign in with a user's username (or email) and password to get a token:

```http
POST /api/v1/auth/login
Content-Type: application/json
Accept: application/json

{
  "username": "admin",
  "password": "secret",
  "device_name": "my-integration"
}
```

Send the token with every request:

```http
Authorization: Bearer 12|xxxxxxxxxxxxxxxxxxxx
Accept: application/json
X-Store-Id: 1
```

- `X-Store-Id` selects the store. It is required for creating records and for POS routes.
- Users with two-factor authentication must also send their authenticator `code` (or a `recovery_code`) when signing in.
- The API user has the same permissions as in the web app, so create a role with only the permissions the integration needs.
- Tokens expire after 24 hours without use, and after 30 days at most. Change this with `SANCTUM_IDLE_EXPIRATION` and `SANCTUM_EXPIRATION` (minutes) in `.env`.
- Requests are limited to 60 per minute per user.

See the [API reference](/developer/api) for every endpoint, the response format and the POS and offline workflows.

## MCP server (AI assistants)

SMA includes [Model Context Protocol](https://modelcontextprotocol.io) servers, so AI assistants such as Claude can search your products and create sales.

Turn it on under **Settings → AI/MCP Server → Enable MCP server**.

| Server                 | URL              | Tools                                  | Access                                                  |
| ---------------------- | ---------------- | -------------------------------------- | ------------------------------------------------------- |
| Products               | `/mcp/products`  | Search products, get product details   | Public when **Allow public access to the product catalog server** is ticked |
| Sales                  | `/mcp/sales`     | Create a sale                          | Needs an API token (see [Signing in](#signing-in))      |

- The public product server answers without a login and returns catalog prices and availability, so leave it off unless you want AI shopping assistants to see your catalog.
- Sales created over MCP are recorded in the default store, under the permissions of the token's user.

To connect an assistant, add a remote MCP server with the URL, for example `https://your-domain.com/mcp/sales`, and the header `Authorization: Bearer <token>`.
