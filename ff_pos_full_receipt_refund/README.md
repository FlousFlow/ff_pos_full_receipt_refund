# POS Full Receipt Refund

Adds a **Return Full Receipt** action to the POS ticket screen. The cashier can start one refund for every quantity that remains refundable on the selected receipt, including lines that were only partially refunded earlier.

## Behavior

- Requires a selected, synchronized POS order and at least one refundable line.
- Asks for confirmation before selecting the remaining quantities.
- Refuses to start while a draft refund is already linked to the receipt.
- Keeps combo quantities aligned with their parent line.
- Adds product-name search to the standard POS ticket search filters.
- Continues through Odoo's native refund order, payment, stock, and accounting flow; the addon does not create stock moves or accounting entries itself.
- Cashier reviews the refund order and validates its payment through the standard POS payment screen.

## Installation

Add `ff_pos_full_receipt_refund` to the Odoo addons path, update the Apps list, install the module, then reload the POS with a fresh asset bundle.

## Automated verification

The Odoo 20 browser tour covers a paid receipt, a standard partial refund, and a full refund of the remaining quantities. It also checks that the refund orders are created through the native POS flow and verifies Arabic web translations.

Run it with:

```bash
odoo-bin -d <disposable_database> -i ff_pos_full_receipt_refund \
  --test-enable \
  --test-tags /ff_pos_full_receipt_refund:TestPOSFullReceiptRefund \
  --stop-after-init
```

## Manual verification scenario

1. Complete a POS order with multiple products, including a combo if used.
2. Open the ticket screen, select that receipt, and choose **Return Full Receipt**.
3. Cancel the confirmation and verify no refund order is created.
4. Repeat and confirm; verify every remaining quantity appears with a negative quantity, the original receipt is linked, and combo quantities match.
5. Complete the refund through the POS payment screen and verify the standard stock/accounting outcomes.
6. Partially refund one line, then repeat the full receipt action; verify it selects only remaining quantities.
7. Verify the action is blocked while a draft refund for that receipt is still open.
