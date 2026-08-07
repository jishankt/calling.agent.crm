const fs = require('fs');
const file = 'c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/PaymentEntry/CreatePaymentEntry.jsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Party
content = content.replace(
    /<select className=so-select name=party.*?<\/select>/s,
    <SearchableSelect
        value={formData.party || "}
 onChange={(val) => {
 if (val === CREATE_NEW) {
 let pType = formData.party_type;
 if (!pType) return;
 let pPath = pType.toLowerCase() === customer ? /customers/new : /suppliers/new;
 navigate(pPath, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: party, value: val } });
 }
 }}
 options={parties.map(p => ({ value: p.id, label: p.full_name || p.customer_name || p.supplier_name || p.name || p.id }))}
 placeholder=Select Party...
 isReadOnly={isReadOnly || !formData.party_type}
 onCreateNew={formData.party_type ? () => {
 let pType = formData.party_type;
 let pPath = pType.toLowerCase() === customer ? /customers/new : /suppliers/new;
 navigate(pPath, { state: { returnUrl: /payment-entries/new } });
 } : undefined}
 createNewText={formData.party_type ? \+ Create a new \\ : }
 />
);

// 2. Party Bank Account
content = content.replace(
 /<select className=so-select name=party_bank_account.*?<\/select>/s,
 <SearchableSelect
 value={formData.party_bank_account || }
 onChange={(val) => {
 if (val === CREATE_NEW) {
 navigate(/bank-accounts/new, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: party_bank_account, value: val } });
 }
 }}
 options={bankAccounts.map(acc => ({ value: acc.account_name || acc.name || acc.id, label: acc.account_name || acc.name || acc.id }))}
 placeholder=Select Party Bank Account...
 isReadOnly={isReadOnly}
 onCreateNew={() => navigate(/bank-accounts/new, { state: { returnUrl: /payment-entries/new } })}
 createNewText=+ Create a new Bank Account
 />
);

// 3. Contact
content = content.replace(
 /<select className=so-select name=contact.*?<\/select>/s,
 <SearchableSelect
 value={formData.contact || }
 onChange={(val) => {
 if (val === CREATE_NEW) {
 navigate(/contacts/new, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: contact, value: val } });
 }
 }}
 options={contacts.map(c => ({ value: c.first_name ? \\ \\.trim() : c.name || c.id, label: c.first_name ? \\ \\.trim() : c.name || c.id }))}
 placeholder=Select Contact...
 isReadOnly={isReadOnly}
 onCreateNew={() => navigate(/contacts/new, { state: { returnUrl: /payment-entries/new } })}
 createNewText=+ Create a new Contact
 />
);

// 4. Account Paid From
content = content.replace(
 /<select className=so-select name=account_paid_from.*?<\/select>/s,
 <SearchableSelect
 value={formData.account_paid_from || }
 onChange={(val) => {
 if (val === CREATE_NEW) {
 navigate(/accounts/new, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: account_paid_from, value: val } });
 }
 }}
 options={accounts.map(acc => ({ value: acc.name || acc.account_name || acc.id, label: acc.name || acc.account_name || acc.id }))}
 placeholder=Select Account...
 isReadOnly={isReadOnly}
 onCreateNew={() => navigate(/accounts/new, { state: { returnUrl: /payment-entries/new } })}
 createNewText=+ Create a new Account
 />
);

// 5. Account Paid To
content = content.replace(
 /<select className=so-select name=account_paid_to.*?<\/select>/s,
 <SearchableSelect
 value={formData.account_paid_to || }
 onChange={(val) => {
 if (val === CREATE_NEW) {
 navigate(/accounts/new, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: account_paid_to, value: val } });
 }
 }}
 options={accounts.map(acc => ({ value: acc.name || acc.account_name || acc.id, label: acc.name || acc.account_name || acc.id }))}
 placeholder=Select Account...
 isReadOnly={isReadOnly}
 onCreateNew={() => navigate(/accounts/new, { state: { returnUrl: /payment-entries/new } })}
 createNewText=+ Create a new Account
 />
);

// 6. Sales Taxes Template
content = content.replace(
 /<select[^>]*name=sales_taxes_template.*?<\/select>/s,
 <SearchableSelect
 value={formData.sales_taxes_template || }
 onChange={(val) => {
 if (val === CREATE_NEW) {
 navigate(/sales-taxes-templates/new, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: sales_taxes_template, value: val } });
 }
 }}
 options={salesTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
 placeholder=Select Sales Taxes Template...
 isReadOnly={isReadOnly}
 onCreateNew={() => navigate(/sales-taxes-templates/new, { state: { returnUrl: /payment-entries/new } })}
 createNewText=+ Create a new Sales Taxes Template
 />
);

// 7. Purchase Taxes Template
content = content.replace(
 /<select[^>]*name=purchase_taxes_template.*?<\/select>/s,
 <SearchableSelect
 value={formData.purchase_taxes_template || }
 onChange={(val) => {
 if (val === CREATE_NEW) {
 navigate(/purchase-taxes-templates/new, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: purchase_taxes_template, value: val } });
 }
 }}
 options={purchaseTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
 placeholder=Select Purchase Taxes Template...
 isReadOnly={isReadOnly}
 onCreateNew={() => navigate(/purchase-taxes-templates/new, { state: { returnUrl: /payment-entries/new } })}
 createNewText=+ Create a new Purchase Taxes Template
 />
);

// 8. Project
content = content.replace(
 /<select className=so-select name=project.*?<\/select>/s,
 <SearchableSelect
 value={formData.project || }
 onChange={(val) => {
 if (val === CREATE_NEW) {
 navigate(/projects/new, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: project, value: val } });
 }
 }}
 options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
 placeholder=Select Project...
 isReadOnly={isReadOnly}
 onCreateNew={() => navigate(/projects/new, { state: { returnUrl: /payment-entries/new } })}
 createNewText=+ Create a new Project
 />
);

// 9. Cost Center
content = content.replace(
 /<select className=so-select name=cost_center.*?<\/select>/s,
 <SearchableSelect
 value={formData.cost_center || }
 onChange={(val) => {
 if (val === CREATE_NEW) {
 navigate(/cost-centers/new, { state: { returnUrl: /payment-entries/new } });
 } else {
 handleChange({ target: { name: cost_center, value: val } });
 }
 }}
 options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.name || c.id, label: c.cost_center_name || c.costCenterName || c.name }))}
 placeholder=Select Cost Center...
 isReadOnly={isReadOnly}
 onCreateNew={() => navigate(/cost-centers/new, { state: { returnUrl: /payment-entries/new } })}
 createNewText=+ Create a new Cost Center
 />
);

// Add sales_taxes_template and purchase_taxes_template when populating from SI/PI
content = content.replace(
 /project: sd\.project \|\| ,\s+cost_center: sd\.cost_center \|\| \s+\}\)\);/g,
 \project: sd.project || ,
                cost_center: sd.cost_center || ,
 sales_taxes_template: sd.sales_taxes_template || ,
                purchase_taxes_template: sd.purchase_taxes_template || 
 }));\
);

fs.writeFileSync(file, content, 'utf8');
console.log('Successfully updated SearchableSelects.');
