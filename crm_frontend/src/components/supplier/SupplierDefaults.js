export const SUPPLIER_DEFAULT_SECTIONS = [
  {
    key: "identity",
    label: "Core Identity & Contact",
    fields: [
      { fieldname: "naming_series", label: "Supplier Naming Series", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "supplier_name", label: "Supplier Name", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "legal_name", label: "Legal Registered Name", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "supplier_type", label: "Business Profile Type", fieldtype: "Select", is_default: true, required: true },
      { fieldname: "supplier_group", label: "Procurement Core Group", fieldtype: "Link", is_default: true, required: true },
      { fieldname: "territory_id", label: "Operating Territory Matrix", fieldtype: "Link", is_default: true, required: true },
      { fieldname: "primary_contact", label: "Primary Contact Person", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "designation", label: "Agent Job Title", fieldtype: "Data", is_default: true },
      { fieldname: "mobile_number", label: "Primary Contact Phone", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "alt_number", label: "Alternate Phone", fieldtype: "Data", is_default: true },
      { fieldname: "email", label: "Email Address", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
      { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
      { fieldname: "pref_communication", label: "Preferable Primary Channel", fieldtype: "Select", is_default: true },
    ],
  },
  {
    key: "financial",
    label: "Tax, Ledgers & Banking",
    fields: [
      { fieldname: "currency", label: "Default Account Currency", fieldtype: "Select", is_default: true },
      { fieldname: "credit_days", label: "Predefined Payables Credit Period", fieldtype: "Int", is_default: true },
      { fieldname: "credit_limit", label: "Total Revolving Credit Ceiling", fieldtype: "Float", is_default: true },
      { fieldname: "default_payable_account", label: "Non Standard Payable Override", fieldtype: "Data", is_default: true },
      { fieldname: "tax_template", label: "Transactional Tax Processing Template", fieldtype: "Link", is_default: true },
      { fieldname: "bank_details", label: "Bank Operations Matrix Record Notes", fieldtype: "Text", is_default: true },
      { fieldname: "iban", label: "IBAN Identification Reference", fieldtype: "Data", is_default: true },
      { fieldname: "swift_code", label: "SWIFT Code Ext. Route Number", fieldtype: "Data", is_default: true },
      { fieldname: "trn_vat_number", label: "TRN / VAT Registry Identification", fieldtype: "Data", is_default: true },
      { fieldname: "trade_license_no", label: "Municipality Trade License Number", fieldtype: "Data", is_default: true },
      { fieldname: "trade_license_expiry", label: "Expiry Clearance Lock Validation", fieldtype: "Date", is_default: true },
      { fieldname: "company_reg_no", label: "Ministry Of Economy Corporate Registration", fieldtype: "Data", is_default: true },
      { fieldname: "tax_category", label: "Standard Tax Routing Profile", fieldtype: "Select", is_default: true },
      { fieldname: "customs_code", label: "Border Crossings Customs Registration", fieldtype: "Data", is_default: true },
    ]
  },
  {
    key: "procurement",
    label: "Procurement Configurations",
    fields: [
      { fieldname: "purchase_category", label: "Purchasing Matrix Group", fieldtype: "Select", is_default: true },
      { fieldname: "lead_time_days", label: "Re-Supply Chain Route Order Lead Time", fieldtype: "Int", is_default: true },
      { fieldname: "pref_delivery_method", label: "Preferred Freight Carrier", fieldtype: "Select", is_default: true },
      { fieldname: "supplier_rating", label: "Global Internal Performance Evaluation Rating", fieldtype: "Float", is_default: true },
      { fieldname: "is_preferred", label: "Verified Elite Tier Segment", fieldtype: "Check", is_default: true },
      { fieldname: "moq", label: "Minimal Acceptance Standard Delivery", fieldtype: "Float", is_default: true },
      { fieldname: "incoterms", label: "Delivery Commercial Responsibility Transfer Incoterms", fieldtype: "Select", is_default: true },
    ]
  },
  {
    key: "settings",
    label: "Settings",
    fields: [
      { fieldname: "allow_purchase_invoice_without_po", label: "Allow Purchase Invoice Without PO", fieldtype: "Check", is_default: true },
      { fieldname: "allow_purchase_invoice_without_pr", label: "Allow Purchase Invoice Without PR", fieldtype: "Check", is_default: true },
      { fieldname: "is_frozen", label: "Is Frozen", fieldtype: "Check", is_default: true },
      { fieldname: "is_disabled", label: "Disabled", fieldtype: "Check", is_default: true },
      { fieldname: "block_supplier", label: "Block Supplier", fieldtype: "Check", is_default: true },
    ]
  }
];
