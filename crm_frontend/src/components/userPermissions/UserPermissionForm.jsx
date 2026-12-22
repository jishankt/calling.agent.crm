import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    MoreVertical,
    Check,
    Trash2,
    Info,
    Shield,
    ExternalLink,
    List,
} from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import { API_BASE_URL } from "../../config";

const userPermFormCss = `
  .clp-up-page {
    height: calc(100vh - 64px) !important;
  }
  .clp-up-page .clp-status-pill,
  .clp-up-page .clp-btn,
  .clp-up-page .clp-more-menu-btn,
  .clp-up-page .primary-btn-3d,
  .clp-up-page .primary-btn-3d .button-outer,
  .clp-up-page .primary-btn-3d .button-inner,
  .clp-up-page .clp-input,
  .clp-up-page .clp-section-card,
  .clp-up-page .clp-section-number-badge,
  .clp-up-page .uiverse-back-btn {
    border-radius: 6px !important;
  }
  .clp-up-page .clp-status-dot {
    border-radius: 2px !important;
  }
  .clp-up-page .clp-switch-track {
    border-radius: 6px !important;
  }
  .clp-up-page .clp-switch-thumb {
    border-radius: 4px !important;
  }
  .clp-up-page .clp-section-card {
    overflow: visible !important;
  }
  .clp-up-checkbox-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-subtle, #f8fafc);
    transition: border-color 0.15s ease;
  }
  .clp-up-checkbox-card:hover {
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .clp-up-link-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: transparent;
    border: none;
    color: #2563eb;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    padding: 0;
  }
  .clp-up-link-btn:hover {
    text-decoration: underline;
  }
`;

const DOCTYPE_ROUTES = {
    Company: { list: "/companies", create: "/companies/new" },
    Customer: { list: "/customers", create: "/customers/new" },
    Supplier: { list: "/suppliers", create: "/suppliers/new" },
    Lead: { list: "/leadlist", create: "/lead/new" },
    Opportunity: { list: "/opportunity", create: "/opportunities/new" },
    Quotation: { list: "/quotations", create: "/quotations/new" },
    SalesOrder: { list: "/sales-orders", create: "/sales-orders/new" },
    SalesInvoice: { list: "/sales-invoices", create: "/sales-invoices/new" },
    PurchaseOrder: { list: "/purchase-orders", create: "/purchase-orders/new" },
    PurchaseInvoice: { list: "/purchase-invoices", create: "/purchase-invoices/new" },
    PurchaseReceipt: { list: "/purchase-receipts", create: "/purchase-receipts/new" },
    DeliveryNote: { list: "/delivery-notes", create: "/delivery-notes/new" },
    Item: { list: "/items", create: "/items/new" },
    Warehouse: { list: "/warehouses", create: "/warehouses/new" },
    Territory: { list: "/territories", create: "/territories/new" },
    CostCenter: { list: "/cost-centers", create: "/cost-centers/new" },
    Department: { list: "/departments", create: "/departments/new" },
    Project: { list: "/projects", create: "/projects/new" },
    Brand: { list: "/brands", create: "/brands/new" },
    PriceList: { list: "/price-lists", create: "/price-lists/new" },
    User: { list: "/users", create: "/users" },
    Role: { list: "/roles", create: "/roles/new" },
    DashboardChart: { list: "/dashboard-charts", create: "/dashboard-charts/new" },
    UserPermission: { list: "/user-permissions", create: "/user-permissions/new" },
};

function getDocTypeRoute(doctype, kind = "list") {
    if (!doctype) return null;
    const direct = DOCTYPE_ROUTES[doctype] || DOCTYPE_ROUTES[doctype.replace(/\s+/g, "")];
    if (direct) return direct[kind] || direct.list;
    const slug = doctype.replace(/\s+/g, "").toLowerCase();
    return `/app/Dynamic/${slug}`;
}

export default function UserPermissionForm() {
    const { id } = useParams();
    const isNew = !id || id === "new";
    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [isDirty, setIsDirty] = useState(isNew);
    const [menuOpen, setMenuOpen] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [users, setUsers] = useState([]);
    const [doctypes, setDoctypes] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [forValueOptions, setForValueOptions] = useState([]);

    const [formData, setFormData] = useState({
        user: "",
        allow: "",
        for_value: "",
        is_default: false,
        apply_to_all_doctypes: true,
        applicable_for: "",
        hide_descendants: false,
    });

    const authHeaders = () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        return {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };
    };

    useEffect(() => {
        const onClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", onClickOutside);
        return () => document.removeEventListener("mousedown", onClickOutside);
    }, []);

    // Load lookups (Users, DocTypes, Companies) and record if editing
    useEffect(() => {
        let active = true;
        const loadInitial = async () => {
            try {
                const headers = authHeaders();
                const [usrRes, dtRes, compRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/users`, { headers }),
                    fetch(`${API_BASE_URL}/user-permissions/doctypes`, { headers }),
                    fetch(`${API_BASE_URL}/companies`, { headers }),
                ]);

                let loadedUsers = [];
                if (usrRes.ok) {
                    const uData = await usrRes.json();
                    loadedUsers = Array.isArray(uData) ? uData : uData?.users || uData?.data || [];
                    if (active) setUsers(loadedUsers);
                }

                if (dtRes.ok) {
                    const dtData = await dtRes.json();
                    if (active) setDoctypes(Array.isArray(dtData?.doctypes) ? dtData.doctypes : []);
                }

                let loadedCompanies = [];
                if (compRes.ok) {
                    const cData = await compRes.json();
                    loadedCompanies = Array.isArray(cData) ? cData : cData?.data || cData?.companies || [];
                    if (active) setCompanies(loadedCompanies);
                }

                if (!isNew) {
                    const res = await fetch(`${API_BASE_URL}/user-permissions/${id}`, { headers });
                    if (!res.ok) {
                        const errData = await res.json().catch(() => ({}));
                        if (active) setError(errData.detail || "Failed to load User Permission.");
                    } else {
                        const data = await res.json();
                        if (active) {
                            setFormData({
                                user: data.user || "",
                                allow: data.allow || "Company",
                                for_value: data.for_value || "",
                                is_default: !!data.is_default,
                                apply_to_all_doctypes: data.apply_to_all_doctypes !== false,
                                applicable_for: data.applicable_for || "",
                                hide_descendants: !!data.hide_descendants,
                            });
                            setIsDirty(false);
                        }
                    }
                }
            } catch {
                if (active) setError("Network error while loading User Permission.");
            } finally {
                if (active) setLoading(false);
            }
        };
        loadInitial();
        return () => {
            active = false;
        };
    }, [id, isNew]);

    // Load dynamic For Value options whenever Allow DocType changes
    useEffect(() => {
        let active = true;
        const loadValues = async () => {
            if (!formData.allow) {
                setForValueOptions([]);
                return;
            }
            try {
                const res = await fetch(
                    `${API_BASE_URL}/user-permissions/for-values/${encodeURIComponent(formData.allow)}`,
                    { headers: authHeaders() }
                );
                if (res.ok && active) {
                    const data = await res.json();
                    const opts = Array.isArray(data?.options) ? data.options : [];
                    setForValueOptions(opts);
                    // Also auto-fill if Allow is Company and only 1 company exists
                    if (
                        isNew &&
                        formData.allow === "Company" &&
                        !formData.for_value &&
                        opts.length === 1
                    ) {
                        setFormData((prev) => ({ ...prev, for_value: opts[0].value }));
                    }
                } else if (active) {
                    setForValueOptions([]);
                }
            } catch {
                if (active) setForValueOptions([]);
            }
        };
        loadValues();
        return () => {
            active = false;
        };
    }, [formData.allow]);

    const updateField = (field, value) => {
        setFormData((prev) => {
            const next = { ...prev, [field]: value };
            if (field === "allow") {
                next.for_value = "";
                if (value === "Company" && companies.length === 1) {
                    const singleComp = companies[0]?.company_name || companies[0]?.name || "";
                    if (singleComp) next.for_value = singleComp;
                }
            }
            if (field === "apply_to_all_doctypes" && value === true) {
                next.applicable_for = "";
            }
            return next;
        });
        setIsDirty(true);
    };

    const handleGoBack = () => {
        navigate("/user-permissions");
    };

    const handleSave = async () => {
        setError("");
        setSuccess("");
        if (!formData.user?.trim() || !formData.allow?.trim() || !formData.for_value?.trim()) {
            setError("User, Allow DocType, and For Value are required.");
            return;
        }
        if (!formData.apply_to_all_doctypes && !formData.applicable_for?.trim()) {
            setError("Applicable For DocType is required when 'Apply to All DocTypes' is unchecked.");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                ...formData,
                applicable_for: formData.apply_to_all_doctypes ? null : formData.applicable_for,
            };
            const url = isNew
                ? `${API_BASE_URL}/user-permissions`
                : `${API_BASE_URL}/user-permissions/${id}`;
            const method = isNew ? "POST" : "PUT";

            const res = await fetch(url, {
                method,
                headers: authHeaders(),
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.detail || "Failed to save User Permission.");
                return;
            }

            setIsDirty(false);
            setSuccess(isNew ? "User Permission created successfully." : "User Permission updated successfully.");
            if (isNew && data?.id) {
                navigate(`/user-permissions/${data.id}`, { replace: true });
            }
        } catch {
            setError("Network error while saving User Permission.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setMenuOpen(false);
        if (!window.confirm(`Delete User Permission UP-${id}?`)) return;
        try {
            const res = await fetch(`${API_BASE_URL}/user-permissions/${id}`, {
                method: "DELETE",
                headers: authHeaders(),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                setError(err.detail || "Failed to delete User Permission.");
                return;
            }
            navigate("/user-permissions");
        } catch {
            setError("Network error while deleting User Permission.");
        }
    };

    if (loading) {
        return (
            <div className="clp-page clp-up-page" style={{ alignItems: "center", justifyContent: "center" }}>
                <div style={{ color: "var(--clp-text-secondary)", fontSize: "14px" }}>
                    Loading User Permission...
                </div>
            </div>
        );
    }

    const userOptions = users.map((u) => ({
        value: u.email,
        label: u.first_name ? `${u.first_name} (${u.email})` : u.email,
    }));
    const doctypeOptions = doctypes.map((dt) => ({ value: dt, label: dt }));

    // Ensure current custom for_value is selectable if not in options
    const valueOptions = [...forValueOptions];
    if (formData.for_value && !valueOptions.some((o) => o.value === formData.for_value)) {
        valueOptions.unshift({ value: formData.for_value, label: formData.for_value });
    }

    return (
        <>
            <style>{userPermFormCss}</style>
            <div className="clp-page clp-up-page">
                {/* Sticky Top Header (Matching BrandForm) */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={handleGoBack}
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

                        <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 }}>
                            <div className="clp-title-row">
                                <h1 className="clp-title">
                                    {isNew ? "Create User Permission" : `UP-${id} · ${formData.user || "User Permission"}`}
                                </h1>
                                {(isNew || isDirty) && (
                                    <span className="clp-status-pill">
                                        <span className="clp-status-dot" />
                                        Draft / Not Saved
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <div style={{ position: "relative" }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="clp-more-menu-btn"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                aria-label="More options"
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
                                            navigate("/user-permissions");
                                        }}
                                    >
                                        <List size={14} />
                                        <span>All User Permissions</span>
                                    </div>
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className="clp-more-dropdown-item"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            navigate("/settings/role-permissions");
                                        }}
                                    >
                                        <Shield size={14} />
                                        <span>Role Permissions</span>
                                    </div>
                                    {!isNew && (
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            className="clp-more-dropdown-item"
                                            style={{ color: "#ef4444" }}
                                            onClick={handleDelete}
                                        >
                                            <Trash2 size={14} />
                                            <span>Delete</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <button type="button" className="clp-btn clp-btn-ghost" onClick={handleGoBack}>
                            Discard
                        </button>

                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                        <Check size={14} strokeWidth={2.5} />
                                        {saving ? "Saving..." : "Save User Permission"}
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                {/* Main Scrollable Workspace */}
                <main className="clp-workspace">
                    <div className="clp-container">
                        {error && (
                            <div
                                style={{
                                    background: "rgba(239, 68, 68, 0.10)",
                                    border: "1px solid rgba(239, 68, 68, 0.3)",
                                    color: "#EF4444",
                                    borderRadius: "6px",
                                    padding: "12px 18px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    fontSize: "13.5px",
                                    fontWeight: "500",
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <Info size={18} />
                                    <span>{error}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setError("")}
                                    style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: "16px" }}
                                >
                                    ✕
                                </button>
                            </div>
                        )}

                        {success && (
                            <div
                                style={{
                                    background: "rgba(16, 185, 129, 0.12)",
                                    border: "1px solid rgba(16, 185, 129, 0.35)",
                                    color: "#059669",
                                    borderRadius: "6px",
                                    padding: "12px 18px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                    fontSize: "13.5px",
                                    fontWeight: "600",
                                }}
                            >
                                <Check size={18} />
                                <span>{success}</span>
                            </div>
                        )}

                        <form
                            id="user-permission-doctype-form"
                            className="clp-form-column"
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSave();
                            }}
                        >
                            {/* Section 01: Permission Assignment */}
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">[ 01 ] Permission Assignment</h2>
                                            <p className="clp-section-desc">
                                                Select the User, the DocType to restrict, and the permitted record value
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    <div className="clp-grid-2">
                                        <div className="clp-form-group">
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <label className="clp-label">
                                                    User <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                <button
                                                    type="button"
                                                    className="clp-up-link-btn"
                                                    onClick={() => navigate("/users")}
                                                >
                                                    Open Users <ExternalLink size={11} />
                                                </button>
                                            </div>
                                            <SearchableSelect
                                                value={formData.user}
                                                onChange={(val) => updateField("user", val)}
                                                options={userOptions}
                                                placeholder="Select User"
                                                onCreateNew={() => navigate("/users")}
                                                createNewText="+ Manage Users"
                                                className="clp-select"
                                            />
                                        </div>

                                        <div className="clp-form-group">
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <label className="clp-label">
                                                    Allow (DocType) <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                {formData.allow && (
                                                    <button
                                                        type="button"
                                                        className="clp-up-link-btn"
                                                        onClick={() => navigate(getDocTypeRoute(formData.allow, "list"))}
                                                    >
                                                        Open {formData.allow} <ExternalLink size={11} />
                                                    </button>
                                                )}
                                            </div>
                                            <SearchableSelect
                                                value={formData.allow}
                                                onChange={(val) => updateField("allow", val)}
                                                options={doctypeOptions}
                                                placeholder="Select Allow DocType"
                                                className="clp-select"
                                            />
                                        </div>

                                        <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <label className="clp-label">
                                                    For Value (Allowed Record) <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                {formData.allow === "Company" && companies.length === 1 && (
                                                    <span style={{ fontSize: "11.5px", color: "#059669", fontWeight: 600 }}>
                                                        Single Company auto-selected as default
                                                    </span>
                                                )}
                                            </div>
                                            {valueOptions.length > 0 ? (
                                                <SearchableSelect
                                                    value={formData.for_value}
                                                    onChange={(val) => updateField("for_value", val)}
                                                    options={valueOptions}
                                                    placeholder={`Select ${formData.allow} record`}
                                                    onCreateNew={() => navigate(getDocTypeRoute(formData.allow, "create"))}
                                                    createNewText={`+ Create a new ${formData.allow}`}
                                                    className="clp-select"
                                                />
                                            ) : (
                                                <input
                                                    type="text"
                                                    className="clp-input"
                                                    value={formData.for_value}
                                                    onChange={(e) => updateField("for_value", e.target.value)}
                                                    placeholder={`Enter ${formData.allow} value`}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Section 02: Scope & Hierarchy Options */}
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">02</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">[ 02 ] Scope &amp; Hierarchy Options</h2>
                                            <p className="clp-section-desc">
                                                Configure default pre-fill, DocType applicability, and tree descendant behavior
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                    <div className="clp-up-checkbox-card">
                                        <div>
                                            <div style={{ fontSize: "13.5px", fontWeight: 700 }}>Is Default</div>
                                            <div style={{ fontSize: "12px", color: "var(--clp-text-secondary)" }}>
                                                Automatically set this value as default when the user creates new documents.
                                            </div>
                                        </div>
                                        <ToggleSwitch
                                            id="up-is-default"
                                            name="is_default"
                                            checked={formData.is_default}
                                            onChange={(e) => updateField("is_default", e.target.checked)}
                                        />
                                    </div>

                                    <div className="clp-up-checkbox-card">
                                        <div>
                                            <div style={{ fontSize: "13.5px", fontWeight: 700 }}>Apply To All DocTypes</div>
                                            <div style={{ fontSize: "12px", color: "var(--clp-text-secondary)" }}>
                                                Applies to {formData.allow || "the selected DocType"} and every DocType linking to it. Uncheck to restrict a single target DocType.
                                            </div>
                                        </div>
                                        <ToggleSwitch
                                            id="up-apply-to-all"
                                            name="apply_to_all_doctypes"
                                            checked={formData.apply_to_all_doctypes}
                                            onChange={(e) => updateField("apply_to_all_doctypes", e.target.checked)}
                                        />
                                    </div>

                                    {!formData.apply_to_all_doctypes && (
                                        <div className="clp-form-group" style={{ maxWidth: "480px" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <label className="clp-label">
                                                    Applicable For (Target DocType) <span style={{ color: "#ef4444" }}>*</span>
                                                </label>
                                                {formData.applicable_for && (
                                                    <button
                                                        type="button"
                                                        className="clp-up-link-btn"
                                                        onClick={() => navigate(getDocTypeRoute(formData.applicable_for, "list"))}
                                                    >
                                                        Open {formData.applicable_for} <ExternalLink size={11} />
                                                    </button>
                                                )}
                                            </div>
                                            <SearchableSelect
                                                value={formData.applicable_for}
                                                onChange={(val) => updateField("applicable_for", val)}
                                                options={doctypeOptions}
                                                placeholder="Select target DocType"
                                                className="clp-select"
                                            />
                                        </div>
                                    )}

                                    <div className="clp-up-checkbox-card">
                                        <div>
                                            <div style={{ fontSize: "13.5px", fontWeight: 700 }}>Hide Descendants</div>
                                            <div style={{ fontSize: "12px", color: "var(--clp-text-secondary)" }}>
                                                For hierarchical tree DocTypes (Territory, Cost Center, Department, Account, Warehouse), exclude child nodes.
                                            </div>
                                        </div>
                                        <ToggleSwitch
                                            id="up-hide-descendants"
                                            name="hide_descendants"
                                            checked={formData.hide_descendants}
                                            onChange={(e) => updateField("hide_descendants", e.target.checked)}
                                        />
                                    </div>
                                </div>
                            </section>
                        </form>
                    </div>
                </main>
            </div>
        </>
    );
}
