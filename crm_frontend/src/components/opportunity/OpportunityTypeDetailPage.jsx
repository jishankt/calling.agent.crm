import "../../styles/clp-theme.css";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Tag,
  Trash2,
  CheckCircle2,
  Edit3,
  RotateCcw,
  Save,
  ShieldCheck,
  XCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";

export default function OpportunityTypeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [typeData, setTypeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const [workflowStage, setWorkflowStage] = useState(() => {
    const saved = sessionStorage.getItem(`ot_workflow_stage_${id}`);
    return saved === "submit" || saved === "save" || saved === "cancel" ? saved : "amend";
  });
  const [isEditing, setIsEditing] = useState(() => {
    const saved = sessionStorage.getItem(`ot_workflow_stage_${id}`);
    return saved === "submit" || saved === "save";
  });

  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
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
        const usersList = rawUsers.map((u) => ({
          email: u.email || u.name || u.id || "No Email",
          name:
            u.full_name ||
            [u.first_name, u.last_name].filter(Boolean).join(" ") ||
            u.first_name ||
            u.username ||
            "",
        }));
        setOwnerOptions(usersList);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(async () => {
      if (!active) return;
      setLoading(true);
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${API_BASE_URL}/opportunity-types/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Opportunity type not found");
        const data = await response.json();
        if (!active) return;
        setTypeData(data);
        setEditName(data.name || "");
        setEditDescription(data.description || "");
      } catch (err) {
        if (active) setLoadError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  const handleWorkflowUpdate = async (targetStage) => {
    setActionError("");
    setSuccess("");
    if (!editName.trim()) {
      setActionError("Type Name is required.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const updateData = {
        name: editName.trim(),
        description: editDescription.trim() === "" ? null : editDescription.trim(),
        is_active: true
      };

      const res = await fetch(`${API_BASE_URL}/opportunity-types/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        const updatedData = await res.json();
        setTypeData(updatedData);
        setEditName(updatedData.name || "");
        setEditDescription(updatedData.description || "");

        if (targetStage === "submit") {
          sessionStorage.setItem(`ot_workflow_stage_${id}`, "save");
          setWorkflowStage("save");
          setIsEditing(true);
          setSuccess("Submitted! Click Save to finalize.");
        } else {
          sessionStorage.setItem(`ot_workflow_stage_${id}`, "cancel");
          setWorkflowStage("cancel");
          setIsEditing(false);
          setSuccess("Changes saved! Click Cancel if needed.");
        }
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const errorData = await res.json().catch(() => ({}));
        setActionError(errorData.detail || "Failed to update");
      }
    } catch (err) {
      console.error(err);
      setActionError("Network error occurred");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelStage = () => {
    setActionError("");
    sessionStorage.setItem(`ot_workflow_stage_${id}`, "amend");
    setWorkflowStage("amend");
    setIsEditing(false);
    setSuccess("Cancelled. Click Amend to edit again.");
    setTimeout(() => setSuccess(""), 3000);
  };

  const handleAmendStage = () => {
    setActionError("");
    setSuccess("");
    sessionStorage.setItem(`ot_workflow_stage_${id}`, "submit");
    setWorkflowStage("submit");
    setIsEditing(true);
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this opportunity type permanently? This may affect existing opportunities.")) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/opportunity-types/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) navigate("/opportunity-types");
    } catch (err) {
      console.error(err);
    }
  };

  const css = `
    .otd-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }

    .otd-topbar {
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
    .otd-topbar-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .otd-topbar-icon {
      width: 28px;
      height: 28px;
      border-radius: 7px;
      background: var(--clp-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: #ffffff;
    }
    .otd-topbar-title {
      font-family: 'Sora', var(--clp-font-family);
      font-size: 15px;
      font-weight: 700;
      color: var(--clp-text-primary);
      display: flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .otd-topbar-sub {
      font-family: var(--clp-font-family);
      font-size: 12px;
      color: var(--clp-text-muted);
      font-weight: 500;
    }
    .otd-topbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .otd-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .otd-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }

    /* Icon-only Delete Button */
    .otd-del-header-btn {
      cursor: pointer;
      color: var(--clp-text-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
      background: transparent;
      border: 1px solid transparent;
      width: 32px;
      height: 32px;
      border-radius: 8px;
    }
    .otd-del-header-btn:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.25);
    }

    /* Red Cancel Button matching Journal Entry & Project Template */
    .otd-shell .clp-btn-action {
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
    .otd-shell .clp-btn-action:hover:not(:disabled) {
      transform: translateY(-1px);
    }
    .otd-shell .clp-btn-action:active:not(:disabled) {
      transform: translateY(0);
    }
    .otd-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #b91c1c;
      box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
    }
    .otd-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #b91c1c;
      color: #ffffff;
      border-color: #991b1b;
      box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
    }
    [data-theme="dark"] .otd-shell .clp-btn-cancel,
    html[data-theme="dark"] .otd-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #ef4444;
    }
    [data-theme="dark"] .otd-shell .clp-btn-cancel:hover:not(:disabled),
    html[data-theme="dark"] .otd-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #ef4444;
      color: #ffffff;
    }

    .otd-body {
      flex: 1;
      min-height: 0;
      display: flex;
      overflow: hidden;
    }

    /* Main Content Area */
    .otd-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
    }
    .otd-main::-webkit-scrollbar { width: 6px; }
    .otd-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }

    .otd-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      padding: 18px 20px;
      box-shadow: var(--clp-card-shadow);
      margin-bottom: 16px;
    }
    .otd-card-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .otd-card-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      margin: 0;
    }

    .otd-fg {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-bottom: 14px;
    }
    .otd-fg:last-child {
      margin-bottom: 0;
    }
    .otd-shell .clp-label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary) !important;
      letter-spacing: 0.01em !important;
      text-transform: none !important;
    }
    .otd-shell .clp-input {
      height: 38px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      font-size: 13px !important;
      border: 1px solid var(--clp-input-border) !important;
      background: var(--clp-input-bg) !important;
      color: var(--clp-text-primary) !important;
      box-sizing: border-box;
      width: 100%;
    }
    .otd-shell .clp-input:hover:not(:disabled) { border-color: var(--clp-input-hover) !important; }
    .otd-shell .clp-input:focus {
      outline: none;
      border-color: var(--clp-primary) !important;
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
    }
    .otd-shell .otd-textarea {
      height: auto !important;
      min-height: 96px;
      padding: 10px 12px !important;
      line-height: 1.5;
      resize: vertical;
      font-family: var(--clp-font-family);
    }

    .otd-field-box {
      min-height: 38px;
      padding: 0 12px;
      background: var(--clp-card-subtle);
      border: 1px solid var(--clp-input-border);
      border-radius: 7px;
      font-size: 13px;
      font-weight: 500;
      color: var(--clp-text-primary);
      display: flex;
      align-items: center;
      justify-content: space-between;
      word-break: break-word;
    }
    .otd-field-box.is-editable {
      cursor: pointer;
    }
    .otd-field-box.is-editable:hover {
      border-color: var(--clp-input-hover);
    }
    .otd-field-box-description {
      min-height: 84px;
      padding: 10px 12px;
      align-items: flex-start;
      line-height: 1.5;
    }

    .otd-info-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 18px;
    }
    .otd-status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px;
      background: rgba(16, 185, 129, 0.12);
      color: #059669;
      border: 1px solid rgba(16, 185, 129, 0.28);
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    [data-theme="dark"] .otd-status-badge,
    html[data-theme="dark"] .otd-status-badge {
      color: #34d399;
    }

    /* Right Sidebar matching Project Template / Lead / Journal */
    .otd-sidebar {
      width: 280px;
      flex-shrink: 0;
      background: var(--clp-card-bg);
      border-left: 1px solid var(--clp-border);
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      padding-bottom: 24px;
    }
    .otd-sidebar::-webkit-scrollbar { width: 4px; }
    .otd-sidebar::-webkit-scrollbar-thumb { background: var(--clp-border); border-radius: 4px; }
    .otd-avatar-block {
      padding: 24px 20px 18px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid var(--clp-border-subtle);
      text-align: center;
    }
    .otd-avatar {
      width: 72px;
      height: 72px;
      border-radius: 14px;
      background: var(--clp-primary-tint);
      border: 1px solid var(--clp-primary-tint-hover);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--clp-primary);
      flex-shrink: 0;
    }
    .otd-avatar-name {
      font-family: 'Sora', var(--clp-font-family);
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      word-break: break-word;
    }
    .otd-avatar-id {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--clp-text-secondary);
      background: var(--clp-card-subtle);
      border: 1px solid var(--clp-border);
      padding: 2px 10px;
      border-radius: 999px;
    }
    .otd-record-sidebar-wrap {
      padding: 16px 16px 0;
    }
    .otd-shell .record-sidebar-tag-input:focus {
      border-color: var(--clp-primary);
      box-shadow: 0 0 0 2px var(--clp-primary-tint);
    }

    .otd-spinner {
      width: 36px;
      height: 36px;
      border: 3px solid var(--clp-border);
      border-top-color: var(--clp-primary);
      border-radius: 50%;
      animation: otdSpin 0.8s linear infinite;
      margin: 0 auto;
    }
    @keyframes otdSpin {
      to { transform: rotate(360deg); }
    }

    @media (max-width: 1023px) {
      .otd-topbar { padding: 0 16px; }
      .otd-main { padding: 14px 16px 24px; }
      .otd-body { flex-direction: column; overflow-y: auto; }
      .otd-main { overflow-y: visible; }
      .otd-sidebar {
        width: 100%;
        padding: 14px 16px 20px;
        border-left: none;
        border-top: 1px solid var(--clp-border);
        overflow-y: visible;
        flex-shrink: 0;
      }
      .otd-avatar-block {
        flex-direction: row;
        padding: 0 0 12px;
        gap: 10px;
        text-align: left;
      }
      .otd-avatar { width: 38px; height: 38px; border-radius: 9px; }
      .otd-record-sidebar-wrap { padding: 14px 0 0; }
    }

    @media (max-width: 767px) {
      .otd-main { padding: 12px; }
      .otd-card { padding: 14px; }
      .otd-info-grid { grid-template-columns: 1fr; }
      .otd-topbar-title { font-size: 13.5px; }
      .otd-topbar-sub { display: none; }
    }
  `;

  if (loading) return (
    <>
      <style>{css}</style>
      <div className="clp-page otd-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="otd-spinner" />
      </div>
    </>
  );

  if (loadError) return (
    <>
      <style>{css}</style>
      <div className="clp-page otd-shell" style={{ alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div className="otd-card" style={{ padding: '32px', maxWidth: '460px', width: '100%', textAlign: 'center' }}>
          <ShieldCheck size={44} color="#ef4444" style={{ marginBottom: '12px' }} />
          <h2 style={{ color: 'var(--clp-text-primary)', fontSize: '18px', fontWeight: 700, margin: '0 0 8px' }}>
            Error Loading Type
          </h2>
          <p style={{ color: 'var(--clp-text-secondary)', fontSize: '13px', margin: '0 0 20px' }}>{loadError}</p>
          <button
            type="button"
            onClick={() => navigate('/opportunity-types')}
            className="primary-btn-3d clp-save-btn-compact"
          >
            <div className="button-outer">
              <div className="button-inner">
                <span>Go Back</span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail otd-shell">
        {/* TOP BAR */}
        <div className="otd-topbar">
          <div className="otd-topbar-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/opportunity-types')}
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
            <div className="otd-topbar-icon">
              <Tag size={14} />
            </div>
            <span className="otd-topbar-title">
              {typeData?.name || "Opportunity Type Details"}
              <span className="otd-topbar-sub">— #{typeData?.id}</span>
            </span>
          </div>

          <div className="otd-topbar-right">
            <button type="button" className="otd-del-header-btn" onClick={handleDelete} title="Delete">
              <Trash2 size={16} />
            </button>

            {workflowStage === "amend" && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleAmendStage}
                disabled={saving}
                title="Amend Opportunity Type"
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
                disabled={saving}
                title="Submit Changes"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <CheckCircle2 size={13} strokeWidth={2.5} />
                      {saving ? "Submitting..." : "Submit"}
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
                disabled={saving}
                title="Save Opportunity Type"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Save size={13} strokeWidth={2.5} />
                      {saving ? "Saving..." : "Save"}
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
                disabled={saving}
                title="Cancel Opportunity Type"
              >
                <XCircle size={14} />
                <span>{saving ? "Cancelling..." : "Cancel"}</span>
              </button>
            )}
          </div>
        </div>

        {/* BODY */}
        <div className="otd-body">
          {/* MAIN */}
          <main className="otd-main">
            {(actionError || success) && (
              <div
                className={actionError ? "clp-alert clp-alert-error" : "clp-alert clp-alert-success"}
                style={{ marginBottom: "14px" }}
              >
                {actionError || success}
              </div>
            )}

            {/* Identity Card */}
            <div className="otd-card">
              <div className="otd-card-header">
                <ShieldCheck size={18} style={{ color: "var(--clp-primary)" }} />
                <h3 className="otd-card-title">Type Identity</h3>
              </div>

              <div className="otd-fg">
                <label className="clp-label">Type Name</label>
                {isEditing ? (
                  <input
                    className="clp-input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                  />
                ) : (
                  <div className="otd-field-box">
                    <span>{typeData?.name}</span>
                    <Edit3 size={14} style={{ color: "var(--clp-text-muted)", flexShrink: 0 }} />
                  </div>
                )}
              </div>

              <div className="otd-fg">
                <label className="clp-label">Description</label>
                {isEditing ? (
                  <textarea
                    className="clp-input otd-textarea"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Add a description for this opportunity type..."
                    rows={4}
                  />
                ) : (
                  <div className="otd-field-box otd-field-box-description">
                    <span>
                      {typeData?.description || (
                        <span style={{ color: "var(--clp-text-muted)" }}>No description provided. Click to add.</span>
                      )}
                    </span>
                    <Edit3 size={14} style={{ color: "var(--clp-text-muted)", flexShrink: 0, marginLeft: "12px" }} />
                  </div>
                )}
              </div>

              <div className="otd-info-grid">
                <div className="otd-fg">
                  <label className="clp-label">Status</label>
                  <div className="otd-field-box">
                    <span className="otd-status-badge">
                      <CheckCircle2 size={13} />
                      ACTIVE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* RIGHT SIDEBAR (Shared Global RecordSidebar) */}
          <aside className="otd-sidebar">
            <div className="otd-avatar-block">
              <div className="otd-avatar">
                <Tag size={28} />
              </div>
              <div className="otd-avatar-name">{typeData?.name}</div>
              <div className="otd-avatar-id">Type ID: #{typeData?.id}</div>
            </div>

            <div className="otd-record-sidebar-wrap">
              <RecordSidebar
                doctype="Opportunity Type"
                docId={id}
                assignedTo={assignedTo}
                onAssignedTo={setAssignedTo}
                ownerOptions={ownerOptions}
                tags={tags}
                onTagsChange={setTags}
              />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}