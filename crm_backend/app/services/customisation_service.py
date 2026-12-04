import os
import json
import re
import copy
from typing import Any, Dict, List, Optional
from sqlalchemy import inspect, func
from sqlalchemy.orm import Session
from app import models

KNOWN_ACRONYMS = {
    "hsn_sac_code": "HSN/SAC Code",
    "sku": "SKU",
    "qr_code": "QR Code",
    "barcode": "Primary Barcode",
    "barcode_type": "Primary Barcode Type",
    "tags": "Tags / Keywords",
    "end_of_life": "End of Life",
    "gstin": "GSTIN",
    "vat": "VAT",
    "trn": "TRN",
    "pan": "PAN",
    "uom": "UOM",
    "id": "ID",
    "tc_name": "Terms",
    "term_details": "Terms and Conditions Details",
    "series": "Naming Series",
    "quotation_to": "Quotation To",
    "customer": "Customer Name",
    "valid_till": "Valid Till",
    "order_type": "Order Type",
    "exchange_rate": "Exchange Rate",
    "scan_barcode": "Scan Barcode",
    "tax_category": "Tax Category",
    "shipping_rule": "Shipping Rule",
    "incoterm": "Incoterm",
    "tax_template": "Sales Taxes Template",
    "disable_rounded_total": "Rounding",
    "net_total": "Net Total",
    "total_taxes": "Total Taxes",
    "grand_total": "Grand Total",
    "in_words": "In Words",
    "apply_discount_on": "Apply Discount On",
    "coupon_code": "Coupon Code",
    "additional_discount_percentage": "Additional Discount %",
    "additional_discount_amount": "Additional Discount Amount",
    "discount_amount": "Additional Discount Amount",
    "referral_sales_partner": "Referral Sales Partner",
    "payment_terms_template": "Payment Terms Template",
    "lost_reasons": "Lost Reasons",
    "competitors": "Competitors",
    "abbr": "Abbreviation",
    "supplier_quotation": "Supplier Quotation"
}

def format_field_label(name: str) -> str:
    """Convert snake_case to Title Case preserving known acronyms and bespoke names."""
    if not name:
        return ""
    clean = name.strip().lower()
    if clean in KNOWN_ACRONYMS:
        return KNOWN_ACRONYMS[clean]
    return " ".join(word.capitalize() for word in name.split("_"))


def normalize_doctype_name(doctype: str) -> str:
    """Normalize doctype string for matching across conventions."""
    if not doctype:
        return ""
    return doctype.strip().replace(" ", "").lower()


# Common alias map
DOCTYPE_ALIASES = {
    "item": "itemmaster",
    "items": "itemmaster",
    "itemmaster": "itemmaster",
    "customer": "customer",
    "salesorder": "salesorder",
    "sales_order": "salesorder",
    "salesinvoice": "salesinvoice",
    "sales_invoice": "salesinvoice",
    "lead": "lead",
    "opportunity": "opportunity",
    "quotation": "quotation",
    "purchaseorder": "purchaseorder",
    "purchase_order": "purchaseorder",
    "purchaseinvoice": "purchaseinvoice",
    "purchase_invoice": "purchaseinvoice",
    "purchasereceipt": "purchasereceipt",
    "purchase_receipt": "purchasereceipt",
    "deliverynote": "deliverynote",
    "delivery_note": "deliverynote",
    "supplier": "supplier",
    "company": "company",
    "costcenter": "costcenter",
    "cost_center": "costcenter",
    "costcenters": "costcenter",
    "cost_centers": "costcenter",
    "user": "user",
    "users": "user",
    "supplierquotation": "supplierquotation",
    "supplier_quotation": "supplierquotation",
    "salesinvoiceitem": "itemtabledetails",
    "paymentschedule": "quotationpaymentschedule",
    "paymentscheduletable": "quotationpaymentschedule",
    "salestaxesandcharges": "quotationtax",
    "salestaxesandchargestable": "quotationtax",
    "deliverynoteitem": "deliverynoteitem",
    "delivery_note_item": "deliverynoteitem",
    "deliverynotetax": "deliverynotetax",
    "delivery_note_tax": "deliverynotetax",
    "deliverynotetaxes": "deliverynotetax",
    "delivery_note_taxes": "deliverynotetax",
    "purchasereceiptitem": "purchasereceiptitem",
    "purchase_receipt_item": "purchasereceiptitem",
    "purchasereceipttax": "purchasereceipttax",
    "purchase_receipt_tax": "purchasereceipttax",
    "purchasereceipttaxes": "purchasereceipttax",
    "purchase_receipt_taxes": "purchasereceipttax",
    "purchaseinvoiceitem": "purchaseinvoiceitem",
    "purchase_invoice_item": "purchaseinvoiceitem",
    "purchaseinvoicetax": "purchaseinvoicetax",
    "purchase_invoice_tax": "purchaseinvoicetax",
    "purchaseinvoicetaxes": "purchaseinvoicetax",
    "purchase_invoice_taxes": "purchaseinvoicetax",
    "paymententry": "paymententry",
    "payment_entry": "paymententry",
    "paymententries": "paymententry",
    "payment_entries": "paymententry",
    "salesperson": "salesperson",
    "sales_person": "salesperson",
    "sales person": "salesperson",
    "salespersons": "salesperson",
    "sales_persons": "salesperson",
    "territory": "territory",
    "territories": "territory",
    "materialrequest": "materialrequest",
    "material_request": "materialrequest",
    "material request": "materialrequest",
    "materialrequests": "materialrequest",
    "material_requests": "materialrequest",
    "suppliergroup": "suppliergroup",
    "supplier_group": "suppliergroup",
    "supplier group": "suppliergroup",
    "suppliergroups": "suppliergroup",
    "supplier_groups": "suppliergroup",
    "itemgroup": "itemgroup",
    "item_group": "itemgroup",
    "item group": "itemgroup",
    "itemgroups": "itemgroup",
    "item_groups": "itemgroup",
    "warehouse": "warehouse",
    "warehouses": "warehouse",
    "stockentry": "stockentry",
    "stock_entry": "stockentry",
    "stock entry": "stockentry",
    "stockentries": "stockentry",
    "stock_entries": "stockentry",
    "stockreconciliation": "stockreconciliation",
    "stock_reconciliation": "stockreconciliation",
    "stock reconciliation": "stockreconciliation",
    "stockreconciliations": "stockreconciliation",
    "stock_reconciliations": "stockreconciliation",
    "uom": "uommaster",
    "uoms": "uommaster",
    "uommaster": "uommaster",
    "uom_master": "uommaster",
    "uom master": "uommaster",
    "pricelist": "pricelist",
    "price_list": "pricelist",
    "price list": "pricelist",
    "pricelists": "pricelist",
    "price_lists": "pricelist",
    "account": "account",
    "accounts": "account",
    "accountmaster": "account",
    "account_master": "account",
    "account master": "account",
    "journalentry": "journalentry",
    "journal_entry": "journalentry",
    "journal entry": "journalentry",
    "journalentries": "journalentry",
    "journal_entries": "journalentry",
    "project": "project",
    "projects": "project",
    "employee": "employee",
    "employees": "employee",
    "employeemaster": "employee",
    "address": "address",
    "addresses": "address",
    "addressmaster": "address",
    "address_master": "address",
    "modeofpayment": "mode_of_payment",
    "mode_of_payment": "mode_of_payment",
    "mode of payment": "mode_of_payment",
    "modeofpayments": "mode_of_payment",
    "modesofpayment": "mode_of_payment",
    "campaign": "campaign",
    "campaigns": "campaign",
    "campaignmaster": "campaign",
    "campaign_master": "campaign"
}


def find_sqlalchemy_model(doctype: str):
    """
    Finds the SQLAlchemy model class for a given DocType name.
    Handles space-separated names (e.g. 'Sales Order' -> 'SalesOrder'),
    lower-cased variants, and common aliases.
    """
    clean_target = normalize_doctype_name(doctype)
    if not clean_target:
        return None

    resolved_target = DOCTYPE_ALIASES.get(clean_target, clean_target)

    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
            clean_model = name.lower()
            if clean_model.endswith("db"):
                clean_model = clean_model[:-2]

            clean_targets = {clean_target, resolved_target}
            if clean_target.endswith("taxes"):
                clean_targets.add(clean_target[:-2])
            elif clean_target.endswith("s"):
                clean_targets.add(clean_target[:-1])

            if clean_model in clean_targets:
                return obj

    return None


# Restrict reflected columns for specific models to avoid noisy internal fields
UI_FIELDS_MAP = {
    "ItemMaster": {
        # 1. Basic Info (Tab 1 - 35 fields)
        "item_code", "item_name", "alternate_name", "item_group_id", "brand",
        "model_number", "hsn_sac_code", "barcode_type", "barcode", "qr_code",
        "sku", "tags", "status", "end_of_life", "is_stock_item", "is_service_item",
        "is_asset_item", "is_manufactured_item", "is_subcontracted_item", "is_fixed_asset",
        "has_batch_no", "has_serial_no", "has_expiry_date", "warranty_tracking",
        "disabled", "maintain_stock", "has_variants", "allow_alternative_item",
        "is_zero_rated", "is_exempt", "opening_stock", "valuation_rate",
        "standard_rate", "description", "image",
        
        # 2. Inventory (Tab 2 - 15 fields)
        "stock_uom_id", "valuation_method", "allow_negative_stock", "allow_fractional_qty",
        "decimal_precision", "reorder_level", "reorder_qty", "safety_stock",
        "lead_time_days", "shelf_life_in_days", "warranty_days",
        "default_warehouse", "default_purchase_warehouse", "default_sales_warehouse",
        "transit_warehouse",

        # 3. Purchasing (Tab 3 - 10 fields)
        "purchase_uom_id", "preferred_supplier", "min_order_qty", "max_order_qty",
        "purchase_lead_time", "last_purchase_rate", "allow_purchase",
        "is_customer_provided_item", "delivered_by_supplier", "country_of_origin",

        # 4. Sales (Tab 4 - 6 fields)
        "sales_uom_id", "selling_price", "min_selling_price", "max_discount",
        "allow_sales", "grant_commission",

        # 5. Pricing (Tab 5 - 5 fields)
        "purchase_price", "wholesale_price", "retail_price", "distributor_price", "currency",

        # 6. Tax (Tab 6 - 5 fields)
        "tax_category_id", "gst_rate", "cgst", "sgst", "igst",

        # 7. Manufacturing (Tab 7 - 9 fields)
        "default_bom", "routing", "production_uom_id",
        "scrap_percentage", "yield_percentage", "make_to_stock", "make_to_order",
        "include_item_in_manufacturing", "supply_raw_materials_for_purchase",

        # 8. Quality (Tab 8 - 3 fields)
        "quality_inspection_required", "incoming_inspection", "outgoing_inspection",

        # 9. Accounting (Tab 9 - 7 fields)
        "enable_deferred_expense", "enable_deferred_revenue", "income_account",
        "expense_account", "inventory_account", "cost_center", "standard_cost"
    },
    "Customer": {
        # 1. Organization Information (Step 1)
        "customer_name", "customer_type", "customer_group", "territory", "customer_since",
        # 2. Address & Contact (Step 2)
        "primary_contact_number", "salutation", "gender", "customer_primary_address", "primary_address", "customer_primary_contact",
        # 3. Tax & Legal (Step 3)
        "tax_category", "tax_registration_no", "trade_license_no", "trade_license_issued", "trade_license_expiry", "is_tax_payer",
        # 4. Financial (Step 4)
        "currency", "price_list", "payment_terms", "credit_limit",
        # 5. CRM & Sales (Step 5)
        "lead_source", "sales_stage", "sales_person", "account_manager", "campaign", "annual_revenue", "employee_count",
        # 7. Internal Controls (Step 7)
        "disabled", "is_frozen", "is_internal_customer", "freeze_reason", "notes"
    },
    "Lead": {
        "series", "salutation", "first_name", "middle_name", "last_name", "gender",
        "status", "job_title", "lead_owner", "assigned_to", "lead_type", "request_type",
        "source", "lead_category", "date", "next_follow_up", "estimated_value",
        "email", "country_code", "mobile_no", "phone", "phone_ext", "whatsapp_code", "whatsapp",
        "website", "primary_contact_code", "primary_contact_number", "primary_contact",
        "organization_name", "annual_revenue", "territory", "no_of_employees", "industry",
        "fax", "market_segment", "currency", "address_line_1", "address_line_2", "landmark",
        "city", "state_province", "country", "postal_code", "address_type",
        "qualification_status", "qualified_by", "qualified_on", "company", "campaign_name",
        "print_language", "disabled", "unsubscribed", "blog_subscriber"
    },
    "Opportunity": {
        "series", "opportunity_from", "lead_id", "lead_name", "title", "company", "status",
        "contact_person", "job_title", "contact_email", "contact_phone", "primary_contact_number",
        "alternative_number", "whatsapp", "territory", "currency", "probability", "deal_value",
        "closing_date", "source", "opportunity_type", "opportunity_owner", "assigned_to",
        "no_of_employees", "industry", "annual_revenue", "market_segment", "website",
        "city", "state_province", "country", "stage", "print_language", "opportunity_date", "tags"
    },
    "Quotation": {
        "series", "date", "order_type", "quotation_to", "valid_till", "customer",
        "scan_barcode", "tax_category", "shipping_rule", "incoterm", "tax_template",
        "disable_rounded_total", "currency", "price_list", "exchange_rate", "base_currency",
        "base_amount", "ignore_pricing_rule", "total_qty", "net_total", "total_taxes",
        "grand_total", "apply_additional_discount_on", "additional_discount_percentage",
        "additional_discount_amount", "coupon_code", "referral_sales_partner",
        "payment_terms_template", "terms", "status", "opportunity", "territory", "supplier_quotation"
    },
    "SalesOrder": {
        "series", "current_date", "delivery_date", "order_type", "customer", "customer_address",
        "contact_person", "territory", "shipping_address_name", "dispatch_address_name",
        "currency", "exchange_rate", "base_currency", "base_amount", "price_list",
        "cost_center", "project", "mode_of_payment", "tax_category", "sales_taxes_template",
        "scan_barcode", "total_quantity", "subtotal", "total_taxes", "net_total", "grand_total",
        "advance_paid", "additional_discount_on", "additional_discount_percent",
        "additional_discount_amount", "coupon_code", "payment_terms", "tc_name", "source", "campaign"
    },
    "SalesInvoice": {
        "series", "date", "posting_time", "edit_posting_date", "payment_due_date",
        "customer", "customer_address", "contact_person", "territory", "shipping_address_name",
        "dispatch_address_name", "sales_order", "delivery_note", "currency", "exchange_rate",
        "base_currency", "base_amount", "price_list", "cost_center", "project", "debit_to",
        "is_opening_entry", "scan_barcode", "update_stock", "total_quantity", "total_aed",
        "tax_category", "shipping_rule", "incoterm", "sales_taxes_template", "total_taxes",
        "grand_total", "rounding_adjustment", "rounded_total", "total_advance", "outstanding_amount",
        "apply_additional_discount_on", "additional_discount_percentage", "additional_discount_amount",
        "is_cash_or_non_trade", "coupon_code", "payment_terms", "tc_name"
    },
    "PurchaseOrder": {
        "series", "date", "posting_time", "supplier", "required_by", "apply_tax_withholding_amount",
        "is_subcontracted", "cost_center", "project", "scan_barcode", "set_target_warehouse",
        "currency", "exchange_rate", "base_currency", "base_amount", "price_list",
        "tax_category", "shipping_rule", "incoterm", "purchase_taxes_and_charges_template",
        "total_taxes_and_charges", "grand_total", "disable_rounded_total", "advance_paid",
        "payment_terms", "tc_name", "permit_number", "status"
    },
    "PurchaseInvoice": {
        "series", "date", "posting_time", "supplier", "purchase_order", "due_date",
        "supplier_invoice_no", "supplier_invoice_date", "cost_center", "project",
        "currency", "exchange_rate", "base_currency", "base_amount", "price_list",
        "update_stock", "is_subcontracted", "tax_category", "shipping_rule", "incoterm",
        "purchase_taxes_and_charges_template", "total_taxes_and_charges", "grand_total",
        "status", "payment_terms", "tc_name", "supplier_address", "contact_person", "territory"
    },
    "PurchaseReceipt": {
        "series", "date", "posting_time", "supplier", "purchase_order", "required_by",
        "cost_center", "project", "scan_barcode", "set_target_warehouse",
        "currency", "exchange_rate", "base_currency", "base_amount", "price_list",
        "tax_category", "shipping_rule", "incoterm", "purchase_taxes_and_charges_template",
        "total_taxes_and_charges", "grand_total", "advance_paid", "payment_terms", "tc_name", "status"
    },
    "DeliveryNote": {
        "series", "date", "posting_time", "customer", "sales_order", "customer_address",
        "contact_person", "territory", "shipping_address_name", "dispatch_address_name",
        "cost_center", "project", "currency", "exchange_rate", "base_currency", "base_amount",
        "price_list", "tax_category", "sales_taxes_template", "scan_barcode",
        "set_source_warehouse", "total_quantity", "subtotal", "total_taxes", "net_total",
        "grand_total", "additional_discount_on", "additional_discount_percent",
        "additional_discount_amount", "coupon_code", "tc_name", "is_return"
    },
    "Supplier": {
        "supplier_name", "legal_name", "supplier_type", "supplier_group", "territory",
        "status", "supplier_since", "assigned_buyer", "primary_contact", "mobile_number",
        "alt_number", "email", "whatsapp", "website", "trn_vat_number", "trade_license_no",
        "trade_license_expiry", "tax_category", "currency", "payment_terms", "credit_limit",
        "is_disabled", "is_frozen", "freeze_reason", "internal_notes"
    },
    "SupplierQuotation": {
        "series", "date", "valid_till", "quotation_number", "supplier", "supplier_address",
        "customer_address", "shipping_address_name", "dispatch_address_name", "cost_center",
        "project", "currency", "exchange_rate", "base_currency", "base_amount", "price_list",
        "total_quantity", "subtotal", "total_taxes", "grand_total",
        "additional_discount_percentage", "additional_discount_amount", "payment_terms",
        "tc_name", "status"
    },
    "Company": {
        "company_name", "abbr", "default_currency", "country",
        "domain", "default_letter_head", "default_holiday_list", "registration_details",
        "is_group", "parent_company_id", "tax_id", "date_of_establishment",
        "lead_distribution_type", "allow_lead_distribution",
        "company_size", "industry", "business_model", "company_website"
    },
    "User": {
        "email", "mobile", "language", "first_name", "middle_name", "last_name",
        "timezone", "role", "employee_type", "region", "country", "location",
        "designation", "is_active", "enabled", "password", "confirm_password", "send_welcome_email",
        "phone", "gender", "birth_date"
    },
    "SalesPerson": {
        "sales_person_name", "employee_id", "parent_sales_person_name", "parent_sales_person_id",
        "cost_centre", "commission_rate", "user_id", "is_group", "enabled", "targets"
    },
    "Territory": {
        "territory_name", "parent_territory", "is_group", "territory_manager", "country", "targets"
    },
    "MaterialRequest": {
        "series", "transaction_date", "purpose", "required_by", "customer", "price_list",
        "scan_barcode", "set_target_warehouse", "set_source_warehouse", "items", "terms", "terms_and_conditions_content", "company", "status"
    },
    "SupplierGroup": {
        "supplier_group_name", "parent_supplier_group", "default_payment_terms", "is_group"
    },
    "ItemGroup": {
        "name", "parent_group_id", "is_group", "is_active", "description", "defaults", "taxes"
    },
    "Warehouse": {
        "warehouse_name", "company", "is_group", "disabled", "is_rejected_warehouse",
        "warehouse_type", "parent_warehouse", "default_in_transit_warehouse", "account",
        "customer", "email_id", "phone_no", "mobile_no",
        "address_line_1", "address_line_2", "city", "state", "pin"
    }
}

SELECT_OPTIONS_MAP = {
    "customer_type": "Company\nIndividual",
    "salutation": "Mr\nMs\nMrs\nDr\nProf",
    "gender": "Male\nFemale\nOther",
    "status": "Active\nInactive\nDraft\nSubmitted\nCancelled",
    "stage": "Prospecting\nQualification\nNeeds Analysis\nValue Proposition\nIdentifying Decision Makers\nPerception Analysis\nProposal/Price Quote\nNegotiation/Review\nClosed Won\nClosed Lost",
    "lead_type": "Client\nChannel Partner\nConsultant",
    "request_type": "Product Enquiry\nRequest for Information\nSuggestions\nOther",
    "source": "Existing Customer\nReference\nAdvertisement\nCold Calling\nExhibition\nCampaign\nWebsite\nOther",
    "opportunity_from": "Lead\nCustomer",
    "order_type": "Sales\nMaintenance\nShopping Cart",
    "supplier_type": "Company\nIndividual",
    "address_type": "Billing\nShipping\nOffice\nPersonal\nPlant\nPostal\nShop\nSubsidiary\nWarehouse\nOther",
    "market_segment": "Lower Income\nMedium Income\nHigh Income",
    "tax_category": "Standard\nZero Rated\nExempt\nOut of Scope",
    "currency": "AED\nUSD\nEUR\nGBP\nINR\nSAR"
}

DOC_TYPES_WITH_CUSTOM_FIELDS_COLUMN = {
    "customer", "supplier", "supplierquotation", "salesorder", "salesinvoice", "lead", "opportunity", "quotation",
    "deliverynote", "salesreturn", "purchaseorder", "purchaseinvoice", "purchasereceipt", "company", "user",
    "paymententry", "payment_entry", "paymententries", "payment_entries",
    "salesperson", "sales_person", "sales person", "salespersons", "sales_persons",
    "territory", "territories",
    "materialrequest", "material_request", "material request", "materialrequests", "material_requests",
    "suppliergroup", "supplier_group", "supplier group", "suppliergroups", "supplier_groups",
    "itemgroup", "item_group", "item group", "itemgroups", "item_groups",
    "warehouse", "warehouses",
    "stockentry", "stock_entry", "stock entry", "stockentries", "stock_entries",
    "stockreconciliation", "stock_reconciliation", "stock reconciliation", "stockreconciliations", "stock_reconciliations",
    "uom", "uoms", "uommaster", "uom_master", "uom master",
    "pricelist", "price_list", "price list", "pricelists", "price_lists",
    "account", "accounts", "accountmaster", "account_master", "account master",
    "journalentry", "journal_entry", "journal entry", "journalentries", "journal_entries",
    "project", "projects",
    "employee", "employees", "employeemaster",
    "address", "addresses", "addressmaster", "address_master",
    "modeofpayment", "mode_of_payment", "mode of payment", "modeofpayments", "modesofpayment",
    "campaign", "campaigns", "campaignmaster", "campaign_master"
}


def extract_standard_fields(model_class) -> List[Dict[str, Any]]:
    """Reflect SQLAlchemy columns into UI-friendly standard field definitions."""
    if not model_class:
        return []

    try:
        mapper = inspect(model_class)
    except Exception:
        return []

    standard_fields = []
    class_name = model_class.__name__
    filter_set = UI_FIELDS_MAP.get(class_name)

    if class_name == "PaymentEntry":
        return [
            {"fieldname": "series", "label": "Series", "fieldtype": "Data", "reqd": 1, "read_only": 0},
            {"fieldname": "posting_date", "label": "Posting Date", "fieldtype": "Date", "reqd": 1, "read_only": 0},
            {"fieldname": "payment_type", "label": "Payment Type", "fieldtype": "Select", "options": "Receive\nPay\nInternal Transfer", "reqd": 1, "read_only": 0},
            {"fieldname": "mode_of_payment", "label": "Mode of Payment", "fieldtype": "Link", "reqd": 0, "read_only": 0},
            {"fieldname": "party_type", "label": "Party Type", "fieldtype": "Select", "options": "Customer\nSupplier\nEmployee", "reqd": 0, "read_only": 0},
            {"fieldname": "company_bank_account", "label": "Company Bank Account", "fieldtype": "Link", "reqd": 0, "read_only": 0},
            {"fieldname": "party", "label": "Party", "fieldtype": "Dynamic Link", "reqd": 0, "read_only": 0},
            {"fieldname": "party_bank_account", "label": "Party Bank Account", "fieldtype": "Link", "reqd": 0, "read_only": 0},
            {"fieldname": "party_name", "label": "Party Name", "fieldtype": "Data", "reqd": 0, "read_only": 1},
            {"fieldname": "contact", "label": "Contact", "fieldtype": "Link", "reqd": 0, "read_only": 0},
            {"fieldname": "party_balance", "label": "Party Balance", "fieldtype": "Currency", "reqd": 0, "read_only": 0},
            {"fieldname": "account_paid_from", "label": "Account Paid From", "fieldtype": "Link", "reqd": 1, "read_only": 0},
            {"fieldname": "account_currency", "label": "Account Currency", "fieldtype": "Data", "reqd": 0, "read_only": 0},
            {"fieldname": "account_balance", "label": "Account Balance", "fieldtype": "Currency", "reqd": 0, "read_only": 0},
            {"fieldname": "account_paid_to", "label": "Account Paid To", "fieldtype": "Link", "reqd": 1, "read_only": 0},
            {"fieldname": "sales_taxes_template", "label": "Sales Taxes and Charges Template", "fieldtype": "Link", "reqd": 0, "read_only": 0},
            {"fieldname": "purchase_taxes_template", "label": "Purchase Taxes and Charges Template", "fieldtype": "Link", "reqd": 0, "read_only": 0},
            {"fieldname": "apply_tax_withholding", "label": "Apply Tax Withholding Amount", "fieldtype": "Check", "reqd": 0, "read_only": 0},
            {"fieldname": "advance_taxes", "label": "Advance Taxes and Charges", "fieldtype": "Table", "reqd": 0, "read_only": 0},
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "reqd": 0, "read_only": 0},
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "reqd": 0, "read_only": 0},
        ]

    if class_name in ["CostCenter", "OldCostCenter"]:
        return [
            {
                "fieldname": "cost_center_name",
                "label": "Cost Center Name",
                "fieldtype": "Data",
                "is_custom": False,
                "required": True,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "e.g., Marketing, R&D, Admin"
            },
            {
                "fieldname": "cost_center_number",
                "label": "Cost Center Number",
                "fieldtype": "Data",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Optional unique identifier"
            },
            {
                "fieldname": "is_group",
                "label": "Is Group",
                "fieldtype": "Check",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": False
            },
            {
                "fieldname": "disabled",
                "label": "Disabled",
                "fieldtype": "Check",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": False
            },
            {
                "fieldname": "parent_cost_center_id",
                "label": "Parent Cost Center",
                "fieldtype": "Link",
                "options": "Cost Center",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select parent cost center..."
            },
            {
                "fieldname": "company_id",
                "label": "Company",
                "fieldtype": "Link",
                "options": "Company",
                "is_custom": False,
                "required": True,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select company..."
            }
        ]

    if class_name in ["SalesPerson", "SalesPersonDB"]:
        return [
            {
                "fieldname": "sales_person_name",
                "label": "Sales Person Name",
                "fieldtype": "Data",
                "is_custom": False,
                "required": True,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "e.g. John Doe, East Coast Lead"
            },
            {
                "fieldname": "employee_id",
                "label": "Employee",
                "fieldtype": "Link",
                "options": "Employee",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select Employee"
            },
            {
                "fieldname": "parent_sales_person_name",
                "label": "Parent Sales Person",
                "fieldtype": "Link",
                "options": "Sales Person",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select Parent Sales Person"
            },
            {
                "fieldname": "cost_centre",
                "label": "Cost Centre",
                "fieldtype": "Link",
                "options": "Cost Center",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select Cost Centre"
            },
            {
                "fieldname": "commission_rate",
                "label": "Commission Rate (%)",
                "fieldtype": "Float",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": 0.0,
                "placeholder": "0"
            },
            {
                "fieldname": "user_id",
                "label": "User",
                "fieldtype": "Link",
                "options": "User",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select User"
            },
            {
                "fieldname": "is_group",
                "label": "Is Group",
                "fieldtype": "Check",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": False
            },
            {
                "fieldname": "enabled",
                "label": "Enabled",
                "fieldtype": "Check",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": True
            },
            {
                "fieldname": "targets",
                "label": "Targets",
                "fieldtype": "Table",
                "options": "Sales Person Target",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False
            }
        ]

    if class_name in ["Territory", "TerritoryDB"]:
        return [
            {
                "fieldname": "territory_name",
                "label": "Territory Identifier",
                "fieldtype": "Data",
                "is_custom": False,
                "required": True,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "e.g., North America, Western Europe, Kerala South"
            },
            {
                "fieldname": "country",
                "label": "Country",
                "fieldtype": "Link",
                "options": "Country",
                "is_custom": False,
                "required": True,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select Country..."
            },
            {
                "fieldname": "territory_manager",
                "label": "Territory Manager",
                "fieldtype": "Data",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Lead Manager Name or Email"
            },
            {
                "fieldname": "parent_territory",
                "label": "Parent Territory",
                "fieldtype": "Link",
                "options": "Territory",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Top Level (Global Root)"
            },
            {
                "fieldname": "is_group",
                "label": "Group Territory",
                "fieldtype": "Check",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": False
            },
            {
                "fieldname": "targets",
                "label": "Targets",
                "fieldtype": "Table",
                "options": "Territory Target",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False
            }
        ]

    if class_name in ["MaterialRequest", "MaterialRequestDB"]:
        return [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "transaction_date", "label": "Transaction Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "purpose", "label": "Purpose", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Purchase\nMaterial Transfer\nMaterial Issue\nManufacture\nCustomer Provided"},
            {"fieldname": "required_by", "label": "Required By", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link", "options": "Customer", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "options": "Price List", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "set_target_warehouse", "label": "Set Target Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "set_source_warehouse", "label": "Set Source Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "items", "label": "Items", "fieldtype": "Table", "options": "Material Request Item", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "terms", "label": "Terms Template", "fieldtype": "Link", "options": "Terms and Conditions", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "terms_and_conditions_content", "label": "Terms and Conditions Details", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False},
        ]

    if class_name in ["SupplierGroup", "SupplierGroupDB"]:
        return [
            {"fieldname": "supplier_group_name", "label": "Supplier Group Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "parent_supplier_group", "label": "Parent Supplier Group", "fieldtype": "Link", "options": "Supplier Group", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_payment_terms", "label": "Default Payment Terms Template", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Is Group", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]

    if class_name in ["ItemGroup", "ItemGroupDB"]:
        return [
            {"fieldname": "name", "label": "Item Group Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "parent_group_id", "label": "Parent Item Group", "fieldtype": "Link", "options": "Item Group", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Group Node (Folder)", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_active", "label": "Is Active", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "description", "label": "Description", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "defaults", "label": "Defaults", "fieldtype": "Table", "options": "Item Group Default", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "taxes", "label": "Item Tax", "fieldtype": "Table", "options": "Item Group Tax", "required": False, "read_only": False, "is_custom": False},
        ]

    if class_name in ["Warehouse", "WarehouseDB"]:
        return [
            {"fieldname": "warehouse_name", "label": "Warehouse Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "company", "label": "Company", "fieldtype": "Link", "options": "Company", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Is Group", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "disabled", "label": "Disabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_rejected_warehouse", "label": "Is Rejected Warehouse", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "warehouse_type", "label": "Warehouse Type", "fieldtype": "Link", "options": "Warehouse Type", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "parent_warehouse", "label": "Parent Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_in_transit_warehouse", "label": "Default In-Transit Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "account", "label": "Account", "fieldtype": "Link", "options": "Account", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link", "options": "Customer", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "phone_no", "label": "Phone No", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "mobile_no", "label": "Mobile No", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "email_id", "label": "Email Address", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "address_line_1", "label": "Address Line 1", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "address_line_2", "label": "Address Line 2", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "city", "label": "City", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "state", "label": "State", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "pin", "label": "PIN / Postal Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]

    for column in mapper.columns:
        col_name = column.name

        # Skip internal system columns
        if col_name in ['id', 'created_at', 'updated_at', 'company_id', 'custom_fields']:
            continue

        if filter_set and col_name not in filter_set:
            continue

        col_type = str(column.type).lower()
        fieldtype = "Data"
        if "string" in col_type or "varchar" in col_type:
            fieldtype = "Data"
        elif "integer" in col_type:
            fieldtype = "Int"
        elif "float" in col_type or "numeric" in col_type or "decimal" in col_type:
            fieldtype = "Currency" if any(w in col_name for w in ["revenue", "amount", "total", "rate", "price"]) else "Float"
        elif "boolean" in col_type:
            fieldtype = "Check"
        elif "date" in col_type and "datetime" not in col_type:
            fieldtype = "Date"
        elif "datetime" in col_type or "timestamp" in col_type:
            fieldtype = "Datetime"
        elif "text" in col_type or "json" in col_type:
            fieldtype = "Text Editor" if "description" in col_name or "content" in col_name else "Text"

        options = None
        label = format_field_label(col_name)

        # Detect Foreign Keys and map to Link
        if column.foreign_keys:
            fieldtype = "Link"
            if label.endswith(" Id"):
                label = label[:-3]
            try:
                fk = list(column.foreign_keys)[0]
                options = fk.column.table.name
            except Exception:
                options = None

        # Check SELECT_OPTIONS_MAP
        if col_name in SELECT_OPTIONS_MAP:
            fieldtype = "Select"
            options = SELECT_OPTIONS_MAP[col_name]

        standard_fields.append({
            "fieldname": col_name,
            "label": label,
            "fieldtype": fieldtype,
            "is_custom": False,
            "options": options,
            "required": bool(not column.nullable and not column.primary_key),
            "hidden": False,
            "read_only": False,
            "default_value": None,
            "placeholder": None
        })

    # Virtual fields injection for Customer
    if class_name in ["Customer", "customer"]:
        standard_fields.extend([
            {
                "fieldname": "customer_primary_address",
                "label": "Primary Address",
                "fieldtype": "Link",
                "options": "Address",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select Primary Address"
            },
            {
                "fieldname": "primary_address",
                "label": "Primary Address Details",
                "fieldtype": "Text",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": None
            },
            {
                "fieldname": "customer_primary_contact",
                "label": "Primary Contact",
                "fieldtype": "Link",
                "options": "Contact",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Select Primary Contact"
            }
        ])

    if class_name in ["User", "user"]:
        standard_fields.extend([
            {
                "fieldname": "enabled",
                "label": "Enabled",
                "fieldtype": "Check",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": True,
            },
            {
                "fieldname": "region",
                "label": "Region",
                "fieldtype": "Data",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "e.g., North America, APAC"
            },
            {
                "fieldname": "password",
                "label": "Password",
                "fieldtype": "Password",
                "is_custom": False,
                "required": True,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Minimum 6 characters"
            },
            {
                "fieldname": "confirm_password",
                "label": "Confirm Password",
                "fieldtype": "Password",
                "is_custom": False,
                "required": True,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": "Re-enter password"
            },
            {
                "fieldname": "send_welcome_email",
                "label": "Send Welcome Email",
                "fieldtype": "Check",
                "is_custom": False,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": True,
            }
        ])

    return standard_fields


def _build_doctype_target_set(doctype: str) -> set:
    raw_doctype = (doctype or "").strip()
    raw_clean = raw_doctype.replace(" ", "").lower()
    clean_target = normalize_doctype_name(doctype)
    resolved_target = DOCTYPE_ALIASES.get(clean_target, clean_target)
    target_set = {
        raw_doctype,
        raw_clean,
        raw_clean.replace("_", ""),
        clean_target,
        resolved_target,
        raw_doctype.replace("_", " "),
        raw_doctype.replace(" ", "_"),
        clean_target.replace("_", " "),
        clean_target.replace(" ", "_")
    }
    return {t.lower().replace(" ", "").replace("_", "").replace("-", "") for t in target_set if t}


def fetch_custom_fields(doctype: str, db: Session, company_id: Optional[str] = None) -> List[Dict[str, Any]]:
    """Retrieve company-isolated custom fields for this DocType from custom_fields table."""
    from app.global_customization.company_context import apply_company_filter
    try:
        target_set = _build_doctype_target_set(doctype)
        query = db.query(models.CustomField).filter(
            func.lower(func.replace(func.replace(func.replace(models.CustomField.doctype, ' ', ''), '_', ''), '-', '')).in_(list(target_set))
        )
        query = apply_company_filter(query, models.CustomField, company_id)
        records = query.order_by(models.CustomField.idx).all()

        results = []
        for cf in records:
            # Exclude layout records stored as custom_field options
            if (cf.fieldname or "").endswith("_form_layout") or (cf.doctype or "").endswith("_form_layout"):
                continue

            results.append({
                "id": cf.id,
                "fieldname": cf.fieldname,
                "label": cf.label,
                "fieldtype": cf.fieldtype,
                "options": cf.options,
                "section": cf.section or "main",
                "idx": cf.idx or 0,
                "is_custom": True,
                "required": False,
                "hidden": False,
                "read_only": False,
                "default_value": None,
                "placeholder": None
            })
        return results
    except Exception:
        return []


def fetch_property_setters(doctype: str, db: Session, company_id: Optional[str] = None) -> Dict[str, Dict[str, Any]]:
    """
    Retrieve company-isolated PropertySetter records for this DocType and build a structured overrides dict:
    { fieldname: { property: value } }
    Handles boolean normalization for 'hidden', 'required', 'read_only'.
    """
    from app.global_customization.company_context import apply_company_filter
    overrides: Dict[str, Dict[str, Any]] = {}
    try:
        target_set = _build_doctype_target_set(doctype)
        query = db.query(models.PropertySetter).filter(
            func.lower(func.replace(func.replace(func.replace(models.PropertySetter.doctype, ' ', ''), '_', ''), '-', '')).in_(list(target_set))
        )
        query = apply_company_filter(query, models.PropertySetter, company_id)
        records = query.all()

        for ps in records:
            fn = (ps.fieldname or "").strip().lower()
            if not fn:
                continue

            prop_name = (ps.property or ps.property_name or "").strip().lower()
            val = ps.value if ps.value is not None else ps.property_value

            if prop_name in ["hidden", "required", "read_only"]:
                val = bool(val in [True, "1", "true", "True", 1])

            if fn not in overrides:
                overrides[fn] = {}
            overrides[fn][prop_name] = val

    except Exception:
        pass

    return overrides


def _get_saved_layout_record(doctype: str, db: Session, company_id: Optional[str] = None, view_type: str = "form"):
    from sqlalchemy import or_
    from app.global_customization.company_context import apply_company_filter
    target_set = _build_doctype_target_set(doctype)
    fl_query = db.query(models.FormLayout).filter(
        func.lower(func.replace(func.replace(func.replace(models.FormLayout.doctype, ' ', ''), '_', ''), '-', '')).in_(list(target_set))
    )
    if view_type == "list":
        fl_query = fl_query.filter(models.FormLayout.view_type == "list")
    else:
        fl_query = fl_query.filter(or_(models.FormLayout.view_type == "form", models.FormLayout.view_type.is_(None)))
    fl_query = apply_company_filter(fl_query, models.FormLayout, company_id)
    return fl_query.first()


def fetch_layout_revision(doctype: str, db: Session, company_id: Optional[str] = None, view_type: str = "form") -> int:
    """Return current layout revision for optimistic locking and cross-worker cache freshness."""
    try:
        fl_record = _get_saved_layout_record(doctype, db, company_id=company_id, view_type=view_type)
        if fl_record:
            return int(getattr(fl_record, "layout_revision", None) or 1)
    except Exception:
        pass
    return 0


def fetch_saved_layout(doctype: str, db: Session, company_id: Optional[str] = None, view_type: str = "form") -> Optional[List[Dict[str, Any]]]:
    """
    Retrieve company-isolated stored form layout from FormLayout table or legacy CustomField options.
    Returns valid list of sections, or None.
    """
    from app.global_customization.company_context import apply_company_filter
    # 1. Check FormLayout table if it exists
    try:
        fl_record = _get_saved_layout_record(doctype, db, company_id=company_id, view_type=view_type)

        if fl_record and fl_record.layout_json:
            parsed = fl_record.layout_json
            if isinstance(parsed, str):
                try:
                    parsed = json.loads(parsed)
                except Exception:
                    parsed = None
            if isinstance(parsed, dict) and "sections" in parsed:
                parsed = parsed["sections"]
            if isinstance(parsed, list) and len(parsed) > 0:
                return parsed
    except Exception:
        pass

    if view_type == "list":
        return None

    # 2. Check legacy CustomField storage: {doctype}_form_layout
    try:
        clean_name = doctype.lower().replace(" ", "_")
        layout_name = f"{clean_name}_form_layout"
        dt_key = f"{doctype}_form_layout"

        legacy_q = apply_company_filter(
            db.query(models.CustomField).filter(
                models.CustomField.doctype == dt_key,
                models.CustomField.fieldname == layout_name
            ),
            models.CustomField,
            company_id
        )
        layout_record = legacy_q.first()

        if not layout_record:
            layout_record = apply_company_filter(
                db.query(models.CustomField).filter(
                    models.CustomField.doctype == dt_key
                ),
                models.CustomField,
                company_id
            ).first()

        if layout_record and layout_record.options:
            parsed = json.loads(layout_record.options) if isinstance(layout_record.options, str) else layout_record.options
            if isinstance(parsed, list) and len(parsed) > 0:
                return parsed
    except Exception:
        pass

    return None


def fetch_saved_tabs(doctype: str, db: Session, company_id: Optional[str] = None, view_type: str = "form") -> Optional[List[Dict[str, Any]]]:
    """
    Retrieve company-isolated stored form tabs from FormLayout table if customized tabs were saved.
    Returns valid list of tabs, or None.
    """
    try:
        fl_record = _get_saved_layout_record(doctype, db, company_id=company_id, view_type=view_type)

        if fl_record and fl_record.layout_json:
            parsed = fl_record.layout_json
            if isinstance(parsed, str):
                try:
                    parsed = json.loads(parsed)
                except Exception:
                    parsed = None
            if isinstance(parsed, dict) and "tabs" in parsed and isinstance(parsed["tabs"], list) and len(parsed["tabs"]) > 0:
                return parsed["tabs"]
    except Exception:
        pass
    return None


def load_doctype_layouts_registry() -> Dict[str, Any]:
    """
    Deprecated: the legacy layout manifest has been eliminated.
    Bespoke mounted React forms are the single source of truth for UI layouts via DOM discovery.
    Returns empty dict for backward compatibility with existing callers.
    """
    return {}


def get_canonical_doctype_layout(doctype: str) -> Optional[Dict[str, Any]]:
    """
    Deprecated: the legacy layout manifest has been eliminated.
    Returns None for backward compatibility.
    """
    return None


def generate_default_sections(doctype: str, fields: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Deprecated: The bespoke React forms are the single source of truth for UI layouts via DOM discovery.
    Retained solely for backward compatibility with external callers.
    """
    return []


STANDARD_ITEM_TABLE_FIELDS = [
    {"fieldname": "item_code", "label": "Item Code", "fieldtype": "Link", "required": True, "read_only": False, "options": "Item", "is_custom": False},
    {"fieldname": "item_name", "label": "Item Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
    {"fieldname": "qty", "label": "Quantity", "fieldtype": "Float", "required": True, "read_only": False, "is_custom": False},
    {"fieldname": "rate", "label": "Rate", "fieldtype": "Currency", "required": True, "read_only": False, "is_custom": False},
    {"fieldname": "amount", "label": "Amount", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
    {"fieldname": "uom", "label": "UOM", "fieldtype": "Link", "required": False, "read_only": False, "options": "UOM", "is_custom": False},
    {"fieldname": "warehouse", "label": "Warehouse", "fieldtype": "Link", "required": False, "read_only": False, "options": "Warehouse", "is_custom": False},
    {"fieldname": "description", "label": "Description", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False}
]

STANDARD_TAX_TABLE_FIELDS = [
    {"fieldname": "charge_type", "label": "Type", "fieldtype": "Select", "required": True, "read_only": False, "options": "On Net Total\nActual", "is_custom": False},
    {"fieldname": "account_head", "label": "Account Head", "fieldtype": "Link", "required": True, "read_only": False, "options": "Account", "is_custom": False},
    {"fieldname": "rate", "label": "Rate", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
    {"fieldname": "tax_amount", "label": "Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
    {"fieldname": "total", "label": "Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
    {"fieldname": "description", "label": "Description", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False}
]

STANDARD_QUOTATION_SECTIONS = [
    {
        "key": "main",
        "label": "Main Information",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Naming Series", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "quotation_to", "label": "Quotation To", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Customer\nLead"},
            {"fieldname": "customer", "label": "Customer Name", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Customer"},
            {"fieldname": "date", "label": "Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "order_type", "label": "Order Type", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Sales\nMaintenance\nShopping Cart"},
            {"fieldname": "valid_till", "label": "Valid Till", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "currency_exchange",
        "label": "Currency & Exchange Rate",
        "columns": 2,
        "fields": [
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "exchange_rate", "label": "Exchange Rate", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "items_section",
        "label": "Item Details",
        "columns": 1,
        "fields": [
            {"fieldname": "items", "label": "Item Details", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "taxes",
        "label": "Taxes and Charges",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Standard\nZero Rated\nExempt\nOut of Scope"},
            {"fieldname": "shipping_rule", "label": "Shipping Rule", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Shipping Rule"},
            {"fieldname": "incoterm", "label": "Incoterm", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Incoterm"},
            {"fieldname": "tax_template", "label": "Sales Taxes Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Sales Taxes Template"},
            {"fieldname": "taxes", "label": "Sales Taxes & Charges Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "totals",
        "label": "Totals & Margins",
        "columns": 2,
        "fields": [
            {"fieldname": "net_total", "label": "Net Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "total_taxes", "label": "Total Taxes", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "disable_rounded_total", "label": "Rounding", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "in_words", "label": "In Words", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
        ]
    },
    {
        "key": "additional_discount",
        "parent_key": "totals",
        "is_sub_section": True,
        "label": "Additional Discount Options",
        "columns": 2,
        "fields": [
            {"fieldname": "apply_discount_on", "label": "Apply Discount On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Grand Total\nNet Total"},
            {"fieldname": "apply_additional_discount_on", "label": "Apply Discount On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Grand Total\nNet Total"},
            {"fieldname": "coupon_code", "label": "Coupon Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "additional_discount_percentage", "label": "Additional Discount %", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "discount_amount", "label": "Additional Discount Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "additional_discount_amount", "label": "Additional Discount Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "referral_sales_partner", "label": "Referral Sales Partner", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Sales Partner"},
        ]
    },
    {
        "key": "address",
        "label": "Dynamic Mapped Office & Billing Locations",
        "columns": 1,
        "fields": [
            {"fieldname": "addresses", "label": "Select Address (Billing/Shipping)", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "payment_terms_schedule",
        "label": "Payment Terms & Schedule",
        "columns": 1,
        "fields": [
            {"fieldname": "payment_terms_template", "label": "Payment Terms Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Payment Terms Template"},
            {"fieldname": "payment_schedule", "label": "Payment Schedule", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "terms_conditions_details",
        "label": "Terms & Conditions Details",
        "columns": 1,
        "fields": [
            {"fieldname": "terms", "label": "Terms", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Terms and Conditions"},
            {"fieldname": "term_details", "label": "Terms and Conditions Details", "fieldtype": "Text Editor", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "lost_reasons_competitors",
        "label": "Lost Reasons & Competitors",
        "columns": 2,
        "fields": [
            {"fieldname": "lost_reasons", "label": "Lost Reasons", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "competitors", "label": "Competitors", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "status", "label": "Status", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Draft\nOpen\nReplied\nOrdered\nLost\nCancelled"},
            {"fieldname": "opportunity", "label": "Opportunity", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Opportunity"},
        ]
    },
    {
        "key": "additional_info",
        "label": "Additional Info",
        "columns": 2,
        "fields": [
            {"fieldname": "territory", "label": "Territory", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Territory"},
            {"fieldname": "supplier_quotation", "label": "Supplier Quotation", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Supplier Quotation"},
        ]
    }
]

STANDARD_USER_SECTIONS = [
    {
        "key": "basic_information",
        "label": "Basic Information",
        "columns": 3,
        "fields": [
            {"fieldname": "enabled", "label": "Enabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_0"},
            {"fieldname": "email", "label": "Email Address", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False, "custom_column": "col_0"},
            {"fieldname": "mobile", "label": "Mobile Number", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False, "custom_column": "col_1"},
            {"fieldname": "language", "label": "Language", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_2"},
            {"fieldname": "first_name", "label": "First Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False, "custom_column": "col_0"},
            {"fieldname": "middle_name", "label": "Middle Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_1"},
            {"fieldname": "last_name", "label": "Last Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_2"},
            {"fieldname": "timezone", "label": "Time Zone", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_0"},
            {"fieldname": "role", "label": "Role", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "user\nadmin\nAdministrator\nmanager", "custom_column": "col_1"},
            {"fieldname": "employee_type", "label": "Employee Type", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Full-time\nPart-time\nContract\nIntern\nFreelancer", "custom_column": "col_2"},
            {"fieldname": "region", "label": "Region", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_0"},
            {"fieldname": "country", "label": "Country", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Country", "custom_column": "col_1"},
            {"fieldname": "location", "label": "Location", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_2"},
            {"fieldname": "password", "label": "Password", "fieldtype": "Password", "required": True, "read_only": False, "is_custom": False, "custom_column": "col_0"},
            {"fieldname": "confirm_password", "label": "Confirm Password", "fieldtype": "Password", "required": True, "read_only": False, "is_custom": False, "custom_column": "col_1"},
            {"fieldname": "designation", "label": "Designation", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_2"},
            {"fieldname": "send_welcome_email", "label": "Send Welcome Email", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False, "custom_column": "col_0"},
        ]
    }
]

STANDARD_LEAD_SECTIONS = [
    {
        "key": "main_info",
        "label": "Main Information",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "job_title", "label": "Job Title", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "lead_owner", "label": "Lead Owner", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "User"},
            {"fieldname": "salutation", "label": "Salutation", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "first_name", "label": "First Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "middle_name", "label": "Middle Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "last_name", "label": "Last Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "lead_category", "label": "Lead Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "status", "label": "Status", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "gender", "label": "Gender", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "source", "label": "Source", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "date", "label": "Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "next_follow_up", "label": "Next Follow-Up", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "estimated_value", "label": "Estimated Value", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "request_type", "label": "Request Type", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "organization",
        "label": "Organization",
        "columns": 2,
        "fields": [
            {"fieldname": "organization_name", "label": "Organization Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "annual_revenue", "label": "Annual Revenue", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "territory", "label": "Territory", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "no_of_employees", "label": "No of Employees", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "industry", "label": "Industry", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "market_segment", "label": "Market Segment", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "address_contacts",
        "label": "Address & Contacts",
        "columns": 2,
        "fields": [
            {"fieldname": "address_line_1", "label": "Address Line 1", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "address_line_2", "label": "Address Line 2", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "landmark", "label": "Landmark", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "city", "label": "City", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "state_province", "label": "State/Province", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "postal_code", "label": "Postal Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "country", "label": "Country", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "address_type", "label": "Address Type", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "contact_info",
        "label": "Contact Information",
        "columns": 2,
        "fields": [
            {"fieldname": "email", "label": "Email", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "mobile_no", "label": "Mobile No", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "primary_contact_number", "label": "Primary Contact Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "phone", "label": "Phone", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "website", "label": "Website", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "whatsapp", "label": "WhatsApp", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "phone_ext", "label": "Phone Ext.", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "additional_info",
        "label": "Additional Information",
        "columns": 2,
        "fields": [
            {"fieldname": "campaign_name", "label": "Campaign Name", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "company", "label": "Company", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "disabled", "label": "Disabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "unsubscribed", "label": "Unsubscribed", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "blog_subscriber", "label": "Blog Subscriber", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_OPPORTUNITY_SECTIONS = [
    {
        "key": "main_info",
        "label": "Opportunity & Party",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "opportunity_date", "label": "Opportunity Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "opportunity_from", "label": "Opportunity From", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Lead\nCustomer"},
            {"fieldname": "lead_name", "label": "Lead Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "title", "label": "Opportunity Title", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "company", "label": "Company / Organization", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "status", "label": "Status", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Draft\nOpen\nReplied\nOpportunity\nQuotation\nConverted\nLost\nCancelled"},
            {"fieldname": "contact_person", "label": "Contact Person", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "job_title", "label": "Job Title", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "contact_email", "label": "Contact Email", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "contact_phone", "label": "Mobile No", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "whatsapp", "label": "WhatsApp", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "deal_info",
        "label": "Deal & Financials",
        "columns": 2,
        "fields": [
            {"fieldname": "territory", "label": "Territory", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "stage", "label": "Sales Stage", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "probability", "label": "Probability (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "deal_value", "label": "Deal Value / Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "closing_date", "label": "Expected Closing Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "org_info",
        "label": "Organization & Source",
        "columns": 2,
        "fields": [
            {"fieldname": "lead_source", "label": "Lead Source", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "opportunity_type", "label": "Opportunity Type", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "opportunity_owner", "label": "Opportunity Owner", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "User"},
            {"fieldname": "assigned_to", "label": "Assigned To", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "User"},
            {"fieldname": "industry", "label": "Industry", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "market_segment", "label": "Market Segment", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "no_of_employees", "label": "No. of Employees", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "annual_revenue", "label": "Annual Revenue", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "website", "label": "Website", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "country", "label": "Country", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "state_province", "label": "State / Province", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "city", "label": "City", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "items_locations",
        "label": "Locations & Items",
        "columns": 1,
        "fields": [
            {"fieldname": "addresses", "label": "Office & Shipping Addresses", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "items", "label": "Items & Products Specification", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_CUSTOMER_SECTIONS = [
    {
        "key": "sec-1",
        "label": "Organization",
        "columns": 2,
        "fields": [
            {"fieldname": "customer_name", "label": "Customer Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "customer_type", "label": "Customer Type", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Individual\nCompany\nPartnership"},
            {"fieldname": "customer_group", "label": "Customer Group", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Customer Group"},
            {"fieldname": "territory", "label": "Territory", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Territory"},
            {"fieldname": "customer_since", "label": "Customer Since", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "sec-2-addr",
        "label": "Address",
        "columns": 2,
        "fields": [
            {"fieldname": "customer_primary_address", "label": "Customer Primary Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
            {"fieldname": "primary_address", "label": "Primary Address Summary", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "primary_address_country", "label": "Country", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Country"}
        ]
    },
    {
        "key": "sec-2-contact",
        "label": "Contact",
        "columns": 2,
        "fields": [
            {"fieldname": "customer_primary_contact", "label": "Customer Primary Contact", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Contact"},
            {"fieldname": "primary_contact_number", "label": "Primary Contact Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "salutation", "label": "Salutation", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Salutation"},
            {"fieldname": "gender", "label": "Gender", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Gender"}
        ]
    },
    {
        "key": "sec-4",
        "label": "Tax & Legal",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Tax Category"},
            {"fieldname": "tax_registration_no", "label": "Tax Registration No / TRN", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "trade_license_no", "label": "Trade License No", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "trade_license_issued", "label": "Trade License Issued", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "trade_license_expiry", "label": "Trade License Expiry", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_tax_payer", "label": "Tax Registered", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "sec-5",
        "label": "Financial",
        "columns": 2,
        "fields": [
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Price List"},
            {"fieldname": "payment_terms", "label": "Payment Terms Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Payment Terms Template"},
            {"fieldname": "credit_limit", "label": "Credit Limit", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "bank_accounts", "label": "Bank Accounts", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "sec-6",
        "label": "CRM & Sales",
        "columns": 2,
        "fields": [
            {"fieldname": "lead_source", "label": "Lead Source", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Lead Source"},
            {"fieldname": "sales_stage", "label": "Sales Stage", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Sales Stage"},
            {"fieldname": "sales_person", "label": "Sales Person", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Sales Person"},
            {"fieldname": "account_manager", "label": "Account Manager", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "campaign", "label": "Campaign", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Campaign"},
            {"fieldname": "annual_revenue", "label": "Annual Revenue", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "employee_count", "label": "Employee Count", "fieldtype": "Int", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "sec-7",
        "label": "Documents & KYC",
        "columns": 1,
        "fields": [
            {"fieldname": "documents", "label": "Documents & KYC Verification", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "sec-8",
        "label": "Internal Controls",
        "columns": 2,
        "fields": [
            {"fieldname": "disabled", "label": "Account Status", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_frozen", "label": "Freeze Control", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_internal_customer", "label": "Customer Classification", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "freeze_reason", "label": "Freeze Reason", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "notes", "label": "Internal Notes", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_SUPPLIER_SECTIONS = [
    {
        "key": "identity",
        "label": "Identity & Contact",
        "columns": 2,
        "fields": [
            {"fieldname": "naming_series", "label": "Supplier Naming Series", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "supplier_name", "label": "Supplier Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "legal_name", "label": "Legal Registered Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "supplier_type", "label": "Business Profile Type", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Company\nIndividual"},
            {"fieldname": "supplier_group", "label": "Procurement Core Group", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Supplier Group"},
            {"fieldname": "territory", "label": "Operating Territory Matrix", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Territory"},
            {"fieldname": "supplier_since", "label": "Supplier Since", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "primary_contact", "label": "Primary Contact Person Full Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "designation", "label": "Agent Job Title / Designation", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "mobile_number", "label": "Mobile Number (E.164 Standard)", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "alt_number", "label": "Alternative Desk Phone", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "email", "label": "Corporate Email Anchor", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "whatsapp", "label": "WhatsApp Business String", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "website", "label": "Official Website URL", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "pref_communication", "label": "Preferred Communication Channel", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Email\nPhone\nWhatsApp"}
        ]
    },
    {
        "key": "financial",
        "label": "Tax & Banking",
        "columns": 2,
        "fields": [
            {"fieldname": "trn_vat_number", "label": "TRN / VAT Identification Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "trade_license_no", "label": "Trade License ID Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "trade_license_expiry", "label": "Trade License Expiry Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "company_reg_no", "label": "Company Registration Index Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tax_category", "label": "Tax Category Model", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "customs_code", "label": "Global Customs Handling Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "currency", "label": "Operating Base Currency", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "payment_terms", "label": "Payment Terms Template Mapping", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "credit_days", "label": "Allowed Credit Days Limit", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "credit_limit", "label": "Assigned Credit Value Cap Amount", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_payable_account", "label": "System Auto Payable Account Route", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tax_template", "label": "Tax Accounting Template Map", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "status", "label": "Initial Workflow State", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Draft\nActive\nPending\nSuspended"},
            {"fieldname": "iban", "label": "IBAN String", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "swift_code", "label": "SWIFT / BIC Code Routing", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "bank_details", "label": "Comprehensive Bank Settlement Account Specifications", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "procurement",
        "label": "Procurement",
        "columns": 2,
        "fields": [
            {"fieldname": "purchase_category", "label": "Material Purchase Category", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "lead_time_days", "label": "Fulfillment Lead Time (Days)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "pref_delivery_method", "label": "Preferred Logistics Delivery Method", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "supplier_rating", "label": "Initial Supplier Assessment Rating (0-5)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "moq", "label": "Minimum Order Quantity Threshold (MOQ)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "incoterms", "label": "Global Commerce Incoterms Selection", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "assigned_buyer", "label": "Assigned Strategic Buyer Email", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_preferred", "label": "Flag as Preferred Anchor Vendor", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "approved_by", "label": "Onboarding Approving Executive", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "approval_date", "label": "Formal Approval Timestamp Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_frozen", "label": "Enforce Immediate Administrative Suspension", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "freeze_reason", "label": "Suspension Justification Reason Narrative", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "internal_notes", "label": "Internal Procurement Notes Memo", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "address_compliance",
        "label": "Addresses & Docs",
        "columns": 1,
        "fields": [
            {"fieldname": "addresses", "label": "Dynamic Mapped Office Locations", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "documents", "label": "Compliance Credentials & KYC Verification Registry", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "accounting",
        "label": "Accounting",
        "columns": 2,
        "fields": [
            {"fieldname": "payment_terms_template", "label": "Default Payment Terms Template", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "accounts", "label": "Default Accounts", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "settings",
        "label": "Settings",
        "columns": 2,
        "fields": [
            {"fieldname": "allow_purchase_invoice_without_po", "label": "Allow Purchase Invoice Without Purchase Order", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "allow_purchase_invoice_without_pr", "label": "Allow Purchase Invoice Without Purchase Receipt", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "settings_is_frozen", "label": "Is Frozen", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_disabled", "label": "Disabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "block_supplier", "label": "Block Supplier", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_COMPANY_SECTIONS = [
    {
        "key": "identity_and_location",
        "label": "Identity & Location",
        "columns": 2,
        "fields": [
            {"fieldname": "company_name", "label": "Company Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "abbr", "label": "Abbreviation", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "country", "label": "Country", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Country"},
            {"fieldname": "default_currency", "label": "Default Currency", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Currency"},
        ]
    },
    {
        "key": "structure_and_tax",
        "label": "Structure & Tax",
        "columns": 2,
        "fields": [
            {"fieldname": "is_group", "label": "Is Group Company", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "parent_company_id", "label": "Parent Company", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Company"},
            {"fieldname": "tax_id", "label": "Tax ID / GSTIN", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "date_of_establishment", "label": "Establishment Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "defaults_and_registration",
        "label": "Registration & Defaults",
        "columns": 2,
        "fields": [
            {"fieldname": "domain", "label": "Domain", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_letter_head", "label": "Default Letter Head", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_holiday_list", "label": "Holiday List", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "registration_details", "label": "Registration Details", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "settings",
        "label": "Settings",
        "columns": 2,
        "fields": [
            {"fieldname": "lead_distribution_type", "label": "Lead Distribution Type", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Geographical\nRoles\nPerson\nProduct"},
            {"fieldname": "allow_lead_distribution", "label": "Allow lead distribution", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_PAYMENT_ENTRY_SECTIONS = [
    {
        "key": "type_of_payment",
        "label": "Type of Payment",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "posting_date", "label": "Posting Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "payment_type", "label": "Payment Type", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Receive\nPay\nInternal Transfer"},
            {"fieldname": "mode_of_payment", "label": "Mode of Payment", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "payment_from_to",
        "label": "Payment From / To",
        "columns": 2,
        "fields": [
            {"fieldname": "party_type", "label": "Party Type", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Customer\nSupplier\nEmployee"},
            {"fieldname": "company_bank_account", "label": "Company Bank Account", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "party", "label": "Party", "fieldtype": "Dynamic Link", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "party_bank_account", "label": "Party Bank Account", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "party_name", "label": "Party Name", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "contact", "label": "Contact", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounts",
        "label": "Accounts",
        "columns": 2,
        "fields": [
            {"fieldname": "party_balance", "label": "Party Balance", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "account_paid_from", "label": "Account Paid From", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "account_currency", "label": "Account Currency", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "account_balance", "label": "Account Balance", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "account_paid_to", "label": "Account Paid To", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "taxes_and_charges",
        "label": "Taxes and Charges",
        "columns": 2,
        "fields": [
            {"fieldname": "sales_taxes_template", "label": "Sales Taxes and Charges Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "purchase_taxes_template", "label": "Purchase Taxes and Charges Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "apply_tax_withholding", "label": "Apply Tax Withholding Amount", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "advance_taxes", "label": "Advance Taxes and Charges", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_dimensions",
        "label": "Accounting Dimensions",
        "columns": 2,
        "fields": [
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_COST_CENTER_SECTIONS = [
    {
        "key": "cost_center_details",
        "label": "Cost Center Details",
        "columns": 2,
        "fields": [
            {"fieldname": "cost_center_name", "label": "Cost Center Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "cost_center_number", "label": "Cost Center Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Is Group", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "disabled", "label": "Disabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "hierarchy_and_company",
        "label": "Hierarchy & Company",
        "columns": 2,
        "fields": [
            {"fieldname": "parent_cost_center_id", "label": "Parent Cost Center", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Cost Center"},
            {"fieldname": "company_id", "label": "Company", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Company"},
        ]
    }
]

STANDARD_SALES_PERSON_SECTIONS = [
    {
        "key": "sales_person_details",
        "label": "Sales Person Details",
        "columns": 2,
        "fields": [
            {"fieldname": "sales_person_name", "label": "Sales Person Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "employee_id", "label": "Employee", "fieldtype": "Link", "options": "Employee", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "parent_sales_person_name", "label": "Parent Sales Person", "fieldtype": "Link", "options": "Sales Person", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "cost_centre", "label": "Cost Centre", "fieldtype": "Link", "options": "Cost Center", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "commission_rate", "label": "Commission Rate (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "user_id", "label": "User", "fieldtype": "Link", "options": "User", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Is Group", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "enabled", "label": "Enabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "sales_person_targets",
        "label": "Sales Person Targets",
        "columns": 1,
        "fields": [
            {"fieldname": "targets", "label": "Targets", "fieldtype": "Table", "options": "Sales Person Target", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_TERRITORY_SECTIONS = [
    {
        "key": "territory_details",
        "name": "territory_details",
        "label": "Primary Information",
        "columns": 2,
        "fields": [
            {"fieldname": "territory_name", "label": "Territory Identifier", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "country", "label": "Country", "fieldtype": "Link", "options": "Country", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "territory_manager", "label": "Territory Manager", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "parent_territory", "label": "Parent Territory", "fieldtype": "Link", "options": "Territory", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Group Territory", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "territory_targets",
        "name": "territory_targets",
        "label": "Territory Targets",
        "columns": 1,
        "fields": [
            {"fieldname": "targets", "label": "Targets", "fieldtype": "Table", "options": "Territory Target", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_MATERIAL_REQUEST_SECTIONS = [
    {
        "key": "details",
        "name": "details",
        "label": "Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "transaction_date", "label": "Transaction Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "purpose", "label": "Purpose", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "Purchase\nMaterial Transfer\nMaterial Issue\nManufacture\nCustomer Provided"},
            {"fieldname": "required_by", "label": "Required By", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link", "options": "Customer", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "options": "Price List", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "set_target_warehouse", "label": "Set Target Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "set_source_warehouse", "label": "Set Source Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "items", "label": "Items", "fieldtype": "Table", "options": "Material Request Item", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "terms",
        "name": "terms",
        "label": "Terms and Conditions",
        "columns": 1,
        "fields": [
            {"fieldname": "terms", "label": "Terms Template", "fieldtype": "Link", "options": "Terms and Conditions", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "terms_and_conditions_content", "label": "Terms and Conditions Details", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_SUPPLIER_GROUP_SECTIONS = [
    {
        "key": "details",
        "name": "details",
        "label": "Supplier Group Details",
        "columns": 2,
        "fields": [
            {"fieldname": "supplier_group_name", "label": "Supplier Group Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "parent_supplier_group", "label": "Parent Supplier Group", "fieldtype": "Link", "options": "Supplier Group", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_payment_terms", "label": "Default Payment Terms Template", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Is Group", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_ITEM_GROUP_SECTIONS = [
    {
        "key": "general_settings",
        "name": "general_settings",
        "label": "General Settings",
        "columns": 2,
        "fields": [
            {"fieldname": "name", "label": "Item Group Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "parent_group_id", "label": "Parent Item Group", "fieldtype": "Link", "options": "Item Group", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Group Node (Folder)", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_active", "label": "Is Active", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "description", "label": "Description", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "defaults",
        "name": "defaults",
        "label": "Defaults",
        "columns": 1,
        "fields": [
            {"fieldname": "defaults", "label": "Defaults", "fieldtype": "Table", "options": "Item Group Default", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "taxes",
        "name": "taxes",
        "label": "Item Tax",
        "columns": 1,
        "fields": [
            {"fieldname": "taxes", "label": "Item Tax", "fieldtype": "Table", "options": "Item Group Tax", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_WAREHOUSE_SECTIONS = [
    {
        "key": "basic_info",
        "name": "basic_info",
        "label": "Basic Information",
        "columns": 2,
        "fields": [
            {"fieldname": "warehouse_name", "label": "Warehouse Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "company", "label": "Company", "fieldtype": "Link", "options": "Company", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Is Group", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "disabled", "label": "Disabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_rejected_warehouse", "label": "Is Rejected Warehouse", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "classification",
        "name": "classification",
        "label": "Classification",
        "columns": 2,
        "fields": [
            {"fieldname": "warehouse_type", "label": "Warehouse Type", "fieldtype": "Link", "options": "Warehouse Type", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "parent_warehouse", "label": "Parent Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_in_transit_warehouse", "label": "Default In-Transit Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "account", "label": "Account", "fieldtype": "Link", "options": "Account", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link", "options": "Customer", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "contact_info",
        "name": "contact_info",
        "label": "Contact Details",
        "columns": 2,
        "fields": [
            {"fieldname": "email_id", "label": "Email Address", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "phone_no", "label": "Phone Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "mobile_no", "label": "Mobile Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "address",
        "name": "address",
        "label": "Address & Location",
        "columns": 2,
        "fields": [
            {"fieldname": "address_line_1", "label": "Address Line 1", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "address_line_2", "label": "Address Line 2", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "city", "label": "City", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "state", "label": "State", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "pin", "label": "PIN / Postal Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_UOM_SECTIONS = [
    {
        "key": "basic_info",
        "name": "basic_info",
        "label": "Basic Information",
        "columns": 2,
        "fields": [
            {"fieldname": "uom_name", "label": "UOM Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "uom_short_name", "label": "Short Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "uom_code", "label": "UOM Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "uom_type", "label": "UOM Type", "fieldtype": "Select", "options": "Count\nWeight\nVolume\nLength\nTime\nPackaging", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "description", "label": "Description", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_active", "label": "Active", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "roles",
        "name": "roles",
        "label": "Roles & Classifications",
        "columns": 2,
        "fields": [
            {"fieldname": "is_inventory_uom", "label": "Inventory UOM", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_packaging_uom", "label": "Packaging UOM", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_weight_uom", "label": "Weight UOM", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_volume_uom", "label": "Volume UOM", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_sales_uom", "label": "Sales UOM", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_purchase_uom", "label": "Purchase UOM", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "decimal_control",
        "name": "decimal_control",
        "label": "Quantity & Hierarchy Control",
        "columns": 2,
        "fields": [
            {"fieldname": "allow_fraction", "label": "Allow Fraction", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "decimal_precision", "label": "Decimal Precision", "fieldtype": "Int", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "packaging_level", "label": "Packaging Level", "fieldtype": "Int", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_PRICE_LIST_SECTIONS = [
    {
        "key": "details",
        "name": "details",
        "label": "Price List Details",
        "columns": 2,
        "fields": [
            {"fieldname": "price_list_name", "label": "Price List Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Link", "options": "Currency", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "parent_price_list_id", "label": "Parent Price List", "fieldtype": "Link", "options": "Price List", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "buying", "label": "Buying", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "selling", "label": "Selling", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "price_not_uom_dependent", "label": "Price Not UOM Dependent", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "enabled", "label": "Enabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "description", "label": "Description", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "applicable_countries",
        "name": "applicable_countries",
        "label": "Applicable Countries",
        "columns": 2,
        "fields": [
            {"fieldname": "applicable_for_countries", "label": "Applicable Countries", "fieldtype": "Table", "options": "Country", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "items",
        "name": "items",
        "label": "Price List Items",
        "columns": 2,
        "fields": [
            {"fieldname": "items", "label": "Items", "fieldtype": "Table", "options": "Price List Item", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_ACCOUNT_SECTIONS = [
    {
        "key": "basic_info",
        "name": "basic_info",
        "label": "Basic Information",
        "columns": 2,
        "fields": [
            {"fieldname": "account_name", "label": "Account Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "account_number", "label": "Account Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "company", "label": "Company", "fieldtype": "Link", "options": "Company", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "account_currency", "label": "Currency", "fieldtype": "Link", "options": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "parent_account", "label": "Parent Account", "fieldtype": "Link", "options": "Account", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_group", "label": "Is Group", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "disabled", "label": "Disabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_details",
        "name": "accounting_details",
        "label": "Accounting Details",
        "columns": 2,
        "fields": [
            {"fieldname": "account_type", "label": "Account Type", "fieldtype": "Select", "options": "Accumulated Depreciation\nAsset Received But Not Billed\nBank\nCash\nChargeable\nCost of Goods Sold\nDepreciation\nEquity\nExpense Account\nExpenses Included In Asset Value\nExpenses Included In Valuation\nIncome Account\nPayable\nReceivable\nRound Off\nStock\nStock Adjustment\nStock Received But Not Billed\nTax\nTemporary", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "balance_must_be", "label": "Balance Must Be", "fieldtype": "Select", "options": "Debit\nCredit", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tax_rate", "label": "Tax Rate", "fieldtype": "Percent", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "freeze_account", "label": "Freeze Account", "fieldtype": "Select", "options": "No\nYes", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "include_in_gross", "label": "Include In Gross", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]
STANDARD_JOURNAL_ENTRY_SECTIONS = [
    {
        "key": "details",
        "name": "details",
        "label": "Journal Entry Details",
        "columns": 2,
        "fields": [
            {"fieldname": "entry_type", "label": "Entry Type", "fieldtype": "Select", "options": "Journal Entry\nInter Company Journal Entry\nBank Entry\nCash Entry\nCredit Card Entry\nDebit Note\nCredit Note\nContra Entry\nExcise Entry\nWrite Off Entry\nOpening Entry\nDepreciation Entry\nExchange Rate Revaluation\nExchange Gain Or Loss", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "from_template", "label": "From Template", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "company_id", "label": "Company", "fieldtype": "Link", "options": "Company", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "posting_date", "label": "Posting Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "payment_type", "label": "Payment Type", "fieldtype": "Select", "options": "Pay\nReceive\nInternal Transfer", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "paid_from", "label": "Paid From", "fieldtype": "Link", "options": "Account", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "paid_to", "label": "Paid To", "fieldtype": "Link", "options": "Account", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "multi_currency", "label": "Multi Currency", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_entries",
        "name": "accounting_entries",
        "label": "Accounting Entries",
        "columns": 1,
        "fields": [
            {"fieldname": "accounts", "label": "Accounting Entries", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "reference",
        "name": "reference",
        "label": "Reference Details",
        "columns": 2,
        "fields": [
            {"fieldname": "bill_no", "label": "Bill No", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "bill_date", "label": "Bill Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "due_date", "label": "Due Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reference_number", "label": "Reference Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reference_date", "label": "Reference Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "more_info",
        "name": "more_info",
        "label": "More Information",
        "columns": 2,
        "fields": [
            {"fieldname": "mode_of_payment", "label": "Mode of Payment", "fieldtype": "Select", "options": "Bank\nCash\nCredit Card\nCheque\nWire Transfer", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_opening", "label": "Is Opening", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "user_remark", "label": "User Remark", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]


STANDARD_PROJECT_SECTIONS = [
    {
        "key": "project_information",
        "name": "project_information",
        "label": "Project Information",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "options": "PROJ-.####\nCustom", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "from_template", "label": "From Template", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "project_name", "label": "Project Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "expected_start_date", "label": "Expected Start Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "status", "label": "Status", "fieldtype": "Select", "options": "Open\nCompleted\nCancelled", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "expected_end_date", "label": "Expected End Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "project_type", "label": "Project Type", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "priority", "label": "Priority", "fieldtype": "Select", "options": "Low\nMedium\nHigh", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_active", "label": "Is Active", "fieldtype": "Select", "options": "Yes\nNo", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "department", "label": "Department", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "percent_complete_method", "label": "% Complete Method", "fieldtype": "Select", "options": "Task Completion\nTask Progress\nManual", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "customer_details",
        "name": "customer_details",
        "label": "Customer Details",
        "columns": 2,
        "fields": [
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link", "options": "Customer", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "sales_order", "label": "Sales Order", "fieldtype": "Link", "options": "Sales Order", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "users",
        "name": "users",
        "label": "Users",
        "columns": 1,
        "fields": [
            {"fieldname": "users", "label": "Users", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "notes",
        "name": "notes",
        "label": "Notes",
        "columns": 1,
        "fields": [
            {"fieldname": "notes", "label": "Notes", "fieldtype": "Text Editor", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "costing",
        "name": "costing",
        "label": "Costing and Billing",
        "columns": 2,
        "fields": [
            {"fieldname": "estimated_cost", "label": "Estimated Cost", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_cost_center", "label": "Default Cost Center", "fieldtype": "Link", "options": "Cost Center", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "company", "label": "Company", "fieldtype": "Link", "options": "Company", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "monitor",
        "name": "monitor",
        "label": "Monitor Progress",
        "columns": 2,
        "fields": [
            {"fieldname": "collect_progress", "label": "Collect Progress", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "holiday_list", "label": "Holiday List", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "frequency_to_collect_progress", "label": "Frequency To Collect Progress", "fieldtype": "Select", "options": "Hourly\nDaily\nWeekly", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "from_time", "label": "From Time", "fieldtype": "Time", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "to_time", "label": "To Time", "fieldtype": "Time", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "subject", "label": "Subject", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "message", "label": "Message", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]


STANDARD_EMPLOYEE_SECTIONS = [
    {
        "key": "general_details",
        "name": "general_details",
        "label": "General Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "first_name", "label": "First Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "middle_name", "label": "Middle Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "last_name", "label": "Last Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "gender", "label": "Gender", "fieldtype": "Link", "options": "Gender", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "date_of_birth", "label": "Date of Birth", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "salutation", "label": "Salutation", "fieldtype": "Link", "options": "Salutation", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "status", "label": "Status", "fieldtype": "Select", "options": "Active\nInactive\nSuspended\nLeft", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "user_details",
        "name": "user_details",
        "label": "User Details",
        "columns": 2,
        "fields": [
            {"fieldname": "user_id", "label": "User ID", "fieldtype": "Link", "options": "User", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "company_details",
        "name": "company_details",
        "label": "Company Details",
        "columns": 2,
        "fields": [
            {"fieldname": "company", "label": "Company", "fieldtype": "Link", "options": "Company", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "department", "label": "Department", "fieldtype": "Link", "options": "Department", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "employment_type", "label": "Employment Type", "fieldtype": "Link", "options": "Employment Type", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "designation", "label": "Designation", "fieldtype": "Link", "options": "Designation", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reports_to", "label": "Reports To", "fieldtype": "Link", "options": "Employee", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "branch", "label": "Branch", "fieldtype": "Link", "options": "Branch", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "grade", "label": "Grade", "fieldtype": "Link", "options": "Employee Grade", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "joining_details",
        "name": "joining_details",
        "label": "Joining Details",
        "columns": 2,
        "fields": [
            {"fieldname": "date_of_joining", "label": "Date of Joining", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "confirmation_date", "label": "Confirmation Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "notice_days", "label": "Notice (days)", "fieldtype": "Int", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "job_applicant", "label": "Job Applicant", "fieldtype": "Link", "options": "Job Applicant", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "contract_end_date", "label": "Contract End Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "date_of_retirement", "label": "Date of Retirement", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "offer_date", "label": "Offer Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "contact_details",
        "name": "contact_details",
        "label": "Contact Details",
        "columns": 2,
        "fields": [
            {"fieldname": "mobile", "label": "Mobile", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "personal_email", "label": "Personal Email", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "prefered_contact_email", "label": "Preferred Contact Email", "fieldtype": "Select", "options": "Company Email\nPersonal Email\nUser ID", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "personal_mobile_number", "label": "Personal Mobile Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "company_email", "label": "Company Email", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "unsubscribed", "label": "Unsubscribed", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reference_mobile_number", "label": "Reference Mobile Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "address",
        "name": "address",
        "label": "Address",
        "columns": 2,
        "fields": [
            {"fieldname": "current_address", "label": "Current Address", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "permanent_address", "label": "Permanent Address", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "current_address_is", "label": "Current Address Is", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "permanent_address_is", "label": "Permanent Address Is", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "emergency_contact",
        "name": "emergency_contact",
        "label": "Emergency Contact",
        "columns": 2,
        "fields": [
            {"fieldname": "emergency_contact_name", "label": "Emergency Contact Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "emergency_phone", "label": "Emergency Phone", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "relation", "label": "Relation", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "attendance_details",
        "name": "attendance_details",
        "label": "Attendance Details",
        "columns": 2,
        "fields": [
            {"fieldname": "attendance_device_id", "label": "Attendance Device ID", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "holiday_list", "label": "Holiday List", "fieldtype": "Link", "options": "Holiday List", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_shift", "label": "Default Shift", "fieldtype": "Link", "options": "Shift Type", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "approvers",
        "name": "approvers",
        "label": "Approvers",
        "columns": 2,
        "fields": [
            {"fieldname": "expense_approver", "label": "Expense Approver", "fieldtype": "Link", "options": "User", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "leave_approver", "label": "Leave Approver", "fieldtype": "Link", "options": "User", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "shift_request_approver", "label": "Shift Request Approver", "fieldtype": "Link", "options": "User", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "salary_details",
        "name": "salary_details",
        "label": "Salary Details",
        "columns": 2,
        "fields": [
            {"fieldname": "ctc", "label": "CTC", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "salary_currency", "label": "Salary Currency", "fieldtype": "Link", "options": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "salary_mode", "label": "Salary Mode", "fieldtype": "Select", "options": "Bank\nCash\nCheque", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "employee_advance_account", "label": "Employee Advance Account", "fieldtype": "Link", "options": "Account", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "payroll_cost_center", "label": "Payroll Cost Center", "fieldtype": "Link", "options": "Cost Center", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "basic_salary", "label": "Basic Salary", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "hra", "label": "HRA", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "ta", "label": "TA", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "personal_details",
        "name": "personal_details",
        "label": "Personal Details",
        "columns": 2,
        "fields": [
            {"fieldname": "marital_status", "label": "Marital Status", "fieldtype": "Select", "options": "Single\nMarried\nDivorced\nWidowed", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "blood_group", "label": "Blood Group", "fieldtype": "Select", "options": "A+\nA-\nB+\nB-\nAB+\nAB-\nO+\nO-", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "family_background", "label": "Family Background", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "health_details", "label": "Health Details", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "health_insurance",
        "name": "health_insurance",
        "label": "Health Insurance",
        "columns": 2,
        "fields": [
            {"fieldname": "health_insurance_provider", "label": "Health Insurance Provider", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "passport_details",
        "name": "passport_details",
        "label": "Passport Details",
        "columns": 2,
        "fields": [
            {"fieldname": "passport_number", "label": "Passport Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "passport_date_of_issue", "label": "Passport Date of Issue", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "passport_valid_upto", "label": "Passport Valid Upto", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "passport_place_of_issue", "label": "Passport Place of Issue", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "visa",
        "name": "visa",
        "label": "Visa",
        "columns": 2,
        "fields": [
            {"fieldname": "visa_number", "label": "Visa Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "visa_start_date", "label": "Visa Start Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "visa_valid_upto", "label": "Visa Valid Upto", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "visa_issuing_department", "label": "Visa Issuing Department", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "labour_card",
        "name": "labour_card",
        "label": "Labour Card",
        "columns": 2,
        "fields": [
            {"fieldname": "labour_card_number", "label": "Labour Card Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "labour_card_starting_date", "label": "Labour Card Starting Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "labour_card_valid_upto", "label": "Labour Card Valid Upto", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "labour_card_issuing_department", "label": "Labour Card Issuing Department", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "driving_licence_details",
        "name": "driving_licence_details",
        "label": "Driving Licence Details",
        "columns": 2,
        "fields": [
            {"fieldname": "driving_licence_number", "label": "Driving Licence Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "driving_licence_issue_date", "label": "Driving Licence Issue Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "driving_licence_expiry_date", "label": "Driving Licence Expiry Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "driving_licence_place_of_issue", "label": "Driving Licence Place of Issue", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "emirates_id_details",
        "name": "emirates_id_details",
        "label": "Emirates ID Details",
        "columns": 2,
        "fields": [
            {"fieldname": "emirates_id", "label": "Emirates ID", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "emirates_id_date_of_issue", "label": "Emirates ID Date of Issue", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "emirates_id_valid_upto", "label": "Emirates ID Valid Upto", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "emirates_id_department_of_issue", "label": "Emirates ID Department of Issue", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "proofs",
        "name": "proofs",
        "label": "Proofs",
        "columns": 2,
        "fields": [
            {"fieldname": "visa_attached", "label": "Visa Attached", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "emirates_id_attached", "label": "Emirates ID Attached", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "labour_card_attached", "label": "Labour Card Attached", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "passport_attached", "label": "Passport Attached", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "driving_license_attached", "label": "Driving License Attached", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "insurance_attached", "label": "Insurance Attached", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "bio_cover_letter",
        "name": "bio_cover_letter",
        "label": "Bio / Cover Letter",
        "columns": 1,
        "fields": [
            {"fieldname": "bio", "label": "Bio", "fieldtype": "Text Editor", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "educational_qualification",
        "name": "educational_qualification",
        "label": "Educational Qualification",
        "columns": 1,
        "fields": [
            {"fieldname": "educational_qualifications", "label": "Educational Qualifications", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "previous_work_experience",
        "name": "previous_work_experience",
        "label": "Previous Work Experience",
        "columns": 1,
        "fields": [
            {"fieldname": "previous_work_experience", "label": "Previous Work Experience", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "history_in_company",
        "name": "history_in_company",
        "label": "History In Company",
        "columns": 1,
        "fields": [
            {"fieldname": "history_in_company", "label": "History In Company", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "exit_details",
        "name": "exit_details",
        "label": "Exit Details",
        "columns": 2,
        "fields": [
            {"fieldname": "resignation_letter_date", "label": "Resignation Letter Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "exit_interview_held_on", "label": "Exit Interview Held On", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "leave_encashed", "label": "Leave Encashed", "fieldtype": "Select", "options": "No\nYes", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "relieving_date", "label": "Relieving Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "new_workplace", "label": "New Workplace", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reason_for_leaving", "label": "Reason for Leaving", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "feedback",
        "name": "feedback",
        "label": "Feedback",
        "columns": 1,
        "fields": [
            {"fieldname": "feedback", "label": "Feedback", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]


STANDARD_ADDRESS_SECTIONS = [
    {
        "key": "basic_information",
        "label": "Basic Information",
        "columns": 2,
        "fields": [
            {"fieldname": "address_title", "label": "Address Title", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "address_type", "label": "Address Type", "fieldtype": "Select", "options": "Billing\nShipping\nOffice\nPersonal\nPlant\nPostal\nShop\nSubsidiary\nWarehouse\nCurrent\nPermanent\nOther", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "address_line1", "label": "Address Line 1", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "address_line2", "label": "Address Line 2", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "city", "label": "City / Town", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "county", "label": "County / District", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "state", "label": "State / Province", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "emirate", "label": "Emirate", "fieldtype": "Select", "options": "Abu Dhabi\nAjman\nDubai\nFujairah\nRas Al Khaimah\nSharjah\nUmm Al Quwain", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "country", "label": "Country", "fieldtype": "Link", "options": "Country", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "postal_code", "label": "Postal Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "email_id", "label": "Email Address", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "phone", "label": "Phone", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "fax", "label": "Fax", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Link", "options": "Tax Category", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "flags_status",
        "label": "Flags & Status",
        "columns": 2,
        "fields": [
            {"fieldname": "is_primary_address", "label": "Preferred Billing Address", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_shipping_address", "label": "Preferred Shipping Address", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_company_address", "label": "Is Your Company Address", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "disabled", "label": "Disabled", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "links",
        "label": "Links",
        "columns": 1,
        "fields": [
            {"fieldname": "links", "label": "Linked Entities", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_MODE_OF_PAYMENT_SECTIONS = [
    {
        "key": "basic_information",
        "label": "Basic Information",
        "columns": 2,
        "fields": [
            {"fieldname": "mode_name", "label": "Mode of Payment", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "type", "label": "Type", "fieldtype": "Select", "options": "Cash\nBank\nGeneral\nPhone", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_active", "label": "Status", "fieldtype": "Select", "options": "Active\nInactive", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "description", "label": "Description", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "account_mapping",
        "label": "Account Mapping",
        "columns": 1,
        "fields": [
            {"fieldname": "account_mappings", "label": "Account Mapping Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_CAMPAIGN_SECTIONS = [
    {
        "key": "basic_information",
        "label": "Basic Information",
        "columns": 2,
        "fields": [
            {"fieldname": "campaign_name", "label": "Campaign Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "status", "label": "Status", "fieldtype": "Select", "options": "Active\nInactive\nCompleted", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "description", "label": "Description", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "campaign_schedules",
        "label": "Campaign Schedules",
        "columns": 1,
        "fields": [
            {"fieldname": "schedules", "label": "Campaign Schedules", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_STOCK_RECONCILIATION_SECTIONS = [
    {
        "key": "details",
        "name": "details",
        "label": "Stock Reconciliation Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "posting_date", "label": "Posting Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "company", "label": "Company", "fieldtype": "Link", "options": "Company", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "posting_time", "label": "Posting Time", "fieldtype": "Time", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "purpose", "label": "Purpose", "fieldtype": "Select", "options": "Stock Reconciliation\nOpening Stock", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "edit_posting_date_and_time", "label": "Edit Posting Date and Time", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "default_warehouse",
        "name": "default_warehouse",
        "label": "Default Warehouse",
        "columns": 2,
        "fields": [
            {"fieldname": "default_warehouse", "label": "Default Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_dimensions",
        "name": "accounting_dimensions",
        "label": "Accounting Dimensions",
        "columns": 2,
        "fields": [
            {"fieldname": "difference_account", "label": "Difference Account", "fieldtype": "Link", "options": "Account", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "options": "Cost Center", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "options": "Project", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_STOCK_ENTRY_SECTIONS = [
    {
        "key": "details",
        "name": "details",
        "label": "Stock Entry Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "entry_type", "label": "Stock Entry Type", "fieldtype": "Link", "options": "Stock Entry Type", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "posting_date", "label": "Posting Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "posting_time", "label": "Posting Time", "fieldtype": "Time", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "edit_posting_date_and_time", "label": "Edit Posting Date and Time", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "inspection_required", "label": "Inspection Required", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "from_bom", "label": "From BOM", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "default_warehouse",
        "name": "default_warehouse",
        "label": "Default Warehouse",
        "columns": 2,
        "fields": [
            {"fieldname": "default_source_warehouse", "label": "Default Source Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "default_target_warehouse", "label": "Default Target Warehouse", "fieldtype": "Link", "options": "Warehouse", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_dimensions",
        "name": "accounting_dimensions",
        "label": "Accounting Dimensions",
        "columns": 2,
        "fields": [
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "options": "Project", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "options": "Cost Center", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "other_info",
        "name": "other_info",
        "label": "Other Info",
        "columns": 2,
        "fields": [
            {"fieldname": "is_opening", "label": "Is Opening", "fieldtype": "Select", "options": "No\nYes", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "remarks", "label": "Remarks", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_SUPPLIER_QUOTATION_SECTIONS = [
    {
        "key": "details",
        "label": "Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "date", "label": "Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "supplier", "label": "Supplier", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Supplier"},
            {"fieldname": "valid_till", "label": "Valid Till", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "quotation_number", "label": "Quotation Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_dimensions",
        "label": "Accounting Dimensions",
        "columns": 2,
        "fields": [
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Cost Center"},
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Project"},
        ]
    },
    {
        "key": "currency_and_price_list",
        "label": "Currency and Price List",
        "columns": 2,
        "fields": [
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "exchange_rate", "label": "Exchange Rate", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "base_currency", "label": "Base Currency", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "base_amount", "label": "Base Amount", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Price List"},
            {"fieldname": "ignore_pricing_rule", "label": "Ignore Pricing Rule", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "items",
        "label": "Items",
        "columns": 1,
        "fields": [
            {"fieldname": "items", "label": "Items Table", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "taxes_and_charges",
        "label": "Taxes and Charges",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "shipping_rule", "label": "Shipping Rule", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Shipping Rule"},
            {"fieldname": "purchase_taxes_and_charges_template", "label": "Purchase Taxes and Charges Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Purchase Taxes Template"},
            {"fieldname": "taxes", "label": "Purchase Taxes and Charges Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "total_taxes_and_charges", "label": "Total Taxes and Charges", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
        ]
    },
    {
        "key": "additional_discount",
        "label": "Additional Discount",
        "columns": 2,
        "fields": [
            {"fieldname": "apply_additional_discount_on", "label": "Apply Additional Discount On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Net Total\nGrand Total"},
            {"fieldname": "additional_discount_percentage", "label": "Additional Discount Percentage", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "additional_discount_amount", "label": "Additional Discount Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "coupon_code", "label": "Coupon Code", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Coupon"},
        ]
    },
    {
        "key": "address_and_contact",
        "label": "Address & Contact",
        "columns": 1,
        "fields": [
            {"fieldname": "supplier_address", "label": "Supplier Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
            {"fieldname": "customer_address", "label": "Customer Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
            {"fieldname": "shipping_address_name", "label": "Shipping Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
            {"fieldname": "dispatch_address_name", "label": "Dispatch Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
        ]
    },
    {
        "key": "terms",
        "label": "Terms & Conditions",
        "columns": 1,
        "fields": [
            {"fieldname": "tc_name", "label": "Terms & Conditions", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Terms and Conditions"},
            {"fieldname": "payment_terms", "label": "Payment Terms", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Payment Terms Template"},
            {"fieldname": "delivery_terms", "label": "Delivery Terms", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "print_settings",
        "label": "Print Settings",
        "columns": 2,
        "fields": [
            {"fieldname": "letter_head", "label": "Letter Head", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Letter Head"},
            {"fieldname": "group_same_items", "label": "Group same items", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_DELIVERY_NOTE_SECTIONS = [
    {
        "key": "details",
        "label": "Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "date", "label": "Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Customer"},
            {"fieldname": "posting_time", "label": "Posting Time", "fieldtype": "Time", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "sales_order", "label": "Sales Order", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Sales Order"},
            {"fieldname": "is_return", "label": "Is Return", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_dimensions",
        "label": "Accounting Dimensions",
        "columns": 2,
        "fields": [
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Cost Center"},
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Project"},
        ]
    },
    {
        "key": "currency_and_price_list",
        "label": "Currency and Price List",
        "columns": 2,
        "fields": [
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "exchange_rate", "label": "Exchange Rate", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "base_currency", "label": "Base Currency", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "base_amount", "label": "Base Amount", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Price List"},
        ]
    },
    {
        "key": "items",
        "label": "Items",
        "columns": 1,
        "fields": [
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "set_source_warehouse", "label": "Set Source Warehouse", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Warehouse"},
            {"fieldname": "items", "label": "Items Table", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "taxes_and_charges",
        "label": "Taxes and Charges",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "sales_taxes_template", "label": "Sales Taxes and Charges Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Sales Taxes Template"},
            {"fieldname": "taxes", "label": "Sales Taxes and Charges Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "total_taxes", "label": "Total Taxes and Charges", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
        ]
    },
    {
        "key": "additional_discount",
        "label": "Additional Discount",
        "columns": 2,
        "fields": [
            {"fieldname": "additional_discount_on", "label": "Apply Additional Discount On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Net Total\nGrand Total"},
            {"fieldname": "additional_discount_percent", "label": "Additional Discount Percentage", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "coupon_code", "label": "Coupon Code", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Coupon"},
            {"fieldname": "additional_discount_amount", "label": "Additional Discount Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "address_and_contact",
        "label": "Address & Contact",
        "columns": 1,
        "fields": [
            {"fieldname": "customer_address", "label": "Customer Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
            {"fieldname": "contact_person", "label": "Contact Person", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Contact"},
            {"fieldname": "shipping_address_name", "label": "Shipping Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
            {"fieldname": "dispatch_address_name", "label": "Dispatch Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
            {"fieldname": "territory", "label": "Territory", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Territory"},
        ]
    },
    {
        "key": "terms",
        "label": "Terms & Conditions",
        "columns": 1,
        "fields": [
            {"fieldname": "tc_name", "label": "Terms & Conditions", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Terms and Conditions"},
        ]
    },
    {
        "key": "sales_team",
        "label": "Sales Team",
        "columns": 1,
        "fields": [
            {"fieldname": "sales_team", "label": "Sales Team Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "print_settings",
        "label": "Print Settings",
        "columns": 2,
        "fields": [
            {"fieldname": "letter_head", "label": "Letter Head", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Letter Head"},
            {"fieldname": "group_same_items", "label": "Group same items", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_SALES_ORDER_SECTIONS = [
    {
        "key": "general_details",
        "label": "General Details",
        "columns": 2,
        "fields": [
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Customer"},
            {"fieldname": "current_date", "label": "Current Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "delivery_date", "label": "Delivery Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "order_type", "label": "Order Type", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Sales\nMaintenance"},
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_links",
        "label": "Accounting & Links",
        "columns": 2,
        "fields": [
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Project"},
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Cost Center"},
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Currency"},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Price List"},
            {"fieldname": "mode_of_payment", "label": "Mode of Payment", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Mode of Payment"},
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "items_section",
        "label": "Items Table",
        "columns": 1,
        "fields": [
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "items", "label": "Items Table", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "tax_settings",
        "label": "Tax Settings",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Tax Category"},
            {"fieldname": "sales_taxes_template", "label": "Sales Taxes Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Sales Taxes and Charges Template"},
        ]
    },
    {
        "key": "sales_taxes_charges",
        "label": "Taxes & Totals",
        "columns": 2,
        "fields": [
            {"fieldname": "sales_taxes", "label": "Sales Taxes and Charges Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "total_taxes", "label": "Total Taxes and Charges", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "net_total", "label": "Net Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "advance_paid", "label": "Advance Paid", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "discounts_net_total",
        "label": "Discounts & Net Total",
        "columns": 2,
        "fields": [
            {"fieldname": "additional_discount_on", "label": "Apply Additional Discount On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Net Total\nGrand Total"},
            {"fieldname": "additional_discount_percent", "label": "Discount Percentage", "fieldtype": "Percent", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "coupon_code", "label": "Coupon Code", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Coupon Code"},
            {"fieldname": "additional_discount_amount", "label": "Discount Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "address",
        "label": "Address & Contact",
        "columns": 1,
        "fields": [
            {"fieldname": "addresses", "label": "Address & Contact", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "terms",
        "label": "Terms & Conditions",
        "columns": 1,
        "fields": [
            {"fieldname": "payment_terms", "label": "Payment Terms Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Payment Terms Template"},
            {"fieldname": "payment_schedule", "label": "Payment Schedule Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tc_name", "label": "Terms and Conditions Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Terms and Conditions"},
            {"fieldname": "tc_details", "label": "Terms and Conditions Details", "fieldtype": "Text", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "sales_team",
        "label": "Sales Team",
        "columns": 1,
        "fields": [
            {"fieldname": "sales_team", "label": "Sales Team Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_SALES_INVOICE_SECTIONS = [
    {
        "key": "general_details",
        "label": "General Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "date", "label": "Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Customer"},
            {"fieldname": "posting_time", "label": "Posting Time", "fieldtype": "Time", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "company_tax_id", "label": "Company Tax ID", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "payment_due_date", "label": "Payment Due Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_dimensions",
        "label": "Accounting Dimensions",
        "columns": 2,
        "fields": [
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Cost Center"},
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Project"},
        ]
    },
    {
        "key": "currency_pricelist",
        "label": "Currency and Price List",
        "columns": 2,
        "fields": [
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "exchange_rate", "label": "Exchange Rate", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "base_currency", "label": "Base Currency", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "base_amount", "label": "Base Amount", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Price List"},
        ]
    },
    {
        "key": "item_details",
        "label": "Item Details",
        "columns": 1,
        "fields": [
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "update_stock", "label": "Update Stock", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "items", "label": "Item Details", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "taxes_charges",
        "label": "Taxes and Charges",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "sales_taxes_template", "label": "Sales Taxes and Charges Template", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Sales Taxes Template"},
            {"fieldname": "taxes", "label": "Sales Taxes & Charges Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "totals",
        "label": "Totals",
        "columns": 2,
        "fields": [
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency", "required": True, "read_only": True, "is_custom": False},
            {"fieldname": "rounding_adjustment", "label": "Rounding Adjustment", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "use_default_cost_center", "label": "Use Company default Cost Center for Round off", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "rounded_total", "label": "Rounded Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "total_advance", "label": "Total Advance", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "outstanding_amount", "label": "Outstanding Amount", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
        ]
    },
    {
        "key": "additional_discount",
        "label": "Additional Discount",
        "columns": 2,
        "fields": [
            {"fieldname": "apply_additional_discount_on", "label": "Apply Additional Discount On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Grand Total\nNet Total"},
            {"fieldname": "additional_discount_percentage", "label": "Additional Discount Percentage", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "coupon_code", "label": "Coupon Code", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Coupon"},
            {"fieldname": "additional_discount_amount", "label": "Additional Discount Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_cash_or_non_trade", "label": "Is Cash or Non Trade Discount", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "advance_payments",
        "label": "Advance Payments",
        "columns": 1,
        "fields": [
            {"fieldname": "allocate_advances_automatically", "label": "Allocate Advances Automatically (FIFO)", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "advances", "label": "Advances Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "loyalty_points",
        "label": "Loyalty Points Redemption",
        "columns": 2,
        "fields": [
            {"fieldname": "redeem_loyalty_points", "label": "Redeem Loyalty Points", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "loyalty_points", "label": "Loyalty Points", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "redemption_account", "label": "Redemption Account", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "redemption_cost_center", "label": "Redemption Cost Center", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "address",
        "label": "Address & Office Locations",
        "columns": 1,
        "fields": [
            {"fieldname": "addresses", "label": "Select Address (Billing/Shipping)", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "terms",
        "label": "Payment Terms & Conditions",
        "columns": 1,
        "fields": [
            {"fieldname": "payment_terms", "label": "Payment Terms Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Payment Terms Template"},
            {"fieldname": "payment_schedule", "label": "Payment Schedule Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tc_name", "label": "Terms and Conditions Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Terms and Conditions"},
        ]
    },
    {
        "key": "accounting_details",
        "label": "Accounting Details",
        "columns": 2,
        "fields": [
            {"fieldname": "debit_to", "label": "Debit To", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Account"},
            {"fieldname": "is_opening_entry", "label": "Is Opening Entry", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "No\nYes"},
        ]
    },
    {
        "key": "sales_team",
        "label": "Sales Team",
        "columns": 1,
        "fields": [
            {"fieldname": "sales_team", "label": "Sales Team Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_PURCHASE_ORDER_SECTIONS = [
    {
        "key": "general_details",
        "label": "General Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "date", "label": "Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "required_by", "label": "Required By", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "supplier", "label": "Supplier", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Supplier"},
            {"fieldname": "apply_tax_withholding_amount", "label": "Apply Tax Withholding Amount", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_subcontracted", "label": "Is Subcontracted", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_dimensions",
        "label": "Accounting Dimensions",
        "columns": 2,
        "fields": [
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Cost Center"},
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Project"}
        ]
    },
    {
        "key": "currency_pricelist",
        "label": "Currency and Price List",
        "columns": 2,
        "fields": [
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "exchange_rate", "label": "Exchange Rate", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "base_currency", "label": "Base Currency", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "base_amount", "label": "Base Amount", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Price List"}
        ]
    },
    {
        "key": "items_section",
        "label": "Items",
        "columns": 1,
        "fields": [
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "set_target_warehouse", "label": "Set Target Warehouse", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Warehouse"},
            {"fieldname": "items", "label": "Item Details", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "taxes_charges",
        "label": "Taxes and Charges",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "shipping_rule", "label": "Shipping Rule", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "purchase_taxes_and_charges_template", "label": "Purchase Taxes and Charges Template", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Purchase Taxes and Charges Template"},
            {"fieldname": "incoterm", "label": "Incoterm", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "taxes", "label": "Purchase Taxes and Charges Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "totals",
        "label": "Totals",
        "columns": 2,
        "fields": [
            {"fieldname": "total_quantity", "label": "Total Quantity", "fieldtype": "Float", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "total", "label": "Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "total_taxes_and_charges", "label": "Total Taxes and Charges", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency", "required": True, "read_only": True, "is_custom": False},
            {"fieldname": "disable_rounded_total", "label": "Disable Rounded Total", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "advance_paid", "label": "Advance Paid", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False}
        ]
    },
    {
        "key": "address",
        "label": "Address",
        "columns": 1,
        "fields": [
            {"fieldname": "addresses", "label": "Select Address (Billing/Shipping)", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "terms",
        "label": "Terms",
        "columns": 1,
        "fields": [
            {"fieldname": "payment_terms", "label": "Payment Terms Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Payment Terms Template"},
            {"fieldname": "payment_schedule", "label": "Payment Schedule Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tc_name", "label": "Terms and Conditions Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Terms and Conditions"}
        ]
    },
    {
        "key": "more_info",
        "label": "More Info",
        "columns": 2,
        "fields": [
            {"fieldname": "status", "label": "Status", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "permit_number", "label": "Permit Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reverse_charge_applicable_vat1", "label": "Reverse Charge Applicable (VAT)", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "N\nY"},
            {"fieldname": "recoverable_standard_rated_expenses", "label": "Recoverable Standard Rated Expenses", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reverse_charge_applicable_vat2", "label": "Reverse Charge Applicable", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "N\nY"},
            {"fieldname": "print_heading", "label": "Print Heading", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "print_language", "label": "Print Language", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "from_date", "label": "From Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "to_date", "label": "To Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_internal_supplier", "label": "Is Internal Supplier", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]

STANDARD_PURCHASE_INVOICE_SECTIONS = [
    {
        "key": "primary_details",
        "label": "Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "supplier", "label": "Supplier", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Supplier"},
            {"fieldname": "due_date", "label": "Due Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "date", "label": "Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "posting_time", "label": "Posting Time", "fieldtype": "Time", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "edit_posting_date_and_time", "label": "Edit Posting Date and Time", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_paid", "label": "Is Paid", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_return", "label": "Is Return (Debit Note)", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "return_against", "label": "Return Against (Purchase Invoice)", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "apply_tax_withholding_amount", "label": "Apply Tax Withholding Amount", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "supplier_invoice",
        "label": "Supplier Invoice",
        "columns": 2,
        "fields": [
            {"fieldname": "supplier_invoice_no", "label": "Supplier Invoice No", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "supplier_invoice_date", "label": "Supplier Invoice Date", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_dimensions",
        "label": "Accounting Dimensions",
        "columns": 2,
        "fields": [
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Cost Center"},
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Project"},
        ]
    },
    {
        "key": "currency_and_price_list",
        "label": "Currency and Price List",
        "columns": 2,
        "fields": [
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Price List"},
            {"fieldname": "exchange_rate", "label": "Exchange Rate", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "items",
        "label": "Items",
        "columns": 1,
        "fields": [
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "update_stock", "label": "Update Stock", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_subcontracted", "label": "Is Subcontracted", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "items", "label": "Items Table", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "taxes_and_charges",
        "label": "Taxes and Charges",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "shipping_rule", "label": "Shipping Rule", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "incoterm", "label": "Incoterm", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "purchase_taxes_and_charges_template", "label": "Purchase Taxes and Charges Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Purchase Taxes and Charges Template"},
            {"fieldname": "taxes", "label": "Purchase Taxes and Charges Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "totals",
        "label": "Totals",
        "columns": 2,
        "fields": [
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency", "required": True, "read_only": True, "is_custom": False},
            {"fieldname": "use_company_default_round_off_cost_center", "label": "Use Company Default Round Off Cost Center", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "total_advance", "label": "Total Advance", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
        ]
    },
    {
        "key": "additional_discount",
        "label": "Additional Discount",
        "columns": 2,
        "fields": [
            {"fieldname": "apply_additional_discount_on", "label": "Apply Additional Discount On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Grand Total\nNet Total"},
            {"fieldname": "additional_discount_percentage", "label": "Additional Discount Percentage", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "additional_discount_amount", "label": "Additional Discount Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "advance_payments",
        "label": "Advance Payments",
        "columns": 1,
        "fields": [
            {"fieldname": "set_advances_and_allocate_fifo", "label": "Set Advances and Allocate (FIFO)", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "advances", "label": "Advance Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "write_off",
        "label": "Write Off",
        "columns": 1,
        "fields": [
            {"fieldname": "write_off_amount", "label": "Write Off Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "address_and_contact",
        "label": "Address & Contact",
        "columns": 1,
        "fields": [
            {"fieldname": "addresses", "label": "Select Address (Billing/Shipping)", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "terms",
        "label": "Terms and Conditions",
        "columns": 1,
        "fields": [
            {"fieldname": "payment_terms", "label": "Payment Terms Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Payment Terms Template"},
            {"fieldname": "payment_schedule", "label": "Payment Schedule Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tc_name", "label": "Terms and Conditions Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Terms and Conditions"},
        ]
    },
    {
        "key": "more_info",
        "label": "More Info",
        "columns": 2,
        "fields": [
            {"fieldname": "status", "label": "Status", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "credit_to", "label": "Credit To", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Account"},
            {"fieldname": "is_opening_entry", "label": "Is Opening Entry", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "No\nYes"},
            {"fieldname": "permit_number", "label": "Permit Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reverse_charge_applicable_vat1", "label": "Reverse Charge Applicable (VAT)", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "N\nY"},
            {"fieldname": "recoverable_standard_rated_expenses", "label": "Recoverable Standard Rated Expenses", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reverse_charge_applicable_vat2", "label": "Reverse Charge Applicable", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "N\nY"},
            {"fieldname": "print_heading", "label": "Print Heading", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "print_language", "label": "Print Language", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "instructions", "label": "Instructions", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "remarks", "label": "Remarks", "fieldtype": "Small Text", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_internal_supplier", "label": "Is Internal Supplier", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_PURCHASE_RECEIPT_SECTIONS = [
    {
        "key": "general_details",
        "label": "General Details",
        "columns": 2,
        "fields": [
            {"fieldname": "series", "label": "Series", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "supplier", "label": "Supplier", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Supplier"},
            {"fieldname": "date", "label": "Date", "fieldtype": "Date", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "posting_time", "label": "Posting Time", "fieldtype": "Time", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "supplier_delivery_note", "label": "Supplier Delivery Note", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_return", "label": "Is Return", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "accounting_and_links",
        "label": "Accounting & Links",
        "columns": 2,
        "fields": [
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Cost Center"},
            {"fieldname": "project", "label": "Project", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Project"},
        ]
    },
    {
        "key": "currency_and_price_list",
        "label": "Currency and Price List",
        "columns": 2,
        "fields": [
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": True, "read_only": False, "is_custom": False, "options": "INR\nUSD\nEUR\nGBP\nAED\nSAR"},
            {"fieldname": "exchange_rate", "label": "Exchange Rate", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "base_currency", "label": "Base Currency", "fieldtype": "Data", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "base_amount", "label": "Base Amount", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "price_list", "label": "Price List", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Price List"},
        ]
    },
    {
        "key": "items",
        "label": "Items",
        "columns": 1,
        "fields": [
            {"fieldname": "scan_barcode", "label": "Scan Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "set_target_warehouse", "label": "Set Target Warehouse", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Warehouse"},
            {"fieldname": "accepted_warehouse", "label": "Accepted Warehouse", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Warehouse"},
            {"fieldname": "rejected_warehouse", "label": "Rejected Warehouse", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Warehouse"},
            {"fieldname": "is_subcontracted", "label": "Is Subcontracted", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "items", "label": "Items Table", "fieldtype": "Table", "required": True, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "taxes_and_charges",
        "label": "Taxes and Charges",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "shipping_rule", "label": "Shipping Rule", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Shipping Rule"},
            {"fieldname": "incoterm", "label": "Incoterm", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Incoterm"},
            {"fieldname": "purchase_taxes_and_charges_template", "label": "Purchase Taxes and Charges Template", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Purchase Taxes Template"},
            {"fieldname": "taxes", "label": "Purchase Taxes and Charges Table", "fieldtype": "Table", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "total_taxes_and_charges", "label": "Total Taxes and Charges", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
        ]
    },
    {
        "key": "totals",
        "label": "Totals",
        "columns": 2,
        "fields": [
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency", "required": False, "read_only": True, "is_custom": False},
            {"fieldname": "disable_rounded_total", "label": "Disable Rounded Total", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "additional_discount",
        "label": "Additional Discount",
        "columns": 2,
        "fields": [
            {"fieldname": "apply_additional_discount_on", "label": "Apply Additional Discount On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Grand Total\nNet Total"},
            {"fieldname": "additional_discount_percentage", "label": "Additional Discount Percentage", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "additional_discount_amount", "label": "Additional Discount Amount", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
        ]
    },
    {
        "key": "address_and_contact",
        "label": "Address & Contact",
        "columns": 1,
        "fields": [
            {"fieldname": "supplier_address", "label": "Supplier Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
            {"fieldname": "contact_person", "label": "Contact Person", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Contact"},
            {"fieldname": "shipping_address", "label": "Shipping Address", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Address"},
        ]
    },
    {
        "key": "terms",
        "label": "Terms and Conditions",
        "columns": 1,
        "fields": [
            {"fieldname": "payment_terms", "label": "Payment Terms Template", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Payment Terms Template"},
            {"fieldname": "tc_name", "label": "Terms & Conditions", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Terms and Conditions"},
        ]
    },
    {
        "key": "more_info",
        "label": "More Info",
        "columns": 2,
        "fields": [
            {"fieldname": "status", "label": "Status", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "permit_number", "label": "Permit Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
        ]
    }
]

STANDARD_ITEM_MASTER_SECTIONS = [
    {
        "key": "basic",
        "label": "Basic Info",
        "columns": 2,
        "fields": [
            {"fieldname": "item_code", "label": "Item Code", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "item_name", "label": "Item Name", "fieldtype": "Data", "required": True, "read_only": False, "is_custom": False},
            {"fieldname": "alternate_name", "label": "Alternate Name", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "item_group_id", "label": "Item Group", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "Item Group"},
            {"fieldname": "brand", "label": "Brand", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "model_number", "label": "Model Number", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "hsn_sac_code", "label": "HSN/SAC Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "barcode_type", "label": "Primary Barcode Type", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "CODE128\nEAN13\nUPCA\nEAN8\nCODE39\nISBN\nQR"},
            {"fieldname": "barcode", "label": "Primary Barcode", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "qr_code", "label": "QR Code", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "sku", "label": "SKU", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "tags", "label": "Tags", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "status", "label": "Status", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Active\nInactive\nDiscontinued"},
            {"fieldname": "end_of_life", "label": "End of Life", "fieldtype": "Date", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_stock_item", "label": "Maintain Stock", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_service_item", "label": "Is Service Item", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_asset_item", "label": "Is Fixed Asset", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_manufactured_item", "label": "Is Manufactured Item", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "is_subcontracted_item", "label": "Is Subcontracted Item", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "has_batch_no", "label": "Has Batch No", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "has_serial_no", "label": "Has Serial No", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "has_expiry_date", "label": "Has Expiry Date", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "warranty_tracking", "label": "Warranty Tracking", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "opening_stock", "label": "Opening Stock", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "valuation_rate", "label": "Valuation Rate", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "standard_selling_rate", "label": "Standard Selling Rate", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "inventory",
        "label": "Inventory",
        "columns": 2,
        "fields": [
            {"fieldname": "stock_uom_id", "label": "Default Unit of Measure (UOM)", "fieldtype": "Link", "required": True, "read_only": False, "is_custom": False, "options": "UOM"},
            {"fieldname": "valuation_method", "label": "Valuation Method", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "FIFO\nMoving Average\nLIFO"},
            {"fieldname": "allow_negative_stock", "label": "Allow Negative Stock", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "allow_fractional_qty", "label": "Allow Fractional Quantity", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "decimal_precision", "label": "Decimal Precision", "fieldtype": "Int", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reorder_level", "label": "Reorder Level", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "reorder_qty", "label": "Reorder Quantity", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "safety_stock", "label": "Safety Stock", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "lead_time_days", "label": "Lead Time (Days)", "fieldtype": "Int", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "shelf_life_in_days", "label": "Shelf Life (Days)", "fieldtype": "Int", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "warranty_days", "label": "Warranty (Days)", "fieldtype": "Int", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "variants",
        "label": "Variants",
        "columns": 2,
        "fields": [
            {"fieldname": "variant_based_on", "label": "Variant Based On", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "Item Attribute\nManufacturer"},
            {"fieldname": "manufacturer", "label": "Manufacturer", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "purchasing",
        "label": "Purchasing",
        "columns": 2,
        "fields": [
            {"fieldname": "purchase_uom_id", "label": "Purchase UOM", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "UOM"},
            {"fieldname": "preferred_supplier", "label": "Preferred Supplier", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "min_order_qty", "label": "Minimum Order Qty", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "max_order_qty", "label": "Maximum Order Qty", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "purchase_lead_time", "label": "Purchase Lead Time (Days)", "fieldtype": "Int", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "last_purchase_rate", "label": "Last Purchase Rate", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "allow_purchase", "label": "Allow Purchase", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "country_of_origin", "label": "Country of Origin", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "sales",
        "label": "Sales",
        "columns": 2,
        "fields": [
            {"fieldname": "sales_uom_id", "label": "Sales UOM", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "UOM"},
            {"fieldname": "selling_price", "label": "Standard Selling Price", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "min_selling_price", "label": "Minimum Selling Price", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "max_discount", "label": "Maximum Discount (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "allow_sales", "label": "Allow Sales", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "pricing",
        "label": "Pricing",
        "columns": 2,
        "fields": [
            {"fieldname": "purchase_price", "label": "Purchase Price", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "wholesale_price", "label": "Wholesale Price", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "retail_price", "label": "Retail Price", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "distributor_price", "label": "Distributor Price", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False, "options": "USD\nEUR\nGBP\nINR\nAED\nSAR"}
        ]
    },
    {
        "key": "tax",
        "label": "Tax",
        "columns": 2,
        "fields": [
            {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Select", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "gst_rate", "label": "GST Rate (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "cgst", "label": "CGST (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "sgst", "label": "SGST (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "igst", "label": "IGST (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "manufacturing",
        "label": "Manufacturing",
        "columns": 2,
        "fields": [
            {"fieldname": "default_bom", "label": "Default BOM", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "routing", "label": "Routing", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "production_uom_id", "label": "Production UOM", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "UOM"},
            {"fieldname": "scrap_percentage", "label": "Scrap Percentage (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "yield_percentage", "label": "Yield Percentage (%)", "fieldtype": "Float", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "make_to_stock", "label": "Make to Stock", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "quality",
        "label": "Quality",
        "columns": 2,
        "fields": [
            {"fieldname": "quality_inspection_required", "label": "Quality Inspection Required", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "incoming_inspection", "label": "Incoming Inspection", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "outgoing_inspection", "label": "Outgoing Inspection", "fieldtype": "Check", "required": False, "read_only": False, "is_custom": False}
        ]
    },
    {
        "key": "accounting",
        "label": "Accounting",
        "columns": 2,
        "fields": [
            {"fieldname": "income_account", "label": "Income Account", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Account"},
            {"fieldname": "expense_account", "label": "Expense Account", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Account"},
            {"fieldname": "inventory_account", "label": "Inventory Account", "fieldtype": "Link", "required": False, "read_only": False, "is_custom": False, "options": "Account"},
            {"fieldname": "cost_center", "label": "Cost Center", "fieldtype": "Data", "required": False, "read_only": False, "is_custom": False},
            {"fieldname": "standard_cost", "label": "Standard Cost", "fieldtype": "Currency", "required": False, "read_only": False, "is_custom": False}
        ]
    }
]


def is_matching_section_backend(sec: dict, target: str) -> bool:
    """Helper to match section by key or label case-insensitively."""
    if not sec or not target:
        return False
    norm_target = str(target).lower().replace(" ", "").replace("_", "").replace("-", "")
    sec_key = str(sec.get("key", "")).lower().replace(" ", "").replace("_", "").replace("-", "")
    sec_label = str(sec.get("label", "")).lower().replace(" ", "").replace("_", "").replace("-", "")

    if norm_target in (sec_key, sec_label):
        return True

    # Tax Settings and Sales Taxes Charges are strictly separate sections and must never cross-match
    is_target_tax_settings = norm_target == "taxsettings" or ("tax" in norm_target and "setting" in norm_target)
    is_target_tax_charges = norm_target == "salestaxescharges" or ("tax" in norm_target and ("charge" in norm_target or "table" in norm_target))
    is_sec_tax_settings = sec_key == "taxsettings" or ("tax" in sec_key and "setting" in sec_key) or ("tax" in sec_label and "setting" in sec_label)
    is_sec_tax_charges = sec_key == "salestaxescharges" or ("tax" in sec_key and "charge" in sec_key) or ("tax" in sec_label and "charge" in sec_label)
    if (is_target_tax_settings and is_sec_tax_charges) or (is_target_tax_charges and is_sec_tax_settings):
        return False

    # Customer specific sections
    if norm_target in ("organization", "organizationinfo", "organizationinformation", "sec1") and (sec_key in ("sec1", "organization") or "organization" in sec_label):
        return True
    if norm_target in ("addresscontact", "addressandcontact", "sec2") and (sec_key in ("sec2", "addresscontact") or "address" in sec_label):
        return True
    if norm_target in ("taxlegal", "taxandlegal", "sec4") and (sec_key in ("sec4", "taxlegal") or "tax" in sec_label):
        return True
    if norm_target in ("financial", "financialsettings", "sec5") and (sec_key in ("sec5", "financial") or "financial" in sec_label):
        return True
    if norm_target in ("crmsales", "crmandsales", "sec6") and (sec_key in ("sec6", "crmsales") or "crm" in sec_label or "sales" in sec_label):
        return True
    if norm_target in ("documentskyc", "documentsandkyc", "documents", "kyc", "sec7") and (sec_key in ("sec7", "documentskyc") or "document" in sec_label or "kyc" in sec_label):
        return True
    if norm_target in ("internalcontrols", "internalcontrol", "sec8") and (sec_key in ("sec8", "internalcontrols") or "internal" in sec_label):
        return True

    # Quotation specific sections
    if "discount" in norm_target and ("discount" in sec_key or "discount" in sec_label):
        return True
    if ("total" in norm_target or "margin" in norm_target) and not ("discount" in norm_target):
        if "discount" in sec_key or "discount" in sec_label:
            return False
        if "total" in sec_key or "total" in sec_label or "margin" in sec_label:
            return True

    if norm_target in ("main", "maininfo", "maininformation") and (sec_key in ("main", "maininfo", "maininformation") or "maininfo" in sec_label):
        return True
    if norm_target in ("currencyexchange", "currencyexchangerate", "currency") and ("currency" in sec_key or "currency" in sec_label):
        return True
    if norm_target in ("itemssection", "items", "itemdetails") and ("items" in sec_key or "itemdetails" in sec_label):
        return True
    if norm_target in ("taxes", "taxesandcharges") and ("tax" in sec_key or "tax" in sec_label):
        return True
    if norm_target in ("totals", "quotationtotals") and ("total" in sec_key or "total" in sec_label):
        return True
    if norm_target in ("address", "addresses", "dynamicmappedofficebillinglocations") and ("address" in sec_key or "office" in sec_label or "address" in sec_label):
        return True
    if norm_target in ("paymentterms", "paymentschedule", "paymenttermsschedule") and ("paymentschedule" in sec_key or "paymentterms" in sec_key or "paymentschedule" in sec_label or "paymentterms" in sec_label):
        return True
    if norm_target in ("terms", "termconditions", "termsconditionsdetails", "termsandconditions") and ("termsconditions" in sec_key or "termsdetails" in sec_key or "termsconditions" in sec_label or sec_key == "terms"):
        return True
    if norm_target in ("lostreasons", "competitors", "lostreasonscompetitors") and ("lostreasons" in sec_key or "lostreasons" in sec_label or "competitor" in sec_key or "competitor" in sec_label):
        return True
    if norm_target in ("additional", "additionalinfo", "moreinfo", "moreinformation") and ("additional" in sec_key or "additional" in sec_label or "moreinfo" in sec_key or "moreinfo" in sec_label):
        return True

    # If section is "Address & Contact", match address targets (never collapse a separate pure Contact section into it)
    if "addresscontact" in (sec_key, sec_label) and norm_target in ("address", "addresscontact", "addressandcontact", "addressandcontacts", "sec2"):
        return True

    # Supplier specific 6 sections
    if norm_target in ("identity", "identitycontact", "identityandcontact", "identitylocation") and (sec_key in ("identity", "identitycontact") or "identity" in sec_label):
        return True
    if norm_target in ("procurement", "procurementdetails", "purchasing") and ("procurement" in sec_key or "procurement" in sec_label):
        return True
    if norm_target in ("addresscompliance", "addressesanddocs", "addressesdocs", "compliance") and ("addresscompliance" in sec_key or "compliance" in sec_label or "addresses" in sec_label):
        return True
    if norm_target in ("financial", "taxbanking", "taxandbanking", "banking") and ("financial" in sec_key or "banking" in sec_label):
        return True
    if norm_target in ("accounting", "defaultaccounts") and ("accounting" in sec_key or "accounting" in sec_label):
        return True
    if norm_target in ("settings", "operationalsettings") and ("settings" in sec_key or "settings" in sec_label):
        return True

    # ItemMaster specific sections
    if norm_target in ("basic", "basicinfo", "basicinformation") and (sec_key in ("basic", "basicinfo") or "basic" in sec_label):
        return True
    if norm_target in ("inventory", "stockcontrol", "stock") and (sec_key in ("inventory", "stock") or "inventory" in sec_label or "stock" in sec_label):
        return True
    if norm_target in ("variants", "variantsettings") and ("variant" in sec_key or "variant" in sec_label):
        return True
    if norm_target in ("purchasing", "purchasingsettings") and ("purchas" in sec_key or "purchas" in sec_label):
        return True
    if norm_target in ("sales", "salessettings") and (sec_key in ("sales", "salessettings") or "sales" in sec_label):
        return True
    if norm_target in ("pricing", "pricemanagement") and ("pric" in sec_key or "pric" in sec_label):
        return True
    if norm_target in ("manufacturing", "manufacturingsettings") and ("manufactur" in sec_key or "manufactur" in sec_label):
        return True
    if norm_target in ("quality", "qualitysettings") and ("qualit" in sec_key or "qualit" in sec_label):
        return True
    if norm_target in ("accounting", "deferredaccounting") and ("account" in sec_key or "account" in sec_label):
        return True

    if norm_target in ("territorydetails", "territorydetail", "primaryinformation", "primaryinfo", "territoryinfo") and (
        sec_key in ("territorydetails", "territory_details", "primaryinformation", "primary_information") or 
        "territory" in sec_label or "primary" in sec_label
    ):
        return True

    return False


def apply_precedence_and_resolve(
    doctype: str,
    standard_fields: List[Dict[str, Any]],
    custom_fields: List[Dict[str, Any]],
    property_overrides: Dict[str, Dict[str, Any]],
    saved_layout: Optional[List[Dict[str, Any]]],
    saved_tabs: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Merges configuration sources according to strict precedence rules:
      1. Base Field Definition: Standard metadata or CustomField schema.
      2. Layout Placement: Saved layout determines section location, ordering, and default layout flags.
      3. PropertySetter Overrides: Highest precedence for field properties (hidden, required, read_only, label, etc.).
    """
    # Build fast lookup for base field definitions
    base_fields_map: Dict[str, Dict[str, Any]] = {}
    for sf in standard_fields:
        base_fields_map[sf["fieldname"].lower()] = dict(sf)
    for cf in custom_fields:
        base_fields_map[cf["fieldname"].lower()] = dict(cf)

    def apply_overrides_to_field(field_dict: Dict[str, Any]) -> Dict[str, Any]:
        fn = (field_dict.get("fieldname") or "").lower()
        clean_fn = fn.replace("_", "")
        overrides = property_overrides.get(fn) or property_overrides.get(clean_fn) or {}

        resolved = dict(field_dict)
        if "label" in overrides:
            resolved["label"] = overrides["label"]
            resolved["is_label_customized"] = True
        if "hidden" in overrides:
            resolved["hidden"] = bool(overrides["hidden"])
        if "required" in overrides:
            resolved["required"] = bool(overrides["required"])
        if "read_only" in overrides:
            resolved["read_only"] = bool(overrides["read_only"])
        if "default_value" in overrides:
            resolved["default_value"] = overrides["default_value"]
        if "placeholder" in overrides:
            resolved["placeholder"] = overrides["placeholder"]
        if "options" in overrides:
            resolved["options"] = overrides["options"]
        if "custom_column" in overrides:
            resolved["custom_column"] = overrides["custom_column"]

        return resolved

    resolved_sections: List[Dict[str, Any]] = []
    seen_fieldnames = set()
    seen_normalized = set()

    if saved_layout and isinstance(saved_layout, list) and len(saved_layout) > 0:
        # Pre-process Customer layout: discard single-section corrupted dumps and clean up
        normalized_layout = []
        if doctype.lower() in ["customer"]:
            if len(saved_layout) == 1 and (saved_layout[0].get("key") in ["main", "details"] or "details" in str(saved_layout[0].get("label", "")).lower()):
                saved_layout = None
                normalized_layout = []
            else:
                addr_fieldnames = {"customer_primary_address", "primary_address", "primary_address_country", "country"}
                addr_sec = None
                contact_sec = None
                for sec in saved_layout:
                    if not isinstance(sec, dict):
                        continue
                    if is_matching_section_backend(sec, "address_contact") or sec.get("key") == "sec-2" or sec.get("label") == "Address & Contact":
                        all_fields = list(sec.get("fields", []))
                        addr_fields = [f for f in all_fields if (f.get("fieldname") or "").lower() in addr_fieldnames]
                        contact_fields = [f for f in all_fields if (f.get("fieldname") or "").lower() not in addr_fieldnames]

                        addr_sec = dict(sec)
                        addr_sec["key"] = "sec-2-addr"
                        addr_sec["label"] = "Address"
                        addr_sec["fields"] = addr_fields
                        normalized_layout.append(addr_sec)

                        contact_sec = dict(sec)
                        contact_sec["key"] = "sec-2-contact"
                        contact_sec["label"] = "Contact"
                        contact_sec["fields"] = contact_fields
                        normalized_layout.append(contact_sec)
                    elif is_matching_section_backend(sec, "additional_info"):
                        # Check if fields belong to address or contact
                        remaining = []
                        for f in sec.get("fields", []):
                            fn = (f.get("fieldname") or "").lower()
                            if fn in addr_fieldnames:
                                if addr_sec:
                                    addr_sec["fields"].append(f)
                            elif fn in ["customer_primary_contact", "primary_contact_number", "salutation", "gender"]:
                                if contact_sec:
                                    contact_sec["fields"].append(f)
                            else:
                                remaining.append(f)
                        if remaining:
                            sec_copy = dict(sec)
                            sec_copy["fields"] = remaining
                            normalized_layout.append(sec_copy)
                    else:
                        normalized_layout.append(sec)
        elif doctype.lower() in ["supplier", "suppliers"]:
            if (len(saved_layout) <= 3 and any(isinstance(s, dict) and s.get("key") == "general" for s in saved_layout)) or (len(saved_layout) == 1 and isinstance(saved_layout[0], dict) and saved_layout[0].get("key") in ["main", "details"]):
                saved_layout = None
                normalized_layout = []
            else:
                normalized_layout = saved_layout
        elif doctype.lower() in ["itemmaster", "item", "items"]:
            if (len(saved_layout) <= 3 and any(isinstance(s, dict) and s.get("key") in ["main", "details", "items"] for s in saved_layout)) or (len(saved_layout) == 1 and isinstance(saved_layout[0], dict) and saved_layout[0].get("key") in ["main", "details", "itemmaster_fields"]):
                saved_layout = None
                normalized_layout = []
            else:
                normalized_layout = saved_layout
        elif doctype.lower() in ["salesorder", "sales_order"]:
            has_tax_table = any(isinstance(s, dict) and s.get("key") == "sales_taxes_charges" for s in saved_layout)
            if not has_tax_table:
                tax_table_sec = next((copy.deepcopy(s) for s in STANDARD_SALES_ORDER_SECTIONS if s.get("key") == "sales_taxes_charges"), None)
                if tax_table_sec:
                    new_layout = []
                    inserted = False
                    for s in saved_layout:
                        new_layout.append(s)
                        if isinstance(s, dict) and s.get("key") == "tax_settings":
                            new_layout.append(tax_table_sec)
                            inserted = True
                    if not inserted:
                        new_layout.append(tax_table_sec)
                    normalized_layout = new_layout
                else:
                    normalized_layout = saved_layout
            else:
                normalized_layout = saved_layout
        elif doctype.lower() in ["paymententry", "payment_entry", "paymententries", "payment_entries"]:
            # Guard against corrupted saved layouts where sections were saved empty or all fields dumped into accounting_dimensions
            acc_sec = next((s for s in saved_layout if isinstance(s, dict) and s.get("key") == "accounting_dimensions"), None)
            empty_secs = [s for s in saved_layout if isinstance(s, dict) and len(s.get("fields", [])) == 0]
            if (acc_sec and len(acc_sec.get("fields", [])) > 4) or len(empty_secs) >= 2 or len(saved_layout) < 3:
                saved_layout = None
                normalized_layout = []
            else:
                normalized_layout = saved_layout
        else:
            normalized_layout = saved_layout

        # Authoritative sections and ordering from saved layout
        for sec in normalized_layout:
            if not isinstance(sec, dict):
                continue

            sec_key = sec.get("key") or "section"
            raw_key = str(sec_key).lower().replace(" ", "_")
            is_cust = bool(sec.get("is_custom", False))
            if raw_key.startswith("custom_") or raw_key.startswith("sec_custom") or raw_key.startswith("custom-sec") or raw_key.startswith("custom"):
                is_cust = True

            sec_copy = {
                "key": sec_key,
                "label": sec.get("label") or "Section",
                "columns": sec.get("columns", 2),
                "emptyCols": sec.get("emptyCols"),
                "hidden": bool(sec.get("hidden", False)),
                "read_only": bool(sec.get("read_only", False)),
                "mandatory": bool(sec.get("mandatory", False)),
                "is_custom": is_cust,
                "parent_key": sec.get("parent_key"),
                "is_sub_section": bool(sec.get("is_sub_section", False) or sec.get("parent_key")),
                "fields": []
            }

            for layout_field in sec.get("fields", []):
                if not isinstance(layout_field, dict):
                    continue
                fn = (layout_field.get("fieldname") or "").strip()
                if not fn:
                    continue

                fn_lower = fn.lower()
                fn_norm = fn_lower.replace("_", "")
                base_def = base_fields_map.get(fn_lower) or base_fields_map.get(fn_norm)
                if not base_def:
                    # Deleted custom field still referenced in old layout JSON: do not resurrect
                    if layout_field.get("is_custom") or layout_field.get("is_default") is False or fn_lower.startswith("cf_") or fn_lower.startswith("custom_"):
                        continue
                    base_def = {
                        "fieldname": fn,
                        "label": layout_field.get("label") or format_field_label(fn),
                        "fieldtype": layout_field.get("fieldtype") or "Data",
                        "is_custom": False,
                        "options": layout_field.get("options")
                    }

                merged_field = dict(base_def)
                # Apply layout-level settings (preserve saved fieldtype/options instead of overwriting from raw SQLAlchemy types)
                if "label" in layout_field and layout_field["label"]:
                    merged_field["label"] = layout_field["label"]
                if layout_field.get("is_label_customized"):
                    merged_field["is_label_customized"] = True
                if "fieldtype" in layout_field and layout_field["fieldtype"]:
                    merged_field["fieldtype"] = layout_field["fieldtype"]
                if "options" in layout_field and layout_field["options"]:
                    merged_field["options"] = layout_field["options"]
                if "hidden" in layout_field:
                    merged_field["hidden"] = bool(layout_field["hidden"])
                if "required" in layout_field:
                    merged_field["required"] = bool(layout_field["required"])
                if "read_only" in layout_field:
                    merged_field["read_only"] = bool(layout_field["read_only"])
                if "custom_column" in layout_field:
                    merged_field["custom_column"] = layout_field["custom_column"]

                # Apply PropertySetter overrides (highest precedence)
                fully_resolved_field = apply_overrides_to_field(merged_field)
                if sec_copy.get("read_only"):
                    fully_resolved_field["read_only"] = True
                sec_copy["fields"].append(fully_resolved_field)
                seen_fieldnames.add(fn_lower)
                seen_normalized.add(fn_norm)

            # Check if an existing section already represents this section (deduplication safety across aliases)
            existing_match = next((s for s in resolved_sections if is_matching_section_backend(s, sec_copy["key"]) or is_matching_section_backend(s, sec_copy["label"])), None)
            if existing_match:
                existing_match_fns = {f["fieldname"].lower() for f in existing_match.get("fields", [])}
                for f in sec_copy.get("fields", []):
                    f_fn = f["fieldname"].lower()
                    if f_fn not in existing_match_fns:
                        existing_match["fields"].append(f)
                        existing_match_fns.add(f_fn)
                        seen_fieldnames.add(f_fn)
                        seen_normalized.add(f_fn.replace("_", ""))
            else:
                resolved_sections.append(sec_copy)


        # Preserve the user-saved layout sections and fields faithfully without dumping unmapped DB columns into the last section.
        # 1. Append any custom fields not placed in the saved layout into their designated section
        unplaced_custom = [
            cf for cf in custom_fields
            if cf["fieldname"].lower() not in seen_fieldnames
            and cf["fieldname"].lower().replace("_", "") not in seen_normalized
        ]
        if unplaced_custom and resolved_sections:
            default_target_sec = next(
                (s for s in resolved_sections if is_matching_section_backend(s, "additional_info") or is_matching_section_backend(s, "additional") or is_matching_section_backend(s, "more_info")),
                resolved_sections[0]
            )
            for cf in unplaced_custom:
                cf_fn = cf["fieldname"].lower()
                cf_norm = cf_fn.replace("_", "")
                cf_sec_target = cf.get("section") or "main"
                matched_sec = next(
                    (s for s in resolved_sections if is_matching_section_backend(s, cf_sec_target)),
                    default_target_sec
                )
                matched_sec.setdefault("fields", [])
                sec_fns = {(f.get("fieldname") or "").lower() for f in matched_sec["fields"]}
                sec_norms = {(f.get("fieldname") or "").lower().replace("_", "") for f in matched_sec["fields"]}

                if cf_fn not in sec_fns and cf_norm not in sec_norms:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    if matched_sec.get("read_only"):
                        fully_resolved["read_only"] = True
                    fully_resolved["is_custom"] = True
                    matched_sec["fields"].append(fully_resolved)
                    sec_fns.add(cf_fn)
                    sec_norms.add(cf_norm)
                    seen_fieldnames.add(cf_fn)
                    seen_normalized.add(cf_norm)

    else:
        # No saved layout: Database has no layout snapshot.
        if doctype.lower() in ["quotation"]:
            # Provide exact 10 standard Quotation sections
            raw_sections = copy.deepcopy(STANDARD_QUOTATION_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))

        elif normalize_doctype_name(doctype) in ["user", "users"]:
            # Provide exact standard User sections
            raw_sections = copy.deepcopy(STANDARD_USER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))

        elif normalize_doctype_name(doctype) in ["lead", "leads"]:
            # Provide exact standard Lead sections
            raw_sections = copy.deepcopy(STANDARD_LEAD_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))

        elif normalize_doctype_name(doctype) in ["deliverynote", "delivery_note"]:
            # Provide exact standard Delivery Note sections
            raw_sections = copy.deepcopy(STANDARD_DELIVERY_NOTE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))

        elif normalize_doctype_name(doctype) in ["salesorder", "sales_order"]:
            # Provide exact standard Sales Order sections
            raw_sections = copy.deepcopy(STANDARD_SALES_ORDER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))

        elif normalize_doctype_name(doctype) in ["salesinvoice", "sales_invoice"]:
            # Provide exact standard Sales Invoice sections
            raw_sections = copy.deepcopy(STANDARD_SALES_INVOICE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))

        elif normalize_doctype_name(doctype) in ["purchaseorder", "purchase_order"]:
            # Provide exact standard Purchase Order sections
            raw_sections = copy.deepcopy(STANDARD_PURCHASE_ORDER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))

        elif normalize_doctype_name(doctype) in ["purchaseinvoice", "purchase_invoice"]:
            # Provide exact standard Purchase Invoice sections
            raw_sections = copy.deepcopy(STANDARD_PURCHASE_INVOICE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))

        elif normalize_doctype_name(doctype) in ["purchasereceipt", "purchase_receipt"]:
            # Provide exact standard Purchase Receipt sections
            raw_sections = copy.deepcopy(STANDARD_PURCHASE_RECEIPT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            # Append any custom fields
            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["paymententry", "payment_entry", "paymententries", "payment_entries"]:
            # Provide exact standard Payment Entry sections
            raw_sections = copy.deepcopy(STANDARD_PAYMENT_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["costcenter", "cost_center", "costcenters", "cost_centers"]:
            # Provide exact standard Cost Center sections
            raw_sections = copy.deepcopy(STANDARD_COST_CENTER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["salesperson", "sales_person", "sales person", "salespersons", "sales_persons"]:
            # Provide exact standard Sales Person sections
            raw_sections = copy.deepcopy(STANDARD_SALES_PERSON_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["territory", "territories"]:
            # Provide exact standard Territory sections
            raw_sections = copy.deepcopy(STANDARD_TERRITORY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["materialrequest", "material_request", "materialrequests", "material_requests"]:
            # Provide exact standard Material Request sections
            raw_sections = copy.deepcopy(STANDARD_MATERIAL_REQUEST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["suppliergroup", "supplier_group", "suppliergroups", "supplier_groups"]:
            # Provide exact standard Supplier Group sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["itemgroup", "item_group", "itemgroups", "item_groups"]:
            # Provide exact standard Item Group sections
            raw_sections = copy.deepcopy(STANDARD_ITEM_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["warehouse", "warehouses"]:
            # Provide exact standard Warehouse sections
            raw_sections = copy.deepcopy(STANDARD_WAREHOUSE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["pricelist", "price_list", "pricelists", "price_lists"]:
            # Provide exact standard Price List sections
            raw_sections = copy.deepcopy(STANDARD_PRICE_LIST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["account", "accounts", "accountmaster", "account_master", "account master"]:
            # Provide exact standard Account sections
            raw_sections = copy.deepcopy(STANDARD_ACCOUNT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["journalentry", "journal_entry", "journal entry", "journalentries", "journal_entries"]:
            # Provide exact standard Journal Entry sections
            raw_sections = copy.deepcopy(STANDARD_JOURNAL_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["project", "projects"]:
            # Provide exact standard Project sections
            raw_sections = copy.deepcopy(STANDARD_PROJECT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["employee", "employees", "employeemaster"]:
            # Provide exact standard Employee sections
            raw_sections = copy.deepcopy(STANDARD_EMPLOYEE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["address", "addresses", "addressmaster", "address_master"]:
            # Provide exact standard Address sections
            raw_sections = copy.deepcopy(STANDARD_ADDRESS_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["modeofpayment", "mode_of_payment", "mode of payment", "modeofpayments", "modesofpayment"]:
            # Provide exact standard Mode of Payment sections
            raw_sections = copy.deepcopy(STANDARD_MODE_OF_PAYMENT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["campaign", "campaigns", "campaignmaster", "campaign_master"]:
            # Provide exact standard Campaign sections
            raw_sections = copy.deepcopy(STANDARD_CAMPAIGN_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["uom", "uoms", "uommaster", "uom_master"]:
            # Provide exact standard UOM sections
            raw_sections = copy.deepcopy(STANDARD_UOM_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockreconciliation", "stock_reconciliation", "stockreconciliations", "stock_reconciliations"]:
            # Provide exact standard Stock Reconciliation sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_RECONCILIATION_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockentry", "stock_entry", "stockentries", "stock_entries"]:
            # Provide exact standard Stock Entry sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["supplier", "suppliers"]:
            # Provide exact standard Supplier sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["supplierquotation", "supplier_quotation"]:
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_QUOTATION_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["paymententry", "payment_entry", "paymententries", "payment_entries"]:
            # Provide exact standard Payment Entry sections
            raw_sections = copy.deepcopy(STANDARD_PAYMENT_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["costcenter", "cost_center", "costcenters", "cost_centers"]:
            # Provide exact standard Cost Center sections
            raw_sections = copy.deepcopy(STANDARD_COST_CENTER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["salesperson", "sales_person", "sales person", "salespersons", "sales_persons"]:
            # Provide exact standard Sales Person sections
            raw_sections = copy.deepcopy(STANDARD_SALES_PERSON_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["territory", "territories"]:
            # Provide exact standard Territory sections
            raw_sections = copy.deepcopy(STANDARD_TERRITORY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["materialrequest", "material_request", "materialrequests", "material_requests"]:
            # Provide exact standard Material Request sections
            raw_sections = copy.deepcopy(STANDARD_MATERIAL_REQUEST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["suppliergroup", "supplier_group", "suppliergroups", "supplier_groups"]:
            # Provide exact standard Supplier Group sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["itemgroup", "item_group", "itemgroups", "item_groups"]:
            # Provide exact standard Item Group sections
            raw_sections = copy.deepcopy(STANDARD_ITEM_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["warehouse", "warehouses"]:
            # Provide exact standard Warehouse sections
            raw_sections = copy.deepcopy(STANDARD_WAREHOUSE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["pricelist", "price_list", "pricelists", "price_lists"]:
            # Provide exact standard Price List sections
            raw_sections = copy.deepcopy(STANDARD_PRICE_LIST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["account", "accounts", "accountmaster", "account_master", "account master"]:
            # Provide exact standard Account sections
            raw_sections = copy.deepcopy(STANDARD_ACCOUNT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["journalentry", "journal_entry", "journal entry", "journalentries", "journal_entries"]:
            # Provide exact standard Journal Entry sections
            raw_sections = copy.deepcopy(STANDARD_JOURNAL_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["project", "projects"]:
            # Provide exact standard Project sections
            raw_sections = copy.deepcopy(STANDARD_PROJECT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["employee", "employees", "employeemaster"]:
            # Provide exact standard Employee sections
            raw_sections = copy.deepcopy(STANDARD_EMPLOYEE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["address", "addresses", "addressmaster", "address_master"]:
            # Provide exact standard Address sections
            raw_sections = copy.deepcopy(STANDARD_ADDRESS_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["modeofpayment", "mode_of_payment", "mode of payment", "modeofpayments", "modesofpayment"]:
            # Provide exact standard Mode of Payment sections
            raw_sections = copy.deepcopy(STANDARD_MODE_OF_PAYMENT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["campaign", "campaigns", "campaignmaster", "campaign_master"]:
            # Provide exact standard Campaign sections
            raw_sections = copy.deepcopy(STANDARD_CAMPAIGN_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["uom", "uoms", "uommaster", "uom_master"]:
            # Provide exact standard UOM sections
            raw_sections = copy.deepcopy(STANDARD_UOM_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockreconciliation", "stock_reconciliation", "stockreconciliations", "stock_reconciliations"]:
            # Provide exact standard Stock Reconciliation sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_RECONCILIATION_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockentry", "stock_entry", "stockentries", "stock_entries"]:
            # Provide exact standard Stock Entry sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["supplier", "suppliers"]:
            # Provide exact standard Supplier sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["company", "companies"]:
            # Provide exact standard Company sections
            raw_sections = copy.deepcopy(STANDARD_COMPANY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["paymententry", "payment_entry", "paymententries", "payment_entries"]:
            # Provide exact standard Payment Entry sections
            raw_sections = copy.deepcopy(STANDARD_PAYMENT_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["costcenter", "cost_center", "costcenters", "cost_centers"]:
            # Provide exact standard Cost Center sections
            raw_sections = copy.deepcopy(STANDARD_COST_CENTER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["salesperson", "sales_person", "sales person", "salespersons", "sales_persons"]:
            # Provide exact standard Sales Person sections
            raw_sections = copy.deepcopy(STANDARD_SALES_PERSON_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["territory", "territories"]:
            # Provide exact standard Territory sections
            raw_sections = copy.deepcopy(STANDARD_TERRITORY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["materialrequest", "material_request", "materialrequests", "material_requests"]:
            # Provide exact standard Material Request sections
            raw_sections = copy.deepcopy(STANDARD_MATERIAL_REQUEST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["suppliergroup", "supplier_group", "suppliergroups", "supplier_groups"]:
            # Provide exact standard Supplier Group sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["itemgroup", "item_group", "itemgroups", "item_groups"]:
            # Provide exact standard Item Group sections
            raw_sections = copy.deepcopy(STANDARD_ITEM_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["warehouse", "warehouses"]:
            # Provide exact standard Warehouse sections
            raw_sections = copy.deepcopy(STANDARD_WAREHOUSE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["pricelist", "price_list", "pricelists", "price_lists"]:
            # Provide exact standard Price List sections
            raw_sections = copy.deepcopy(STANDARD_PRICE_LIST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["account", "accounts", "accountmaster", "account_master", "account master"]:
            # Provide exact standard Account sections
            raw_sections = copy.deepcopy(STANDARD_ACCOUNT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["journalentry", "journal_entry", "journal entry", "journalentries", "journal_entries"]:
            # Provide exact standard Journal Entry sections
            raw_sections = copy.deepcopy(STANDARD_JOURNAL_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["project", "projects"]:
            # Provide exact standard Project sections
            raw_sections = copy.deepcopy(STANDARD_PROJECT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["employee", "employees", "employeemaster"]:
            # Provide exact standard Employee sections
            raw_sections = copy.deepcopy(STANDARD_EMPLOYEE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["address", "addresses", "addressmaster", "address_master"]:
            # Provide exact standard Address sections
            raw_sections = copy.deepcopy(STANDARD_ADDRESS_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["modeofpayment", "mode_of_payment", "mode of payment", "modeofpayments", "modesofpayment"]:
            # Provide exact standard Mode of Payment sections
            raw_sections = copy.deepcopy(STANDARD_MODE_OF_PAYMENT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["campaign", "campaigns", "campaignmaster", "campaign_master"]:
            # Provide exact standard Campaign sections
            raw_sections = copy.deepcopy(STANDARD_CAMPAIGN_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["uom", "uoms", "uommaster", "uom_master"]:
            # Provide exact standard UOM sections
            raw_sections = copy.deepcopy(STANDARD_UOM_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockreconciliation", "stock_reconciliation", "stockreconciliations", "stock_reconciliations"]:
            # Provide exact standard Stock Reconciliation sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_RECONCILIATION_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockentry", "stock_entry", "stockentries", "stock_entries"]:
            # Provide exact standard Stock Entry sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["supplier", "suppliers"]:
            # Provide exact standard Supplier sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["opportunity", "opportunities"]:
            # Provide exact standard Opportunity sections
            raw_sections = copy.deepcopy(STANDARD_OPPORTUNITY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["paymententry", "payment_entry", "paymententries", "payment_entries"]:
            # Provide exact standard Payment Entry sections
            raw_sections = copy.deepcopy(STANDARD_PAYMENT_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["costcenter", "cost_center", "costcenters", "cost_centers"]:
            # Provide exact standard Cost Center sections
            raw_sections = copy.deepcopy(STANDARD_COST_CENTER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["salesperson", "sales_person", "sales person", "salespersons", "sales_persons"]:
            # Provide exact standard Sales Person sections
            raw_sections = copy.deepcopy(STANDARD_SALES_PERSON_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["territory", "territories"]:
            # Provide exact standard Territory sections
            raw_sections = copy.deepcopy(STANDARD_TERRITORY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["materialrequest", "material_request", "materialrequests", "material_requests"]:
            # Provide exact standard Material Request sections
            raw_sections = copy.deepcopy(STANDARD_MATERIAL_REQUEST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["suppliergroup", "supplier_group", "suppliergroups", "supplier_groups"]:
            # Provide exact standard Supplier Group sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["itemgroup", "item_group", "itemgroups", "item_groups"]:
            # Provide exact standard Item Group sections
            raw_sections = copy.deepcopy(STANDARD_ITEM_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["warehouse", "warehouses"]:
            # Provide exact standard Warehouse sections
            raw_sections = copy.deepcopy(STANDARD_WAREHOUSE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["pricelist", "price_list", "pricelists", "price_lists"]:
            # Provide exact standard Price List sections
            raw_sections = copy.deepcopy(STANDARD_PRICE_LIST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["account", "accounts", "accountmaster", "account_master", "account master"]:
            # Provide exact standard Account sections
            raw_sections = copy.deepcopy(STANDARD_ACCOUNT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["journalentry", "journal_entry", "journal entry", "journalentries", "journal_entries"]:
            # Provide exact standard Journal Entry sections
            raw_sections = copy.deepcopy(STANDARD_JOURNAL_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["project", "projects"]:
            # Provide exact standard Project sections
            raw_sections = copy.deepcopy(STANDARD_PROJECT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["employee", "employees", "employeemaster"]:
            # Provide exact standard Employee sections
            raw_sections = copy.deepcopy(STANDARD_EMPLOYEE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["address", "addresses", "addressmaster", "address_master"]:
            # Provide exact standard Address sections
            raw_sections = copy.deepcopy(STANDARD_ADDRESS_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["modeofpayment", "mode_of_payment", "mode of payment", "modeofpayments", "modesofpayment"]:
            # Provide exact standard Mode of Payment sections
            raw_sections = copy.deepcopy(STANDARD_MODE_OF_PAYMENT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["campaign", "campaigns", "campaignmaster", "campaign_master"]:
            # Provide exact standard Campaign sections
            raw_sections = copy.deepcopy(STANDARD_CAMPAIGN_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["uom", "uoms", "uommaster", "uom_master"]:
            # Provide exact standard UOM sections
            raw_sections = copy.deepcopy(STANDARD_UOM_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockreconciliation", "stock_reconciliation", "stockreconciliations", "stock_reconciliations"]:
            # Provide exact standard Stock Reconciliation sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_RECONCILIATION_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockentry", "stock_entry", "stockentries", "stock_entries"]:
            # Provide exact standard Stock Entry sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["supplier", "suppliers"]:
            # Provide exact standard Supplier sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["customer", "customers"]:
            # Provide exact standard Customer sections
            raw_sections = copy.deepcopy(STANDARD_CUSTOMER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["paymententry", "payment_entry", "paymententries", "payment_entries"]:
            # Provide exact standard Payment Entry sections
            raw_sections = copy.deepcopy(STANDARD_PAYMENT_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["costcenter", "cost_center", "costcenters", "cost_centers"]:
            # Provide exact standard Cost Center sections
            raw_sections = copy.deepcopy(STANDARD_COST_CENTER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["salesperson", "sales_person", "sales person", "salespersons", "sales_persons"]:
            # Provide exact standard Sales Person sections
            raw_sections = copy.deepcopy(STANDARD_SALES_PERSON_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["territory", "territories"]:
            # Provide exact standard Territory sections
            raw_sections = copy.deepcopy(STANDARD_TERRITORY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["materialrequest", "material_request", "materialrequests", "material_requests"]:
            # Provide exact standard Material Request sections
            raw_sections = copy.deepcopy(STANDARD_MATERIAL_REQUEST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["suppliergroup", "supplier_group", "suppliergroups", "supplier_groups"]:
            # Provide exact standard Supplier Group sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["itemgroup", "item_group", "itemgroups", "item_groups"]:
            # Provide exact standard Item Group sections
            raw_sections = copy.deepcopy(STANDARD_ITEM_GROUP_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["warehouse", "warehouses"]:
            # Provide exact standard Warehouse sections
            raw_sections = copy.deepcopy(STANDARD_WAREHOUSE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["pricelist", "price_list", "pricelists", "price_lists"]:
            # Provide exact standard Price List sections
            raw_sections = copy.deepcopy(STANDARD_PRICE_LIST_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["account", "accounts", "accountmaster", "account_master", "account master"]:
            # Provide exact standard Account sections
            raw_sections = copy.deepcopy(STANDARD_ACCOUNT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["journalentry", "journal_entry", "journal entry", "journalentries", "journal_entries"]:
            # Provide exact standard Journal Entry sections
            raw_sections = copy.deepcopy(STANDARD_JOURNAL_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["project", "projects"]:
            # Provide exact standard Project sections
            raw_sections = copy.deepcopy(STANDARD_PROJECT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["employee", "employees", "employeemaster"]:
            # Provide exact standard Employee sections
            raw_sections = copy.deepcopy(STANDARD_EMPLOYEE_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["address", "addresses", "addressmaster", "address_master"]:
            # Provide exact standard Address sections
            raw_sections = copy.deepcopy(STANDARD_ADDRESS_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["modeofpayment", "mode_of_payment", "mode of payment", "modeofpayments", "modesofpayment"]:
            # Provide exact standard Mode of Payment sections
            raw_sections = copy.deepcopy(STANDARD_MODE_OF_PAYMENT_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["campaign", "campaigns", "campaignmaster", "campaign_master"]:
            # Provide exact standard Campaign sections
            raw_sections = copy.deepcopy(STANDARD_CAMPAIGN_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_fields = []
                for fld in sec.get("fields", []):
                    fn = fld["fieldname"]
                    meta = copy.deepcopy(fld)
                    if fn in property_overrides:
                        for prop, val in property_overrides[fn].items():
                            if prop == "hidden":
                                meta["hidden"] = val in ("1", "true", "True", True, 1)
                            elif prop == "read_only":
                                meta["read_only"] = val in ("1", "true", "True", True, 1)
                            elif prop == "required":
                                meta["required"] = val in ("1", "true", "True", True, 1)
                            elif prop == "label":
                                meta["label"] = str(val)
                            elif prop == "custom_column":
                                meta["custom_column"] = str(val)
                    sec_fields.append(meta)
                sec["fields"] = sec_fields
                resolved_sections.append(sec)
        elif normalize_doctype_name(doctype) in ["uom", "uoms", "uommaster", "uom_master"]:
            # Provide exact standard UOM sections
            raw_sections = copy.deepcopy(STANDARD_UOM_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockreconciliation", "stock_reconciliation", "stockreconciliations", "stock_reconciliations"]:
            # Provide exact standard Stock Reconciliation sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_RECONCILIATION_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["stockentry", "stock_entry", "stockentries", "stock_entries"]:
            # Provide exact standard Stock Entry sections
            raw_sections = copy.deepcopy(STANDARD_STOCK_ENTRY_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["supplier", "suppliers"]:
            # Provide exact standard Supplier sections
            raw_sections = copy.deepcopy(STANDARD_SUPPLIER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in ["itemmaster", "item", "items"]:
            # Provide exact standard Item Master sections
            raw_sections = copy.deepcopy(STANDARD_ITEM_MASTER_SECTIONS)
            resolved_sections = []
            for sec in raw_sections:
                sec_copy = dict(sec)
                sec_copy["hidden"] = False
                sec_copy["read_only"] = False
                sec_copy["mandatory"] = False
                sec_copy["is_custom"] = False
                resolved_fields = []
                for f in sec.get("fields", []):
                    fn = f["fieldname"]
                    base_def = base_fields_map.get(fn.lower()) or base_fields_map.get(fn.lower().replace("_", "")) or dict(f)
                    merged = {**base_def, **f}
                    fully_resolved = apply_overrides_to_field(merged)
                    resolved_fields.append(fully_resolved)
                    seen_fieldnames.add(fn.lower())
                    seen_normalized.add(fn.lower().replace("_", ""))
                sec_copy["fields"] = resolved_fields
                resolved_sections.append(sec_copy)

            unplaced_custom = [
                cf for cf in custom_fields
                if cf["fieldname"].lower() not in seen_fieldnames
                and cf["fieldname"].lower().replace("_", "") not in seen_normalized
            ]
            if unplaced_custom and resolved_sections:
                target_sec = resolved_sections[-1]
                for cf in unplaced_custom:
                    fully_resolved = apply_overrides_to_field(dict(cf))
                    fully_resolved["is_custom"] = True
                    target_sec["fields"].append(fully_resolved)

            all_resolved_fields = []
            for s in resolved_sections:
                all_resolved_fields.extend(s.get("fields", []))
        elif normalize_doctype_name(doctype) in [
            "quotationitem", "salestaxesandcharges", "paymentschedule",
            "salesorderitem", "salesinvoiceitem", "deliverynoteitem",
            "purchaseorderitem", "purchaseinvoiceitem", "purchasereceiptitem",
            "supplierquotationitem"
        ]:
            all_base_fields = []
            for sf in standard_fields:
                all_base_fields.append(apply_overrides_to_field(sf))
            for cf in custom_fields:
                all_base_fields.append(apply_overrides_to_field(cf))

            norm_dt = normalize_doctype_name(doctype)
            if not all_base_fields:
                if "tax" in norm_dt:
                    for tf in STANDARD_TAX_TABLE_FIELDS:
                        all_base_fields.append(apply_overrides_to_field(dict(tf)))
                elif "item" in norm_dt:
                    for itf in STANDARD_ITEM_TABLE_FIELDS:
                        all_base_fields.append(apply_overrides_to_field(dict(itf)))

            if all_base_fields:
                resolved_sections = [{
                    "key": "main",
                    "label": f"{doctype} Fields",
                    "columns": 2,
                    "hidden": False,
                    "read_only": False,
                    "mandatory": False,
                    "is_custom": False,
                    "fields": all_base_fields
                }]
            else:
                resolved_sections = []
            all_resolved_fields = all_base_fields
        else:
            all_base_fields = []
            for sf in standard_fields:
                all_base_fields.append(apply_overrides_to_field(sf))
            for cf in custom_fields:
                all_base_fields.append(apply_overrides_to_field(cf))

            if all_base_fields:
                clean_name = doctype.replace("Item", " Item").replace("Tax", " Tax").strip()
                resolved_sections = [{
                    "key": "main",
                    "label": f"{clean_name} Details",
                    "columns": 2,
                    "hidden": False,
                    "read_only": False,
                    "mandatory": False,
                    "is_custom": False,
                    "fields": all_base_fields
                }]
            else:
                resolved_sections = []
            all_resolved_fields = all_base_fields

    if resolved_sections:
        # Prune empty fallback sections (e.g. additional_info with 0 fields)
        resolved_sections = [
            s for s in resolved_sections
            if (s.get("fields") and len(s.get("fields")) > 0) or not is_matching_section_backend(s, "additional_info")
        ]

        # Compile the flat resolved fields list from saved layout sections
        all_resolved_fields = []
        registered_keys = set()
        for sec in resolved_sections:
            for f in sec.get("fields", []):
                fn = f["fieldname"].lower()
                if fn not in registered_keys:
                    all_resolved_fields.append(f)
                    registered_keys.add(fn)

    # Absolute Safety Guard: If resolved_sections is empty or has zero fields across all sections, fallback to standard sections
    if not resolved_sections or sum(len(s.get("fields", [])) for s in resolved_sections) == 0:
        clean_name = normalize_doctype_name(doctype)
        if clean_name in ["quotation"]:
            resolved_sections = copy.deepcopy(STANDARD_QUOTATION_SECTIONS)
        elif clean_name in ["salesorder", "sales_order"]:
            resolved_sections = copy.deepcopy(STANDARD_SALES_ORDER_SECTIONS)
        elif clean_name in ["salesinvoice", "sales_invoice"]:
            resolved_sections = copy.deepcopy(STANDARD_SALES_INVOICE_SECTIONS)
        elif clean_name in ["purchaseorder", "purchase_order"]:
            resolved_sections = copy.deepcopy(STANDARD_PURCHASE_ORDER_SECTIONS)
        elif clean_name in ["purchaseinvoice", "purchase_invoice"]:
            resolved_sections = copy.deepcopy(STANDARD_PURCHASE_INVOICE_SECTIONS)
        elif clean_name in ["purchasereceipt", "purchase_receipt"]:
            resolved_sections = copy.deepcopy(STANDARD_PURCHASE_RECEIPT_SECTIONS)
        elif clean_name in ["deliverynote", "delivery_note"]:
            resolved_sections = copy.deepcopy(STANDARD_DELIVERY_NOTE_SECTIONS)
        elif clean_name in ["supplierquotation", "supplier_quotation"]:
            resolved_sections = copy.deepcopy(STANDARD_SUPPLIER_QUOTATION_SECTIONS)
        elif clean_name in ["user", "users"]:
            resolved_sections = copy.deepcopy(STANDARD_USER_SECTIONS)
        elif clean_name in ["lead", "leads"]:
            resolved_sections = copy.deepcopy(STANDARD_LEAD_SECTIONS)
        elif clean_name in ["company", "companies"]:
            resolved_sections = copy.deepcopy(STANDARD_COMPANY_SECTIONS)
        elif clean_name in ["costcenter", "cost_center", "costcenters", "cost_centers"]:
            resolved_sections = copy.deepcopy(STANDARD_COST_CENTER_SECTIONS)
        elif clean_name in ["paymententry", "payment_entry", "paymententries", "payment_entries"]:
            resolved_sections = copy.deepcopy(STANDARD_PAYMENT_ENTRY_SECTIONS)
        elif clean_name in ["salesperson", "sales_person", "sales person", "salespersons", "sales_persons"]:
            resolved_sections = copy.deepcopy(STANDARD_SALES_PERSON_SECTIONS)
        elif clean_name in ["territory", "territories"]:
            resolved_sections = copy.deepcopy(STANDARD_TERRITORY_SECTIONS)
        elif clean_name in ["materialrequest", "material_request", "materialrequests", "material_requests"]:
            resolved_sections = copy.deepcopy(STANDARD_MATERIAL_REQUEST_SECTIONS)
        elif clean_name in ["suppliergroup", "supplier_group", "suppliergroups", "supplier_groups"]:
            resolved_sections = copy.deepcopy(STANDARD_SUPPLIER_GROUP_SECTIONS)
        elif clean_name in ["itemgroup", "item_group", "itemgroups", "item_groups"]:
            resolved_sections = copy.deepcopy(STANDARD_ITEM_GROUP_SECTIONS)
        elif clean_name in ["warehouse", "warehouses"]:
            resolved_sections = copy.deepcopy(STANDARD_WAREHOUSE_SECTIONS)
        elif clean_name in ["pricelist", "price_list", "price list", "pricelists", "price_lists"]:
            resolved_sections = copy.deepcopy(STANDARD_PRICE_LIST_SECTIONS)
        elif clean_name in ["account", "accounts", "accountmaster", "account_master", "account master"]:
            resolved_sections = copy.deepcopy(STANDARD_ACCOUNT_SECTIONS)
        elif clean_name in ["journalentry", "journal_entry", "journal entry", "journalentries", "journal_entries"]:
            resolved_sections = copy.deepcopy(STANDARD_JOURNAL_ENTRY_SECTIONS)
        elif clean_name in ["project", "projects"]:
            resolved_sections = copy.deepcopy(STANDARD_PROJECT_SECTIONS)
        elif clean_name in ["employee", "employees", "employeemaster"]:
            resolved_sections = copy.deepcopy(STANDARD_EMPLOYEE_SECTIONS)
        elif clean_name in ["address", "addresses", "addressmaster", "address_master"]:
            resolved_sections = copy.deepcopy(STANDARD_ADDRESS_SECTIONS)
        elif clean_name in ["modeofpayment", "mode_of_payment", "mode of payment", "modeofpayments", "modesofpayment"]:
            resolved_sections = copy.deepcopy(STANDARD_MODE_OF_PAYMENT_SECTIONS)
        elif clean_name in ["campaign", "campaigns", "campaignmaster", "campaign_master"]:
            resolved_sections = copy.deepcopy(STANDARD_CAMPAIGN_SECTIONS)
        elif clean_name in ["uom", "uoms", "uommaster", "uom_master"]:
            resolved_sections = copy.deepcopy(STANDARD_UOM_SECTIONS)
        elif clean_name in ["stockreconciliation", "stock_reconciliation", "stockreconciliations", "stock_reconciliations"]:
            resolved_sections = copy.deepcopy(STANDARD_STOCK_RECONCILIATION_SECTIONS)
        elif clean_name in ["stockentry", "stock_entry", "stockentries", "stock_entries"]:
            resolved_sections = copy.deepcopy(STANDARD_STOCK_ENTRY_SECTIONS)
        elif clean_name in ["opportunity", "opportunities"]:
            resolved_sections = copy.deepcopy(STANDARD_OPPORTUNITY_SECTIONS)
        elif clean_name in ["customer", "customers"]:
            resolved_sections = copy.deepcopy(STANDARD_CUSTOMER_SECTIONS)
        elif clean_name in ["supplier", "suppliers"]:
            resolved_sections = copy.deepcopy(STANDARD_SUPPLIER_SECTIONS)
        elif clean_name in ["itemmaster", "item", "items"]:
            resolved_sections = copy.deepcopy(STANDARD_ITEM_MASTER_SECTIONS)
        elif "item" in clean_name and clean_name not in ["itemmaster", "item", "items"]:
            resolved_sections = [{
                "key": "main",
                "label": f"{doctype} Fields",
                "columns": 2,
                "hidden": False,
                "read_only": False,
                "mandatory": False,
                "is_custom": False,
                "fields": copy.deepcopy(STANDARD_ITEM_TABLE_FIELDS)
            }]
        elif "tax" in clean_name:
            resolved_sections = [{
                "key": "main",
                "label": f"{doctype} Fields",
                "columns": 2,
                "hidden": False,
                "read_only": False,
                "mandatory": False,
                "is_custom": False,
                "fields": copy.deepcopy(STANDARD_TAX_TABLE_FIELDS)
            }]
        elif standard_fields or custom_fields:
            all_fields = [apply_overrides_to_field(dict(f)) for f in (standard_fields + custom_fields)]
            resolved_sections = [{
                "key": "main",
                "label": f"{doctype} Details",
                "columns": 2,
                "hidden": False,
                "read_only": False,
                "mandatory": False,
                "is_custom": False,
                "fields": all_fields
            }]

        all_resolved_fields = []
        for s in resolved_sections:
            all_resolved_fields.extend(s.get("fields", []))

    clean_dt = normalize_doctype_name(doctype)
    has_column = clean_dt in DOC_TYPES_WITH_CUSTOM_FIELDS_COLUMN

    derived_tabs = []
    seen_tab_keys = set()
    for s in resolved_sections:
        t_label = s.get("tab")
        t_key = s.get("tab_key") or t_label
        if t_label or t_key:
            norm_tk = normalize_doctype_name(str(t_key or t_label))
            if norm_tk and norm_tk not in seen_tab_keys:
                seen_tab_keys.add(norm_tk)
                derived_tabs.append({"key": str(t_key or t_label), "label": str(t_label or t_key)})

    final_tabs = saved_tabs if (saved_tabs and isinstance(saved_tabs, list) and len(saved_tabs) > 0) else derived_tabs

    return {
        "doctype": doctype,
        "metadata_version": 1,
        "fields": all_resolved_fields,
        "custom_fields": custom_fields,
        "sections": resolved_sections,
        "tabs": final_tabs,
        "property_overrides": property_overrides,
        "layout": saved_layout,
        "saved_layout": saved_layout,
        "has_saved_layout": bool(saved_layout),
        "capabilities": {
            "supports_custom_fields_persistence": has_column,
            "has_custom_fields_column": has_column,
            "is_item_master": clean_dt in ["itemmaster", "item"]
        }
    }


def resolve_doctype_customisation(doctype: str, db: Session, current_user: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Central Backend Customisation Resolver Entry Point:
    Resolves standard fields, custom fields, PropertySetters, and layouts for any DocType
    under the active authenticated tenant schema and company context.
    """
    from app.global_customization.company_context import resolve_validated_company_context
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]

    model_class = find_sqlalchemy_model(doctype)

    # 1. Standard Fields from reflected model
    standard_fields = extract_standard_fields(model_class) if model_class else []

    # 2. Custom Fields for active company
    custom_fields = fetch_custom_fields(doctype, db, company_id=company_id)

    # 3. PropertySetter overrides
    property_overrides = fetch_property_setters(doctype, db, company_id=company_id)

    # 4. Saved form layout and tabs
    saved_layout = fetch_saved_layout(doctype, db, company_id=company_id)
    saved_tabs = fetch_saved_tabs(doctype, db, company_id=company_id)

    # 5. Precedence resolution
    return apply_precedence_and_resolve(
        doctype=model_class.__name__ if model_class else doctype,
        standard_fields=standard_fields,
        custom_fields=custom_fields,
        property_overrides=property_overrides,
        saved_layout=saved_layout,
        saved_tabs=saved_tabs
    )
