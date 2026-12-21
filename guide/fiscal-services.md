---
title: Fiscal Services (e-Invoicing)
outline: deep
---

# Fiscal Services (e-Invoicing)

Fiscal services send your sales and returns to the tax authority as electronic invoices, and show the authority's QR code on the invoice and receipt. Set them up under **Settings → Fiscal Settings**.

::: warning Test first
Please test in the sandbox/test environment of your tax authority before using production. If your country has electronic invoicing requirements that are not listed here, please let us know at the [support portal](https://tecdiary.com/support).
:::

## Available services

| Service                     | Country         | Authority                                    |
| --------------------------- | --------------- | -------------------------------------------- |
| Malaysia MyInvois           | Malaysia        | LHDN MyInvois                                |
| ZATCA Phase 2               | Saudi Arabia    | ZATCA (Fatoora) e-invoicing Phase 2          |
| Costa Rica e-Invoice        | Costa Rica      | Ministerio de Hacienda (Factura Electrónica v4.4) |
| Dominican Republic e-CF     | Dominican Republic | DGII (Comprobante Fiscal Electrónico)     |

## Setting up

1. Choose the **Fiscal Service**.
2. Fill in the credentials and your business identity. Each service asks for different details:
   - **MyInvois**: client ID and secret, supplier TIN, registration type and number, SST number, MSIC code, business activity, default item classification code, and the signing certificate and private key.
   - **ZATCA**: compliance ID, certificate and private key (PEM), seller legal name, VAT number, seller ID and the national address, plus the VAT category for items without VAT.
   - **Costa Rica**: ATV username and password, certificate and PIN, issuer ID type and number, economic activity code, address codes, default and shipping CABYS codes and terminal number.
   - **Dominican Republic**: RNC, certificate and password, and the starting e-NCF sequence numbers for crédito fiscal (31), consumo (32) and nota de crédito (34).
3. Choose the **Mode**: sandbox/test or production.
4. **Test connection with the saved settings**.

## When sales are reported

Choose when each sale is sent:

- **When saved** (default): the sale is reported as soon as it is saved.
- **Report when sales are paid**: the sale is reported once payment is received.
- **Report all sales at the end of day**: sales are sent together at the end of the day by the scheduler. Combined with _when paid_, paid sales are reported at the end of the day.

Some services must report each sale when it is made, so these options are not offered for them.

## Status and corrections

The sale view shows a **Fiscal Status** panel with the authority's response, document number and QR code. If the tax authority's service is down, the report is retried later. Rejected documents notify staff with the reason, so the sale can be corrected and sent again.

- **Returns** are reported as credit notes linked to the original invoice.
- **Editing a reported sale** sends a credit note and a new invoice where the authority requires it (e.g. ZATCA).
- **Shipping** is included as its own line, with the shipping tax when one is set.

### Commands

These run from the scheduler, and you can also run them by hand:

```sh
php artisan fiscal:report-sales    # report sales held for end of day reporting
php artisan fiscal:retry           # retry reports that failed because the service was unavailable
php artisan fiscal:check-status    # record the verdict on documents still being processed
php artisan fiscal:consolidate     # submit a month's consolidated document (MyInvois)
```
