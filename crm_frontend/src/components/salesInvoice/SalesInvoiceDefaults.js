export const SALES_INVOICE_DEFAULT_SECTIONS = [
    {
        key: "main",
        label: "Main Information",
        fields: [
            { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
            { fieldname: "customer", label: "Customer", fieldtype: "Link", is_default: true },
            { fieldname: "posting_date", label: "Posting Date", fieldtype: "Date", is_default: true, required: true },
            { fieldname: "due_date", label: "Due Date", fieldtype: "Date", is_default: true },
            { fieldname: "is_return", label: "Is Return / Credit Note", fieldtype: "Check", is_default: true },
        ],
    },
    {
        key: "accounting",
        label: "Accounting & Currency",
        fields: [
            { fieldname: "currency", label: "Currency", fieldtype: "Link", is_default: true },
            { fieldname: "conversion_rate", label: "Conversion Rate", fieldtype: "Float", is_default: true },
            { fieldname: "debit_to", label: "Debit To Account", fieldtype: "Link", is_default: true },
        ],
    },
    {
        key: "terms",
        label: "Terms & Payments",
        fields: [
            { fieldname: "payment_terms_template", label: "Payment Terms Template", fieldtype: "Select", is_default: true },
            { fieldname: "tc_name", label: "Terms and Conditions", fieldtype: "Link", is_default: true },
        ],
    },
    {
        key: "more_info",
        label: "More Information",
        fields: [
            { fieldname: "doc_status", label: "Status", fieldtype: "Select", is_default: true },
            { fieldname: "company", label: "Company", fieldtype: "Link", is_default: true },
            { fieldname: "project", label: "Project", fieldtype: "Link", is_default: true },
            { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", is_default: true },
            { fieldname: "sales_partner", label: "Sales Partner", fieldtype: "Link", is_default: true },
        ],
    },
];
