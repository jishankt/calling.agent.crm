import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MoreVertical, Settings, Check, Plus, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import { useDoctypes } from "../doctypes/Doctypes";
import ReportBuilderModal from "./ReportBuilderModal";
import ToggleSwitch from "../common/ToggleSwitch";
import SearchableSelect from "../common/SearchableSelect";
import CustomizeFormModal from "../CustomizeFormModal";
import TableColumnSettingsModal, { useTableColumnSettings } from "../common/TableColumnSettingsModal";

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

const ROLE_TABLE_COLUMNS = [
    { key: "role", label: "Role", required: true },
];

const CreateReport = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const returnUrl = location.state?.returnUrl || "/reports";
    const moreMenuRef = useRef(null);

    const [showRoleColumnSettings, setShowRoleColumnSettings] = useState(false);
    const roleCols = useTableColumnSettings("reportRolesVisibleColumns", ROLE_TABLE_COLUMNS, ["role"]);

    const [formData, setFormData] = useState({
        report_name: "",
        report_type: "Report Builder",
        ref_doctype: "",
        reference_report: "",
        is_standard: "No",
        module: "",
        add_total_row: false,
        disabled: false,
        prepared_report: true,
        add_translate_data: false,
        timeout: 1500,
    });

    const [roles, setRoles] = useState([]);
    const [assignedTo] = useState("");
    const [isBuilderOpen, setIsBuilderOpen] = useState(false);
    const [tags] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

    const { doctypes: docTypeOptions } = useDoctypes();

    const moduleOptions = [
        "Selling",
        "Buying",
        "Accounts",
        "Stock",
        "CRM",
        "Projects",
        "HR & Payroll",
        "Support",
        "Settings",
    ];

    const [availableRoles, setAvailableRoles] = useState(["All"]);

    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/roles/`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    const data = await res.json();
                    const uniqueRoles = Array.from(new Set(data)).filter((r) => r !== "All");
                    setAvailableRoles(["All", ...uniqueRoles]);
                }
            } catch (err) {
                console.error("Error fetching roles:", err);
            }
        };
        fetchRoles();
    }, []);

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleAddRoleRow = () => {
        setRoles((prev) => [...prev, { id: Date.now(), role: "" }]);
    };

    const handleRemoveRoleRow = (id) => {
        setRoles((prev) => prev.filter((r) => r.id !== id));
    };

    const handleRoleChange = (id, newRole) => {
        setRoles((prev) =>
            prev.map((r) => (r.id === id ? { ...r, role: newRole } : r))
        );
    };

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        if (!formData.report_name.trim()) {
            setError("Report Name is required.");
            return;
        }
        if (!formData.ref_doctype.trim()) {
            setError("Ref DocType is required.");
            return;
        }

        if (formData.report_type === "Report Builder") {
            setIsBuilderOpen(true);
        } else {
            submitReportToBackend({ columns: [], filters: [] });
        }
    };

    const submitReportToBackend = async ({ columns, filters }) => {
        setLoading(true);
        setError(null);

        const payload = {
            ...formData,
            timeout: Number(formData.timeout) || 1500,
            assigned_to: assignedTo,
            tags: tags.join(", "),
            roles: roles.map((r) => ({ role: r.role })),
            filters: filters || [],
            columns: columns || [],
        };

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token ? `Bearer ${token}` : "",
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.detail || "Failed to create report");
            }

            const created = await res.json();
            if (location.state?.returnUrl) {
                navigate(location.state.returnUrl, {
                    state: {
                        ...(location.state || {}),
                        newReport: created.report_name || formData.report_name,
                    },
                });
            } else {
                navigate(`/reports/${created.id}`);
            }
        } catch (err) {
            console.error("Error creating report:", err);
            setError(err.message);
        } finally {
            setLoading(false);
            setIsBuilderOpen(false);
        }
    };

    return (
        <>
            <style>{pageCss}</style>
            <div className="clp-page clp-rpt-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate(returnUrl)}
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
                            <h1 className="clp-title">New Report</h1>
                            <span className="clp-status-pill not-saved">
                                <span className="clp-status-dot" />
                                Not Saved
                            </span>
                        </div>
                    </div>

                    <div className="clp-header-actions">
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
                            onClick={() => navigate(returnUrl)}
                        >
                            Discard
                        </button>

                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                        <Check size={14} strokeWidth={2.5} />
                                        {loading ? "Saving..." : "Save"}
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                <main className="clp-workspace">
                    <div className="clp-container">
                        {error && (
                            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px" }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="clp-form-column">
                            {/* Section 01: Report Details */}
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Report Details</h2>
                                            <p className="clp-section-desc">Configure report name, source doctype, type, and options</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    <div className="clp-grid-2">
                                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    Report Name <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    className="clp-input"
                                                    name="report_name"
                                                    value={formData.report_name}
                                                    onChange={handleInputChange}
                                                    required
                                                />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    Ref DocType <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                <SearchableSelect
                                                    value={formData.ref_doctype}
                                                    onChange={(val) => setFormData((prev) => ({ ...prev, ref_doctype: val }))}
                                                    options={docTypeOptions}
                                                    placeholder="Select Ref DocType..."
                                                />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">Reference Report</label>
                                                <input
                                                    type="text"
                                                    className="clp-input"
                                                    name="reference_report"
                                                    value={formData.reference_report}
                                                    onChange={handleInputChange}
                                                />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">Module</label>
                                                <SearchableSelect
                                                    value={formData.module}
                                                    onChange={(val) => setFormData((prev) => ({ ...prev, module: val }))}
                                                    options={moduleOptions}
                                                    placeholder="Select Module..."
                                                />
                                            </div>
                                        </div>

                                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    Report Type <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                <select
                                                    className="clp-input"
                                                    name="report_type"
                                                    value={formData.report_type}
                                                    onChange={handleInputChange}
                                                >
                                                    <option value="Report Builder">Report Builder</option>
                                                    <option value="Query Report">Query Report</option>
                                                    <option value="Script Report">Script Report</option>
                                                    <option value="Custom Report">Custom Report</option>
                                                </select>
                                            </div>

                                            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                                {formData.report_type !== "Report Builder" && (
                                                    <ToggleSwitch
                                                        checked={formData.add_total_row}
                                                        onChange={(e) => setFormData((prev) => ({ ...prev, add_total_row: e.target.checked }))}
                                                        label="Add Total Row"
                                                    />
                                                )}
                                                <ToggleSwitch
                                                    checked={formData.disabled}
                                                    onChange={(e) => setFormData((prev) => ({ ...prev, disabled: e.target.checked }))}
                                                    label="Disabled"
                                                />
                                                <ToggleSwitch
                                                    checked={formData.prepared_report}
                                                    onChange={(e) => setFormData((prev) => ({ ...prev, prepared_report: e.target.checked }))}
                                                    label="Prepared Report"
                                                />
                                                <ToggleSwitch
                                                    checked={formData.add_translate_data}
                                                    onChange={(e) => setFormData((prev) => ({ ...prev, add_translate_data: e.target.checked }))}
                                                    label="Add Translate Data"
                                                />
                                            </div>

                                            {formData.prepared_report && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Timeout (In Seconds)</label>
                                                    <input
                                                        type="number"
                                                        className="clp-input"
                                                        name="timeout"
                                                        value={formData.timeout}
                                                        onChange={handleInputChange}
                                                    />
                                                    <span style={{ fontSize: "11.5px", color: "var(--clp-text-secondary, #64748b)", marginTop: "4px" }}>
                                                        Specify a custom timeout, default timeout is 1500 seconds
                                                    </span>
                                                </div>
                                            )}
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
                                                        <input type="checkbox" style={{ width: "15px", height: "15px", cursor: "pointer" }} />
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
                                                        <td colSpan={3 + roleCols.visibleColumns.length} style={{ textAlign: "center", padding: "28px", color: "var(--clp-text-secondary, #94a3b8)" }}>
                                                            No Data
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    roles.map((r, idx) => (
                                                        <tr key={r.id}>
                                                            <td style={{ textAlign: "center" }}>
                                                                <input type="checkbox" style={{ width: "15px", height: "15px", cursor: "pointer" }} />
                                                            </td>
                                                            <td style={{ textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>{idx + 1}</td>
                                                            {roleCols.visibleColumns.includes("role") && (
                                                                <td>
                                                                    <select
                                                                        className="clp-input"
                                                                        value={r.role}
                                                                        onChange={(e) => handleRoleChange(r.id, e.target.value)}
                                                                    >
                                                                        <option value="">Select Role...</option>
                                                                        {availableRoles.map((roleOpt) => (
                                                                            <option key={roleOpt} value={roleOpt}>{roleOpt}</option>
                                                                        ))}
                                                                    </select>
                                                                </td>
                                                            )}
                                                            <td style={{ textAlign: "center" }}>
                                                                <button
                                                                    type="button"
                                                                    className="rpt-row-action-btn danger"
                                                                    onClick={() => handleRemoveRoleRow(r.id)}
                                                                    title="Delete Row"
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
                                    <button type="button" className="rpt-add-row-btn" onClick={handleAddRoleRow}>
                                        <Plus size={14} /> Add Row
                                    </button>
                                </div>
                            </section>
                        </form>
                    </div>
                </main>

                <ReportBuilderModal
                    isOpen={isBuilderOpen}
                    onClose={() => setIsBuilderOpen(false)}
                    refDocType={formData.ref_doctype}
                    onSave={submitReportToBackend}
                />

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
                                    { fieldname: "report_name", label: "Report Name", fieldtype: "Data", reqd: 1, order: 1 },
                                    { fieldname: "ref_doctype", label: "Ref DocType", fieldtype: "Link", options: "DocType", reqd: 1, order: 2 },
                                    { fieldname: "report_type", label: "Report Type", fieldtype: "Select", reqd: 1, order: 3 },
                                    { fieldname: "module", label: "Module", fieldtype: "Select", order: 4 },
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
};

export default CreateReport;
