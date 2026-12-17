import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { MoreVertical, Settings, Check, Plus, Trash2, Eye, Loader2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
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

const DetailsReport = () => {
    const { id } = useParams();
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
        doc_status: "Submitted",
    });

    const [roles, setRoles] = useState([]);
    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState([]);
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [isBuilderOpen, setIsBuilderOpen] = useState(false);
    const [columns, setColumns] = useState([]);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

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
        fetchReportDetails();
    }, [id]);

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const fetchReportDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/${id}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (!res.ok) throw new Error("Report not found");
            const data = await res.json();
            setFormData({
                report_name: data.report_name || "",
                report_type: data.report_type || "Report Builder",
                ref_doctype: data.ref_doctype || "",
                reference_report: data.reference_report || "",
                is_standard: data.is_standard || "No",
                module: data.module || "",
                add_total_row: Boolean(data.add_total_row),
                disabled: Boolean(data.disabled),
                prepared_report: Boolean(data.prepared_report),
                add_translate_data: Boolean(data.add_translate_data),
                timeout: data.timeout || 1500,
                doc_status: data.doc_status || "Submitted",
            });
            if (data.roles) setRoles(data.roles.map((r, i) => ({ id: i, role: r.role })));
            setAssignedTo(data.assigned_to || "");
            if (data.tags) {
                setTags(data.tags.split(",").map((t) => t.trim()).filter(Boolean));
            }
            if (data.columns) {
                setColumns(data.columns);
            }
        } catch (err) {
            console.error("Error fetching report details:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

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

    const handleRemoveRoleRow = (roleId) => {
        setRoles((prev) => prev.filter((r) => r.id !== roleId));
    };

    const handleRoleChange = (roleId, newRole) => {
        setRoles((prev) =>
            prev.map((r) => (r.id === roleId ? { ...r, role: newRole } : r))
        );
    };

    const handleUpdate = async () => {
        if (!formData.report_name.trim()) {
            setError("Report Name is required.");
            return;
        }
        if (!formData.ref_doctype.trim()) {
            setError("Ref DocType is required.");
            return;
        }

        setSaving(true);
        setError(null);
        const payload = {
            ...formData,
            timeout: Number(formData.timeout) || 1500,
            assigned_to: assignedTo,
            tags: tags.join(", "),
            roles: roles.map((r) => ({ role: r.role })),
            filters: [],
            columns: columns,
        };

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token ? `Bearer ${token}` : "",
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.detail || "Failed to update report");
            }

            navigate(returnUrl);
        } catch (err) {
            console.error("Error updating report:", err);
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this report?")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/${id}`, {
                method: "DELETE",
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (!res.ok) throw new Error("Failed to delete report");
            navigate(returnUrl);
        } catch (err) {
            console.error("Error deleting report:", err);
            setError(err.message);
        }
    };

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", gap: "10px", color: "#64748b" }}>
                <Loader2 className="animate-spin" size={20} color="#2563eb" /> Loading report details...
            </div>
        );
    }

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
                            <h1 className="clp-title">{formData.report_name || `Report #${id}`}</h1>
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
                            onClick={() => navigate(`/reports/view/${formData.report_name}`)}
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
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className="clp-more-dropdown-item"
                                        style={{ color: "#ef4444" }}
                                        onClick={() => {
                                            setMenuOpen(false);
                                            handleDelete();
                                        }}
                                    >
                                        <Trash2 size={14} />
                                        <span>Delete</span>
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
                            onClick={handleUpdate}
                            disabled={saving}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                        <Check size={14} strokeWidth={2.5} />
                                        {saving ? "Saving..." : "Save"}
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

                        <div className="clp-form-column">
                            {/* Section 01: Report Details */}
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Report Details</h2>
                                            <p className="clp-section-desc">Configure source doctype, report type, and execution options</p>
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
                                                <input
                                                    type="text"
                                                    className="clp-input"
                                                    name="ref_doctype"
                                                    value={formData.report_name === "Stock Balance" ? "Stock Ledger Entry" : (formData.ref_doctype || "")}
                                                    readOnly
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
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                    <label className="clp-label">
                                                        Report Type <span style={{ color: "#ef4444" }}>*</span>
                                                    </label>
                                                    {formData.report_type === "Report Builder" && formData.ref_doctype && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setIsBuilderOpen(true)}
                                                            className="clp-btn clp-btn-secondary"
                                                            style={{ height: "26px", fontSize: "11.5px", padding: "0 10px" }}
                                                        >
                                                            Edit Columns
                                                        </button>
                                                    )}
                                                </div>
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
                        </div>
                    </div>
                </main>

                <ReportBuilderModal
                    isOpen={isBuilderOpen}
                    onClose={() => setIsBuilderOpen(false)}
                    refDocType={formData.ref_doctype}
                    initialColumns={columns}
                    onSave={({ columns: newColumns }) => {
                        setColumns(newColumns);
                        setIsBuilderOpen(false);

                        const payload = {
                            ...formData,
                            timeout: Number(formData.timeout) || 1500,
                            assigned_to: assignedTo,
                            tags: tags.join(", "),
                            roles: roles.map((r) => ({ role: r.role })),
                            filters: [],
                            columns: newColumns,
                        };

                        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                        fetch(`${API_BASE_URL}/reports/${id}`, {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: token ? `Bearer ${token}` : "",
                            },
                            body: JSON.stringify(payload),
                        })
                            .then((res) => {
                                if (!res.ok) throw new Error("Failed to auto-save columns");
                            })
                            .catch((err) => {
                                console.error("Auto-save failed:", err);
                                alert("Columns applied, but auto-save failed. Please click 'Update' to save.");
                            });
                    }}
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

export default DetailsReport;
