import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { API_BASE_URL } from "../../config";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Plus, ChevronDown, X, Trash2 } from "lucide-react";
import CompanyCreateModal from "../company/CompanyCreateModal";
import ActivityLog from "../common/ActivityLog";
import ToggleSwitch from "../common/ToggleSwitch";
import "../../styles/clp-theme.css";

// --- REUSABLE SEARCHABLE SELECT WITH CREATE NEW OPTION ---
function DepartmentSearchableSelect({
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
  hint = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    return (options || []).map(opt => {
      if (typeof opt === 'object' && opt !== null) {
        return {
          id: opt.id ?? opt.value ?? opt.name ?? opt.company_name ?? opt.department_name ?? opt.cost_center_name ?? opt.costCenterName ?? opt.leave_block_list_name,
          label: opt.label ?? opt.company_name ?? opt.department_name ?? opt.cost_center_name ?? opt.costCenterName ?? opt.leave_block_list_name ?? opt.name ?? opt.email ?? String(opt.id),
          sublabel: opt.sublabel ?? (opt.full_name || opt.username || (opt.cost_center_number ? `#${opt.cost_center_number}` : '') || (opt.company ? `(${opt.company})` : '')) ?? ""
        };
      }
      return { id: opt, label: String(opt), sublabel: "" };
    });
  }, [options]);

  const selectedItem = useMemo(() => {
    if (value === undefined || value === null || value === "") return null;
    return normalizedOptions.find(o => String(o.id) === String(value) || String(o.label) === String(value));
  }, [normalizedOptions, value]);

  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return normalizedOptions;
    const term = searchTerm.toLowerCase();
    return normalizedOptions.filter(o =>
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
    <div className="prj-fg" ref={containerRef} style={{ position: 'relative' }}>
      {label && (
        <label className="prj-label">
          {label} {required && <span className="prj-star">*</span>}
        </label>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
          <input
            type="text"
            className="prj-input"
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
              paddingRight: '60px',
              cursor: disabled ? 'not-allowed' : 'text'
            }}
          />

          <div
            style={{
              position: 'absolute',
              right: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {value && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear selection"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '2px',
                  cursor: 'pointer',
                  color: '#94a3b8',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(prev => !prev)}
              tabIndex={-1}
              style={{
                background: 'none',
                border: 'none',
                padding: '2px',
                cursor: 'pointer',
                color: '#94a3b8',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <ChevronDown
                size={15}
                style={{
                  transform: isOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.15s ease'
                }}
              />
            </button>
          </div>
        </div>

        {isOpen && !disabled && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 4px)',
              left: 0,
              width: '100%',
              backgroundColor: 'var(--clp-card-bg, #ffffff)',
              border: '1px solid var(--clp-border, #cbd5e1)',
              borderRadius: '8px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
              zIndex: 1050,
              maxHeight: '220px',
              overflowY: 'auto',
              padding: '4px 0'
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
                      padding: '8px 12px',
                      fontSize: '13px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? 'var(--clp-card-subtle, #f8fafc)' : 'transparent',
                      color: isSelected ? 'var(--clp-primary, #2563eb)' : 'var(--clp-text-primary, #1e293b)',
                      fontWeight: isSelected ? '600' : '400',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'background-color 0.12s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--clp-card-subtle, #f8fafc)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <span>{opt.label}</span>
                    {opt.sublabel && (
                      <span style={{ fontSize: '11px', color: 'var(--clp-text-muted, #94a3b8)', marginLeft: '8px' }}>
                        {opt.sublabel}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div
                style={{
                  padding: '10px 12px',
                  fontSize: '12.5px',
                  color: 'var(--clp-text-muted, #94a3b8)',
                  fontStyle: 'italic'
                }}
              >
                {allowCustom && searchTerm.trim()
                  ? `Press enter or click outside to use "${searchTerm}"`
                  : 'No matches found.'}
              </div>
            )}

            {/* Create New option placed at the END of dropdown */}
            {onCreateNew && (
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  onCreateNew();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 12px',
                  fontWeight: 600,
                  fontSize: '13px',
                  color: 'var(--clp-primary, #2563eb)',
                  backgroundColor: 'var(--clp-card-bg, #ffffff)',
                  borderTop: '1px solid var(--clp-border, #e2e8f0)',
                  cursor: 'pointer',
                  transition: 'background-color 0.12s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--clp-card-subtle, #f8fafc)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--clp-card-bg, #ffffff)'}
              >
                <Plus size={14} />
                <span>{createNewText.replace(/^\+\s*/, '')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {hint && <span className="prj-hint">{hint}</span>}
    </div>
  );
}

const DetailDepartment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [dept, setDept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);
  const [formData, setFormData] = useState({
    department_name: '',
    company: '',
    parent_department: '',
    is_group: false,
    disabled: false,
    payroll_cost_center: '',
    leave_block_list: '',
    shift_request_approvers: [],
    leave_approvers: [],
    expense_approvers: []
  });
  const [activeSection, setActiveSection] = useState("details");
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({
    assignedTo: false,
    attachments: false,
    tags: false,
    share: false
  });

  // Dependencies lists for dropdowns
  const [companies, setCompanies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [leaveBlockLists, setLeaveBlockLists] = useState([]);
  const [users, setUsers] = useState([]);
  const [showCompanyModal, setShowCompanyModal] = useState(false);


  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  useEffect(() => {
    const fetchDept = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/departments/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) {
          if (res.status === 404) throw new Error("Department not found.");
          throw new Error("Failed to fetch department");
        }
        const data = await res.json();
        setDept(data);
        setFormData({
          department_name: data.department_name || '',
          company: data.company || '',
          parent_department: data.parent_department || '',
          is_group: data.is_group || false,
          disabled: data.disabled || false,
          payroll_cost_center: data.payroll_cost_center || '',
          leave_block_list: data.leave_block_list || '',
          shift_request_approvers: data.shift_request_approvers || [],
          leave_approvers: data.leave_approvers || [],
          expense_approvers: data.expense_approvers || []
        });
      } catch (err) {
        setError(err.message);
        console.error("Failed to fetch department", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDept();

    const fetchDependencies = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

        const [compRes, deptRes, ccRes, lblRes, userRes] = await Promise.all([
          fetch(`${API_BASE_URL}/companies?limit=200`, { headers }).catch(() => null),
          fetch(`${API_BASE_URL}/departments/`, { headers }).catch(() => null),
          fetch(`${API_BASE_URL}/api/cost-centers`, { headers })
            .catch(() => fetch(`${API_BASE_URL}/cost-centers`, { headers }))
            .catch(() => null),
          fetch(`${API_BASE_URL}/api/leave-block-lists/`, { headers })
            .catch(() => fetch(`${API_BASE_URL}/leave-block-lists/`, { headers }))
            .catch(() => null),
          fetch(`${API_BASE_URL}/users`, { headers }).catch(() => null)
        ]);

        if (compRes && compRes.ok) {
          const compData = await compRes.json();
          const list = compData.data || compData || [];
          setCompanies(Array.isArray(list) ? list : []);
        }

        if (deptRes && deptRes.ok) {
          const deptData = await deptRes.json();
          const list = deptData.data || deptData || [];
          setDepartments(Array.isArray(list) ? list : []);
        }

        if (ccRes && ccRes.ok) {
          const ccData = await ccRes.json();
          const list = ccData.data || ccData || [];
          setCostCenters(Array.isArray(list) ? list : []);
        }

        if (lblRes && lblRes.ok) {
          const lblData = await lblRes.json();
          const list = lblData.data || lblData || [];
          setLeaveBlockLists(Array.isArray(list) ? list : []);
        }

        if (userRes && userRes.ok) {
          const userData = await userRes.json();
          const list = userData.data || userData || [];
          setUsers(Array.isArray(list) ? list : []);
        }

        // Restore draft if returning from Cost Center or Leave Block List creation
        const cachedDraft = sessionStorage.getItem('department_form_draft');
        if (cachedDraft) {
          try {
            const parsed = JSON.parse(cachedDraft);
            sessionStorage.removeItem('department_form_draft');

            const newlyCostCenter = location.state?.newCostCenterValue || location.state?.newCostCenter || sessionStorage.getItem('newlyCreatedCostCenter');
            if (newlyCostCenter) {
              parsed.payroll_cost_center = newlyCostCenter;
              sessionStorage.removeItem('newlyCreatedCostCenter');
            }

            const newlyLBL = location.state?.newLeaveBlockList || sessionStorage.getItem('newlyCreatedLeaveBlockList');
            if (newlyLBL) {
              parsed.leave_block_list = newlyLBL;
              sessionStorage.removeItem('newlyCreatedLeaveBlockList');
            }

            setFormData(parsed);
          } catch (e) {
            console.error("Failed to restore department draft:", e);
          }
        }
      } catch (err) {
        console.error("Failed to load department dependencies:", err);
      }
    };
    fetchDependencies();
  }, [id, location.state]);

  const handleCompanyCreated = (newComp) => {
    if (!newComp) return;
    const compName = newComp.company_name || newComp.name || '';
    setCompanies(prev => [newComp, ...prev.filter(c => (c.company_name || c.name) !== compName)]);
    setFormData(prev => ({ ...prev, company: compName }));
    setShowCompanyModal(false);
  };

  const handleNavigateToCreateCostCenter = () => {
    sessionStorage.setItem('department_form_draft', JSON.stringify(formData));
    navigate('/cost-centers/new', { state: { returnTo: location.pathname } });
  };

  const handleNavigateToCreateLeaveBlockList = () => {
    sessionStorage.setItem('department_form_draft', JSON.stringify(formData));
    navigate('/leave-block-lists/new', { state: { returnTo: location.pathname } });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleApproverChange = (type, index, value) => {
    const updatedArray = [...formData[type]];
    updatedArray[index].approver = value;
    setFormData({ ...formData, [type]: updatedArray });
  };

  const addApproverRow = (type) => {
    setFormData({ ...formData, [type]: [...formData[type], { approver: '' }] });
  };

  const removeApproverRow = (type, index) => {
    if (formData[type].length > 1) {
      const updatedArray = formData[type].filter((_, i) => i !== index);
      setFormData({ ...formData, [type]: updatedArray });
    }
  };

  const handleUpdate = async () => {
    if (!formData.department_name.trim()) {
      setError("Department Name is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/departments/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update department');
      }

      const updatedData = await response.json();
      setDept(updatedData);
      setActivityRefreshKey(k => k + 1);
      alert("Department updated successfully!");
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const name = formData.department_name || dept?.department_name || `#${id}`;
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/departments/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to delete department");
      }
      navigate("/departments");
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return "DP";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const navLinks = [
    { key: "details", label: "Details" }
  ];

  const metaItems = [
    { key: "assignedTo", label: "Assigned To" },
    { key: "attachments", label: "Attachments" },
    { key: "tags", label: "Tags" },
    { key: "share", label: "Share" },
  ];

  const renderApproverTable = (title, type) => (
    <div className="dd-subcard">
      <div className="dd-subcard-header">
        <div className="dd-section-badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--clp-text-primary, #1e293b)" }}>{title}</span>
        <span style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--clp-text-muted, #94a3b8)" }}>
          {formData[type].length} approver{formData[type].length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="prj-table-wrap">
        <table className="prj-table">
          <thead>
            <tr>
              <th style={{ width: 50 }}>No.</th>
              <th>Approver <span className="prj-star">*</span></th>
              <th style={{ width: 50, textAlign: "center" }}>✕</th>
            </tr>
          </thead>
          <tbody>
            {formData[type].length === 0 ? (
              <tr>
                <td colSpan={3} className="prj-nodata">
                  No approvers added yet.{" "}
                  <button
                    type="button"
                    onClick={() => addApproverRow(type)}
                    className="prj-btn-ghost"
                    style={{ marginLeft: 8 }}
                  >
                    + Add Approver
                  </button>
                </td>
              </tr>
            ) : (
              formData[type].map((row, idx) => (
                <tr key={row.id || idx}>
                  <td style={{ color: "var(--clp-text-muted, #94a3b8)", fontSize: 12 }}>{idx + 1}</td>
                  <td style={{ minWidth: 240 }}>
                    <DepartmentSearchableSelect
                      value={row.approver}
                      placeholder="Select or enter approver..."
                      options={users.map(u => ({
                        id: u.email || u.username || u.name,
                        label: u.name || u.full_name || u.username || u.email,
                        sublabel: u.email && (u.name || u.full_name) ? u.email : ''
                      }))}
                      onChange={(val) => handleApproverChange(type, idx, val)}
                      allowCustom={true}
                    />
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <button
                      type="button"
                      className="dd-del-btn"
                      onClick={() => removeApproverRow(type, idx)}
                      disabled={formData[type].length <= 1}
                      title="Remove row"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {formData[type].length > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
          <button
            type="button"
            className="prj-btn-ghost"
            onClick={() => addApproverRow(type)}
          >
            + Add Row
          </button>
          <span className="prj-hint">The first approver in the list will be set as default</span>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="prj-container">
        <div className="prj-loading" style={{ minHeight: "60vh" }}>
          Fetching {getDoctypeAlias('Department')} Details...
        </div>
      </div>
    );
  }

  if (error && !dept) {
    return (
      <div className="prj-container">
        <div className="prj-loading" style={{ minHeight: "60vh", flexDirection: "column", gap: 16 }}>
          <div style={{ color: "#ef4444" }}>{error}</div>
          <button
            type="button"
            className="prj-btn-save"
            onClick={() => navigate("/departments")}
          >
            Back to List
          </button>
        </div>
      </div>
    );
  }

  if (!dept) return null;

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background-color: var(--clp-bg, #f3f7fa); font-family: 'Inter', sans-serif; }
    .prj-container { width: 100%; max-width: 100%; margin: 0; display: flex; flex-direction: column; min-height: calc(100vh - 56px); background: var(--clp-bg, #f3f7fa); color: var(--clp-text-primary, #1e293b); }
    .prj-topbar { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: var(--clp-card-bg, #fff); border-bottom: 1px solid var(--clp-border, #e2e8f0); border-top-left-radius: 8px; border-top-right-radius: 8px; }
    .prj-title-area { display: flex; align-items: center; gap: 12px; }
    .prj-title { font-size: 18px; font-weight: 600; color: var(--clp-text-primary, #1e293b); }
    .prj-badge-edit { background: var(--clp-primary-tint, #dbeafe); color: var(--clp-primary, #1e40af); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 500; border: 1px solid var(--clp-border, #bfdbfe); }
    .prj-btn-save { background: #2563eb; color: #fff; border: none; padding: 8px 20px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: 0.2s; }
    .prj-btn-save:hover { background: #1d4ed8; }
    .prj-btn-save:disabled { background: #94a3b8; cursor: not-allowed; }
    .dd-btn-delete { display: inline-flex; align-items: center; gap: 6px; background: #ef4444; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: 0.2s; }
    .dd-btn-delete:hover { background: #dc2626; }
    .uiverse-back-btn { position: relative; height: 36px; width: 108px; background: var(--clp-card-bg, #fff); border: 1px solid var(--clp-border, #e2e8f0); border-radius: 10px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.15); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 28px; width: 28px; background: #2563eb; border-radius: 7px; display: flex; align-items: center; justify-content: flex-start; padding-left: 7px; box-sizing: border-box; color: #fff; font-size: 14px; transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1); z-index: 1; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); }
    .uiverse-back-btn .btn-label { position: relative; font-size: 13px; font-weight: 600; color: var(--clp-text-primary, #0f172a); transition: color 0.25s ease; z-index: 2; }
    .uiverse-back-btn:hover .btn-label { color: #fff; }
    .prj-form-area { flex: 1; overflow-y: auto; background: var(--clp-card-bg, #fff); border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .prj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; margin-bottom: 24px; }
    .prj-fg { display: flex; flex-direction: column; gap: 6px; }
    .prj-label { font-size: 12px; font-weight: 500; color: var(--clp-text-secondary, #64748b); }
    .prj-star { color: #ef4444; }
    .prj-input { width: 100%; height: 36px; padding: 0 12px; border: 1px solid var(--clp-input-border, #cbd5e1); border-radius: 6px; font-family: 'Inter', sans-serif; font-size: 13px; color: var(--clp-text-primary, #1e293b); background: var(--clp-input-bg, #fff); outline: none; transition: border-color 0.2s; }
    .prj-input:focus { border-color: #2563eb; }
    .prj-section { margin-bottom: 24px; border-top: 1px solid var(--clp-border-subtle, #f1f5f9); padding-top: 24px; }
    .prj-section-header { display: flex; align-items: center; gap: 10px; font-size: 14.5px; font-weight: 600; color: var(--clp-text-primary, #1e293b); margin-bottom: 18px; }
    .dd-section-badge { background: var(--clp-primary-tint, #eff6ff); color: var(--clp-primary, #2563eb); border: 1px solid var(--clp-border, #bfdbfe); width: 26px; height: 26px; border-radius: 6px; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dd-subcard { background: var(--clp-card-bg, #ffffff); border: 1px solid var(--clp-border, #e2e8f0); border-radius: 10px; padding: 18px; margin-bottom: 18px; }
    .dd-subcard-header { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9); }
    .prj-table-wrap { border: 1px solid var(--clp-border, #cbd5e1); border-radius: 6px; overflow: visible; margin-bottom: 12px; }
    .prj-table { width: 100%; border-collapse: collapse; min-width: 500px; }
    .prj-table th { background: var(--clp-card-subtle, #f8fafc); padding: 10px 12px; text-align: left; font-size: 12px; font-weight: 500; color: var(--clp-text-secondary, #64748b); border-bottom: 1px solid var(--clp-border, #cbd5e1); border-right: 1px solid var(--clp-border, #cbd5e1); white-space: nowrap; }
    .prj-table td { padding: 8px 12px; border-bottom: 1px solid var(--clp-border, #e2e8f0); border-right: 1px solid var(--clp-border, #e2e8f0); font-size: 13px; color: var(--clp-text-primary, #1e293b); }
    .prj-nodata { text-align: center; padding: 32px; color: var(--clp-text-muted, #94a3b8); font-size: 13px; }
    .prj-btn-ghost { background: var(--clp-card-bg, #fff); border: 1px solid var(--clp-border, #cbd5e1); padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; color: var(--clp-text-secondary, #475569); }
    .prj-hint { font-size: 11px; color: var(--clp-text-secondary, #64748b); }
    .prj-loading { display: flex; justify-content: center; align-items: center; height: 100%; font-size: 16px; color: var(--clp-text-secondary, #64748b); }
    .dd-checkbox-group { display: flex; align-items: center; gap: 20px; padding-top: 6px; flex-wrap: wrap; }
    .dd-del-btn { cursor: pointer; color: var(--clp-text-muted, #94a3b8); font-size: 15px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px 8px; border-radius: 4px; }
    .dd-del-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
    .dd-del-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .dd-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    @media (max-width: 768px) {
      .prj-grid { grid-template-columns: 1fr; }
      .dd-checkbox-group { flex-direction: column; align-items: flex-start; gap: 10px; }
    }
  `;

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
              onClick={() => navigate("/departments")}
              title="Go Back"
            >
              <div className="green-box">←</div>
              <span className="btn-label">Go Back</span>
            </button>
            <span className="prj-title">{formData.department_name || dept.department_name}</span>
            <span className="prj-badge-edit">Editing</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="dd-btn-delete"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              <Trash2 size={14} />
              Delete
            </button>
            <button
              type="button"
              className="prj-btn-save"
              onClick={handleUpdate}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Updating..." : "Update Details"}
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="prj-form-area">
          <div style={{ display: "flex", gap: 8, borderBottom: "1px solid var(--clp-border, #e2e8f0)", marginBottom: 16 }}>
            <button
              type="button"
              style={{
                padding: "10px 16px",
                border: "none",
                borderBottom: "2px solid #2563eb",
                background: "transparent",
                color: "#2563eb",
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
              }}
            >
              Details
            </button>
          </div>

          {error && (
            <div className="dd-error">
              {error}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
            {/* 1. General Details */}
            <div style={{ marginBottom: 24 }}>
              <div className="prj-section-header">
                <div className="dd-section-badge">1</div>
                <span>{getDoctypeAlias('General')} Details</span>
                <span style={{ marginLeft: "auto", fontSize: 11.5, fontWeight: 500, color: "var(--clp-text-muted, #94a3b8)" }}>
                  Dept #{dept.id}
                </span>
              </div>
              <div className="prj-grid">
                <div className="prj-fg">
                  <label className="prj-label">Department Name <span className="prj-star">*</span></label>
                  <input
                    type="text"
                    name="department_name"
                    value={formData.department_name}
                    onChange={handleInputChange}
                    className="prj-input"
                    placeholder="Enter department name..."
                    required
                  />
                </div>

                <DepartmentSearchableSelect
                  label="Company"
                  required={true}
                  value={formData.company}
                  placeholder="Select or enter company..."
                  options={companies.map(c => ({
                    id: c.company_name || c.name,
                    label: c.company_name || c.name,
                    sublabel: c.country ? `${c.country}` : ''
                  }))}
                  onChange={(val) => setFormData(prev => ({ ...prev, company: val }))}
                  onCreateNew={() => setShowCompanyModal(true)}
                  createNewText="Create New Company"
                  allowCustom={true}
                />

                <DepartmentSearchableSelect
                  label="Parent Department"
                  value={formData.parent_department}
                  placeholder="Select parent department..."
                  options={departments.filter(d => String(d.id) !== String(id)).map(d => ({
                    id: d.department_name || d.name,
                    label: d.department_name || d.name,
                    sublabel: d.company ? `(${d.company})` : ''
                  }))}
                  onChange={(val) => setFormData(prev => ({ ...prev, parent_department: val }))}
                  allowCustom={true}
                />

                <div className="prj-fg">
                  <label className="prj-label">Settings</label>
                  <div className="dd-checkbox-group" style={{ gap: "24px", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "13px", color: "var(--clp-text-secondary, #334155)", fontWeight: 600 }}>Is Group:</span>
                      <span style={{ fontSize: "12px", color: formData.is_group ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)", fontWeight: formData.is_group ? 600 : 400 }}>Active</span>
                      <ToggleSwitch
                        checked={!!formData.is_group}
                        onChange={(e) => setFormData(prev => ({ ...prev, is_group: e?.target ? e.target.checked : !!e }))}
                      />
                      <span style={{ fontSize: "12px", color: !formData.is_group ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)", fontWeight: !formData.is_group ? 600 : 400 }}>Inactive</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "13px", color: "var(--clp-text-secondary, #334155)", fontWeight: 600 }}>Disabled:</span>
                      <span style={{ fontSize: "12px", color: formData.disabled ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)", fontWeight: formData.disabled ? 600 : 400 }}>Active</span>
                      <ToggleSwitch
                        checked={!!formData.disabled}
                        onChange={(e) => setFormData(prev => ({ ...prev, disabled: e?.target ? e.target.checked : !!e }))}
                      />
                      <span style={{ fontSize: "12px", color: !formData.disabled ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)", fontWeight: !formData.disabled ? 600 : 400 }}>Inactive</span>
                    </div>
                  </div>
                </div>

                <DepartmentSearchableSelect
                  label="Payroll Cost Center"
                  value={formData.payroll_cost_center}
                  placeholder="Select or enter cost center..."
                  options={costCenters.map(cc => ({
                    id: cc.cost_center_name || cc.costCenterName || cc.name,
                    label: cc.cost_center_name || cc.costCenterName || cc.name,
                    sublabel: cc.cost_center_number ? `#${cc.cost_center_number}` : ''
                  }))}
                  onChange={(val) => setFormData(prev => ({ ...prev, payroll_cost_center: val }))}
                  onCreateNew={handleNavigateToCreateCostCenter}
                  createNewText="Create New Cost Center"
                  allowCustom={true}
                />

                <DepartmentSearchableSelect
                  label="Leave Block List"
                  value={formData.leave_block_list}
                  placeholder="Select leave block list..."
                  options={leaveBlockLists.map(lbl => ({
                    id: lbl.leave_block_list_name || lbl.name,
                    label: lbl.leave_block_list_name || lbl.name,
                    sublabel: lbl.company ? `(${lbl.company})` : ''
                  }))}
                  onChange={(val) => setFormData(prev => ({ ...prev, leave_block_list: val }))}
                  onCreateNew={handleNavigateToCreateLeaveBlockList}
                  createNewText="Create New Leave Block List"
                  allowCustom={true}
                  hint="Days for which Holidays are blocked for this department."
                />
              </div>
            </div>

            {/* 2. Approvers Section */}
            <div className="prj-section">
              <div className="prj-section-header">
                <div className="dd-section-badge">2</div>
                <span>Approvers</span>
                <span style={{ marginLeft: "auto", fontSize: 11.5, fontWeight: 500, color: "var(--clp-text-muted, #94a3b8)" }}>
                  Edit approvers
                </span>
              </div>
              {renderApproverTable('Shift Request Approver', 'shift_request_approvers')}
              {renderApproverTable('Leave Approver', 'leave_approvers')}
              {renderApproverTable('Expense Approver', 'expense_approvers')}
            </div>
          </form>

          {/* Activity Log */}
          <div className="prj-section">
            <ActivityLog doctype="Department" docId={id} refreshKey={activityRefreshKey} />
          </div>
        </div>
      </div>

      {/* Company Modal */}
      <CompanyCreateModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        onSubmit={handleCompanyCreated}
        isEditing={false}
      />
    </>
  );
};

export default DetailDepartment;


