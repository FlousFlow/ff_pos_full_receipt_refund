/** @odoo-module **/

import { ConfirmationDialog, AlertDialog } from "@web/core/confirmation_dialog/confirmation_dialog";
import { _t } from "@web/core/l10n/translation";
import { patch } from "@web/core/utils/patch";
import { makeAwaitable } from "@point_of_sale/app/utils/make_awaitable_dialog";
import { TicketScreen } from "@point_of_sale/app/screens/ticket_screen/ticket_screen";

patch(TicketScreen.prototype, {
    _getSearchFields() {
        const fields = super._getSearchFields(...arguments);
        fields.PRODUCT = {
            repr: (order) =>
                order.lines
                    .map((line) => line.full_product_name)
                    .filter(Boolean)
                    .join(", "),
            displayName: _t("Product"),
            modelFields: ["lines.full_product_name"],
        };
        return fields;
    },

    hasRefundableLines(order) {
        return Boolean(order?.getOrderlines()?.some((line) => line.isValidForRefund));
    },

    async onClickRefundFullReceipt() {
        this.numberBuffer.capture();
        const order = this.getSelectedOrder();
        if (!order || !this.isOrderSynced || this.isOrderCancelled(order)) {
            return;
        }

        const refundableLines = order.getOrderlines().filter((line) => line.isValidForRefund);
        if (!refundableLines.length) {
            this.dialog.add(AlertDialog, {
                title: _t("Nothing to Refund"),
                body: _t("This receipt has no remaining quantities to refund."),
            });
            return;
        }

        const hasPendingRefund = order
            .getOrderlines()
            .some((line) => Boolean(this.getToRefundDetail(line).destination_order_uuid));
        if (hasPendingRefund) {
            this.dialog.add(AlertDialog, {
                title: _t("Refund Already in Progress"),
                body: _t(
                    "This receipt already has a draft refund. Finish or cancel that refund before starting a full receipt refund."
                ),
            });
            return;
        }

        const confirmed = await makeAwaitable(this.dialog, ConfirmationDialog, {
            title: _t("Refund the Entire Receipt?"),
            body: _t(
                "This will select every remaining refundable quantity, including quantities left after earlier partial refunds. You can review the refund order before validating its payment."
            ),
            confirmLabel: _t("Continue to Refund"),
            cancelLabel: _t("Cancel"),
        });
        if (!confirmed || this.getSelectedOrder()?.uuid !== order.uuid) {
            return;
        }

        for (const line of refundableLines) {
            const refundDetail = this.getToRefundDetail(line);
            refundDetail.qty = refundDetail.refundableQty;

            // Odoo excludes combo child lines from direct selection and derives
            // their refund quantities from the combo parent in its native flow.
            for (const comboLine of line.combo_line_ids) {
                const comboRefundDetail = this.getToRefundDetail(comboLine);
                comboRefundDetail.qty = (comboLine.qty / line.qty) * refundDetail.qty;
            }
        }

        // Native auto-refund preparation expects a selected line for a one-line receipt.
        this.state.selectedOrderlineIds[order.id] = refundableLines[0].id;
        return this.onClickRefund();
    },
});
