import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  MoreVertical,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import ToggleSwitch from "../common/ToggleSwitch";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const CreateProject = () => {
  const navigate = useNavigate();
  const location = useLocation();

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
    customer: location.state?.customer || "",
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

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const actionMenuRef = useRef(null);

  const projectCustom = useDocTypeCustomization("Project", {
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
      const formEl = document.querySelector(".clp-page") || document.querySelector(".clp-workspace") || document.querySelector("main");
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
      <div className="clp-section-card" key={sec.key || sec._uid || sec.name} data-section={sec.name || sec.key}>
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">★</div>
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">{sec.label || 'Custom Section'}</h3>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div className="clp-grid-2">
            {customFields.map((cf) => (
              <div key={cf.fieldname} className="clp-form-group">
                <DynamicCustomField
                  field={cf}
                  value={formData.custom_fields?.[cf.fieldname]}
                  onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                  disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                  labelClassName="clp-label"
                  inputClassName="clp-input"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };
  const [companies, setCompanies] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projectTemplates, setProjectTemplates] = useState([]);
  const [notesContent, setNotesContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const editorRef = useRef(null);
  const errorRef = useRef(null);

  const scrollErrorIntoView = () => {
    setTimeout(() => {
      if (errorRef.current) {
        errorRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }, 50);
  };

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        if (decoded.company) {
          setFormData((prev) => ({ ...prev, company: decoded.company }));
        }
      } catch (err) {
        console.error("Error decoding token:", err);
      }
      // Fetch companies
      fetch(`${API_BASE_URL}/companies?limit=500`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          const arr = Array.isArray(data) ? data : (data.data || []);
          setCompanies(arr);
          if (arr.length === 1) {
            const singleComp = arr[0].company_name || arr[0].name || arr[0].id;
            if (singleComp) {
              setFormData(prev => (prev.company ? prev : { ...prev, company: singleComp }));
            }
          }
        })
        .catch(console.error);

      // Fetch customers
      fetch(`${API_BASE_URL}/customers?limit=200`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          const arr = Array.isArray(data) ? data : (data.customers || data.data || data.items || []);
          if (Array.isArray(arr)) setCustomers(arr);
        })
        .catch(console.error);

      // Fetch sales orders
      fetch(`${API_BASE_URL}/sales-orders?limit=200`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          const arr = Array.isArray(data) ? data : (data.sales_orders || data.data || data.items || []);
          if (Array.isArray(arr)) setSalesOrders(arr);
        })
        .catch(console.error);

      // Fetch users
      fetch(`${API_BASE_URL}/users?limit=200`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          const arr = Array.isArray(data) ? data : (data.users || data.data || data.items || []);
          if (Array.isArray(arr)) setUsersList(arr);
        })
        .catch(console.error);

      // Fetch cost centers
      fetch(`${API_BASE_URL}/cost-centers?limit=200`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          const arr = Array.isArray(data) ? data : (data.cost_centers || data.data || data.items || []);
          if (Array.isArray(arr)) setCostCenters(arr);
        })
        .catch(console.error);

      // Fetch departments
      fetch(`${API_BASE_URL}/departments/`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          const arr = Array.isArray(data) ? data : (data.departments || data.data || data.items || []);
          if (Array.isArray(arr)) setDepartments(arr);
        })
        .catch(console.error);

      // Fetch project templates
      fetch(`${API_BASE_URL}/project-templates/`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          const arr = Array.isArray(data) ? data : (data.data || data.items || []);
          if (Array.isArray(arr)) setProjectTemplates(arr);
        })
        .catch(console.error);
    }

    try {
      const draft = sessionStorage.getItem("projectFormDraft");
      if (draft) {
        setFormData(prev => ({ ...prev, ...JSON.parse(draft) }));
        sessionStorage.removeItem("projectFormDraft");
      }
      const usersDraft = sessionStorage.getItem("projectUsersDraft");
      if (usersDraft) {
        setUsers(JSON.parse(usersDraft));
        sessionStorage.removeItem("projectUsersDraft");
      }
      const notesDraft = sessionStorage.getItem("projectNotesDraft");
      if (notesDraft !== null) {
        setNotesContent(notesDraft);
        if (editorRef.current) editorRef.current.innerHTML = notesDraft;
        sessionStorage.removeItem("projectNotesDraft");
      }
    } catch (e) { }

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
    const newDept = location.state?.newDepartment || sessionStorage.getItem("newlyCreatedDepartment");
    if (newDept) {
      setFormData(prev => ({ ...prev, department: newDept }));
      sessionStorage.removeItem("newlyCreatedDepartment");
    }
    const newTpl = location.state?.newProjectTemplate || sessionStorage.getItem("newlyCreatedProjectTemplate");
    if (newTpl) {
      setFormData(prev => ({ ...prev, fromTemplate: newTpl }));
      sessionStorage.removeItem("newlyCreatedProjectTemplate");
    }
    if (location.state && (newCust || newSO || newCC || newDept)) {
      window.history.replaceState({}, document.title);
    }
  }, []);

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
    setUsers([
      ...users,
      { id: Date.now(), user: "", fullName: "", viewAttachments: false },
    ]);
  };

  const handleUserChange = (id, field, value) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: value } : u))
    );
  };

  const handleRemoveUserRow = (id) => {
    setUsers(users.filter((u) => u.id !== id));
  };

  const execCommand = (cmd) => {
    document.execCommand(cmd, false, null);
    editorRef.current?.focus();
  };

  const handleClose = () => {
    if (location.state?.returnTo || location.state?.returnUrl) {
      navigate(location.state.returnTo || location.state.returnUrl);
    } else {
      navigate("/projects");
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.projectName || !formData.projectName.trim()) {
      setError("Please enter a Project Name");
      scrollErrorIntoView();
      return;
    }

    if (!formData.company || !formData.company.trim()) {
      setError("Company is required");
      scrollErrorIntoView();
      return;
    }

    const customValErrors = projectCustom?.validateRequiredFields ? projectCustom.validateRequiredFields(formData) : [];
    if (Array.isArray(customValErrors) && customValErrors.length > 0) {
      setError(customValErrors[0]);
      scrollErrorIntoView();
      return;
    } else if (typeof customValErrors === 'string' && customValErrors) {
      setError(customValErrors);
      scrollErrorIntoView();
      return;
    }

    if (formData.collectProgress) {
      if (!formData.subject || !formData.subject.trim()) {
        setError("Subject is required when Collect Progress is enabled");
        scrollErrorIntoView();
        return;
      }
      if (!formData.message || !formData.message.trim()) {
        setError("Message is required when Collect Progress is enabled");
        scrollErrorIntoView();
        return;
      }
    }

    setIsSubmitting(true);

    const cleanedUsers = users.map(({ user, fullName, viewAttachments }) => ({
      user: user || "",
      fullName: fullName || "",
      viewAttachments: !!viewAttachments,
    }));

    const payload = {
      series: formData.series,
      fromTemplate: formData.fromTemplate || null,
      projectName: formData.projectName.trim(),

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
      company: formData.company.trim(),

      collectProgress: !!formData.collectProgress,

      holidayList: formData.collectProgress && formData.holidayList ? formData.holidayList : null,
      frequencyToCollectProgress: formData.collectProgress ? formData.frequencyToCollectProgress : "Hourly",
      frequency_to_collect_progress: formData.collectProgress ? formData.frequencyToCollectProgress : "Hourly",
      fromTime: formData.collectProgress && formData.fromTime ? formData.fromTime : null,
      toTime: formData.collectProgress && formData.toTime ? formData.toTime : null,
      subject: formData.collectProgress && formData.subject ? formData.subject : null,
      message: formData.collectProgress && formData.message ? formData.message : null,

      users: cleanedUsers,
      custom_fields: formData.custom_fields || {},
    };

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/create-project`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setSuccess("Project created successfully!");
        sessionStorage.setItem("newlyCreatedProject", formData.projectName);
        setTimeout(() => {
          const returnTarget = location.state?.returnTo || location.state?.returnUrl;
          if (returnTarget) {
            navigate(returnTarget, {
              state: { ...location.state, newProject: formData.projectName },
            });
          } else {
            navigate("/projects");
          }
        }, 600);
      } else {
        let errorMsg = "Failed to save project";
        try {
          const data = await response.json();
          if (typeof data?.detail === "string") {
            errorMsg = data.detail;
          } else if (Array.isArray(data?.detail)) {
            errorMsg = data.detail
              .map((d) => (typeof d === "string" ? d : d.msg || JSON.stringify(d)))
              .join(", ");
          } else if (data?.detail && typeof data.detail === "object") {
            errorMsg = data.detail.msg || JSON.stringify(data.detail);
          } else if (data?.message) {
            errorMsg = data.message;
          }
        } catch {
          errorMsg = `Server error (${response.status}): ${response.statusText}`;
        }
        setError(errorMsg);
        scrollErrorIntoView();
      }
    } catch (err) {
      console.error("Network Error:", err);
      setError("Could not connect to backend server. Please check your connection.");
      scrollErrorIntoView();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <style>{`
        .clp-form-column form,
        .clp-form-cards-wrapper {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }

        .prj-users-table-wrap {
          width: 100%;
          overflow-x: auto;
          border: 1px solid var(--clp-border, #E2E8F0);
          border-radius: 8px;
          background: var(--clp-card-bg, #FFFFFF);
          margin-bottom: 12px;
        }

        .prj-users-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .prj-users-table th {
          padding: 8px 12px;
          background: var(--clp-card-header-bg, #F8FAFC);
          border-bottom: 1px solid var(--clp-border, #E2E8F0);
          font-weight: 600;
          color: var(--clp-text-secondary, #475569);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          text-align: left;
          white-space: nowrap;
        }

        .prj-users-table td {
          padding: 8px 12px;
          border-bottom: 1px solid var(--clp-border-subtle, #F1F5F9);
          vertical-align: middle;
          color: var(--clp-text-primary, #0F172A);
        }

        .prj-users-table tr:last-child td {
          border-bottom: none;
        }

        .prj-users-table-input {
          width: 100%;
          border: 1px solid transparent;
          border-radius: 6px;
          padding: 6px 10px;
          font-size: 12.5px;
          font-family: inherit;
          color: var(--clp-text-primary, #0F172A);
          background: transparent;
          outline: none;
          box-sizing: border-box;
          transition: all 0.15s ease;
        }

        .prj-users-table-input:hover {
          border-color: var(--clp-border, #E2E8F0);
          background: var(--clp-input-bg, #FFFFFF);
        }

        .prj-users-table-input:focus {
          border-color: var(--clp-primary, #00A878);
          background: var(--clp-input-bg, #FFFFFF);
          box-shadow: 0 0 0 2px var(--clp-input-focus-ring, rgba(0, 168, 120, 0.15));
        }

        .prj-row-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 6px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--clp-text-muted, #94A3B8);
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .prj-row-action-btn:hover {
          color: #EF4444;
          background: #FEF2F2;
          border-color: #FEE2E2;
        }

        .clp-add-row-btn {
          margin-top: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 30px;
          padding: 0 14px;
          border-radius: 6px;
          border: 1px dashed var(--clp-border, #CBD5E1);
          background: var(--clp-card-bg, #FFFFFF);
          color: var(--clp-primary, #00A878);
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: inherit;
          box-sizing: border-box;
          outline: none;
        }

        .clp-add-row-btn:hover {
          background: var(--clp-card-hover, #F8FAFC);
          border-color: var(--clp-primary, #00A878);
        }

        html[data-theme="dark"] .clp-add-row-btn,
        [data-theme="dark"] .clp-add-row-btn {
          background: #0D151F !important;
          border-color: #263445 !important;
          color: #00A878 !important;
        }

        html[data-theme="dark"] .clp-add-row-btn:hover,
        [data-theme="dark"] .clp-add-row-btn:hover {
          background: #151F2B !important;
          border-color: #00A878 !important;
        }

        .prj-editor-wrap {
          border: 1px solid var(--clp-border, #CBD5E1);
          border-radius: 8px;
          overflow: hidden;
          background: var(--clp-card-bg, #FFFFFF);
          transition: border-color 0.15s ease;
        }

        .prj-editor-wrap:focus-within {
          border-color: var(--clp-primary, #00A878);
          box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(0, 168, 120, 0.15));
        }

        .prj-toolbar {
          background: var(--clp-card-header-bg, #F8FAFC);
          padding: 8px 12px;
          border-bottom: 1px solid var(--clp-border, #CBD5E1);
          display: flex;
          align-items: center;
          gap: 4px;
          flex-wrap: wrap;
        }

        .prj-tool-btn {
          background: transparent;
          border: 1px solid transparent;
          padding: 5px 8px;
          border-radius: 5px;
          cursor: pointer;
          font-size: 12px;
          color: var(--clp-text-secondary, #475569);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          transition: all 0.15s ease;
        }

        .prj-tool-btn:hover {
          background: var(--clp-card-hover, #E2E8F0);
          color: var(--clp-text-primary, #0F172A);
        }

        .prj-editor-content {
          min-height: 160px;
          padding: 12px 14px;
          outline: none;
          font-size: 13px;
          color: var(--clp-text-primary, #1E293B);
          line-height: 1.6;
          background: var(--clp-card-bg, #FFFFFF);
        }

        .prj-editor-content[placeholder]:empty:before {
          content: attr(placeholder);
          color: var(--clp-text-muted, #94A3B8);
        }

        .clp-section-collapse-btn {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: 1px solid var(--clp-border, #E2E8F0);
          background: var(--clp-card-bg, #FFFFFF);
          color: var(--clp-text-secondary, #64748B);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s ease;
          flex-shrink: 0;
        }

        .clp-section-collapse-btn:hover {
          background: var(--clp-card-hover, #F8FAFC);
          color: var(--clp-primary, #00A878);
          border-color: var(--clp-primary, #00A878);
        }

        .prj-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #FEF2F2;
          border: 1px solid #FECACA;
          color: #B91C1C;
          font-size: 13px;
          margin-bottom: 14px;
        }

        .prj-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #F0FDF4;
          border: 1px solid #BBF7D0;
          color: #15803D;
          font-size: 13px;
          margin-bottom: 14px;
        }

        /* ── DARK THEME OVERRIDES ── */
        html[data-theme="dark"] .prj-users-table th,
        [data-theme="dark"] .prj-users-table th {
          background: #111C28 !important;
          border-color: #263445 !important;
          color: #94A3B8 !important;
        }

        html[data-theme="dark"] .prj-users-table td,
        [data-theme="dark"] .prj-users-table td {
          border-color: #1E293B !important;
          color: #F1F5F9 !important;
        }

        html[data-theme="dark"] .prj-users-table-wrap,
        [data-theme="dark"] .prj-users-table-wrap {
          border-color: #263445 !important;
          background: #0D151F !important;
        }

        html[data-theme="dark"] .prj-users-table-input:hover,
        [data-theme="dark"] .prj-users-table-input:hover,
        html[data-theme="dark"] .prj-users-table-input:focus,
        [data-theme="dark"] .prj-users-table-input:focus {
          background: #111A24 !important;
          border-color: #263445 !important;
        }

        html[data-theme="dark"] .prj-editor-wrap,
        [data-theme="dark"] .prj-editor-wrap {
          border-color: #263445 !important;
          background: #0D151F !important;
        }

        html[data-theme="dark"] .prj-toolbar,
        [data-theme="dark"] .prj-toolbar {
          background: #111C28 !important;
          border-color: #263445 !important;
        }

        html[data-theme="dark"] .prj-tool-btn,
        [data-theme="dark"] .prj-tool-btn {
          color: #94A3B8 !important;
        }

        html[data-theme="dark"] .prj-tool-btn:hover,
        [data-theme="dark"] .prj-tool-btn:hover {
          background: #151F2B !important;
          color: #00A878 !important;
        }

        html[data-theme="dark"] .prj-editor-content,
        [data-theme="dark"] .prj-editor-content {
          color: #F1F5F9 !important;
          background: #0D151F !important;
        }

        html[data-theme="dark"] .clp-section-collapse-btn,
        [data-theme="dark"] .clp-section-collapse-btn {
          background: #0D151F !important;
          border-color: #263445 !important;
          color: #94A3B8 !important;
        }

        html[data-theme="dark"] .clp-section-collapse-btn:hover,
        [data-theme="dark"] .clp-section-collapse-btn:hover {
          border-color: #00A878 !important;
          color: #00A878 !important;
          background: #151F2B !important;
        }
      `}</style>

      <div className="clp-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={handleClose}
              title="Go Back"
            >
              <div className="green-box">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 1024 1024"
                  className="back-arrow-icon"
                >
                  <path
                    d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                    fill="#ffffff"
                  />
                  <path
                    d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row">
              <h1 className="clp-title">
                New {getDoctypeAlias("Project")}
              </h1>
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

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    {isSubmitting ? (
                      <>
                        <div
                          className="clp-spinner"
                          style={{
                            width: "14px",
                            height: "14px",
                            border: "2px solid rgba(255,255,255,0.3)",
                            borderRadius: "50%",
                            borderTopColor: "#fff",
                            animation: "spin 0.8s linear infinite",
                            display: "inline-block",
                          }}
                        />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} strokeWidth={2.5} />
                        <span>Save {getDoctypeAlias("Project")}</span>
                      </>
                    )}
                  </span>
                </span>
              </span>
            </button>

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          </div>
        </header>

        {/* ── 2. WORKSPACE / MAIN BODY ── */}
        <div className="clp-workspace">
          <div className="clp-container">
            <div className="clp-main-content-layout">
              <div className="clp-form-column">
                {error && (
                  <div className="prj-alert-error" ref={errorRef}>
                    <AlertCircle size={16} />
                    <span>{error}</span>
                  </div>
                )}
                {success && (
                  <div className="prj-alert-success">
                    <CheckCircle2 size={16} />
                    <span>{success}</span>
                  </div>
                )}

                <form
                  className="clp-form-cards-wrapper"
                  onSubmit={handleSubmit}
                  style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%" }}
                >
                  {/* ── SECTION 01: BASIC PROJECT INFORMATION ── */}
                  {projectCustom?.isSectionVisible('project_information', true) && (
                    <div className="clp-section-card" data-section="project_information">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">01</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{projectCustom?.getSectionLabel('project_information', 'Project Information')}</h3>
                            <p className="clp-section-desc">
                              Core project identity, scheduling, priority, and completion rules
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-body">
                        <div className="clp-grid-2">
                          {/* Series */}
                          {!projectCustom?.isFieldHidden('series') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('series', 'Series')}
                                {projectCustom?.isFieldRequired('series', true) && <span className="clp-required-star"> *</span>}
                              </label>
                              <select
                                className="clp-select"
                                name="series"
                                value={formData.series}
                                onChange={handleChange}
                                disabled={projectCustom?.isFieldReadOnly?.('series')}
                              >
                                <option value="PROJ-.####">PROJ-.####</option>
                                <option value="Custom">Custom</option>
                              </select>
                            </div>
                          )}

                          {/* From Template */}
                          {!projectCustom?.isFieldHidden('from_template') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('from_template', 'From Template')}
                                {projectCustom?.isFieldRequired('from_template', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <SearchableSelect
                                value={formData.fromTemplate}
                                onChange={(val) => setFormData(prev => ({ ...prev, fromTemplate: val }))}
                                options={projectTemplates.map(t => ({ value: t.name || t.id, label: t.name || t.id }))}
                                placeholder="Select Project Template..."
                                isReadOnly={projectCustom?.isFieldReadOnly?.('from_template')}
                                onCreateNew={() => {
                                  try {
                                    sessionStorage.setItem("projectFormDraft", JSON.stringify(formData));
                                    sessionStorage.setItem("projectUsersDraft", JSON.stringify(users));
                                    sessionStorage.setItem("projectNotesDraft", editorRef.current?.innerHTML || notesContent || "");
                                  } catch (err) {
                                    console.error(err);
                                  }
                                  navigate("/project-templates/new", { state: { returnUrl: location.pathname } });
                                }}
                                createNewText="+ Create a new Project Template"
                              />
                            </div>
                          )}

                          {/* Project Name */}
                          {!projectCustom?.isFieldHidden('project_name') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('project_name', 'Project Name')}
                                {projectCustom?.isFieldRequired('project_name', true) && <span className="clp-required-star"> *</span>}
                              </label>
                              <input
                                type="text"
                                className="clp-input"
                                name="projectName"
                                placeholder="Enter project name..."
                                value={formData.projectName}
                                onChange={handleChange}
                                required
                                disabled={projectCustom?.isFieldReadOnly?.('project_name')}
                              />
                            </div>
                          )}

                          {/* Expected Start Date */}
                          {!projectCustom?.isFieldHidden('expected_start_date') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('expected_start_date', 'Expected Start Date')}
                                {projectCustom?.isFieldRequired('expected_start_date', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <input
                                type="date"
                                className="clp-input"
                                name="expectedStartDate"
                                value={formData.expectedStartDate}
                                onChange={handleChange}
                                min={new Date().toISOString().split("T")[0]}
                                disabled={projectCustom?.isFieldReadOnly?.('expected_start_date')}
                              />
                            </div>
                          )}

                          {/* Status */}
                          {!projectCustom?.isFieldHidden('status') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('status', 'Status')}
                                {projectCustom?.isFieldRequired('status', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <select
                                className="clp-select"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                disabled={projectCustom?.isFieldReadOnly?.('status')}
                              >
                                <option value="Open">Open</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          )}

                          {/* Expected End Date */}
                          {!projectCustom?.isFieldHidden('expected_end_date') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('expected_end_date', 'Expected End Date')}
                                {projectCustom?.isFieldRequired('expected_end_date', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <input
                                type="date"
                                className="clp-input"
                                name="expectedEndDate"
                                value={formData.expectedEndDate}
                                onChange={handleChange}
                                min={new Date().toISOString().split("T")[0]}
                                disabled={projectCustom?.isFieldReadOnly?.('expected_end_date')}
                              />
                            </div>
                          )}

                          {/* Project Type */}
                          {!projectCustom?.isFieldHidden('project_type') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('project_type', 'Project Type')}
                                {projectCustom?.isFieldRequired('project_type', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <input
                                type="text"
                                className="clp-input"
                                name="projectType"
                                placeholder="Internal, External, etc..."
                                value={formData.projectType}
                                onChange={handleChange}
                                disabled={projectCustom?.isFieldReadOnly?.('project_type')}
                              />
                            </div>
                          )}

                          {/* Priority */}
                          {!projectCustom?.isFieldHidden('priority') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('priority', 'Priority')}
                                {projectCustom?.isFieldRequired('priority', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <select
                                className="clp-select"
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                disabled={projectCustom?.isFieldReadOnly?.('priority')}
                              >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                              </select>
                            </div>
                          )}

                          {/* Is Active */}
                          {!projectCustom?.isFieldHidden('is_active') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('is_active', 'Is Active')}
                                {projectCustom?.isFieldRequired('is_active', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <select
                                className="clp-select"
                                name="isActive"
                                value={formData.isActive}
                                onChange={handleChange}
                                disabled={projectCustom?.isFieldReadOnly?.('is_active')}
                              >
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                              </select>
                            </div>
                          )}

                          {/* Department */}
                          {!projectCustom?.isFieldHidden('department') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('department', 'Department')}
                                {projectCustom?.isFieldRequired('department', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <SearchableSelect
                                value={formData.department}
                                onChange={(val) => setFormData(prev => ({ ...prev, department: val }))}
                                options={departments.map(d => ({ value: d.department_name || d.name || d.id, label: d.department_name || d.name || d.id }))}
                                placeholder="Select Department..."
                                isReadOnly={projectCustom?.isFieldReadOnly?.('department')}
                                onCreateNew={() => {
                                  try {
                                    sessionStorage.setItem("projectFormDraft", JSON.stringify(formData));
                                    sessionStorage.setItem("projectUsersDraft", JSON.stringify(users));
                                    sessionStorage.setItem("projectNotesDraft", editorRef.current?.innerHTML || notesContent || "");
                                  } catch (e) { }
                                  sessionStorage.setItem("departmentReturnUrl", location.pathname);
                                  navigate("/departments/new", { state: { returnUrl: location.pathname } });
                                }}
                                createNewText="+ Create a new Department"
                              />
                            </div>
                          )}

                          {/* % Complete Method */}
                          {!projectCustom?.isFieldHidden('percent_complete_method') && (
                            <div className="clp-form-group">
                              <label className="clp-label">
                                {projectCustom?.getFieldLabel('percent_complete_method', '% Complete Method')}
                                {projectCustom?.isFieldRequired('percent_complete_method', false) && <span className="clp-required-star"> *</span>}
                              </label>
                              <select
                                className="clp-select"
                                name="percentCompleteMethod"
                                value={formData.percentCompleteMethod}
                                onChange={handleChange}
                                disabled={projectCustom?.isFieldReadOnly?.('percent_complete_method')}
                              >
                                <option value="Task Completion">Task Completion</option>
                                <option value="Task Progress">Task Progress</option>
                                <option value="Manual">Manual</option>
                              </select>
                            </div>
                          )}

                          {/* Custom Fields in project_information */}
                          {projectCustom?.getCustomFieldsForSection?.('project_information')?.map(cf => (
                            <div key={cf.fieldname} className="clp-form-group">
                              <DynamicCustomField
                                field={cf}
                                value={formData.custom_fields?.[cf.fieldname]}
                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                labelClassName="clp-label"
                                inputClassName="clp-input"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── SECTION 02: CUSTOMER DETAILS ── */}
                  {projectCustom?.isSectionVisible('customer_details', true) && (
                    <div className="clp-section-card" data-section="customer_details">
                      <div
                        className="clp-section-header"
                        onClick={() => toggleSection("customerDetails")}
                        style={{ cursor: "pointer", userSelect: "none" }}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">02</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">
                              {projectCustom?.getSectionLabel('customer_details', `${getDoctypeAlias("Customer")} Details`)}
                            </h3>
                            <p className="clp-section-desc">
                              Associate project with customer account and sales order
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="clp-section-collapse-btn"
                          aria-label="Toggle Customer Details"
                        >
                          {sections.customerDetails ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                        </button>
                      </div>

                      {sections.customerDetails && (
                        <div className="clp-section-body">
                          <div className="clp-grid-2">
                            {!projectCustom?.isFieldHidden('customer') && (
                              <div className="clp-form-group">
                                <label className="clp-label">
                                  {projectCustom?.getFieldLabel('customer', getDoctypeAlias("Customer"))}
                                  {projectCustom?.isFieldRequired('customer', false) && <span className="clp-required-star"> *</span>}
                                </label>
                                <SearchableSelect
                                  value={formData.customer}
                                  onChange={(val) => setFormData(prev => ({ ...prev, customer: val }))}
                                  options={customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name || c.id }))}
                                  placeholder={`Select ${getDoctypeAlias("Customer").toLowerCase()}...`}
                                  isReadOnly={projectCustom?.isFieldReadOnly?.('customer')}
                                  onCreateNew={() => {
                                    try { sessionStorage.setItem("projectFormDraft", JSON.stringify(formData)); } catch (e) { }
                                    sessionStorage.setItem("customerReturnUrl", location.pathname);
                                    navigate("/create-customer", { state: { returnUrl: location.pathname } });
                                  }}
                                  createNewText={`+ Create a new ${getDoctypeAlias("Customer")}`}
                                />
                              </div>
                            )}

                            {!projectCustom?.isFieldHidden('sales_order') && (
                              <div className="clp-form-group">
                                <label className="clp-label">
                                  {projectCustom?.getFieldLabel('sales_order', 'Sales Order')}
                                  {projectCustom?.isFieldRequired('sales_order', false) && <span className="clp-required-star"> *</span>}
                                </label>
                                <SearchableSelect
                                  value={formData.salesOrder}
                                  onChange={(val) => setFormData(prev => ({ ...prev, salesOrder: val }))}
                                  options={salesOrders.map(so => ({ value: so.series || so.name || String(so.id), label: so.series || so.name || String(so.id) }))}
                                  placeholder="Select Sales Order..."
                                  isReadOnly={projectCustom?.isFieldReadOnly?.('sales_order')}
                                  onCreateNew={() => {
                                    try { sessionStorage.setItem("projectFormDraft", JSON.stringify(formData)); } catch (e) { }
                                    sessionStorage.setItem("salesOrderReturnUrl", location.pathname);
                                    navigate("/sales-orders/new", { state: { returnUrl: location.pathname } });
                                  }}
                                  createNewText="+ Create a new Sales Order"
                                />
                              </div>
                            )}

                            {/* Custom Fields in customer_details */}
                            {projectCustom?.getCustomFieldsForSection?.('customer_details')?.map(cf => (
                              <div key={cf.fieldname} className="clp-form-group">
                                <DynamicCustomField
                                  field={cf}
                                  value={formData.custom_fields?.[cf.fieldname]}
                                  onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                  disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                  labelClassName="clp-label"
                                  inputClassName="clp-input"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── SECTION 03: USERS & PERMISSIONS ── */}
                  {projectCustom?.isSectionVisible('users', true) && (
                    <div className="clp-section-card" data-section="users">
                      <div
                        className="clp-section-header"
                        onClick={() => toggleSection("users")}
                        style={{ cursor: "pointer", userSelect: "none" }}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">03</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{projectCustom?.getSectionLabel('users', 'Users')}</h3>
                            <p className="clp-section-desc">
                              Project will be accessible on the portal and workspace to these users
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="clp-section-collapse-btn"
                          aria-label="Toggle Users Section"
                        >
                          {sections.users ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>

                      {sections.users && (
                        <div className="clp-section-body">
                          <div className="prj-users-table-wrap" style={{ overflow: "visible" }}>
                            <table className="prj-users-table">
                              <thead>
                                <tr>
                                  <th style={{ width: "36px", textAlign: "center" }}>#</th>
                                  <th style={{ minWidth: "200px" }}>
                                    User <span className="clp-required-star">*</span>
                                  </th>
                                  <th style={{ minWidth: "200px" }}>Full Name</th>
                                  <th style={{ width: "140px", textAlign: "center" }}>
                                    View Attachments
                                  </th>
                                  <th style={{ width: "40px", textAlign: "center" }}>✕</th>
                                </tr>
                              </thead>
                              <tbody>
                                {users.length === 0 ? (
                                  <tr>
                                    <td
                                      colSpan="5"
                                      style={{
                                        textAlign: "center",
                                        padding: "32px 14px",
                                        color: "var(--clp-text-muted, #94a3b8)",
                                        fontSize: "12.5px",
                                      }}
                                    >
                                      No users added yet. Click &ldquo;Add User&rdquo; below to assign team members.
                                    </td>
                                  </tr>
                                ) : (
                                  users.map((u, idx) => (
                                    <tr key={u.id}>
                                      <td
                                        style={{
                                          textAlign: "center",
                                          color: "var(--clp-text-muted, #94a3b8)",
                                          fontWeight: 600,
                                        }}
                                      >
                                        {idx + 1}
                                      </td>
                                      <td>
                                        <SearchableSelect
                                          value={u.user}
                                          options={usersList.map(usr => ({
                                            value: usr.email || usr.username || String(usr.id),
                                            label: usr.email ? `${usr.first_name || usr.full_name || ''} (${usr.email})`.trim() : (usr.username || String(usr.id))
                                          }))}
                                          placeholder="Select user..."
                                          onChange={(val) => {
                                            handleUserChange(u.id, "user", val);
                                            const matched = usersList.find(usr => (usr.email || usr.username || String(usr.id)) === val);
                                            if (matched) {
                                              const fullName = matched.full_name || [matched.first_name, matched.last_name].filter(Boolean).join(" ") || matched.username || "";
                                              if (fullName) handleUserChange(u.id, "fullName", fullName);
                                            }
                                          }}
                                          onCreateNew={() => navigate("/users/new", { state: { returnUrl: location.pathname } })}
                                          createNewText="+ Create a new User"
                                        />
                                      </td>
                                      <td>
                                        <input
                                          type="text"
                                          className="prj-users-table-input"
                                          placeholder="User full name..."
                                          value={u.fullName}
                                          onChange={(e) =>
                                            handleUserChange(u.id, "fullName", e.target.value)
                                          }
                                        />
                                      </td>
                                      <td style={{ textAlign: "center" }}>
                                        <div style={{ display: "inline-flex", justifyContent: "center" }}>
                                          <ToggleSwitch
                                            id={`prj-user-attach-${u.id}`}
                                            checked={u.viewAttachments}
                                            onChange={(e) =>
                                              handleUserChange(
                                                u.id,
                                                "viewAttachments",
                                                e.target.checked
                                              )
                                            }
                                          />
                                        </div>
                                      </td>
                                      <td style={{ textAlign: "center" }}>
                                        <button
                                          type="button"
                                          className="prj-row-action-btn"
                                          onClick={() => handleRemoveUserRow(u.id)}
                                          title="Remove User"
                                        >
                                          <Trash2 size={13} />
                                        </button>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>

                          <button
                            type="button"
                            className="clp-add-row-btn"
                            onClick={handleAddUserRow}
                          >
                            <Plus size={13} strokeWidth={2.5} style={{ marginRight: "6px" }} />
                            Add User
                          </button>

                          {/* Custom Fields in users section */}
                          {projectCustom?.getCustomFieldsForSection?.('users')?.length > 0 && (
                            <div className="clp-grid-2" style={{ marginTop: '16px' }}>
                              {projectCustom.getCustomFieldsForSection('users').map(cf => (
                                <div key={cf.fieldname} className="clp-form-group">
                                  <DynamicCustomField
                                    field={cf}
                                    value={formData.custom_fields?.[cf.fieldname]}
                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                    disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                    labelClassName="clp-label"
                                    inputClassName="clp-input"
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── SECTION 04: NOTES & DOCUMENTATION ── */}
                  {projectCustom?.isSectionVisible('notes', true) && (
                    <div className="clp-section-card" data-section="notes">
                      <div
                        className="clp-section-header"
                        onClick={() => toggleSection("notes")}
                        style={{ cursor: "pointer", userSelect: "none" }}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">04</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{projectCustom?.getSectionLabel('notes', 'Notes')}</h3>
                            <p className="clp-section-desc">
                              Formatted project notes, guidelines, and reference specifications
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="clp-section-collapse-btn"
                          aria-label="Toggle Notes Section"
                        >
                          {sections.notes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>

                      {sections.notes && (
                        <div className="clp-section-body">
                          {!projectCustom?.isFieldHidden('notes') && (
                            <div className="prj-editor-wrap">
                              <div className="prj-toolbar">
                                <button
                                  type="button"
                                  className="prj-tool-btn"
                                  onClick={() => execCommand("bold")}
                                  title="Bold"
                                >
                                  <Bold size={13} strokeWidth={2.5} />
                                </button>
                                <button
                                  type="button"
                                  className="prj-tool-btn"
                                  onClick={() => execCommand("italic")}
                                  title="Italic"
                                >
                                  <Italic size={13} strokeWidth={2.5} />
                                </button>
                                <button
                                  type="button"
                                  className="prj-tool-btn"
                                  onClick={() => execCommand("underline")}
                                  title="Underline"
                                >
                                  <Underline size={13} strokeWidth={2.5} />
                                </button>
                                <button
                                  type="button"
                                  className="prj-tool-btn"
                                  onClick={() => execCommand("strikeThrough")}
                                  title="Strikethrough"
                                >
                                  <Strikethrough size={13} strokeWidth={2.5} />
                                </button>
                                <span
                                  style={{
                                    width: "1px",
                                    height: "16px",
                                    background: "var(--clp-border, #CBD5E1)",
                                    margin: "0 4px",
                                  }}
                                />
                                <button
                                  type="button"
                                  className="prj-tool-btn"
                                  onClick={() => execCommand("insertUnorderedList")}
                                  title="Bullet List"
                                >
                                  <List size={13} strokeWidth={2.5} />
                                </button>
                                <button
                                  type="button"
                                  className="prj-tool-btn"
                                  onClick={() => execCommand("insertOrderedList")}
                                  title="Numbered List"
                                >
                                  <ListOrdered size={13} strokeWidth={2.5} />
                                </button>
                              </div>
                              <div
                                className="prj-editor-content"
                                contentEditable
                                ref={editorRef}
                                onInput={(e) => setNotesContent(e.currentTarget.innerHTML)}
                                placeholder="Add rich project notes, milestones, or instructions..."
                              />
                            </div>
                          )}

                          {/* Custom Fields in notes section */}
                          {projectCustom?.getCustomFieldsForSection?.('notes')?.map(cf => (
                            <div key={cf.fieldname} className="clp-form-group" style={{ marginTop: '16px' }}>
                              <DynamicCustomField
                                field={cf}
                                value={formData.custom_fields?.[cf.fieldname]}
                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                labelClassName="clp-label"
                                inputClassName="clp-input"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── SECTION 05: COSTING AND BILLING ── */}
                  {projectCustom?.isSectionVisible('costing', true) && (
                    <div className="clp-section-card" data-section="costing">
                      <div
                        className="clp-section-header"
                        onClick={() => toggleSection("costing")}
                        style={{ cursor: "pointer", userSelect: "none" }}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">05</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{projectCustom?.getSectionLabel('costing', 'Costing and Billing')}</h3>
                            <p className="clp-section-desc">
                              Budget estimates, default accounting cost center, and parent company
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="clp-section-collapse-btn"
                          aria-label="Toggle Costing Section"
                        >
                          {sections.costing ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>

                      {sections.costing && (
                        <div className="clp-section-body">
                          <div className="clp-grid-2">
                            {/* Estimated Cost */}
                            {!projectCustom?.isFieldHidden('estimated_cost') && (
                              <div className="clp-form-group">
                                <label className="clp-label">
                                  {projectCustom?.getFieldLabel('estimated_cost', 'Estimated Cost')}
                                  {projectCustom?.isFieldRequired('estimated_cost', false) && <span className="clp-required-star"> *</span>}
                                </label>
                                <input
                                  type="number"
                                  className="clp-input"
                                  name="estimatedCost"
                                  placeholder="0.00"
                                  step="0.01"
                                  min="0"
                                  style={{ textAlign: "right" }}
                                  value={formData.estimatedCost}
                                  onChange={handleChange}
                                  onBlur={(e) => {
                                    const v = parseFloat(e.target.value);
                                    setFormData(prev => ({ ...prev, estimatedCost: isNaN(v) ? "0.00" : v.toFixed(2) }));
                                  }}
                                  disabled={projectCustom?.isFieldReadOnly?.('estimated_cost')}
                                />
                              </div>
                            )}

                            {/* Default Cost Center */}
                            {!projectCustom?.isFieldHidden('default_cost_center') && (
                              <div className="clp-form-group">
                                <label className="clp-label">
                                  {projectCustom?.getFieldLabel('default_cost_center', 'Default Cost Center')}
                                  {projectCustom?.isFieldRequired('default_cost_center', false) && <span className="clp-required-star"> *</span>}
                                </label>
                                <SearchableSelect
                                  value={formData.defaultCostCenter}
                                  onChange={(val) => setFormData(prev => ({ ...prev, defaultCostCenter: val }))}
                                  options={costCenters.map(cc => ({ value: cc.cost_center_name || cc.name || cc.id, label: cc.cost_center_name || cc.name || cc.id }))}
                                  placeholder="Select Cost Center..."
                                  isReadOnly={projectCustom?.isFieldReadOnly?.('default_cost_center')}
                                  onCreateNew={() => {
                                    try { sessionStorage.setItem("projectFormDraft", JSON.stringify(formData)); } catch (e) { }
                                    navigate("/cost-centers/new", { state: { returnUrl: location.pathname } });
                                  }}
                                  createNewText="+ Create a new Cost Center"
                                />
                              </div>
                            )}

                            {/* Company */}
                            {!projectCustom?.isFieldHidden('company') && (
                              <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                <label className="clp-label">
                                  {projectCustom?.getFieldLabel('company', 'Company')}
                                  {projectCustom?.isFieldRequired('company', true) && <span className="clp-required-star"> *</span>}
                                </label>
                                <SearchableSelect
                                  value={formData.company}
                                  onChange={(val) => setFormData({ ...formData, company: val })}
                                  options={companies.map(c => ({ value: c.company_name || c.name || c.id, label: c.company_name || c.name || c.id }))}
                                  placeholder="Select Company"
                                  disabled={projectCustom?.isFieldReadOnly?.('company')}
                                />
                              </div>
                            )}

                            {/* Custom Fields in costing section */}
                            {projectCustom?.getCustomFieldsForSection?.('costing')?.map(cf => (
                              <div key={cf.fieldname} className="clp-form-group">
                                <DynamicCustomField
                                  field={cf}
                                  value={formData.custom_fields?.[cf.fieldname]}
                                  onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                  disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                  labelClassName="clp-label"
                                  inputClassName="clp-input"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── SECTION 06: MONITOR PROGRESS ── */}
                  {projectCustom?.isSectionVisible('monitor', true) && (
                    <div className="clp-section-card" data-section="monitor">
                      <div
                        className="clp-section-header"
                        onClick={() => toggleSection("monitor")}
                        style={{ cursor: "pointer", userSelect: "none" }}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">06</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{projectCustom?.getSectionLabel('monitor', 'Monitor Progress')}</h3>
                            <p className="clp-section-desc">
                              Automated progress tracking and periodic team check-in reminders
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="clp-section-collapse-btn"
                          aria-label="Toggle Monitor Progress Section"
                        >
                          {sections.monitor ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>

                      {sections.monitor && (
                        <div className="clp-section-body">
                          {/* Checkbox Trigger */}
                          {!projectCustom?.isFieldHidden('collect_progress') && (
                            <div className="clp-form-group" style={{ marginBottom: formData.collectProgress ? "16px" : "0" }}>
                              <ToggleSwitch
                                id="prj-create-collect-progress"
                                name="collectProgress"
                                checked={formData.collectProgress}
                                onChange={handleChange}
                                disabled={projectCustom?.isFieldReadOnly?.('collect_progress')}
                                label={projectCustom?.getFieldLabel('collect_progress', 'Collect Progress')}
                              />
                              <span
                                style={{
                                  fontSize: "11px",
                                  color: "var(--clp-text-muted, #94A3B8)",
                                  marginTop: "3px",
                                  display: "block",
                                }}
                              >
                                Periodically ping users for project updates and milestones
                              </span>
                            </div>
                          )}

                          {/* Conditional Fields shown when Collect Progress is checked */}
                          {formData.collectProgress && (
                            <div className="clp-grid-2" style={{ borderTop: "1px dashed var(--clp-border-subtle, #E2E8F0)", paddingTop: "16px" }}>
                              {/* Holiday List */}
                              {!projectCustom?.isFieldHidden('holiday_list') && (
                                <div className="clp-form-group">
                                  <label className="clp-label">
                                    {projectCustom?.getFieldLabel('holiday_list', 'Holiday List')}
                                    {projectCustom?.isFieldRequired('holiday_list', false) && <span className="clp-required-star"> *</span>}
                                  </label>
                                  <input
                                    type="text"
                                    className="clp-input"
                                    name="holidayList"
                                    placeholder="Optional holiday calendar reference..."
                                    value={formData.holidayList}
                                    onChange={handleChange}
                                    disabled={projectCustom?.isFieldReadOnly?.('holiday_list')}
                                  />
                                </div>
                              )}

                              {/* Frequency To Collect Progress */}
                              {!projectCustom?.isFieldHidden('frequency_to_collect_progress') && (
                                <div className="clp-form-group">
                                  <label className="clp-label">
                                    {projectCustom?.getFieldLabel('frequency_to_collect_progress', 'Frequency To Collect Progress')}
                                    {projectCustom?.isFieldRequired('frequency_to_collect_progress', false) && <span className="clp-required-star"> *</span>}
                                  </label>
                                  <select
                                    className="clp-select"
                                    name="frequencyToCollectProgress"
                                    value={formData.frequencyToCollectProgress}
                                    onChange={handleChange}
                                    disabled={projectCustom?.isFieldReadOnly?.('frequency_to_collect_progress')}
                                  >
                                    <option value="Hourly">Hourly</option>
                                    <option value="Daily">Daily</option>
                                    <option value="Weekly">Weekly</option>
                                  </select>
                                </div>
                              )}

                              {/* From Time */}
                              {!projectCustom?.isFieldHidden('from_time') && (
                                <div className="clp-form-group">
                                  <label className="clp-label">
                                    {projectCustom?.getFieldLabel('from_time', 'From Time')}
                                    {projectCustom?.isFieldRequired('from_time', false) && <span className="clp-required-star"> *</span>}
                                  </label>
                                  <input
                                    type="time"
                                    className="clp-input"
                                    name="fromTime"
                                    value={formData.fromTime}
                                    onChange={handleChange}
                                    disabled={projectCustom?.isFieldReadOnly?.('from_time')}
                                  />
                                </div>
                              )}

                              {/* To Time */}
                              {!projectCustom?.isFieldHidden('to_time') && (
                                <div className="clp-form-group">
                                  <label className="clp-label">
                                    {projectCustom?.getFieldLabel('to_time', 'To Time')}
                                    {projectCustom?.isFieldRequired('to_time', false) && <span className="clp-required-star"> *</span>}
                                  </label>
                                  <input
                                    type="time"
                                    className="clp-input"
                                    name="toTime"
                                    value={formData.toTime}
                                    onChange={handleChange}
                                    disabled={projectCustom?.isFieldReadOnly?.('to_time')}
                                  />
                                </div>
                              )}

                              {/* Subject */}
                              {!projectCustom?.isFieldHidden('subject') && (
                                <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                  <label className="clp-label">
                                    {projectCustom?.getFieldLabel('subject', 'Subject')}
                                    {(formData.collectProgress || projectCustom?.isFieldRequired('subject', false)) && <span className="clp-required-star"> *</span>}
                                  </label>
                                  <input
                                    type="text"
                                    className="clp-input"
                                    name="subject"
                                    placeholder="Status collection email/notification subject..."
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required={formData.collectProgress}
                                    disabled={projectCustom?.isFieldReadOnly?.('subject')}
                                  />
                                </div>
                              )}

                              {/* Message */}
                              {!projectCustom?.isFieldHidden('message') && (
                                <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                  <label className="clp-label">
                                    {projectCustom?.getFieldLabel('message', 'Message')}
                                    {(formData.collectProgress || projectCustom?.isFieldRequired('message', false)) && <span className="clp-required-star"> *</span>}
                                  </label>
                                  <textarea
                                    className="clp-textarea"
                                    name="message"
                                    placeholder="Message sent to users to request their status on the project..."
                                    rows="3"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required={formData.collectProgress}
                                    disabled={projectCustom?.isFieldReadOnly?.('message')}
                                  />
                                  <span
                                    style={{
                                      fontSize: "11px",
                                      color: "var(--clp-text-muted, #94A3B8)",
                                      marginTop: "3px",
                                      display: "block",
                                    }}
                                  >
                                    Message will be sent to the assigned users to collect their status on the Project
                                  </span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Custom Fields in monitor section */}
                          {projectCustom?.getCustomFieldsForSection?.('monitor')?.map(cf => (
                            <div key={cf.fieldname} className="clp-form-group" style={{ marginTop: '16px' }}>
                              <DynamicCustomField
                                field={cf}
                                value={formData.custom_fields?.[cf.fieldname]}
                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                disabled={projectCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                labelClassName="clp-label"
                                inputClassName="clp-input"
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
          </div>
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

export default CreateProject;