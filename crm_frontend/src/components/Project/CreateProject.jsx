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
  ListOrdered
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";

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
  });

  const [sections, setSections] = useState({
    customerDetails: true,
    users: true,
    notes: true,
    costing: true,
    monitor: true,
  });

  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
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
        })
        .catch(console.error);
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
    setUsers(
      users.map((u) => (u.id === id ? { ...u, [field]: value } : u))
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
          if (location.state && location.state.returnTo) {
            navigate(location.state.returnTo, {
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
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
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
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Project Information</h3>
                          <p className="clp-section-desc">
                            Core project identity, scheduling, priority, and completion rules
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {/* Series */}
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Series <span className="clp-required-star">*</span>
                          </label>
                          <select
                            className="clp-select"
                            name="series"
                            value={formData.series}
                            onChange={handleChange}
                          >
                            <option value="PROJ-.####">PROJ-.####</option>
                            <option value="Custom">Custom</option>
                          </select>
                        </div>

                        {/* From Template */}
                        <div className="clp-form-group">
                          <label className="clp-label">From Template</label>
                          <input
                            type="text"
                            className="clp-input"
                            name="fromTemplate"
                            placeholder="Template reference if applicable..."
                            value={formData.fromTemplate}
                            onChange={handleChange}
                          />
                        </div>

                        {/* Project Name */}
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Project Name <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            name="projectName"
                            placeholder="Enter project name..."
                            value={formData.projectName}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        {/* Expected Start Date */}
                        <div className="clp-form-group">
                          <label className="clp-label">Expected Start Date</label>
                          <input
                            type="date"
                            className="clp-input"
                            name="expectedStartDate"
                            value={formData.expectedStartDate}
                            onChange={handleChange}
                            min={new Date().toISOString().split("T")[0]}
                          />
                        </div>

                        {/* Status */}
                        <div className="clp-form-group">
                          <label className="clp-label">Status</label>
                          <select
                            className="clp-select"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                          >
                            <option value="Open">Open</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>

                        {/* Expected End Date */}
                        <div className="clp-form-group">
                          <label className="clp-label">Expected End Date</label>
                          <input
                            type="date"
                            className="clp-input"
                            name="expectedEndDate"
                            value={formData.expectedEndDate}
                            onChange={handleChange}
                            min={new Date().toISOString().split("T")[0]}
                          />
                        </div>

                        {/* Project Type */}
                        <div className="clp-form-group">
                          <label className="clp-label">Project Type</label>
                          <input
                            type="text"
                            className="clp-input"
                            name="projectType"
                            placeholder="Internal, External, etc..."
                            value={formData.projectType}
                            onChange={handleChange}
                          />
                        </div>

                        {/* Priority */}
                        <div className="clp-form-group">
                          <label className="clp-label">Priority</label>
                          <select
                            className="clp-select"
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </div>

                        {/* Is Active */}
                        <div className="clp-form-group">
                          <label className="clp-label">Is Active</label>
                          <select
                            className="clp-select"
                            name="isActive"
                            value={formData.isActive}
                            onChange={handleChange}
                          >
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>

                        {/* Department */}
                        <div className="clp-form-group">
                          <label className="clp-label">Department</label>
                          <input
                            type="text"
                            className="clp-input"
                            name="department"
                            placeholder="Department name..."
                            value={formData.department}
                            onChange={handleChange}
                          />
                        </div>

                        {/* % Complete Method */}
                        <div className="clp-form-group">
                          <label className="clp-label">% Complete Method</label>
                          <select
                            className="clp-select"
                            name="percentCompleteMethod"
                            value={formData.percentCompleteMethod}
                            onChange={handleChange}
                          >
                            <option value="Task Completion">Task Completion</option>
                            <option value="Task Progress">Task Progress</option>
                            <option value="Manual">Manual</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── SECTION 02: CUSTOMER DETAILS ── */}
                  <div className="clp-section-card">
                    <div
                      className="clp-section-header"
                      onClick={() => toggleSection("customerDetails")}
                      style={{ cursor: "pointer", userSelect: "none" }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            {getDoctypeAlias("Customer")} Details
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
                          <div className="clp-form-group">
                            <label className="clp-label">{getDoctypeAlias("Customer")}</label>
                            <input
                              type="text"
                              className="clp-input"
                              name="customer"
                              placeholder={`Enter or search ${getDoctypeAlias("Customer").toLowerCase()}...`}
                              value={formData.customer}
                              onChange={handleChange}
                            />
                          </div>

                          <div className="clp-form-group">
                            <label className="clp-label">Sales Order</label>
                            <input
                              type="text"
                              className="clp-input"
                              name="salesOrder"
                              placeholder="Enter linked Sales Order ID..."
                              value={formData.salesOrder}
                              onChange={handleChange}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ── SECTION 03: USERS & PERMISSIONS ── */}
                  <div className="clp-section-card">
                    <div
                      className="clp-section-header"
                      onClick={() => toggleSection("users")}
                      style={{ cursor: "pointer", userSelect: "none" }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">03</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Users</h3>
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
                        <div className="prj-users-table-wrap">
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
                                      <input
                                        type="text"
                                        className="prj-users-table-input"
                                        placeholder="Select or enter user email/ID..."
                                        value={u.user}
                                        onChange={(e) =>
                                          handleUserChange(u.id, "user", e.target.value)
                                        }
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
                                      <input
                                        type="checkbox"
                                        style={{
                                          width: "15px",
                                          height: "15px",
                                          accentColor: "var(--clp-primary, #00A878)",
                                          cursor: "pointer",
                                        }}
                                        checked={u.viewAttachments}
                                        onChange={(e) =>
                                          handleUserChange(
                                            u.id,
                                            "viewAttachments",
                                            e.target.checked
                                          )
                                        }
                                      />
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
                      </div>
                    )}
                  </div>

                  {/* ── SECTION 04: NOTES & DOCUMENTATION ── */}
                  <div className="clp-section-card">
                    <div
                      className="clp-section-header"
                      onClick={() => toggleSection("notes")}
                      style={{ cursor: "pointer", userSelect: "none" }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">04</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Notes</h3>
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
                      </div>
                    )}
                  </div>

                  {/* ── SECTION 05: COSTING AND BILLING ── */}
                  <div className="clp-section-card">
                    <div
                      className="clp-section-header"
                      onClick={() => toggleSection("costing")}
                      style={{ cursor: "pointer", userSelect: "none" }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">05</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Costing and Billing</h3>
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
                          <div className="clp-form-group">
                            <label className="clp-label">Estimated Cost</label>
                            <input
                              type="number"
                              className="clp-input"
                              name="estimatedCost"
                              placeholder="0.00"
                              step="0.01"
                              min="0"
                              value={formData.estimatedCost}
                              onChange={handleChange}
                            />
                          </div>

                          {/* Default Cost Center */}
                          <div className="clp-form-group">
                            <label className="clp-label">Default Cost Center</label>
                            <input
                              type="text"
                              className="clp-input"
                              name="defaultCostCenter"
                              placeholder="Enter default Cost Center..."
                              value={formData.defaultCostCenter}
                              onChange={handleChange}
                            />
                          </div>

                          {/* Company */}
                          <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                            <label className="clp-label">
                              Company <span className="clp-required-star">*</span>
                            </label>
                            <SearchableSelect
                              value={formData.company}
                              onChange={(val) => setFormData({ ...formData, company: val })}
                              options={companies.map(c => ({ value: c.company_name || c.name || c.id, label: c.company_name || c.name || c.id }))}
                              placeholder="Select Company"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ── SECTION 06: MONITOR PROGRESS ── */}
                  <div className="clp-section-card">
                    <div
                      className="clp-section-header"
                      onClick={() => toggleSection("monitor")}
                      style={{ cursor: "pointer", userSelect: "none" }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">06</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Monitor Progress</h3>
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
                        <div className="clp-form-group" style={{ marginBottom: formData.collectProgress ? "16px" : "0" }}>
                          <label
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "8px",
                              cursor: "pointer",
                              fontSize: "13px",
                              fontWeight: 500,
                              color: "var(--clp-text-primary, #0F172A)",
                            }}
                          >
                            <input
                              type="checkbox"
                              name="collectProgress"
                              style={{
                                width: "15px",
                                height: "15px",
                                accentColor: "var(--clp-primary, #00A878)",
                                cursor: "pointer",
                              }}
                              checked={formData.collectProgress}
                              onChange={handleChange}
                            />
                            <span>Collect Progress</span>
                          </label>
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

                        {/* Conditional Fields shown when Collect Progress is checked */}
                        {formData.collectProgress && (
                          <div className="clp-grid-2" style={{ borderTop: "1px dashed var(--clp-border-subtle, #E2E8F0)", paddingTop: "16px" }}>
                            {/* Holiday List */}
                            <div className="clp-form-group">
                              <label className="clp-label">Holiday List</label>
                              <input
                                type="text"
                                className="clp-input"
                                name="holidayList"
                                placeholder="Optional holiday calendar reference..."
                                value={formData.holidayList}
                                onChange={handleChange}
                              />
                            </div>

                            {/* Frequency To Collect Progress */}
                            <div className="clp-form-group">
                              <label className="clp-label">Frequency To Collect Progress</label>
                              <select
                                className="clp-select"
                                name="frequencyToCollectProgress"
                                value={formData.frequencyToCollectProgress}
                                onChange={handleChange}
                              >
                                <option value="Hourly">Hourly</option>
                                <option value="Daily">Daily</option>
                                <option value="Weekly">Weekly</option>
                              </select>
                            </div>

                            {/* From Time */}
                            <div className="clp-form-group">
                              <label className="clp-label">From Time</label>
                              <input
                                type="time"
                                className="clp-input"
                                name="fromTime"
                                value={formData.fromTime}
                                onChange={handleChange}
                              />
                            </div>

                            {/* To Time */}
                            <div className="clp-form-group">
                              <label className="clp-label">To Time</label>
                              <input
                                type="time"
                                className="clp-input"
                                name="toTime"
                                value={formData.toTime}
                                onChange={handleChange}
                              />
                            </div>

                            {/* Subject */}
                            <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                              <label className="clp-label">
                                Subject <span className="clp-required-star">*</span>
                              </label>
                              <input
                                type="text"
                                className="clp-input"
                                name="subject"
                                placeholder="Status collection email/notification subject..."
                                value={formData.subject}
                                onChange={handleChange}
                                required={formData.collectProgress}
                              />
                            </div>

                            {/* Message */}
                            <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                              <label className="clp-label">
                                Message <span className="clp-required-star">*</span>
                              </label>
                              <textarea
                                className="clp-textarea"
                                name="message"
                                placeholder="Message sent to users to request their status on the project..."
                                rows="3"
                                value={formData.message}
                                onChange={handleChange}
                                required={formData.collectProgress}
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
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateProject;
