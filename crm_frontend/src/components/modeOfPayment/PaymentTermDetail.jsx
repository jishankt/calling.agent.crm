import "../../styles/clp-theme.css";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    AlertCircle,
    Tag
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";
import RecordSidebar from "../common/RecordSidebar";

export default function PaymentTermDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [term, setTerm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editForm, setEditForm] = useState({
        term_name: "",
        due_date_based_on: "Day(s) after invoice date",
        credit_days: 0,
        discount_type: "Percentage",
        discount_value: 0,
        description: "",
        is_active: true
    });
    const [isDirty, setIsDirty] = useState(false);
    const [canWrite, setCanWrite] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState("");
    const [openSummarySections, setOpenSummarySections] = useState({
        overview: true,
        rules: false,
        discount: false
    });

    const toggleSummarySection = (key) => {
        setOpenSummarySections(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchTerm = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/payment-terms/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTerm(data);
                setEditForm({
                    term_name: data.term_name || "",
                    due_date_based_on: data.due_date_based_on || "Day(s) after invoice date",
                    credit_days: data.credit_days || 0,
                    discount_type: data.discount_type || "Percentage",
                    discount_value: data.discount_value || data.discount || 0,
                    description: data.description || "",
                    is_active: data.is_active !== undefined ? data.is_active : true
                });
                setIsDirty(false);
            }
        } catch (error) {
            console.error("Error fetching term:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const checkPermissions = async () => {
            const tok = localStorage.getItem('access_token');
            if (!tok) return;
            try {
                const decoded = JSON.parse(atob(tok.split('.')[1]));
                const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
                    headers: { Authorization: `Bearer ${tok}` }
                });
                const data = await res.json();
                const perm = data.permissions?.find(p => p.doctype === "PaymentTerm");
                setCanWrite(perm?.can_write || false);
                setPermissionsLoaded(true);
            } catch (err) {
                console.error("Permission check failed:", err);
                setPermissionsLoaded(true);
            }
        };
        checkPermissions();
    }, []);

    useEffect(() => {
        fetchTerm();
    }, [id]);

    const handleFieldChange = (field, value) => {
        setEditForm(prev => ({ ...prev, [field]: value }));
        setIsDirty(true);
    };

    const handleSave = async () => {
        setSaving(true);
        setError("");
        setSuccess("");

        if (!editForm.term_name.trim()) {
            setError("Payment term name is required");
            setSaving(false);
            return;
        }

        if (editForm.discount_type === "Percentage" && editForm.discount_value > 100) {
            setError("Discount percentage cannot exceed 100%");
            setSaving(false);
            return;
        }

        const payload = {
            term_name: editForm.term_name,
            due_date_based_on: editForm.due_date_based_on,
            credit_days: parseInt(editForm.credit_days) || 0,
            discount_type: editForm.discount_type,
            discount_value: parseFloat(editForm.discount_value) || 0,
            description: editForm.description,
            is_active: editForm.is_active
        };

        try {
            const response = await fetch(`${API_BASE_URL}/payment-terms/${id}`, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const updated = await response.json();
                setTerm(updated);
                setIsDirty(false);
                setSuccess("Payment term updated successfully");
                setTimeout(() => setSuccess(""), 2000);
            } else {
                const errorData = await response.json();
                setError(errorData.detail || "Failed to update");
            }
        } catch (err) {
            console.error(err);
            setError("Error connecting to server");
        } finally {
            setSaving(false);
        }
    };

    const dueDateOptions = [
        { value: "Day(s) after invoice date", label: "Day(s) after invoice date" },
        { value: "Day(s) after the end of the invoice month", label: "Day(s) after the end of the invoice month" },
        { value: "Month(s) after the end of the invoice month", label: "Month(s) after the end of the invoice month" }
    ];

    if (loading) {
        return (
            <div className="pl-form-shell" style={{ alignItems: "center", justifyContent: "center", minHeight: "calc(100vh - 72px)" }}>
                <div style={{ color: "#64748b", fontSize: 13, fontWeight: 600 }}>Loading Payment Term Details...</div>
            </div>
        );
    }

    if (!term) return null;

    return (
        <div className="pl-form-shell">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .pl-form-shell {
          --pl-bg: #f8fafc;
          --pl-header-bg: #ffffff;
          --pl-header-border: #e2e8f0;
          --pl-card-bg: #ffffff;
          --pl-card-border: #e2e8f0;
          --pl-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          --pl-card-title-color: #0f172a;
          --pl-text: #0f172a;
          --pl-text-muted: #64748b;
          --pl-field-label: #475569;
          --pl-input-bg: #ffffff;
          --pl-input-border: #cbd5e1;
          --pl-input-text: #0f172a;
          background: var(--pl-bg);
          min-height: calc(100vh - 72px);
          display: flex;
          flex-direction: column;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: var(--pl-text);
          font-size: 13.5px;
          width: 100%;
        }

        html[data-theme="dark"] .pl-form-shell,
        [data-theme="dark"] .pl-form-shell {
          --pl-bg: #0b0f19;
          --pl-header-bg: #111726;
          --pl-header-border: #1e293b;
          --pl-card-bg: #111726;
          --pl-card-border: #1e293b;
          --pl-card-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          --pl-card-title-color: #ffffff;
          --pl-text: #f1f5f9;
          --pl-text-muted: #94a3b8;
          --pl-field-label: #94a3b8;
          --pl-input-bg: #0b0e17;
          --pl-input-border: #263445;
          --pl-input-text: #ffffff;
        }

        .pl-form-shell .clp-header {
          height: 48px !important;
          min-height: 48px !important;
          position: sticky;
          top: 0;
          z-index: 100;
          background: var(--pl-header-bg);
          border-bottom: 1px solid var(--pl-header-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          gap: 12px;
        }
        .pl-header-left { display: flex; align-items: center; gap: 14px; min-width: 0; flex: 1 1 auto; }
        .pl-title { font-size: 14.5px; font-weight: 700; color: var(--pl-card-title-color); margin: 0; padding-right: 4px; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pl-form-shell .clp-status-pill { flex-shrink: 0; }
        .pl-form-shell .clp-status-dot { background: #10b981; }
        .pl-form-shell .clp-status-dot.not-saved { background: #f59e0b; }
        .pl-header-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

        .pl-body { flex: 1; padding: 16px 20px 32px; width: 100%; }
        .pl-layout { display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 18px; align-items: start; }
        .clp-section-stack { display: flex; flex-direction: column; gap: 14px; }
        .pl-form-shell .clp-section-card { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 10px; box-shadow: var(--pl-card-shadow); overflow: hidden; }
        .pl-form-shell .clp-section-header { padding: 12px 18px; border-bottom: 1px solid var(--pl-card-border); display: flex; align-items: center; }
        .pl-form-shell .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
        .pl-form-shell .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 6px; background: rgba(37, 99, 235, 0.1); color: #2563eb; font-size: 11px; font-weight: 700; font-family: 'JetBrains Mono', monospace; }
        .pl-section-title { font-size: 13.5px; font-weight: 700; color: var(--pl-card-title-color); margin: 0; }
        .pl-form-shell .clp-section-body { padding: 18px; }
        .data-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 24px; }
        .data-item { display: flex; flex-direction: column; gap: 5px; }
        .item-label { font-size: 12px; font-weight: 600; color: var(--pl-field-label); }
        .pl-input, .pl-textarea { width: 100%; padding: 7px 10px; border: 1px solid var(--pl-input-border); border-radius: 6px; font-size: 13px; color: var(--pl-input-text); background: var(--pl-input-bg); outline: none; font-family: inherit; }
        .pl-input { height: 34px; }
        .pl-input:focus, .pl-textarea:focus { border-color: #2563eb; }

        .pl-summary-column { position: sticky; top: 64px; }
        .ls-panel { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 10px; box-shadow: var(--pl-card-shadow); overflow: hidden; }
        .ls-panel-head { padding: 12px 14px; border-bottom: 1px solid var(--pl-card-border); display: flex; align-items: center; justify-content: space-between; }
        .ls-panel-title-wrap { display: flex; align-items: center; gap: 8px; }
        .ls-panel-icon { width: 24px; height: 24px; border-radius: 6px; background: rgba(37, 99, 235, 0.1); color: #2563eb; display: flex; align-items: center; justify-content: center; }
        .ls-panel-heading { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--pl-card-title-color); }
        .ls-panel-id { font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 600; color: var(--pl-text-muted); }
        .ls-section { border-bottom: 1px solid var(--pl-card-border); }
        .ls-row { padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; user-select: none; }
        .ls-row:hover { background: rgba(37, 99, 235, 0.04); }
        .ls-row-left { display: flex; align-items: center; gap: 8px; }
        .ls-row-icon { color: #2563eb; display: flex; align-items: center; }
        .ls-row-label { font-size: 12px; font-weight: 600; color: var(--pl-text); }
        .ls-row-right { display: flex; align-items: center; gap: 6px; }
        .ls-row-preview { font-size: 11.5px; color: var(--pl-text-muted); max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ls-chevron { width: 12px; height: 12px; color: var(--pl-text-muted); transition: transform 0.2s; }
        .ls-chevron.open { transform: rotate(90deg); }
        .ls-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.2s ease; }
        .ls-body.open { grid-template-rows: 1fr; }
        .ls-body-inner { overflow: hidden; padding: 0 14px; display: flex; flex-direction: column; gap: 6px; }
        .ls-body.open .ls-body-inner { padding: 2px 14px 12px; }
        .ls-kv { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; }
        .ls-k { color: var(--pl-text-muted); }
        .ls-v { color: var(--pl-text); font-weight: 600; text-align: right; }
        .ls-record-section { border-top: 1px solid var(--pl-card-border); padding: 12px 14px 14px; }
        .ls-record-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
        .ls-record-heading { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--pl-card-title-color); }

        @media (max-width: 1024px) { .pl-layout { grid-template-columns: 1fr; } .pl-summary-column { position: static; } }
        @media (max-width: 768px) { .data-grid { grid-template-columns: 1fr; } .pl-body { padding: 14px; } }
      `}</style>

            {/* Header */}
            <div className="clp-header">
                <div className="pl-header-left">
                    <button
                        type="button"
                        className="uiverse-back-btn"
                        onClick={() => navigate('/payment-terms')}
                        title="Back to Payment Terms"
                    >
                        <div className="green-box">
                            <svg className="back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                        </div>
                        <span className="btn-label">Go Back</span>
                    </button>

                    <h1 className="pl-title">{editForm.term_name || term.term_name}</h1>
                    <div className="clp-status-pill">
                        <div className={`clp-status-dot ${isDirty ? "not-saved" : ""}`} />
                        {isDirty ? "Not Saved" : "Saved"}
                    </div>
                </div>

                <div className="pl-header-actions">
                    {permissionsLoaded && canWrite && (
                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        {saving ? "Saving..." : "Save"}
                                    </span>
                                </div>
                            </div>
                        </button>
                    )}
                </div>
            </div>

            {/* Main Body */}
            <div className="pl-body">
                {error && (
                    <div style={{ marginBottom: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#dc2626", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                        <AlertCircle size={16} /> {error}
                    </div>
                )}
                {success && (
                    <div style={{ marginBottom: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", color: "#059669", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                        <CheckCircle2 size={16} /> {success}
                    </div>
                )}

                <div className="pl-layout">
                    <div className="clp-section-stack">
                        {/* 01: Basic Information */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">01</div>
                                    <h3 className="pl-section-title">Basic Information</h3>
                                </div>
                            </div>
                            <div className="clp-section-body">
                                <div className="data-grid">
                                    <div className="data-item">
                                        <label className="item-label">Payment Term Name <span style={{ color: "#ef4444" }}>*</span></label>
                                        <input
                                            type="text"
                                            className="pl-input"
                                            value={editForm.term_name}
                                            onChange={(e) => handleFieldChange("term_name", e.target.value)}
                                        />
                                    </div>

                                    <div className="data-item">
                                        <label className="item-label">Status</label>
                                        <ToggleSwitch
                                            id="pt-detail-active"
                                            checked={Boolean(editForm.is_active)}
                                            onChange={(e) => handleFieldChange("is_active", e.target.checked)}
                                            label={editForm.is_active ? "Active" : "Inactive"}
                                        />
                                    </div>

                                    <div className="data-item" style={{ gridColumn: "1 / -1" }}>
                                        <label className="item-label">Description</label>
                                        <textarea
                                            className="pl-textarea"
                                            value={editForm.description}
                                            onChange={(e) => handleFieldChange("description", e.target.value)}
                                            rows="3"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 02: Payment Rules */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">02</div>
                                    <h3 className="pl-section-title">Payment Rules</h3>
                                </div>
                            </div>
                            <div className="clp-section-body">
                                <div className="data-grid">
                                    <div className="data-item">
                                        <label className="item-label">Due Date Based On</label>
                                        <select
                                            className="pl-input"
                                            value={editForm.due_date_based_on}
                                            onChange={(e) => handleFieldChange("due_date_based_on", e.target.value)}
                                        >
                                            {dueDateOptions.map(option => (
                                                <option key={option.value} value={option.value}>{option.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="data-item">
                                        <label className="item-label">Credit Days</label>
                                        <input
                                            type="number"
                                            className="pl-input"
                                            value={editForm.credit_days}
                                            onFocus={() => {
                                                if (Number(editForm.credit_days) === 0) handleFieldChange("credit_days", "");
                                            }}
                                            onChange={(e) => handleFieldChange("credit_days", e.target.value)}
                                            min="0"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 03: Early Payment Discount */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">03</div>
                                    <h3 className="pl-section-title">Early Payment Discount</h3>
                                </div>
                            </div>
                            <div className="clp-section-body">
                                <div className="data-grid">
                                    <div className="data-item">
                                        <label className="item-label">Discount Type</label>
                                        <select
                                            className="pl-input"
                                            value={editForm.discount_type}
                                            onChange={(e) => handleFieldChange("discount_type", e.target.value)}
                                        >
                                            <option value="Percentage">Percentage (%)</option>
                                            <option value="Amount">Fixed Amount</option>
                                        </select>
                                    </div>

                                    <div className="data-item">
                                        <label className="item-label">
                                            Discount {editForm.discount_type === "Percentage" ? "(%)" : "Amount"}
                                        </label>
                                        <input
                                            type="number"
                                            className="pl-input"
                                            style={editForm.discount_type === "Percentage" ? undefined : { textAlign: "right" }}
                                            value={editForm.discount_value}
                                            onFocus={() => {
                                                if (Number(editForm.discount_value) === 0) handleFieldChange("discount_value", "");
                                            }}
                                            onChange={(e) => handleFieldChange("discount_value", e.target.value)}
                                            min="0"
                                            step={editForm.discount_type === "Percentage" ? "0.5" : "1"}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Live Summary + Record Actions */}
                    <aside className="pl-summary-column">
                        <div className="ls-panel">
                            <div className="ls-panel-head">
                                <div className="ls-panel-title-wrap">
                                    <div className="ls-panel-icon"><Calendar size={12} /></div>
                                    <span className="ls-panel-heading">Live Summary</span>
                                </div>
                                <span className="ls-panel-id">#{id}</span>
                            </div>

                            <div className="ls-section">
                                <div className="ls-row" onClick={() => toggleSummarySection("overview")}>
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon"><Tag size={12} /></div>
                                        <span className="ls-row-label">Quick Overview</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview">{editForm.is_active ? "Active" : "Inactive"}</span>
                                        <svg className={`ls-chevron ${openSummarySections.overview ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </div>
                                <div className={`ls-body ${openSummarySections.overview ? "open" : ""}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Name</span>
                                            <span className="ls-v">{editForm.term_name || "—"}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Status</span>
                                            <span className="ls-v">{editForm.is_active ? "Active" : "Inactive"}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="ls-section">
                                <div className="ls-row" onClick={() => toggleSummarySection("rules")}>
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon"><Clock size={12} /></div>
                                        <span className="ls-row-label">Payment Rules</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview">{editForm.credit_days || 0} days</span>
                                        <svg className={`ls-chevron ${openSummarySections.rules ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </div>
                                <div className={`ls-body ${openSummarySections.rules ? "open" : ""}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Credit Days</span>
                                            <span className="ls-v">{editForm.credit_days || 0} days</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Based On</span>
                                            <span className="ls-v">{editForm.due_date_based_on}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="ls-section">
                                <div className="ls-row" onClick={() => toggleSummarySection("discount")}>
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon"><DollarSign size={12} /></div>
                                        <span className="ls-row-label">Discount</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview">
                                            {editForm.discount_value > 0 ? `${editForm.discount_value}${editForm.discount_type === "Percentage" ? "%" : " fixed"}` : "None"}
                                        </span>
                                        <svg className={`ls-chevron ${openSummarySections.discount ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </div>
                                <div className={`ls-body ${openSummarySections.discount ? "open" : ""}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Type</span>
                                            <span className="ls-v">{editForm.discount_type}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Value</span>
                                            <span className="ls-v">{editForm.discount_value || 0}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="ls-record-section">
                                <div className="ls-record-head">
                                    <div className="ls-panel-icon"><Tag size={12} /></div>
                                    <span className="ls-record-heading">Record Actions</span>
                                </div>
                                <RecordSidebar
                                    doctype="payment-terms"
                                    docId={String(id)}
                                    assignedTo={assignedTo || ""}
                                    onAssignedTo={(email) => setAssignedTo(email)}
                                    tags={tags || ""}
                                    onTagsChange={(newTags) => setTags(typeof newTags === 'string' ? newTags : (Array.isArray(newTags) ? newTags.join(', ') : ''))}
                                />
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}