import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { API_BASE_URL } from "../../config";
import { useParams, useNavigate } from "react-router-dom";
import { Pencil, Plus, ChevronDown, X, MoreVertical, Settings, Check, Trash2 } from "lucide-react";
import CompanyCreateModal from "../company/CompanyCreateModal";
import ToggleSwitch from "../common/ToggleSwitch";
import CustomizeFormModal from "../CustomizeFormModal";
import PermissionGuard from "../PermissionGuard";
import TableColumnSettingsModal, { useTableColumnSettings } from "../common/TableColumnSettingsModal";

const pageCss = `
  .clp-lbl-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-lbl-page .clp-save-btn-compact,
  .clp-lbl-page .clp-save-btn-compact .button-outer,
  .clp-lbl-page .clp-save-btn-compact .button-inner,
  .clp-lbl-page .clp-btn,
  .clp-lbl-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
  .lbl-child-table-wrap {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: visible;
    background: var(--clp-card-bg, #ffffff);
  }
  .lbl-child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .lbl-child-table th {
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
  .lbl-child-table td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .lbl-child-table tbody tr:last-child td {
    border-bottom: none;
  }
  .lbl-add-row-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .lbl-add-row-btn:hover {
    background: var(--clp-card-bg, #ffffff);
    border-color: #94a3b8;
  }
  .lbl-del-row-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--clp-text-muted, #94a3b8);
    padding: 5px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .lbl-del-row-btn:hover:not(:disabled) {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .lbl-del-row-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
`;

const standardLeaveTypes = [
  "Casual Leave",
  "Sick Leave",
  "Privilege Leave",
  "Annual Leave",
  "Compensatory Off",
  "Maternity Leave",
  "Paternity Leave",
  "Leave Without Pay (LWP)",
  "Bereavement Leave",
  "Marriage Leave",
  "Study Leave",
];

function LeaveBlockSearchableSelect({
  label,
  required = false,
  value,
  options = [],
  placeholder = "Select...",
  onChange,
  onCreateNew,
  createNewText = "Create New",
  allowCustom = false,
  disabled = false,
  hint = null,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    return (options || []).map((opt) => {
      if (typeof opt === "object" && opt !== null) {
        return {
          id: opt.id ?? opt.value ?? opt.company_name ?? opt.name ?? opt.username ?? opt.email,
          label: opt.label ?? opt.company_name ?? opt.name ?? opt.full_name ?? opt.username ?? opt.email ?? String(opt.id),
          sublabel:
            opt.sublabel ??
            (opt.country || (opt.email && (opt.name || opt.full_name) ? opt.email : opt.username ? `@${opt.username}` : "")) ??
            "",
        };
      }
      return { id: opt, label: String(opt), sublabel: "" };
    });
  }, [options]);

  const selectedItem = useMemo(() => {
    if (value === undefined || value === null || value === "") return null;
    return normalizedOptions.find((o) => String(o.id) === String(value) || String(o.label) === String(value));
  }, [normalizedOptions, value]);

  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return normalizedOptions;
    const term = searchTerm.toLowerCase();
    return normalizedOptions.filter(
      (o) =>
        o.label.toLowerCase().includes(term) ||
        (o.sublabel && o.sublabel.toLowerCase().includes(term))
    );
  }, [normalizedOptions, searchTerm]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        if (allowCustom && searchTerm.trim() && (!selectedItem || selectedItem.label !== searchTerm)) {
          onChange(searchTerm.trim(), { id: searchTerm.trim(), label: searchTerm.trim() });
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [allowCustom, searchTerm, selectedItem, onChange]);

  useEffect(() => {
    if (!isOpen) {
      if (selectedItem) {
        setSearchTerm(selectedItem.label);
      } else if (allowCustom && value) {
        setSearchTerm(String(value));
      } else {
        setSearchTerm("");
      }
    }
  }, [isOpen, selectedItem, value, allowCustom]);

  const handleSelect = (item) => {
    onChange(item.id, item);
    setSearchTerm(item.label);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("", null);
    setSearchTerm("");
    setIsOpen(false);
  };

  return (
    <div className={label ? "clp-form-group" : ""} ref={containerRef} style={{ position: "relative", width: "100%" }}>
      {label && (
        <label className="clp-label">
          {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
        </label>
      )}

      <div style={{ position: "relative", width: "100%" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", width: "100%" }}>
          <input
            type="text"
            className="clp-input"
            disabled={disabled}
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (!isOpen) setIsOpen(true);
              if (allowCustom) {
                onChange(e.target.value, { id: e.target.value, label: e.target.value });
              }
            }}
            onFocus={() => setIsOpen(true)}
            style={{
              paddingRight: "60px",
              cursor: disabled ? "not-allowed" : "text",
            }}
          />

          <div
            style={{
              position: "absolute",
              right: "8px",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            {value && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear selection"
                style={{
                  background: "none",
                  border: "none",
                  padding: "2px",
                  cursor: "pointer",
                  color: "#94a3b8",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              tabIndex={-1}
              style={{
                background: "none",
                border: "none",
                padding: "2px",
                cursor: "pointer",
                color: "#94a3b8",
                display: "flex",
                alignItems: "center",
              }}
            >
              <ChevronDown
                size={15}
                style={{
                  transform: isOpen ? "rotate(180deg)" : "none",
                  transition: "transform 0.15s ease",
                }}
              />
            </button>
          </div>
        </div>

        {isOpen && !disabled && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 4px)",
              left: 0,
              width: "100%",
              minWidth: "220px",
              backgroundColor: "var(--clp-card-bg, #ffffff)",
              border: "1px solid var(--clp-input-border, #cbd5e1)",
              borderRadius: "8px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
              zIndex: 1050,
              maxHeight: "220px",
              overflowY: "auto",
              padding: "4px 0",
            }}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = selectedItem && String(selectedItem.id) === String(opt.id);
                return (
                  <div
                    key={String(opt.id)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(opt);
                    }}
                    style={{
                      padding: "8px 12px",
                      fontSize: "13px",
                      cursor: "pointer",
                      backgroundColor: isSelected ? "rgba(37, 99, 235, 0.08)" : "transparent",
                      color: isSelected ? "#2563eb" : "var(--clp-text-primary, #1e293b)",
                      fontWeight: isSelected ? "600" : "400",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span>{opt.label}</span>
                    {opt.sublabel && (
                      <span style={{ fontSize: "11px", color: "#94a3b8", marginLeft: "8px" }}>
                        {opt.sublabel}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div style={{ padding: "10px 12px", fontSize: "12.5px", color: "#94a3b8", fontStyle: "italic" }}>
                {allowCustom && searchTerm.trim()
                  ? `Press enter or click outside to use "${searchTerm}"`
                  : "No matches found."}
              </div>
            )}

            {onCreateNew && (
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  onCreateNew();
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 12px",
                  fontWeight: 600,
                  fontSize: "13px",
                  color: "#2563eb",
                  backgroundColor: "var(--clp-card-bg, #ffffff)",
                  borderTop: "1px solid var(--clp-border, #e2e8f0)",
                  cursor: "pointer",
                }}
              >
                <Plus size={14} />
                <span>{createNewText.replace(/^\+\s*/, "")}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {hint && <span style={{ fontSize: "11px", color: "var(--clp-text-secondary, #64748b)", marginTop: "4px" }}>{hint}</span>}
    </div>
  );
}

const BLOCK_DATE_TABLE_COLUMNS = [
  { key: "block_date", label: "Block Date", required: true },
  { key: "reason", label: "Reason", required: true },
];

const ALLOWED_USER_TABLE_COLUMNS = [
  { key: "allow_user", label: "Allow User", required: true },
];

const DetailLeaveBlockList = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [showDateColumnSettings, setShowDateColumnSettings] = useState(false);
  const [showAllowedColumnSettings, setShowAllowedColumnSettings] = useState(false);
  const dateCols = useTableColumnSettings("leaveBlockDatesVisibleColumns", BLOCK_DATE_TABLE_COLUMNS, ["block_date", "reason"]);
  const allowedCols = useTableColumnSettings("leaveBlockAllowedVisibleColumns", ALLOWED_USER_TABLE_COLUMNS, ["allow_user"]);

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const [formData, setFormData] = useState({
    leave_block_list_name: "",
    leave_type: "",
    company: "",
    applies_to_company: false,
    leave_block_list_dates: [],
    leave_block_list_allowed: [],
  });

  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [showCompanyModal, setShowCompanyModal] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const fetchDependencies = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const [compRes, userRes] = await Promise.all([
          fetch(`${API_BASE_URL}/companies?limit=200`, { headers }).catch(() => null),
          fetch(`${API_BASE_URL}/users`, { headers }).catch(() => null),
        ]);

        if (compRes && compRes.ok) {
          const compData = await compRes.json();
          const list = compData.data || compData || [];
          const normalized = Array.isArray(list) ? list : [];
          setCompanies(normalized);
          if (normalized.length === 1) {
            const singleName = normalized[0].company_name || normalized[0].name || "";
            if (singleName) {
              setFormData((prev) => (prev.company ? prev : { ...prev, company: singleName }));
            }
          }
        }

        if (userRes && userRes.ok) {
          const userData = await userRes.json();
          const list = userData.data || userData || [];
          setUsers(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        console.error("Failed to load leave block list dependencies:", err);
      }
    };

    fetchDependencies();
  }, []);

  const handleCompanyCreated = (newComp) => {
    if (!newComp) return;
    const compName = newComp.company_name || newComp.name || "";
    setCompanies((prev) => [newComp, ...prev.filter((c) => (c.company_name || c.name) !== compName)]);
    setFormData((prev) => ({ ...prev, company: compName }));
    setShowCompanyModal(false);
  };

  useEffect(() => {
    if (id) {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      fetch(`${API_BASE_URL}/leave-block-lists/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((res) => {
          if (!res.ok) {
            if (res.status === 404) throw new Error("Leave Block List not found.");
            throw new Error("Failed to fetch details");
          }
          return res.json();
        })
        .then((data) => {
          setRecord(data);
          setFormData((prev) => ({
            leave_block_list_name: data.leave_block_list_name || "",
            leave_type: data.leave_type || "",
            company: data.company || prev.company || "",
            applies_to_company: data.applies_to_company || false,
            leave_block_list_dates: data.leave_block_list_dates || [],
            leave_block_list_allowed: data.leave_block_list_allowed || [],
          }));
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
          console.error(err);
        });
    }
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleChildChange = (arrayName, index, field, value) => {
    const updatedArray = [...formData[arrayName]];
    updatedArray[index][field] = value;
    setFormData({ ...formData, [arrayName]: updatedArray });
  };

  const addDateRow = () => {
    setFormData((prev) => ({
      ...prev,
      leave_block_list_dates: [...prev.leave_block_list_dates, { block_date: "", reason: "" }],
    }));
  };

  const removeDateRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      leave_block_list_dates: prev.leave_block_list_dates.filter((_, i) => i !== index),
    }));
  };

  const addAllowedRow = () => {
    setFormData((prev) => ({
      ...prev,
      leave_block_list_allowed: [...prev.leave_block_list_allowed, { allow_user: "" }],
    }));
  };

  const removeAllowedRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      leave_block_list_allowed: prev.leave_block_list_allowed.filter((_, i) => i !== index),
    }));
  };

  const handleUpdate = async () => {
    if (!formData.leave_block_list_name.trim()) {
      setError("Leave Block List Name is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/leave-block-lists/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update leave block list");
      }

      const updatedData = await response.json();
      setRecord(updatedData);
      alert("Leave Block List updated successfully!");
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="clp-page clp-lbl-page" style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "var(--clp-text-secondary)", fontSize: "14px" }}>Loading Leave Block List...</div>
      </div>
    );
  }

  if (error && !record) {
    return (
      <div className="clp-page clp-lbl-page" style={{ alignItems: "center", justifyContent: "center", gap: "12px" }}>
        <div style={{ color: "#ef4444", fontSize: "14px", fontWeight: 600 }}>{error}</div>
        <button type="button" className="clp-btn clp-btn-ghost" onClick={() => navigate("/leave-block-lists")}>
          Back to Leave Block Lists
        </button>
      </div>
    );
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page clp-lbl-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/leave-block-lists")}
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
              <h1 className="clp-title">
                {formData.leave_block_list_name || "Leave Block List Details"}
              </h1>
              <span
                className="clp-status-pill"
                style={{ background: "rgba(16, 185, 129, 0.12)", color: "#059669", borderColor: "rgba(16, 185, 129, 0.35)" }}
              >
                <span className="clp-status-dot" style={{ background: "#059669" }} />
                Saved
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

            <PermissionGuard doctype="LeaveBlockList" action="write">
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleUpdate}
                disabled={isSubmitting}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Check size={14} strokeWidth={2.5} />
                      {isSubmitting ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </header>

        <main className="clp-workspace">
          <div className="clp-container">
            {error && (
              <div
                style={{
                  marginBottom: "16px",
                  background: "rgba(239, 68, 68, 0.10)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#ef4444",
                  borderRadius: "6px",
                  padding: "12px 16px",
                  fontSize: "13.5px",
                  fontWeight: 500,
                }}
              >
                {error}
              </div>
            )}

            <div className="clp-form-column">
              {/* Section 01: General Details */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">{getDoctypeAlias("General")} Details</h2>
                      <p className="clp-section-desc">View and manage Leave Block List details</p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-grid-2">
                    <div className="clp-form-group">
                      <label className="clp-label">
                        Leave Block List Name {isEditing && <span style={{ color: "#ef4444" }}>*</span>}
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="leave_block_list_name"
                          value={formData.leave_block_list_name}
                          onChange={handleInputChange}
                          className="clp-input"
                          required
                        />
                      ) : (
                        <div className="clp-input" style={{ display: "flex", alignItems: "center", background: "var(--clp-card-subtle, #f8fafc)" }}>
                          {formData.leave_block_list_name || "—"}
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <LeaveBlockSearchableSelect
                        label="Leave Type"
                        value={formData.leave_type}
                        placeholder="Select or enter leave type..."
                        options={standardLeaveTypes}
                        onChange={(val) => setFormData((prev) => ({ ...prev, leave_type: val }))}
                        allowCustom={true}
                      />
                    ) : (
                      <div className="clp-form-group">
                        <label className="clp-label">Leave Type</label>
                        <div className="clp-input" style={{ display: "flex", alignItems: "center", background: "var(--clp-card-subtle, #f8fafc)" }}>
                          {formData.leave_type || "—"}
                        </div>
                      </div>
                    )}

                    {isEditing ? (
                      <LeaveBlockSearchableSelect
                        label="Company"
                        required={true}
                        value={formData.company}
                        placeholder="Select or enter company..."
                        options={companies.map((c) => ({
                          id: c.company_name || c.name,
                          label: c.company_name || c.name,
                          sublabel: c.country ? `${c.country}` : "",
                        }))}
                        onChange={(val) => setFormData((prev) => ({ ...prev, company: val }))}
                        onCreateNew={() => setShowCompanyModal(true)}
                        createNewText="Create New Company"
                        allowCustom={true}
                      />
                    ) : (
                      <div className="clp-form-group">
                        <label className="clp-label">Company</label>
                        <div className="clp-input" style={{ display: "flex", alignItems: "center", background: "var(--clp-card-subtle, #f8fafc)" }}>
                          {formData.company || "—"}
                        </div>
                      </div>
                    )}

                    <div className="clp-form-group">
                      <label className="clp-label">Applies To Company</label>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: formData.applies_to_company ? 600 : 500,
                            color: formData.applies_to_company
                              ? "var(--clp-text-primary, #0f172a)"
                              : "var(--clp-text-muted, #94a3b8)",
                          }}
                        >
                          Active
                        </span>
                        <ToggleSwitch
                          id="lbl-detail-applies-to-company"
                          name="applies_to_company"
                          checked={formData.applies_to_company}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                        />
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: !formData.applies_to_company ? 600 : 500,
                            color: !formData.applies_to_company
                              ? "var(--clp-text-primary, #0f172a)"
                              : "var(--clp-text-muted, #94a3b8)",
                          }}
                        >
                          Inactive
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 02: Block Days */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">02</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Block Days</h2>
                      <p className="clp-section-desc">
                        Stop users from making Leave Applications on these days ({formData.leave_block_list_dates.length} date
                        {formData.leave_block_list_dates.length === 1 ? "" : "s"})
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="lbl-child-table-wrap">
                    <table className="lbl-child-table">
                      <thead>
                        <tr>
                          {isEditing && <th style={{ width: 40 }}><input type="checkbox" style={{ width: "15px", height: "15px" }} /></th>}
                          <th style={{ width: 50 }}>No.</th>
                          {dateCols.visibleColumns.includes("block_date") && <th>Block Date {isEditing && <span style={{ color: "#ef4444" }}>*</span>}</th>}
                          {dateCols.visibleColumns.includes("reason") && <th>Reason {isEditing && <span style={{ color: "#ef4444" }}>*</span>}</th>}
                          <th style={{ width: 64, textAlign: "center" }}>
                            <button
                              type="button"
                              className="lbl-del-row-btn"
                              title="Configure Table Columns"
                              onClick={() => setShowDateColumnSettings(true)}
                            >
                              <Settings size={14} />
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.leave_block_list_dates.length === 0 ? (
                          <tr>
                            <td colSpan={(isEditing ? 3 : 2) + dateCols.visibleColumns.length} style={{ textAlign: "center", padding: "28px 16px", color: "var(--clp-text-secondary, #64748b)" }}>
                              <div style={{ fontSize: 13, marginBottom: isEditing ? "8px" : 0 }}>No block dates added yet</div>
                              {isEditing && (
                                <button type="button" onClick={addDateRow} className="lbl-add-row-btn">
                                  <Plus size={14} /> Add First Date
                                </button>
                              )}
                            </td>
                          </tr>
                        ) : (
                          formData.leave_block_list_dates.map((row, idx) => (
                            <tr key={row.id || idx}>
                              {isEditing && <td><input type="checkbox" style={{ width: "15px", height: "15px" }} /></td>}
                              <td style={{ color: "var(--clp-text-secondary, #64748b)", fontSize: 12 }}>{idx + 1}</td>
                              {dateCols.visibleColumns.includes("block_date") && (
                                <td>
                                  {isEditing ? (
                                    <input
                                      type="date"
                                      className="clp-input"
                                      value={row.block_date}
                                      onChange={(e) => handleChildChange("leave_block_list_dates", idx, "block_date", e.target.value)}
                                    />
                                  ) : (
                                    <span>{row.block_date}</span>
                                  )}
                                </td>
                              )}
                              {dateCols.visibleColumns.includes("reason") && (
                                <td>
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      className="clp-input"
                                      value={row.reason}
                                      onChange={(e) => handleChildChange("leave_block_list_dates", idx, "reason", e.target.value)}
                                      placeholder="Enter reason..."
                                    />
                                  ) : (
                                    <span>{row.reason}</span>
                                  )}
                                </td>
                              )}
                              {isEditing ? (
                                <td style={{ textAlign: "center" }}>
                                  <button
                                    type="button"
                                    className="lbl-del-row-btn"
                                    onClick={() => removeDateRow(idx)}
                                    title="Remove Row"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              ) : <td />}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  {isEditing && (
                    <div style={{ marginTop: "12px" }}>
                      <button type="button" className="lbl-add-row-btn" onClick={addDateRow}>
                        <Plus size={14} /> Add Row
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Section 03: Allow Users */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">03</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Allow Users</h2>
                      <p className="clp-section-desc">
                        Allow these users to approve Leave Applications for block days ({formData.leave_block_list_allowed.length} user
                        {formData.leave_block_list_allowed.length === 1 ? "" : "s"})
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="lbl-child-table-wrap">
                    <table className="lbl-child-table">
                      <thead>
                        <tr>
                          {isEditing && <th style={{ width: 40 }}><input type="checkbox" style={{ width: "15px", height: "15px" }} /></th>}
                          <th style={{ width: 50 }}>No.</th>
                          {allowedCols.visibleColumns.includes("allow_user") && <th>Allow User {isEditing && <span style={{ color: "#ef4444" }}>*</span>}</th>}
                          <th style={{ width: 64, textAlign: "center" }}>
                            <button
                              type="button"
                              className="lbl-del-row-btn"
                              title="Configure Table Columns"
                              onClick={() => setShowAllowedColumnSettings(true)}
                            >
                              <Settings size={14} />
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.leave_block_list_allowed.length === 0 ? (
                          <tr>
                            <td colSpan={(isEditing ? 3 : 2) + allowedCols.visibleColumns.length} style={{ textAlign: "center", padding: "28px 16px", color: "var(--clp-text-secondary, #64748b)" }}>
                              <div style={{ fontSize: 13, marginBottom: isEditing ? "8px" : 0 }}>No users added yet</div>
                              {isEditing && (
                                <button type="button" onClick={addAllowedRow} className="lbl-add-row-btn">
                                  <Plus size={14} /> Add First User
                                </button>
                              )}
                            </td>
                          </tr>
                        ) : (
                          formData.leave_block_list_allowed.map((row, idx) => (
                            <tr key={row.id || idx}>
                              {isEditing && <td><input type="checkbox" style={{ width: "15px", height: "15px" }} /></td>}
                              <td style={{ color: "var(--clp-text-secondary, #64748b)", fontSize: 12 }}>{idx + 1}</td>
                              {allowedCols.visibleColumns.includes("allow_user") && (
                                <td style={{ minWidth: 240 }}>
                                  {isEditing ? (
                                    <LeaveBlockSearchableSelect
                                      value={row.allow_user}
                                      placeholder="Select or enter user..."
                                      options={users.map((u) => ({
                                        id: u.username || u.name || u.email,
                                        label: u.name || u.full_name || u.username || u.email,
                                        sublabel: u.email && (u.name || u.full_name) ? u.email : u.username ? `@${u.username}` : "",
                                      }))}
                                      onChange={(val) => handleChildChange("leave_block_list_allowed", idx, "allow_user", val)}
                                      allowCustom={true}
                                    />
                                  ) : (
                                    <span>{row.allow_user}</span>
                                  )}
                                </td>
                              )}
                              {isEditing ? (
                                <td style={{ textAlign: "center" }}>
                                  <button
                                    type="button"
                                    className="lbl-del-row-btn"
                                    onClick={() => removeAllowedRow(idx)}
                                    title="Remove Row"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              ) : <td />}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  {isEditing && (
                    <div style={{ marginTop: "12px" }}>
                      <button type="button" className="lbl-add-row-btn" onClick={addAllowedRow}>
                        <Plus size={14} /> Add Row
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      <CompanyCreateModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        onSubmit={handleCompanyCreated}
        isEditing={false}
      />

      {showCustomizeModal && (
        <CustomizeFormModal
          doctype="Leave Block List"
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          discoveredSections={[
            {
              key: "main",
              label: "General Details",
              order: 1,
              columns: 2,
              fields: [
                { fieldname: "leave_block_list_name", label: "Leave Block List Name", fieldtype: "Data", reqd: 1, order: 1 },
                { fieldname: "leave_type", label: "Leave Type", fieldtype: "Select", order: 2 },
                { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", reqd: 1, order: 3 },
                { fieldname: "applies_to_company", label: "Applies To Company", fieldtype: "Check", order: 4 },
              ],
            },
            {
              key: "block_days",
              label: "Block Days",
              order: 2,
              columns: 2,
              fields: [{ fieldname: "leave_block_list_dates", label: "Block Days", fieldtype: "Table", order: 1 }],
            },
            {
              key: "allow_users",
              label: "Allow Users",
              order: 3,
              columns: 2,
              fields: [{ fieldname: "leave_block_list_allowed", label: "Allow Users", fieldtype: "Table", order: 1 }],
            },
          ]}
        />
      )}

      <TableColumnSettingsModal
        isOpen={showDateColumnSettings}
        onClose={() => setShowDateColumnSettings(false)}
        title="Configure Block Days Table Columns"
        columns={BLOCK_DATE_TABLE_COLUMNS}
        visibleColumns={dateCols.visibleColumns}
        onToggleColumn={dateCols.toggleColumn}
        onResetToDefault={dateCols.resetToDefault}
      />

      <TableColumnSettingsModal
        isOpen={showAllowedColumnSettings}
        onClose={() => setShowAllowedColumnSettings(false)}
        title="Configure Allow Users Table Columns"
        columns={ALLOWED_USER_TABLE_COLUMNS}
        visibleColumns={allowedCols.visibleColumns}
        onToggleColumn={allowedCols.toggleColumn}
        onResetToDefault={allowedCols.resetToDefault}
      />
    </>
  );
};

export default DetailLeaveBlockList;
