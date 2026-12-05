"""Canonical Layout Definition for Customer."""

CUSTOMER_CANONICAL_LAYOUT = {
    "doctype": "Customer",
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
            "label": "Basic Details",
            "description": "Customer identity & classification",
            "section_keys": [
                "main_info"
            ]
        },
        {
            "key": "contact_address",
            "label": "Contact & Address",
            "description": "Communication & location",
            "section_keys": [
                "contact_address"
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
            "description": "Notes & extra settings",
            "section_keys": [
                "additional_info"
            ]
        }
    ],
    "sections": [
        {
            "key": "main_info",
            "label": "Basic Details",
            "description": "Customer identity & classification",
            "tab": "Basic Details",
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
                    "fieldname": "customer_name",
                    "label": "Customer Name",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "customer_type",
                    "label": "Customer Type",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "customer_group",
                    "label": "Customer Group",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "territory",
                    "label": "Territory",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "salutation",
                    "label": "Salutation",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "gender",
                    "label": "Gender",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "account_manager",
                    "label": "Account Manager",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "status",
                    "label": "Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "disabled",
                    "label": "Disabled",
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
            "key": "contact_address",
            "label": "Contact & Address",
            "description": "Communication & location",
            "tab": "Contact & Address",
            "tab_key": "contact_address",
            "columns": 2,
            "order": 2,
            "section_order": 2,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "email_id",
                    "label": "Email Id",
                    "fieldtype": "Email"
                },
                {
                    "fieldname": "mobile_no",
                    "label": "Mobile No",
                    "fieldtype": "Phone"
                },
                {
                    "fieldname": "website",
                    "label": "Website",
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
                    "fieldname": "payment_terms",
                    "label": "Payment Terms",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "credit_limit",
                    "label": "Credit Limit",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "tax_category",
                    "label": "Tax Category",
                    "fieldtype": "Data"
                }
            ]
        },
        {
            "key": "additional_info",
            "label": "Additional",
            "description": "Notes & extra settings",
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
                    "fieldname": "customer_code",
                    "label": "Customer Code",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "customer_since",
                    "label": "Customer Since",
                    "fieldtype": "Datetime"
                },
                {
                    "fieldname": "industry",
                    "label": "Industry",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "market_segment",
                    "label": "Market Segment",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "first_name",
                    "label": "First Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "middle_name",
                    "label": "Middle Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "last_name",
                    "label": "Last Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "full_name",
                    "label": "Full Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "primary_contact_number",
                    "label": "Primary Contact Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "phone_no",
                    "label": "Phone No",
                    "fieldtype": "Phone"
                },
                {
                    "fieldname": "whatsapp_no",
                    "label": "Whatsapp No",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tax_registration_no",
                    "label": "Tax Registration No",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "trade_license_no",
                    "label": "Trade License No",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "trade_license_issued",
                    "label": "Trade License Issued",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "trade_license_expiry",
                    "label": "Trade License Expiry",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "legal_document",
                    "label": "Legal Document",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "lead_source",
                    "label": "Lead Source",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "sales_person",
                    "label": "Sales Person",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "currency",
                    "label": "Currency",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "credit_used",
                    "label": "Credit Used",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "credit_available",
                    "label": "Credit Available",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "price_list",
                    "label": "Price List",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tax_template",
                    "label": "Tax Template",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "is_tax_payer",
                    "label": "Is Tax Payer",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "loyalty_program",
                    "label": "Loyalty Program",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "loyalty_tier",
                    "label": "Loyalty Tier",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "loyalty_points",
                    "label": "Loyalty Points",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "campaign",
                    "label": "Campaign",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "sales_stage",
                    "label": "Sales Stage",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "customer_category",
                    "label": "Customer Category",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "annual_revenue",
                    "label": "Annual Revenue",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "employee_count",
                    "label": "Employee Count",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "approval_date",
                    "label": "Approval Date",
                    "fieldtype": "Datetime"
                },
                {
                    "fieldname": "verified_by",
                    "label": "Verified By",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "verification_date",
                    "label": "Verification Date",
                    "fieldtype": "Datetime"
                },
                {
                    "fieldname": "freeze_reason",
                    "label": "Freeze Reason",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "notes",
                    "label": "Notes",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tags",
                    "label": "Tags",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "is_blacklisted",
                    "label": "Is Blacklisted",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_internal_customer",
                    "label": "Is Internal Customer",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "kyc_status",
                    "label": "KYC Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "kyc_submitted_on",
                    "label": "Kyc Submitted On",
                    "fieldtype": "Datetime"
                },
                {
                    "fieldname": "kyc_verified_on",
                    "label": "Kyc Verified On",
                    "fieldtype": "Datetime"
                },
                {
                    "fieldname": "customer_group_id",
                    "label": "Customer Group Id",
                    "fieldtype": "Link",
                    "options": "customer_groups"
                },
                {
                    "fieldname": "lead_id",
                    "label": "Lead Id",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "addresses",
                    "label": "Addresses",
                    "fieldtype": "Table",
                    "options": "CustomerAddress"
                },
                {
                    "fieldname": "contacts",
                    "label": "Contacts",
                    "fieldtype": "Table",
                    "options": "CustomerContact"
                },
                {
                    "fieldname": "documents",
                    "label": "Documents",
                    "fieldtype": "Table",
                    "options": "CustomerDocument"
                },
                {
                    "fieldname": "bank_accounts",
                    "label": "Bank Accounts",
                    "fieldtype": "Table",
                    "options": "CustomerBankAccount"
                }
            ]
        }
    ]
}
