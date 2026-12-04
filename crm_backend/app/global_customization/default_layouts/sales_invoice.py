"""Canonical Layout Definition for SalesInvoice."""

SALES_INVOICE_CANONICAL_LAYOUT = {
    "doctype": "SalesInvoice",
    "schema_version": 2,
    "layout_version": 1,
    "layout_type": "canonical",
    "default_target_section": "terms",
    "field_aliases": {},
    "companion_fields": {},
    "widgets": {},
    "tabs": [
        {
            "key": "details",
            "label": "Details",
            "description": "Customer, posting & items",
            "section_keys": [
                "details"
            ]
        },
        {
            "key": "payments",
            "label": "Payments",
            "description": "Advances, loyalty & totals",
            "section_keys": [
                "payments"
            ]
        },
        {
            "key": "address",
            "label": "Address & Contact",
            "description": "Billing & shipping",
            "section_keys": [
                "address"
            ]
        },
        {
            "key": "terms",
            "label": "Terms",
            "description": "Payment terms & conditions",
            "section_keys": [
                "terms"
            ]
        }
    ],
    "sections": [
        {
            "key": "details",
            "label": "Details",
            "description": "Customer, posting & items",
            "tab": "Details",
            "tab_key": "details",
            "columns": 2,
            "order": 1,
            "section_order": 1,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "series",
                    "label": "Series",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "customer",
                    "label": "Customer",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "date",
                    "label": "Date",
                    "fieldtype": "Date",
                    "required": True
                },
                {
                    "fieldname": "posting_time",
                    "label": "Posting Time",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "payment_due_date",
                    "label": "Payment Due Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "sales_order",
                    "label": "Sales Order",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "delivery_note",
                    "label": "Delivery Note",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "cost_center",
                    "label": "Cost Center",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "project",
                    "label": "Project",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "currency",
                    "label": "Currency",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "exchange_rate",
                    "label": "Exchange Rate",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "price_list",
                    "label": "Price List",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "update_stock",
                    "label": "Update Stock",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "items",
                    "label": "Items",
                    "fieldtype": "Table",
                    "options": "ItemTableDetails"
                },
                {
                    "fieldname": "tax_category",
                    "label": "Tax Category",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "sales_taxes_template",
                    "label": "Sales Taxes Template",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "sales_taxes",
                    "label": "Sales Taxes",
                    "fieldtype": "Table",
                    "options": "SalesInvoiceTax"
                },
                {
                    "fieldname": "total_quantity",
                    "label": "Total Quantity",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "total_taxes",
                    "label": "Total Taxes",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "grand_total",
                    "label": "Grand Total",
                    "fieldtype": "Currency"
                }
            ]
        },
        {
            "key": "payments",
            "label": "Payments",
            "description": "Advances, loyalty & totals",
            "tab": "Payments",
            "tab_key": "payments",
            "columns": 2,
            "order": 2,
            "section_order": 2,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "is_return",
                    "label": "Is Return",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_opening_entry",
                    "label": "Is Opening Entry",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "include_payment_pos",
                    "label": "Include Payment Pos",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "total_advance",
                    "label": "Total Advance",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "outstanding_amount",
                    "label": "Outstanding Amount",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "advances",
                    "label": "Advances",
                    "fieldtype": "Table",
                    "options": "SalesInvoiceAdvance"
                },
                {
                    "fieldname": "redeem_loyalty_points",
                    "label": "Redeem Loyalty Points",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "loyalty_points",
                    "label": "Loyalty Points",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "loyalty_amount",
                    "label": "Loyalty Amount",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "additional_discount_percentage",
                    "label": "Additional Discount Percentage",
                    "fieldtype": "Percent"
                },
                {
                    "fieldname": "additional_discount_amount",
                    "label": "Additional Discount Amount",
                    "fieldtype": "Currency"
                }
            ]
        },
        {
            "key": "address",
            "label": "Address & Contact",
            "description": "Billing & shipping",
            "tab": "Address & Contact",
            "tab_key": "address",
            "columns": 2,
            "order": 3,
            "section_order": 3,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "customer_address",
                    "label": "Customer Address",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "contact_person",
                    "label": "Contact Person",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "territory",
                    "label": "Territory",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "shipping_address_name",
                    "label": "Shipping Address Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "dispatch_address_name",
                    "label": "Dispatch Address Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "customer_gstin",
                    "label": "Customer Gstin",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "company_address_name",
                    "label": "Company Address Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "company_contact_person",
                    "label": "Company Contact Person",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "company_trn",
                    "label": "Company Trn",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "company_address_display",
                    "label": "Company Address Display",
                    "fieldtype": "Data"
                }
            ]
        },
        {
            "key": "terms",
            "label": "Terms",
            "description": "Payment terms & conditions",
            "tab": "Terms",
            "tab_key": "terms",
            "columns": 2,
            "order": 4,
            "section_order": 4,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "doc_status",
                    "label": "Doc Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "assigned_to",
                    "label": "Assigned To",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "owner",
                    "label": "Owner",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tags",
                    "label": "Tags",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "company_tax_id",
                    "label": "Company Tax Id",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "edit_posting_date",
                    "label": "Edit Posting Date",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "against_issue",
                    "label": "Against Issue",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "is_rate_adjustment",
                    "label": "Is Rate Adjustment",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "discount_approval",
                    "label": "Discount Approval",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "base_currency",
                    "label": "Base Currency",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "base_amount",
                    "label": "Base Amount",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "debit_to",
                    "label": "Debit To",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "scan_barcode",
                    "label": "Scan Barcode",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "total_aed",
                    "label": "Total Aed",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "shipping_rule",
                    "label": "Shipping Rule",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "incoterm",
                    "label": "Incoterm",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "delivery_charges",
                    "label": "Delivery Charges",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "rounding_adjustment",
                    "label": "Rounding Adjustment",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "use_default_cost_center",
                    "label": "Use Default Cost Center",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "rounded_total",
                    "label": "Rounded Total",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "redemption_account",
                    "label": "Redemption Account",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "redemption_cost_center",
                    "label": "Redemption Cost Center",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "apply_additional_discount_on",
                    "label": "Apply Additional Discount On",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "is_cash_or_non_trade",
                    "label": "Is Cash Or Non Trade",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "coupon_code",
                    "label": "Coupon Code",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "coupon_discount_amount",
                    "label": "Coupon Discount Amount",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "payment_terms",
                    "label": "Payment Terms",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tc_name",
                    "label": "Tc Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tc_details",
                    "label": "Tc Details",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "letter_head",
                    "label": "Letter Head",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "group_same_items",
                    "label": "Group Same Items",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "amended_from",
                    "label": "Amended From",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "payment_schedule",
                    "label": "Payment Schedule",
                    "fieldtype": "Table",
                    "options": "SalesInvoicePaymentSchedule"
                },
                {
                    "fieldname": "sales_team",
                    "label": "Sales Team",
                    "fieldtype": "Table",
                    "options": "SalesInvoiceTeam"
                }
            ]
        }
    ]
}
