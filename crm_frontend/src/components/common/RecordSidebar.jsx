import "../../styles/clp-theme.css";
import { useState, useRef, useEffect, useCallback } from "react";
import { User, Paperclip, Tag, Share2, Plus, X, ImageIcon, FileText, FileSpreadsheet } from "lucide-react";
import { API_BASE_URL } from "../../config";
import AddToDoModal from "../lead/AddToDoModal";
import ShareModal from "../lead/ShareModal";

/**
 * RecordSidebar - Reusable global sidebar panel with:
 *  - Assigned To (user selector)
 *  - Attachments (upload / delete)
 *  - Tags (add / remove)
 *  - Shared With (share modal trigger)
 *
 * Props:
 *  - doctype:       string  - e.g. "opportunities", "sales-orders" (used in API URLs)
 *  - docId:         string  - the record ID
 *  - assignedTo:    string  - current assigned user email
 *  - onAssignedTo:  fn(email) - callback when user changes assignment
 *  - ownerOptions:  [{ email, name }] - list of users for the dropdown
 *  - tags:          string  - comma-separated tags
 *  - onTagsChange:  fn(newTagsString) - callback when tags change, also handles auto-save
 *  - onShareClick:  fn() - callback to open the share modal
 *  - sharedWith:    [{ email, name, initials }] - list of shared-with users (for display)
 */
const recordSidebarCss = `
  .record-sidebar-root {
    display: flex;
    flex-direction: column;
    background: var(--lp-bg-card, #ffffff);
    border: 1px solid var(--lp-border, #e2e8f0);
    border-radius: 12px;
    padding: 0 12px;
    overflow: hidden;
    transition: background 0.2s ease, border-color 0.2s ease;
  }
  .record-sidebar-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid var(--lp-border-subtle, #f1f5f9);
  }
  .record-sidebar-row:last-child {
    border-bottom: none;
  }
  .record-sidebar-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 500;
    color: var(--lp-text-primary, #0f172a);
    white-space: nowrap;
    cursor: pointer;
  }
  .record-sidebar-assigned-val {
    font-size: 12px;
    color: var(--lp-text-secondary, #475569);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 140px;
    cursor: pointer;
  }
  .record-sidebar-add-btn {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #475569;
    flex-shrink: 0;
    transition: all 0.2s ease;
  }
  .record-sidebar-add-btn:hover {
    background: #e2e8f0;
    color: #0f172a;
  }
  .record-sidebar-section {
    padding: 14px 0;
    border-bottom: 1px solid var(--lp-border-subtle, #f1f5f9);
  }
  .record-sidebar-attachment-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 7px 10px;
    background: #f8fafc;
    border-radius: 8px;
    font-size: 12px;
    border: 1px solid var(--lp-border, #e2e8f0);
    cursor: pointer;
    color: var(--lp-text-primary, #334155);
    transition: all 0.15s ease;
  }
  .record-sidebar-attachment-item:hover {
    background: #f1f5f9;
  }
  .record-sidebar-tag-item {
    display: flex;
    align-items: center;
    gap: 6px;
    background: #f1f5f9;
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
    color: var(--lp-text-secondary, #475569);
    border: 1px solid var(--lp-border, #e2e8f0);
  }
  .record-sidebar-tag-input {
    width: 100%;
    height: 36px;
    padding: 0 12px;
    font-size: 13px;
    border: 1px solid var(--clp-primary, #2563eb);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    border-radius: 7px;
    outline: none;
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
    box-sizing: border-box;
    transition: all 0.15s ease;
  }
  .record-sidebar-modal-overlay {
    z-index: 99999;
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.5);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    box-sizing: border-box;
    font-family: var(--clp-font-family, 'Inter', sans-serif);
  }
  .record-sidebar-modal-card {
    width: 600px;
    max-width: 100%;
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-primary, #0f172a);
    border-radius: 12px;
    box-shadow: var(--clp-card-elevated-shadow, 0 20px 25px -5px rgba(15, 23, 42, 0.12));
    overflow: hidden;
    box-sizing: border-box;
  }
  .record-sidebar-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    background: var(--clp-header-bg, #ffffff);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    flex-shrink: 0;
  }
  .record-sidebar-modal-title {
    font-family: 'Sora', var(--clp-font-family, 'Inter', sans-serif);
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
  }
  .record-sidebar-modal-close {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--clp-text-secondary, #475569);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
  }
  .record-sidebar-modal-close:hover {
    background: var(--clp-card-subtle, #f8fafc);
    border-color: var(--clp-border, #e2e8f0);
    color: var(--clp-text-primary, #0f172a);
  }
  .record-sidebar-modal-body {
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  .record-sidebar-modal-search {
    width: 100%;
    height: 38px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px;
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    font-family: inherit;
    outline: none;
    box-sizing: border-box;
    transition: all 0.15s ease;
  }
  .record-sidebar-modal-search::placeholder {
    color: var(--clp-text-muted, #94a3b8);
  }
  .record-sidebar-modal-search:hover {
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .record-sidebar-modal-search:focus {
    border-color: var(--clp-primary, #2563eb);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
  }
  .record-sidebar-modal-table-wrap {
    flex: 1;
    overflow-y: auto;
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    max-height: 300px;
    background: var(--clp-card-bg, #ffffff);
  }
  .record-sidebar-modal-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .record-sidebar-modal-table th {
    padding: 10px 16px;
    font-size: 11.5px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--clp-text-secondary, #475569);
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    position: sticky;
    top: 0;
    z-index: 1;
  }
  .record-sidebar-modal-table td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
  }
  .record-sidebar-modal-table tbody tr:last-child td {
    border-bottom: none;
  }
  .record-sidebar-modal-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .record-sidebar-select-btn {
    height: 32px;
    padding: 0 14px;
    background-color: var(--clp-primary, #2563eb);
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 7px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.3);
    transition: all 0.15s ease;
  }
  .record-sidebar-select-btn:hover {
    background-image: linear-gradient(135deg, #2563eb 0%, #1d4ed8 55%, #1e40af 100%);
    box-shadow: 0 3px 8px rgba(37, 99, 235, 0.32);
  }
  html[data-theme="dark"] .record-sidebar-select-btn,
  [data-theme="dark"] .record-sidebar-select-btn {
    background-color: #00a878;
    background-image: linear-gradient(135deg, #10b981 0%, #00a878 50%, #008f66 100%);
    border-color: rgba(255, 255, 255, 0.25);
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.25);
  }
  html[data-theme="dark"] .record-sidebar-select-btn:hover,
  [data-theme="dark"] .record-sidebar-select-btn:hover {
    background-image: linear-gradient(135deg, #00a878 0%, #008f66 60%, #047857 100%);
  }
  @media (max-width: 640px) {
    .record-sidebar-modal-header { padding: 14px 16px; }
    .record-sidebar-modal-body { padding: 16px; }
    .record-sidebar-modal-table th,
    .record-sidebar-modal-table td { padding: 10px 12px; }
  }

  /* ── DARK THEME OVERRIDES ── */
  [data-theme="dark"] .record-sidebar-root,
  html[data-theme="dark"] .record-sidebar-root {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
  }
  [data-theme="dark"] .record-sidebar-row,
  html[data-theme="dark"] .record-sidebar-row,
  [data-theme="dark"] .record-sidebar-section,
  html[data-theme="dark"] .record-sidebar-section {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .record-sidebar-row-left,
  html[data-theme="dark"] .record-sidebar-row-left {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .record-sidebar-assigned-val,
  html[data-theme="dark"] .record-sidebar-assigned-val {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .record-sidebar-add-btn,
  html[data-theme="dark"] .record-sidebar-add-btn {
    background: #1B2634 !important;
    border-color: #293646 !important;
    color: #94A3B8 !important;
  }
  [data-theme="dark"] .record-sidebar-add-btn:hover,
  html[data-theme="dark"] .record-sidebar-add-btn:hover {
    background: #243242 !important;
    border-color: #3B4B5E !important;
    color: #F1F5F9 !important;
  }
  [data-theme="dark"] .record-sidebar-attachment-item,
  html[data-theme="dark"] .record-sidebar-attachment-item {
    background: #182230 !important;
    border-color: #263548 !important;
    color: #E2E8F0 !important;
  }
  [data-theme="dark"] .record-sidebar-attachment-item:hover,
  html[data-theme="dark"] .record-sidebar-attachment-item:hover {
    background: #1F2C3E !important;
    border-color: #33455E !important;
  }
  [data-theme="dark"] .record-sidebar-tag-item,
  html[data-theme="dark"] .record-sidebar-tag-item {
    background: #1B2634 !important;
    border-color: #293646 !important;
    color: #94A3B8 !important;
  }
  [data-theme="dark"] .record-sidebar-tag-input,
  html[data-theme="dark"] .record-sidebar-tag-input {
    border-color: #00A878 !important;
    background: #1B2634 !important;
    color: #F1F5F9 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.2) !important;
  }
  [data-theme="dark"] .record-sidebar-modal-card,
  html[data-theme="dark"] .record-sidebar-modal-card {
    background: #151D27 !important;
    border-color: #293646 !important;
    color: #F1F5F9 !important;
  }
  [data-theme="dark"] .record-sidebar-modal-card h3,
  html[data-theme="dark"] .record-sidebar-modal-card h3 {
    color: #F1F5F9 !important;
  }
  [data-theme="dark"] .record-sidebar-modal-card input,
  html[data-theme="dark"] .record-sidebar-modal-card input {
    background: #1B2634 !important;
    border-color: #293646 !important;
    color: #F1F5F9 !important;
  }
  [data-theme="dark"] .record-sidebar-modal-card table th,
  html[data-theme="dark"] .record-sidebar-modal-card table th {
    background: #1B2634 !important;
    border-color: #293646 !important;
    color: #94A3B8 !important;
  }
  [data-theme="dark"] .record-sidebar-modal-card table tr,
  html[data-theme="dark"] .record-sidebar-modal-card table tr {
    border-bottom-color: #202C39 !important;
  }
  [data-theme="dark"] .record-sidebar-modal-card table td,
  html[data-theme="dark"] .record-sidebar-modal-card table td {
    color: #F1F5F9 !important;
  }
`;

export default function RecordSidebar({
  doctype,
  docId,
  assignedTo = "",
  onAssignedTo,
  ownerOptions = [],
  tags = "",
  onTagsChange,
  sharedWith = [],
  pendingAttachments = [],
  onAddPendingAttachment,
  onRemovePendingAttachment,
  refreshTrigger = 0,
}) {
  const token = localStorage.getItem("access_token");

  // ── Assigned To ─────────────────────────────────────────────────────────
  const [isOwnerOpen, setIsOwnerOpen] = useState(false);
  const [ownerSearch, setOwnerSearch] = useState("");
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const filteredOwners = ownerOptions.filter(
    (o) =>
      o.email?.toLowerCase().includes(ownerSearch.toLowerCase()) ||
      o.name?.toLowerCase().includes(ownerSearch.toLowerCase())
  );

  // ── Attachments ──────────────────────────────────────────────────────────
  const [attachments, setAttachments] = useState([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);
  const [attachmentsFetched, setAttachmentsFetched] = useState(false);
  const fileInputRef = useRef(null);

  const fetchAttachments = useCallback(async (force = false) => {
    if (!docId || docId === "new" || (attachmentsFetched && !force)) return;
    setAttachmentsLoading(true);
    try {
      const endpoint = doctype === "leads"
        ? `${API_BASE_URL}/leads/${docId}/attachments`
        : `${API_BASE_URL}/document-attachments/${doctype}/${docId}`;
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAttachments(
          data.map((att) => ({ ...att, url: att.url?.replace("/api", "") }))
        );
        setAttachmentsFetched(true);
      } else {
        setAttachments([]);
      }
    } catch {
      setAttachments([]);
    } finally {
      setAttachmentsLoading(false);
    }
  }, [doctype, docId, attachmentsFetched, token]);

  useEffect(() => {
    if (!docId || docId === "new") return;
    let active = true;
    const endpoint = doctype === "leads"
      ? `${API_BASE_URL}/leads/${docId}/attachments`
      : `${API_BASE_URL}/document-attachments/${doctype}/${docId}`;
    fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        setAttachments(
          (Array.isArray(data) ? data : []).map((att) => ({
            ...att,
            url: att.url?.replace("/api", ""),
          }))
        );
        setAttachmentsFetched(true);
      })
      .catch(() => {
        if (active) setAttachments([]);
      });
    return () => {
      active = false;
    };
  }, [doctype, docId, refreshTrigger, token]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (docId === "new" && onAddPendingAttachment) {
      onAddPendingAttachment(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    setAttachmentsLoading(true);
    try {
      const endpoint = doctype === "leads"
        ? `${API_BASE_URL}/leads/${docId}/attachments`
        : `${API_BASE_URL}/document-attachments/${doctype}/${docId}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (res.ok) {
        const att = await res.json();
        setAttachments((prev) => [
          ...prev,
          { ...att, url: att.url?.replace("/api", "") },
        ]);
        e.target.value = "";
      } else {
        const err = await res.json();
        alert(err.detail || "Upload failed");
      }
    } catch {
      alert("Network error during upload");
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm("Delete this attachment?")) return;
    try {
      const endpoint = doctype === "leads"
        ? `${API_BASE_URL}/leads/attachments/${attachmentId}`
        : `${API_BASE_URL}/document-attachments/${attachmentId}`;
      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
      } else {
        const err = await res.json();
        alert(err.detail || "Failed to delete");
      }
    } catch {
      alert("Network error during delete");
    }
  };

  const getFileIcon = (fileName = "") => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext))
      return <ImageIcon size={14} />;
    if (["pdf"].includes(ext)) return <FileText size={14} />;
    if (["doc", "docx"].includes(ext)) return <FileText size={14} />;
    if (["xls", "xlsx"].includes(ext)) return <FileSpreadsheet size={14} />;
    return <Paperclip size={14} />;
  };

  // ── Tags ─────────────────────────────────────────────────────────────────
  const tagsList = tags
    ? tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
    : [];
  const [isTagInputOpen, setIsTagInputOpen] = useState(false);
  const [newTagValue, setNewTagValue] = useState("");

  const handleAddTag = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (newTagValue.trim()) {
        const updated =
          tagsList.length > 0
            ? `${tags}, ${newTagValue.trim()}`
            : newTagValue.trim();
        onTagsChange?.(updated);
        setNewTagValue("");
        setIsTagInputOpen(false);
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    const updated = tagsList.filter((t) => t !== tagToRemove).join(", ");
    onTagsChange?.(updated);
  };

  return (
    <>
      <style>{recordSidebarCss}</style>
      <div className="record-sidebar-root">
        {/* ── Assigned To ─────────────────────────── */}
        <div style={{ position: "relative" }}>
          <div className="record-sidebar-row">
            <div
              className="record-sidebar-row-left"
              onClick={() => setIsOwnerOpen((v) => !v)}
            >
              <User size={16} />
              <span>Assigned To</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
              <span
                className="record-sidebar-assigned-val"
                onClick={() => setIsOwnerOpen((v) => !v)}
                title={(() => {
                  if (!assignedTo) return "Unassigned";
                  const match = (ownerOptions || []).find(o =>
                    (o.email && o.email.toLowerCase() === String(assignedTo).toLowerCase()) ||
                    String(o.id) === String(assignedTo) ||
                    (o.value && o.value.toLowerCase() === String(assignedTo).toLowerCase())
                  );
                  return (match && (match.name || match.label)) || assignedTo;
                })()}
              >
                {(() => {
                  if (!assignedTo) return "Unassigned";
                  const match = (ownerOptions || []).find(o =>
                    (o.email && o.email.toLowerCase() === String(assignedTo).toLowerCase()) ||
                    String(o.id) === String(assignedTo) ||
                    (o.value && o.value.toLowerCase() === String(assignedTo).toLowerCase())
                  );
                  return (match && (match.name || match.label)) || assignedTo;
                })()}
              </span>
              <button
                type="button"
                className="record-sidebar-add-btn"
                title="Add To Do"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAddToDoModal(true);
                }}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Advanced Owner Search Modal */}
          {isOwnerOpen && (
            <div className="record-sidebar-modal-overlay" onClick={() => setIsOwnerOpen(false)}>
              <div className="record-sidebar-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="record-sidebar-modal-header">
                  <h3 className="record-sidebar-modal-title">
                    Advanced Search: Assign User
                  </h3>
                  <button
                    type="button"
                    className="record-sidebar-modal-close"
                    onClick={() => setIsOwnerOpen(false)}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="record-sidebar-modal-body">
                  <div style={{ marginBottom: "14px" }}>
                    <input
                      type="text"
                      autoFocus
                      placeholder="Type to filter users by name or email..."
                      value={ownerSearch}
                      onChange={(e) => setOwnerSearch(e.target.value)}
                      className="record-sidebar-modal-search"
                    />
                  </div>
                  <div className="record-sidebar-modal-table-wrap">
                    <table className="record-sidebar-modal-table">
                      <thead>
                        <tr>
                          <th>Email</th>
                          <th>Name</th>
                          <th style={{ textAlign: "right" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOwners.map((opt, idx) => (
                          <tr key={idx}>
                            <td style={{ fontSize: "13px", fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>
                              {opt.email}
                            </td>
                            <td style={{ fontSize: "13px", color: "var(--clp-text-secondary, #475569)" }}>
                              {opt.name || "-"}
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                type="button"
                                className="record-sidebar-select-btn"
                                onClick={() => {
                                  if (onAssignedTo) {
                                    onAssignedTo(opt.email);
                                  }
                                  setIsOwnerOpen(false);
                                  setOwnerSearch("");
                                }}
                              >
                                Select
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredOwners.length === 0 && (
                          <tr>
                            <td colSpan="3" style={{ padding: "24px", textAlign: "center", color: "var(--clp-text-muted, #94a3b8)", fontSize: "13px" }}>
                              No users found matching &quot;{ownerSearch}&quot;
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Attachments ─────────────────────────── */}
        <div
          className="record-sidebar-section"
          onMouseEnter={fetchAttachments}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: attachments.length > 0 || pendingAttachments.length > 0 ? "10px" : 0,
            }}
          >
            <div className="record-sidebar-row-left">
              <Paperclip size={16} />
              <span>Attachments</span>
            </div>
            <button
              type="button"
              className="record-sidebar-add-btn"
              title="Upload file"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              <Plus size={16} />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            style={{ display: "none" }}
            onChange={handleFileUpload}
          />

          {attachmentsLoading ? (
            <div
              style={{
                fontSize: "12px",
                color: "#94a3b8",
                textAlign: "center",
                padding: "6px",
              }}
            >
              Loading...
            </div>
          ) : (
            (attachments.length > 0 || pendingAttachments.length > 0) && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {attachments.map((att) => {
                  const fileName = att.file_name || att.filename || "Unknown";
                  const fileUrl = att.url || `/uploads/${doctype}/${fileName}`;
                  return (
                    <div
                      key={att.id}
                      className="record-sidebar-attachment-item"
                      onClick={() =>
                        window.open(
                          `${API_BASE_URL.replace("/api", "")}${fileUrl
                            .replace("/api", "")
                            .replace(/^\//, "/")}`,
                          "_blank"
                        )
                      }
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          flex: 1,
                          minWidth: 0,
                          color: "inherit",
                        }}
                      >
                        {getFileIcon(fileName)}
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            fontSize: "11px",
                          }}
                          title={fileName}
                        >
                          {fileName.length > 25
                            ? fileName.substring(0, 22) + "..."
                            : fileName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          await handleDeleteAttachment(att.id);
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: "4px",
                          borderRadius: "4px",
                          color: "#94a3b8",
                          display: "flex",
                          alignItems: "center",
                        }}
                        title="Delete"
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#fee2e2";
                          e.currentTarget.style.color = "#ef4444";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "none";
                          e.currentTarget.style.color = "#94a3b8";
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
                {pendingAttachments.map((file, idx) => {
                  const fileName = file.name || "Unknown";
                  return (
                    <div
                      key={`pending-${idx}`}
                      className="record-sidebar-attachment-item"
                      style={{ opacity: 0.8 }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          flex: 1,
                          minWidth: 0,
                          color: "inherit",
                        }}
                      >
                        {getFileIcon(fileName)}
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            fontSize: "11px",
                          }}
                          title={fileName}
                        >
                          {fileName.length > 25 ? fileName.substring(0, 22) + "..." : fileName} (Pending)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePendingAttachment?.(idx);
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          padding: "4px",
                          cursor: "pointer",
                          color: "#ef4444",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: "4px",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#fee2e2")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>

        {/* ── Tags ─────────────────────────────────── */}
        <div className="record-sidebar-section">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div className="record-sidebar-row-left">
              <Tag size={16} />
              <span>Tags</span>
            </div>
            <button
              type="button"
              className="record-sidebar-add-btn"
              title="Add tag"
              onClick={(e) => {
                e.stopPropagation();
                setIsTagInputOpen((v) => !v);
              }}
            >
              <Plus size={16} />
            </button>
          </div>

          {isTagInputOpen && (
            <div style={{ marginTop: "12px" }}>
              <input
                autoFocus
                type="text"
                value={newTagValue}
                onChange={(e) => setNewTagValue(e.target.value)}
                onKeyDown={handleAddTag}
                onBlur={() => {
                  if (newTagValue.trim()) {
                    const updated = tagsList.length > 0
                      ? `${tags}, ${newTagValue.trim()}`
                      : newTagValue.trim();
                    onTagsChange?.(updated);
                    setNewTagValue("");
                    setIsTagInputOpen(false);
                  } else {
                    setIsTagInputOpen(false);
                  }
                }}
                placeholder="Type tag & press Enter..."
                className="record-sidebar-tag-input"
              />
            </div>
          )}

          {tagsList.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginTop: "12px",
              }}
            >
              {tagsList.map((tag, idx) => (
                <div
                  key={idx}
                  className="record-sidebar-tag-item"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "inherit",
                      opacity: 0.7,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      padding: 0,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "#ef4444")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "inherit")
                    }
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Shared With ──────────────────────────── */}
        <div className="record-sidebar-row" style={{ borderBottom: "none" }}>
          <div
            className="record-sidebar-row-left"
            onClick={(e) => {
              e.stopPropagation();
              setShowShareModal(true);
            }}
          >
            <Share2 size={16} />
            <span>Shared With</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {sharedWith.slice(0, 3).map((u, i) => (
              <div
                key={i}
                title={u.name || u.email}
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: "#099268",
                  color: "#fff",
                  fontSize: "11px",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "2px solid #fff",
                  marginLeft: i > 0 ? "-8px" : 0,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                {u.initials ||
                  (u.name || u.email || "?").substring(0, 2).toUpperCase()}
              </div>
            ))}
            <button
              type="button"
              className="record-sidebar-add-btn"
              title="Share"
              onClick={(e) => {
                e.stopPropagation();
                setShowShareModal(true);
              }}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {showAddToDoModal && (
          <AddToDoModal
            onClose={() => setShowAddToDoModal(false)}
            onSubmit={async (data) => {
              // Update the Assigned To globally in the sidebar
              if (data.assignedTo && onAssignedTo) {
                onAssignedTo(data.assignedTo);
              }

              // NOTE: If generic ToDo creation is implemented in backend, call it here:
              try {
                const tokenStr = localStorage.getItem("access_token");
                if (tokenStr && doctype && docId) {
                  await fetch(`${API_BASE_URL}/todos?reference_type=${doctype}&reference_id=${docId}`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${tokenStr}`
                    },
                    body: JSON.stringify(data)
                  });
                }
              } catch (err) {
                console.error("Error saving To-Do:", err);
              }

              setShowAddToDoModal(false);
            }}
          />
        )}

        {showShareModal && (
          <ShareModal
            isOpen={showShareModal}
            onClose={() => setShowShareModal(false)}
            entityType={doctype}
            entityId={docId}
          />
        )}
      </div>
    </>
  );
}
