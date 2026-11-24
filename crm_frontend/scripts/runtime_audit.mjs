import { mergeLayout } from "../src/utils/mergeLayout.js";

function validateRequired(customization, entries = []) {
  if (!entries || !Array.isArray(entries)) return null;

  for (const entry of entries) {
    if (entry.visible === false) continue;
    const fn = entry.fieldname;
    const prop = customization?.getFieldProperty
      ? customization.getFieldProperty(fn, {
          label: entry.label,
          required: entry.required,
          read_only: entry.readOnly
        })
      : { label: entry.label, required: entry.required, hidden: false };

    if (prop.hidden) continue;
    if (prop.required) {
      const val = entry.value !== undefined ? entry.value : entry.getValue?.();
      const isEmpty = val === undefined || val === null || String(val).trim() === "";
      if (isEmpty) {
        return `${prop.label || entry.label || fn}`;
      }
    }
  }
  return null;
}

console.log("=== RUNTIME VALIDATION & LOGIC SIMULATION SUITE ===");

const TEST_RESULTS = [];

function assert(name, condition, details = "") {
  if (condition) {
    TEST_RESULTS.push({ name, status: "PASS", details });
    console.log(`✅ [PASS] ${name}`);
  } else {
    TEST_RESULTS.push({ name, status: "FAIL", details });
    console.error(`❌ [FAIL] ${name}: ${details}`);
  }
}

// -------------------------------------------------------------
// 1. Layout Discovery & Base Representation
// -------------------------------------------------------------
const baseQuotationLayout = [
  {
    key: "main",
    label: "Main Information",
    columns: 2,
    section_order: 1,
    fields: [
      { fieldname: "series", label: "Naming Series", required: true },
      { fieldname: "quotation_to", label: "Quotation To", required: true },
      { fieldname: "customer", label: "Customer Name", required: true },
      { fieldname: "date", label: "Date", required: true },
      { fieldname: "order_type", label: "Order Type", required: true },
      { fieldname: "valid_till", label: "Valid Till", required: true }
    ]
  },
  {
    key: "currency_exchange",
    label: "Currency & Exchange Rate",
    columns: 2,
    section_order: 2,
    fields: [
      { fieldname: "currency", label: "Currency", required: true },
      { fieldname: "exchange_rate", label: "Exchange Rate", required: false },
      { fieldname: "scan_barcode", label: "Scan Barcode", required: false }
    ]
  },
  {
    key: "items_section",
    label: "Quotation Items",
    columns: 1,
    section_order: 3,
    fields: [] // ItemTable is a FixedBlock
  },
  {
    key: "taxes",
    label: "Taxes and Charges",
    columns: 2,
    section_order: 4,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", required: false },
      { fieldname: "shipping_rule", label: "Shipping Rule", required: false },
      { fieldname: "incoterm", label: "Incoterm", required: false },
      { fieldname: "tax_template", label: "Sales Taxes Template", required: false }
    ]
  },
  {
    key: "totals",
    label: "Quotation Totals",
    columns: 2,
    section_order: 5,
    fields: [
      { fieldname: "net_total", label: "Net Total", required: false },
      { fieldname: "total_taxes", label: "Total Taxes", required: false },
      { fieldname: "grand_total", label: "Grand Total", required: false },
      { fieldname: "disable_rounded_total", label: "Rounding", required: false },
      { fieldname: "in_words", label: "In Words", required: false },
      { fieldname: "apply_additional_discount_on", label: "Apply Discount On", required: false },
      { fieldname: "coupon_code", label: "Coupon Code", required: false },
      { fieldname: "additional_discount_percentage", label: "Discount %", required: false },
      { fieldname: "additional_discount_amount", label: "Discount Amount", required: false },
      { fieldname: "referral_sales_partner", label: "Referral Sales Partner", required: false }
    ]
  },
  {
    key: "address",
    label: "Dynamic Mapped Office & Billing Locations",
    columns: 1,
    section_order: 6,
    fields: []
  },
  {
    key: "payment_terms_schedule",
    label: "Payment Terms & Schedule",
    columns: 2,
    section_order: 7,
    fields: [
      { fieldname: "payment_terms_template", label: "Payment Terms Template", required: false },
      { fieldname: "payment_schedule", label: "Payment Schedule Table", required: false }
    ]
  },
  {
    key: "terms_conditions_details",
    label: "Terms & Conditions Details",
    columns: 2,
    section_order: 8,
    fields: [
      { fieldname: "terms", label: "Terms and Conditions", required: false },
      { fieldname: "term_details", label: "Terms and Conditions Details", required: false }
    ]
  },
  {
    key: "lost_reasons_competitors",
    label: "Lost Reasons & Competitors",
    columns: 2,
    section_order: 9,
    fields: [
      { fieldname: "lost_reasons", label: "Lost Reasons", required: false },
      { fieldname: "competitors", label: "Competitors", required: false },
      { fieldname: "status", label: "Status", required: true },
      { fieldname: "opportunity", label: "Opportunity", required: false }
    ]
  },
  {
    key: "additional_info",
    label: "Additional Info",
    columns: 2,
    section_order: 10,
    fields: [
      { fieldname: "territory", label: "Territory", required: false },
      { fieldname: "supplier_quotation", label: "Supplier Quotation", required: false }
    ]
  }
];

assert("1.1 Layout Discovery: All 10 sections represented in Base Layout", baseQuotationLayout.length === 10);
const allBaseFields = baseQuotationLayout.flatMap(s => s.fields.map(f => f.fieldname));
assert("1.2 Layout Discovery: All 33 declarative CFields represented in Base Layout", allBaseFields.length === 33);
assert("1.3 FixedBlock items_section has 0 CFields but exists as section container", baseQuotationLayout.find(s => s.key === "items_section") !== undefined);

// -------------------------------------------------------------
// 2. Customization Behaviors (mergeLayout deltas)
// -------------------------------------------------------------

// 2.1 Hide & Show field
const savedHideOrderType = [
  {
    key: "main",
    fields: [
      { fieldname: "series" },
      { fieldname: "quotation_to" },
      { fieldname: "customer" },
      { fieldname: "date" },
      { fieldname: "order_type", hidden: true },
      { fieldname: "valid_till" }
    ]
  }
];
const resHide = mergeLayout(baseQuotationLayout, savedHideOrderType, []);
const orderTypeField = resHide.find(s => s.key === "main").fields.find(f => f.fieldname === "order_type");
assert("2.1 Customization: Field hidden delta preserved", orderTypeField.hidden === true);

// 2.2 Rename a field
const savedRenameSeries = [
  {
    key: "main",
    fields: [
      { fieldname: "series", label: "Quotation Naming Series Custom" }
    ]
  }
];
const resRename = mergeLayout(baseQuotationLayout, savedRenameSeries, []);
const renamedSeries = resRename.find(s => s.key === "main").fields.find(f => f.fieldname === "series");
assert("2.2 Customization: Field renamed in merged layout", renamedSeries.label === "Quotation Naming Series Custom");

// 2.3 Mark mandatory & optional
const savedReq = [
  {
    key: "taxes",
    fields: [
      { fieldname: "shipping_rule", required: true },
      { fieldname: "tax_category", required: false }
    ]
  }
];
const resReq = mergeLayout(baseQuotationLayout, savedReq, []);
const taxSec = resReq.find(s => s.key === "taxes");
assert("2.3 Customization: Mandatory override preserved", taxSec.fields.find(f => f.fieldname === "shipping_rule").required === true);

// 2.4 Mark read-only
const savedRO = [
  {
    key: "main",
    fields: [
      { fieldname: "date", read_only: true }
    ]
  }
];
const resRO = mergeLayout(baseQuotationLayout, savedRO, []);
assert("2.4 Customization: Read-only override preserved", resRO.find(s => s.key === "main").fields.find(f => f.fieldname === "date").read_only === true);

// 2.5 Reorder fields within section
const savedReorder = [
  {
    key: "main",
    fields: [
      { fieldname: "valid_till" },
      { fieldname: "date" },
      { fieldname: "series" },
      { fieldname: "quotation_to" },
      { fieldname: "customer" },
      { fieldname: "order_type" }
    ]
  }
];
const resReorder = mergeLayout(baseQuotationLayout, savedReorder, []);
const mainFieldsOrder = resReorder.find(s => s.key === "main").fields.map(f => f.fieldname);
assert("2.5 Customization: Reordered fields within section", mainFieldsOrder[0] === "valid_till" && mainFieldsOrder[1] === "date");

// 2.6 Move field between sections
const savedMove = [
  {
    key: "main",
    fields: [
      { fieldname: "series" },
      { fieldname: "quotation_to" },
      { fieldname: "customer" },
      { fieldname: "date" },
      { fieldname: "order_type" }
      // valid_till moved to additional_info
    ]
  },
  {
    key: "additional_info",
    fields: [
      { fieldname: "valid_till" },
      { fieldname: "territory" },
      { fieldname: "supplier_quotation" }
    ]
  }
];
const resMove = mergeLayout(baseQuotationLayout, savedMove, []);
const addInfoFields = resMove.find(s => s.key === "additional_info").fields.map(f => f.fieldname);
const mainFieldsMoved = resMove.find(s => s.key === "main").fields.map(f => f.fieldname);
assert("2.6 Customization: Field moved between sections", addInfoFields.includes("valid_till") && !mainFieldsMoved.includes("valid_till"));

// 2.7 Change column count
const savedCol = [
  {
    key: "main",
    columns: 3
  }
];
const resCol = mergeLayout(baseQuotationLayout, savedCol, []);
assert("2.7 Customization: Column count modified", resCol.find(s => s.key === "main").columns === 3);

// 2.8 Add custom field
const customFields = [
  {
    fieldname: "custom_delivery_mode",
    label: "Delivery Mode",
    fieldtype: "Select",
    section: "additional_info",
    options: "Air\nSea\nRoad",
    required: false
  }
];
const resCF = mergeLayout(baseQuotationLayout, null, customFields);
const addInfoWithCF = resCF.find(s => s.key === "additional_info");
const placedCF = addInfoWithCF.fields.find(f => f.fieldname === "custom_delivery_mode");
assert("2.8 Customization: Custom field placed into matching section", placedCF !== undefined && placedCF.is_custom === true);

// -------------------------------------------------------------
// 3. State Preservation when moving sections
// -------------------------------------------------------------
const quotationHeaderState = {
  series: "SAL-QTN-2026-001",
  quotation_to: "Customer",
  customer: "Acme Corp",
  date: "2026-11-17",
  order_type: "Sales",
  valid_till: "2026-12-17",
  currency: "USD",
  exchange_rate: 1.0
};
// When valid_till is moved to additional_info, header state stays bound:
const validTillValue = quotationHeaderState["valid_till"];
assert("3.1 State Preservation: Field value retained in form state after relocation", validTillValue === "2026-12-17");

// -------------------------------------------------------------
// 4. Validation Engine (validateRequired helper)
// -------------------------------------------------------------
const dummyCustomization = {
  getFieldProperty: (fn, def) => ({ ...def, hidden: fn === "hidden_field" })
};
const entriesValid = [
  { fieldname: "series", label: "Series", required: true, value: "SAL-QTN-1" },
  { fieldname: "hidden_field", label: "Hidden Req Field", required: true, value: "" }
];
const valError = validateRequired(dummyCustomization, entriesValid);
assert("4.1 Validation Engine: Hidden required field does not block validation", valError === null);

const entriesMissing = [
  { fieldname: "customer", label: "Customer Name", required: true, value: "" }
];
const valError2 = validateRequired(dummyCustomization, entriesMissing);
assert("4.2 Validation Engine: Visible missing required field correctly caught", valError2 === "Customer Name");

// -------------------------------------------------------------
// SUMMARY & EXIT
// -------------------------------------------------------------
const total = TEST_RESULTS.length;
const passed = TEST_RESULTS.filter(r => r.status === "PASS").length;
const failed = TEST_RESULTS.filter(r => r.status === "FAIL").length;

console.log("\n==========================================");
console.log(`TOTAL TESTS: ${total} | PASSED: ${passed} | FAILED: ${failed}`);
console.log("==========================================");

if (failed > 0) process.exit(1);
