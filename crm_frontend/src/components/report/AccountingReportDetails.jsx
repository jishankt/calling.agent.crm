import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const ROLE_OPTIONS = [
    "All",
    "Administrator",
    "super_admin",
    "System Manager",
    "user",
];

export default function AccountingReportDetails({ reportType = "AP" }) {
    const navigate = useNavigate();
    const [roles, setRoles] = useState([]);
    const [disabled, setDisabled] = useState(false);
    const [preparedReport, setPreparedReport] = useState(true);
    const [addTranslateData, setAddTranslateData] = useState(false);

    const renderToggle = (label, checked, onChange) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>{label}</span>
            <div
                onClick={() => onChange(!checked)}
                style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", userSelect: "none" }}
            >
                <span style={{ fontSize: 12, fontWeight: checked ? 600 : 400, color: checked ? "#0f172a" : "#94a3b8" }}>Active</span>
                <div style={{
                    width: 44,
                    height: 22,
                    borderRadius: 6,
                    background: checked ? "#059669" : "#e2e8f0",
                    border: `1px solid ${checked ? "#059669" : "#cbd5e1"}`,
                    position: "relative",
                    transition: "background 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: checked ? "flex-start" : "flex-end",
                    padding: "0 5px",
                    boxSizing: "border-box",
                }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: checked ? "#fff" : "#64748b", lineHeight: 1 }}>
                        {checked ? "✓" : "×"}
                    </span>
                    <div style={{
                        width: 18,
                        height: 16,
                        borderRadius: 4,
                        background: "#fff",
                        position: "absolute",
                        top: 2,
                        left: checked ? 22 : 2,
                        transition: "left 0.2s",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.18)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 1.5,
                    }}>
                        <span style={{ width: 1, height: 8, background: "#cbd5e1" }} />
                        <span style={{ width: 1, height: 8, background: "#cbd5e1" }} />
                        <span style={{ width: 1, height: 8, background: "#cbd5e1" }} />
                    </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: !checked ? 600 : 400, color: !checked ? "#0f172a" : "#94a3b8" }}>Inactive</span>
            </div>
        </div>
    );
    const isAP = reportType === "AP";
    const isBS = reportType === "BS";
    const isGL = reportType === "GL";
    const isPL = reportType === "PL";
    const isCF = reportType === "CF";
    const isTB = reportType === "TB";
    const title = isTB ? "Trial Balance" : isCF ? "Cash Flow" : isPL ? "Profit and Loss Statement" : isGL ? "General Ledger" : isBS ? "Balance Sheet" : isAP ? "Accounts Payable" : "Accounts Receivable";
    const refDoctype = (isTB || isCF || isPL || isBS) ? "GL Entry" : isGL ? "Journal Entry" : isAP ? "Purchase Invoice" : "Sales Invoice";
    const moduleName = "Accounts";
    const viewRoute = isTB
        ? "/reports/view/Trial Balance"
        : isCF
        ? "/reports/view/Cash Flow"
        : isPL
        ? "/reports/view/Profit and Loss Statement"
        : isGL
        ? "/reports/view/General Ledger"
        : isBS
        ? "/reports/view/Balance Sheet"
        : isAP
        ? "/reports/view/Accounts Payable"
        : "/reports/view/Accounts Receivable";

    return (
        <div style={{ padding: "20px 24px", maxWidth: "100%", fontFamily: "inherit", color: "#1e293b" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 18px", marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 8, background: "#059669", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                    </div>
                    <span style={{ fontSize: 18, fontWeight: 700, color: "#0f172a" }}>{title}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999, background: "#ecfdf5", color: "#059669" }}>
                        Saved
                    </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                        type="button"
                        onClick={() => navigate(viewRoute)}
                        style={{ padding: "7px 14px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "none", background: "#2563eb", color: "#fff", cursor: "pointer" }}
                    >
                        Show Report
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/reports")}
                        style={{ padding: "7px 14px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", color: "#334155", cursor: "pointer" }}
                    >
                        Back
                    </button>
                    <button
                        type="button"
                        disabled
                        title="Built-in report cannot be deleted"
                        style={{ padding: "7px 14px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "none", background: "#ef4444", color: "#fff", opacity: 0.55, cursor: "not-allowed" }}
                    >
                        Delete
                    </button>
                    <button
                        type="button"
                        disabled
                        title="Built-in report"
                        style={{ padding: "7px 14px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "none", background: "#059669", color: "#fff", opacity: 0.55, cursor: "not-allowed" }}
                    >
                        Update
                    </button>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 18, alignItems: "start" }}>
                <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
                    {["Assigned To", "Attachments", "Tags", "Shared With"].map((item) => (
                        <div key={item} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 6px", borderBottom: "1px solid #f1f5f9", fontSize: 13, color: "#475569" }}>
                            <span>{item}</span>
                            <span style={{ width: 22, height: 22, borderRadius: 6, border: "1px solid #e2e8f0", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#64748b" }}>+</span>
                        </div>
                    ))}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "18px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 6, background: "#eff6ff", color: "#2563eb" }}>01</span>
                            <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>Report Details</span>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                            <div>
                                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>REF DOCTYPE *</label>
                                <input type="text" readOnly value={refDoctype} style={{ width: "100%", padding: "8px 10px", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 6, background: "#f8fafc", color: "#0f172a", boxSizing: "border-box" }} />
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>REPORT TYPE *</label>
                                <input type="text" readOnly value="Script Report" style={{ width: "100%", padding: "8px 10px", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 6, background: "#f8fafc", color: "#0f172a", boxSizing: "border-box" }} />
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>REFERENCE REPORT</label>
                                <input type="text" readOnly value="" style={{ width: "100%", padding: "8px 10px", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 6, background: "#f8fafc", color: "#0f172a", boxSizing: "border-box" }} />
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 6 }}>
                                {renderToggle("Disabled", disabled, setDisabled)}
                                {renderToggle("Prepared Report", preparedReport, setPreparedReport)}
                                {renderToggle("Add Translate Data", addTranslateData, setAddTranslateData)}
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>MODULE</label>
                                <input type="text" readOnly value={moduleName} style={{ width: "100%", padding: "8px 10px", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 6, background: "#f8fafc", color: "#0f172a", boxSizing: "border-box" }} />
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>TIMEOUT (IN SECONDS)</label>
                                <input type="text" readOnly value="1500" style={{ width: "100%", padding: "8px 10px", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 6, background: "#f8fafc", color: "#0f172a", boxSizing: "border-box" }} />
                            </div>
                        </div>
                    </div>

                    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "18px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 6, background: "#eff6ff", color: "#2563eb" }}>02</span>
                            <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>Roles</span>
                        </div>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                            <thead>
                                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                                    <th style={{ padding: "8px 12px", width: 36, textAlign: "center" }}>
                                        <input type="checkbox" readOnly />
                                    </th>
                                    <th style={{ padding: "8px 12px", width: 60, textAlign: "left", color: "#64748b", fontSize: 12 }}>No.</th>
                                    <th style={{ padding: "8px 12px", textAlign: "left", color: "#64748b", fontSize: 12 }}>Role</th>
                                    <th style={{ padding: "8px 12px", width: 80, textAlign: "center", color: "#64748b", fontSize: 12 }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {roles.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} style={{ padding: "28px 12px", textAlign: "center", color: "#94a3b8" }}>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                                                <span>No Data</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    roles.map((r, idx) => (
                                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                        <td style={{ padding: "8px 12px", textAlign: "center" }}>
                                            <input type="checkbox" readOnly />
                                        </td>
                                        <td style={{ padding: "8px 12px" }}>{idx + 1}</td>
                                        <td style={{ padding: "8px 12px" }}>
                                            <select
                                                value={r.role}
                                                onChange={(e) => {
                                                    const next = [...roles];
                                                    next[idx] = { role: e.target.value };
                                                    setRoles(next);
                                                }}
                                                style={{ width: "100%", padding: "7px 10px", fontSize: 13, border: "1px solid #cbd5e1", borderRadius: 6, background: "#fff", color: "#0f172a" }}
                                            >
                                                <option value="">Select Role...</option>
                                                {ROLE_OPTIONS.map((opt) => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td style={{ padding: "8px 12px", textAlign: "center" }}>
                                            <button
                                                type="button"
                                                onClick={() => setRoles(roles.filter((_, i) => i !== idx))}
                                                title="Remove row"
                                                style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 15 }}
                                            >
                                                🗑
                                            </button>
                                        </td>
                                    </tr>
                                )))}
                            </tbody>
                        </table>
                        <div style={{ marginTop: 12 }}>
                            <button
                                type="button"
                                onClick={() => setRoles([...roles, { role: "" }])}
                                style={{ padding: "6px 12px", fontSize: 12, fontWeight: 600, borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", color: "#334155", cursor: "pointer" }}
                            >
                                Add Row
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

