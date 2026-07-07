import json
from pydantic import ValidationError
from app.schemas import QuotationCreate

data = {
    "series": "SAL-QTN-.YYYY.-.#####",
    "date": "2026-07-07",
    "order_type": "Sales",
    "quotation_to": "Lead",
    "valid_till": None,
    "customer": "some-uuid",
    "scan_barcode": "",
    "tax_category": "",
    "shipping_rule": "",
    "incoterm": "",
    "tax_template": "",
    "disable_rounded_total": False,
    "currency": "INR",
    "price_list": "",
    "ignore_pricing_rule": False,
    "exchange_rate": 1.0,
    "items": [
        {
            "item_code": "ITEM-001",
            "item_name": "Test Item",
            "description": "Test Item Desc",
            "qty": 1,
            "rate": 100,
            "amount": 100,
            "uom": "",
            "stock_uom": "",
            "conversion_factor": 1.0,
            "warehouse": "",
            "valuation_rate": 0
        }
    ],
    "taxes": [],
    "totals": {
        "total_qty": 1,
        "net_total": 100,
        "total_taxes": 0,
        "grand_total": 100,
        "in_words": "INR 100 Only"
    },
    "termsData": {
        "payment_terms_template": "",
        "terms": "",
        "term_details": ""
    },
    "paymentSchedules": [],
    "moreInfoData": {
        "auto_repeat": "",
        "letter_head": "",
        "print_heading": "",
        "group_same_items": False,
        "print_language": "English",
        "lost_reasons": "",
        "competitors": "",
        "source": "",
        "campaign": "",
        "medium": "",
        "content": "",
        "status": "Draft",
        "opportunity": "opp-uuid",
        "territory": "",
        "supplier_quotation": ""
    }
}

try:
    qc = QuotationCreate(**data)
    print("Valid!")
except ValidationError as e:
    print(e.json())
