export const QUOTATION_DEFAULT_SECTIONS = [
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
];
