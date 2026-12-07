import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { API_BASE_URL } from "../../config";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Pencil, Plus, ChevronDown, X } from "lucide-react";
import CompanyCreateModal from "../company/CompanyCreateModal";
import RecordSidebar from "../common/RecordSidebar";
import ToggleSwitch from "../common/ToggleSwitch";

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
    <div className="dd-fg" ref={containerRef} style={{ position: 'relative' }}>
      {label && (
        <label className="dd-label">
          {label} {required && <span className="dd-star">*</span>}
        </label>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
          <input
            type="text"
            className="dd-input"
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

      {hint && <span className="dd-hint">{hint}</span>}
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
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      const response = await fetch(`${API_BASE_URL}/departments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update department');
      }

      const updatedData = await response.json();
      setDept(updatedData);
      setIsEditing(false);
      alert("Department updated successfully!");
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setIsSubmitting(false);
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

  const renderApproverTable = (title, type, isEditingMode) => (
    <div className="dd-card" style={{ marginBottom: 20 }}>
      <div className="dd-card-header" style={{ marginBottom: 16 }}>
        <div className="dd-section-badge" style={{ background: "#2563eb" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <span className="dd-card-title">{title}</span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
          {formData[type].length} approver{formData[type].length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="dd-table-wrap">
        <table className="dd-table">
          <thead>
            <tr>
              {isEditingMode && <th style={{ width: 40 }}><input type="checkbox" /></th>}
              <th style={{ width: 50 }}>No.</th>
              <th>Approver {isEditingMode && <span className="dd-star">*</span>}</th>
              {isEditingMode && <th style={{ width: 50, textAlign: "center" }}>✕</th>}
            </tr>
          </thead>
          <tbody>
            {formData[type].length === 0 ? (
              <tr>
                <td colSpan={isEditingMode ? 4 : 3}>
                  <div style={{ textAlign: "center", padding: "24px 0", color: "#94a3b8" }}>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>⚠️</div>
                    <div style={{ fontSize: 13 }}>No approvers added yet</div>
                    {isEditingMode && (
                      <button
                        type="button"
                        onClick={() => addApproverRow(type)}
                        className="dd-btn-ghost"
                        style={{ marginTop: 8 }}
                      >
                        + Add First Approver
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              formData[type].map((row, idx) => (
                <tr key={row.id || idx}>
                  {isEditingMode && <td><input type="checkbox" /></td>}
                  <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>
                  <td style={{ minWidth: 240 }}>
                    {isEditingMode ? (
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
                    ) : (
                      <span style={{ color: "#1e293b" }}>{row.approver}</span>
                    )}
                  </td>
                  {isEditingMode && (
                    <td style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        className="dd-del-btn"
                        onClick={() => removeApproverRow(type, idx)}
                        disabled={formData[type].length <= 1}
                      >
                        ?
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {isEditingMode && formData[type].length > 0 && (
        <div className="dd-table-actions">
          <button
            type="button"
            className="dd-btn-ghost"
            onClick={() => addApproverRow(type)}
          >
            + Add Row
          </button>
          <span className="dd-footer-hint">The first approver in the list will be set as default</span>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="dd-shell">
        <div className="dd-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div style={{ textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>Loading department details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dd-shell">
        <div className="dd-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div style={{ textAlign: "center", color: "#ef4444" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>{error}</div>
            <button
              className="dd-btn dd-btn-primary"
              onClick={() => navigate("/departments")}
              style={{ marginTop: 16 }}
            >
              Back to List
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!dept) return null;

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .dd-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'Inter', sans-serif; }
    .dd-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .dd-topbar-left { display: flex; align-items: center; gap: 12px; }
    .dd-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #2563eb, #1d4ed8); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dd-topbar-title { font-family: 'Inter', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .dd-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .dd-topbar-right { display: flex; align-items: center; gap: 10px; }
    .dd-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'Inter', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .dd-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .dd-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .dd-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; }
    .dd-btn-primary:hover { background: #087f5b; }
    .dd-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .dd-btn-warning { background: #2563eb; color: #ffffff; border: 1px solid transparent; }
    .dd-btn-warning:hover { background: #d97706; }
    .dd-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .dd-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .dd-body { flex: 1; display: flex; overflow: hidden; }
    .dd-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .dd-sidebar::-webkit-scrollbar { width: 4px; }
    .dd-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .dd-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .dd-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Inter', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .dd-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .dd-nav { padding: 14px 10px 0; }
    .dd-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .dd-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .dd-nav-link.active { background: #eff6ff; color: #2563eb; font-weight: 600; }
    .dd-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #2563eb; border-radius: 0 3px 3px 0; }
    .dd-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .dd-nav-link.active .dd-nav-link-dot { opacity: 1; }
    .dd-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .dd-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .dd-meta-item:hover { background: #f8fafc; }
    .dd-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .dd-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .dd-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .dd-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .dd-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .dd-main::-webkit-scrollbar { width: 6px; }
    .dd-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .dd-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .dd-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .dd-section-badge { background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; width: 26px; height: 26px; border-radius: 6px; font-size: 12px; font-weight: 700; font-family: 'Inter', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dd-card-title { font-family: 'Inter', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .dd-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .dd-fg { display: flex; flex-direction: column; gap: 6px; }
    .dd-label { font-size: 12.5px; font-weight: 600; color: #334155; text-transform: none; letter-spacing: 0; }
    .dd-star { color: #ef4444; }
    .dd-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'Inter', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .dd-input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
    .dd-input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .dd-checkbox-group { display: flex; align-items: center; gap: 20px; padding-top: 8px; flex-wrap: wrap; }
    .dd-checkbox-label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #475569; cursor: pointer; }
    .dd-checkbox-label input[type="checkbox"] { width: 16px; height: 16px; accent-color: #2563eb; cursor: pointer; }
    .dd-checkbox-label input[type="checkbox"]:disabled { cursor: not-allowed; opacity: 0.6; }
    .dd-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .dd-table { min-width: 400px; width: 100%; border-collapse: collapse; }
    .dd-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .dd-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .dd-table tr:last-child td { border-bottom: none; }
    .dd-ti { width: 100%; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'Inter', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .dd-ti:hover, .dd-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .dd-ti:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .dd-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .dd-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'Inter', sans-serif; }
    .dd-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    .dd-del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .dd-del-btn:hover { color: #ef4444; background: #fef2f2; }
    .dd-del-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .dd-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .dd-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .dd-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    .dd-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
    .dd-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
    .dd-status-badge.view { background: #e0f2fe; color: #0284c7; }
    .dd-status-badge.edit { background: #fef3c7; color: #d97706; }
    .dd-hint { font-size: 11px; color: #94a3b8; margin-top: 4px; }
    .dd-view-value { padding: 8px 0; font-size: 14px; color: #0f172a; font-weight: 500; }
    .dd-view-value-empty { color: #94a3b8; font-style: italic; font-weight: 400; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .dd-sidebar { display: none; } 
      .dd-main { padding: 16px; }
      .dd-two-col { grid-template-columns: 1fr; }
      .dd-topbar-title { font-size: 13px; }
      .dd-topbar-sub { display: none; }
      .dd-checkbox-group { flex-direction: column; gap: 10px; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="dd-shell">

        {/* TOP BAR */}
        <div className="dd-topbar">
          <div className="dd-topbar-left">
            <div className="dd-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="dd-topbar-title">
              {isEditing ? `Edit ${getDoctypeAlias('Department')}` : `${getDoctypeAlias('Department')} Details`}
              <span className="dd-topbar-sub">
                {isEditing ? "— Update fields" : `— #${dept.id}`}
              </span>
            </span>
          </div>

          <div className="dd-topbar-right">
            {!isEditing ? (
              <>
                <span className="dd-status-badge view">View Mode</span>
                <button
                  type="button"
                  className="dd-btn dd-btn-warning"
                  onClick={() => setIsEditing(true)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Edit
                </button>
                <button
                  type="button"
                  className="dd-btn dd-btn-secondary"
                  onClick={() => navigate("/departments")}
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <span className="dd-status-badge edit" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Pencil size={12} /> Editing</span>
                <button
                  type="button"
                  className="dd-btn dd-btn-secondary"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      department_name: dept.department_name || '',
                      company: dept.company || '',
                      parent_department: dept.parent_department || '',
                      is_group: dept.is_group || false,
                      disabled: dept.disabled || false,
                      payroll_cost_center: dept.payroll_cost_center || '',
                      leave_block_list: dept.leave_block_list || '',
                      shift_request_approvers: dept.shift_request_approvers || [],
                      leave_approvers: dept.leave_approvers || [],
                      expense_approvers: dept.expense_approvers || []
                    });
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="dd-btn dd-btn-primary"
                  onClick={handleUpdate}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="dd-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Update
                    </>
                  )}
                </button>
              </>
            )}

          </div>
        </div>

        {/* body */}
        <div className="dd-body" style={{ flexDirection: "row-reverse" }}>

          {/* SIDEBAR */}
          <aside className="dd-sidebar" style={{ width: "300px", minWidth: "300px", padding: "16px 16px 16px 0", background: "transparent", borderRight: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>Live Summary</span>
                <span style={{ fontSize: "11px", fontWeight: 600, color: "#2563eb", background: "#eff6ff", padding: "2px 8px", borderRadius: "999px" }}>Department</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#eff6ff", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "13px", flexShrink: 0 }}>
                  {getInitials(formData.department_name || dept.department_name)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {formData.department_name || dept.department_name}
                  </div>
                  <div style={{ fontSize: "12px", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {formData.company || dept.company || "No Company"}
                  </div>
                </div>
              </div>
            </div>
            <RecordSidebar doctype="Department" docId={id} />
          </aside>

          {/* MAIN */}
          <main className="dd-main">
            {error && (
              <div className="dd-error">
                {error}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
              {/* 1. General Details */}
              <div className="dd-card">
                <div className="dd-card-header">
                  <div className="dd-section-badge">1</div>
                  <span className="dd-card-title"> {getDoctypeAlias('General')} Details </span>
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                    Dept #{dept.id}
                  </span>
                </div>
                <div className="dd-two-col">
                  <div className="dd-fg">
                    <label className="dd-label">Department Name <span className="dd-star">*</span></label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="department_name"
                        value={formData.department_name}
                        onChange={handleInputChange}
                        className="dd-input"
                        placeholder="Enter department name..."
                        required
                      />
                    ) : (
                      <div className="dd-view-value">{dept.department_name}</div>
                    )}
                  </div>
                  {isEditing ? (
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
                  ) : (
                    <div className="dd-fg">
                      <label className="dd-label">Company <span className="dd-star">*</span></label>
                      <div className="dd-view-value">{dept.company}</div>
                    </div>
                  )}

                  {isEditing ? (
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
                  ) : (
                    <div className="dd-fg">
                      <label className="dd-label">Parent Department</label>
                      <div className="dd-view-value">{dept.parent_department || <span className="dd-view-value-empty">—</span>}</div>
                    </div>
                  )}

                  <div className="dd-fg">
                    <label className="dd-label">Settings</label>
                    <div className="dd-checkbox-group" style={{ gap: "24px", flexWrap: "wrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "13px", color: "#334155", fontWeight: 600 }}>Is Group:</span>
                        <span style={{ fontSize: "12px", color: formData.is_group ? "#0f172a" : "#94a3b8", fontWeight: formData.is_group ? 600 : 400 }}>Active</span>
                        <ToggleSwitch
                          checked={!!formData.is_group}
                          onChange={(e) => setFormData(prev => ({ ...prev, is_group: e?.target ? e.target.checked : !!e }))}
                          disabled={!isEditing}
                        />
                        <span style={{ fontSize: "12px", color: !formData.is_group ? "#0f172a" : "#94a3b8", fontWeight: !formData.is_group ? 600 : 400 }}>Inactive</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "13px", color: "#334155", fontWeight: 600 }}>Disabled:</span>
                        <span style={{ fontSize: "12px", color: formData.disabled ? "#0f172a" : "#94a3b8", fontWeight: formData.disabled ? 600 : 400 }}>Active</span>
                        <ToggleSwitch
                          checked={!!formData.disabled}
                          onChange={(e) => setFormData(prev => ({ ...prev, disabled: e?.target ? e.target.checked : !!e }))}
                          disabled={!isEditing}
                        />
                        <span style={{ fontSize: "12px", color: !formData.disabled ? "#0f172a" : "#94a3b8", fontWeight: !formData.disabled ? 600 : 400 }}>Inactive</span>
                      </div>
                    </div>
                  </div>

                  {isEditing ? (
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
                  ) : (
                    <div className="dd-fg">
                      <label className="dd-label">Payroll Cost Center</label>
                      <div className="dd-view-value">{dept.payroll_cost_center || <span className="dd-view-value-empty">—</span>}</div>
                    </div>
                  )}

                  {isEditing ? (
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
                  ) : (
                    <div className="dd-fg">
                      <label className="dd-label">Leave Block List</label>
                      <div className="dd-view-value">{dept.leave_block_list || <span className="dd-view-value-empty">—</span>}</div>
                      <span className="dd-hint">Days for which Holidays are blocked for this department.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Approvers Section */}
              <div className="dd-card">
                <div className="dd-card-header">
                  <div className="dd-section-badge" style={{ background: "#2563eb" }}>2</div>
                  <span className="dd-card-title">Approvers</span>
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                    {isEditing ? "Edit approvers" : "View approvers"}
                  </span>
                </div>

                {renderApproverTable('Shift Request Approver', 'shift_request_approvers', isEditing)}
                {renderApproverTable('Leave Approver', 'leave_approvers', isEditing)}
                {renderApproverTable('Expense Approver', 'expense_approvers', isEditing)}
              </div>
            </form>
          </main>
        </div>

        {/* FOOTER */}
        <div className="dd-footer">
          <span className="dd-footer-hint">
            {isEditing ? "Make changes and click Update" : "Click Edit to modify this department"}
          </span>
          <div style={{ display: "flex", gap: "10px" }}>
            {!isEditing ? (
              <>
                <button
                  type="button"
                  className="dd-btn dd-btn-secondary"
                  onClick={() => navigate("/departments")}
                >
                  ← Back to List
                </button>
                <button
                  type="button"
                  className="dd-btn dd-btn-warning"
                  onClick={() => setIsEditing(true)}
                >
                  Edit {getDoctypeAlias('Department')}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="dd-btn dd-btn-secondary"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      department_name: dept.department_name || '',
                      company: dept.company || '',
                      parent_department: dept.parent_department || '',
                      is_group: dept.is_group || false,
                      disabled: dept.disabled || false,
                      payroll_cost_center: dept.payroll_cost_center || '',
                      leave_block_list: dept.leave_block_list || '',
                      shift_request_approvers: dept.shift_request_approvers || [],
                      leave_approvers: dept.leave_approvers || [],
                      expense_approvers: dept.expense_approvers || []
                    });
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="dd-btn dd-btn-primary"
                  onClick={handleUpdate}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="dd-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Update Department
                    </>
                  )}
                </button>
              </>
            )}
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


