import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MoreVertical, Settings } from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const DetailProject = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);

  // Form State
  const [formData, setFormData] = useState({
    series: "PROJ-.####",
    fromTemplate: "",
    projectName: "",
    expectedStartDate: "",
    status: "Open",
    expectedEndDate: "",
    projectType: "",
    priority: "Medium",
    isActive: "Yes",
    department: "",
    percentCompleteMethod: "Task Completion",
    customer: "",
    salesOrder: "",
    estimatedCost: "",
    defaultCostCenter: "",
    company: "",
    collectProgress: false,
    holidayList: "",
    frequencyToCollectProgress: "Hourly",
    fromTime: "",
    toTime: "",
    subject: "",
    message: "",
    custom_fields: {},
  });

  const [sections, setSections] = useState({
    customerDetails: true,
    users: true,
    notes: true,
    costing: true,
    monitor: true,
  });

  const [users, setUsers] = useState([]);
  const [notesContent, setNotesContent] = useState("");
  
  // Loading & Submitting States
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const actionMenuRef = useRef(null);

  const projectCustom = useDocTypeCustomization("Project", {
    entityType: "Project",
    entityId: id,
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setFormData(prev => ({
        ...prev,
        custom_fields: typeof nextCustom === 'function' ? nextCustom(prev.custom_fields || {}) : nextCustom
      }));
    }
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const formEl = document.querySelector(".prj-container") || document.querySelector(".prj-form-area") || document.querySelector("main");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Project");
        if (layout?.sections?.length) {
          setDiscoveredSections(layout.sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setActionMenuOpen(false);
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value
      }
    }));
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden || sec.is_visible === false) return null;
    const customFields = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
    if (customFields.length === 0) return null;

    return (
      <div className="prj-section" key={sec.key || sec._uid || sec.name} data-section={sec.name || sec.key}>
        <div className="prj-section-header">
          <span>{sec.label || 'Custom Section'}</span>
        </div>
        <div className="prj-grid">
          {customFields.map((cf) => (
            <div key={cf.fieldname} className="prj-fg">
              <DynamicCustomField
                field={cf}
                value={formData.custom_fields?.[cf.fieldname]}
                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                labelClassName="prj-label"
                inputClassName="prj-input"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error("Failed to fetch project details");
        
        const data = await response.json();
        

        setFormData({
          series: data.series || "PROJ-.####",
          fromTemplate: data.fromTemplate || data.from_template || "",
          projectName: data.projectName || data.project_name || "",
          expectedStartDate: data.expectedStartDate || data.expected_start_date || "",
          status: data.status || "Open",
          expectedEndDate: data.expectedEndDate || data.expected_end_date || "",
          projectType: data.projectType || data.project_type || "",
          priority: data.priority || "Medium",
          isActive: data.isActive || data.is_active || "Yes",
          department: data.department || "",
          percentCompleteMethod: data.percentCompleteMethod || data.percent_complete_method || "Task Completion",
          customer: data.customer || "",
          salesOrder: data.salesOrder || data.sales_order || "",
          estimatedCost: data.estimatedCost || data.estimated_cost || "",
          defaultCostCenter: data.defaultCostCenter || data.default_cost_center || "",
          company: data.company || "",
          collectProgress: data.collectProgress || data.collect_progress || false,
          holidayList: data.holidayList || data.holiday_list || "",
          frequencyToCollectProgress: data.frequencyToCollectProgress || data.frequency_to_collect_progress || "Hourly",
          fromTime: data.fromTime || data.from_time || "",
          toTime: data.toTime || data.to_time || "",
          subject: data.subject || "",
          message: data.message || "",
          custom_fields: data.custom_fields || data.customFields || {},
        });

        const fetchedNotes = data.notes || "";
        setNotesContent(fetchedNotes);
        if (editorRef.current) {
          editorRef.current.innerHTML = fetchedNotes;
        }

        if (data.users && Array.isArray(data.users)) {
          const mappedUsers = data.users.map((u, index) => ({
            id: u.id || Date.now() + index, 
            user: u.user || "",
            fullName: u.fullName || u.full_name || "",
            viewAttachments: u.viewAttachments || u.view_attachments || false
          }));
          setUsers(mappedUsers);
        }

        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching project:", error);
        alert("Failed to load project details.");
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProjectDetails();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleSection = (section) => {
    setSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleAddUserRow = () => {
    setUsers([...users, { id: Date.now(), user: "", fullName: "", viewAttachments: false }]);
  };

  const handleUserChange = (id, field, value) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, [field]: value } : u)));
  };

  const handleRemoveUserRow = (id) => {
    setUsers(users.filter((u) => u.id !== id));
  };

  const execCommand = (cmd) => {
    document.execCommand(cmd, false, null);
    editorRef.current?.focus();
  };

  const handleUpdate = async (e) => {
    if (e) e.preventDefault();

    if (!formData.projectName || !formData.projectName.trim()) {
      alert("Please enter a Project Name");
      return;
    }

    const customValErrors = projectCustom?.validateRequiredFields ? projectCustom.validateRequiredFields(formData) : [];
    if (Array.isArray(customValErrors) && customValErrors.length > 0) {
      alert(customValErrors[0]);
      return;
    } else if (typeof customValErrors === 'string' && customValErrors) {
      alert(customValErrors);
      return;
    }

    setIsSubmitting(true);

    const cleanedUsers = users.map(({ user, fullName, viewAttachments }) => ({
      user: user || "",
      fullName: fullName || "",
      viewAttachments: !!viewAttachments
    }));

    const payload = {
      series: formData.series,
      fromTemplate: formData.fromTemplate || null,
      projectName: formData.projectName,
      expectedStartDate: formData.expectedStartDate || null,
      expectedEndDate: formData.expectedEndDate || null,
      status: formData.status,
      projectType: formData.projectType || null,
      priority: formData.priority,
      isActive: formData.isActive,
      department: formData.department || null,
      percentCompleteMethod: formData.percentCompleteMethod,
      customer: formData.customer || null,
      salesOrder: formData.salesOrder || null,
      notes: notesContent || null,
      estimatedCost: formData.estimatedCost ? parseFloat(formData.estimatedCost) : 0.0,
      defaultCostCenter: formData.defaultCostCenter || null,
      company: formData.company,
      collectProgress: formData.collectProgress,
      holidayList: formData.collectProgress && formData.holidayList ? formData.holidayList : null,
      frequencyToCollectProgress: formData.collectProgress ? formData.frequencyToCollectProgress : "Hourly",
      fromTime: formData.collectProgress && formData.fromTime ? formData.fromTime : null,
      toTime: formData.collectProgress && formData.toTime ? formData.toTime : null,
      subject: formData.collectProgress && formData.subject ? formData.subject : null,
      message: formData.collectProgress && formData.message ? formData.message : null,
      users: cleanedUsers,
      custom_fields: formData.custom_fields || {}
    };

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Project updated successfully!");
        navigate("/projects");
      } else {
        console.error("Update Error Details:", data);
        alert(`Failed to update project: ${JSON.stringify(data.detail)}`);
      }
    } catch (error) {
      console.error("Network Error:", error);
      alert("Could not connect to backend server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    Body { background-color: #f3f7fa; font-family: 'Inter', sans-serif; }
    .prj-container { max-width: 1200px; margin: 20px auto; display: flex; flex-direction: column; height: calc(100vh - 40px); background: #f3f7fa; }
    .prj-topbar { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: #fff; border-bottom: 1px solid #e2e8f0; border-top-left-radius: 8px; border-top-right-radius: 8px; }
    .prj-title-area { display: flex; align-items: center; gap: 12px; }
    .prj-menu-icon { font-size: 20px; color: #64748b; cursor: pointer; }
    .prj-title { font-size: 18px; font-weight: 600; color: #1e293b; }
    .prj-badge-edit { background: #dbeafe; color: #1e40af; font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 500; border: 1px solid #bfdbfe; }
    .prj-btn-save { background: #1e293b; color: #fff; border: none; padding: 8px 20px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: 0.2s; }
    .prj-btn-save:hover { background: #0f172a; }
    .prj-btn-save:disabled { background: #94a3b8; cursor: not-allowed; }
    .prj-form-area { flex: 1; overflow-y: auto; background: #fff; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .prj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; margin-bottom: 24px; }
    .prj-inner-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; }
    .prj-fg { display: flex; flex-direction: column; gap: 6px; }
    .prj-label { font-size: 12px; font-weight: 500; color: #64748b; }
    .prj-star { color: #ef4444; }
    .prj-input, .prj-select, .prj-textarea { width: 100%; height: 36px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-family: 'Inter', sans-serif; font-size: 13px; color: #1e293b; background: #fff; outline: none; transition: border-color 0.2s; }
    .prj-textarea { height: 80px; padding: 8px 12px; resize: vertical; }
    .prj-section { margin-bottom: 24px; border-top: 1px solid #f1f5f9; padding-top: 24px; }
    .prj-section-header { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 16px; cursor: pointer; user-select: none; }
    .prj-chevron { font-size: 12px; color: #94a3b8; transition: transform 0.2s; }
    .prj-chevron.collapsed { transform: rotate(-90deg); }
    .prj-section-desc { font-size: 12px; color: #64748b; margin-top: -10px; margin-bottom: 12px; }
    .prj-table-wrap { border: 1px solid #cbd5e1; border-radius: 6px; overflow-x: auto; margin-bottom: 12px; }
    .prj-table { width: 100%; border-collapse: collapse; min-width: 600px; }
    .prj-table th { background: #f8fafc; padding: 10px 12px; text-align: left; font-size: 12px; font-weight: 500; color: #64748b; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #cbd5e1; white-space: nowrap; }
    .prj-table td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; font-size: 13px; }
    .prj-table-input { width: 100%; border: none; outline: none; font-size: 13px; font-family: 'Inter', sans-serif; background: transparent; }
    .prj-nodata { text-align: center; padding: 32px; color: #94a3b8; font-size: 13px; }
    .prj-btn-ghost { background: #fff; border: 1px solid #cbd5e1; padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; color: #475569; }
    .prj-editor-wrap { border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden; background: #fff; }
    .prj-toolbar { background: #f8fafc; padding: 8px; border-bottom: 1px solid #cbd5e1; display: flex; gap: 4px; flex-wrap: wrap; }
    .prj-tool-btn { background: transparent; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 13px; color: #475569; }
    .prj-editor-content { min-height: 150px; padding: 12px; outline: none; font-size: 13px; color: #1e293b; }
    .prj-checkbox-wrap { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #1e293b; }
    .prj-hint { font-size: 11px; color: #64748b; }
    .prj-loading { display: flex; justify-content: center; align-items: center; height: 100%; font-size: 16px; color: #64748b; }
  `;

  if (isLoading) {
    return (
      <div className="prj-container">
        <style>{css}</style>
        <div className="prj-loading">Fetching {getDoctypeAlias('Project')} Details...</div>
      </div>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="prj-container">
        
        {/* Top Navigation */}
        <div className="prj-topbar">
          <div className="prj-title-area">
            <span className="prj-menu-icon" onClick={() => navigate("/projects")}>✕</span>
            <span className="prj-title">{formData.projectName}</span>
            <span className="prj-badge-edit">Editing</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button 
              type="button" 
              className="prj-btn-save" 
              onClick={handleUpdate}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Updating..." : "Update Details"}
            </button>

            <div style={{ position: "relative" }} ref={actionMenuRef}>
              <button
                type="button"
                className="prj-btn-ghost"
                style={{ width: 34, height: 34, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                onClick={() => setActionMenuOpen(prev => !prev)}
                title="Actions"
              >
                <MoreVertical size={16} />
              </button>
              {actionMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    right: 0,
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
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
                      color: "#1e293b",
                      textAlign: "left"
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    onClick={handleOpenCustomize}
                  >
                    <Settings size={14} color="#64748b" />
                    Customize Form
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="prj-form-area">
          <form onSubmit={handleUpdate}>
            {/* General Fields / Project Information */}
            {projectCustom?.isSectionVisible('project_information', true) && (
            <div data-section="project_information" style={{ marginBottom: '24px' }}>
              <div className="prj-grid">
                {!projectCustom?.isFieldHidden('series') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('series', 'Series')}
                    {projectCustom?.isFieldRequired('series', true) && <span className="prj-star"> *</span>}
                  </label>
                  <select className="prj-select" name="series" value={formData.series} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('series')}>
                    <option value="PROJ-.####">PROJ-.####</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>
                )}

                {!projectCustom?.isFieldHidden('from_template') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('from_template', 'From Template')}
                    {projectCustom?.isFieldRequired('from_template', false) && <span className="prj-star"> *</span>}
                  </label>
                  <input type="text" className="prj-input" name="fromTemplate" value={formData.fromTemplate} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('from_template')} />
                </div>
                )}

                {!projectCustom?.isFieldHidden('project_name') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('project_name', 'Project Name')}
                    {projectCustom?.isFieldRequired('project_name', true) && <span className="prj-star"> *</span>}
                  </label>
                  <input type="text" className="prj-input" name="projectName" value={formData.projectName} onChange={handleChange} required disabled={projectCustom?.isFieldReadOnly?.('project_name')} />
                </div>
                )}

                {!projectCustom?.isFieldHidden('expected_start_date') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('expected_start_date', 'Expected Start Date')}
                    {projectCustom?.isFieldRequired('expected_start_date', false) && <span className="prj-star"> *</span>}
                  </label>
                  <input type="date" className="prj-input" name="expectedStartDate" value={formData.expectedStartDate} onChange={handleChange} min={new Date().toISOString().split('T')[0]} disabled={projectCustom?.isFieldReadOnly?.('expected_start_date')} />
                </div>
                )}

                {!projectCustom?.isFieldHidden('status') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('status', 'Status')}
                    {projectCustom?.isFieldRequired('status', false) && <span className="prj-star"> *</span>}
                  </label>
                  <select className="prj-select" name="status" value={formData.status} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('status')}>
                    <option value="Open">Open</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                )}

                {!projectCustom?.isFieldHidden('expected_end_date') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('expected_end_date', 'Expected End Date')}
                    {projectCustom?.isFieldRequired('expected_end_date', false) && <span className="prj-star"> *</span>}
                  </label>
                  <input type="date" className="prj-input" name="expectedEndDate" value={formData.expectedEndDate} onChange={handleChange} min={new Date().toISOString().split('T')[0]} disabled={projectCustom?.isFieldReadOnly?.('expected_end_date')} />
                </div>
                )}

                {!projectCustom?.isFieldHidden('project_type') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('project_type', 'Project Type')}
                    {projectCustom?.isFieldRequired('project_type', false) && <span className="prj-star"> *</span>}
                  </label>
                  <input type="text" className="prj-input" name="projectType" value={formData.projectType} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('project_type')} />
                </div>
                )}

                {!projectCustom?.isFieldHidden('priority') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('priority', 'Priority')}
                    {projectCustom?.isFieldRequired('priority', false) && <span className="prj-star"> *</span>}
                  </label>
                  <select className="prj-select" name="priority" value={formData.priority} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('priority')}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                )}

                {!projectCustom?.isFieldHidden('is_active') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('is_active', 'Is Active')}
                    {projectCustom?.isFieldRequired('is_active', false) && <span className="prj-star"> *</span>}
                  </label>
                  <select className="prj-select" name="isActive" value={formData.isActive} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('is_active')}>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                )}

                {!projectCustom?.isFieldHidden('department') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('department', 'Department')}
                    {projectCustom?.isFieldRequired('department', false) && <span className="prj-star"> *</span>}
                  </label>
                  <input type="text" className="prj-input" name="department" value={formData.department} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('department')} />
                </div>
                )}

                {!projectCustom?.isFieldHidden('percent_complete_method') && (
                <div className="prj-fg">
                  <label className="prj-label">
                    {projectCustom?.getFieldLabel('percent_complete_method', '% Complete Method')}
                    {projectCustom?.isFieldRequired('percent_complete_method', false) && <span className="prj-star"> *</span>}
                  </label>
                  <select className="prj-select" name="percentCompleteMethod" value={formData.percentCompleteMethod} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('percent_complete_method')}>
                    <option value="Task Completion">Task Completion</option>
                    <option value="Task Progress">Task Progress</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                )}

                {/* Custom Fields in project_information */}
                {projectCustom?.getCustomFieldsForSection?.('project_information')?.map(cf => (
                  <div key={cf.fieldname} className="prj-fg">
                    <DynamicCustomField
                      field={cf}
                      value={formData.custom_fields?.[cf.fieldname]}
                      onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                      disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                      labelClassName="prj-label"
                      inputClassName="prj-input"
                    />
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Customer Details */}
            {projectCustom?.isSectionVisible('customer_details', true) && (
            <div className="prj-section" data-section="customer_details">
              <div className="prj-section-header" onClick={() => toggleSection("customerDetails")}>
                <span> {projectCustom?.getSectionLabel('customer_details', `${getDoctypeAlias('Customer')} Details`)} </span>
                <span className={`prj-chevron ${!sections.customerDetails ? "collapsed" : ""}`}>^</span>
              </div>
              {sections.customerDetails && (
                <div className="prj-grid">
                  {!projectCustom?.isFieldHidden('customer') && (
                  <div className="prj-fg">
                    <label className="prj-label">
                      {projectCustom?.getFieldLabel('customer', 'Customer')}
                      {projectCustom?.isFieldRequired('customer', false) && <span className="prj-star"> *</span>}
                    </label>
                    <input type="text" className="prj-input" name="customer" value={formData.customer} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('customer')} />
                  </div>
                  )}

                  {!projectCustom?.isFieldHidden('sales_order') && (
                  <div className="prj-fg">
                    <label className="prj-label">
                      {projectCustom?.getFieldLabel('sales_order', 'Sales Order')}
                      {projectCustom?.isFieldRequired('sales_order', false) && <span className="prj-star"> *</span>}
                    </label>
                    <input type="text" className="prj-input" name="salesOrder" value={formData.salesOrder} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('sales_order')} />
                  </div>
                  )}

                  {/* Custom Fields in customer_details */}
                  {projectCustom?.getCustomFieldsForSection?.('customer_details')?.map(cf => (
                    <div key={cf.fieldname} className="prj-fg">
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                        labelClassName="prj-label"
                        inputClassName="prj-input"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {/* Users Section */}
            {projectCustom?.isSectionVisible('users', true) && (
            <div className="prj-section" data-section="users">
              <div className="prj-section-header" onClick={() => toggleSection("users")}>
                <span>{projectCustom?.getSectionLabel('users', 'Users')}</span>
                <span className={`prj-chevron ${!sections.users ? "collapsed" : ""}`}>^</span>
              </div>
              {sections.users && (
                <>
                  <div className="prj-table-wrap">
                    <table className="prj-table">
                      <thead>
                        <tr>
                          <th style={{ width: 40 }}>No.</th>
                          <th>User <span className="prj-star">*</span></th>
                          <th>Full Name</th>
                          <th style={{ width: 120 }}>View attachments</th>
                          <th style={{ width: 40, textAlign: 'center' }}>✕</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.length === 0 ? (
                          <tr><td colSpan="5" className="prj-nodata">No Data</td></tr>
                        ) : (
                          users.map((u, idx) => (
                            <tr key={u.id}>
                              <td style={{ color: "#64748b" }}>{idx + 1}</td>
                              <td><input type="text" className="prj-table-input" value={u.user} onChange={(e) => handleUserChange(u.id, "user", e.target.value)} /></td>
                              <td><input type="text" className="prj-table-input" value={u.fullName} onChange={(e) => handleUserChange(u.id, "fullName", e.target.value)} /></td>
                              <td style={{ textAlign: 'center' }}><input type="checkbox" checked={u.viewAttachments} onChange={(e) => handleUserChange(u.id, "viewAttachments", e.target.checked)} /></td>
                              <td style={{ textAlign: 'center' }}><button type="button" onClick={() => handleRemoveUserRow(u.id)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}>✕</button></td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <button type="button" className="prj-btn-ghost" onClick={handleAddUserRow}>Add Row</button>

                  {/* Custom Fields in users section */}
                  {projectCustom?.getCustomFieldsForSection?.('users')?.length > 0 && (
                    <div className="prj-grid" style={{ marginTop: '16px' }}>
                      {projectCustom.getCustomFieldsForSection('users').map(cf => (
                        <div key={cf.fieldname} className="prj-fg">
                          <DynamicCustomField
                            field={cf}
                            value={formData.custom_fields?.[cf.fieldname]}
                            onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                            disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                            labelClassName="prj-label"
                            inputClassName="prj-input"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
            )}

            {/* Notes Section */}
            {projectCustom?.isSectionVisible('notes', true) && (
            <div className="prj-section" data-section="notes">
              <div className="prj-section-header" onClick={() => toggleSection("notes")}>
                <span>{projectCustom?.getSectionLabel('notes', 'Notes')}</span>
                <span className={`prj-chevron ${!sections.notes ? "collapsed" : ""}`}>^</span>
              </div>
              {sections.notes && (
                <>
                  {!projectCustom?.isFieldHidden('notes') && (
                  <div className="prj-editor-wrap">
                    <div className="prj-toolbar">
                      <button type="button" className="prj-tool-btn" onClick={() => execCommand("bold")}><b>B</b></button>
                      <button type="button" className="prj-tool-btn" onClick={() => execCommand("italic")}><i>I</i></button>
                      <button type="button" className="prj-tool-btn" onClick={() => execCommand("underline")}><u>U</u></button>
                    </div>
                    <div
                      className="prj-editor-content"
                      contentEditable
                      ref={editorRef}
                      onInput={(e) => setNotesContent(e.currentTarget.innerHTML)}
                    ></div>
                  </div>
                  )}

                  {/* Custom Fields in notes section */}
                  {projectCustom?.getCustomFieldsForSection?.('notes')?.map(cf => (
                    <div key={cf.fieldname} className="prj-fg" style={{ marginTop: '16px' }}>
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                        labelClassName="prj-label"
                        inputClassName="prj-input"
                      />
                    </div>
                  ))}
                </>
              )}
            </div>
            )}

            {/* Costing and Billing Section */}
            {projectCustom?.isSectionVisible('costing', true) && (
            <div className="prj-section" data-section="costing">
              <div className="prj-section-header" onClick={() => toggleSection("costing")}>
                <span>{projectCustom?.getSectionLabel('costing', 'Costing and Billing')}</span>
                <span className={`prj-chevron ${!sections.costing ? "collapsed" : ""}`}>^</span>
              </div>
              {sections.costing && (
                <div className="prj-grid">
                  {!projectCustom?.isFieldHidden('estimated_cost') && (
                  <div className="prj-fg">
                    <label className="prj-label">
                      {projectCustom?.getFieldLabel('estimated_cost', 'Estimated Cost')}
                      {projectCustom?.isFieldRequired('estimated_cost', false) && <span className="prj-star"> *</span>}
                    </label>
                    <input type="number" className="prj-input" name="estimatedCost" value={formData.estimatedCost} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('estimated_cost')} />
                  </div>
                  )}

                  {!projectCustom?.isFieldHidden('default_cost_center') && (
                  <div className="prj-fg">
                    <label className="prj-label">
                      {projectCustom?.getFieldLabel('default_cost_center', 'Default Cost Center')}
                      {projectCustom?.isFieldRequired('default_cost_center', false) && <span className="prj-star"> *</span>}
                    </label>
                    <input type="text" className="prj-input" name="defaultCostCenter" value={formData.defaultCostCenter} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('default_cost_center')} />
                  </div>
                  )}

                  {!projectCustom?.isFieldHidden('company') && (
                  <div className="prj-fg" style={{ gridColumn: "1 / -1" }}>
                    <label className="prj-label">
                      {projectCustom?.getFieldLabel('company', 'Company')}
                      {projectCustom?.isFieldRequired('company', true) && <span className="prj-star"> *</span>}
                    </label>
                    <input type="text" className="prj-input" name="company" value={formData.company} onChange={handleChange} required disabled={projectCustom?.isFieldReadOnly?.('company')} />
                  </div>
                  )}

                  {/* Custom Fields in costing section */}
                  {projectCustom?.getCustomFieldsForSection?.('costing')?.map(cf => (
                    <div key={cf.fieldname} className="prj-fg">
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                        labelClassName="prj-label"
                        inputClassName="prj-input"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {/* Monitor Progress Section */}
            {projectCustom?.isSectionVisible('monitor', true) && (
            <div className="prj-section" data-section="monitor" style={{ borderBottom: 'none' }}>
              <div className="prj-section-header" onClick={() => toggleSection("monitor")}>
                <span>{projectCustom?.getSectionLabel('monitor', 'Monitor Progress')}</span>
                <span className={`prj-chevron ${!sections.monitor ? "collapsed" : ""}`}>^</span>
              </div>
              
              {sections.monitor && (
                <div>
                  {!projectCustom?.isFieldHidden('collect_progress') && (
                  <label className="prj-checkbox-wrap">
                    <input type="checkbox" name="collectProgress" checked={formData.collectProgress} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('collect_progress')} />
                    <span>{projectCustom?.getFieldLabel('collect_progress', 'Collect Progress')}</span>
                  </label>
                  )}

                  {formData.collectProgress && (
                    <div className="prj-inner-grid" style={{ marginTop: '20px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {!projectCustom?.isFieldHidden('holiday_list') && (
                        <div className="prj-fg">
                          <label className="prj-label">
                            {projectCustom?.getFieldLabel('holiday_list', 'Holiday List')}
                            {projectCustom?.isFieldRequired('holiday_list', false) && <span className="prj-star"> *</span>}
                          </label>
                          <input type="text" className="prj-input" name="holidayList" value={formData.holidayList} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('holiday_list')} />
                        </div>
                        )}

                        {!projectCustom?.isFieldHidden('frequency_to_collect_progress') && (
                        <div className="prj-fg">
                          <label className="prj-label">
                            {projectCustom?.getFieldLabel('frequency_to_collect_progress', 'Frequency To Collect Progress')}
                            {projectCustom?.isFieldRequired('frequency_to_collect_progress', false) && <span className="prj-star"> *</span>}
                          </label>
                          <select className="prj-select" name="frequencyToCollectProgress" value={formData.frequencyToCollectProgress} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('frequency_to_collect_progress')}>
                            <option value="Hourly">Hourly</option>
                            <option value="Daily">Daily</option>
                            <option value="Weekly">Weekly</option>
                          </select>
                        </div>
                        )}

                        {!projectCustom?.isFieldHidden('from_time') && (
                        <div className="prj-fg">
                          <label className="prj-label">
                            {projectCustom?.getFieldLabel('from_time', 'From Time')}
                            {projectCustom?.isFieldRequired('from_time', false) && <span className="prj-star"> *</span>}
                          </label>
                          <input type="time" className="prj-input" name="fromTime" value={formData.fromTime} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('from_time')} />
                        </div>
                        )}

                        {!projectCustom?.isFieldHidden('to_time') && (
                        <div className="prj-fg">
                          <label className="prj-label">
                            {projectCustom?.getFieldLabel('to_time', 'To Time')}
                            {projectCustom?.isFieldRequired('to_time', false) && <span className="prj-star"> *</span>}
                          </label>
                          <input type="time" className="prj-input" name="toTime" value={formData.toTime} onChange={handleChange} disabled={projectCustom?.isFieldReadOnly?.('to_time')} />
                        </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {!projectCustom?.isFieldHidden('subject') && (
                        <div className="prj-fg">
                          <label className="prj-label">
                            {projectCustom?.getFieldLabel('subject', 'Subject')}
                            {(formData.collectProgress || projectCustom?.isFieldRequired('subject', false)) && <span className="prj-star"> *</span>}
                          </label>
                          <input type="text" className="prj-input" name="subject" value={formData.subject} onChange={handleChange} required={formData.collectProgress} disabled={projectCustom?.isFieldReadOnly?.('subject')} />
                        </div>
                        )}

                        {!projectCustom?.isFieldHidden('message') && (
                        <div className="prj-fg">
                          <label className="prj-label">
                            {projectCustom?.getFieldLabel('message', 'Message')}
                            {(formData.collectProgress || projectCustom?.isFieldRequired('message', false)) && <span className="prj-star"> *</span>}
                          </label>
                          <textarea className="prj-textarea" name="message" value={formData.message} onChange={handleChange} required={formData.collectProgress} disabled={projectCustom?.isFieldReadOnly?.('message')} />
                        </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Custom Fields in monitor section */}
                  {projectCustom?.getCustomFieldsForSection?.('monitor')?.map(cf => (
                    <div key={cf.fieldname} className="prj-fg" style={{ marginTop: '16px' }}>
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                        labelClassName="prj-label"
                        inputClassName="prj-input"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {/* Custom Sections */}
            {projectCustom?.getCustomSections?.()?.map(renderCustomSection)}
          </form>
        </div>
      </div>
          <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        docType="Project"
        discoveredSections={discoveredSections}
        onSaveCustomization={() => projectCustom?.refresh?.()}
      />
    </>
  );
};

export default DetailProject;
