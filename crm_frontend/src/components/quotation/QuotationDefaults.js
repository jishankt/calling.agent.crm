export const QUOTATION_DEFAULT_SECTIONS = [
  {
    key: "main",
    label: "Main Information",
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
    key: "shipping",
    label: "Shipping & Pricing",
    fields: [
      { fieldname: "shipping_rule", label: "Shipping Rule", fieldtype: "Select", is_default: true },
      { fieldname: "incoterm", label: "Incoterm", fieldtype: "Data", is_default: true },
      { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", is_default: true },
      { fieldname: "ignore_pricing_rule", label: "Ignore Pricing Rule", fieldtype: "Check", is_default: true },
    ]
  },
  {
    key: "terms",
    label: "Terms",
    fields: [
      { fieldname: "terms", label: "Payment Terms Template", fieldtype: "Select", is_default: true },
      { fieldname: "term_details", label: "Terms and Conditions", fieldtype: "Text", is_default: true },
    ]
  },
  {
    key: "more_info",
    label: "More Information",
    fields: [
      { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
      { fieldname: "opportunity", label: "Opportunity", fieldtype: "Link", is_default: true },
      { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
      { fieldname: "supplier_quotation", label: "Supplier Quotation", fieldtype: "Link", is_default: true },
      { fieldname: "campaign", label: "Campaign", fieldtype: "Select", is_default: true },
      { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
    ]
  }
];
