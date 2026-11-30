# app/services/print_templates.py
from typing import Dict, Any, List, Optional

TEMPLATE_CATEGORIES = [
    "Modern", "Professional", "Minimal", "Classic", "Elegant",
    "Corporate", "Construction", "Financial Statement", "Logistics", "Custom"
]


def _base_css(accent: str, font: str = "Inter, sans-serif", header_bg: str = "#f8fafc") -> str:
    return f"""
.pf-doc {{ font-family: {font}; color: #1e293b; font-size: 12px; line-height: 1.5; }}
.pf-header {{ background: {header_bg}; padding: 16px 20px; border-bottom: 2px solid {accent}; display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }}
.pf-title {{ font-size: 20px; font-weight: 700; color: {accent}; margin: 0; text-transform: uppercase; letter-spacing: 0.5px; }}
.pf-meta {{ text-align: right; font-size: 11px; color: #475569; }}
.pf-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }}
.pf-box {{ border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; background: #ffffff; }}
.pf-box h4 {{ margin: 0 0 6px 0; font-size: 11px; text-transform: uppercase; color: {accent}; letter-spacing: 0.4px; }}
.pf-table {{ width: 100%; border-collapse: collapse; margin-bottom: 16px; }}
.pf-table thead {{ display: table-header-group; }}
.pf-table th {{ background: {accent}; color: #ffffff; text-align: left; padding: 8px 10px; font-size: 11px; font-weight: 600; }}
.pf-table td {{ padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 11.5px; vertical-align: top; }}
.pf-totals {{ width: 270px; margin-left: auto; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px 14px; background: #f8fafc; }}
.pf-totals-row {{ display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; }}
.pf-totals-grand {{ border-top: 2px solid {accent}; margin-top: 6px; padding-top: 6px; font-weight: 700; font-size: 13px; color: {accent}; }}
.pf-sign {{ margin-top: 28px; display: flex; justify-content: space-between; font-size: 11px; color: #475569; }}
.pf-sign-box {{ width: 200px; border-top: 1px solid #94a3b8; padding-top: 6px; text-align: center; }}
.pf-footer {{ margin-top: 20px; padding-top: 8px; border-top: 1px solid #e2e8f0; font-size: 10.5px; color: #64748b; text-align: center; }}
""".strip()


def _tpl(
    tid: str,
    name: str,
    doc_type: str,
    category: str,
    purpose: str,
    description: str,
    accent: str,
    body_html: str,
    header_bg: str = "#f8fafc",
    font: str = "Inter, sans-serif",
    orientation: str = "portrait",
    sections: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    return {
        "template_id": tid,
        "name": name,
        "doc_type": doc_type,
        "category": category,
        "purpose": purpose,
        "description": description,
        "accent_color": accent,
        "page_size": "A4",
        "orientation": orientation,
        "margin_top": 10.0,
        "margin_bottom": 10.0,
        "margin_left": 10.0,
        "margin_right": 10.0,
        "font_family": font,
        "font_size": 12,
        "header_html": f"<div style='font-size:10.5px;color:#64748b;'>{{{{ doc.company_info.company_name }}}} — {name}</div>",
        "footer_html": "<div style='font-size:10px;color:#94a3b8;text-align:center;'>{{ doc.company_info.company_name }} | {{ doc.company_info.country or '' }}</div>",
        "custom_css": _base_css(accent, font, header_bg),
        "custom_html": f'<div class="pf-doc">{body_html}</div>',
        "design_json": {
            "version": 1,
            "theme": {"accent": accent, "headerBg": header_bg, "font": font},
            "sections": sections or [{"id": "header", "type": "header", "title": name}],
        },
    }


def _profile_html(title: str, rows_left: List[tuple], rows_right: List[tuple], extra_html: str = "") -> str:
    l_html = "".join(f"<div><strong>{lbl}:</strong> {{{{ doc.{fn} or '-' }}}}</div>" for lbl, fn in rows_left)
    r_html = "".join(f"<div><strong>{lbl}:</strong> {{{{ doc.{fn} or '-' }}}}</div>" for lbl, fn in rows_right)
    return f"""
<div class="pf-header">
  <div><h1 class="pf-title">{title}</h1><div style="font-size:12px;font-weight:600;">{{{{ doc.company_info.company_name }}}}</div></div>
  <div class="pf-meta"><div><strong>ID:</strong> {{{{ doc.series or doc.customer_code or doc.supplier_code or doc.id }}}}</div><div><strong>Status:</strong> {{{{ doc.status or 'Active' }}}}</div></div>
</div>
<div class="pf-grid">
  <div class="pf-box"><h4>Primary Information</h4>{l_html}</div>
  <div class="pf-box"><h4>Contact & Classification</h4>{r_html}</div>
</div>
{extra_html}
<div class="pf-footer">Generated from {{{{ doc.company_info.company_name }}}}</div>"""


def _trade_html(
    title: str,
    party_label: str,
    party_field: str,
    date_field: str,
    due_label: str,
    due_field: str,
    show_taxes: bool = True,
    show_totals: bool = True,
    show_signature: bool = True,
    extra_meta: str = "",
) -> str:
    tax_row = '<div class="pf-totals-row"><span>Total Taxes</span><span>{{ doc.total_taxes or 0 }}</span></div>' if show_taxes else ""
    totals = f"""
<div class="pf-totals">
  <div class="pf-totals-row"><span>Net Total</span><span>{{{{ doc.net_total or doc.total or 0 }}}}</span></div>
  {tax_row}
  <div class="pf-totals-row pf-totals-grand"><span>Grand Total</span><span>{{{{ doc.currency or '' }}}} {{{{ doc.grand_total or doc.total or 0 }}}}</span></div>
</div>""" if show_totals else ""
    sign = """
<div class="pf-sign">
  <div class="pf-sign-box">Prepared By</div>
  <div class="pf-sign-box">Authorized Signature</div>
</div>""" if show_signature else ""
    return f"""
<div class="pf-header">
  <div>
    <h1 class="pf-title">{title}</h1>
    <div style="font-size:12px;font-weight:600;margin-top:4px;">{{{{ doc.company_info.company_name }}}}</div>
    <div style="font-size:11px;color:#64748b;">Tax ID: {{{{ doc.company_info.tax_id or 'N/A' }}}}</div>
  </div>
  <div class="pf-meta">
    <div><strong>No:</strong> {{{{ doc.series or doc.id }}}}</div>
    <div><strong>Date:</strong> {{{{ doc.{date_field} or '' }}}}</div>
    <div><strong>{due_label}:</strong> {{{{ doc.{due_field} or '-' }}}}</div>
    {extra_meta}
  </div>
</div>
<div class="pf-grid">
  <div class="pf-box">
    <h4>{party_label}</h4>
    <div><strong>{{{{ doc.{party_field} or '' }}}}</strong></div>
    <div>Currency: {{{{ doc.currency or doc.company_info.default_currency or 'INR' }}}}</div>
  </div>
  <div class="pf-box">
    <h4>Reference & Status</h4>
    <div>Status: {{{{ doc.status or doc.doc_status or 'Draft' }}}}</div>
    <div>Assigned To: {{{{ doc.assigned_to or '-' }}}}</div>
  </div>
</div>
<table class="pf-table">
  <thead><tr><th>Item</th><th>Description</th><th style="text-align:right;">Qty</th><th style="text-align:right;">Rate</th><th style="text-align:right;">Amount</th></tr></thead>
  <tbody>
    {{% for row in doc.get('items', []) %}}
    <tr>
      <td>{{{{ row.item_code or row.item_name or '' }}}}</td>
      <td>{{{{ row.description or row.item_name or '' }}}}</td>
      <td style="text-align:right;">{{{{ row.qty or 0 }}}}</td>
      <td style="text-align:right;">{{{{ row.rate or 0 }}}}</td>
      <td style="text-align:right;">{{{{ row.amount or 0 }}}}</td>
    </tr>
    {{% endfor %}}
  </tbody>
</table>
{totals}
{sign}
<div class="pf-footer">Thank you for your business — {{{{ doc.company_info.company_name }}}}</div>"""


SYSTEM_TEMPLATES: List[Dict[str, Any]] = [
    # 1. Lead (3)
    _tpl("modern-lead", "Modern Lead Sheet", "Lead", "Modern", "Lead Summary", "Clean CRM lead profile with contact and source details.", "#099268",
         _profile_html("Lead Profile", [("Full Name", "full_name"), ("Organization", "organization_name"), ("Source", "source"), ("Status", "status")], [("Email", "email"), ("Mobile", "mobile_no"), ("Territory", "territory"), ("Assigned To", "assigned_to")])),
    _tpl("minimal-lead", "Minimal Lead Card", "Lead", "Minimal", "Quick Print", "Compact single-page lead sheet for sales handoff.", "#334155",
         _profile_html("Lead Summary", [("Name", "first_name"), ("Company", "organization_name"), ("Industry", "industry")], [("Email", "email"), ("Phone", "phone"), ("Owner", "lead_owner")]), header_bg="#ffffff"),
    _tpl("corporate-lead", "Corporate Lead Dossier", "Lead", "Corporate", "Executive Review", "Structured lead qualification sheet for management review.", "#1e3a8a",
         _profile_html("Lead Qualification", [("Series", "series"), ("Full Name", "full_name"), ("Qualification", "qualification_status"), ("Lead Type", "lead_type")], [("Email", "email"), ("Mobile", "mobile_no"), ("City", "city"), ("Country", "country")]), header_bg="#eff6ff"),

    # 2. Opportunity (3)
    _tpl("modern-opportunity", "Modern Opportunity Brief", "Opportunity", "Modern", "Deal Overview", "Deal summary with stage, probability, value, and items.", "#099268",
         _profile_html("Opportunity Brief", [("Title", "title"), ("Party", "lead_name"), ("Stage", "stage"), ("Deal Value", "deal_value")], [("Contact", "contact_person"), ("Email", "contact_email"), ("Probability %", "probability"), ("Closing Date", "closing_date")])),
    _tpl("professional-opportunity", "Professional Deal Proposal", "Opportunity", "Professional", "Sales Review", "Formal opportunity sheet with expected revenue and owner.", "#1d4ed8",
         _profile_html("Sales Opportunity", [("Series", "series"), ("Company", "company"), ("Type", "opportunity_type"), ("Deal Value", "deal_value")], [("Owner", "opportunity_owner"), ("Assigned To", "assigned_to"), ("Territory", "territory"), ("Currency", "currency")]), header_bg="#eff6ff"),
    _tpl("minimal-opportunity", "Minimal Opportunity Card", "Opportunity", "Minimal", "Pipeline Print", "Ink-saving opportunity snapshot.", "#475569",
         _profile_html("Opportunity", [("Title", "title"), ("Party", "lead_name"), ("Stage", "stage")], [("Phone", "contact_phone"), ("Closing Date", "closing_date"), ("Deal Value", "deal_value")]), header_bg="#ffffff"),

    # 3. Customer (3)
    _tpl("modern-customer", "Modern Customer Profile", "Customer", "Modern", "Account Summary", "Customer master sheet with tax ID and payment terms.", "#099268",
         _profile_html("Customer Profile", [("Customer Name", "customer_name"), ("Code", "customer_code"), ("Type", "customer_type"), ("Group", "customer_group")], [("Email", "email_id"), ("Mobile", "mobile_no"), ("Tax ID", "tax_registration_no"), ("Payment Terms", "payment_terms")])),
    _tpl("corporate-customer", "Corporate Account Sheet", "Customer", "Corporate", "KYC & Credit", "Formal customer KYC and credit limit summary.", "#0f172a",
         _profile_html("Customer Account", [("Name", "customer_name"), ("Territory", "territory"), ("Account Manager", "account_manager"), ("KYC Status", "kyc_status")], [("Currency", "currency"), ("Credit Limit", "credit_limit"), ("Credit Used", "credit_used"), ("Website", "website")]), header_bg="#f1f5f9"),
    _tpl("minimal-customer", "Minimal Customer Card", "Customer", "Minimal", "Contact Card", "Clean customer contact and billing reference.", "#334155",
         _profile_html("Customer", [("Name", "customer_name"), ("Code", "customer_code"), ("Group", "customer_group")], [("Email", "email_id"), ("Phone", "phone_no"), ("Payment Terms", "payment_terms")]), header_bg="#ffffff"),

    # 4. Quotation (4)
    _tpl("modern-quotation", "Modern Quotation", "Quotation", "Modern", "Client Proposal", "Teal-accented quotation with itemized table and tax summary.", "#099268",
         _trade_html("Quotation", "Customer", "customer", "date", "Valid Till", "valid_till")),
    _tpl("professional-quotation", "Professional Quotation", "Quotation", "Professional", "B2B Quote", "Structured corporate quotation with clear terms and totals.", "#1e40af",
         _trade_html("Quotation", "Customer", "customer", "date", "Valid Till", "valid_till"), header_bg="#eff6ff"),
    _tpl("minimal-quotation", "Minimal Quotation", "Quotation", "Minimal", "Quick Quote", "Lightweight monochrome quotation focused on readability.", "#334155",
         _trade_html("Quotation", "Customer", "customer", "date", "Valid Till", "valid_till", show_signature=False), header_bg="#ffffff"),
    _tpl("classic-quotation", "Classic Quotation", "Quotation", "Classic", "Formal Quote", "Traditional serif quotation layout with authorized signature.", "#7c2d12",
         _trade_html("Quotation", "Customer", "customer", "date", "Valid Till", "valid_till"), font="Georgia, serif", header_bg="#fff7ed"),

    # 5. Sales Order (3)
    _tpl("professional-sales-order", "Professional Sales Order", "Sales Order", "Professional", "Order Confirmation", "Standard sales order confirmation with delivery date.", "#1d4ed8",
         _trade_html("Sales Order", "Customer", "customer", "current_date", "Delivery Date", "delivery_date"), header_bg="#eff6ff"),
    _tpl("modern-sales-order", "Modern Sales Order", "Sales Order", "Modern", "Customer Order", "Modern emerald sales order layout.", "#059669",
         _trade_html("Sales Order", "Customer", "customer", "current_date", "Delivery Date", "delivery_date")),
    _tpl("minimal-sales-order", "Minimal Sales Order", "Sales Order", "Minimal", "Internal Order", "Compact sales order for warehouse/fulfillment.", "#334155",
         _trade_html("Sales Order", "Customer", "customer", "current_date", "Delivery Date", "delivery_date", show_signature=False), header_bg="#ffffff"),

    # 6. Sales Invoice (4)
    _tpl("modern-invoice", "Modern Invoice", "Sales Invoice", "Modern", "Tax Invoice", "Contemporary tax invoice with company Tax ID and totals.", "#099268",
         _trade_html("Tax Invoice", "Bill To", "customer", "date", "Due Date", "payment_due_date", extra_meta="<div><strong>Outstanding:</strong> {{ doc.outstanding_amount or 0 }}</div>")),
    _tpl("corporate-invoice", "Corporate Invoice", "Sales Invoice", "Corporate", "B2B Billing", "Executive navy invoice layout for B2B billing.", "#0f172a",
         _trade_html("Sales Invoice", "Bill To", "customer", "date", "Due Date", "payment_due_date"), header_bg="#f1f5f9"),
    _tpl("minimal-invoice", "Minimal Invoice", "Sales Invoice", "Minimal", "Fast Print", "Crisp, ink-saving invoice layout.", "#475569",
         _trade_html("Invoice", "Customer", "customer", "date", "Due Date", "payment_due_date", show_signature=False), header_bg="#ffffff"),
    _tpl("elegant-invoice", "Elegant Invoice", "Sales Invoice", "Elegant", "Client Billing", "Refined indigo-accented invoice with balanced whitespace.", "#4338ca",
         _trade_html("Sales Invoice", "Bill To", "customer", "date", "Due Date", "payment_due_date"), header_bg="#eef2ff"),

    # 7. Purchase Order (3)
    _tpl("corporate-purchase-order", "Corporate Purchase Order", "Purchase Order", "Corporate", "Vendor PO", "Formal supplier purchase order with tax and delivery details.", "#0f172a",
         _trade_html("Purchase Order", "Supplier", "supplier", "date", "Required By", "required_by"), header_bg="#f1f5f9"),
    _tpl("minimal-purchase-order", "Minimal Purchase Order", "Purchase Order", "Minimal", "Quick PO", "Clean, compact purchase order for vendor dispatch.", "#334155",
         _trade_html("Purchase Order", "Supplier", "supplier", "date", "Required By", "required_by", show_signature=False), header_bg="#ffffff"),
    _tpl("modern-purchase-order", "Modern Purchase Order", "Purchase Order", "Modern", "Procurement", "Teal-accented purchase order with warehouse target.", "#099268",
         _trade_html("Purchase Order", "Supplier", "supplier", "date", "Required By", "required_by", extra_meta="<div><strong>Warehouse:</strong> {{ doc.set_target_warehouse or '-' }}</div>")),

    # 8. Purchase Receipt (3)
    _tpl("logistics-purchase-receipt", "Logistics Purchase Receipt", "Purchase Receipt", "Logistics", "Goods Receipt", "Inbound goods receipt with PO reference and warehouse.", "#0369a1",
         _trade_html("Purchase Receipt", "Supplier", "supplier", "date", "PO Ref", "purchase_order", show_taxes=False), header_bg="#f0f9ff"),
    _tpl("modern-purchase-receipt", "Modern Purchase Receipt", "Purchase Receipt", "Modern", "Receiving Slip", "Clean receiving note with item quantities.", "#099268",
         _trade_html("Purchase Receipt", "Supplier", "supplier", "date", "PO Ref", "purchase_order", show_taxes=False)),
    _tpl("minimal-purchase-receipt", "Minimal Purchase Receipt", "Purchase Receipt", "Minimal", "Warehouse Copy", "Compact receiving slip for storekeeper.", "#334155",
         _trade_html("Purchase Receipt", "Supplier", "supplier", "date", "PO Ref", "purchase_order", show_taxes=False, show_totals=False), header_bg="#ffffff"),

    # 9. Purchase Invoice (3)
    _tpl("corporate-purchase-invoice", "Corporate Purchase Invoice", "Purchase Invoice", "Corporate", "AP Voucher", "Supplier invoice record with supplier invoice number.", "#0f172a",
         _trade_html("Purchase Invoice", "Supplier", "supplier", "date", "Due Date", "due_date", extra_meta="<div><strong>Supplier Inv:</strong> {{ doc.supplier_invoice_no or '-' }}</div>"), header_bg="#f1f5f9"),
    _tpl("financial-purchase-invoice", "Financial Purchase Invoice", "Purchase Invoice", "Financial Statement", "Audit Copy", "Accounting-focused purchase invoice with payment status.", "#1e40af",
         _trade_html("Purchase Invoice", "Supplier", "supplier", "date", "Due Date", "due_date"), header_bg="#eff6ff"),
    _tpl("minimal-purchase-invoice", "Minimal Purchase Invoice", "Purchase Invoice", "Minimal", "Quick Voucher", "Ink-saving supplier invoice summary.", "#475569",
         _trade_html("Purchase Invoice", "Supplier", "supplier", "date", "Due Date", "due_date", show_signature=False), header_bg="#ffffff"),

    # 10. Delivery Note (3)
    _tpl("professional-delivery-note", "Professional Delivery Note", "Delivery Note", "Professional", "Packing Slip", "Packing & delivery slip with item quantities.", "#0369a1",
         _trade_html("Delivery Note", "Customer", "customer", "date", "Sales Order", "sales_order", show_taxes=False, show_totals=False), header_bg="#f0f9ff"),
    _tpl("modern-delivery-note", "Modern Delivery Note", "Delivery Note", "Modern", "Dispatch Note", "Modern dispatch note for customer deliveries.", "#099268",
         _trade_html("Delivery Note", "Customer", "customer", "date", "Sales Order", "sales_order", show_taxes=False, show_totals=False)),
    _tpl("logistics-delivery-note", "Logistics Dispatch Slip", "Delivery Note", "Logistics", "Gate Pass", "Gate pass and receiver signature slip.", "#0f766e",
         _trade_html("Delivery Note", "Deliver To", "customer", "date", "Sales Order", "sales_order", show_taxes=False, show_totals=False), header_bg="#f0fdfa"),

    # 11. Supplier (3)
    _tpl("modern-supplier", "Modern Supplier Profile", "Supplier", "Modern", "Vendor Profile", "Supplier master sheet with contact and type.", "#099268",
         _profile_html("Supplier Profile", [("Supplier Name", "supplier_name"), ("Code", "supplier_code"), ("Type", "supplier_type"), ("Group", "supplier_group")], [("Primary Contact", "primary_contact"), ("Email", "email"), ("Mobile", "mobile_number"), ("Territory", "territory")])),
    _tpl("corporate-supplier", "Corporate Vendor Sheet", "Supplier", "Corporate", "Procurement", "Formal vendor registration summary.", "#0f172a",
         _profile_html("Vendor Registration", [("Legal Name", "legal_name"), ("Supplier Name", "supplier_name"), ("Assigned Buyer", "assigned_buyer")], [("Email", "email"), ("Mobile", "mobile_number"), ("Status", "status")]), header_bg="#f1f5f9"),
    _tpl("minimal-supplier", "Minimal Supplier Card", "Supplier", "Minimal", "Contact Card", "Compact supplier contact card.", "#334155",
         _profile_html("Supplier", [("Name", "supplier_name"), ("Code", "supplier_code")], [("Email", "email"), ("Mobile", "mobile_number")]), header_bg="#ffffff"),

    # 12. Payment Entry (3)
    _tpl("financial-payment-entry", "Financial Payment Voucher", "Payment Entry", "Financial Statement", "Payment Receipt", "Official payment receipt/voucher with party and accounts.", "#1e40af",
         _profile_html("Payment Voucher", [("Series", "series"), ("Payment Type", "payment_type"), ("Posting Date", "posting_date"), ("Mode", "mode_of_payment")], [("Party Type", "party_type"), ("Party", "party_name"), ("Paid From", "account_paid_from"), ("Paid To", "account_paid_to")]), header_bg="#eff6ff"),
    _tpl("modern-payment-entry", "Modern Payment Receipt", "Payment Entry", "Modern", "Client Receipt", "Clean payment confirmation slip.", "#099268",
         _profile_html("Payment Receipt", [("Voucher No", "series"), ("Date", "posting_date"), ("Mode", "mode_of_payment")], [("Party", "party_name"), ("Paid To", "account_paid_to")])),
    _tpl("minimal-payment-entry", "Minimal Payment Slip", "Payment Entry", "Minimal", "Quick Slip", "Compact payment entry printout.", "#334155",
         _profile_html("Payment Entry", [("No", "series"), ("Type", "payment_type")], [("Party", "party_name"), ("Date", "posting_date")]), header_bg="#ffffff"),
]


def get_template_counts_by_doctype() -> Dict[str, int]:
    counts: Dict[str, int] = {}
    for t in SYSTEM_TEMPLATES:
        dt = t["doc_type"]
        counts[dt] = counts.get(dt, 0) + 1
    return counts


def list_templates(doctype: Optional[str] = None, category: Optional[str] = None, search: Optional[str] = None) -> List[Dict[str, Any]]:
    results = SYSTEM_TEMPLATES
    if doctype:
        dt_low = doctype.strip().lower()
        results = [t for t in results if t["doc_type"].lower() == dt_low]
    if category and category.lower() != "all":
        cat_low = category.strip().lower()
        results = [t for t in results if t["category"].lower() == cat_low]
    if search:
        q = search.strip().lower()
        results = [
            t for t in results
            if q in t["name"].lower() or q in t["description"].lower() or q in t["category"].lower() or q in t.get("purpose", "").lower()
        ]
    return results


def get_template_by_id(template_id: str) -> Optional[Dict[str, Any]]:
    for t in SYSTEM_TEMPLATES:
        if t["template_id"] == template_id:
            return t
    return None
