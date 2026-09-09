import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const DetailsBankAccount = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    
    const [formData, setFormData] = useState({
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
    });

    const [accounts, setAccounts] = useState([]);
    const [companies, setCompanies] = useState([]);

    useEffect(() => {
        fetchAccountDetails();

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

    }, [id]);

    const fetchAccountDetails = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                ...(token && { "Authorization": `Bearer ${token}` })
            };

            const res = await fetch(`${API_BASE_URL}/bank-accounts/${id}`, {
                method: "GET",
                headers: headers
            });

            if (res.ok) {
                const data = await res.json();
                // Ensure null values are converted to empty strings for inputs
                const formattedData = {};
                for (const key in data) {
                    formattedData[key] = data[key] === null ? "" : data[key];
                }
                setFormData(prev => ({ ...prev, ...formattedData }));
            } else {
                alert("Failed to fetch bank account details");
                navigate("/bank-accounts");
            }
        } catch (error) {
            console.error("Error fetching bank account:", error);
            alert("Network error while fetching details");
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        if (name === "company_account" && value === "CREATE_NEW") {
            navigate("/accounts/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }
        
        if (name === "company" && value === "CREATE_NEW") {
            navigate("/companies/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleUpdate = async () => {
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
            const res = await fetch(`${API_BASE_URL}/bank-accounts/${id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert("Bank Account Updated Successfully!");
                navigate('/bank-accounts');
            } else {
                const err = await res.json();
                alert(`Failed to update: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error updating bank account:", error);
            alert("Network error while updating Bank Account.");
        } finally {
            setLoading(false);
        }
    };

    // --- CSS Styles (Reused from Sales Order / CreateBankAccount) ---
    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .so-container {
        background: #f8fafc;
        min-height: 100vh;
        font-family: 'DM Sans', sans-serif;
        color: #0f172a;
    }

    .so-topbar {
        background: white;
        border-bottom: 1px solid #e2e8f0;
        padding: 16px 32px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: sticky;
        top: 0;
        z-index: 10;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    }
    
    .so-topbar-left {
        display: flex;
        align-items: center;
        gap: 16px;
    }
    
    .so-topbar-icon {
        width: 32px;
        height: 32px;
        background: #2563eb;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
    }
    
    .so-topbar-title {
        font-family: 'Sora', sans-serif;
        font-size: 18px;
        font-weight: 700;
        color: #0f172a;
    }

    .so-topbar-sub {
        font-family: 'DM Sans', sans-serif;
        font-size: 13px;
        color: #64748b;
        font-weight: 500;
        margin-left: 12px;
        background: #f1f5f9;
        padding: 4px 12px;
        border-radius: 20px;
    }

    .so-topbar-right {
        display: flex;
        gap: 12px;
    }

    .so-btn {
        padding: 8px 16px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        border: none;
    }

    .so-btn-primary {
        background: #10b981;
        color: white;
        box-shadow: 0 2px 4px rgba(16, 185, 129, 0.2);
    }

    .so-btn-primary:hover:not(:disabled) {
        background: #059669;
        transform: translateY(-1px);
        box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);
    }
    
    .so-btn-primary:disabled {
        background: #94a3b8;
        cursor: not-allowed;
    }

    .so-body {
        padding: 32px;
        width: 100%;
    }

    .so-main {
        display: flex;
        flex-direction: column;
        gap: 24px;
    }

    .so-card {
        background: white;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        padding: 24px;
        border: 1px solid #e2e8f0;
    }

    .so-card-header {
        display: flex;
        align-items: center;
        margin-bottom: 24px;
        padding-bottom: 16px;
        border-bottom: 1px solid #f1f5f9;
    }

    .so-card-title {
        font-family: 'Sora', sans-serif;
        font-size: 16px;
        font-weight: 700;
        color: #0f172a;
    }

    .so-two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 32px;
    }

    .so-label {
        display: block;
        font-size: 11px;
        font-weight: 700;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 8px;
    }

    .so-star { color: #ef4444; }

    .so-input {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        font-size: 14px;
        color: #334155;
        background: #fff;
        transition: all 0.2s;
    }

    .so-input:focus {
        outline: none;
        border-color: #2563eb;
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    .so-input[type="date"] {
        color: #475569;
    }

    .checkbox-row {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;
        color: #334155;
        font-weight: 500;
        cursor: pointer;
    }

    .checkbox-row input[type="checkbox"] {
        width: 18px;
        height: 18px;
        cursor: pointer;
    }

    .so-helper-text {
        font-size: 12px;
        color: #94a3b8;
        margin-top: 6px;
        line-height: 1.5;
    }
    `;

    if (fetching) {
        return (
            <div style={{ padding: '60px', textAlign: 'center', color: '#64748b', fontFamily: 'DM Sans' }}>
                Loading {getDoctypeAlias('Bank Account')} Details...
            </div>
        );
    }

    return (
        <>
            <style>{css}</style>
            <div className="so-container">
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
                            <span>{formData.account_name}</span>
                            <span className="so-topbar-sub">Saved</span>
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        <button type="button" className="so-btn so-btn-primary" onClick={handleUpdate} disabled={loading}>
                            {loading ? "Saving..." : "Save Changes"}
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
                                            <input type="text" className="so-input" name="bank" value={formData.bank} onChange={handleChange} required />
                                        </div>
                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                            <label className="so-label">Account Type</label>
                                            <input type="text" className="so-input" name="account_type" value={formData.account_type} onChange={handleChange} />
                                        </div>
                                        <div className="so-fg">
                                            <label className="so-label">Account Subtype</label>
                                            <input type="text" className="so-input" name="account_subtype" value={formData.account_subtype} onChange={handleChange} />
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
                                    <div className="so-fg">
                                        <label className="so-label">IBAN</label>
                                        <input type="text" className="so-input" name="iban" value={formData.iban} onChange={handleChange} />
                                    </div>
                                    <div className="so-fg">
                                        <label className="so-label">Branch Code</label>
                                        <input type="text" className="so-input" name="branch_code" value={formData.branch_code} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="so-fg" style={{ marginTop: "16px" }}>
                                    <label className="so-label">Bank Account No</label>
                                    <input type="text" className="so-input" name="bank_account_no" value={formData.bank_account_no} onChange={handleChange} />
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
                                        <div className="so-helper-text">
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

export default DetailsBankAccount;


