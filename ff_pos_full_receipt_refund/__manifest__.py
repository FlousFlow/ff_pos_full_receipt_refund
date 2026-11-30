# -*- coding: utf-8 -*-
{
    "name": "POS Full Receipt Refund",
    "version": "20.0.1.0.1",
    "category": "Sales/Point of Sale",
    "summary": "Start a POS refund for all remaining refundable quantities at once",
    "description": """
Adds a confirmed action on the POS ticket screen to select all remaining refundable
quantities from a receipt and continue through Odoo's native refund and payment flow.
    """,
    "author": "Flous Flow",
    "maintainer": "Flous Flow",
    "website": "https://github.com/FlousFlow/ff_pos_full_receipt_refund",
    "license": "LGPL-3",
    "images": [
        "static/description/cover.png",
        "static/description/images/ticket_screen.png",
        "static/description/images/remaining_quantities.png",
    ],
    "depends": ["point_of_sale"],
    "assets": {
        "point_of_sale._assets_pos": [
            "ff_pos_full_receipt_refund/static/src/app/ticket_screen/full_receipt_refund.js",
            "ff_pos_full_receipt_refund/static/src/app/ticket_screen/full_receipt_refund.xml",
        ],
        "web.assets_tests": [
            "ff_pos_full_receipt_refund/static/tests/tours/full_receipt_refund_tour.js",
        ],
    },
    "installable": True,
    "application": False,
}
