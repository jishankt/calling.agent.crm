"""Canonical Layout Definition for Supplier."""

SUPPLIER_CANONICAL_LAYOUT = {
    "doctype": "Supplier",
    "schema_version": 2,
    "layout_version": 1,
    "layout_type": "canonical",
    "default_target_section": "additional_info",
    "field_aliases": {},
    "companion_fields": {},
    "widgets": {},
    "tabs": [
        {
            "key": "main_info",
            "label": "Supplier Details",
            "description": "Identity & classification",
            "section_keys": [
                "main_info"
            ]
        },
        {
            "key": "contact_info",
            "label": "Contact",
            "description": "Primary contact & channels",
            "section_keys": [
                "contact_info"
            ]
        },
        {
            "key": "financial_tax",
            "label": "Financial & Tax",
            "description": "Currency, credit & tax",
            "section_keys": [
                "financial_tax"
            ]
        },
        {
            "key": "additional_info",
            "label": "Additional",
            "description": "Compliance, notes & tables",
            "section_keys": [
                "additional_info"
            ]
        }
    ],
    "sections": [
        {
            "key": "main_info",
            "label": "Supplier Details",
            "description": "Identity & classification",
            "tab": "Supplier Details",
            "tab_key": "main_info",
            "columns": 2,
            "order": 1,
            "section_order": 1,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "naming_series",
                    "label": "Naming Series",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "supplier_code",
                    "label": "Supplier Code",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "supplier_name",
                    "label": "Supplier Name",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "legal_name",
                    "label": "Legal Name",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "supplier_type",
                    "label": "Supplier Type",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "supplier_group",
                    "label": "Supplier Group",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "territory",
                    "label": "Territory",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "status",
                    "label": "Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "supplier_owner",
                    "label": "Supplier Owner",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "assigned_buyer",
                    "label": "Assigned Buyer",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "is_preferred",
                    "label": "Is Preferred",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_disabled",
                    "label": "Is Disabled",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_frozen",
                    "label": "Is Frozen",
                    "fieldtype": "Check"
                }
            ]
        },
        {
            "key": "contact_info",
            "label": "Contact",
            "description": "Primary contact & channels",
            "tab": "Contact",
            "tab_key": "contact_info",
            "columns": 2,
            "order": 2,
            "section_order": 2,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "primary_contact",
                    "label": "Primary Contact",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "designation",
                    "label": "Designation",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "mobile_number",
                    "label": "Mobile Number",
                    "fieldtype": "Phone",
                    "required": True
                },
                {
                    "fieldname": "alt_number",
                    "label": "Alt Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "email",
                    "label": "Email",
                    "fieldtype": "Email",
                    "required": True
                },
                {
                    "fieldname": "whatsapp",
                    "label": "Whatsapp",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "website",
                    "label": "Website",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "pref_communication",
                    "label": "Pref Communication",
                    "fieldtype": "Data"
                }
            ]
        },
        {
            "key": "financial_tax",
            "label": "Financial & Tax",
            "description": "Currency, credit & tax",
            "tab": "Financial & Tax",
            "tab_key": "financial_tax",
            "columns": 2,
            "order": 3,
            "section_order": 3,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "currency",
                    "label": "Currency",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "payment_terms",
                    "label": "Payment Terms",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "payment_terms_template_id",
                    "label": "Payment Terms Template Id",
                    "fieldtype": "Link",
                    "options": "payment_terms_templates"
                },
                {
                    "fieldname": "credit_days",
                    "label": "Credit Days",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "credit_limit",
                    "label": "Credit Limit",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "default_payable_account",
                    "label": "Default Payable Account",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tax_category",
                    "label": "Tax Category",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tax_template",
                    "label": "Tax Template",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "trn_vat_number",
                    "label": "Trn Vat Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "iban",
                    "label": "IBAN",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "swift_code",
                    "label": "SWIFT Code",
                    "fieldtype": "Data"
                }
            ]
        },
        {
            "key": "additional_info",
            "label": "Additional",
            "description": "Compliance, notes & tables",
            "tab": "Additional",
            "tab_key": "additional_info",
            "columns": 2,
            "order": 4,
            "section_order": 4,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "supplier_since",
                    "label": "Supplier Since",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "territory_id",
                    "label": "Territory Id",
                    "fieldtype": "Link",
                    "options": "territories"
                },
                {
                    "fieldname": "trade_license_no",
                    "label": "Trade License No",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "trade_license_expiry",
                    "label": "Trade License Expiry",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "company_reg_no",
                    "label": "Company Reg No",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "customs_code",
                    "label": "Customs Code",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "bank_details",
                    "label": "Bank Details",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "purchase_category",
                    "label": "Purchase Category",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "lead_time_days",
                    "label": "Lead Time Days",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "pref_delivery_method",
                    "label": "Pref Delivery Method",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "supplier_rating",
                    "label": "Supplier Rating",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "moq",
                    "label": "Moq",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "incoterms",
                    "label": "Incoterms",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "allow_purchase_invoice_without_po",
                    "label": "Allow Purchase Invoice Without Po",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "allow_purchase_invoice_without_pr",
                    "label": "Allow Purchase Invoice Without Pr",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "block_supplier",
                    "label": "Block Supplier",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "freeze_reason",
                    "label": "Freeze Reason",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "internal_notes",
                    "label": "Internal Notes",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "approved_by",
                    "label": "Approved By",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "approval_date",
                    "label": "Approval Date",
                    "fieldtype": "Datetime"
                },
                {
                    "fieldname": "accounts",
                    "label": "Accounts",
                    "fieldtype": "Table",
                    "options": "SupplierAccount"
                },
                {
                    "fieldname": "documents",
                    "label": "Documents",
                    "fieldtype": "Table",
                    "options": "SupplierDocument"
                },
                {
                    "fieldname": "contacts",
                    "label": "Contacts",
                    "fieldtype": "Table",
                    "options": "ContactModel"
                }
            ]
        }
    ]
}
