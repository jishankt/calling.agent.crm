export const defaultSidebarOrder = {
  modules: ["crm", "sales", "purchase", "team", "accounting"],
  doctypes: {
    "crm": [
      "Lead",
      "Opportunity"
    ],
    "sales": [
      "Customer",
      "Customer Group",
      "Sales Order",
      "Delivery Note",
      "Sales Invoice",
      "Quotation",
      "Supplier Quotation"
    ],
    "purchase": [
      "Supplier",
      "Purchase Order",
      "Purchase Receipt",
      "Purchase Invoice"
    ],
    "team": [
      "User",
      "Employee",
      "Sales Person"
    ],
    "accounting": [
      "Chart of Accounts",
      "Journal Entry",
      "Payment Entry"
    ]
  }
};

export const applyDefaultSidebarOrder = (sidebarData) => {
  if (!sidebarData || !Array.isArray(sidebarData)) return sidebarData;
  const sortedData = [...sidebarData];

  // 1. Sort modules
  sortedData.sort((a, b) => {
    const idxA = defaultSidebarOrder.modules.indexOf(a.name);
    const idxB = defaultSidebarOrder.modules.indexOf(b.name);
    if (idxA === -1 && idxB === -1) return a.name.localeCompare(b.name);
    if (idxA === -1) return 1;
    if (idxB === -1) return -1;
    return idxA - idxB;
  });

  // 2. Sort doctypes within modules
  sortedData.forEach(mod => {
    const dtOrder = defaultSidebarOrder.doctypes[mod.name];
    if (dtOrder && mod.doctypes && Array.isArray(mod.doctypes)) {
      mod.doctypes.sort((a, b) => {
        const idxA = dtOrder.indexOf(a.name);
        const idxB = dtOrder.indexOf(b.name);
        if (idxA === -1 && idxB === -1) return a.name.localeCompare(b.name);
        if (idxA === -1) return 1;
        if (idxB === -1) return -1;
        return idxA - idxB;
      });
    }
  });

  return sortedData;
};
