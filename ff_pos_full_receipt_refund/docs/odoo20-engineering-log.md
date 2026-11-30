# Odoo 20 Engineering Log

## 2026-11-30 — Search POS receipts by product

- **Version:** `20.0.1.0.2`
- **Requirement:** Add product-name search to the standard POS ticket search screen.
- **Implementation:** Extend the standard `TicketScreen._getSearchFields()` registry with a `Product` filter backed by `pos.order.line.full_product_name`; the existing standard search RPC applies the resulting domain to `pos.order`.
- **Translations:** Added the Arabic label `Product` → `المنتج` and included it in the translation-loader test.
- **Tests:** Updated the POS browser tour to find receipt `001` by `Desk Pad`, then continue the partial and full receipt refund workflow. Odoo 20 test run completed with `4 tests; 0 failed; 0 errors`; browser tour succeeded.
- **Deployment:** Upgraded `aghsan_test` first, verified the open session's two draft orders remained in PostgreSQL, then upgraded `aghsan`. Restarted the separate training service after its registry update. Both databases report `20.0.1.0.2`; `odoo` and `odoo-test` are active, login routes return HTTP 200, and POS production assets are served. Verified the Arabic web translation resolves to `المنتج` in both database runtimes. Verified post-upgrade database and matching filestore backups are present under `/opt/odoo/backups`.

## 2026-11-30 — POS full receipt refund

- **Version:** `20.0.1.0.1`
- **Requirement:** Start one POS refund with all quantities still refundable on the selected receipt.
- **Evidence:** Inspected Odoo 20 `TicketScreen`, `PosOrderLineRefund`, `pos.order.line.isValidForRefund`, and the standard refund construction and payment navigation.
- **Decision:** Add a confirmation-gated ticket-screen action, populate the same refund detail objects used by the standard UI, and call the native `onClickRefund()` flow. Preserve remaining-quantity calculations and combo-parent behavior.
- **Integrity guard:** Do not start another full refund while any line on the receipt is already linked to a draft refund.
- **Core compatibility:** No backend model, accounting, inventory, or payment logic is overridden. The addon only adds a TicketScreen action, populates Odoo's native `PosOrderLineRefund` UI state, and delegates refund order creation, linking, payment, and synchronization to `TicketScreen.onClickRefund()` and the standard POS models.
- **Translations:** Added Arabic translations for the button, confirmation, and all guard messages in `i18n/ar.po`. Verified Odoo 20's web translation loader resolves all 9 entries for `ar_001`.
- **Tests:** Added a POS browser tour and backend assertions. On a disposable Odoo 20 database, the tour paid a two-product receipt, processed a standard partial refund, then started the full-receipt refund; it verified that the remaining quantity was selected, completed payment, and asserted both native refund orders and combined quantities in the backend. Added an automated Arabic translation-loader test.
- **Apps package:** Added an addon icon, a cover image, an HTML presentation page, and two screenshots captured from the real Odoo 20 browser tour. The single-addon repository layout is the addon folder nested under a dedicated repository, on branch `20.0`.
- **Verification result:** `2 tests; 0 failed; 0 errors` on a disposable Odoo 20 database, including a repeat run from a fresh clone of the published `20.0` branch.
- **Deployment:** Production installation completed after a verified database backup; the service returned active and `/web/login` returned HTTP 200. The training upgrade remains pending while a cashier session is open, to avoid disrupting an in-progress POS workflow.
- **Boundary:** POS packaging/custom discount interactions and real hardware stock/accounting outcomes were not part of this focused test. The Odoo Apps vendor repository registration and review are separate from GitHub publication and have not been completed.
