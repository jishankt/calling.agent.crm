import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from "react-router-dom";
import { Plus, ChevronDown, X, Trash2, CheckCircle2, MoreVertical, Settings } from "lucide-react";

// In-place creation modal for Company
import CompanyCreateModal from "../company/CompanyCreateModal";
import CustomizeFormModal from "../CustomizeFormModal";
import ToggleSwitch from "../common/ToggleSwitch";

// --- REUSABLE SEARCHABLE SELECT WITH CREATE NEW OPTION ---
function DepartmentSearchableSelect({
  label,
  required = false,
  value,
  options = [], // [{ id, label, sublabel }] or string[]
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
    <div className="cd-fg" ref={containerRef} style={{ position: 'relative' }}>
      {label && (
        <label className="cd-label">
          {label} {required && <span className="cd-star">*</span>}
        </label>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
          <input
            type="text"
            className="cd-input"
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
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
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
                      backgroundColor: isSelected ? '#f8fafc' : 'transparent',
                      color: isSelected ? '#2563eb' : '#1e293b',
                      fontWeight: isSelected ? '600' : '400',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'background-color 0.12s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = '#f8fafc';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <span>{opt.label}</span>
                    {opt.sublabel && (
                      <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: '8px' }}>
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
                  color: '#94a3b8',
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
                  color: '#2563eb',
                  backgroundColor: '#ffffff',
                  borderTop: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'background-color 0.12s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
              >
                <Plus size={14} />
                <span>{createNewText.replace(/^\+\s*/, '')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {hint && <span className="cd-hint">{hint}</span>}
    </div>
  );
}

// --- MAIN CREATE DEPARTMENT COMPONENT ---
const CreateDepartment = () => {
  const navigate = useNavigate();
  const location = useLocation();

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

  const [loading, setLoading] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const actionMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);
  const [error, setError] = useState(null);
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

  // Modal states
  const [showCompanyModal, setShowCompanyModal] = useState(false);

  // Fetch dropdown dependencies
  const fetchDependencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

      const [compRes, deptRes, ccRes, lblRes, userRes] = await Promise.all([
        fetch(`${API_BASE_URL}/companies?limit=200`, { headers }).catch(() => null),
        fetch(`${API_BASE_URL}/departments/`, { headers }).catch(() => null),
        fetch(`${API_BASE_URL}/cost-centers?limit=200`, { headers })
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

      // Auto-restore draft text if returning from Cost Center or Leave Block List creation
      const cachedDraft = sessionStorage.getItem('department_form_draft');
      if (cachedDraft) {
        try {
          const parsed = JSON.parse(cachedDraft);
          sessionStorage.removeItem('department_form_draft');

          // Check if returning with newly created cost center
          const newlyCostCenter = location.state?.newCostCenterValue || location.state?.newCostCenter || sessionStorage.getItem('newlyCreatedCostCenter');
          if (newlyCostCenter) {
            parsed.payroll_cost_center = newlyCostCenter;
            sessionStorage.removeItem('newlyCreatedCostCenter');
          }

          // Check if returning with newly created leave block list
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

  useEffect(() => {
    fetchDependencies();
  }, [location.state]);

  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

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

  // Creation callbacks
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

  const saveDepartment = async () => {
    if (!formData.department_name.trim()) {
      setError("Department Name is required.");
      return;
    }
    if (!formData.company.trim()) {
      setError("Company is required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('access_token');
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };

      const response = await fetch(`${API_BASE_URL}/departments/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(formData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to save department');
      }
      const data = await response.json();
      alert(`Department saved successfully! ID: ${data.id}`);
      const returnUrl = location.state?.returnUrl || sessionStorage.getItem("departmentReturnUrl");
      const deptName = formData.department_name || "";
      if (deptName) sessionStorage.setItem("newlyCreatedDepartment", deptName);
      if (returnUrl) {
        sessionStorage.removeItem("departmentReturnUrl");
        navigate(returnUrl, { replace: true, state: { newDepartment: deptName } });
      } else {
        navigate("/departments");
      }
    } catch (error) {
      setError(error.message);
      console.error(error);
    } finally {
      setLoading(false);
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
    <div className="cd-card" style={{ marginBottom: 20 }}>
      <div className="cd-card-header" style={{ marginBottom: 16 }}>
        <div className="cd-section-badge" style={{ background: "#2563eb" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <span className="cd-card-title">{title}</span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
          {formData[type].length} approver{formData[type].length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="cd-table-wrap">
        <table className="cd-table">
          <thead>
            <tr>
              <th style={{ width: 40 }}><input type="checkbox" /></th>
              <th style={{ width: 50 }}>No.</th>
              <th>Approver <span className="cd-star">*</span></th>
              <th style={{ width: 50, textAlign: "center" }}>✕</th>
            </tr>
          </thead>
          <tbody>
            {formData[type].length === 0 ? (
              <tr>
                <td colSpan="4">
                  <div style={{ textAlign: "center", padding: "24px 0", color: "#94a3b8" }}>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>⚠️</div>
                    <div style={{ fontSize: 13 }}>No approvers added yet</div>
                    <button
                      type="button"
                      onClick={() => addApproverRow(type)}
                      className="cd-btn-ghost"
                      style={{ marginTop: 8 }}
                    >
                      + Add First Approver
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              formData[type].map((row, idx) => (
                <tr key={idx}>
                  <td><input type="checkbox" /></td>
                  <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>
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
                      className="cd-del-btn"
                      onClick={() => removeApproverRow(type, idx)}
                      disabled={formData[type].length <= 1}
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
        <div className="cd-table-actions">
          <button
            type="button"
            className="cd-btn-ghost"
            onClick={() => addApproverRow(type)}
          >
            + Add Row
          </button>
          <span className="cd-footer-hint">The first approver in the list will be set as default</span>
        </div>
      )}
    </div>
  );

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .cd-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'Inter', sans-serif; }
    .cd-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .cd-topbar-left { display: flex; align-items: center; gap: 12px; }
    .cd-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #2563eb, #1d4ed8); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .cd-topbar-title { font-family: 'Inter', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .cd-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .cd-topbar-right { display: flex; align-items: center; gap: 10px; }
    .cd-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'Inter', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .cd-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .cd-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .cd-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; }
    .cd-btn-primary:hover { background: #1d4ed8; }
    .cd-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .cd-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .cd-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .cd-body { flex: 1; display: flex; overflow: hidden; }
    .cd-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .cd-sidebar::-webkit-scrollbar { width: 4px; }
    .cd-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .cd-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .cd-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Inter', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .cd-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .cd-nav { padding: 14px 10px 0; }
    .cd-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .cd-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .cd-nav-link.active { background: #eff6ff; color: #2563eb; font-weight: 600; }
    .cd-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #2563eb; border-radius: 0 3px 3px 0; }
    .cd-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .cd-nav-link.active .cd-nav-link-dot { opacity: 1; }
    .cd-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .cd-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .cd-meta-item:hover { background: #f8fafc; }
    .cd-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .cd-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .cd-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .cd-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .cd-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .cd-main::-webkit-scrollbar { width: 6px; }
    .cd-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .cd-card { background: var(--clp-card-bg, #ffffff); border: 1px solid var(--clp-border, #e9ecf2); border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; overflow: visible; }
    .cd-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9); }
    .cd-section-badge { background: #2563eb; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Inter', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .cd-card-title { font-family: 'Inter', sans-serif; font-size: 14.5px; font-weight: 700; color: var(--clp-text-primary, #0f172a); }
    .cd-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .cd-fg { display: flex; flex-direction: column; gap: 6px; }
    .cd-label { font-size: 12px; font-weight: 600; color: var(--clp-text-secondary, #475569); }
    .cd-star { color: #ef4444; }
    .cd-input { height: 38px; padding: 0 11px; border: 1px solid var(--clp-input-border, #cbd5e1); border-radius: 7px; font-size: 13.5px; font-family: 'Inter', sans-serif; color: var(--clp-text-primary, #1e293b); background: var(--clp-input-bg, #ffffff); outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .cd-input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
    .cd-input:disabled { background: var(--clp-card-subtle, #f8fafc); color: var(--clp-text-muted, #64748b); cursor: not-allowed; }
    .cd-checkbox-group { display: flex; align-items: center; gap: 20px; padding-top: 8px; flex-wrap: wrap; }
    .cd-checkbox-label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--clp-text-secondary, #475569); cursor: pointer; }
    .cd-checkbox-label input[type="checkbox"] { width: 16px; height: 16px; accent-color: #2563eb; cursor: pointer; }
    .cd-table-wrap { border: 1px solid var(--clp-border, #e2e8f0); border-radius: 8px; overflow: visible; }
    .cd-table { min-width: 400px; width: 100%; border-collapse: collapse; }
    .cd-table th { background: var(--clp-card-subtle, #f8fafc); padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: var(--clp-text-secondary, #475569); border-bottom: 1px solid var(--clp-border, #e2e8f0); white-space: nowrap; text-align: left; }
    .cd-table td { padding: 7px 10px; border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9); vertical-align: middle; color: var(--clp-text-primary, #1e293b); }
    .cd-table tr:last-child td { border-bottom: none; }
    .cd-ti { width: 100%; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'Inter', sans-serif; background: transparent; outline: none; color: var(--clp-text-primary, #1e293b); transition: border-color 0.15s; }
    .cd-ti:hover, .cd-ti:focus { border-color: var(--clp-input-border, #cbd5e1); background: var(--clp-input-bg, #ffffff); }
    .cd-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .cd-btn-ghost { background: var(--clp-card-bg, #ffffff); border: 1px solid var(--clp-border, #e2e8f0); color: var(--clp-text-secondary, #475569); padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'Inter', sans-serif; }
    .cd-btn-ghost:hover { background: var(--clp-card-subtle, #f8fafc); border-color: #94a3b8; }
    .cd-del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .cd-del-btn:hover { color: #ef4444; background: #fef2f2; }
    .cd-del-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .cd-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .cd-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .cd-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    .cd-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
    .cd-hint { font-size: 11px; color: #94a3b8; margin-top: 4px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .cd-sidebar { display: none; } 
      .cd-main { padding: 16px; }
      .cd-two-col { grid-template-columns: 1fr; }
      .cd-topbar-title { font-size: 13px; }
      .cd-topbar-sub { display: none; }
      .cd-checkbox-group { flex-direction: column; gap: 10px; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(-1)}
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
              <h1 className="clp-title">New {getDoctypeAlias("Department")}</h1>
              <span className="clp-status-pill clp-status-draft">
                <span className="clp-status-dot" />
                Not Saved
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={actionMenuRef}>
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                style={{ width: 34, height: 34, padding: 0, justifyContent: "center" }}
                onClick={() => setActionMenuOpen(prev => !prev)}
                title="Actions"
                aria-label="Actions (Customize Form)"
              >
                <MoreVertical size={16} />
              </button>
              {actionMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    right: 0,
                    background: "var(--clp-card-bg, #ffffff)",
                    border: "1px solid var(--clp-border, #e2e8f0)",
                    borderRadius: 8,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    zIndex: 100,
                    minWidth: 160,
                    overflow: "hidden"
                  }}
                >
                  <button
                    type="button"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      width: "100%",
                      padding: "10px 14px",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontSize: 13,
                      color: "var(--clp-text-primary, #1e293b)",
                      textAlign: "left"
                    }}
                    onClick={() => {
                      setActionMenuOpen(false);
                      setShowCustomizeModal(true);
                    }}
                  >
                    <Settings size={14} color="#64748b" />
                    Customize Form
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={saveDepartment}
              disabled={loading}
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    {loading ? (
                      <>
                        <span className="cd-spinner" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} strokeWidth={2.5} />
                        <span>Save {getDoctypeAlias("Department")}</span>
                      </>
                    )}
                  </span>
                </span>
              </span>
            </button>

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </header>

        <div className="clp-workspace">
          <div className="clp-container">
            <div className="clp-main-content-layout">
              <div className="clp-form-column">
                {error && (
                  <div className="cd-error">
                    {error}
                  </div>
                )}

                <form onSubmit={(e) => { e.preventDefault(); saveDepartment(); }}>
                  {/* 1. General Details */}
                  <div className="cd-card">
                    <div className="cd-card-header">
                      <div className="cd-section-badge">01</div>
                      <span className="cd-card-title">{getDoctypeAlias('General')} Details</span>
                    </div>
                    <div className="cd-two-col">
                      <div className="cd-fg">
                        <label className="cd-label">Department Name <span className="cd-star">*</span></label>
                        <input
                          type="text"
                          name="department_name"
                          value={formData.department_name}
                          onChange={handleInputChange}
                          className="cd-input"
                          placeholder="Enter department name..."
                          required
                        />
                      </div>

                      {/* Company Dropdown */}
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

                      {/* Parent Department Dropdown */}
                      <DepartmentSearchableSelect
                        label="Parent Department"
                        value={formData.parent_department}
                        placeholder="Select parent department..."
                        options={departments.map(d => ({
                          id: d.department_name || d.name,
                          label: d.department_name || d.name,
                          sublabel: d.company ? `(${d.company})` : ''
                        }))}
                        onChange={(val) => setFormData(prev => ({ ...prev, parent_department: val }))}
                        allowCustom={true}
                      />

                      <div className="cd-fg">
                        <label className="cd-label">Settings</label>
                        <div className="cd-checkbox-group" style={{ gap: "24px", flexWrap: "wrap" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontSize: "13px", color: "#334155", fontWeight: 600 }}>Is Group:</span>
                            <span style={{ fontSize: "12px", color: formData.is_group ? "#0f172a" : "#94a3b8", fontWeight: formData.is_group ? 600 : 400 }}>Active</span>
                            <ToggleSwitch
                              checked={!!formData.is_group}
                              onChange={(e) => setFormData(prev => ({ ...prev, is_group: e?.target ? e.target.checked : !!e }))}
                            />
                            <span style={{ fontSize: "12px", color: !formData.is_group ? "#0f172a" : "#94a3b8", fontWeight: !formData.is_group ? 600 : 400 }}>Inactive</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontSize: "13px", color: "#334155", fontWeight: 600 }}>Disabled:</span>
                            <span style={{ fontSize: "12px", color: formData.disabled ? "#0f172a" : "#94a3b8", fontWeight: formData.disabled ? 600 : 400 }}>Active</span>
                            <ToggleSwitch
                              checked={!!formData.disabled}
                              onChange={(e) => setFormData(prev => ({ ...prev, disabled: e?.target ? e.target.checked : !!e }))}
                            />
                            <span style={{ fontSize: "12px", color: !formData.disabled ? "#0f172a" : "#94a3b8", fontWeight: !formData.disabled ? 600 : 400 }}>Inactive</span>
                          </div>
                        </div>
                      </div>

                      {/* Payroll Cost Center Dropdown */}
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

                      {/* Leave Block List Dropdown */}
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
                  <div className="cd-card">
                    <div className="cd-card-header">
                      <div className="cd-section-badge" style={{ background: "#2563eb" }}>02</div>
                      <span className="cd-card-title">Approvers</span>
                      <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                        The first Approver in the list will be set as the default Approver.
                      </span>
                    </div>

                    {renderApproverTable('Shift Request Approver', 'shift_request_approvers')}
                    {renderApproverTable('Leave Approver', 'leave_approvers')}
                    {renderApproverTable('Expense Approver', 'expense_approvers')}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* In-place Company Create Modal */}
      <CompanyCreateModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        onSubmit={handleCompanyCreated}
        isEditing={false}
      />
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Department"
      />
    </>
  );
};

export default CreateDepartment;