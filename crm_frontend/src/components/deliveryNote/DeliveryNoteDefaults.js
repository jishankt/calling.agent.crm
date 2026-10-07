export const DELIVERY_NOTE_DEFAULT_SECTIONS = [
    {
        key: "main",
        label: "Main Information",
        fields: [
            { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
            { fieldname: "customer", label: "Customer", fieldtype: "Link", is_default: true },
            { fieldname: "date", label: "Posting Date", fieldtype: "Date", is_default: true, required: true },
            { fieldname: "posting_time", label: "Posting Time", fieldtype: "Time", is_default: true },
            { fieldname: "is_return", label: "Is Return", fieldtype: "Check", is_default: true },
            { fieldname: "sales_order", label: "Sales Order", fieldtype: "Link", is_default: true },
        ],
    },
    {
        key: "accounting",
        label: "Accounting & Currency",
        fields: [
            { fieldname: "currency", label: "Currency", fieldtype: "Link", is_default: true },
            { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", is_default: true },
            { fieldname: "price_list", label: "Price List", fieldtype: "Link", is_default: true },
            { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", is_default: true },
            { fieldname: "project", label: "Project", fieldtype: "Link", is_default: true },
        ],
    },
    {
        key: "address",
        label: "Address & Contact",
        fields: [
            { fieldname: "customer_address", label: "Customer Address", fieldtype: "Link", is_default: true },
            { fieldname: "contact_person", label: "Contact Person", fieldtype: "Link", is_default: true },
            { fieldname: "shipping_address_name", label: "Shipping Address", fieldtype: "Link", is_default: true },
            { fieldname: "dispatch_address_name", label: "Dispatch Address", fieldtype: "Link", is_default: true },
            { fieldname: "territory", label: "Territory", fieldtype: "Link", is_default: true },
        ],
    },
    {
        key: "terms",
        label: "Terms & Conditions",
        fields: [
            { fieldname: "tc_name", label: "Terms and Conditions", fieldtype: "Link", is_default: true },
            { fieldname: "letter_head", label: "Letter Head", fieldtype: "Link", is_default: true },
        ],
    },
    {
        key: "more_info",
        label: "More Information",
        fields: [
            { fieldname: "doc_status", label: "Status", fieldtype: "Select", is_default: true },
            { fieldname: "company", label: "Company", fieldtype: "Link", is_default: true },
        ],
    },
];
