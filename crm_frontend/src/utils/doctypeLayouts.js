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
      key: "shipping",
      label: "Shipping & Pricing",
      columns: 2,
      fields: [
        { fieldname: "shipping_rule", label: "Shipping Rule", fieldtype: "Select", is_default: true },
        { fieldname: "incoterm", label: "Incoterm", fieldtype: "Data", is_default: true },
        { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", is_default: true },
        { fieldname: "ignore_pricing_rule", label: "Ignore Pricing Rule", fieldtype: "Check", is_default: true },
      ]
    },
    {
      key: "terms",
      label: "Terms & Conditions",
      columns: 2,
      fields: [
        { fieldname: "terms", label: "Payment Terms Template", fieldtype: "Select", is_default: true },
        { fieldname: "term_details", label: "Terms and Conditions", fieldtype: "Text", is_default: true },
      ]
    },
    {
      key: "more_info",
      label: "More Information",
      columns: 2,
      fields: [
        { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
        { fieldname: "opportunity", label: "Opportunity", fieldtype: "Link", is_default: true },
        { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
        { fieldname: "supplier_quotation", label: "Supplier Quotation", fieldtype: "Link", is_default: true },
        { fieldname: "campaign", label: "Campaign", fieldtype: "Select", is_default: true },
        { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
      ]
    }
  ]
};

// Universal Case Converters
export const toCamel = (str = "") =>
  str.replace(/_([a-z0-9])/gi, (_, letter) => letter.toUpperCase());

export const toSnake = (str = "") =>
  str
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[\s-]+/g, "_")
    .toLowerCase();

// Universal field matcher: checks if fieldname matches in snake_case, camelCase, or raw
export const matchesFieldname = (name1 = "", name2 = "") => {
  if (!name1 || !name2) return false;
  if (name1 === name2) return true;
  const s1 = toSnake(name1);
  const s2 = toSnake(name2);
  return s1 === s2;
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
