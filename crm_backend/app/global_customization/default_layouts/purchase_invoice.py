"""Canonical Layout Definition for PurchaseInvoice."""

PURCHASE_INVOICE_CANONICAL_LAYOUT = {
    "doctype": "PurchaseInvoice",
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
            "description": "Supplier, dates & items",
            "section_keys": [
                "details"
            ]
        },
        {
            "key": "payments",
            "label": "Payments",
            "description": "Paid, due & advances",
            "section_keys": [
                "payments"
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
        }
    ],
    "sections": [
        {
            "key": "details",
            "label": "Details",
            "description": "Supplier, dates & items",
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
                    "fieldname": "supplier_invoice_no",
                    "label": "Supplier Invoice No",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "supplier_invoice_date",
                    "label": "Supplier Invoice Date",
                    "fieldtype": "Date"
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
                    "fieldname": "due_date",
                    "label": "Due Date",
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
                    "fieldname": "update_stock",
                    "label": "Update Stock",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "items",
                    "label": "Items",
                    "fieldtype": "Table",
                    "options": "PurchaseInvoiceItem"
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
                    "options": "PurchaseInvoiceTax"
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
            "key": "payments",
            "label": "Payments",
            "description": "Paid, due & advances",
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
                    "fieldname": "is_paid",
                    "label": "Is Paid",
                    "fieldtype": "Check"
                },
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
                    "fieldname": "outstanding_amount",
                    "label": "Outstanding Amount",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "credit_to",
                    "label": "Credit To",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "apply_tax_withholding_amount",
                    "label": "Apply Tax Withholding Amount",
                    "fieldtype": "Check"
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
            "order": 3,
            "section_order": 3,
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
            "order": 4,
            "section_order": 4,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "edit_posting_date_and_time",
                    "label": "Edit Posting Date And Time",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "tags",
                    "label": "Tags",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "assigned_to",
                    "label": "Assigned To",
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
                    "fieldname": "use_transaction_date_exchange_rate",
                    "label": "Use Transaction Date Exchange Rate",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "ignore_pricing_rule",
                    "label": "Ignore Pricing Rule",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_subcontracted",
                    "label": "Is Subcontracted",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "taxes_and_charges_added",
                    "label": "Taxes And Charges Added",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "taxes_and_charges_deducted",
                    "label": "Taxes And Charges Deducted",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "use_company_default_round_off_cost_center",
                    "label": "Use Company Default Round Off Cost Center",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "status",
                    "label": "Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "permit_number",
                    "label": "Permit Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "print_heading",
                    "label": "Print Heading",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "recoverable_standard_rated_expenses",
                    "label": "Recoverable Standard Rated Expenses",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "reverse_charge_applicable",
                    "label": "Reverse Charge Applicable",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "gst_category",
                    "label": "Gst Category",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "eligibility_for_itc",
                    "label": "Eligibility For Itc",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "invoice_copy",
                    "label": "Invoice Copy",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "availed_itc_integrated_tax",
                    "label": "Availed Itc Integrated Tax",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "availed_itc_central_tax",
                    "label": "Availed Itc Central Tax",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "availed_itc_state_tax",
                    "label": "Availed Itc State Tax",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "availed_itc_cess",
                    "label": "Availed Itc Cess",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "invoice_type",
                    "label": "Invoice Type",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "ecommerce_gstin",
                    "label": "Ecommerce Gstin",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "hold_invoice",
                    "label": "Hold Invoice",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_internal_supplier",
                    "label": "Is Internal Supplier",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "remarks",
                    "label": "Remarks",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "supplier_group",
                    "label": "Supplier Group",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "amended_from",
                    "label": "Amended From",
                    "fieldtype": "Data"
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
                    "fieldname": "supplier_address",
                    "label": "Supplier Address",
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
                    "fieldname": "supplier_gstin",
                    "label": "Supplier Gstin",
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
                },
                {
                    "fieldname": "payment_schedule",
                    "label": "Payment Schedule",
                    "fieldtype": "Table",
                    "options": "PurchaseInvoicePaymentSchedule"
                }
            ]
        }
    ]
}
