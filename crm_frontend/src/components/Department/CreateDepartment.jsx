import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";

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
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState("details");
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({ 
    assignedTo: false, 
    attachments: false, 
    tags: false, 
    share: false 
  });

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

  const saveDepartment = async () => {
    if (!formData.department_name.trim()) {
      setError("Department Name is required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/departments/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to save department');
      }
      const data = await response.json();
      alert(`Department saved successfully! ID: ${data.id}`);
      sessionStorage.setItem('newlyCreatedDepartment', formData.department_name);
      
      if (location.state && location.state.returnTo) {
        navigate(location.state.returnTo);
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
        <div className="cd-section-badge" style={{ background: "#f59e0b" }}>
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
              <th style={{ width: 50, textAlign: "center" }}></th>
            </tr>
          </thead>
          <tbody>
            {formData[type].length === 0 ? (
              <tr>
                <td colSpan="4">
                  <div style={{ textAlign: "center", padding: "24px 0", color: "#94a3b8" }}>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>👤</div>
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
                  <td>
                    <input
                      type="text"
                      className="cd-ti"
                      value={row.approver}
                      onChange={(e) => handleApproverChange(type, idx, e.target.value)}
                      placeholder="Enter approver name"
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
    .cd-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .cd-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .cd-topbar-left { display: flex; align-items: center; gap: 12px; }
    .cd-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .cd-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .cd-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .cd-topbar-right { display: flex; align-items: center; gap: 10px; }
    .cd-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .cd-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .cd-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .cd-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .cd-btn-primary:hover { background: #087f5b; }
    .cd-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .cd-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .cd-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .cd-body { flex: 1; display: flex; overflow: hidden; }
    .cd-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .cd-sidebar::-webkit-scrollbar { width: 4px; }
    .cd-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .cd-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .cd-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .cd-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .cd-nav { padding: 14px 10px 0; }
    .cd-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .cd-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .cd-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .cd-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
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
    .cd-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .cd-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .cd-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .cd-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .cd-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .cd-fg { display: flex; flex-direction: column; gap: 6px; }
    .cd-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .cd-star { color: #ef4444; }
    .cd-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .cd-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .cd-input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .cd-checkbox-group { display: flex; align-items: center; gap: 20px; padding-top: 8px; flex-wrap: wrap; }
    .cd-checkbox-label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #475569; cursor: pointer; }
    .cd-checkbox-label input[type="checkbox"] { width: 16px; height: 16px; accent-color: #099268; cursor: pointer; }
    .cd-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .cd-table { min-width: 400px; width: 100%; border-collapse: collapse; }
    .cd-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .cd-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .cd-table tr:last-child td { border-bottom: none; }
    .cd-ti { width: 100%; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .cd-ti:hover, .cd-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .cd-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .cd-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .cd-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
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
      <div className="cd-shell">

        {/* TOP BAR */}
        <div className="cd-topbar">
          <div className="cd-topbar-left">
            <div className="cd-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="cd-topbar-title">
              Create Department
              <span className="cd-topbar-sub">· Fill all required fields</span>
            </span>
          </div>

          <div className="cd-topbar-right">
            <button type="button" className="cd-btn cd-btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button 
              type="button" 
              className="cd-btn cd-btn-primary" 
              onClick={saveDepartment}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="cd-spinner"></span>
                  Saving...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Save
                </>
              )}
            </button>
            <button type="button" className="cd-btn-icon">⋮</button>
            <button type="button" className="cd-btn-icon" onClick={() => navigate(-1)}>✕</button>
          </div>
        </div>

        {/* BODY */}
        <div className="cd-body">

          {/* SIDEBAR */}
          <aside className="cd-sidebar">
            <div className="cd-avatar-block">
              <div className="cd-avatar">{getInitials(formData.department_name)}</div>
              <div className="cd-avatar-name">{formData.department_name || "New Department"}</div>
            </div>
            <div className="cd-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`cd-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="cd-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="cd-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="cd-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="cd-meta-item-left">{item.label}</div>
                  <button className="cd-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "−" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="cd-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="cd-main">
            {error && (
              <div className="cd-error">
                {error}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); saveDepartment(); }}>
              {/* 1. General Details */}
              <div className="cd-card">
                <div className="cd-card-header">
                  <div className="cd-section-badge">1</div>
                  <span className="cd-card-title">General Details</span>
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
                  <div className="cd-fg">
                    <label className="cd-label">Company <span className="cd-star">*</span></label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      className="cd-input"
                      placeholder="Company name..."
                    />
                  </div>
                  <div className="cd-fg">
                    <label className="cd-label">Parent Department</label>
                    <input
                      type="text"
                      name="parent_department"
                      value={formData.parent_department}
                      onChange={handleInputChange}
                      className="cd-input"
                      placeholder="Parent department..."
                    />
                  </div>
                  <div className="cd-fg">
                    <label className="cd-label">Settings</label>
                    <div className="cd-checkbox-group">
                      <label className="cd-checkbox-label">
                        <input
                          type="checkbox"
                          name="is_group"
                          checked={formData.is_group}
                          onChange={handleInputChange}
                        />
                        Is Group
                      </label>
                      <label className="cd-checkbox-label">
                        <input
                          type="checkbox"
                          name="disabled"
                          checked={formData.disabled}
                          onChange={handleInputChange}
                        />
                        Disabled
                      </label>
                    </div>
                  </div>
                  <div className="cd-fg">
                    <label className="cd-label">Payroll Cost Center</label>
                    <input
                      type="text"
                      name="payroll_cost_center"
                      value={formData.payroll_cost_center}
                      onChange={handleInputChange}
                      className="cd-input"
                      placeholder="Cost center..."
                    />
                  </div>
                  <div className="cd-fg">
                    <label className="cd-label">Leave Block List</label>
                    <input
                      type="text"
                      name="leave_block_list"
                      value={formData.leave_block_list}
                      onChange={handleInputChange}
                      className="cd-input"
                      placeholder="Days for which holidays are blocked..."
                    />
                    <span className="cd-hint">Days for which Holidays are blocked for this department.</span>
                  </div>
                </div>
              </div>

              {/* 2. Approvers Section */}
              <div className="cd-card">
                <div className="cd-card-header">
                  <div className="cd-section-badge" style={{ background: "#f59e0b" }}>2</div>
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
          </main>
        </div>

        {/* FOOTER */}
        <div className="cd-footer">
          <span className="cd-footer-hint">Press Ctrl+S to save</span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button 
              type="button" 
              className="cd-btn cd-btn-secondary" 
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="cd-btn cd-btn-primary" 
              onClick={saveDepartment}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="cd-spinner"></span>
                  Saving...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Save Department
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </>
  );
};

export default CreateDepartment;
