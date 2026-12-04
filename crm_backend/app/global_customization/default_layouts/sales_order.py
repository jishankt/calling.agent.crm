"""Canonical Layout Definition for SalesOrder."""

SALES_ORDER_CANONICAL_LAYOUT = {
    "doctype": "SalesOrder",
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
            "description": "Customer, dates & items",
            "section_keys": [
                "details"
            ]
        },
        {
            "key": "address",
            "label": "Address",
            "description": "Customer & company addresses",
            "section_keys": [
                "address"
            ]
        },
        {
            "key": "terms",
            "label": "Terms",
            "description": "Payment & terms",
            "section_keys": [
                "terms"
            ]
        },
        {
            "key": "more_info",
            "label": "More Info",
            "description": "Sales team & metadata",
            "section_keys": [
                "more_info"
            ]
        }
    ],
    "sections": [
        {
            "key": "details",
            "label": "Details",
            "description": "Customer, dates & items",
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
                    "fieldname": "order_type",
                    "label": "Order Type",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "current_date",
                    "label": "Current Date",
                    "fieldtype": "Date",
                    "required": True
                },
                {
                    "fieldname": "delivery_date",
                    "label": "Delivery Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "company",
                    "label": "Company",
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
                    "fieldname": "items",
                    "label": "Items",
                    "fieldtype": "Table",
                    "options": "SalesOrderItem"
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
                    "options": "SalesOrderTax"
                },
                {
                    "fieldname": "total_quantity",
                    "label": "Total Quantity",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "subtotal",
                    "label": "Subtotal",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "total_taxes",
                    "label": "Total Taxes",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "net_total",
                    "label": "Net Total",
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
            "label": "Address",
            "description": "Customer & company addresses",
            "tab": "Address",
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
            "description": "Payment & terms",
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
                    "options": "SalesOrderPaymentSchedule"
                },
                {
                    "fieldname": "delivery_terms",
                    "label": "Delivery Terms",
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
                }
            ]
        },
        {
            "key": "more_info",
            "label": "More Info",
            "description": "Sales team & metadata",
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
                    "fieldname": "assigned_to",
                    "label": "Assigned To",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tags",
                    "label": "Tags",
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
                    "fieldname": "mode_of_payment",
                    "label": "Mode Of Payment",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "advance_paid",
                    "label": "Advance Paid",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "additional_discount_amount",
                    "label": "Additional Discount Amount",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "additional_discount_percent",
                    "label": "Additional Discount Percent",
                    "fieldtype": "Percent"
                },
                {
                    "fieldname": "additional_discount_on",
                    "label": "Additional Discount On",
                    "fieldtype": "Data"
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
                    "fieldname": "source",
                    "label": "Source",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "campaign",
                    "label": "Campaign",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "inter_company_order_reference",
                    "label": "Inter Company Order Reference",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "amended_from",
                    "label": "Amended From",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "sales_partner",
                    "label": "Sales Partner",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "commission_rate",
                    "label": "Commission Rate",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "total_commission",
                    "label": "Total Commission",
                    "fieldtype": "Currency"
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
                    "fieldname": "doc_status",
                    "label": "Doc Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "lead_id",
                    "label": "Lead Id",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "sales_team",
                    "label": "Sales Team",
                    "fieldtype": "Table",
                    "options": "SalesOrderTeam"
                }
            ]
        }
    ]
}
