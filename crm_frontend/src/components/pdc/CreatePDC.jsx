import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import "../../styles/clp-theme.css";

export default function CreatePDC() {
    const navigate = useNavigate();
    const todayStr = new Date().toISOString().slice(0, 10);

    const [formData, setFormData] = useState({
        pdc_type: "Received",
        company: "",
        posting_date: todayStr,
        cheque_date: todayStr,
        currency: "AED",
        party_type: "Customer",
        party: "",
        party_name: "",
        reference_doctype: "Sales Invoice",
        reference_name: "",
        cheque_number: "",
        bank_name: "",
        bank_account: "",
        cheque_amount: "",
        remarks: "",
        pdc_account: "PDC Receivable",
        bank_ledger_account: "",
        party_account: "Accounts Receivable",
        payment_reference: "",
    });

    const [companies, setCompanies] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        fetch(`${API_BASE_URL}/companies?limit=200`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => {
                const arr = Array.isArray(d) ? d : d.companies || d.data || d.items || [];
                setCompanies(arr);
                if (arr.length === 1) {
                    setFormData((p) => ({ ...p, company: arr[0].company_name || arr[0].name || "" }));
                }
            })
            .catch(() => { });
        fetch(`${API_BASE_URL}/customers?limit=200`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => setCustomers(Array.isArray(d) ? d : d.customers || d.data || d.items || []))
            .catch(() => { });
        fetch(`${API_BASE_URL}/suppliers?limit=200`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => setSuppliers(Array.isArray(d) ? d : d.suppliers || d.data || d.items || []))
            .catch(() => { });
        fetch(`${API_BASE_URL}/accounts?limit=500`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => setAccounts(Array.isArray(d) ? d : d.accounts || d.data || d.items || []))
            .catch(() => { });
    }, []);

    const handleTypeChange = (val) => {
        const isRecv = val === "Received";
        setFormData((prev) => ({
            ...prev,
            pdc_type: val,
            party_type: isRecv ? "Customer" : "Supplier",
            party: "",
            party_name: "",
            reference_doctype: isRecv ? "Sales Invoice" : "Purchase Invoice",
            reference_name: "",
            pdc_account: isRecv ? "PDC Receivable" : "PDC Payable",
            party_account: isRecv ? "Accounts Receivable" : "Accounts Payable",
        }));
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError("");
        if (!formData.party.trim() || !formData.cheque_number.trim() || !formData.cheque_amount) {
            setError("Party, Cheque Number, and Cheque Amount are required.");
            return;
        }
        setSaving(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/pdc/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    ...formData,
                    cheque_amount: Number(formData.cheque_amount),
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.detail || "Failed to create PDC Entry");
            }
            navigate(`/pdc/${data.id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const partyOptions =
        formData.party_type === "Customer"
            ? customers.map((c) => ({ value: c.customer_name || c.name, label: c.customer_name || c.name }))
            : suppliers.map((s) => ({ value: s.supplier_name || s.name, label: s.supplier_name || s.name }));

    const ledgerAccounts = accounts
        .filter((a) => !a.is_group && !a.disabled)
        .map((a) => ({ value: a.account_name, label: a.account_name }));

    return (
        <div className="clp-page">
            <header className="clp-header">
                <div className="clp-header-left">
                    <button type="button" className="uiverse-back-btn" onClick={() => navigate("/pdc")} title="Go Back">
                        <div className="green-box">←</div>
                        <span className="btn-label">Go Back</span>
                    </button>
                    <div className="clp-title-row">
                        <h1 className="clp-title">New PDC Entry</h1>
                        <span className="clp-status-pill clp-status-draft">
                            <span className="clp-status-dot" />
                            Not Saved
                        </span>
                    </div>
                </div>
                <div className="clp-header-actions">
                    <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmit} disabled={saving}>
                        <span className="button-outer">
                            <span className="button-inner">
                                <span>
                                    <CheckCircle2 size={13} strokeWidth={2.5} />
                                    <span>{saving ? "Saving..." : "Save PDC Entry"}</span>
                                </span>
                            </span>
                        </span>
                    </button>
                    <button type="button" className="clp-btn clp-btn-ghost" onClick={() => navigate("/pdc")} disabled={saving}>
                        Cancel
                    </button>
                </div>
            </header>

            <div className="clp-workspace">
                <div className="clp-container">
                    <div className="clp-main-content-layout">
                        <div className="clp-form-column">
                            {error && (
                                <div style={{ padding: 12, borderRadius: 8, background: "#fef2f2", color: "#dc2626", marginBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                                    <AlertCircle size={16} />
                                    <span>{error}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="clp-form-cards-wrapper" style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
                                {/* 01 Basic Information */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Basic Information</h3>
                                                <p className="clp-section-desc">Cheque category, company, posting and maturity dates</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="clp-grid-2">
                                            <div className="clp-form-group">
                                                <label className="clp-label">PDC Type <span className="clp-required-star">*</span></label>
                                                <select className="clp-select" value={formData.pdc_type} onChange={(e) => handleTypeChange(e.target.value)}>
                                                    <option value="Received">PDC Received (Customer)</option>
                                                    <option value="Issued">PDC Issued (Supplier)</option>
                                                </select>
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Company</label>
                                                <SearchableSelect
                                                    value={formData.company}
                                                    onChange={(val) => setFormData((p) => ({ ...p, company: val }))}
                                                    options={companies.map((c) => ({ value: c.company_name || c.name, label: c.company_name || c.name }))}
                                                    placeholder="Select Company..."
                                                />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Posting Date <span className="clp-required-star">*</span></label>
                                                <input type="date" className="clp-input" value={formData.posting_date} onChange={(e) => setFormData((p) => ({ ...p, posting_date: e.target.value }))} required />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Cheque Date <span className="clp-required-star">*</span></label>
                                                <input type="date" className="clp-input" value={formData.cheque_date} onChange={(e) => setFormData((p) => ({ ...p, cheque_date: e.target.value }))} required />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Currency</label>
                                                <input type="text" className="clp-input" value={formData.currency} onChange={(e) => setFormData((p) => ({ ...p, currency: e.target.value }))} placeholder="AED" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 02 Party & Reference */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Party &amp; Reference</h3>
                                                <p className="clp-section-desc">Customer or Supplier and linked invoice reference</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="clp-grid-2">
                                            <div className="clp-form-group">
                                                <label className="clp-label">Party Type</label>
                                                <input type="text" className="clp-input" value={formData.party_type} readOnly />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Party <span className="clp-required-star">*</span></label>
                                                <SearchableSelect
                                                    value={formData.party}
                                                    onChange={(val) => setFormData((p) => ({ ...p, party: val, party_name: val }))}
                                                    options={partyOptions}
                                                    placeholder={`Select ${formData.party_type}...`}
                                                />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Reference Document</label>
                                                <select className="clp-select" value={formData.reference_doctype} onChange={(e) => setFormData((p) => ({ ...p, reference_doctype: e.target.value }))}>
                                                    <option value="Sales Invoice">Sales Invoice</option>
                                                    <option value="Purchase Invoice">Purchase Invoice</option>
                                                </select>
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Reference Number</label>
                                                <input type="text" className="clp-input" value={formData.reference_name} onChange={(e) => setFormData((p) => ({ ...p, reference_name: e.target.value }))} placeholder="e.g. SAL-2026-00001" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 03 Cheque Details */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">03</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Cheque Details</h3>
                                                <p className="clp-section-desc">Cheque number, bank, amount, and remarks</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="clp-grid-2">
                                            <div className="clp-form-group">
                                                <label className="clp-label">Cheque Number <span className="clp-required-star">*</span></label>
                                                <input type="text" className="clp-input" value={formData.cheque_number} onChange={(e) => setFormData((p) => ({ ...p, cheque_number: e.target.value }))} placeholder="e.g. CHQ-90812" required />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Cheque Amount <span className="clp-required-star">*</span></label>
                                                <input type="number" step="0.01" className="clp-input" value={formData.cheque_amount} onChange={(e) => setFormData((p) => ({ ...p, cheque_amount: e.target.value }))} placeholder="0.00" required />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Bank Name</label>
                                                <input type="text" className="clp-input" value={formData.bank_name} onChange={(e) => setFormData((p) => ({ ...p, bank_name: e.target.value }))} placeholder="e.g. Emirates NBD" />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Bank Account</label>
                                                <input type="text" className="clp-input" value={formData.bank_account} onChange={(e) => setFormData((p) => ({ ...p, bank_account: e.target.value }))} placeholder="Bank account number / name" />
                                            </div>
                                        </div>
                                        <div className="clp-form-group" style={{ marginTop: 14 }}>
                                            <label className="clp-label">Remarks</label>
                                            <textarea className="clp-textarea" rows={3} value={formData.remarks} onChange={(e) => setFormData((p) => ({ ...p, remarks: e.target.value }))} placeholder="Additional notes..." />
                                        </div>
                                    </div>
                                </div>

                                {/* 04 Accounting Information */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">04</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Accounting Information</h3>
                                                <p className="clp-section-desc">Ledger accounts used for recognition and clearance Journal Entries</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="clp-grid-2">
                                            <div className="clp-form-group">
                                                <label className="clp-label">PDC Account</label>
                                                <SearchableSelect
                                                    value={formData.pdc_account}
                                                    onChange={(val) => setFormData((p) => ({ ...p, pdc_account: val }))}
                                                    options={ledgerAccounts}
                                                    placeholder="PDC Receivable / PDC Payable"
                                                />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Bank Ledger Account</label>
                                                <SearchableSelect
                                                    value={formData.bank_ledger_account}
                                                    onChange={(val) => setFormData((p) => ({ ...p, bank_ledger_account: val }))}
                                                    options={ledgerAccounts}
                                                    placeholder="Select Bank GL Account..."
                                                />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Party Ledger Account</label>
                                                <SearchableSelect
                                                    value={formData.party_account}
                                                    onChange={(val) => setFormData((p) => ({ ...p, party_account: val }))}
                                                    options={ledgerAccounts}
                                                    placeholder="Accounts Receivable / Payable"
                                                />
                                            </div>
                                            <div className="clp-form-group">
                                                <label className="clp-label">Payment Reference</label>
                                                <input type="text" className="clp-input" value={formData.payment_reference} onChange={(e) => setFormData((p) => ({ ...p, payment_reference: e.target.value }))} placeholder="Optional Payment Entry #" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}