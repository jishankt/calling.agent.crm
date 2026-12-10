import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { CheckCircle2, MoreVertical, RotateCcw, Save, Settings, Trash2, XCircle } from "lucide-react";
import ActivityLog from "../common/ActivityLog";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import SearchableSelect from "../common/SearchableSelect";
import RecordSidebar from "../common/RecordSidebar";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const css = `
  .pt-shell {
    height: 100%;
    min-height: 0;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    display: flex;
    flex-direction: column;
    font-family: var(--clp-font-family);
    overflow: hidden;
    --lp-bg-card: var(--clp-card-bg);
    --lp-bg-subtle: var(--clp-card-subtle);
    --lp-border: var(--clp-border);
    --lp-border-subtle: var(--clp-border-subtle);
    --lp-text-primary: var(--clp-text-primary);
    --lp-text-secondary: var(--clp-text-secondary);
    --lp-text-muted: var(--clp-text-muted);
    --lp-primary: var(--clp-primary);
    --lp-primary-soft: var(--clp-primary-tint);
  }

  /* Sticky Top Header matching Journal / Lead clp-header */
  .pt-topbar {
    height: 48px;
    min-height: 48px;
    padding: 0 24px;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-header-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 20;
    gap: 12px;
  }
  .pt-topbar-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .pt-topbar-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: linear-gradient(135deg, var(--clp-primary) 0%, var(--clp-primary-hover) 100%);
    box-shadow: 0 2px 6px var(--clp-primary-glow);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #ffffff;
  }
  .pt-topbar-title {
    font-family: 'Sora', var(--clp-font-family);
    font-size: 15px;
    font-weight: 700;
    color: var(--clp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .pt-topbar-sub {
    font-family: var(--clp-font-family);
    font-size: 12px;
    color: var(--clp-text-muted);
    font-weight: 500;
    margin-left: 6px;
  }
  .pt-topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .pt-shell .clp-save-btn-compact .button-inner {
    height: 32px !important;
    padding: 0 13px !important;
  }
  .pt-shell .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
  }

  /* Red Cancel Button matching Journal Entry & Lead Detail */
  .pt-shell .clp-btn-action {
    height: 32px;
    padding: 0 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    transition: all 0.18s ease;
    text-decoration: none;
    user-select: none;
    font-family: var(--clp-font-family);
  }
  .pt-shell .clp-btn-action:hover:not(:disabled) {
    transform: translateY(-1px);
  }
  .pt-shell .clp-btn-action:active:not(:disabled) {
    transform: translateY(0);
  }
  .pt-shell .clp-btn-cancel {
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #b91c1c;
    box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
  }
  .pt-shell .clp-btn-cancel:hover:not(:disabled) {
    background: #b91c1c;
    color: #ffffff;
    border-color: #991b1b;
    box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
  }
  [data-theme="dark"] .pt-shell .clp-btn-cancel,
  html[data-theme="dark"] .pt-shell .clp-btn-cancel {
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #ef4444;
  }
  [data-theme="dark"] .pt-shell .clp-btn-cancel:hover:not(:disabled),
  html[data-theme="dark"] .pt-shell .clp-btn-cancel:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
  }

  .pt-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .pt-status-badge.edit {
    background: #fef3c7;
    color: #b45309;
    border: 1px solid #fde68a;
  }
  [data-theme="dark"] .pt-status-badge.edit,
  html[data-theme="dark"] .pt-status-badge.edit {
    background: rgba(245, 158, 11, 0.14);
    color: #fbbf24;
    border-color: rgba(245, 158, 11, 0.32);
  }

  .pt-btn-edit {
    height: 32px;
    padding: 0 14px;
    border-radius: 7px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    font-family: var(--clp-font-family);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: none;
    background: #f59e0b;
    color: #ffffff;
    transition: all 0.15s ease;
  }
  .pt-btn-edit:hover { background: #d97706; }

  .pt-body {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }

  /* Right Sidebar importing shared RecordSidebar with clp-theme tokens */
  .pt-sidebar {
    width: 280px;
    flex-shrink: 0;
    background: var(--clp-card-bg);
    border-left: 1px solid var(--clp-border);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    padding-bottom: 24px;
  }
  .pt-sidebar::-webkit-scrollbar { width: 4px; }
  .pt-sidebar::-webkit-scrollbar-thumb { background: var(--clp-border); border-radius: 4px; }
  .pt-avatar-block {
    padding: 24px 20px 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .pt-avatar {
    width: 72px;
    height: 72px;
    border-radius: 14px;
    background: var(--clp-primary-tint);
    border: 1px solid var(--clp-primary-tint-hover);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Sora', var(--clp-font-family);
    font-size: 20px;
    font-weight: 700;
    color: var(--clp-primary);
    letter-spacing: 0.5px;
    flex-shrink: 0;
  }
  .pt-avatar-name {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    text-align: center;
    word-break: break-word;
  }
  .pt-nav { padding: 14px 10px 0; }
  .pt-nav-link {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 9px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: var(--clp-text-secondary);
    cursor: pointer;
    transition: all 0.15s;
    border: none;
    background: transparent;
    width: 100%;
    text-align: left;
    position: relative;
  }
  .pt-nav-link:hover {
    background: var(--clp-card-subtle);
    color: var(--clp-text-primary);
  }
  .pt-nav-link.active {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
    font-weight: 600;
  }
  .pt-nav-link.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    bottom: 6px;
    width: 3px;
    background: var(--clp-primary);
    border-radius: 0 3px 3px 0;
  }
  .pt-nav-link-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    flex-shrink: 0;
    opacity: 0.5;
  }
  .pt-nav-link.active .pt-nav-link-dot { opacity: 1; }
  .pt-meta-divider {
    height: 1px;
    background: var(--clp-border-subtle);
    margin: 14px 16px 4px;
  }
  .pt-record-sidebar-wrap {
    padding: 0 16px;
  }
  .pt-shell .record-sidebar-tag-input:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 2px var(--clp-primary-tint);
  }

  /* Main Area */
  .pt-main {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 32px;
    background: var(--clp-bg);
    min-width: 0;
  }
  .pt-main::-webkit-scrollbar { width: 6px; }
  .pt-main::-webkit-scrollbar-thumb { background: var(--clp-border); border-radius: 10px; }

  .pt-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    padding: 18px 20px;
    box-shadow: var(--clp-card-shadow);
    margin-bottom: 16px;
  }
  .pt-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .pt-card-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }
  .pt-card-meta-right {
    margin-left: auto;
    font-size: 11.5px;
    color: var(--clp-text-muted);
    font-weight: 500;
  }

  .pt-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px 18px;
  }
  .pt-fg {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .pt-shell .clp-input {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
    border: 1px solid var(--clp-input-border) !important;
    background: var(--clp-input-bg) !important;
    color: var(--clp-text-primary) !important;
  }
  .pt-shell .clp-input:hover:not(:disabled) { border-color: var(--clp-input-hover) !important; }
  .pt-shell .clp-input:focus {
    border-color: var(--clp-primary) !important;
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
  }
  .pt-shell .clp-input:disabled {
    background: var(--clp-card-subtle) !important;
    color: var(--clp-text-secondary) !important;
    opacity: 0.78;
    cursor: not-allowed;
  }
  .pt-shell .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }

  .pt-table-wrap {
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    overflow: visible;
    background: var(--clp-card-bg);
  }
  .pt-table {
    min-width: 440px;
    width: 100%;
    border-collapse: collapse;
  }
  .pt-table th {
    background: var(--clp-card-subtle);
    padding: 10px 12px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
    text-align: left;
  }
  .pt-table td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
  }
  .pt-table tbody tr:last-child td { border-bottom: none; }

  .pt-shell .pt-ti {
    height: 34px !important;
    font-size: 12.5px !important;
    padding: 0 10px !important;
  }

  .pt-table-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
    flex-wrap: wrap;
    gap: 10px;
  }
  .pt-del-btn {
    cursor: pointer;
    color: var(--clp-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
    background: transparent;
    border: none;
    padding: 5px;
    border-radius: 6px;
  }
  .pt-del-btn:hover:not(:disabled) {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
  }
  .pt-del-btn:disabled { opacity: 0.35; cursor: not-allowed; }

  /* ActivityLog Theme Compatibility & Right Sidebar Placement */
  .pt-activity-wrap {
    padding: 14px 16px 0;
  }
  .pt-activity-wrap > div {
    margin-top: 0 !important;
    padding: 14px !important;
    background: var(--clp-card-bg) !important;
    border-color: var(--clp-border) !important;
    color: var(--clp-text-primary) !important;
    box-shadow: var(--clp-card-shadow);
  }
  .pt-activity-wrap > div > div:nth-child(2) > div {
    border-left-color: var(--clp-primary-tint-hover) !important;
    word-break: break-word;
  }
  .pt-activity-wrap > div > div:nth-child(2) > div > div:first-child {
    flex-wrap: wrap;
    row-gap: 2px;
  }
  [data-theme="dark"] .pt-activity-wrap span,
  html[data-theme="dark"] .pt-activity-wrap span {
    color: var(--clp-text-primary) !important;
  }
  [data-theme="dark"] .pt-activity-wrap > div > div:nth-child(2) > div > div:last-child,
  html[data-theme="dark"] .pt-activity-wrap > div > div:nth-child(2) > div > div:last-child {
    color: var(--clp-text-secondary) !important;
  }
  [data-theme="dark"] .pt-activity-wrap > div > div:first-child span:last-child,
  html[data-theme="dark"] .pt-activity-wrap > div > div:first-child span:last-child {
    background: var(--clp-card-subtle) !important;
    color: var(--clp-text-secondary) !important;
  }

  .pt-footer {
    height: 52px;
    padding: 0 24px;
    border-top: 1px solid var(--clp-border);
    background: var(--clp-header-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .pt-footer-hint {
    font-size: 12px;
    color: var(--clp-text-muted);
    font-weight: 500;
  }

  @media (max-width: 1023px) {
    .pt-topbar { padding: 0 16px; }
    .pt-main { padding: 14px 16px 24px; }
    .pt-body { flex-direction: column; overflow-y: auto; }
    .pt-main { overflow-y: visible; }
    .pt-sidebar {
      width: 100%;
      padding: 14px 16px 20px;
      border-left: none;
      border-top: 1px solid var(--clp-border);
      overflow-y: visible;
      flex-shrink: 0;
    }
    .pt-avatar-block {
      flex-direction: row;
      padding: 0 0 12px;
      gap: 10px;
    }
    .pt-avatar { width: 36px; height: 36px; border-radius: 9px; font-size: 12px; }
    .pt-nav { padding: 10px 0 0; }
    .pt-nav-link { width: auto; padding: 6px 10px; }
    .pt-nav-link.active::before { display: none; }
    .pt-meta-divider { margin: 12px 0 4px; }
    .pt-record-sidebar-wrap { padding: 0; }
    .pt-activity-wrap { padding: 14px 0 0; }
  }

  @media (max-width: 767px) {
    .pt-main { padding: 12px; }
    .pt-card { padding: 14px; }
    .pt-two-col { grid-template-columns: 1fr; }
    .pt-topbar-title { font-size: 13.5px; }
    .pt-topbar-sub { display: none; }
    .pt-footer { padding: 0 14px; }
  }
`;

const DetailProjectTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [taskOptions, setTaskOptions] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${API_BASE_URL}/tasks/`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setTaskOptions(Array.isArray(d) ? d : d?.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (location.state?.newTask) {
      const nt = location.state.newTask;
      const idx = location.state.taskRowIndex ?? 0;
      setTaskOptions((prev) => (prev.some((t) => t.id === nt.id) ? prev : [nt, ...prev]));
      setTasks((prev) =>
        prev.map((row, i) =>
          i === idx ? { ...row, task: nt.subject, subject: row.subject || nt.subject } : row
        )
      );
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state]);
  const moreMenuRef = useRef(null);

  const [template, setTemplate] = useState(null);
  const [workflowStage, setWorkflowStage] = useState(() => {
    const saved = sessionStorage.getItem(`pt_workflow_stage_${id}`);
    return saved === "save" || saved === "cancel" ? saved : "amend";
  });
  const [isEditing, setIsEditing] = useState(() => {
    const saved = sessionStorage.getItem(`pt_workflow_stage_${id}`);
    return saved === "save";
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    project_type: "",
    custom_fields: {},
  });
  const [tasks, setTasks] = useState([]);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  const [activeSection, setActiveSection] = useState("details");
  const [assignedTo, setAssignedTo] = useState("");
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [tags, setTags] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/users`, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => {
        const rawUsers = data.users || data.data || (Array.isArray(data) ? data : []);
        const usersList = rawUsers.map((user) => ({
          email: user.email || user.name || user.id || "No Email",
          name:
            user.full_name ||
            [user.first_name, user.last_name].filter(Boolean).join(" ") ||
            user.first_name ||
            user.username ||
            "",
        }));
        setOwnerOptions(usersList);
      })
      .catch(() => { });
  }, []);

  const authHeaders = () => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const templateCustom = useDocTypeCustomization("Project Template", {
    entityType: "Project Template",
    entityId: id,
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setFormData((prev) => ({
        ...prev,
        custom_fields:
          typeof nextCustom === "function" ? nextCustom(prev.custom_fields || {}) : nextCustom,
      }));
    },
  });

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/project-templates/${id}`, {
          headers: authHeaders(),
        });
        if (response.ok) {
          const data = await response.json();
          setTemplate(data);
          setFormData({
            name: data.name || "",
            project_type: data.project_type || "",
            custom_fields: data.custom_fields || {},
          });
          setTasks(data.tasks || []);
        } else {
          setError("Template not found");
          setTimeout(() => navigate("/project-templates"), 1000);
        }
      } catch (err) {
        console.error("Failed to fetch template details", err);
        setError("Failed to fetch template details.");
      }
    };
    fetchTemplate();
  }, [id, navigate]);

  const handleOpenCustomize = () => {
    try {
      const formEl =
        document.getElementById("details-pt-form") ||
        document.querySelector(".pt-main") ||
        document.querySelector("main");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Project Template");
        if (layout?.sections?.length) setDiscoveredSections(layout.sections);
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
    setShowMoreMenu(false);
  };

  const handleFormChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCustomFieldChange = (fieldname, val) => {
    setFormData((prev) => ({
      ...prev,
      custom_fields: { ...(prev.custom_fields || {}), [fieldname]: val },
    }));
  };

  const handleTaskChange = (index, field, value) => {
    setTasks((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const addTaskRow = () => {
    setTasks([...tasks, { task: "", subject: "" }]);
  };

  const removeTaskRow = (index) => {
    if (tasks.length > 1) {
      setTasks(tasks.filter((_, i) => i !== index));
    }
  };

  const handleWorkflowUpdate = async (targetStage) => {
    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }

    setIsLoading(true);
    const payload = {
      name: formData.name.trim(),
      project_type: formData.project_type ? formData.project_type.trim() : "",
      tasks: tasks
        .filter((t) => (t.task || "").trim() !== "")
        .map((t) => ({ task: t.task.trim(), subject: (t.subject || "").trim() })),
    };

    try {
      const response = await fetch(`${API_BASE_URL}/project-templates/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const updatedData = await response.json();
        setTemplate(updatedData);
        setTasks(updatedData.tasks || []);

        const actionLabel = targetStage === "submit" ? "Submitted" : "Saved";
        try {
          await fetch(`${API_BASE_URL}/activity-logs`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...authHeaders(),
            },
            body: JSON.stringify({
              doctype: "Project Template",
              doc_id: String(id),
              action: actionLabel,
              details: `${actionLabel} template "${payload.name}" (${payload.tasks.length} tasks)`,
            }),
          });
          setActivityRefreshKey((k) => k + 1);
        } catch {
          // Non-blocking activity log write
        }

        if (targetStage === "submit") {
          sessionStorage.setItem(`pt_workflow_stage_${id}`, "save");
          setWorkflowStage("save");
          setIsEditing(true);
          setSuccess("Submitted! Click Save to finalize.");
        } else {
          sessionStorage.setItem(`pt_workflow_stage_${id}`, "cancel");
          setWorkflowStage("cancel");
          setIsEditing(false);
          setSuccess("Project Template saved successfully!");
        }
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.detail || `Update Error: ${JSON.stringify(errorData)}`);
      }
    } catch (err) {
      console.error("Network error:", err);
      setError("Failed to connect to the server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    if (e) e.preventDefault();
    if (workflowStage === "submit") {
      await handleWorkflowUpdate("submit");
    } else if (workflowStage === "save") {
      await handleWorkflowUpdate("save");
    }
  };

  const handleCancelStage = async () => {
    setError("");
    setSuccess("");
    setIsLoading(true);
    try {
      await fetch(`${API_BASE_URL}/activity-logs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({
          doctype: "Project Template",
          doc_id: String(id),
          action: "Cancelled",
          details: `Cancelled template "${formData.name || template?.name || id}"`,
        }),
      });
      setActivityRefreshKey((k) => k + 1);
    } catch {
      // Non-blocking activity log write
    } finally {
      setIsLoading(false);
    }
    sessionStorage.removeItem(`pt_workflow_stage_${id}`);
    setIsEditing(false);
    setWorkflowStage("amend");
    setSuccess("Cancelled. Click Amend to edit again.");
    setTimeout(() => setSuccess(""), 3000);
  };

  const handleDelete = async () => {
    setShowMoreMenu(false);
    if (!window.confirm("Are you sure you want to delete this Project Template?")) return;
    try {
      const response = await fetch(`${API_BASE_URL}/project-templates/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (response.ok) {
        navigate("/project-templates");
      } else {
        const errData = await response.json().catch(() => ({}));
        setError(errData.detail || "Failed to delete template.");
      }
    } catch (err) {
      console.error("Delete failed:", err);
      setError("Failed to delete template.");
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "e" && workflowStage === "amend") {
      e.preventDefault();
      sessionStorage.removeItem(`pt_workflow_stage_${id}`);
      setWorkflowStage("submit");
      setIsEditing(true);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && isEditing) {
      e.preventDefault();
      handleUpdate();
    }
  };

  const getInitials = (name) => {
    if (!name) return "PT";
    return name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const customSections = useMemo(() => {
    const raw = templateCustom?.getCustomSections?.() || [];
    return raw.filter((sec) => {
      if (!sec || sec.hidden || sec.is_visible === false) return false;
      const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
      return customFields.length > 0;
    });
  }, [templateCustom]);

  const navLinks = [{ key: "details", label: "Details" }];

  if (!template) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page pt-shell">
          <div
            className="pt-main"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}
          >
            <div style={{ textAlign: "center", color: "var(--clp-text-muted)" }}>
              <div style={{ fontSize: 42, marginBottom: 12 }}>📦</div>
              <div style={{ fontSize: 15, fontWeight: 500 }}>
                {error || "Loading template details..."}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div
        className="clp-page pt-shell"
        data-native-customize-form="true"
        onKeyDown={handleKeyDown}
      >
        {/* TOP BAR */}
        <div className="pt-topbar">
          <div className="pt-topbar-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/project-templates")}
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
            <div className="pt-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="pt-topbar-title">
              {`${getDoctypeAlias("Project Template")} Details`}
              <span className="pt-topbar-sub">— #{template.id}</span>
            </span>
          </div>

          <div className="pt-topbar-right">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                aria-label="More options"
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>

              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={handleOpenCustomize}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    style={{ color: "#ef4444" }}
                    onClick={handleDelete}
                  >
                    <Trash2 size={14} />
                    <span>Delete Template</span>
                  </div>
                </div>
              )}
            </div>

            {workflowStage === "amend" && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => {
                  sessionStorage.removeItem(`pt_workflow_stage_${id}`);
                  setWorkflowStage("submit");
                  setIsEditing(true);
                }}
                disabled={isLoading}
                title="Amend Project Template"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <RotateCcw size={13} strokeWidth={2.5} />
                      Amend
                    </span>
                  </div>
                </div>
              </button>
            )}

            {workflowStage === "submit" && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => handleWorkflowUpdate("submit")}
                disabled={isLoading}
                title="Submit Changes"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <CheckCircle2 size={13} strokeWidth={2.5} />
                      {isLoading ? "Submitting..." : "Submit"}
                    </span>
                  </div>
                </div>
              </button>
            )}

            {workflowStage === "save" && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => handleWorkflowUpdate("save")}
                disabled={isLoading}
                title="Save Project Template"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Save size={13} strokeWidth={2.5} />
                      {isLoading ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            )}

            {workflowStage === "cancel" && (
              <button
                type="button"
                className="clp-btn-action clp-btn-cancel"
                onClick={handleCancelStage}
                disabled={isLoading}
                title="Cancel Project Template"
              >
                <XCircle size={14} />
                <span>{isLoading ? "Cancelling..." : "Cancel"}</span>
              </button>
            )}
          </div>
        </div>

        {/* BODY */}
        <div className="pt-body">
          {/* MAIN */}
          <main className="pt-main">
            {(error || success) && (
              <div
                className={error ? "clp-alert clp-alert-error" : "clp-alert clp-alert-success"}
                style={{ marginBottom: "14px" }}
              >
                {error || success}
              </div>
            )}

            <form id="details-pt-form" onSubmit={handleUpdate}>
              {/* 1. General Details */}
              <div className="pt-card" data-section="project_template_details">
                <div className="pt-card-header">
                  <div className="clp-section-number-badge">01</div>
                  <span className="pt-card-title">
                    [ 01 ]{" "}
                    {templateCustom?.getSectionLabel?.(
                      "project_template_details",
                      `${getDoctypeAlias("General")} Details`
                    )}
                  </span>
                  <span className="pt-card-meta-right">Template #{template.id}</span>
                </div>
                <div className="pt-two-col">
                  {!templateCustom?.isFieldHidden("name") && (
                    <div className="pt-fg" data-fieldname="name">
                      <label className="clp-label">
                        {templateCustom?.getFieldLabel("name", "Name")}{" "}
                        {templateCustom?.isFieldRequired("name", true) && (
                          <span className="clp-required-star">*</span>
                        )}
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleFormChange}
                        disabled={!isEditing || templateCustom?.isFieldReadOnly?.("name")}
                        className="clp-input"
                        placeholder="Enter template name..."
                      />
                    </div>
                  )}

                  {!templateCustom?.isFieldHidden("project_type") && (
                    <div className="pt-fg" data-fieldname="project_type">
                      <label className="clp-label">
                        {templateCustom?.getFieldLabel("project_type", "Project Type")}
                        {templateCustom?.isFieldRequired("project_type", false) && (
                          <span className="clp-required-star"> *</span>
                        )}
                      </label>
                      <input
                        type="text"
                        name="project_type"
                        value={formData.project_type}
                        onChange={handleFormChange}
                        disabled={!isEditing || templateCustom?.isFieldReadOnly?.("project_type")}
                        className="clp-input"
                        placeholder="e.g., Development, Design, Marketing..."
                      />
                    </div>
                  )}

                  {templateCustom?.getCustomFieldsForSection?.("project_template_details")?.map((cf) => (
                    <div key={cf.fieldname} className="pt-fg">
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={
                          !isEditing || templateCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)
                        }
                        labelClassName="clp-label"
                        inputClassName="clp-input"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Template Tasks */}
              <div className="pt-card" data-section="tasks">
                <div className="pt-card-header">
                  <div className="clp-section-number-badge">02</div>
                  <span className="pt-card-title">
                    [ 02 ] {templateCustom?.getSectionLabel?.("tasks", "Template Tasks")}
                  </span>
                  <span className="pt-card-meta-right">
                    {tasks.length} task{tasks.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="pt-table-wrap">
                  <table className="pt-table">
                    <thead>
                      <tr>
                        <th style={{ width: "45%" }}>
                          Task <span className="clp-required-star">*</span>
                        </th>
                        <th style={{ width: "45%" }}>Subject</th>
                        <th style={{ width: "10%", textAlign: "center" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map((row, index) => (
                        <tr key={index}>
                          <td>
                            <SearchableSelect
                              value={row.task || ""}
                              onChange={(val) => {
                                handleTaskChange(index, "task", val);
                                if (!row.subject) handleTaskChange(index, "subject", val);
                              }}
                              options={taskOptions.map((t) => ({ value: t.subject, label: t.subject }))}
                              placeholder="Select Task"
                              isReadOnly={!isEditing}
                              onCreateNew={() => navigate("/tasks/new", { state: { returnTo: `/project-templates/${id}`, taskRowIndex: index } })}
                              createNewText="+ Create a new Task"
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={row.subject || ""}
                              onChange={(e) => handleTaskChange(index, "subject", e.target.value)}
                              disabled={!isEditing}
                              className="clp-input pt-ti"
                              placeholder="Optional Subject"
                            />
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <button
                              type="button"
                              onClick={() => removeTaskRow(index)}
                              disabled={!isEditing || tasks.length <= 1}
                              className="pt-del-btn"
                              title="Remove Row"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="pt-table-actions">
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    onClick={addTaskRow}
                    disabled={!isEditing}
                  >
                    + Add Task Row
                  </button>
                  <span className="pt-footer-hint">
                    {isEditing ? "Add or remove tasks as needed" : 'Click "Amend" to modify tasks'}
                  </span>
                </div>
              </div>

              {/* Custom Sections (if configured via Customize Form) */}
              {customSections.map((sec, idx) => {
                const secId = sec.key || sec._uid || sec.name || `custom_${idx}`;
                const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
                const secNum = String(idx + 3).padStart(2, "0");
                return (
                  <div key={secId} className="pt-card" data-section={sec.name || sec.key}>
                    <div className="pt-card-header">
                      <div className="clp-section-number-badge">{secNum}</div>
                      <span className="pt-card-title">
                        [ {secNum} ] {sec.label || "Custom Section"}
                      </span>
                    </div>
                    <div className="pt-two-col">
                      {customFields.map((cf) => (
                        <div key={cf.fieldname} className="pt-fg">
                          <DynamicCustomField
                            field={cf}
                            value={formData.custom_fields?.[cf.fieldname]}
                            onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                            disabled={
                              !isEditing ||
                              templateCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)
                            }
                            labelClassName="clp-label"
                            inputClassName="clp-input"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

            </form>
          </main>

          {/* RIGHT SIDEBAR (Shared Global RecordSidebar) */}
          <aside className="pt-sidebar">
            <div className="pt-avatar-block">
              <div className="pt-avatar">{getInitials(formData.name || template.name)}</div>
              <div className="pt-avatar-name">{formData.name || template.name}</div>
            </div>
            <div className="pt-nav">
              {navLinks.map((link) => (
                <button
                  type="button"
                  key={link.key}
                  className={`pt-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="pt-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="pt-meta-divider" />
            <div className="pt-record-sidebar-wrap">
              <RecordSidebar
                doctype="Project Template"
                docId={id}
                assignedTo={assignedTo}
                onAssignedTo={setAssignedTo}
                ownerOptions={ownerOptions}
                tags={tags}
                onTagsChange={setTags}
              />
            </div>

            {/* Activity Log below RecordSidebar on the right-hand side */}
            <div className="pt-activity-wrap">
              <ActivityLog
                doctype="Project Template"
                docId={String(id)}
                refreshKey={activityRefreshKey}
              />
            </div>
          </aside>
        </div>

        {/* FOOTER */}
        <div className="pt-footer">
          <span className="pt-footer-hint">
            {workflowStage === "amend"
              ? "Click Amend to make changes"
              : workflowStage === "submit"
                ? "Make changes and click Submit"
                : workflowStage === "save"
                  ? "Click Save to finalize changes"
                  : "Saved · Click Cancel if you want to undo or re-amend"}
          </span>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Project Template"
        docType="Project Template"
        discoveredSections={discoveredSections}
        onSave={() => templateCustom?.refresh?.()}
        onSaveCustomization={() => templateCustom?.refresh?.()}
      />
    </>
  );
};

export default DetailProjectTemplate;