// Central default blueprints for CRM DocTypes (Lead, Opportunity, Customer, Contact, Quotation, etc.)
// Used globally whenever a DocType has not yet had a custom layout saved to the database.

export const DOCTYPE_DEFAULT_LAYOUTS = {
  Lead: [
    {
      key: "main_info",
      label: "Lead Details",
      columns: 2,
      fields: [
        { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
        { fieldname: "salutation", label: "Salutation", fieldtype: "Select" },
        { fieldname: "first_name", label: "First Name", fieldtype: "Data", required: true },
        { fieldname: "middle_name", label: "Middle Name", fieldtype: "Data" },
        { fieldname: "last_name", label: "Last Name", fieldtype: "Data" },
        { fieldname: "lead_owner", label: "Lead Owner", fieldtype: "Link" },
        { fieldname: "job_title", label: "Job Title", fieldtype: "Data" },
        { fieldname: "status", label: "Status", fieldtype: "Select", required: true },
        { fieldname: "gender", label: "Gender", fieldtype: "Select" },
        { fieldname: "lead_category", label: "Lead Category", fieldtype: "Select" },
        { fieldname: "source", label: "Source", fieldtype: "Select" },
        { fieldname: "request_type", label: "Request Type", fieldtype: "Select" },
        { fieldname: "date", label: "Date", fieldtype: "Date" },
        { fieldname: "next_follow_up", label: "Next Follow-Up", fieldtype: "Date" },
        { fieldname: "estimated_value", label: "Estimated Value", fieldtype: "Float" }
      ]
    },
    {
      key: "organization",
      label: "Organization Details",
      columns: 2,
      fields: [
        { fieldname: "organization_name", label: "Organization Name", fieldtype: "Data", required: true },
        { fieldname: "annual_revenue", label: "Annual Revenue", fieldtype: "Data" },
        { fieldname: "territory", label: "Territory", fieldtype: "Select" },
        { fieldname: "no_of_employees", label: "No of Employees", fieldtype: "Select" },
        { fieldname: "industry", label: "Industry", fieldtype: "Select" },
        { fieldname: "market_segment", label: "Market Segment", fieldtype: "Select" },
        { fieldname: "currency", label: "Currency", fieldtype: "Select" }
      ]
    },
    {
      key: "address_contacts",
      label: "Address & Location",
      columns: 2,
      fields: [
        { fieldname: "address_line_1", label: "Address Line 1", fieldtype: "Data" },
        { fieldname: "address_line_2", label: "Address Line 2", fieldtype: "Data" },
        { fieldname: "landmark", label: "Landmark", fieldtype: "Data" },
        { fieldname: "city", label: "City", fieldtype: "Data" },
        { fieldname: "state_province", label: "State/Province", fieldtype: "Data" },
        { fieldname: "postal_code", label: "Postal Code", fieldtype: "Data" },
        { fieldname: "country", label: "Country", fieldtype: "Select" },
        { fieldname: "address_type", label: "Address Type", fieldtype: "Select" }
      ]
    },
    {
      key: "contact_info",
      label: "Contact Information",
      columns: 2,
      fields: [
        { fieldname: "email", label: "Email", fieldtype: "Data" },
        { fieldname: "mobile_no", label: "Mobile No", fieldtype: "Data" },
        { fieldname: "primary_contact_number", label: "Primary Contact Number", fieldtype: "Data" },
        { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data" },
        { fieldname: "phone_ext", label: "Phone Ext.", fieldtype: "Data" },
        { fieldname: "phone", label: "Phone", fieldtype: "Data" },
        { fieldname: "website", label: "Website", fieldtype: "Data" },
        { fieldname: "primary_contact", label: "Primary Contact", fieldtype: "Data" }
      ]
    },
    {
      key: "additional_info",
      label: "Additional Information",
      columns: 2,
      fields: [
        { fieldname: "campaign_name", label: "Campaign Name", fieldtype: "Select" },
        { fieldname: "company", label: "Company", fieldtype: "Data" },
        { fieldname: "qualification_status", label: "Qualification Status", fieldtype: "Select" },
        { fieldname: "qualified_by", label: "Qualified By", fieldtype: "Data" },
        { fieldname: "qualified_on", label: "Qualified On", fieldtype: "Date" },
        { fieldname: "disabled", label: "Disabled", fieldtype: "Check" },
        { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check" },
        { fieldname: "blog_subscriber", label: "Blog Subscriber", fieldtype: "Check" }
      ]
    }
  ],

  Opportunity: [
    {
      key: "main_info",
      label: "Opportunity & Party",
      columns: 2,
      fields: [
        { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
        { fieldname: "opportunity_date", label: "Opportunity Date", fieldtype: "Date", is_default: true },
        { fieldname: "opportunity_from", label: "Opportunity From", fieldtype: "Select", required: true, is_default: true },
        { fieldname: "lead_name", label: "Lead / Customer Name", fieldtype: "Link", required: true, is_default: true },
        { fieldname: "title", label: "Opportunity Title", fieldtype: "Data", required: true, is_default: true },
        { fieldname: "company", label: "Company / Organization", fieldtype: "Data", required: true, is_default: true },
        { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
        { fieldname: "contact_person", label: "Contact Person", fieldtype: "Data", is_default: true },
        { fieldname: "job_title", label: "Job Title", fieldtype: "Data", is_default: true },
        { fieldname: "contact_email", label: "Contact Email", fieldtype: "Data", is_default: true },
        { fieldname: "contact_phone", label: "Mobile No", fieldtype: "Data", is_default: true },
        { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
      ]
    },
    {
      key: "deal_info",
      label: "Deal & Financials",
      columns: 2,
      fields: [
        { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
        { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true },
        { fieldname: "stage", label: "Sales Stage", fieldtype: "Select", is_default: true },
        { fieldname: "probability", label: "Probability (%)", fieldtype: "Float", is_default: true },
        { fieldname: "deal_value", label: "Deal Value / Amount", fieldtype: "Float", is_default: true },
        { fieldname: "closing_date", label: "Expected Closing Date", fieldtype: "Date", required: true, is_default: true },
      ]
    },
    {
      key: "org_info",
      label: "Organization & Source",
      columns: 2,
      fields: [
        { fieldname: "lead_source", label: "Lead Source", fieldtype: "Select", is_default: true },
        { fieldname: "opportunity_type", label: "Opportunity Type", fieldtype: "Select", is_default: true },
        { fieldname: "opportunity_owner", label: "Opportunity Owner", fieldtype: "Link", is_default: true },
        { fieldname: "assigned_to", label: "Assigned To", fieldtype: "Link", is_default: true },
        { fieldname: "industry", label: "Industry", fieldtype: "Select", is_default: true },
        { fieldname: "market_segment", label: "Market Segment", fieldtype: "Select", is_default: true },
        { fieldname: "no_of_employees", label: "No. of Employees", fieldtype: "Select", is_default: true },
        { fieldname: "annual_revenue", label: "Annual Revenue", fieldtype: "Float", is_default: true },
        { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
        { fieldname: "country", label: "Country", fieldtype: "Select", is_default: true },
        { fieldname: "state_province", label: "State / Province", fieldtype: "Select", is_default: true },
        { fieldname: "city", label: "City", fieldtype: "Data", is_default: true },
      ]
    },
    {
      key: "items_locations",
      label: "Locations & Items",
      columns: 2,
      fields: [
        { fieldname: "addresses", label: "Office & Shipping Addresses", fieldtype: "Text", is_default: true },
        { fieldname: "items", label: "Items & Products Specification", fieldtype: "Text", is_default: true },
      ]
    }
  ],

  Customer: [
    {
      key: "customer_details",
      label: "Customer Details",
      columns: 2,
      fields: [
        { fieldname: "customer_name", label: "Customer Name", fieldtype: "Data", required: true },
        { fieldname: "customer_type", label: "Customer Type", fieldtype: "Select" },
        { fieldname: "customer_group", label: "Customer Group", fieldtype: "Select" },
        { fieldname: "territory", label: "Territory", fieldtype: "Select" },
        { fieldname: "pan", label: "PAN / Tax ID", fieldtype: "Data" },
        { fieldname: "gstin", label: "GSTIN", fieldtype: "Data" }
      ]
    },
    {
      key: "contact_address",
      label: "Contact & Address",
      columns: 2,
      fields: [
        { fieldname: "primary_address", label: "Address", fieldtype: "Text" },
        { fieldname: "city", label: "City", fieldtype: "Data" },
        { fieldname: "state", label: "State", fieldtype: "Data" },
        { fieldname: "country", label: "Country", fieldtype: "Select" },
        { fieldname: "email", label: "Email", fieldtype: "Data" },
        { fieldname: "phone", label: "Phone", fieldtype: "Data" }
      ]
    }
  ],

  Quotation: [
    {
      key: "main",
      label: "Main Information",
      columns: 2,
      fields: [
        { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
        { fieldname: "quotation_to", label: "Quotation To", fieldtype: "Select", is_default: true, required: true },
        { fieldname: "customer", label: "Customer / Lead Name", fieldtype: "Link", is_default: true, required: true },
        { fieldname: "date", label: "Date", fieldtype: "Date", is_default: true, required: true },
        { fieldname: "valid_till", label: "Valid Till", fieldtype: "Date", is_default: true },
        { fieldname: "order_type", label: "Order Type", fieldtype: "Select", is_default: true },
      ],
    },
    {
      key: "currency_exchange",
      label: "Currency & Exchange Rate",
      columns: 2,
      fields: [
        { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true, required: true },
        { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", is_default: true, required: true },
        { fieldname: "base_currency", label: "Base Currency", fieldtype: "Data", is_default: true, read_only: true },
        { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", is_default: true },
      ]
    },
    {
      key: "items_section",
      label: "Item Details",
      columns: 2,
      fields: [
        { fieldname: "items", label: "Quotation Items Table", fieldtype: "Text", is_default: true },
      ]
    },
    {
      key: "taxes",
      label: "Taxes and Charges",
      columns: 2,
      fields: [
        { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", is_default: true },
        { fieldname: "shipping_rule", label: "Shipping Rule", fieldtype: "Data", is_default: true },
        { fieldname: "incoterm", label: "Incoterm", fieldtype: "Data", is_default: true },
        { fieldname: "tax_template", label: "Sales Taxes Template", fieldtype: "Select", is_default: true },
      ]
    },
    {
      key: "totals",
      label: "Quotation Totals",
      columns: 2,
      fields: [
        { fieldname: "apply_additional_discount_on", label: "Apply Discount On", fieldtype: "Select", is_default: true },
        { fieldname: "coupon_code", label: "Coupon Code", fieldtype: "Data", is_default: true },
        { fieldname: "additional_discount_percentage", label: "Discount Percentage (%)", fieldtype: "Float", is_default: true },
        { fieldname: "additional_discount_amount", label: "Discount Amount", fieldtype: "Float", is_default: true },
        { fieldname: "referral_sales_partner", label: "Referral Sales Partner", fieldtype: "Data", is_default: true },
        { fieldname: "disable_rounded_total", label: "Disable Rounded Total", fieldtype: "Check", is_default: true },
      ]
    },
    {
      key: "address",
      label: "Dynamic Mapped Office & Billing Locations",
      columns: 2,
      fields: [
        { fieldname: "customer_address", label: "Select Address (Billing/Shipping)", fieldtype: "Link", is_default: true },
      ]
    },
    {
      key: "terms",
      label: "Payment Terms & Schedule",
      columns: 2,
      fields: [
        { fieldname: "payment_terms_template", label: "Payment Terms Template", fieldtype: "Select", is_default: true },
        { fieldname: "terms", label: "Terms", fieldtype: "Select", is_default: true },
        { fieldname: "term_details", label: "Terms and Conditions Details", fieldtype: "Text", is_default: true },
      ]
    },
    {
      key: "more_info",
      label: "More Information",
      columns: 2,
      fields: [
        { fieldname: "lost_reasons", label: "Lost Reasons", fieldtype: "Text", is_default: true },
        { fieldname: "competitors", label: "Competitors", fieldtype: "Text", is_default: true },
        { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true, required: true },
        { fieldname: "opportunity", label: "Opportunity", fieldtype: "Link", is_default: true },
        { fieldname: "territory", label: "Territory", fieldtype: "Data", is_default: true },
        { fieldname: "supplier_quotation", label: "Supplier Quotation", fieldtype: "Data", is_default: true },
      ]
    }
  ],

  "Sales Order": [
    {
      key: "details",
      label: "General Details",
      columns: 2,
      fields: [
        { fieldname: "customer", label: "Customer", fieldtype: "Link", required: true, is_default: true },
        { fieldname: "current_date", label: "Current Date", fieldtype: "Date", required: true, is_default: true },
        { fieldname: "delivery_date", label: "Delivery Date", fieldtype: "Date", required: true, is_default: true },
        { fieldname: "order_type", label: "Order Type", fieldtype: "Select", is_default: true },
        { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true }
      ]
    },
    {
      key: "accounting_links",
      label: "Accounting & Links",
      columns: 2,
      fields: [
        { fieldname: "project", label: "Project", fieldtype: "Link", is_default: true },
        { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", is_default: true },
        { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true },
        { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", is_default: true },
        { fieldname: "base_currency", label: "Base Currency", fieldtype: "Data", read_only: true, is_default: true },
        { fieldname: "base_amount", label: "Base Amount", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "price_list", label: "Price List", fieldtype: "Link", is_default: true },
        { fieldname: "mode_of_payment", label: "Mode of Payment", fieldtype: "Select", is_default: true },
        { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", is_default: true }
      ]
    },
    {
      key: "tax_settings",
      label: "Tax Settings",
      columns: 2,
      fields: [
        { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", is_default: true },
        { fieldname: "sales_taxes_template", label: "Sales Taxes Template", fieldtype: "Select", is_default: true }
      ]
    },
    {
      key: "totals_discounts",
      label: "Totals & Discounts",
      columns: 2,
      fields: [
        { fieldname: "additional_discount_on", label: "Apply Additional Discount On", fieldtype: "Select", is_default: true },
        { fieldname: "additional_discount_percent", label: "Discount Percentage", fieldtype: "Float", is_default: true },
        { fieldname: "coupon_code", label: "Coupon Code", fieldtype: "Data", is_default: true },
        { fieldname: "additional_discount_amount", label: "Discount Amount", fieldtype: "Float", is_default: true },
        { fieldname: "total_taxes", label: "Total Taxes and Charges", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "net_total", label: "Net Total", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "grand_total", label: "Grand Total", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "advance_paid", label: "Advance Paid", fieldtype: "Float", is_default: true }
      ]
    },
    {
      key: "address_contact",
      label: "Address & Contact",
      columns: 2,
      fields: [
        { fieldname: "customer_address", label: "Customer Address", fieldtype: "Link", is_default: true },
        { fieldname: "contact_person", label: "Contact Person", fieldtype: "Data", is_default: true },
        { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
        { fieldname: "shipping_address_name", label: "Shipping Address", fieldtype: "Link", is_default: true },
        { fieldname: "dispatch_address_name", label: "Dispatch Address", fieldtype: "Link", is_default: true }
      ]
    },
    {
      key: "terms_conditions",
      label: "Terms & Conditions",
      columns: 2,
      fields: [
        { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Select", is_default: true },
        { fieldname: "tc_name", label: "Terms & Conditions", fieldtype: "Select", is_default: true },
        { fieldname: "tc_details", label: "Terms & Conditions Details", fieldtype: "Text", is_default: true }
      ]
    },
    {
      key: "more_info",
      label: "More Information",
      columns: 2,
      fields: [
        { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
        { fieldname: "company", label: "Company", fieldtype: "Data", is_default: true },
        { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
        { fieldname: "campaign", label: "Campaign", fieldtype: "Select", is_default: true },
        { fieldname: "sales_partner", label: "Sales Partner", fieldtype: "Data", is_default: true },
        { fieldname: "commission_rate", label: "Commission Rate", fieldtype: "Float", is_default: true },
        { fieldname: "total_commission", label: "Total Commission", fieldtype: "Float", is_default: true },
        { fieldname: "inter_company_order_reference", label: "Inter Company Order Reference", fieldtype: "Data", is_default: true },
        { fieldname: "letter_head", label: "Letter Head", fieldtype: "Select", is_default: true }
      ]
    }
  ],

  // Full Multi-Section Item Table Blueprint matching the exact Row Edit modal in ItemTableModal.jsx
  "Item Table": [
    {
      key: "item_details",
      label: "Item Details",
      columns: 2,
      fields: [
        { fieldname: "item_code", label: "Item Code", fieldtype: "Link", required: true, is_default: true },
        { fieldname: "delivery_date", label: "Delivery Date", fieldtype: "Date", required: true, is_default: true },
        { fieldname: "ensure_delivery_serial_no", label: "Ensure Delivery Based on Produced Serial No", fieldtype: "Check", is_default: true },
        { fieldname: "item_name", label: "Item Name", fieldtype: "Data", required: true, is_default: true },
        { fieldname: "additional_notes", label: "Additional Notes", fieldtype: "Text", is_default: true }
      ]
    },
    {
      key: "description",
      label: "Description",
      columns: 2,
      fields: [
        { fieldname: "description", label: "Description", fieldtype: "Text", is_default: true },
        { fieldname: "hsn_sac", label: "HSN/SAC", fieldtype: "Data", is_default: true }
      ]
    },
    {
      key: "image",
      label: "Image",
      columns: 2,
      fields: [
        { fieldname: "image", label: "Image", fieldtype: "Data", is_default: true }
      ]
    },
    {
      key: "qty_rate",
      label: "Quantity and Rate",
      columns: 2,
      fields: [
        { fieldname: "quantity", label: "Quantity", fieldtype: "Float", required: true, is_default: true },
        { fieldname: "uom", label: "UOM", fieldtype: "Select", required: true, is_default: true },
        { fieldname: "stock_uom", label: "Stock UOM", fieldtype: "Select", is_default: true },
        { fieldname: "uom_conversion_factor", label: "UOM Conversion Factor", fieldtype: "Float", required: true, is_default: true },
        { fieldname: "qty_as_per_stock_uom", label: "Qty as per Stock UOM", fieldtype: "Float", read_only: true, is_default: true }
      ]
    },
    {
      key: "price_list",
      label: "Price List Rate (AED)",
      columns: 2,
      fields: [
        { fieldname: "price_list_rate", label: "Price List Rate", fieldtype: "Float", is_default: true }
      ]
    },
    {
      key: "discount_margin",
      label: "Discount and Margin",
      columns: 2,
      fields: [
        { fieldname: "distributed_discount_amount", label: "Distributed Discount Amount", fieldtype: "Float", is_default: true },
        { fieldname: "rate", label: "Rate", fieldtype: "Float", required: true, is_default: true },
        { fieldname: "rate_of_stock_uom", label: "Rate of Stock UOM", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "amount", label: "Amount", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "is_free_item", label: "Is Free Item", fieldtype: "Check", is_default: true },
        { fieldname: "grant_commission", label: "Grant Commission", fieldtype: "Check", is_default: true },
        { fieldname: "item_tax_template", label: "Item Tax Template", fieldtype: "Data", is_default: true },
        { fieldname: "minimum_price", label: "Minimum Price", fieldtype: "Float", is_default: true },
        { fieldname: "maximum_price", label: "Maximum Price", fieldtype: "Float", is_default: true },
        { fieldname: "net_rate", label: "Net Rate (AED)", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "net_amount", label: "Net Amount (AED)", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "billed_amt", label: "Billed Amt", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "valuation_rate", label: "Valuation Rate", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "cross_profit", label: "Cross Profit", fieldtype: "Float", read_only: true, is_default: true }
      ]
    },
    {
      key: "drop_ship",
      label: "Drop Ship",
      columns: 2,
      fields: [
        { fieldname: "supplier_delivers_to_customer", label: "Supplier delivers to Customer", fieldtype: "Check", is_default: true },
        { fieldname: "supplier", label: "Supplier", fieldtype: "Data", is_default: true }
      ]
    },
    {
      key: "weight",
      label: "Item Weight Details",
      columns: 2,
      fields: [
        { fieldname: "weight_per_unit", label: "Weight Per Unit", fieldtype: "Float", is_default: true },
        { fieldname: "weight_uom", label: "Weight UOM", fieldtype: "Select", is_default: true },
        { fieldname: "total_weight", label: "Total Weight", fieldtype: "Float", read_only: true, is_default: true }
      ]
    },
    {
      key: "warehouse_stock",
      label: "Warehouse & Stock",
      columns: 2,
      fields: [
        { fieldname: "delivery_warehouse", label: "Warehouse / Delivery Warehouse", fieldtype: "Link", is_default: true },
        { fieldname: "against_blanket_order", label: "Against Blanket Order", fieldtype: "Check", is_default: true },
        { fieldname: "has_batch_no", label: "Track by Batch No", fieldtype: "Check", is_default: true },
        { fieldname: "batch_no", label: "Batch No", fieldtype: "Data", is_default: true },
        { fieldname: "manufacturing_date", label: "Manufacturing Date", fieldtype: "Date", is_default: true },
        { fieldname: "expiry_date", label: "Expiry Date", fieldtype: "Date", is_default: true },
        { fieldname: "has_serial_no", label: "Track by Serial No", fieldtype: "Check", is_default: true },
        { fieldname: "serial_no", label: "Serial Nos", fieldtype: "Text", is_default: true }
      ]
    },
    {
      key: "available_qty",
      label: "Available Quantity",
      columns: 2,
      fields: [
        { fieldname: "qty_warehouse", label: "Qty (Warehouse)", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "qty_company", label: "Qty (Company)", fieldtype: "Float", read_only: true, is_default: true }
      ]
    },
    {
      key: "manufacturing",
      label: "Manufacturing Section",
      columns: 2,
      fields: [
        { fieldname: "bom_no", label: "BOM No", fieldtype: "Data", is_default: true }
      ]
    },
    {
      key: "planning",
      label: "Planning",
      columns: 2,
      fields: [
        { fieldname: "projected_qty", label: "Projected Qty", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "work_order_qty", label: "Work Order Qty", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "ordered_qty", label: "Ordered Qty", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "delivered_qty", label: "Delivered Qty", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "production_plan_qty", label: "Production Plan Qty", fieldtype: "Float", read_only: true, is_default: true },
        { fieldname: "picked_qty", label: "Picked Qty", fieldtype: "Float", read_only: true, is_default: true }
      ]
    },
    {
      key: "shopping_cart",
      label: "Shopping Cart",
      columns: 2,
      fields: [
        { fieldname: "shopping_cart_notes", label: "Additional Notes", fieldtype: "Text", is_default: true },
        { fieldname: "page_break", label: "Page Break", fieldtype: "Check", is_default: true }
      ]
    },
    {
      key: "accounting",
      label: "Accounting Dimensions",
      columns: 2,
      fields: [
        { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", is_default: true },
        { fieldname: "project", label: "Project", fieldtype: "Link", is_default: true },
        { fieldname: "income_account", label: "Income Account", fieldtype: "Link", is_default: true },
        { fieldname: "expense_account", label: "Expense Account", fieldtype: "Link", is_default: true }
      ]
    }
  ],

  // Universal Sales Taxes & Charges Blueprint used across Quotation, Sales Order, Sales Invoice, Delivery Note, etc.
  "Sales Taxes and Charges": [
    {
      key: "columns",
      label: "Taxes & Charges Columns",
      columns: 2,
      fields: [
        { fieldname: "type", label: "Type", fieldtype: "Select", required: true, is_default: true },
        { fieldname: "account_head", label: "Account Head", fieldtype: "Link", required: true, is_default: true },
        { fieldname: "tax_rate", label: "Tax Rate (%)", fieldtype: "Float", is_default: true },
        { fieldname: "amount", label: "Amount", fieldtype: "Float", is_default: true },
        { fieldname: "total", label: "Total", fieldtype: "Float", is_default: true }
      ]
    }
  ],

  // Universal Payment Schedule Blueprint matching PaymentScheduleTable columns
  "Payment Schedule": [
    {
      key: "columns",
      label: "Payment Schedule Columns",
      columns: 2,
      fields: [
        { fieldname: "payment_term", label: "Payment Term", fieldtype: "Select", required: true, is_default: true },
        { fieldname: "description", label: "Description", fieldtype: "Text", is_default: true },
        { fieldname: "due_date", label: "Due Date", fieldtype: "Date", required: true, is_default: true },
        { fieldname: "invoice_portion", label: "Invoice Portion", fieldtype: "Float", is_default: true },
        { fieldname: "payment_amount", label: "Payment Amount", fieldtype: "Float", required: true, is_default: true }
      ]
    }
  ]
};

// Aliases for child doctypes to point to canonical blueprint
DOCTYPE_DEFAULT_LAYOUTS["Quotation Item"] = DOCTYPE_DEFAULT_LAYOUTS["Item Table"];
DOCTYPE_DEFAULT_LAYOUTS["Sales Order Item"] = DOCTYPE_DEFAULT_LAYOUTS["Item Table"];
DOCTYPE_DEFAULT_LAYOUTS["Sales Invoice Item"] = DOCTYPE_DEFAULT_LAYOUTS["Item Table"];
DOCTYPE_DEFAULT_LAYOUTS["Delivery Note Item"] = DOCTYPE_DEFAULT_LAYOUTS["Item Table"];
DOCTYPE_DEFAULT_LAYOUTS["Purchase Order Item"] = DOCTYPE_DEFAULT_LAYOUTS["Item Table"];
DOCTYPE_DEFAULT_LAYOUTS["Opportunity Item"] = DOCTYPE_DEFAULT_LAYOUTS["Item Table"];
DOCTYPE_DEFAULT_LAYOUTS["Payment Schedule Table"] = DOCTYPE_DEFAULT_LAYOUTS["Payment Schedule"];

// Universal helper to get sub-tables available for any parent DocType
export const getChildDocTypesForParent = (parentDocType = "") => {
  const norm = (parentDocType || "").trim();
  const options = [{ label: `Main ${norm || "DocType"} Form`, value: norm }];

  // DocTypes that contain an Item Table
  const hasItemTable = [
    "Quotation",
    "Opportunity",
    "Sales Order",
    "Sales Invoice",
    "Delivery Note",
    "Purchase Order",
    "Purchase Invoice",
    "Purchase Receipt",
    "Supplier Quotation"
  ].some(d => d.toLowerCase() === norm.toLowerCase());

  if (hasItemTable) {
    options.push({
      label: `${norm} Item Table`,
      value: `${norm} Item`,
      canonicalFallback: "Item Table"
    });
  }

  // DocTypes that contain Taxes and Charges
  const hasTaxTable = [
    "Quotation",
    "Sales Order",
    "Sales Invoice",
    "Delivery Note",
    "Supplier Quotation",
    "Purchase Order",
    "Purchase Invoice"
  ].some(d => d.toLowerCase() === norm.toLowerCase());

  if (hasTaxTable) {
    options.push({
      label: "Sales Taxes & Charges Table",
      value: "Sales Taxes and Charges",
      canonicalFallback: "Sales Taxes and Charges"
    });
  }

  // DocTypes that contain Payment Terms & Schedule
  const hasPaymentSchedule = [
    "Quotation",
    "Sales Order",
    "Sales Invoice",
    "Purchase Order",
    "Purchase Invoice",
    "Supplier Quotation"
  ].some(d => d.toLowerCase() === norm.toLowerCase());

  if (hasPaymentSchedule) {
    options.push({
      label: "Payment Schedule Table",
      value: "Payment Schedule",
      canonicalFallback: "Payment Schedule"
    });
  }

  return options;
};

// Universal Case Converters
export const toCamel = (str = "") =>
  str.replace(/_([a-z0-9])/gi, (_, letter) => letter.toUpperCase());

export const toSnake = (str = "") =>
  str
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[\s-]+/g, "_")
    .toLowerCase();

// Universal field matcher: checks if fieldname matches in snake_case, camelCase, or raw (including qty <-> quantity synonym)
export const matchesFieldname = (name1 = "", name2 = "") => {
  if (!name1 || !name2) return false;
  if (name1 === name2) return true;
  const s1 = toSnake(name1);
  const s2 = toSnake(name2);
  if (s1 === s2) return true;
  // Handle common synonyms between table schemas and modal fieldnames
  if ((s1 === "qty" && s2 === "quantity") || (s1 === "quantity" && s2 === "qty")) return true;
  return false;
};

// Generate default sections dynamically if DocType is not in the predefined registry
export const generateFallbackSections = (doctype, schemaFields = []) => {
  if (!schemaFields || schemaFields.length === 0) {
    return [
      {
        key: "details",
        label: `${doctype} Details`,
        columns: 2,
        fields: []
      }
    ];
  }

  const mainFields = [];
  const contactAddressFields = [];
  const otherFields = [];

  schemaFields.forEach((field) => {
    const fn = (field.fieldname || "").toLowerCase();
    const lbl = (field.label || "").toLowerCase();

    if (
      fn.includes("email") ||
      fn.includes("phone") ||
      fn.includes("mobile") ||
      fn.includes("address") ||
      fn.includes("city") ||
      fn.includes("country") ||
      fn.includes("postal") ||
      fn.includes("state")
    ) {
      contactAddressFields.push(field);
    } else if (
      field.required ||
      fn.includes("name") ||
      fn.includes("title") ||
      fn.includes("status") ||
      fn.includes("owner") ||
      fn.includes("category") ||
      fn.includes("type")
    ) {
      mainFields.push(field);
    } else {
      otherFields.push(field);
    }
  });

  const sections = [];
  if (mainFields.length > 0) {
    sections.push({
      key: "main_details",
      label: `${doctype} Details`,
      columns: 2,
      fields: mainFields
    });
  }
  if (contactAddressFields.length > 0) {
    sections.push({
      key: "contact_address",
      label: "Contact & Address",
      columns: 2,
      fields: contactAddressFields
    });
  }
  if (otherFields.length > 0 || sections.length === 0) {
    sections.push({
      key: "additional_info",
      label: "Additional Information",
      columns: 2,
      fields: otherFields
    });
  }

  return sections;
};
