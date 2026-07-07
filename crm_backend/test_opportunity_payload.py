import json
import uuid
from pydantic import ValidationError
from app.schemas import QuotationCreate
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import Opportunity

db = SessionLocal()
# Get the latest opportunity
opp = db.query(Opportunity).order_by(Opportunity.created_at.desc()).first()

if not opp:
    print("No opportunity found")
    exit()

print(f"Testing with Opportunity: {opp.title} ({opp.id})")

oppData = {
    "lead_id": opp.lead_id,
    "lead_name": opp.lead_name,
    "company": opp.company,
    "currency": opp.currency,
    "territory": opp.territory,
    "source": opp.source if hasattr(opp, 'source') else "",
    "opportunity_from": opp.opportunity_from
}

itemsToUse = []
for item in opp.items:
    itemsToUse.append({
        "item_code": item.item_code,
        "item_name": item.description,
        "description": item.description,
        "qty": item.qty,
        "rate": item.rate,
        "amount": item.qty * item.rate,
        "uom": "",
        "stock_uom": "",
        "conversion_factor": 1.0,
        "warehouse": "",
        "valuation_rate": 0
    })

companyName = oppData.get("lead_name") or oppData.get("company") or ""
partyId = oppData.get("lead_id") or ""
oppFrom = oppData.get("opportunity_from")
if oppFrom == 'Lead':
    quotationTo = 'Lead'
else:
    quotationTo = 'Customer'

finalData = {
    "series": "SAL-QTN-.YYYY.-.#####",
    "date": "2026-07-07",
    "order_type": "Sales",
    "quotation_to": quotationTo,
    "valid_till": None,
    "customer": partyId,
    "scan_barcode": "",
    "tax_category": "",
    "shipping_rule": "",
    "incoterm": "",
    "tax_template": "",
    "disable_rounded_total": False,
    "currency": oppData.get("currency") or "INR",
    "price_list": "",
    "ignore_pricing_rule": False,
    "exchange_rate": 1.0,
    "items": itemsToUse,
    "taxes": [],
    "totals": {
        "total_qty": sum(i["qty"] for i in itemsToUse),
        "net_total": sum(i["amount"] for i in itemsToUse),
        "total_taxes": 0,
        "grand_total": sum(i["amount"] for i in itemsToUse),
        "in_words": "..."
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
        "source": oppData.get("source") or "",
        "campaign": "",
        "medium": "",
        "content": "",
        "status": "Draft",
        "opportunity": opp.id,
        "territory": oppData.get("territory") or "",
        "supplier_quotation": ""
    }
}

try:
    qc = QuotationCreate(**finalData)
    print("Valid!")
except ValidationError as e:
    print(e.json())
