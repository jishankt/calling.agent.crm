import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { API_BASE_URL } from "../../config";
import { useParams, useNavigate } from "react-router-dom";
import { Pencil, Plus, ChevronDown, X } from "lucide-react";
import CompanyCreateModal from "../company/CompanyCreateModal";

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
  "Study Leave"
];

// --- REUSABLE SEARCHABLE SELECT WITH CREATE NEW OPTION ---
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
  hint = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    return (options || []).map(opt => {
      if (typeof opt === 'object' && opt !== null) {
        return {
          id: opt.id ?? opt.value ?? opt.company_name ?? opt.name ?? opt.username ?? opt.email,
          label: opt.label ?? opt.company_name ?? opt.name ?? opt.full_name ?? opt.username ?? opt.email ?? String(opt.id),
          sublabel: opt.sublabel ?? (opt.country || (opt.email && (opt.name || opt.full_name) ? opt.email : (opt.username ? `@${opt.username}` : ''))) ?? ""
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
    <div className={label ? "dl-fg" : ""} ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      {label && (
        <label className="dl-label">
          {label} {required && <span className="dl-star">*</span>}
        </label>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
          <input
            type="text"
            className={label ? "dl-input" : "dl-ti"}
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
              cursor: disabled ? 'not-allowed' : 'text',
              backgroundColor: label ? '#ffffff' : (isOpen ? '#ffffff' : 'transparent')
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
              minWidth: '220px',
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
                      color: isSelected ? '#099268' : '#1e293b',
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
                  color: '#099268',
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

      {hint && <span className="dl-hint" style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{hint}</span>}
    </div>
  );
}

const DetailLeaveBlockList = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    leave_block_list_name: '',
    leave_type: '',
    company: '',
    applies_to_company: false,
    leave_block_list_dates: [],
    leave_block_list_allowed: []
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
  const [users, setUsers] = useState([]);
  const [showCompanyModal, setShowCompanyModal] = useState(false);

  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  useEffect(() => {
    const fetchDependencies = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

        const [compRes, userRes] = await Promise.all([
          fetch(`${API_BASE_URL}/companies?limit=200`, { headers }).catch(() => null),
          fetch(`${API_BASE_URL}/users`, { headers }).catch(() => null)
        ]);

        if (compRes && compRes.ok) {
          const compData = await compRes.json();
          const list = compData.data || compData || [];
          setCompanies(Array.isArray(list) ? list : []);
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
    const compName = newComp.company_name || newComp.name || '';
    setCompanies(prev => [newComp, ...prev.filter(c => (c.company_name || c.name) !== compName)]);
    setFormData(prev => ({ ...prev, company: compName }));
    setShowCompanyModal(false);
  };

  useEffect(() => {
    if (id) {
      fetch(`${API_BASE_URL}/leave-block-lists/${id}`)
        .then(res => {
          if (!res.ok) {
            if (res.status === 404) throw new Error("Leave Block List not found.");
            throw new Error("Failed to fetch details");
          }
          return res.json();
        })
        .then(data => {
          setRecord(data);
          setFormData({
            leave_block_list_name: data.leave_block_list_name || '',
            leave_type: data.leave_type || '',
            company: data.company || '',
            applies_to_company: data.applies_to_company || false,
            leave_block_list_dates: data.leave_block_list_dates || [],
            leave_block_list_allowed: data.leave_block_list_allowed || []
          });
          setLoading(false);
        })
        .catch(err => {
          setError(err.message);
          setLoading(false);
          console.error(err);
        });
    }
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleChildChange = (arrayName, index, field, value) => {
    const updatedArray = [...formData[arrayName]];
    updatedArray[index][field] = value;
    setFormData({ ...formData, [arrayName]: updatedArray });
  };

  const addDateRow = () => {
    setFormData(prev => ({
      ...prev,
      leave_block_list_dates: [...prev.leave_block_list_dates, { block_date: '', reason: '' }]
    }));
  };

  const removeDateRow = (index) => {
    if (formData.leave_block_list_dates.length > 1) {
      const updatedArray = formData.leave_block_list_dates.filter((_, i) => i !== index);
      setFormData({ ...formData, leave_block_list_dates: updatedArray });
    }
  };

  const addAllowedRow = () => {
    setFormData(prev => ({
      ...prev,
      leave_block_list_allowed: [...prev.leave_block_list_allowed, { allow_user: '' }]
    }));
  };

  const removeAllowedRow = (index) => {
    if (formData.leave_block_list_allowed.length > 1) {
      const updatedArray = formData.leave_block_list_allowed.filter((_, i) => i !== index);
      setFormData({ ...formData, leave_block_list_allowed: updatedArray });
    }
  };

  const handleUpdate = async () => {
    if (!formData.leave_block_list_name.trim()) {
      setError("Leave Block List Name is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/leave-block-lists/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update leave block list');
      }

      const updatedData = await response.json();
      setRecord(updatedData);
      setIsEditing(false);
      alert("Leave Block List updated successfully!");
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return "LB";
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

  const renderDateTable = () => (
    <div className="dl-card" style={{ marginBottom: 24 }}>
      <div className="dl-card-header" style={{ marginBottom: 16 }}>
        <div className="dl-section-badge" style={{ background: "#f59e0b" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <span className="dl-card-title">Block Days</span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
          {formData.leave_block_list_dates.length} date{formData.leave_block_list_dates.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="dl-table-wrap">
        <table className="dl-table">
          <thead>
            <tr>
              {isEditing && <th style={{ width: 40 }}><input type="checkbox" /></th>}
              <th style={{ width: 50 }}>No.</th>
              <th>Block Date {isEditing && <span className="dl-star">*</span>}</th>
              <th>Reason {isEditing && <span className="dl-star">*</span>}</th>
              {isEditing && <th style={{ width: 50, textAlign: "center" }}>✕</th>}
            </tr>
          </thead>
          <tbody>
            {formData.leave_block_list_dates.length === 0 ? (
              <tr>
                <td colSpan={isEditing ? 5 : 4}>
                  <div style={{ textAlign: "center", padding: "32px 0", color: "#94a3b8" }}>
                    <div style={{ fontSize: 32, marginBottom: 4 }}>⚠️</div>
                    <div style={{ fontSize: 13 }}>No block dates added yet</div>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={addDateRow}
                        className="dl-btn-ghost"
                        style={{ marginTop: 8 }}
                      >
                        + Add First Date
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              formData.leave_block_list_dates.map((row, idx) => (
                <tr key={row.id || idx}>
                  {isEditing && <td><input type="checkbox" /></td>}
                  <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>
                  <td>
                    {isEditing ? (
                      <input
                        type="date"
                        className="dl-ti"
                        value={row.block_date}
                        onChange={(e) => handleChildChange('leave_block_list_dates', idx, 'block_date', e.target.value)}
                      />
                    ) : (
                      <span style={{ color: "#1e293b" }}>{row.block_date}</span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <input
                        type="text"
                        className="dl-ti"
                        value={row.reason}
                        onChange={(e) => handleChildChange('leave_block_list_dates', idx, 'reason', e.target.value)}
                        placeholder="Enter reason..."
                      />
                    ) : (
                      <span style={{ color: "#475569" }}>{row.reason}</span>
                    )}
                  </td>
                  {isEditing && (
                    <td style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        className="dl-del-btn"
                        onClick={() => removeDateRow(idx)}
                        disabled={formData.leave_block_list_dates.length <= 1}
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
      {isEditing && formData.leave_block_list_dates.length > 0 && (
        <div className="dl-table-actions">
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="dl-btn-ghost" onClick={addDateRow}>
              + Add Row
            </button>
            <button type="button" className="dl-btn-ghost">
              + Add Day-wise Dates
            </button>
          </div>
          <span className="dl-footer-hint">Stop users from making Leave Applications on these days</span>
        </div>
      )}
    </div>
  );

  const renderAllowedTable = () => (
    <div className="dl-card">
      <div className="dl-card-header" style={{ marginBottom: 16 }}>
        <div className="dl-section-badge" style={{ background: "#8b5cf6" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        </div>
        <span className="dl-card-title">Allow Users</span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
          {formData.leave_block_list_allowed.length} user{formData.leave_block_list_allowed.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="dl-table-wrap">
        <table className="dl-table">
          <thead>
            <tr>
              {isEditing && <th style={{ width: 40 }}><input type="checkbox" /></th>}
              <th style={{ width: 50 }}>No.</th>
              <th>Allow User {isEditing && <span className="dl-star">*</span>}</th>
              {isEditing && <th style={{ width: 50, textAlign: "center" }}>✕</th>}
            </tr>
          </thead>
          <tbody>
            {formData.leave_block_list_allowed.length === 0 ? (
              <tr>
                <td colSpan={isEditing ? 4 : 3}>
                  <div style={{ textAlign: "center", padding: "32px 0", color: "#94a3b8" }}>
                    <div style={{ fontSize: 32, marginBottom: 4 }}>⚠️</div>
                    <div style={{ fontSize: 13 }}>No users added yet</div>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={addAllowedRow}
                        className="dl-btn-ghost"
                        style={{ marginTop: 8 }}
                      >
                        + Add First User
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              formData.leave_block_list_allowed.map((row, idx) => (
                <tr key={row.id || idx}>
                  {isEditing && <td><input type="checkbox" /></td>}
                  <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>
                  <td style={{ minWidth: 240 }}>
                    {isEditing ? (
                      <LeaveBlockSearchableSelect
                        value={row.allow_user}
                        placeholder="Select or enter user..."
                        options={users.map(u => ({
                          id: u.username || u.name || u.email,
                          label: u.name || u.full_name || u.username || u.email,
                          sublabel: u.email && (u.name || u.full_name) ? u.email : (u.username ? `@${u.username}` : '')
                        }))}
                        onChange={(val) => handleChildChange('leave_block_list_allowed', idx, 'allow_user', val)}
                        allowCustom={true}
                      />
                    ) : (
                      <span style={{ color: "#1e293b" }}>{row.allow_user}</span>
                    )}
                  </td>
                  {isEditing && (
                    <td style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        className="dl-del-btn"
                        onClick={() => removeAllowedRow(idx)}
                        disabled={formData.leave_block_list_allowed.length <= 1}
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
      {isEditing && formData.leave_block_list_allowed.length > 0 && (
        <div className="dl-table-actions">
          <button type="button" className="dl-btn-ghost" onClick={addAllowedRow}>
            + Add Row
          </button>
          <span className="dl-footer-hint">Allow these users to approve Leave Applications for block days</span>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="dl-shell">
        <div className="dl-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div style={{ textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>Loading leave block list details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dl-shell">
        <div className="dl-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div style={{ textAlign: "center", color: "#ef4444" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>{error}</div>
            <button 
              className="dl-btn dl-btn-primary" 
              onClick={() => navigate("/leave-block-lists")}
              style={{ marginTop: 16 }}
            >
              Back to List
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!record) return null;

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .dl-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .dl-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .dl-topbar-left { display: flex; align-items: center; gap: 12px; }
    .dl-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dl-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .dl-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .dl-topbar-right { display: flex; align-items: center; gap: 10px; }
    .dl-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .dl-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .dl-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .dl-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .dl-btn-primary:hover { background: #087f5b; }
    .dl-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .dl-btn-warning { background: #f59e0b; color: #ffffff; border: 1px solid transparent; }
    .dl-btn-warning:hover { background: #d97706; }
    .dl-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .dl-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .dl-body { flex: 1; display: flex; overflow: hidden; }
    .dl-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .dl-sidebar::-webkit-scrollbar { width: 4px; }
    .dl-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .dl-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .dl-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .dl-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .dl-nav { padding: 14px 10px 0; }
    .dl-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .dl-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .dl-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .dl-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .dl-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .dl-nav-link.active .dl-nav-link-dot { opacity: 1; }
    .dl-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .dl-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .dl-meta-item:hover { background: #f8fafc; }
    .dl-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .dl-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .dl-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .dl-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .dl-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .dl-main::-webkit-scrollbar { width: 6px; }
    .dl-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .dl-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .dl-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .dl-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dl-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .dl-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .dl-fg { display: flex; flex-direction: column; gap: 6px; }
    .dl-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .dl-star { color: #ef4444; }
    .dl-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .dl-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .dl-input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .dl-checkbox-group { display: flex; align-items: flex-start; gap: 12px; padding-top: 8px; }
    .dl-checkbox-label { display: flex; align-items: flex-start; gap: 10px; cursor: pointer; }
    .dl-checkbox-label input[type="checkbox"] { width: 16px; height: 16px; margin-top: 2px; accent-color: #099268; cursor: pointer; }
    .dl-checkbox-label input[type="checkbox"]:disabled { cursor: not-allowed; opacity: 0.6; }
    .dl-checkbox-text { display: flex; flex-direction: column; gap: 2px; }
    .dl-checkbox-title { font-size: 13px; font-weight: 500; color: #1e293b; }
    .dl-checkbox-desc { font-size: 11px; color: #94a3b8; }
    .dl-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .dl-table { min-width: 400px; width: 100%; border-collapse: collapse; }
    .dl-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .dl-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .dl-table tr:last-child td { border-bottom: none; }
    .dl-ti { width: 100%; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .dl-ti:hover, .dl-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .dl-ti:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .dl-ti[type="date"] { min-width: 140px; }
    .dl-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .dl-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .dl-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    .dl-btn-ghost:disabled { opacity: 0.5; cursor: not-allowed; }
    .dl-del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .dl-del-btn:hover { color: #ef4444; background: #fef2f2; }
    .dl-del-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .dl-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .dl-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .dl-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    .dl-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
    .dl-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
    .dl-status-badge.view { background: #e0f2fe; color: #0284c7; }
    .dl-status-badge.edit { background: #fef3c7; color: #d97706; }
    .dl-view-value { padding: 8px 0; font-size: 14px; color: #0f172a; font-weight: 500; }
    .dl-view-value-empty { color: #94a3b8; font-style: italic; font-weight: 400; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .dl-sidebar { display: none; } 
      .dl-main { padding: 16px; }
      .dl-two-col { grid-template-columns: 1fr; }
      .dl-topbar-title { font-size: 13px; }
      .dl-topbar-sub { display: none; }
      .dl-checkbox-group { flex-direction: column; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="dl-shell">

        {/* TOP BAR */}
        <div className="dl-topbar">
          <div className="dl-topbar-left">
            <div className="dl-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="dl-topbar-title">
              {isEditing ? "Edit Leave Block List" : "Leave Block List Details"}
              <span className="dl-topbar-sub">
                {isEditing ? "— Update fields" : `— #${record.id}`}
              </span>
            </span>
          </div>

          <div className="dl-topbar-right">
            {!isEditing ? (
              <>
                <span className="dl-status-badge view">??? View Mode</span>
                <button 
                  type="button" 
                  className="dl-btn dl-btn-warning" 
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
                  className="dl-btn dl-btn-secondary" 
                  onClick={() => navigate("/leave-block-lists")}
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <span className="dl-status-badge edit" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Pencil size={12} /> Editing</span>
                <button 
                  type="button" 
                  className="dl-btn dl-btn-secondary" 
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      leave_block_list_name: record.leave_block_list_name || '',
                      leave_type: record.leave_type || '',
                      company: record.company || '',
                      applies_to_company: record.applies_to_company || false,
                      leave_block_list_dates: record.leave_block_list_dates || [],
                      leave_block_list_allowed: record.leave_block_list_allowed || []
                    });
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="dl-btn dl-btn-primary" 
                  onClick={handleUpdate}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="dl-spinner"></span>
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
            <button type="button" className="dl-btn-icon">✕</button>
            <button type="button" className="dl-btn-icon" onClick={() => navigate("/leave-block-lists")}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="dl-body">

          {/* SIDEBAR */}
          <aside className="dl-sidebar">
            <div className="dl-avatar-block">
              <div className="dl-avatar">{getInitials(formData.leave_block_list_name || record.leave_block_list_name)}</div>
              <div className="dl-avatar-name">{formData.leave_block_list_name || record.leave_block_list_name}</div>
            </div>
            <div className="dl-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`dl-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="dl-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="dl-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="dl-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="dl-meta-item-left">{item.label}</div>
                  <button className="dl-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="dl-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="dl-main">
            {error && (
              <div className="dl-error">
                {error}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
              {/* 1. General Details */}
              <div className="dl-card">
                <div className="dl-card-header">
                  <div className="dl-section-badge">1</div>
                  <span className="dl-card-title"> {getDoctypeAlias('General')} Details </span>
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                    List #{record.id}
                  </span>
                </div>
                <div className="dl-two-col">
                  <div className="dl-fg">
                    <label className="dl-label">Leave Block List Name <span className="dl-star">*</span></label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="leave_block_list_name"
                        value={formData.leave_block_list_name}
                        onChange={handleInputChange}
                        className="dl-input"
                        placeholder="Enter block list name..."
                        required
                      />
                    ) : (
                      <div className="dl-view-value">{record.leave_block_list_name}</div>
                    )}
                  </div>
                  {isEditing ? (
                    <LeaveBlockSearchableSelect
                      label="Leave Type"
                      value={formData.leave_type}
                      placeholder="Select or enter leave type..."
                      options={standardLeaveTypes}
                      onChange={(val) => setFormData(prev => ({ ...prev, leave_type: val }))}
                      allowCustom={true}
                      hint="Optionally specify which leave type this block list applies to."
                    />
                  ) : (
                    <div className="dl-fg">
                      <label className="dl-label">Leave Type</label>
                      <div className="dl-view-value">{record.leave_type || <span className="dl-view-value-empty">—</span>}</div>
                    </div>
                  )}

                  {isEditing ? (
                    <LeaveBlockSearchableSelect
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
                    <div className="dl-fg">
                      <label className="dl-label">Company <span className="dl-star">*</span></label>
                      <div className="dl-view-value">{record.company}</div>
                    </div>
                  )}
                  <div className="dl-fg">
                    <label className="dl-label">Applies To Company</label>
                    <div className="dl-checkbox-group">
                      <label className="dl-checkbox-label">
                        <input
                          type="checkbox"
                          name="applies_to_company"
                          checked={formData.applies_to_company}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                        />
                        <div className="dl-checkbox-text">
                          <span className="dl-checkbox-title">Enable Company-wide Application</span>
                          <span className="dl-checkbox-desc">If not checked, the list will have to be added to each Department where it has to be applied.</span>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Block Days */}
              {renderDateTable()}

              {/* 3. Allow Users */}
              {renderAllowedTable()}
            </form>
          </main>
        </div>

        {/* FOOTER */}
        <div className="dl-footer">
          <span className="dl-footer-hint">
            {isEditing ? "Make changes and click Update" : "Click Edit to modify this list"}
          </span>
          <div style={{ display: "flex", gap: "10px" }}>
            {!isEditing ? (
              <>
                <button 
                  type="button" 
                  className="dl-btn dl-btn-secondary" 
                  onClick={() => navigate("/leave-block-lists")}
                >
                  ? Back to List
                </button>
                <button 
                  type="button" 
                  className="dl-btn dl-btn-warning" 
                  onClick={() => setIsEditing(true)}
                >
                  ?? Edit List
                </button>
              </>
            ) : (
              <>
                <button 
                  type="button" 
                  className="dl-btn dl-btn-secondary" 
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      leave_block_list_name: record.leave_block_list_name || '',
                      leave_type: record.leave_type || '',
                      company: record.company || '',
                      applies_to_company: record.applies_to_company || false,
                      leave_block_list_dates: record.leave_block_list_dates || [],
                      leave_block_list_allowed: record.leave_block_list_allowed || []
                    });
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="dl-btn dl-btn-primary" 
                  onClick={handleUpdate}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="dl-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Update List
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

export default DetailLeaveBlockList;



