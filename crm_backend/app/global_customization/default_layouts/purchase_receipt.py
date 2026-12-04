"""Canonical Layout Definition for PurchaseReceipt."""

PURCHASE_RECEIPT_CANONICAL_LAYOUT = {
    "doctype": "PurchaseReceipt",
    "schema_version": 2,
    "layout_version": 1,
    "layout_type": "canonical",
    "default_target_section": "more_info",
    "field_aliases": {},
    "companion_fields": {},
    "widgets": {},
    "tabs": [
        {
            "key": "details",
            "label": "Details",
            "description": "Supplier, PO & items",
            "section_keys": [
                "details"
            ]
        },
        {
            "key": "address",
            "label": "Address & Contact",
            "description": "Shipping & incoterms",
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
        },
        {
            "key": "more_info",
            "label": "More Info",
            "description": "Status, print & flags",
            "section_keys": [
                "more_info"
            ]
        }
    ],
    "sections": [
        {
            "key": "details",
            "label": "Details",
            "description": "Supplier, PO & items",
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
                    "fieldname": "supplier",
                    "label": "Supplier",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "purchase_order",
                    "label": "Purchase Order",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "date",
                    "label": "Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "posting_time",
                    "label": "Posting Time",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "required_by",
                    "label": "Required By",
                    "fieldtype": "Date"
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
                    "fieldname": "set_target_warehouse",
                    "label": "Set Target Warehouse",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "scan_barcode",
                    "label": "Scan Barcode",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "items",
                    "label": "Items",
                    "fieldtype": "Table",
                    "options": "PurchaseReceiptItem"
                },
                {
                    "fieldname": "tax_category",
                    "label": "Tax Category",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "purchase_taxes_and_charges_template",
                    "label": "Purchase Taxes And Charges Template",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "taxes",
                    "label": "Taxes",
                    "fieldtype": "Table",
                    "options": "PurchaseReceiptTax"
                },
                {
                    "fieldname": "total_quantity",
                    "label": "Total Quantity",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "total",
                    "label": "Total",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "total_taxes_and_charges",
                    "label": "Total Taxes And Charges",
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
            "key": "address",
            "label": "Address & Contact",
            "description": "Shipping & incoterms",
            "tab": "Address & Contact",
            "tab_key": "address",
            "columns": 2,
            "order": 2,
            "section_order": 2,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "shipping_rule",
                    "label": "Shipping Rule",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "incoterm",
                    "label": "Incoterm",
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
                    "fieldname": "payment_schedule",
                    "label": "Payment Schedule",
                    "fieldtype": "Table",
                    "options": "PurchaseReceiptPaymentSchedule"
                },
                {
                    "fieldname": "tc_name",
                    "label": "Tc Name",
                    "fieldtype": "Data"
                }
            ]
        },
        {
            "key": "more_info",
            "label": "More Info",
            "description": "Status, print & flags",
            "tab": "More Info",
            "tab_key": "more_info",
            "columns": 2,
            "order": 4,
            "section_order": 4,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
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
                    "fieldname": "apply_tax_withholding_amount",
                    "label": "Apply Tax Withholding Amount",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_subcontracted",
                    "label": "Is Subcontracted",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "disable_rounded_total",
                    "label": "Disable Rounded Total",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "advance_paid",
                    "label": "Advance Paid",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "permit_number",
                    "label": "Permit Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "reverse_charge_applicable",
                    "label": "Reverse Charge Applicable",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "recoverable_standard_rated_expenses",
                    "label": "Recoverable Standard Rated Expenses",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "print_heading",
                    "label": "Print Heading",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "print_language",
                    "label": "Print Language",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "from_date",
                    "label": "From Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "to_date",
                    "label": "To Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "is_internal_supplier",
                    "label": "Is Internal Supplier",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "status",
                    "label": "Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "amended_from",
                    "label": "Amended From",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "assigned_to",
                    "label": "Assigned To",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tags",
                    "label": "Tags",
                    "fieldtype": "Data"
                }
            ]
        }
    ]
}
