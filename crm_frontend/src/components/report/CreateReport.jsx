import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { useDoctypes } from "../doctypes/Doctypes";
import ReportBuilderModal from "./ReportBuilderModal";

const CreateReport = () => {
    const navigate = useNavigate();

    // Form State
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
    const [assignedTo, setAssignedTo] = useState("");
    const [isBuilderOpen, setIsBuilderOpen] = useState(false);
    const [tags, setTags] = useState([]);
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch Available DocTypes Dynamically
    const { doctypes: docTypeOptions } = useDoctypes();

    // Available Modules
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

    // Available Roles
    const [availableRoles, setAvailableRoles] = useState(["All"]);

    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/roles/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    // Filter out "All" if it already exists, then prepend it
                    const uniqueRoles = Array.from(new Set(data)).filter(r => r !== "All");
                    setAvailableRoles(["All", ...uniqueRoles]);
                }
            } catch (err) {
                console.error("Error fetching roles:", err);
            }
        };
        fetchRoles();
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
            alert("Report Name is required.");
            return;
        }
        if (!formData.ref_doctype.trim()) {
            alert("Ref DocType is required.");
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
            columns: columns || []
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
            alert("Report created successfully!");
            navigate(`/reports/${created.id}`);
        } catch (err) {
            console.error("Error creating report:", err);
            setError(err.message);
            alert(`Error: ${err.message}`);
        } finally {
            setLoading(false);
            setIsBuilderOpen(false);
        }
    };

    // Inline CSS using Sales Order Design System
    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    
    .so-shell {
      background: #f4f5fa;
      min-height: 100vh;
      font-family: 'DM Sans', sans-serif;
      display: flex;
      flex-direction: column;
    }
    
    .so-topbar {
      height: 60px;
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      padding: 0 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: sticky;
      top: 0;
      z-index: 40;
    }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-icon {
      width: 32px; height: 32px; background: #099268; border-radius: 8px;
      display: flex; align-items: center; justify-content: center; color: #fff;
    }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 700; color: #0f172a; }
    .so-badge-draft {
      background: #fff7ed; color: #c2410c; border: 1px solid #ffedd5;
      padding: 3px 9px; border-radius: 20px; font-size: 11.5px; font-weight: 600;
    }
    
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    
    .so-btn {
      height: 36px; padding: 0 16px; border-radius: 7px; font-size: 13px; font-weight: 600;
      cursor: pointer; border: none; display: flex; align-items: center; gap: 6px;
      transition: all 0.15s; font-family: 'DM Sans', sans-serif;
    }
    .so-btn-primary { background: #099268; color: #ffffff; }
    .so-btn-primary:hover { background: #087f5b; }
    .so-btn-secondary { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
    .so-btn-secondary:hover { background: #e2e8f0; }

    .so-body { display: flex; flex: 1; overflow: hidden; }
    .so-sidebar {
      width: 250px; background: #ffffff; border-right: 1px solid #e2e8f0;
      display: flex; flex-direction: column; flex-shrink: 0; padding-top: 16px;
    }

    .so-main { flex: 1; padding: 24px 32px; overflow-y: auto; }
    
    .so-card {
      background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px;
      padding: 20px 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 16px;
      overflow: visible;
    }
    .so-section-header {
      display: flex; align-items: center; gap: 10px;
      padding-bottom: 14px; margin-bottom: 18px;
      border-bottom: 1px solid #f1f5f9;
    }
    .so-section-badge {
      width: 24px; height: 24px; border-radius: 6px;
      background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe;
      font-size: 11px; font-weight: 700; display: inline-flex;
      align-items: center; justify-content: center; flex-shrink: 0;
    }
    .so-section-title {
      font-size: 14px; font-weight: 700; color: #0f172a; margin: 0;
    }
    
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11.5px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    
    .so-input, .so-select {
      height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px;
      font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b;
      background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s;
    }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    
    .so-checkbox-fg {
      display: flex; align-items: center; gap: 10px; margin-top: 4px; cursor: pointer;
    }
    .so-checkbox { width: 17px; height: 17px; accent-color: #099268; cursor: pointer; }
    .so-checkbox-label { font-size: 13px; font-weight: 600; color: #1e293b; cursor: pointer; }
    .so-help-text { font-size: 11.5px; color: #64748b; margin-top: 4px; }

    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-top: 8px; }
    .so-table { width: 100%; border-collapse: collapse; }
    .so-table th {
      background: #f8fafc; padding: 10px 14px; font-size: 11.5px; font-weight: 600;
      color: #475569; border-bottom: 1px solid #e2e8f0; text-align: left;
    }
    .so-table td { padding: 8px 14px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .so-table tr:last-child td { border-bottom: none; }
    
    .so-btn-ghost {
      background: #ffffff; border: 1px solid #cbd5e1; color: #334155; padding: 6px 16px;
      border-radius: 6px; font-size: 12.5px; font-weight: 600; cursor: pointer;
      transition: all 0.15s; font-family: 'DM Sans', sans-serif; margin-top: 12px;
      display: inline-block;
    }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #099268; color: #099268; }
    .del-btn {
      background: none; border: none; color: #ef4444; font-size: 16px; cursor: pointer;
      padding: 4px 8px; border-radius: 4px; transition: background 0.15s;
    }
    .del-btn:hover { background: #fef2f2; }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                {/* TOP BAR */}
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <div className="so-topbar-icon">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                            </svg>
                        </div>
                        <span className="so-topbar-title">
                            New Report
                            <span className="so-badge-draft" style={{ marginLeft: 8 }}>Not Saved</span>
                        </span>
                    </div>

                    <div className="so-topbar-right">
                        <button type="button" className="so-btn so-btn-secondary" onClick={() => navigate("/reports")}>
                            Cancel
                        </button>
                        <button type="button" className="so-btn so-btn-primary" onClick={handleSubmit} disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>

                {/* body */}
                <div className="so-body">


                    {/* MAIN FORM */}
                    <main className="so-main">
                        {error && (
                            <div style={{ background: "#fef2f2", color: "#b91c1c", padding: "12px 16px", borderRadius: 8, marginBottom: 16 }}>
                                {error}
                            </div>
                        )}

                        {/* SECTION 01: REPORT DETAILS */}
                        <div className="so-card">
                            <div className="so-section-header">
                                <span className="so-section-badge">01</span>
                                <h3 className="so-section-title">Report Details</h3>
                            </div>
                            {/* TOP TWO COLUMNS */}
                            <div className="so-two-col">
                                {/* LEFT COLUMN */}
                                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                    <div className="so-fg">
                                        <label className="so-label">
                                            Report Name <span className="so-star">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="so-input"
                                            name="report_name"
                                            value={formData.report_name}
                                            onChange={handleInputChange}
                                            placeholder=""
                                            required
                                        />
                                    </div>

                                    <div className="so-fg">
                                        <label className="so-label">
                                            Ref DocType <span className="so-star">*</span>
                                        </label>
                                        <select
                                            className="so-select"
                                            name="ref_doctype"
                                            value={formData.ref_doctype}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="" disabled>Select Ref DocType...</option>
                                            {docTypeOptions.map((dt) => (
                                                <option key={dt} value={dt}>{dt}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="so-fg">
                                        <label className="so-label">Reference Report</label>
                                        <input
                                            type="text"
                                            className="so-input"
                                            name="reference_report"
                                            value={formData.reference_report}
                                            onChange={handleInputChange}
                                            placeholder=""
                                        />
                                    </div>


                                    <div className="so-fg">
                                        <label className="so-label">Module</label>
                                        <select
                                            className="so-select"
                                            name="module"
                                            value={formData.module}
                                            onChange={handleInputChange}
                                        >
                                            <option value="">Select Module...</option>
                                            {moduleOptions.map((m) => (
                                                <option key={m} value={m}>{m}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* RIGHT COLUMN */}
                                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                    <div className="so-fg">
                                        <label className="so-label">
                                            Report Type <span className="so-star">*</span>
                                        </label>
                                        <select
                                            className="so-select"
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

                                    <div className="so-fg" style={{ gap: "10px", marginTop: "2px" }}>
                                        {formData.report_type !== "Report Builder" && (
                                            <div className="so-checkbox-fg">
                                                <input
                                                    type="checkbox"
                                                    id="add_total_row"
                                                    className="so-checkbox"
                                                    name="add_total_row"
                                                    checked={formData.add_total_row}
                                                    onChange={handleInputChange}
                                                />
                                                <label htmlFor="add_total_row" className="so-checkbox-label">Add Total Row</label>
                                            </div>
                                        )}

                                        <div className="so-checkbox-fg">
                                            <input
                                                type="checkbox"
                                                id="disabled"
                                                className="so-checkbox"
                                                name="disabled"
                                                checked={formData.disabled}
                                                onChange={handleInputChange}
                                            />
                                            <label htmlFor="disabled" className="so-checkbox-label">Disabled</label>
                                        </div>

                                        <div className="so-checkbox-fg">
                                            <input
                                                type="checkbox"
                                                id="prepared_report"
                                                className="so-checkbox"
                                                name="prepared_report"
                                                checked={formData.prepared_report}
                                                onChange={handleInputChange}
                                            />
                                            <label htmlFor="prepared_report" className="so-checkbox-label">Prepared Report</label>
                                        </div>

                                        <div className="so-checkbox-fg">
                                            <input
                                                type="checkbox"
                                                id="add_translate_data"
                                                className="so-checkbox"
                                                name="add_translate_data"
                                                checked={formData.add_translate_data}
                                                onChange={handleInputChange}
                                            />
                                            <label htmlFor="add_translate_data" className="so-checkbox-label">Add Translate Data</label>
                                        </div>
                                    </div>

                                    {formData.prepared_report && (
                                        <div className="so-fg">
                                            <label className="so-label">Timeout (In Seconds)</label>
                                            <input
                                                type="number"
                                                className="so-input"
                                                name="timeout"
                                                value={formData.timeout}
                                                onChange={handleInputChange}
                                                placeholder=""
                                            />
                                            <div className="so-help-text">
                                                Specify a custom timeout, default timeout is 1500 seconds
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* SECTION 02: ROLES */}
                        <div className="so-card">
                            <div className="so-section-header">
                                <span className="so-section-badge">02</span>
                                <h3 className="so-section-title">Roles</h3>
                            </div>

                            {/* ROLES TABLE SECTION */}
                            <div className="so-fg">

                                <div className="so-table-wrap">
                                    <table className="so-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: "40px", textAlign: "center" }}>
                                                    <input type="checkbox" style={{ cursor: "pointer" }} />
                                                </th>
                                                <th style={{ width: "60px", textAlign: "center" }}>No.</th>
                                                <th>Role</th>
                                                <th style={{ width: "80px", textAlign: "center" }}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {roles.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" style={{ textAlign: "center", padding: "32px", color: "#94a3b8" }}>
                                                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                                                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5">
                                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                                                <polyline points="14 2 14 8 20 8"></polyline>
                                                            </svg>
                                                            <span>No Data</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : (
                                                roles.map((r, idx) => (
                                                    <tr key={r.id}>
                                                        <td style={{ textAlign: "center" }}>
                                                            <input type="checkbox" style={{ cursor: "pointer" }} />
                                                        </td>
                                                        <td style={{ textAlign: "center", color: "#64748b" }}>{idx + 1}</td>
                                                        <td>
                                                            <select
                                                                className="so-select"
                                                                value={r.role}
                                                                onChange={(e) => handleRoleChange(r.id, e.target.value)}
                                                            >
                                                                <option value="">Select Role...</option>
                                                                {availableRoles.map((roleOpt) => (
                                                                    <option key={roleOpt} value={roleOpt}>{roleOpt}</option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td style={{ textAlign: "center" }}>
                                                            <button
                                                                type="button"
                                                                className="del-btn"
                                                                onClick={() => handleRemoveRoleRow(r.id)}
                                                                title="Delete Row"
                                                            >
                                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <polyline points="3 6 5 6 21 6"></polyline>
                                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                    <line x1="10" y1="11" x2="10" y2="17"></line>
                                                                    <line x1="14" y1="11" x2="14" y2="17"></line>
                                                                </svg>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                    <div style={{ padding: "8px 16px" }}>
                                        <button type="button" className="so-btn-ghost" onClick={handleAddRoleRow}>
                                            Add Row
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
            {/* Drag and Drop Builder Modal */}
            <ReportBuilderModal
                isOpen={isBuilderOpen}
                onClose={() => setIsBuilderOpen(false)}
                refDocType={formData.ref_doctype}
                onSave={submitReportToBackend}
            />x
        </>
    );
};

export default CreateReport;


