import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const CreateBankAccount = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    
    const [accounts, setAccounts] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [banksList, setBanksList] = useState([]);
    const [bankAccountTypes, setBankAccountTypes] = useState([]);
    const [bankAccountSubtypes, setBankAccountSubtypes] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            ...(token && { "Authorization": `Bearer ${token}` })
        };
        fetch(`${API_BASE_URL}/accounts`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setAccounts(Array.isArray(data) ? data : data.data || []))
            .catch(err => console.error("Error fetching accounts:", err));
            
        fetch(`${API_BASE_URL}/companies`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setCompanies(Array.isArray(data) ? data : data.data || []))
            .catch(err => console.error("Error fetching companies:", err));

        fetch(`${API_BASE_URL}/banks/`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setBanksList(Array.isArray(data) ? data : []))
            .catch(err => console.error("Error fetching banks:", err));

        fetch(`${API_BASE_URL}/bank-account-types/`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setBankAccountTypes(Array.isArray(data) ? data : []))
            .catch(err => console.error("Error fetching bank account types:", err));

        fetch(`${API_BASE_URL}/bank-account-subtypes/`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setBankAccountSubtypes(Array.isArray(data) ? data : []))
            .catch(err => console.error("Error fetching bank account subtypes:", err));
    }, []);
    
    const [formData, setFormData] = useState(() => {
        let initial = {
            account_name: "",
            company_account: "",
            company: "",
            bank: "",
            account_type: "",
            account_subtype: "",
            disabled: false,
            is_default_account: false,
            is_company_account: false,
            iban: "",
            branch_code: "",
            bank_account_no: "",
            last_integration_date: ""
        };
        const saved = sessionStorage.getItem('bankAccountFormDraft');
        if (saved) {
            try { initial = { ...initial, ...JSON.parse(saved) }; } catch (e) { }
            sessionStorage.removeItem('bankAccountFormDraft');
        }
        if (location.state && location.state.newBank) {
            initial.bank = location.state.newBank;
        }
        if (location.state && location.state.newAccount) {
            initial.company_account = location.state.newAccount;
        }
        if (location.state && location.state.newAccountType) {
            initial.account_type = location.state.newAccountType;
        }
        if (location.state && location.state.newAccountSubtype) {
            initial.account_subtype = location.state.newAccountSubtype;
        }
        return initial;
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        if (name === "company_account" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/accounts/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }
        
        if (name === "company" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/companies/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        if (name === "bank" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/banks/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        if (name === "account_type" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/bank-account-types/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        if (name === "account_subtype" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/bank-account-subtypes/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSave = async () => {
        if (!formData.account_name || !formData.company_account || !formData.bank) {
            alert("Please fill in all required fields (Account Name, Company Account, Bank).");
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = { ...formData };
        if (payload.last_integration_date === "") {
            payload.last_integration_date = null;
        }
        if (payload.company === "") {
            payload.company = null;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/bank-accounts/`, {
                method: "POST",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const responseData = await res.json();
                alert("Bank Account Created Successfully!");
                if (location.state?.returnTo) {
                    navigate(location.state.returnTo, {
                        state: {
                            newBankAccount: responseData.account_name || responseData.name,
                            targetField: location.state.targetField
                        }
                    });
                } else {
                    navigate('/bank-accounts');
                }
            } else {
                const err = await res.json();
                alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error saving bank account:", error);
            alert("Network error while saving Bank Account.");
        } finally {
            setLoading(false);
        }
    };

    // --- CSS Styles (Reused from Sales Order) ---
    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .so-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    
    .so-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .so-btn-primary:hover { background: #087f5b; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }
    
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .checkbox-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #1e293b; margin-bottom: 12px; }
    .checkbox-row input { width: 16px; height: 16px; accent-color: #099268; cursor: pointer; }
    .so-helper-text { font-size: 11.5px; color: #64748b; margin-top: -6px; margin-bottom: 16px; line-height: 1.4; }
    `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                {/* TOP BAR */}
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <div className="so-topbar-icon">
                            <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="3" y1="9" x2="21" y2="9"></line>
                                <line x1="9" y1="21" x2="9" y2="9"></line>
                            </svg>
                        </div>
                        <span className="so-topbar-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <span onClick={() => navigate('/bank-accounts')} style={{ cursor: 'pointer', color: '#64748b', fontSize: '13px', fontWeight: 500, textDecoration: 'underline' }}>Bank Accounts</span> <span style={{ color: '#cbd5e1' }}>/</span>
                            <span>New Bank Account</span>
                            <span className="so-topbar-sub">Not Saved</span>
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        <button type="button" className="so-btn so-btn-primary" onClick={handleSave} disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>

                {/* body */}
                <div className="so-body">
                    <main className="so-main">
                        <form>
                            {/* SECTION 1: General Details */}
                            <div className="so-card">
                                <div className="so-two-col">
                                    {/* Left Column */}
                                    <div>
                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                            <label className="so-label">Account Name <span className="so-star">*</span></label>
                                            <input type="text" className="so-input" name="account_name" value={formData.account_name} onChange={handleChange} required />
                                        </div>
                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                            <label className="so-label">Company Account <span className="so-star">*</span></label>
                                            <select className="so-input" name="company_account" value={formData.company_account} onChange={handleChange} required>
                                                <option value="">Select Company Account...</option>
                                                {formData.company_account && formData.company_account !== "CREATE_NEW" && !accounts.some(acc => (acc.name || acc.account_name || acc.id) === formData.company_account) && (
                                                    <option value={formData.company_account}>{formData.company_account}</option>
                                                )}
                                                {(Array.isArray(accounts) ? accounts : []).map((acc, aIdx) => (
                                                    <option key={acc.id || aIdx} value={acc.name || acc.account_name || acc.id}>
                                                        {acc.name || acc.account_name || acc.id}
                                                    </option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Account</option>
                                            </select>
                                        </div>
                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                            <label className="so-label">Bank <span className="so-star">*</span></label>
                                            <select className="so-input" name="bank" value={formData.bank} onChange={handleChange} required>
                                                <option value="">Select Bank...</option>
                                                {formData.bank && formData.bank !== "CREATE_NEW" && !banksList.some(b => (b.bank_name || b.id) === formData.bank) && (
                                                    <option value={formData.bank}>{formData.bank}</option>
                                                )}
                                                {(Array.isArray(banksList) ? banksList : []).map((b, bIdx) => (
                                                    <option key={b.id || bIdx} value={b.bank_name || b.id}>
                                                        {b.bank_name || b.id}
                                                    </option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Bank</option>
                                            </select>
                                        </div>
                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                            <label className="so-label">Account Type</label>
                                            <select className="so-input" name="account_type" value={formData.account_type} onChange={handleChange}>
                                                <option value="">Select Account Type...</option>
                                                {formData.account_type && formData.account_type !== "CREATE_NEW" && !bankAccountTypes.some(t => (t.account_type || t.id) === formData.account_type) && (
                                                    <option value={formData.account_type}>{formData.account_type}</option>
                                                )}
                                                {(Array.isArray(bankAccountTypes) ? bankAccountTypes : []).map((t, tIdx) => (
                                                    <option key={t.id || tIdx} value={t.account_type || t.id}>
                                                        {t.account_type || t.id}
                                                    </option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Account Type</option>
                                            </select>
                                        </div>
                                        <div className="so-fg">
                                            <label className="so-label">Account Subtype</label>
                                            <select className="so-input" name="account_subtype" value={formData.account_subtype} onChange={handleChange}>
                                                <option value="">Select Account Subtype...</option>
                                                {formData.account_subtype && formData.account_subtype !== "CREATE_NEW" && !bankAccountSubtypes.some(s => (s.account_subtype || s.id) === formData.account_subtype) && (
                                                    <option value={formData.account_subtype}>{formData.account_subtype}</option>
                                                )}
                                                {(Array.isArray(bankAccountSubtypes) ? bankAccountSubtypes : []).map((s, sIdx) => (
                                                    <option key={s.id || sIdx} value={s.account_subtype || s.id}>
                                                        {s.account_subtype || s.id}
                                                    </option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Account Subtype</option>
                                            </select>
                                        </div>
                                    </div>
                                    {/* Right Column (Checkboxes) */}
                                    <div style={{ paddingTop: "24px" }}>
                                        <label className="checkbox-row">
                                            <input type="checkbox" name="disabled" checked={formData.disabled} onChange={handleChange} />
                                            Disabled
                                        </label>
                                        <label className="checkbox-row" style={{ marginTop: '16px' }}>
                                            <input type="checkbox" name="is_default_account" checked={formData.is_default_account} onChange={handleChange} />
                                            Is Default Account
                                        </label>
                                        <label className="checkbox-row" style={{ marginTop: '16px' }}>
                                            <input type="checkbox" name="is_company_account" checked={formData.is_company_account} onChange={handleChange} />
                                            Is Company Account
                                        </label>
                                        <div className="so-helper-text" style={{ marginLeft: "24px" }}>
                                            Setting the account as a Company Account is necessary for Bank Reconciliation
                                        </div>
                                        {formData.is_company_account && (
                                            <div className="so-fg" style={{ marginTop: "16px" }}>
                                                <label className="so-label">Company</label>
                                                <select className="so-input" name="company" value={formData.company || ""} onChange={handleChange}>
                                                    <option value="">Select Company...</option>
                                                    {formData.company && formData.company !== "CREATE_NEW" && !companies.some(comp => (comp.company_name || comp.id) === formData.company) && (
                                                        <option value={formData.company}>{formData.company}</option>
                                                    )}
                                                    {(Array.isArray(companies) ? companies : []).map(comp => (
                                                        <option key={comp.id} value={comp.company_name || comp.id}>
                                                            {comp.company_name || comp.id}
                                                        </option>
                                                    ))}
                                                    <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Company</option>
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 2: Account Details */}
                            <div className="so-card">
                                <div className="so-card-header">
                                    <span className="so-card-title"> {getDoctypeAlias('Account')} Details </span>
                                </div>
                                <div className="so-two-col">
                                    <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">IBAN</label>
                                        <input type="text" className="so-input" name="iban" value={formData.iban} onChange={handleChange} />
                                    </div>
                                    <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">Branch Code</label>
                                        <input type="text" className="so-input" name="branch_code" value={formData.branch_code} onChange={handleChange} />
                                    </div>
                                    <div className="so-fg" style={{ gridColumn: "2" }}>
                                        <label className="so-label">Bank Account No</label>
                                        <input type="text" className="so-input" name="bank_account_no" value={formData.bank_account_no} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 3: Integration Details */}
                            <div className="so-card">
                                <div className="so-card-header">
                                    <span className="so-card-title"> {getDoctypeAlias('Integration')} Details </span>
                                </div>
                                <div className="so-two-col">
                                    <div className="so-fg">
                                        <label className="so-label">Last Integration Date</label>
                                        <input type="date" className="so-input" name="last_integration_date" value={formData.last_integration_date} onChange={handleChange} />
                                        <div className="so-helper-text" style={{ marginTop: "6px" }}>
                                            Change this date manually to setup the next synchronization start date
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </form>
                    </main>
                </div>
            </div>
        </>
    );
};

export default CreateBankAccount;



