import re

with open('c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/salesInvoice/CreateSalesInvoice.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = re.sub(
    r'(const \[formData, setFormData\] = useState\(\(\) => \{\n\s*if \(location\.state)',
    '''const [formData, setFormData] = useState(() => {
        const saved = sessionStorage.getItem('siFormData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) return JSON.parse(saved);
        if (location.state''', content
)

content = re.sub(
    r'(const \[items, setItems\] = useState\(\(\) => \{\n\s*if \(location\.state)',
    '''const [items, setItems] = useState(() => {
        const saved = sessionStorage.getItem('siItemsData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) return JSON.parse(saved);
        if (location.state''', content
)

content = re.sub(
    r'(const \[taxes, setTaxes\] = useState\(\(\) => \{\n\s*if \(location\.state)',
    '''const [taxes, setTaxes] = useState(() => {
        const saved = sessionStorage.getItem('siSalesTaxesData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) return JSON.parse(saved);
        if (location.state''', content
)

content = re.sub(
    r'(const \[payment_schedule, setPaymentSchedule\] = useState\(\(\) => \{\n\s*if \(location\.state)',
    '''const [payment_schedule, setPaymentSchedule] = useState(() => {
        const saved = sessionStorage.getItem('siPaymentScheduleData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) return JSON.parse(saved);
        if (location.state''', content
)

effect_str = '''
    useEffect(() => {
        sessionStorage.setItem('siFormData', JSON.stringify(formData));
        sessionStorage.setItem('siItemsData', JSON.stringify(items));
        sessionStorage.setItem('siSalesTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('siPaymentScheduleData', JSON.stringify(payment_schedule));
    }, [formData, items, taxes, payment_schedule]);

    useEffect(() => {
        let updated = false;
        const nextState = location.state ? { ...location.state } : {};

        if (nextState.newCustomer) {
            setFormData(prev => ({ ...prev, customer: nextState.newCustomer }));
            delete nextState.newCustomer;
            updated = true;
        }
        if (nextState.newCostCenter) {
            setFormData(prev => ({ ...prev, cost_center: nextState.newCostCenter }));
            delete nextState.newCostCenter;
            updated = true;
        }
        if (nextState.newProject) {
            setFormData(prev => ({ ...prev, project: nextState.newProject }));
            delete nextState.newProject;
            updated = true;
        }

        if (updated) {
            navigate(location.pathname, { replace: true, state: nextState });
        }
    }, [location.state, location.pathname, navigate]);

    useEffect(() => {
        const clearData = () => {
            sessionStorage.removeItem('siFormData');
            sessionStorage.removeItem('siItemsData');
            sessionStorage.removeItem('siSalesTaxesData');
            sessionStorage.removeItem('siPaymentScheduleData');
        };
        window.addEventListener('beforeunload', clearData);
        return () => window.removeEventListener('beforeunload', clearData);
    }, []);
'''

content = content.replace('const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);', effect_str + '\\n    const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);')

content = content.replace('navigate("/create-customer");', 'navigate("/create-customer", { state: { returnUrl: "/sales-invoices/new" } });')
content = content.replace('navigate("/cost-centers/new");', 'navigate("/cost-centers/new", { state: { returnUrl: "/sales-invoices/new" } });')
content = content.replace('navigate("/create-project");', 'navigate("/create-project", { state: { returnTo: "/sales-invoices/new" } });')

with open('c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/salesInvoice/CreateSalesInvoice.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Script completed")
