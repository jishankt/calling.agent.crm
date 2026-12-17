import "../../styles/clp-theme.css";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MoreVertical, Settings, Check, Plus, Trash2, Eye } from "lucide-react";
import ToggleSwitch from "../common/ToggleSwitch";
import CustomizeFormModal from "../CustomizeFormModal";
import TableColumnSettingsModal, { useTableColumnSettings } from "../common/TableColumnSettingsModal";

const ROLE_OPTIONS = [
    "All",
    "Administrator",
    "super_admin",
    "System Manager",
    "user",
];

const ROLE_TABLE_COLUMNS = [
    { key: "role", label: "Role", required: true },
];

const pageCss = `
  .clp-rpt-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-rpt-page .clp-save-btn-compact,
  .clp-rpt-page .clp-save-btn-compact .button-outer,
  .clp-rpt-page .clp-save-btn-compact .button-inner,
  .clp-rpt-page .clp-btn,
  .clp-rpt-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
  .rpt-child-table-wrap {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: visible;
    background: var(--clp-card-bg, #ffffff);
  }
  .rpt-child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .rpt-child-table th {
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #64748b);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    text-align: left;
  }
  .rpt-child-table td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    vertical-align: middle;
  }
  .rpt-row-action-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .rpt-row-action-btn:hover {
    color: #2563eb;
    background: #eff6ff;
  }
  .rpt-row-action-btn.danger:hover {
    color: #dc2626;
    background: #fef2f2;
  }
  .rpt-add-row-btn {
    margin-top: 12px;
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #334155);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .rpt-add-row-btn:hover {
    border-color: #2563eb;
    color: #2563eb;
    background: #eff6ff;
  }
`;

export default function AccountingReportDetails({ reportType = "AP" }) {
    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [roles, setRoles] = useState([]);
    const [disabled, setDisabled] = useState(false);
    const [preparedReport, setPreparedReport] = useState(true);
    const [addTranslateData, setAddTranslateData] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [showRoleColumnSettings, setShowRoleColumnSettings] = useState(false);

    const roleCols = useTableColumnSettings("reportRolesVisibleColumns", ROLE_TABLE_COLUMNS, ["role"]);

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const isAP = reportType === "AP";
    const isBS = reportType === "BS";
    const isGL = reportType === "GL";
    const isPL = reportType === "PL";
    const isCF = reportType === "CF";
    const isTB = reportType === "TB";

    const title = isTB
        ? "Trial Balance"
        : isCF
            ? "Cash Flow"
            : isPL
                ? "Profit and Loss Statement"
                : isGL
                    ? "General Ledger"
                    : isBS
                        ? "Balance Sheet"
                        : isAP
                            ? "Accounts Payable"
                            : "Accounts Receivable";

    const refDoctype =
        isTB || isCF || isPL || isBS
            ? "GL Entry"
            : isGL
                ? "Journal Entry"
                : isAP
                    ? "Purchase Invoice"
                    : "Sales Invoice";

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
        <>
            <style>{pageCss}</style>
            <div className="clp-page clp-rpt-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate("/reports")}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-title-row">
                            <h1 className="clp-title">{title}</h1>
                            <span className="clp-status-pill saved">
                                <span className="clp-status-dot" />
                                Saved
                            </span>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <button
                            type="button"
                            className="clp-btn clp-btn-secondary"
                            onClick={() => navigate(viewRoute)}
                        >
                            <Eye size={14} /> Show Report
                        </button>

                        <div style={{ position: "relative" }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="clp-more-menu-btn"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                title="More Options"
                            >
                                <MoreVertical size={14} />
                            </button>
                            {menuOpen && (
                                <div className="clp-more-dropdown-menu">
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className="clp-more-dropdown-item"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            setShowCustomizeModal(true);
                                        }}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={() => navigate("/reports")}
                        >
                            Discard
                        </button>

                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            disabled
                            title="Built-in report"
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                        <Check size={14} strokeWidth={2.5} />
                                        Save
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                <main className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-form-column">
                            {/* Section 01: Report Details */}
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Report Details</h2>
                                            <p className="clp-section-desc">Built-in accounting report configuration</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    <div className="clp-grid-2">
                                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    Ref DocType <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                <input type="text" readOnly value={refDoctype} className="clp-input" />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">Reference Report</label>
                                                <input type="text" readOnly value="" className="clp-input" />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">Module</label>
                                                <input type="text" readOnly value={moduleName} className="clp-input" />
                                            </div>
                                        </div>

                                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    Report Type <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                <input type="text" readOnly value="Script Report" className="clp-input" />
                                            </div>

                                            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                                <ToggleSwitch
                                                    checked={disabled}
                                                    onChange={(e) => setDisabled(e.target.checked)}
                                                    label="Disabled"
                                                />
                                                <ToggleSwitch
                                                    checked={preparedReport}
                                                    onChange={(e) => setPreparedReport(e.target.checked)}
                                                    label="Prepared Report"
                                                />
                                                <ToggleSwitch
                                                    checked={addTranslateData}
                                                    onChange={(e) => setAddTranslateData(e.target.checked)}
                                                    label="Add Translate Data"
                                                />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">Timeout (In Seconds)</label>
                                                <input type="text" readOnly value="1500" className="clp-input" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Section 02: Roles */}
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">02</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Roles</h2>
                                            <p className="clp-section-desc">Restrict report access to specific roles</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    <div className="rpt-child-table-wrap">
                                        <table className="rpt-child-table">
                                            <thead>
                                                <tr>
                                                    <th style={{ width: "40px", textAlign: "center" }}>
                                                        <input type="checkbox" readOnly style={{ width: "15px", height: "15px" }} />
                                                    </th>
                                                    <th style={{ width: "60px", textAlign: "center" }}>No.</th>
                                                    {roleCols.visibleColumns.includes("role") && (
                                                        <th>
                                                            Role <span style={{ color: "#ef4444" }}>*</span>
                                                        </th>
                                                    )}
                                                    <th style={{ width: "80px", textAlign: "center" }}>
                                                        <button
                                                            type="button"
                                                            className="rpt-row-action-btn"
                                                            title="Configure Table Columns"
                                                            onClick={() => setShowRoleColumnSettings(true)}
                                                        >
                                                            <Settings size={14} />
                                                        </button>
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {roles.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={3 + roleCols.visibleColumns.length} style={{ padding: "28px 12px", textAlign: "center", color: "var(--clp-text-secondary, #94a3b8)" }}>
                                                            No Data
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    roles.map((r, idx) => (
                                                        <tr key={idx}>
                                                            <td style={{ textAlign: "center" }}>
                                                                <input type="checkbox" readOnly style={{ width: "15px", height: "15px" }} />
                                                            </td>
                                                            <td style={{ textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>{idx + 1}</td>
                                                            {roleCols.visibleColumns.includes("role") && (
                                                                <td>
                                                                    <select
                                                                        value={r.role}
                                                                        onChange={(e) => {
                                                                            const next = [...roles];
                                                                            next[idx] = { role: e.target.value };
                                                                            setRoles(next);
                                                                        }}
                                                                        className="clp-input"
                                                                    >
                                                                        <option value="">Select Role...</option>
                                                                        {ROLE_OPTIONS.map((opt) => (
                                                                            <option key={opt} value={opt}>{opt}</option>
                                                                        ))}
                                                                    </select>
                                                                </td>
                                                            )}
                                                            <td style={{ textAlign: "center" }}>
                                                                <button
                                                                    type="button"
                                                                    className="rpt-row-action-btn danger"
                                                                    onClick={() => setRoles(roles.filter((_, i) => i !== idx))}
                                                                    title="Remove row"
                                                                >
                                                                    <Trash2 size={15} />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                    <button
                                        type="button"
                                        className="rpt-add-row-btn"
                                        onClick={() => setRoles([...roles, { role: "" }])}
                                    >
                                        <Plus size={14} /> Add Row
                                    </button>
                                </div>
                            </section>
                        </div>
                    </div>
                </main>

                {showCustomizeModal && (
                    <CustomizeFormModal
                        isOpen={showCustomizeModal}
                        onClose={() => setShowCustomizeModal(false)}
                        doctypeName="Report"
                        baseSections={[
                            {
                                key: "details",
                                label: "Report Details",
                                order: 1,
                                columns: 2,
                                fields: [
                                    { fieldname: "ref_doctype", label: "Ref DocType", fieldtype: "Link", options: "DocType", reqd: 1, order: 1 },
                                    { fieldname: "report_type", label: "Report Type", fieldtype: "Select", reqd: 1, order: 2 },
                                    { fieldname: "module", label: "Module", fieldtype: "Select", order: 3 },
                                ],
                            },
                            {
                                key: "roles",
                                label: "Roles",
                                order: 2,
                                columns: 2,
                                fields: [{ fieldname: "roles", label: "Roles", fieldtype: "Table", order: 1 }],
                            },
                        ]}
                    />
                )}

                <TableColumnSettingsModal
                    isOpen={showRoleColumnSettings}
                    onClose={() => setShowRoleColumnSettings(false)}
                    title="Configure Roles Table Columns"
                    columns={ROLE_TABLE_COLUMNS}
                    visibleColumns={roleCols.visibleColumns}
                    onToggleColumn={roleCols.toggleColumn}
                    onResetToDefault={roleCols.resetToDefault}
                />
            </div>
        </>
    );
}
