import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";

export default function PaymentReconciliation() {
    const navigate = useNavigate();
    const location = useLocation();
    const [filters, setFilters] = useState({
        company: "",
        party_type: "Customer",
        party: "",
        account: "",
        default_advance_account: "",
        from_invoice_date: "",
        to_invoice_date: "",
        from_payment_date: "",
        to_payment_date: "",
        min_invoice_amount: "",
        max_invoice_amount: "",
        min_payment_amount: "",
        max_payment_amount: "",
        invoice_limit: "50",
        payment_limit: "50",
        bank_cash_account: "",
        cost_center: "",
        project: "",
    });
    const [showMoreFilters, setShowMoreFilters] = useState(true);
    const [showDimensions, setShowDimensions] = useState(true);
    const [invoices, setInvoices] = useState([]);
    const [payments, setPayments] = useState([]);
    const [selectedInvoiceIds, setSelectedInvoiceIds] = useState([]);
    const [selectedPaymentIds, setSelectedPaymentIds] = useState([]);
    const [invSearch, setInvSearch] = useState("");
    const [paySearch, setPaySearch] = useState("");
    const [allocations, setAllocations] = useState([]);
    const [history, setHistory] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);

    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    const navigateToCreate = (path, fieldName, currentOptions) => {
        try {
            sessionStorage.setItem("pr_saved_filters", JSON.stringify(filters));
            sessionStorage.setItem("pr_pending_field", fieldName);
            sessionStorage.setItem("pr_prev_options", JSON.stringify(currentOptions || []));
        } catch (e) {}
        navigate(path, { state: { returnUrl: location.pathname, returnField: fieldName } });
    };

    const applyPendingSelection = useCallback((fieldName, newList) => {
        try {
            const pendingField = sessionStorage.getItem("pr_pending_field");
            if (pendingField !== fieldName || !Array.isArray(newList) || newList.length === 0) return;
            const prevList = JSON.parse(sessionStorage.getItem("pr_prev_options") || "[]");
            const added = newList.find((item) => !prevList.includes(item));
            const selected = added || newList[newList.length - 1];
            if (selected) {
                setFilters((p) => ({ ...p, [fieldName]: selected }));
            }
            sessionStorage.removeItem("pr_pending_field");
            sessionStorage.removeItem("pr_prev_options");
            sessionStorage.removeItem("pr_saved_filters");
        } catch (e) {}
    }, []);

    const fetchHistory = useCallback(async () => {
        try {
            const qp = new URLSearchParams();
            if (filters.party_type) qp.append("party_type", filters.party_type);
            if (filters.party) qp.append("party", filters.party);
            const res = await fetch(`${API_BASE_URL}/payment-reconciliation/history?${qp.toString()}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (res.ok) {
                const data = await res.json();
                setHistory(data.items || []);
            }
        } catch (err) {
            console.error(err);
        }
    }, [filters.party_type, filters.party, token]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    useEffect(() => {
        try {
            const saved = sessionStorage.getItem("pr_saved_filters");
            if (saved) {
                setFilters((p) => ({ ...p, ...JSON.parse(saved) }));
            }
        } catch (e) {}
        const headers = { Authorization: token ? `Bearer ${token}` : "" };
        fetch(`${API_BASE_URL}/companies`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => {
                const list = (Array.isArray(d) ? d : d.items || []).map((c) => c.company_name || c.name).filter(Boolean);
                setCompanies(list);
                applyPendingSelection("company", list);
            })
            .catch(() => {});
        fetch(`${API_BASE_URL}/customers?limit=200`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => {
                const list = (Array.isArray(d) ? d : d.items || []).map((c) => c.customer_name || c.name).filter(Boolean);
                setCustomers(list);
                applyPendingSelection("party", list);
            })
            .catch(() => {});
        fetch(`${API_BASE_URL}/suppliers?limit=200`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => {
                const list = (Array.isArray(d) ? d : d.items || []).map((s) => s.supplier_name || s.name).filter(Boolean);
                setSuppliers(list);
                applyPendingSelection("party", list);
            })
            .catch(() => {});
        fetch(`${API_BASE_URL}/accounts?limit=200`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => {
                const list = (Array.isArray(d) ? d : d.items || []).map((a) => a.account_name || a.name).filter(Boolean);
                setAccounts(list);
                applyPendingSelection("account", list);
                applyPendingSelection("default_advance_account", list);
                applyPendingSelection("bank_cash_account", list);
            })
            .catch(() => {});
        fetch(`${API_BASE_URL}/cost-centers?limit=200`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => {
                const list = (Array.isArray(d) ? d : d.items || []).map((c) => c.cost_center_name || c.name).filter(Boolean);
                setCostCenters(list);
                applyPendingSelection("cost_center", list);
            })
            .catch(() => {});
        fetch(`${API_BASE_URL}/projects?limit=200`, { headers })
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => {
                const list = (Array.isArray(d) ? d : d.items || []).map((p) => p.project_name || p.name).filter(Boolean);
                setProjects(list);
                applyPendingSelection("project", list);
            })
            .catch(() => {});
    }, [token]);

    const handleGetUnreconciled = async () => {
        if (!filters.party) {
            setMessage({ type: "error", text: "Please enter a Party (Customer or Supplier) first." });
            return;
        }
        setLoading(true);
        setMessage(null);
        try {
            const qp = new URLSearchParams();
            Object.entries(filters).forEach(([k, v]) => {
                if (v) qp.append(k, v);
            });
            const res = await fetch(`${API_BASE_URL}/payment-reconciliation/unreconciled?${qp.toString()}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (!res.ok) throw new Error("Failed to fetch unreconciled entries");
            const data = await res.json();
            setInvoices(data.invoices || []);
            setPayments(data.payments || []);
            setAllocations([]);
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handleAllocateFIFO = async () => {
        const targetInvoices = selectedInvoiceIds.length > 0 ? invoices.filter((i) => selectedInvoiceIds.includes(i.id)) : invoices;
        const targetPayments = selectedPaymentIds.length > 0 ? payments.filter((p) => selectedPaymentIds.includes(p.id)) : payments;
        if (!targetInvoices.length || !targetPayments.length) return;
        try {
            const res = await fetch(`${API_BASE_URL}/payment-reconciliation/allocate`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
                body: JSON.stringify({ invoices: targetInvoices, payments: targetPayments }),
            });
            if (res.ok) {
                const data = await res.json();
                setAllocations(data.allocations || []);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleReconcile = async () => {
        if (!allocations.length) return;
        setSubmitting(true);
        setMessage(null);
        try {
            const res = await fetch(`${API_BASE_URL}/payment-reconciliation/reconcile`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
                body: JSON.stringify({
                    party_type: filters.party_type,
                    party: filters.party,
                    allocations: allocations.map((a) => ({
                        payment_entry_id: a.payment_entry_id,
                        reference_doctype: a.reference_doctype,
                        reference_name: a.reference_name,
                        allocated_amount: Number(a.allocated_amount || 0),
                    })),
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || "Reconciliation failed");
            setMessage({ type: "success", text: `Reconciled ${data.reconciled_count} allocation(s) successfully.` });
            await handleGetUnreconciled();
            await fetchHistory();
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        } finally {
            setSubmitting(false);
        }
    };

    const handleUnreconcile = async (logId) => {
        try {
            const res = await fetch(`${API_BASE_URL}/payment-reconciliation/${logId}/unreconcile`, {
                method: "POST",
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || "Unreconcile failed");
            setMessage({ type: "success", text: "Unreconciled successfully." });
            await handleGetUnreconciled();
            await fetchHistory();
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        }
    };

    const fmtAmt = (v) =>
        `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <div style={{ padding: "24px", background: "#f8fafc", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#0f172a" }}>Payment Reconciliation</h2>
                    <span style={{ fontSize: "13px", color: "#64748b" }}>Match unallocated payments against outstanding invoices</span>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button
                        type="button"
                        onClick={handleGetUnreconciled}
                        disabled={loading}
                        style={{ padding: "8px 16px", borderRadius: "8px", border: "none", background: "#2563eb", color: "#fff", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}
                    >
                        {loading ? "Loading..." : "Get Unreconciled Entries"}
                    </button>
                </div>
            </div>

            {message && (
                <div
                    style={{
                        padding: "10px 14px",
                        borderRadius: "8px",
                        marginBottom: "14px",
                        fontSize: "13px",
                        background: message.type === "error" ? "#fee2e2" : "#dcfce7",
                        color: message.type === "error" ? "#dc2626" : "#15803d",
                    }}
                >
                    {message.text}
                </div>
            )}

            {/* Main Party & Account Card */}
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "16px", marginBottom: "12px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#475569", marginBottom: "4px" }}>Company *</label>
                    <SearchableSelect
                        options={companies.map((c) => ({ value: c, label: c }))}
                        value={filters.company}
                        onChange={(v) => setFilters((p) => ({ ...p, company: v || "" }))}
                        placeholder="Select Company..."
                        onCreateNew={() => navigateToCreate("/companies/new", "company", companies)}
                        createNewText="+ Create a new Company"
                    />
                </div>
                <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#475569", marginBottom: "4px" }}>Party *</label>
                    <SearchableSelect
                        options={(filters.party_type === "Supplier" ? suppliers : customers).map((name) => ({ value: name, label: name }))}
                        value={filters.party}
                        onChange={(v) => setFilters((p) => ({ ...p, party: v || "" }))}
                        placeholder={`Select ${filters.party_type}...`}
                        onCreateNew={() => navigateToCreate(filters.party_type === "Supplier" ? "/suppliers/new" : "/create-customer", "party", filters.party_type === "Supplier" ? suppliers : customers)}
                        createNewText={`+ Create a new ${filters.party_type}`}
                    />
                </div>
                <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#475569", marginBottom: "4px" }}>Party Type *</label>
                    <SearchableSelect
                        options={[
                            { value: "Customer", label: "Customer" },
                            { value: "Supplier", label: "Supplier" },
                        ]}
                        value={filters.party_type}
                        onChange={(v) => setFilters((p) => ({ ...p, party_type: v || "Customer" }))}
                        placeholder="Party Type"
                    />
                </div>
                <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#475569", marginBottom: "4px" }}>Receivable / Payable Account</label>
                    <SearchableSelect
                        options={accounts.map((a) => ({ value: a, label: a }))}
                        value={filters.account}
                        onChange={(v) => setFilters((p) => ({ ...p, account: v || "" }))}
                        placeholder="Select Account..."
                        onCreateNew={() => navigateToCreate("/accounts/new", "account", accounts)}
                        createNewText="+ Create a new Account"
                    />
                </div>
                <div style={{ gridColumn: "2" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#475569", marginBottom: "4px" }}>Default Advance Account</label>
                    <SearchableSelect
                        options={accounts.map((a) => ({ value: a, label: a }))}
                        value={filters.default_advance_account}
                        onChange={(v) => setFilters((p) => ({ ...p, default_advance_account: v || "" }))}
                        placeholder="Select Default Advance Account..."
                        onCreateNew={() => navigateToCreate("/accounts/new", "default_advance_account", accounts)}
                        createNewText="+ Create a new Account"
                    />
                </div>
            </div>

            {/* Filters (Collapsible) */}
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px 16px", marginBottom: "12px" }}>
                <div onClick={() => setShowMoreFilters((p) => !p)} style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>
                    <span>Filters</span>
                    <span style={{ fontSize: "12px", color: "#64748b" }}>{showMoreFilters ? "⌄" : "›"}</span>
                </div>
                {showMoreFilters && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginTop: "12px" }}>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>From Invoice Date</label>
                            <input type="date" value={filters.from_invoice_date} onClick={(e) => e.currentTarget.showPicker?.()} onChange={(e) => setFilters((p) => ({ ...p, from_invoice_date: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>To Invoice Date</label>
                            <input type="date" value={filters.to_invoice_date} onClick={(e) => e.currentTarget.showPicker?.()} onChange={(e) => setFilters((p) => ({ ...p, to_invoice_date: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Invoice Limit</label>
                            <input type="number" value={filters.invoice_limit} onChange={(e) => setFilters((p) => ({ ...p, invoice_limit: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>From Payment Date</label>
                            <input type="date" value={filters.from_payment_date} onClick={(e) => e.currentTarget.showPicker?.()} onChange={(e) => setFilters((p) => ({ ...p, from_payment_date: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>To Payment Date</label>
                            <input type="date" value={filters.to_payment_date} onClick={(e) => e.currentTarget.showPicker?.()} onChange={(e) => setFilters((p) => ({ ...p, to_payment_date: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Payment Limit</label>
                            <input type="number" value={filters.payment_limit} onChange={(e) => setFilters((p) => ({ ...p, payment_limit: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Minimum Invoice Amount</label>
                            <input type="number" placeholder="0.00" value={filters.min_invoice_amount} onChange={(e) => setFilters((p) => ({ ...p, min_invoice_amount: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Maximum Invoice Amount</label>
                            <input type="number" placeholder="0.00" value={filters.max_invoice_amount} onChange={(e) => setFilters((p) => ({ ...p, max_invoice_amount: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Bank / Cash Account</label>
                            <SearchableSelect
                                options={accounts.map((a) => ({ value: a, label: a }))}
                                value={filters.bank_cash_account}
                                onChange={(v) => setFilters((p) => ({ ...p, bank_cash_account: v || "" }))}
                                placeholder="Select Bank / Cash Account..."
                                onCreateNew={() => navigateToCreate("/accounts/new", "bank_cash_account", accounts)}
                                createNewText="+ Create a new Account"
                            />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Minimum Payment Amount</label>
                            <input type="number" placeholder="0.00" value={filters.min_payment_amount} onChange={(e) => setFilters((p) => ({ ...p, min_payment_amount: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Maximum Payment Amount</label>
                            <input type="number" placeholder="0.00" value={filters.max_payment_amount} onChange={(e) => setFilters((p) => ({ ...p, max_payment_amount: e.target.value }))} style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }} />
                        </div>
                    </div>
                )}
            </div>

            {/* Accounting Dimensions Filter (Collapsible) */}
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px 16px", marginBottom: "16px" }}>
                <div onClick={() => setShowDimensions((p) => !p)} style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>
                    <span>Accounting Dimensions Filter</span>
                    <span style={{ fontSize: "12px", color: "#64748b" }}>{showDimensions ? "⌄" : "›"}</span>
                </div>
                {showDimensions && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "12px" }}>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Cost Center</label>
                            <SearchableSelect
                                options={costCenters.map((c) => ({ value: c, label: c }))}
                                value={filters.cost_center}
                                onChange={(v) => setFilters((p) => ({ ...p, cost_center: v || "" }))}
                                placeholder="Select Cost Center..."
                                onCreateNew={() => navigateToCreate("/cost-centers/new", "cost_center", costCenters)}
                                createNewText="+ Create a new Cost Center"
                            />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Project</label>
                            <SearchableSelect
                                options={projects.map((pr) => ({ value: pr, label: pr }))}
                                value={filters.project}
                                onChange={(v) => setFilters((p) => ({ ...p, project: v || "" }))}
                                placeholder="Select Project..."
                                onCreateNew={() => navigateToCreate("/projects/new", "project", projects)}
                                createNewText="+ Create a new Project"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Unreconciled Tables */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px", overflowX: "auto" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", gap: "8px" }}>
                        <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>Outstanding Invoices ({invoices.length})</h4>
                        <input
                            placeholder="Filter on Invoice..."
                            value={invSearch}
                            onChange={(e) => setInvSearch(e.target.value)}
                            style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12px", width: "160px" }}
                        />
                    </div>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                        <thead>
                            <tr style={{ background: "#f8fafc", textAlign: "left", color: "#64748b" }}>
                                <th style={{ padding: "8px", width: "28px" }}></th>
                                <th style={{ padding: "8px" }}>Invoice</th>
                                <th style={{ padding: "8px" }}>Date</th>
                                <th style={{ padding: "8px", textAlign: "right" }}>Amount</th>
                                <th style={{ padding: "8px", textAlign: "right" }}>Outstanding</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices
                                .filter((inv) => !invSearch || inv.invoice_number.toLowerCase().includes(invSearch.toLowerCase()))
                                .map((inv) => (
                                    <tr key={inv.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                                        <td style={{ padding: "8px" }}>
                                            <input
                                                type="checkbox"
                                                checked={selectedInvoiceIds.includes(inv.id)}
                                                onChange={(e) =>
                                                    setSelectedInvoiceIds((prev) =>
                                                        e.target.checked ? [...prev, inv.id] : prev.filter((x) => x !== inv.id)
                                                    )
                                                }
                                            />
                                        </td>
                                        <td style={{ padding: "8px", fontWeight: 600 }}>{inv.invoice_number}</td>
                                        <td style={{ padding: "8px" }}>{inv.posting_date}</td>
                                        <td style={{ padding: "8px", textAlign: "right" }}>{fmtAmt(inv.invoice_amount)}</td>
                                        <td style={{ padding: "8px", textAlign: "right", fontWeight: 600 }}>{fmtAmt(inv.outstanding_amount)}</td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>

                <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px", overflowX: "auto" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", gap: "8px" }}>
                        <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>Unallocated Payments ({payments.length})</h4>
                        <input
                            placeholder="Filter on Payment..."
                            value={paySearch}
                            onChange={(e) => setPaySearch(e.target.value)}
                            style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12px", width: "160px" }}
                        />
                    </div>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                        <thead>
                            <tr style={{ background: "#f8fafc", textAlign: "left", color: "#64748b" }}>
                                <th style={{ padding: "8px", width: "28px" }}></th>
                                <th style={{ padding: "8px" }}>Payment</th>
                                <th style={{ padding: "8px" }}>Date</th>
                                <th style={{ padding: "8px", textAlign: "right" }}>Paid</th>
                                <th style={{ padding: "8px", textAlign: "right" }}>Unallocated</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments
                                .filter((p) => !paySearch || p.payment_number.toLowerCase().includes(paySearch.toLowerCase()))
                                .map((p) => (
                                    <tr key={p.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                                        <td style={{ padding: "8px" }}>
                                            <input
                                                type="checkbox"
                                                checked={selectedPaymentIds.includes(p.id)}
                                                onChange={(e) =>
                                                    setSelectedPaymentIds((prev) =>
                                                        e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id)
                                                    )
                                                }
                                            />
                                        </td>
                                        <td style={{ padding: "8px", fontWeight: 600 }}>{p.payment_number}</td>
                                        <td style={{ padding: "8px" }}>{p.posting_date}</td>
                                        <td style={{ padding: "8px", textAlign: "right" }}>{fmtAmt(p.payment_amount)}</td>
                                        <td style={{ padding: "8px", textAlign: "right", fontWeight: 600 }}>{fmtAmt(p.unallocated_amount)}</td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Allocations */}
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px", marginBottom: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>Allocations ({allocations.length})</h4>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <button type="button" onClick={handleAllocateFIFO} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>
                            Allocate FIFO
                        </button>
                        <button type="button" onClick={() => setAllocations([])} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>
                            Clear
                        </button>
                        <button type="button" onClick={handleReconcile} disabled={submitting || !allocations.length} style={{ padding: "6px 14px", borderRadius: "6px", border: "none", background: "#059669", color: "#fff", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>
                            {submitting ? "Reconciling..." : "Reconcile"}
                        </button>
                    </div>
                </div>
                {allocations.length > 0 && (
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                        <thead>
                            <tr style={{ background: "#f8fafc", textAlign: "left", color: "#64748b" }}>
                                <th style={{ padding: "8px" }}>Payment</th>
                                <th style={{ padding: "8px" }}>Invoice</th>
                                <th style={{ padding: "8px", textAlign: "right" }}>Allocated Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allocations.map((a, idx) => (
                                <tr key={idx} style={{ borderTop: "1px solid #f1f5f9" }}>
                                    <td style={{ padding: "8px" }}>{a.payment_number}</td>
                                    <td style={{ padding: "8px" }}>{a.reference_name}</td>
                                    <td style={{ padding: "8px", textAlign: "right" }}>
                                        <input
                                            type="number"
                                            value={a.allocated_amount}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setAllocations((prev) => prev.map((row, i) => (i === idx ? { ...row, allocated_amount: val } : row)));
                                            }}
                                            style={{ width: "120px", padding: "4px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", textAlign: "right" }}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* History */}
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px" }}>
                <h4 style={{ margin: "0 0 10px 0", fontSize: "14px", fontWeight: 700 }}>Reconciliation History ({history.length})</h4>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                    <thead>
                        <tr style={{ background: "#f8fafc", textAlign: "left", color: "#64748b" }}>
                            <th style={{ padding: "8px" }}>Party</th>
                            <th style={{ padding: "8px" }}>Invoice</th>
                            <th style={{ padding: "8px", textAlign: "right" }}>Amount</th>
                            <th style={{ padding: "8px" }}>Action</th>
                            <th style={{ padding: "8px" }}>Date</th>
                            <th style={{ padding: "8px" }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.map((h) => (
                            <tr key={h.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                                <td style={{ padding: "8px" }}>{h.party}</td>
                                <td style={{ padding: "8px" }}>{h.reference_name}</td>
                                <td style={{ padding: "8px", textAlign: "right" }}>{fmtAmt(h.allocated_amount)}</td>
                                <td style={{ padding: "8px" }}>{h.action}</td>
                                <td style={{ padding: "8px" }}>{h.created_at ? h.created_at.slice(0, 10) : "—"}</td>
                                <td style={{ padding: "8px", textAlign: "right" }}>
                                    {h.action === "Reconcile" && (
                                        <button type="button" onClick={() => handleUnreconcile(h.id)} style={{ padding: "4px 10px", borderRadius: "6px", border: "1px solid #fecaca", background: "#fee2e2", color: "#dc2626", cursor: "pointer", fontSize: "11px", fontWeight: 600 }}>
                                            Unreconcile
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
