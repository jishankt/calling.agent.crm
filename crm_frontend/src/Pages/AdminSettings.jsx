import "../styles/clp-theme.css";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, Plus, Trash2, ChevronDown } from "lucide-react";
import { API_BASE_URL } from "../config";
import DocFieldsBuilder from "../components/Admin/DocFieldsBuilder";

const adminSettingsCss = `
  .ma-page {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .ma-container {
    padding: 20px 24px;
    color: var(--clp-text-primary, #0f172a);
    display: flex;
    flex-direction: column;
    gap: 14px;
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }
  .ma-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .ma-page-title {
    font-family: var(--clp-font-family, 'Inter', sans-serif) !important;
    font-size: 16px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .ma-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .ma-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .ma-rect-control {
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px !important;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-primary, #334155);
    cursor: pointer;
    outline: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  .ma-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .ma-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .ma-page .primary-btn-3d,
  .ma-page .primary-btn-3d .button-outer,
  .ma-page .primary-btn-3d .button-inner,
  .ma-page .uiverse-back-btn,
  .ma-page .uiverse-back-btn .green-box {
    border-radius: 6px !important;
  }
  .ma-cancel-btn {
    height: 30px;
    padding: 0 12px;
    border-radius: 6px !important;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #b91c1c;
    box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
    transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .ma-cancel-btn:hover {
    background: #b91c1c;
    border-color: #991b1b;
    box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
  }
  .ma-body {
    flex: 1;
    display: flex;
    gap: 20px;
    min-height: 0;
    overflow: hidden;
  }
  .ma-left-pane {
    width: 340px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-height: 0;
    flex-shrink: 0;
  }
  .ma-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03);
    overflow: hidden;
  }
  .ma-card-header {
    padding: 14px 16px;
    background: var(--clp-card-subtle, #f8fafc);
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
  }
  .ma-input {
    padding: 8px 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    outline: none;
    font-size: 13px;
  }
  .ma-input:focus {
    border-color: var(--clp-border-focus, #2563eb);
  }
  .ma-avatar-badge {
    width: 34px;
    height: 34px;
    border-radius: 6px !important;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 14px;
    flex-shrink: 0;
  }
  .ma-delete-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px !important;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .ma-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .ma-right-pane {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .ma-empty-card {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--clp-text-secondary, #64748b);
    background: var(--clp-card-bg, #ffffff);
    border-radius: 6px !important;
    border: 1px dashed var(--clp-input-border, #cbd5e1);
  }
`;

const AdminSettings = () => {
    const navigate = useNavigate();
    const [modules, setModules] = useState([]);
    const [doctypes, setDoctypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDocType, setSelectedDocType] = useState(null);

    const [showDocTypeForm, setShowDocTypeForm] = useState(false);
    const [newDocType, setNewDocType] = useState({ name: "", module_id: "" });

    const [isModulesExpanded, setIsModulesExpanded] = useState(false);
    const [isDocTypesExpanded, setIsDocTypesExpanded] = useState(false);

    const fetchData = () => {
        setLoading(true);
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        Promise.all([
            fetch(`${API_BASE_URL}/modules/`, { headers }).then((r) => r.json()),
            fetch(`${API_BASE_URL}/doctypes/`, { headers })
                .then((r) => r.json())
                .catch(() => []),
        ])
            .then(([mods, docs]) => {
                setModules(Array.isArray(mods) ? mods : []);
                setDoctypes(Array.isArray(docs) ? docs : []);
                setLoading(false);
            })
            .catch(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateDocType = (e) => {
        e.preventDefault();
        const payload = {
            ...newDocType,
            name: newDocType.name,
            label: newDocType.name,
            table_name: newDocType.name.toLowerCase().replace(/\s+/g, "_"),
        };

        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        fetch(`${API_BASE_URL}/doctypes/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: JSON.stringify(payload),
        })
            .then((res) => res.json())
            .then(() => {
                setNewDocType({ name: "", module_id: "" });
                setShowDocTypeForm(false);
                fetchData();
            });
    };

    const handleDeleteModule = async (moduleId, moduleName) => {
        if (!window.confirm(`Are you sure you want to delete the module "${moduleName}"?`)) return;
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const res = await fetch(`${API_BASE_URL}/modules/${moduleId}`, { method: "DELETE", headers });
            const data = await res.json();
            if (!res.ok) {
                alert(data.detail || "Failed to delete module.");
            } else {
                fetchData();
            }
        } catch {
            alert("An error occurred while deleting the module.");
        }
    };

    const handleDeleteDocType = async (doctypeId, doctypeName) => {
        if (
            !window.confirm(
                `WARNING: Deleting "${doctypeName}" will also permanently delete ALL records and fields associated with it.\n\nAre you absolutely sure?`
            )
        ) {
            return;
        }
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const res = await fetch(`${API_BASE_URL}/doctypes/${doctypeId}`, { method: "DELETE", headers });
            const data = await res.json();
            if (!res.ok) {
                alert(data.detail || "Failed to delete DocType.");
            } else {
                if (selectedDocType?.id === doctypeId) setSelectedDocType(null);
                fetchData();
            }
        } catch {
            alert("An error occurred while deleting the DocType.");
        }
    };

    return (
        <>
            <style>{adminSettingsCss}</style>
            <div className="clp-page ma-page">
                {/* ── STICKY PAGE TOP HEADER (Matching CreateJournalEntry) ── */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate(-1)}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 1024 1024"
                                    className="back-arrow-icon"
                                >
                                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <div className="clp-title-row">
                                <h1 className="ma-page-title">Metadata Admin</h1>
                            </div>
                            <span className="ma-page-subtitle">Manage CRM structure.</span>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <button
                            type="button"
                            className="ma-rect-control ma-icon-btn"
                            onClick={fetchData}
                            title="Refresh"
                        >
                            <RefreshCw size={15} />
                        </button>
                        <button
                            type="button"
                            className="ma-rect-control"
                            onClick={() => navigate("/modules")}
                        >
                            Manage Modules
                        </button>
                        {showDocTypeForm ? (
                            <button
                                type="button"
                                className="ma-cancel-btn"
                                onClick={() => setShowDocTypeForm(false)}
                            >
                                Cancel
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="primary-btn-3d"
                                onClick={() => {
                                    setShowDocTypeForm(true);
                                    setIsDocTypesExpanded(true);
                                }}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                            <Plus size={14} strokeWidth={2.5} />
                                            Add DocType
                                        </span>
                                    </div>
                                </div>
                            </button>
                        )}
                    </div>
                </header>

                <div className="ma-container">

                <div className="ma-body">
                    {/* LEFT PANE: List of DocTypes & Modules */}
                    <div className="ma-left-pane">
                        {/* Modules Card */}
                        <div className="ma-card">
                            <div
                                className="ma-card-header"
                                style={{ borderBottom: isModulesExpanded ? "1px solid var(--clp-border, #e2e8f0)" : "none" }}
                                onClick={() => setIsModulesExpanded(!isModulesExpanded)}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>
                                        Modules ({modules.length})
                                    </h3>
                                    <ChevronDown
                                        size={15}
                                        style={{
                                            transform: isModulesExpanded ? "rotate(180deg)" : "rotate(0deg)",
                                            transition: "transform 0.2s",
                                            color: "var(--clp-text-secondary, #64748b)",
                                        }}
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="ma-rect-control"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate("/modules");
                                    }}
                                >
                                    Manage
                                </button>
                            </div>

                            {isModulesExpanded && (
                                <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: "6px", maxHeight: "170px", overflowY: "auto" }}>
                                    {modules.map((m) => (
                                        <div
                                            key={m.id}
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                fontSize: "13px",
                                                color: "var(--clp-text-primary, #334155)",
                                                padding: "6px 10px",
                                                background: "var(--clp-card-subtle, #f8fafc)",
                                                borderRadius: "6px",
                                                border: "1px solid var(--clp-border-subtle, #f1f5f9)",
                                            }}
                                        >
                                            <span style={{ fontWeight: 500 }}>{m.name}</span>
                                            {!m.is_system && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteModule(m.id, m.name)}
                                                    className="ma-delete-btn"
                                                    title="Delete Custom Module"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* DocType List & Creation */}
                        <div className="ma-card" style={{ flex: isDocTypesExpanded ? 1 : "none", display: "flex", flexDirection: "column", minHeight: 0 }}>
                            <div
                                className="ma-card-header"
                                style={{ borderBottom: isDocTypesExpanded ? "1px solid var(--clp-border, #e2e8f0)" : "none" }}
                                onClick={() => setIsDocTypesExpanded(!isDocTypesExpanded)}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 700 }}>
                                        DocTypes ({doctypes.length})
                                    </h3>
                                    <ChevronDown
                                        size={15}
                                        style={{
                                            transform: isDocTypesExpanded ? "rotate(180deg)" : "rotate(0deg)",
                                            transition: "transform 0.2s",
                                            color: "var(--clp-text-secondary, #64748b)",
                                        }}
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="ma-rect-control"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowDocTypeForm(!showDocTypeForm);
                                        setIsDocTypesExpanded(true);
                                    }}
                                >
                                    {showDocTypeForm ? "Cancel" : "+ Add"}
                                </button>
                            </div>

                            {isDocTypesExpanded && (
                                <>
                                    {showDocTypeForm && (
                                        <form
                                            onSubmit={handleCreateDocType}
                                            style={{
                                                padding: "14px",
                                                background: "var(--clp-card-subtle, #f8fafc)",
                                                borderBottom: "1px solid var(--clp-border, #e2e8f0)",
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "10px",
                                            }}
                                        >
                                            <input
                                                required
                                                className="ma-input"
                                                value={newDocType.name}
                                                onChange={(e) => setNewDocType({ ...newDocType, name: e.target.value })}
                                                placeholder="DocType Name (e.g. Lead)"
                                            />
                                            <select
                                                required
                                                className="ma-input"
                                                value={newDocType.module_id}
                                                onChange={(e) => setNewDocType({ ...newDocType, module_id: e.target.value })}
                                            >
                                                <option value="">-- Select Module --</option>
                                                {modules.map((m) => (
                                                    <option key={m.id} value={m.id}>
                                                        {m.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                type="submit"
                                                style={{
                                                    background: "var(--clp-primary, #2563eb)",
                                                    color: "white",
                                                    padding: "8px",
                                                    border: "none",
                                                    borderRadius: "6px",
                                                    cursor: "pointer",
                                                    fontWeight: 600,
                                                    fontSize: "13px",
                                                }}
                                            >
                                                Create DocType
                                            </button>
                                        </form>
                                    )}

                                    <div style={{ overflowY: "auto", flex: 1 }}>
                                        {loading ? (
                                            <div style={{ padding: "24px", color: "var(--clp-text-secondary)", textAlign: "center", fontSize: "13px" }}>
                                                Loading DocTypes...
                                            </div>
                                        ) : doctypes.length === 0 ? (
                                            <div style={{ padding: "24px", color: "var(--clp-text-secondary)", textAlign: "center", fontSize: "13px" }}>
                                                No DocTypes found.
                                            </div>
                                        ) : (
                                            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                                                {doctypes.map((dt) => {
                                                    const mod = modules.find((m) => m.id === dt.module_id);
                                                    const isSel = selectedDocType?.id === dt.id;
                                                    return (
                                                        <li
                                                            key={dt.id}
                                                            onClick={() => setSelectedDocType(dt)}
                                                            style={{
                                                                padding: "12px 16px",
                                                                cursor: "pointer",
                                                                borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                                                                background: isSel ? "var(--clp-primary-tint, #eff6ff)" : "transparent",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "12px",
                                                                transition: "background 0.15s",
                                                            }}
                                                        >
                                                            <div
                                                                className="ma-avatar-badge"
                                                                style={{
                                                                    background: isSel ? "var(--clp-primary, #2563eb)" : "var(--clp-card-subtle, #e2e8f0)",
                                                                    color: isSel ? "#ffffff" : "var(--clp-text-secondary, #64748b)",
                                                                }}
                                                            >
                                                                {dt.name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                                <div
                                                                    style={{
                                                                        fontWeight: 600,
                                                                        color: isSel ? "var(--clp-primary, #2563eb)" : "var(--clp-text-primary, #1e293b)",
                                                                        fontSize: "13.5px",
                                                                        overflow: "hidden",
                                                                        textOverflow: "ellipsis",
                                                                        whiteSpace: "nowrap",
                                                                    }}
                                                                >
                                                                    {dt.name}
                                                                </div>
                                                                <div style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)", marginTop: "2px" }}>
                                                                    Module: {mod ? mod.name : "Unknown"}
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteDocType(dt.id, dt.name);
                                                                }}
                                                                className="ma-delete-btn"
                                                                title="Delete DocType"
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* RIGHT PANE: Field Builder */}
                    <div className="ma-right-pane">
                        {selectedDocType ? (
                            <DocFieldsBuilder doctype={selectedDocType} />
                        ) : (
                            <div className="ma-empty-card">
                                <div style={{ textAlign: "center", maxWidth: "320px" }}>
                                    <svg
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        width="48"
                                        style={{ marginBottom: "14px", opacity: 0.5, color: "#94a3b8" }}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                                        />
                                    </svg>
                                    <p style={{ fontSize: "16px", fontWeight: 600, color: "var(--clp-text-primary, #475569)", marginBottom: "6px", fontFamily: "'Sora', sans-serif" }}>
                                        Select a DocType
                                    </p>
                                    <p style={{ fontSize: "13.5px", lineHeight: "1.5" }}>
                                        Choose a DocType from the left panel to start configuring its Dynamic fields.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                </div>
            </div>
        </>
    );
};

export default AdminSettings;
