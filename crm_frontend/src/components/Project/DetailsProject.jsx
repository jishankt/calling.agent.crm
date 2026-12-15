import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import SearchableSelect from "../common/SearchableSelect";
import { MoreVertical, Settings } from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import ToggleSwitch from "../common/ToggleSwitch";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import "../../styles/clp-theme.css";
import Project360Dashboard from "./Project360Dashboard";
import ActivityLog from "../common/ActivityLog";

const DetailProject = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const editorRef = useRef(null);
  const [customers, setCustomers] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projectTemplates, setProjectTemplates] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    fetch(`${API_BASE_URL}/customers?limit=200`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then(d => { const arr = Array.isArray(d) ? d : (d.customers || d.data || d.items || []); if (Array.isArray(arr)) setCustomers(arr); })
      .catch(() => { });
    fetch(`${API_BASE_URL}/sales-orders?limit=200`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then(d => { const arr = Array.isArray(d) ? d : (d.sales_orders || d.data || d.items || []); if (Array.isArray(arr)) setSalesOrders(arr); })
      .catch(() => { });
    fetch(`${API_BASE_URL}/users?limit=200`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then(d => { const arr = Array.isArray(d) ? d : (d.users || d.data || d.items || []); if (Array.isArray(arr)) setUsersList(arr); })
      .catch(() => { });
    fetch(`${API_BASE_URL}/cost-centers?limit=200`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then(d => { const arr = Array.isArray(d) ? d : (d.cost_centers || d.data || d.items || []); if (Array.isArray(arr)) setCostCenters(arr); })
      .catch(() => { });
    fetch(`${API_BASE_URL}/companies?limit=500`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then(d => { const arr = Array.isArray(d) ? d : (d.companies || d.data || d.items || []); if (Array.isArray(arr)) setCompanies(arr); })
      .catch(() => { });
    fetch(`${API_BASE_URL}/departments/`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then(d => { const arr = Array.isArray(d) ? d : (d.departments || d.data || d.items || []); if (Array.isArray(arr)) setDepartments(arr); })
      .catch(() => { });
    fetch(`${API_BASE_URL}/project-templates/`, { headers })
      .then(r => r.ok ? r.json() : [])
      .then(d => { const arr = Array.isArray(d) ? d : (d.data || d.items || []); if (Array.isArray(arr)) setProjectTemplates(arr); })
      .catch(() => { });

    const newDept = location.state?.newDepartment || sessionStorage.getItem("newlyCreatedDepartment");
    if (newDept) {
      setFormData(prev => ({ ...prev, department: newDept }));
      sessionStorage.removeItem("newlyCreatedDepartment");
    }

    const newComp = sessionStorage.getItem("newlyCreatedCompany");
    if (newComp) {
      setFormData(prev => ({ ...prev, company: newComp }));
      sessionStorage.removeItem("newlyCreatedCompany");
    }

    const newCust = location.state?.newCustomer || sessionStorage.getItem("newlyCreatedCustomer");
    if (newCust) {
      setFormData(prev => ({ ...prev, customer: newCust }));
      sessionStorage.removeItem("newlyCreatedCustomer");
    }
    const newSO = location.state?.newSalesOrder || sessionStorage.getItem("newlyCreatedSalesOrder");
    if (newSO) {
      setFormData(prev => ({ ...prev, salesOrder: newSO }));
      sessionStorage.removeItem("newlyCreatedSalesOrder");
    }
    const newCC = location.state?.newCostCenter || location.state?.newCostCenterValue || sessionStorage.getItem("lastCreatedCostCenter");
    if (newCC) {
      setFormData(prev => ({ ...prev, defaultCostCenter: newCC }));
      sessionStorage.removeItem("lastCreatedCostCenter");
    }
  }, []);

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
  const initialTab = (() => {
    const qTab = new URLSearchParams(location.search).get("tab");
    if (qTab === "dashboard" || qTab === "project360") return "project360";
    if (qTab === "details" || qTab === "connections") return qTab;
    return "details";
  })();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [connections, setConnections] = useState({});
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  useEffect(() => {
    if (!id) return;
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/projects/${id}/connections`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.connections) setConnections(data.connections);
      })
      .catch(() => { });
  }, [id]);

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


        let restored = {};
        try {
          const draft = sessionStorage.getItem(`projectDetailDraft_${id}`);
          if (draft) {
            restored = JSON.parse(draft);
            sessionStorage.removeItem(`projectDetailDraft_${id}`);
          }
          const newTpl = location.state?.newProjectTemplate || sessionStorage.getItem("newlyCreatedProjectTemplate");
          if (newTpl) {
            restored.fromTemplate = newTpl;
            sessionStorage.removeItem("newlyCreatedProjectTemplate");
          }
        } catch (e) { }

        setFormData((prev) => ({
          ...prev,
          series: data.series || "PROJ-.####",
          fromTemplate: data.fromTemplate || data.from_template || "",
          projectName: data.projectName || data.project_name || "",
          expectedStartDate: data.expectedStartDate || data.expected_start_date || "",
          status: data.status || "Open",
          expectedEndDate: data.expectedEndDate || data.expected_end_date || "",
          projectType: data.projectType || data.project_type || "",
          priority: data.priority || "Medium",
          isActive: data.isActive || data.is_active || "Yes",
          department: location.state?.newDepartment || restored.department || data.department || "",
          percentCompleteMethod: data.percentCompleteMethod || data.percent_complete_method || "Task Completion",
          customer: data.customer || "",
          salesOrder: data.salesOrder || data.sales_order || "",
          estimatedCost: (data.estimatedCost ?? data.estimated_cost) != null && (data.estimatedCost ?? data.estimated_cost) !== "" ? Number(data.estimatedCost ?? data.estimated_cost).toFixed(2) : "0.00",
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
          ...restored,
        }));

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
        setActivityRefreshKey((k) => k + 1);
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
    Body { background-color: var(--clp-bg, #f3f7fa); font-family: 'Inter', sans-serif; }
    .prj-container { width: 100%; max-width: 100%; margin: 0; display: flex; flex-direction: column; min-height: calc(100vh - 56px); background: var(--clp-bg, #f3f7fa); color: var(--clp-text-primary, #1e293b); }
    .prj-topbar { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: var(--clp-card-bg, #fff); border-bottom: 1px solid var(--clp-border, #e2e8f0); border-top-left-radius: 8px; border-top-right-radius: 8px; }
    .prj-title-area { display: flex; align-items: center; gap: 12px; }
    .prj-menu-icon { font-size: 20px; color: var(--clp-text-secondary, #64748b); cursor: pointer; }
    .prj-title { font-size: 18px; font-weight: 600; color: var(--clp-text-primary, #1e293b); }
    .prj-badge-edit { background: var(--clp-primary-tint, #dbeafe); color: var(--clp-primary, #1e40af); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 500; border: 1px solid var(--clp-border, #bfdbfe); }
    .prj-btn-save { background: #2563eb; color: #fff; border: none; padding: 8px 20px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: 0.2s; }
    .prj-btn-save:hover { background: #1d4ed8; }
    .uiverse-back-btn { position: relative; height: 36px; width: 108px; background: var(--clp-card-bg, #fff); border: 1px solid var(--clp-border, #e2e8f0); border-radius: 10px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.15); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 28px; width: 28px; background: #2563eb; border-radius: 7px; display: flex; align-items: center; justify-content: flex-start; padding-left: 7px; box-sizing: border-box; color: #fff; font-size: 14px; transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1); z-index: 1; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); }
    .uiverse-back-btn .btn-label { position: relative; font-size: 13px; font-weight: 600; color: var(--clp-text-primary, #0f172a); transition: color 0.25s ease; z-index: 2; }
    .uiverse-back-btn:hover .btn-label { color: #fff; }
    .prj-btn-save:disabled { background: #94a3b8; cursor: not-allowed; }
    .prj-form-area { flex: 1; overflow-y: auto; background: var(--clp-card-bg, #fff); border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .prj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; margin-bottom: 24px; }
    .prj-inner-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; }
    .prj-fg { display: flex; flex-direction: column; gap: 6px; }
    .prj-label { font-size: 12px; font-weight: 500; color: var(--clp-text-secondary, #64748b); }
    .prj-star { color: #ef4444; }
    .prj-input, .prj-select, .prj-textarea { width: 100%; height: 36px; padding: 0 12px; border: 1px solid var(--clp-input-border, #cbd5e1); border-radius: 6px; font-family: 'Inter', sans-serif; font-size: 13px; color: var(--clp-text-primary, #1e293b); background: var(--clp-input-bg, #fff); outline: none; transition: border-color 0.2s; }
    .prj-textarea { height: 80px; padding: 8px 12px; resize: vertical; }
    .prj-section { margin-bottom: 24px; border-top: 1px solid var(--clp-border-subtle, #f1f5f9); padding-top: 24px; }
    .prj-section-header { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: var(--clp-text-primary, #1e293b); margin-bottom: 16px; cursor: pointer; user-select: none; }
    .prj-chevron { font-size: 12px; color: var(--clp-text-muted, #94a3b8); transition: transform 0.2s; }
    .prj-chevron.collapsed { transform: rotate(-90deg); }
    .prj-section-desc { font-size: 12px; color: var(--clp-text-secondary, #64748b); margin-top: -10px; margin-bottom: 12px; }
    .prj-table-wrap { border: 1px solid var(--clp-border, #cbd5e1); border-radius: 6px; overflow: visible; margin-bottom: 12px; }
    .prj-table { width: 100%; border-collapse: collapse; min-width: 600px; }
    .prj-table th { background: var(--clp-card-subtle, #f8fafc); padding: 10px 12px; text-align: left; font-size: 12px; font-weight: 500; color: var(--clp-text-secondary, #64748b); border-bottom: 1px solid var(--clp-border, #cbd5e1); border-right: 1px solid var(--clp-border, #cbd5e1); white-space: nowrap; }
    .prj-table td { padding: 8px 12px; border-bottom: 1px solid var(--clp-border, #e2e8f0); border-right: 1px solid var(--clp-border, #e2e8f0); font-size: 13px; color: var(--clp-text-primary, #1e293b); }
    .prj-table-input { width: 100%; border: none; outline: none; font-size: 13px; font-family: 'Inter', sans-serif; background: transparent; color: var(--clp-text-primary, #1e293b); }
    .prj-nodata { text-align: center; padding: 32px; color: var(--clp-text-muted, #94a3b8); font-size: 13px; }
    .prj-btn-ghost { background: var(--clp-card-bg, #fff); border: 1px solid var(--clp-border, #cbd5e1); padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; color: var(--clp-text-secondary, #475569); }
    .prj-editor-wrap { border: 1px solid var(--clp-border, #cbd5e1); border-radius: 6px; overflow: hidden; background: var(--clp-input-bg, #fff); }
    .prj-toolbar { background: var(--clp-card-subtle, #f8fafc); padding: 8px; border-bottom: 1px solid var(--clp-border, #cbd5e1); display: flex; gap: 4px; flex-wrap: wrap; }
    .prj-tool-btn { background: transparent; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 13px; color: var(--clp-text-secondary, #475569); }
    .prj-editor-content { min-height: 150px; padding: 12px; outline: none; font-size: 13px; color: var(--clp-text-primary, #1e293b); }
    .prj-checkbox-wrap { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--clp-text-primary, #1e293b); }
    .prj-hint { font-size: 11px; color: var(--clp-text-secondary, #64748b); }
    .prj-loading { display: flex; justify-content: center; align-items: center; height: 100%; font-size: 16px; color: var(--clp-text-secondary, #64748b); }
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
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/projects")}
              title="Go Back"
            >
              <div className="green-box">←</div>
              <span className="btn-label">Go Back</span>
            </button>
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


          </div>
        </div>

        {/* Form Body */}
        <div className="prj-form-area">
          <div style={{ display: "flex", gap: 8, borderBottom: "1px solid var(--clp-border, #e2e8f0)", marginBottom: 16 }}>
            <button
              type="button"
              onClick={() => setActiveTab("details")}
              style={{
                padding: "10px 16px",
                border: "none",
                borderBottom: activeTab === "details" ? "2px solid var(--clp-primary, #2563eb)" : "2px solid transparent",
                background: "transparent",
                color: activeTab === "details" ? "var(--clp-primary, #2563eb)" : "var(--clp-text-secondary, #64748b)",
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
              }}
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("connections")}
              style={{
                padding: "10px 16px",
                border: "none",
                borderBottom: activeTab === "connections" ? "2px solid var(--clp-primary, #2563eb)" : "2px solid transparent",
                background: "transparent",
                color: activeTab === "connections" ? "var(--clp-primary, #2563eb)" : "var(--clp-text-secondary, #64748b)",
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
              }}
            >
              Connections
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("project360")}
              style={{
                padding: "10px 16px",
                border: "none",
                borderBottom: activeTab === "project360" ? "2px solid var(--clp-primary, #2563eb)" : "2px solid transparent",
                background: "transparent",
                color: activeTab === "project360" ? "var(--clp-primary, #2563eb)" : "var(--clp-text-secondary, #64748b)",
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
              }}
            >
              Dashboard
            </button>
          </div>
          {activeTab === "project360" && <Project360Dashboard projectId={id} />}
          <form onSubmit={handleUpdate} style={{ display: activeTab === "details" ? undefined : "none" }}>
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
                      <input
                        type="text"
                        className="prj-input"
                        name="series"
                        value={formData.series}
                        readOnly
                        style={{ background: "var(--clp-card-subtle, #f8fafc)", color: "var(--clp-text-secondary, #64748b)" }}
                      />
                    </div>
                  )}

                  {!projectCustom?.isFieldHidden('from_template') && (
                    <div className="prj-fg">
                      <label className="prj-label">
                        {projectCustom?.getFieldLabel('from_template', 'From Template')}
                        {projectCustom?.isFieldRequired('from_template', false) && <span className="prj-star"> *</span>}
                      </label>
                      <SearchableSelect
                        value={formData.fromTemplate}
                        onChange={(val) => setFormData(prev => ({ ...prev, fromTemplate: val }))}
                        options={projectTemplates.map(t => ({ value: t.name || t.id, label: t.name || t.id }))}
                        placeholder="Select Project Template..."
                        isReadOnly={projectCustom?.isFieldReadOnly?.('from_template')}
                        onCreateNew={() => {
                          try { sessionStorage.setItem(`projectDetailDraft_${id}`, JSON.stringify(formData)); } catch (e) { }
                          navigate("/project-templates/new", { state: { returnUrl: location.pathname } });
                        }}
                        createNewText="+ Create a new Project Template"
                      />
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
                      <SearchableSelect
                        value={formData.department}
                        onChange={(val) => setFormData(prev => ({ ...prev, department: val }))}
                        options={departments.map(d => ({ value: d.department_name || d.name || d.id, label: d.department_name || d.name || d.id }))}
                        placeholder="Select Department..."
                        isReadOnly={projectCustom?.isFieldReadOnly?.('department')}
                        onCreateNew={() => {
                          try { sessionStorage.setItem(`projectDetailDraft_${id}`, JSON.stringify(formData)); } catch (e) { }
                          sessionStorage.setItem("departmentReturnUrl", location.pathname);
                          navigate("/departments/new", { state: { returnUrl: location.pathname } });
                        }}
                        createNewText="+ Create a new Department"
                      />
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
                        <SearchableSelect
                          value={formData.customer}
                          onChange={(val) => setFormData(prev => ({ ...prev, customer: val }))}
                          options={customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name || c.id }))}
                          placeholder="Select customer..."
                          isReadOnly={projectCustom?.isFieldReadOnly?.('customer')}
                          onCreateNew={() => {
                            sessionStorage.setItem("customerReturnUrl", location.pathname);
                            navigate("/create-customer", { state: { returnUrl: location.pathname } });
                          }}
                          createNewText={`+ Create a new ${getDoctypeAlias("Customer")}`}
                        />
                      </div>
                    )}

                    {!projectCustom?.isFieldHidden('sales_order') && (
                      <div className="prj-fg">
                        <label className="prj-label">
                          {projectCustom?.getFieldLabel('sales_order', 'Sales Order')}
                          {projectCustom?.isFieldRequired('sales_order', false) && <span className="prj-star"> *</span>}
                        </label>
                        <SearchableSelect
                          value={formData.salesOrder}
                          onChange={(val) => setFormData(prev => ({ ...prev, salesOrder: val }))}
                          options={salesOrders.map(so => ({ value: so.series || so.name || String(so.id), label: so.series || so.name || String(so.id) }))}
                          placeholder="Select Sales Order..."
                          isReadOnly={projectCustom?.isFieldReadOnly?.('sales_order')}
                          onCreateNew={() => {
                            sessionStorage.setItem("salesOrderReturnUrl", location.pathname);
                            navigate("/sales-orders/new", { state: { returnUrl: location.pathname } });
                          }}
                          createNewText="+ Create a new Sales Order"
                        />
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
                                <td>
                                  <SearchableSelect
                                    value={u.user}
                                    options={usersList.map(usr => ({
                                      value: usr.email || usr.username || String(usr.id),
                                      label: usr.email ? `${usr.first_name || usr.full_name || ''} (${usr.email})`.trim() : (usr.username || String(usr.id))
                                    }))}
                                    placeholder="Select user..."
                                    onChange={(val) => {
                                      setUsers(prev => prev.map(row => {
                                        if (row.id !== u.id) return row;
                                        const matched = usersList.find(usr => (usr.email || usr.username || String(usr.id)) === val);
                                        const fullName = matched ? (matched.full_name || [matched.first_name, matched.last_name].filter(Boolean).join(" ") || matched.username || "") : row.fullName;
                                        return { ...row, user: val, fullName: fullName || row.fullName };
                                      }));
                                    }}
                                    onCreateNew={() => navigate("/users/create", { state: { returnUrl: location.pathname } })}
                                    createNewText="+ Create a new User"
                                  />
                                </td>
                                <td><input type="text" className="prj-table-input" value={u.fullName} onChange={(e) => handleUserChange(u.id, "fullName", e.target.value)} /></td>
                                <td style={{ textAlign: 'center' }}><div style={{ display: 'inline-flex', justifyContent: 'center' }}><ToggleSwitch id={`prj-detail-attach-${u.id}`} checked={u.viewAttachments} onChange={(e) => handleUserChange(u.id, "viewAttachments", e.target.checked)} /></div></td>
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
                        <input type="number" step="0.01" style={{ textAlign: "right" }} className="prj-input" name="estimatedCost" value={formData.estimatedCost} onChange={handleChange} onBlur={(e) => { const v = parseFloat(e.target.value); setFormData(prev => ({ ...prev, estimatedCost: isNaN(v) ? "0.00" : v.toFixed(2) })); }} disabled={projectCustom?.isFieldReadOnly?.('estimated_cost')} />
                      </div>
                    )}

                    {!projectCustom?.isFieldHidden('default_cost_center') && (
                      <div className="prj-fg">
                        <label className="prj-label">
                          {projectCustom?.getFieldLabel('default_cost_center', 'Default Cost Center')}
                          {projectCustom?.isFieldRequired('default_cost_center', false) && <span className="prj-star"> *</span>}
                        </label>
                        <SearchableSelect
                          value={formData.defaultCostCenter}
                          onChange={(val) => setFormData(prev => ({ ...prev, defaultCostCenter: val }))}
                          options={costCenters.map(cc => ({ value: cc.cost_center_name || cc.name || cc.id, label: cc.cost_center_name || cc.name || cc.id }))}
                          placeholder="Select Cost Center..."
                          isReadOnly={projectCustom?.isFieldReadOnly?.('default_cost_center')}
                          onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: location.pathname } })}
                          createNewText="+ Create a new Cost Center"
                        />
                      </div>
                    )}

                    {!projectCustom?.isFieldHidden('company') && (
                      <div className="prj-fg" style={{ gridColumn: "1 / -1" }}>
                        <label className="prj-label">
                          {projectCustom?.getFieldLabel('company', 'Company')}
                          {projectCustom?.isFieldRequired('company', true) && <span className="prj-star"> *</span>}
                        </label>
                        <SearchableSelect
                          value={formData.company}
                          onChange={(val) => setFormData(prev => ({ ...prev, company: val }))}
                          options={companies.map(c => ({ value: c.company_name || c.name || c.id, label: c.company_name || c.name || c.id }))}
                          placeholder="Select Company..."
                          isReadOnly={projectCustom?.isFieldReadOnly?.('company')}
                          onCreateNew={() => navigate("/companies/new", { state: { returnUrl: location.pathname } })}
                          createNewText="+ Create a new Company"
                        />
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
                      <div className="prj-checkbox-wrap">
                        <ToggleSwitch
                          id="prj-detail-collect-progress"
                          name="collectProgress"
                          checked={formData.collectProgress}
                          onChange={handleChange}
                          disabled={projectCustom?.isFieldReadOnly?.('collect_progress')}
                          label={projectCustom?.getFieldLabel('collect_progress', 'Collect Progress')}
                        />
                      </div>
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

            <div style={{ marginTop: 20 }}>
              <ActivityLog doctype="Project" docId={id} refreshKey={activityRefreshKey} />
            </div>
          </form>

          {/* Project Connections */}
          {activeTab === "connections" && (
            <div style={{ marginTop: 4, background: "var(--clp-card-bg, #fff)", border: "1px solid var(--clp-border, #e2e8f0)", borderRadius: 12, padding: "16px 20px" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)", marginBottom: 4 }}>Connections</div>
              <div style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)", marginBottom: 14 }}>Linked vouchers and transactions for this project</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(410px, 1fr))", gap: "18px", alignItems: "stretch" }}>
                {[
                  {
                    group: "CRM",
                    items: [
                      { key: "leads", label: "Lead", listPath: "/leadlist", createPath: "/lead/new", color: "#0284c7" },
                      { key: "opportunities", label: "Opportunity", listPath: "/opportunity", createPath: "/opportunities/new", color: "#9333ea" },
                    ],
                  },
                  {
                    group: "Sales",
                    items: [
                      { key: "quotations", label: "Quotation", listPath: "/quotations", createPath: "/quotations/new", color: "#0891b2" },
                      { key: "sales_orders", label: "Sales Orders", listPath: "/sales-orders", createPath: "/sales-orders/new", color: "#2563eb" },
                      { key: "delivery_notes", label: "Delivery Notes", listPath: "/delivery-notes", createPath: "/delivery-notes/new", color: "#4f46e5" },
                      { key: "delivery_trips", label: "Delivery Trip", listPath: "/delivery-trips", createPath: "/delivery-trips/new", color: "#6366f1" },
                      { key: "sales_invoices", label: "Sales Invoices", listPath: "/sales-invoices", createPath: "/sales-invoices/new", color: "#059669" },
                      { key: "estimations", label: "Estimation", listPath: "/estimations", createPath: "/estimations/new", color: "#0ea5e9" },
                    ],
                  },
                  {
                    group: "Material",
                    items: [
                      { key: "material_requests", label: "Material Requests", listPath: "/material-requests", createPath: "/material-requests/new", color: "#d97706" },
                      { key: "boms", label: "BOM", listPath: "/boms", createPath: "/boms/new", color: "#0d9488" },
                      { key: "stock_entries", label: "Stock Entry", listPath: "/stock-entries", createPath: "/stock-entries/new", color: "#0284c7" },
                    ],
                  },
                  {
                    group: "Purchase",
                    items: [
                      { key: "supplier_quotations", label: "Supplier Quotation", listPath: "/supplier-quotations", createPath: "/supplier-quotations/new", color: "#ea580c" },
                      { key: "purchase_orders", label: "Purchase Orders", listPath: "/purchase-orders", createPath: "/purchase-orders/new", color: "#7c3aed" },
                      { key: "purchase_receipts", label: "Purchase Receipts", listPath: "/purchase-receipts", createPath: "/purchase-receipts/new", color: "#9333ea" },
                      { key: "purchase_invoices", label: "Purchase Invoices", listPath: "/purchase-invoices", createPath: "/purchase-invoices/new", color: "#db2777" },
                    ],
                  },
                  {
                    group: "Manufacture",
                    items: [
                      { key: "work_orders", label: "Work Order", listPath: "/work-orders", createPath: "/work-orders/new", color: "#0891b2" },
                    ],
                  },
                  {
                    group: "Projects",
                    items: [
                      { key: "tasks", label: "Task", listPath: "/tasks", createPath: "/tasks/new", color: "#16a34a" },
                    ],
                  },
                ].map((sec) => (
                  <div
                    key={sec.group}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      padding: "14px",
                      borderRadius: 12,
                      border: "1px solid var(--clp-border, #e2e8f0)",
                      background: "var(--clp-card-bg, #ffffff)",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--clp-text-secondary, #475569)", textTransform: "uppercase", letterSpacing: "0.05em", paddingBottom: 4, borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)" }}>{sec.group}</div>
                    {sec.items.map((conn) => {
                      const info = connections[conn.key] || { count: 0, items: [] };
                      return (
                        <div
                          key={conn.key}
                          style={{ border: "1px solid var(--clp-border, #e2e8f0)", borderRadius: 10, padding: "10px 14px", background: "var(--clp-card-subtle, #f8fafc)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                        >
                          <div
                            onClick={() => navigate(`${conn.listPath}?project=${encodeURIComponent(formData.projectName || id)}&project_id=${encodeURIComponent(id)}`)}
                            style={{ cursor: "pointer", minWidth: 0, flex: 1 }}
                            title={`View ${conn.label}`}
                          >
                            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>{conn.label}</div>
                            <div style={{ fontSize: 11, color: "var(--clp-text-secondary, #64748b)", marginTop: 2 }}>
                              {info.count} {info.count === 1 ? "record" : "records"}
                            </div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: "#fff", background: conn.color, padding: "2px 8px", borderRadius: 10, minWidth: 20, textAlign: "center" }}>
                              {info.count}
                            </span>
                            <button
                              type="button"
                              onClick={() => navigate(`${conn.createPath}?project=${encodeURIComponent(formData.projectName || id)}`)}
                              style={{ width: 28, height: 28, borderRadius: 6, border: "1px solid var(--clp-border, #cbd5e1)", background: "var(--clp-card-bg, #fff)", color: "var(--clp-text-primary, #334155)", cursor: "pointer", fontSize: 15, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}
                              title={`Create ${conn.label}`}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

    </>
  );
};

export default DetailProject;