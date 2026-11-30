from odoo.tests import tagged
from odoo.tools.translate import code_translations
from odoo.addons.point_of_sale.tests.test_frontend import TestPointOfSaleHttpCommon


@tagged("post_install", "-at_install")
class TestPOSFullReceiptRefund(TestPointOfSaleHttpCommon):
    def test_arabic_web_translations_are_available(self):
        messages = code_translations.get_web_translations(
            "ff_pos_full_receipt_refund", "ar_001"
        )["messages"]
        translations = {message["id"]: message["string"] for message in messages}

        self.assertEqual(len(translations), 10)
        self.assertEqual(translations.get("Return Full Receipt"), "إرجاع كامل الإيصال")
        self.assertEqual(translations.get("Continue to Refund"), "متابعة إلى المرتجع")
        self.assertEqual(translations.get("Product"), "المنتج")

    def test_full_receipt_refund_uses_native_flow(self):
        self.main_pos_config.with_user(self.pos_user).open_ui()
        session = self.main_pos_config.current_session_id

        self.start_pos_tour("full_receipt_refund_tour", login="pos_user")

        refund_orders = session.order_ids.filtered(lambda order: order.is_refund)
        self.assertEqual(len(refund_orders), 2, "The standard partial refund and full remaining refund should both be created")
        refunded_products = {}
        for line in refund_orders.lines.filtered(lambda line: line.qty < 0):
            refunded_products[line.product_id] = refunded_products.get(line.product_id, 0) + line.qty
        self.assertEqual(refunded_products.get(self.desk_pad.product_variant_id), -2)
        self.assertEqual(refunded_products.get(self.letter_tray.product_variant_id), -3)
