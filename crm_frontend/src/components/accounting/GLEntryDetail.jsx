import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import "../../styles/clp-theme.css";

function ReadOnlyField({ label, value, required = false }) {
    const displayVal = value !== null && value !== undefined && value !== "" ? String(value) : "—";
    return (
        <div className="prj-fg">
            <label className="prj-label">
                {label} {required && <span className="prj-star">*</span>}
            </label>
            <input
                type="text"
                className="prj-input"
                value={displayVal}
                readOnly
                style={{
                    background: "var(--clp-card-subtle, #f8fafc)",
                    color: "var(--clp-text-secondary, #64748b)",
                    cursor: "default",
                }}
            />
        </div>
    );
}

export default function GLEntryDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [entry, setEntry] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchEntry = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/gl-entries/${id}`, {
                    headers: { Authorization: token ? `Bearer ${token}` : "" },
                });
                if (!res.ok) throw new Error("Failed to load GL Entry");
                const data = await res.json();
                setEntry(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchEntry();
    }, [id]);

    const fmtAmt = (v) =>
        `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const css = `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background-color: var(--clp-bg, #f3f7fa); font-family: 'Inter', sans-serif; }
        .prj-container { width: 100%; max-width: 100%; margin: 0; display: flex; flex-direction: column; min-height: calc(100vh - 56px); background: var(--clp-bg, #f3f7fa); color: var(--clp-text-primary, #1e293b); font-family: 'Inter', sans-serif; }
        .prj-topbar { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: var(--clp-card-bg, #fff); border-bottom: 1px solid var(--clp-border, #e2e8f0); }
        .prj-title-area { display: flex; align-items: center; gap: 12px; }
        .prj-title { font-size: 18px; font-weight: 600; color: var(--clp-text-primary, #1e293b); }
        .prj-badge-edit { background: var(--clp-primary-tint, #dbeafe); color: var(--clp-primary, #1e40af); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 500; border: 1px solid var(--clp-border, #bfdbfe); }
        .prj-badge-cancelled { background: rgba(239, 68, 68, 0.12); color: #ef4444; font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 500; border: 1px solid rgba(239, 68, 68, 0.25); }
        .uiverse-back-btn { position: relative; height: 36px; width: 108px; background: var(--clp-card-bg, #fff); border: 1px solid var(--clp-border, #e2e8f0); border-radius: 10px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
        .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.15); }
        .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 28px; width: 28px; background: #2563eb; border-radius: 7px; display: flex; align-items: center; justify-content: flex-start; padding-left: 7px; box-sizing: border-box; color: #fff; font-size: 14px; transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1); z-index: 1; }
        .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); }
        .uiverse-back-btn .btn-label { position: relative; font-size: 13px; font-weight: 600; color: var(--clp-text-primary, #0f172a); transition: color 0.25s ease; z-index: 2; }
        .uiverse-back-btn:hover .btn-label { color: #fff; }
        .gle-workspace { padding: 20px 24px; flex: 1; }
        .gle-kpi-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
        .gle-kpi-card { background: var(--clp-card-bg, #ffffff); border: 1px solid var(--clp-border, #e2e8f0); border-radius: 10px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03); }
        .gle-main-grid { display: grid; grid-template-columns: 1fr 320px; gap: 20px; align-items: start; }
        .gle-section-card { background: var(--clp-card-bg, #ffffff); border: 1px solid var(--clp-border, #e2e8f0); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); }
        .gle-summary-box { border: 1px solid var(--clp-border, #e2e8f0); border-radius: 10px; padding: 12px; background: var(--clp-card-subtle, #f8fafc); }
        .prj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 24px; }
        .prj-fg { display: flex; flex-direction: column; gap: 6px; }
        .prj-label { font-size: 12px; font-weight: 500; color: var(--clp-text-secondary, #64748b); }
        .prj-star { color: #ef4444; }
        .prj-input { width: 100%; height: 36px; padding: 0 12px; border: 1px solid var(--clp-input-border, #cbd5e1); border-radius: 6px; font-family: 'Inter', sans-serif; font-size: 13px; color: var(--clp-text-primary, #1e293b); background: var(--clp-input-bg, #fff); outline: none; }
        .prj-section-header { display: flex; align-items: center; gap: 10px; font-size: 14.5px; font-weight: 600; color: var(--clp-text-primary, #1e293b); margin-bottom: 16px; }
        .gle-section-badge { background: var(--clp-primary-tint, #eff6ff); color: var(--clp-primary, #2563eb); border: 1px solid var(--clp-border, #bfdbfe); width: 26px; height: 26px; border-radius: 6px; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .prj-loading { display: flex; justify-content: center; align-items: center; min-height: 60vh; font-size: 16px; color: var(--clp-text-secondary, #64748b); }
        @media (max-width: 1100px) {
            .gle-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .gle-main-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 768px) {
            .prj-grid { grid-template-columns: 1fr; }
        }
    `;

    if (loading) {
        return (
            <div className="prj-container">
                <style>{css}</style>
                <div className="prj-loading">Fetching GL Entry Details...</div>
            </div>
        );
    }
    if (error || !entry) {
        return (
            <div className="prj-container">
                <style>{css}</style>
                <div className="prj-loading" style={{ color: "#ef4444" }}>{error || "GL Entry not found"}</div>
            </div>
        );
    }

    const fiscalYear = entry.posting_date ? entry.posting_date.slice(0, 4) : "—";

    return (
        <>
            <style>{css}</style>
            <div className="prj-container">
                {/* Top Navigation */}
                <div className="prj-topbar">
                    <div className="prj-title-area">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate(-1)}
                            title="Go Back"
                        >
                            <div className="green-box">←</div>
                            <span className="btn-label">Go Back</span>
                        </button>
                        <span className="prj-title">{entry.name}</span>
                        <span className={entry.is_cancelled ? "prj-badge-cancelled" : "prj-badge-edit"}>
                            {entry.is_cancelled ? "Cancelled" : "Submitted"}
                        </span>
                    </div>
                </div>

                <div className="gle-workspace">
                    {/* 5 KPI Summary Cards */}
                    <div className="gle-kpi-grid">
                        {[
                            { label: "GL ENTRY ID", value: entry.name, bg: "rgba(37, 99, 235, 0.12)", color: "#2563eb", icon: "📄" },
                            { label: "DEBIT", value: fmtAmt(entry.debit), bg: "rgba(5, 150, 105, 0.12)", color: "#059669", icon: "₹" },
                            { label: "CREDIT", value: fmtAmt(entry.credit), bg: "rgba(220, 38, 38, 0.12)", color: "#dc2626", icon: "₹" },
                            { label: "POSTING DATE", value: entry.posting_date, bg: "rgba(124, 58, 237, 0.12)", color: "#7c3aed", icon: "📅" },
                            { label: "STATUS & VOUCHER", value: `${entry.is_cancelled ? "Cancelled" : "Submitted"} · ${entry.voucher_type}`, bg: "rgba(2, 132, 199, 0.12)", color: "#0284c7", icon: "⚡" },
                        ].map((kpi) => (
                            <div key={kpi.label} className="gle-kpi-card">
                                <div
                                    style={{
                                        width: "36px",
                                        height: "36px",
                                        borderRadius: "9px",
                                        background: kpi.bg,
                                        color: kpi.color,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "15px",
                                        fontWeight: 700,
                                        flexShrink: 0,
                                    }}
                                >
                                    {kpi.icon}
                                </div>
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: "10px", fontWeight: 700, color: "var(--clp-text-secondary, #64748b)", letterSpacing: "0.05em" }}>{kpi.label}</div>
                                    <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--clp-text-primary, #0f172a)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                        {kpi.value}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Main 2-column layout */}
                    <div className="gle-main-grid">
                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                            {/* 01 Dates */}
                            <div className="gle-section-card">
                                <div className="prj-section-header">
                                    <div className="gle-section-badge">01</div>
                                    <span>Dates</span>
                                </div>
                                <div className="prj-grid">
                                    <ReadOnlyField label="Posting Date" value={entry.posting_date} required />
                                    <ReadOnlyField label="Fiscal Year" value={fiscalYear} />
                                    <ReadOnlyField label="Transaction Date" value={entry.posting_date} />
                                    <ReadOnlyField label="Due Date" value="" />
                                </div>
                            </div>

                            {/* 02 Account Details */}
                            <div className="gle-section-card">
                                <div className="prj-section-header">
                                    <div className="gle-section-badge">02</div>
                                    <span>Account Details</span>
                                </div>
                                <div className="prj-grid">
                                    <ReadOnlyField label="Account" value={entry.account} required />
                                    <ReadOnlyField label="Against" value={entry.against} />
                                    <ReadOnlyField label="Debit" value={fmtAmt(entry.debit)} />
                                    <ReadOnlyField label="Credit" value={fmtAmt(entry.credit)} />
                                    <ReadOnlyField label="Party Type" value={entry.party_type} />
                                    <ReadOnlyField label="Party" value={entry.party} />
                                </div>
                            </div>

                            {/* 03 Transaction Details */}
                            <div className="gle-section-card">
                                <div className="prj-section-header">
                                    <div className="gle-section-badge">03</div>
                                    <span>Transaction Details</span>
                                </div>
                                <div className="prj-grid">
                                    <ReadOnlyField label="Voucher Type" value={entry.voucher_type} required />
                                    <ReadOnlyField label="Against Voucher Type" value={entry.against_voucher_type} />
                                    <ReadOnlyField label="Voucher No" value={entry.voucher_no} required />
                                    <ReadOnlyField label="Against Voucher" value={entry.against_voucher} />
                                    <ReadOnlyField label="Cost Center" value={entry.cost_center} />
                                    <ReadOnlyField label="Project" value={entry.project} />
                                </div>
                            </div>

                            {/* 04 More Info */}
                            <div className="gle-section-card">
                                <div className="prj-section-header">
                                    <div className="gle-section-badge">04</div>
                                    <span>More Info</span>
                                </div>
                                <div className="prj-grid">
                                    <ReadOnlyField label="Company" value={entry.company} />
                                    <ReadOnlyField label="Is Cancelled" value={entry.is_cancelled ? "Yes" : "No"} />
                                    <ReadOnlyField label="Is Opening" value={entry.is_opening || "No"} />
                                    <ReadOnlyField label="Remarks" value={entry.remarks} />
                                </div>
                            </div>
                        </div>

                        {/* Right Live Summary Sidebar */}
                        <div className="gle-section-card" style={{ position: "sticky", top: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>Live Summary</span>
                                <span className="prj-badge-edit">GL Entry</span>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "10px", paddingBottom: "10px", borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)" }}>
                                <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "rgba(5, 150, 105, 0.15)", color: "#059669", fontWeight: 700, fontSize: "14px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    {(entry.party || entry.account || "G")[0].toUpperCase()}
                                </div>
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--clp-text-primary, #0f172a)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                        {entry.party || entry.account}
                                    </div>
                                    <div style={{ fontSize: "11px", color: "var(--clp-text-secondary, #64748b)" }}>
                                        {entry.name} · {entry.is_cancelled ? "Cancelled" : "Submitted"}
                                    </div>
                                </div>
                            </div>

                            <div className="gle-summary-box">
                                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--clp-text-primary, #0f172a)", marginBottom: "8px" }}>Financial & Totals</div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Debit</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 600 }}>{fmtAmt(entry.debit)}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Credit</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 600 }}>{fmtAmt(entry.credit)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="gle-summary-box">
                                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--clp-text-primary, #0f172a)", marginBottom: "8px" }}>GL & Party Details</div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Series</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.name}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Posting Date</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.posting_date}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Party Type</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.party_type || "—"}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Party</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.party || "—"}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Voucher</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.voucher_no}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="gle-summary-box">
                                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--clp-text-primary, #0f172a)", marginBottom: "8px" }}>Accounts & Dimensions</div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Account</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.account}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Against</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.against || "—"}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Cost Center</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.cost_center || "—"}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ color: "var(--clp-text-secondary, #64748b)" }}>Project</span>
                                        <span style={{ color: "var(--clp-text-primary, #0f172a)", fontWeight: 500 }}>{entry.project || "—"}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}