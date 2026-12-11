import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Trash2, AlertCircle } from "lucide-react";
import { API_BASE_URL } from "../../config";
import ActivityLog from "../common/ActivityLog";
import "../../styles/clp-theme.css";

const RECEIVED_ACTIONS = {
    Draft: [{ status: "Received", label: "Mark Received", color: "#2563eb" }],
    Received: [
        { status: "Deposited", label: "Deposit to Bank", color: "#7c3aed" },
        { status: "Cleared", label: "Mark Cleared", color: "#059669" },
        { status: "Bounced", label: "Mark Bounced", color: "#dc2626" },
    ],
    Deposited: [
        { status: "Cleared", label: "Mark Cleared", color: "#059669" },
        { status: "Bounced", label: "Mark Bounced", color: "#dc2626" },
    ],
};

const ISSUED_ACTIONS = {
    Draft: [{ status: "Approved", label: "Approve Cheque", color: "#0284c7" }],
    Approved: [{ status: "Issued", label: "Issue to Supplier", color: "#d97706" }],
    Issued: [
        { status: "Cleared", label: "Mark Cleared", color: "#059669" },
        { status: "Bounced", label: "Mark Bounced", color: "#dc2626" },
    ],
};

export default function DetailPDC() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [pdc, setPdc] = useState(null);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [activityRefreshKey, setActivityRefreshKey] = useState(0);

    // Bounce / Cancel modal state
    const [modalAction, setModalAction] = useState(null); // "Bounced" | "Cancelled" | null
    const [bounceDate, setBounceDate] = useState(new Date().toISOString().slice(0, 10));
    const [actionReason, setActionReason] = useState("");

    const fetchPDC = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/pdc/${id}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (!res.ok) throw new Error("Failed to load PDC Entry");
            const data = await res.json();
            setPdc(data);
            setFormData(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchPDC();
    }, [fetchPDC]);

    const handleUpdateDraft = async () => {
        setSaving(true);
        setError("");
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/pdc/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    company: formData.company,
                    posting_date: formData.posting_date,
                    cheque_date: formData.cheque_date,
                    currency: formData.currency,
                    party: formData.party,
                    reference_doctype: formData.reference_doctype,
                    reference_name: formData.reference_name,
                    cheque_number: formData.cheque_number,
                    bank_name: formData.bank_name,
                    bank_account: formData.bank_account,
                    cheque_amount: Number(formData.cheque_amount),
                    remarks: formData.remarks,
                    pdc_account: formData.pdc_account,
                    bank_ledger_account: formData.bank_ledger_account,
                    party_account: formData.party_account,
                    payment_reference: formData.payment_reference,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.detail || "Failed to update PDC Entry");
            setPdc(data);
            setFormData(data);
            setActivityRefreshKey((k) => k + 1);
            alert("PDC Entry updated!");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const runTransition = async (targetStatus, extra = {}) => {
        setSaving(true);
        setError("");
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/pdc/${id}/transition`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ target_status: targetStatus, ...extra }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.detail || "Failed to update status");
            setPdc(data);
            setFormData(data);
            setModalAction(null);
            setActionReason("");
            setActivityRefreshKey((k) => k + 1);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Delete Draft PDC "${pdc?.pdc_number}"?`)) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/pdc/${id}`, {
                method: "DELETE",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (!res.ok) {
                const d = await res.json().catch(() => ({}));
                throw new Error(d.detail || "Failed to delete");
            }
            navigate("/pdc");
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return <div style={{ padding: 32, color: "var(--clp-text-secondary, #64748b)" }}>Loading PDC Entry...</div>;
    }
    if (!pdc) {
        return <div style={{ padding: 32, color: "#dc2626" }}>{error || "PDC Entry not found"}</div>;
    }

    const isDraft = pdc.status === "Draft";
    const editableKeys = [
        "company",
        "posting_date",
        "cheque_date",
        "currency",
        "party",
        "reference_name",
        "cheque_number",
        "bank_name",
        "bank_account",
        "cheque_amount",
        "pdc_account",
    ];
    const hasUnsavedChanges =
        isDraft &&
        editableKeys.some((k) => String(formData[k] ?? "") !== String(pdc[k] ?? ""));

    const actionsMap = pdc.pdc_type === "Received" ? RECEIVED_ACTIONS : ISSUED_ACTIONS;
    const availableActions = actionsMap[pdc.status] || [];
    const isSubmittedState = !isDraft && !["Cleared", "Bounced", "Cancelled"].includes(pdc.status);
    const submitTarget = pdc.pdc_type === "Received" ? "Received" : "Approved";

    return (
        <div style={{ width: "100%", minHeight: "calc(100vh - 56px)", background: "var(--clp-bg, #f3f7fa)", color: "var(--clp-text-primary, #1e293b)", display: "flex", flexDirection: "column" }}>
            {/* Topbar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 24px", background: "var(--clp-card-bg, #fff)", borderBottom: "1px solid var(--clp-border, #e2e8f0)", flexWrap: "wrap", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <button type="button" className="uiverse-back-btn" onClick={() => navigate("/pdc")} title="Go Back">
                        <div className="green-box">←</div>
                        <span className="btn-label">Go Back</span>
                    </button>
                    <span style={{ fontSize: 18, fontWeight: 600 }}>{pdc.pdc_number}</span>
                    <span style={{ background: "var(--clp-primary-tint, #dbeafe)", color: "var(--clp-primary, #1e40af)", fontSize: 11, padding: "3px 8px", borderRadius: 4, fontWeight: 600 }}>
                        {pdc.pdc_type} · {pdc.status}
                    </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {isDraft ? (
                        <>
                            {hasUnsavedChanges ? (
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={handleUpdateDraft}
                                    style={{ background: "#2563eb", color: "#fff", border: "none", padding: "8px 18px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                                >
                                    {saving ? "Saving..." : "Save"}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => runTransition(submitTarget)}
                                    style={{ background: "#2563eb", color: "#fff", border: "none", padding: "8px 18px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                                >
                                    {saving ? "Submitting..." : "Submit"}
                                </button>
                            )}
                            <button
                                type="button"
                                disabled={saving}
                                onClick={handleDelete}
                                style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#ef4444", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
                            >
                                <Trash2 size={14} /> Delete
                            </button>
                        </>
                    ) : (
                        <>
                            {availableActions.map((act) => (
                                <button
                                    key={act.status}
                                    type="button"
                                    disabled={saving}
                                    onClick={() => {
                                        if (act.status === "Bounced") {
                                            setModalAction("Bounced");
                                        } else {
                                            runTransition(act.status);
                                        }
                                    }}
                                    style={{ background: act.color, color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
                                >
                                    {act.label}
                                </button>
                            ))}
                            {isSubmittedState && (
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setModalAction("Cancelled")}
                                    style={{ background: "transparent", color: "#dc2626", border: "1px solid rgba(220,38,38,0.35)", padding: "7px 14px", borderRadius: 6, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
                                >
                                    Cancel
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Body */}
            <div style={{ flex: 1, padding: 24, background: "var(--clp-card-bg, #fff)" }}>
                {error && (
                    <div style={{ padding: 12, borderRadius: 8, background: "#fef2f2", color: "#dc2626", marginBottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                        <AlertCircle size={16} />
                        <span>{error}</span>
                    </div>
                )}

                {/* 01 Basic & Party */}
                <div style={{ marginBottom: 24 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 16 }}>01 · Basic &amp; Party Details</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 28px" }}>
                        <div className="clp-form-group">
                            <label className="clp-label">PDC Type</label>
                            <input className="clp-input" value={pdc.pdc_type} readOnly />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Company</label>
                            <input className="clp-input" value={formData.company || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, company: e.target.value }))} />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Posting Date</label>
                            <input type="date" className="clp-input" value={formData.posting_date || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, posting_date: e.target.value }))} />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Cheque Date</label>
                            <input type="date" className="clp-input" value={formData.cheque_date || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, cheque_date: e.target.value }))} />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">{pdc.party_type}</label>
                            <input className="clp-input" value={formData.party || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, party: e.target.value }))} />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Reference ({pdc.reference_doctype || "Invoice"})</label>
                            <input className="clp-input" value={formData.reference_name || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, reference_name: e.target.value }))} />
                        </div>
                    </div>
                </div>

                {/* 02 Cheque Details */}
                <div style={{ marginBottom: 24, borderTop: "1px solid var(--clp-border-subtle, #f1f5f9)", paddingTop: 20 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 16 }}>02 · Cheque Information</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 28px" }}>
                        <div className="clp-form-group">
                            <label className="clp-label">Cheque Number</label>
                            <input className="clp-input" value={formData.cheque_number || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, cheque_number: e.target.value }))} />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Cheque Amount ({pdc.currency || "AED"})</label>
                            <style>{`
                                .clp-input[readonly], .clp-input:disabled, .clp-select:disabled {
                                    color: #0f172a !important;
                                    -webkit-text-fill-color: #0f172a !important;
                                    opacity: 1 !important;
                                    font-weight: 500;
                                }
                            `}</style>
                            <input type="number" className="clp-input" style={{ textAlign: "right" }} value={formData.cheque_amount || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, cheque_amount: e.target.value }))} />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Bank Name</label>
                            <input className="clp-input" value={formData.bank_name || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, bank_name: e.target.value }))} />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Bank Account</label>
                            <input className="clp-input" value={formData.bank_account || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, bank_account: e.target.value }))} />
                        </div>
                    </div>
                </div>

                {/* 03 Accounting & Journal Entries */}
                <div style={{ marginBottom: 24, borderTop: "1px solid var(--clp-border-subtle, #f1f5f9)", paddingTop: 20 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 16 }}>03 · Accounting &amp; Linked Journal Entries</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 28px" }}>
                        <div className="clp-form-group">
                            <label className="clp-label">Accounting Status</label>
                            <input className="clp-input" value={pdc.accounting_status} readOnly />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">PDC Account</label>
                            <input className="clp-input" value={formData.pdc_account || ""} readOnly={!isDraft} onChange={(e) => setFormData((p) => ({ ...p, pdc_account: e.target.value }))} />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Recognition Journal Entry</label>
                            <input
                                className="clp-input"
                                value={pdc.journal_entry_no || "—"}
                                readOnly
                                style={{ cursor: pdc.journal_entry_id ? "pointer" : "default", color: pdc.journal_entry_id ? "#2563eb" : undefined }}
                                onClick={() => pdc.journal_entry_id && navigate(`/journal-entries/${pdc.journal_entry_id}`)}
                            />
                        </div>
                        <div className="clp-form-group">
                            <label className="clp-label">Clearance Journal Entry</label>
                            <input
                                className="clp-input"
                                value={pdc.clearance_journal_entry_no || "—"}
                                readOnly
                                style={{ cursor: pdc.clearance_journal_entry_id ? "pointer" : "default", color: pdc.clearance_journal_entry_id ? "#2563eb" : undefined }}
                                onClick={() => pdc.clearance_journal_entry_id && navigate(`/journal-entries/${pdc.clearance_journal_entry_id}`)}
                            />
                        </div>
                        {pdc.reversal_journal_entry_no && (
                            <div className="clp-form-group">
                                <label className="clp-label">Reversal Journal Entry</label>
                                <input
                                    className="clp-input"
                                    value={pdc.reversal_journal_entry_no}
                                    readOnly
                                    style={{ cursor: "pointer", color: "#dc2626" }}
                                    onClick={() => pdc.reversal_journal_entry_id && navigate(`/journal-entries/${pdc.reversal_journal_entry_id}`)}
                                />
                            </div>
                        )}
                        {pdc.bounce_reason && (
                            <div className="clp-form-group">
                                <label className="clp-label">Bounce Reason ({pdc.bounce_date})</label>
                                <input className="clp-input" value={pdc.bounce_reason} readOnly />
                            </div>
                        )}
                    </div>
                </div>

                {/* Activity Log */}
                <div style={{ borderTop: "1px solid var(--clp-border-subtle, #f1f5f9)", paddingTop: 20 }}>
                    <ActivityLog doctype="PDC Entry" docId={id} refreshKey={activityRefreshKey} />
                </div>
            </div>

            {/* Bounce / Cancel Modal */}
            {modalAction && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1200 }}>
                    <div style={{ background: "var(--clp-card-bg, #fff)", border: "1px solid var(--clp-border, #e2e8f0)", borderRadius: 12, padding: 22, width: "100%", maxWidth: 420 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>
                            {modalAction === "Bounced" ? "Mark Cheque as Bounced" : "Cancel PDC Entry"}
                        </h3>
                        {modalAction === "Bounced" && (
                            <div className="clp-form-group" style={{ marginBottom: 12 }}>
                                <label className="clp-label">Bounce Date *</label>
                                <input type="date" className="clp-input" value={bounceDate} onChange={(e) => setBounceDate(e.target.value)} />
                            </div>
                        )}
                        <div className="clp-form-group" style={{ marginBottom: 16 }}>
                            <label className="clp-label">Reason</label>
                            <textarea className="clp-textarea" rows={3} value={actionReason} onChange={(e) => setActionReason(e.target.value)} placeholder="Enter reason..." />
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                            <button type="button" className="clp-btn clp-btn-ghost" onClick={() => setModalAction(null)}>Close</button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => runTransition(modalAction, modalAction === "Bounced" ? { bounce_date: bounceDate, reason: actionReason } : { reason: actionReason })}
                                style={{ background: "#dc2626", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                            >
                                {saving ? "Processing..." : `Confirm ${modalAction}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}