import { useState, useRef, useEffect } from "react";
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

  const fetchAttachments = async (force = false) => {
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
  };

  useEffect(() => {
    if (docId && docId !== "new") {
      fetchAttachments(true);
    }
  }, [docId, refreshTrigger]);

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

  // ── Styles ────────────────────────────────────────────────────────────────
  const rowStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 0",
    borderBottom: "1px solid #f1f5f9",
  };
  const rowLeftStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    fontWeight: 500,
    color: "#0f172a",
    whiteSpace: "nowrap",
  };
  const addBtnStyle = {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    border: "none", // Removed border to match screenshot
    background: "#f1f5f9", // Light blue-grey background matching screenshot
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "#475569", // Darker icon color
    flexShrink: 0,
    transition: "background 0.2s",
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        padding: "0 12px",
        overflow: "hidden",
      }}
    >
      {/* ── Assigned To ─────────────────────────── */}
      <div style={{ position: "relative" }}>
        <div style={rowStyle}>
          <div
            style={{ ...rowLeftStyle, cursor: "pointer" }}
            onClick={() => setIsOwnerOpen((v) => !v)}
          >
            <User size={16} />
            <span>Assigned To</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
            <span
              style={{ fontSize: "12px", color: "#475569", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "80px", cursor: "pointer" }}
              onClick={() => setIsOwnerOpen((v) => !v)}
            >
              {assignedTo ? assignedTo.split("@")[0] : "Unassigned"}
            </span>
            <button
              type="button"
              style={addBtnStyle}
              title="Add To Do"
              onMouseEnter={(e) => (e.currentTarget.style.background = "#e2e8f0")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#f1f5f9")}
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
          <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div className="form-section-card" style={{ width: "600px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                  Advanced Search: Assign User
                </h3>
                <button type="button" onClick={() => setIsOwnerOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                  ×
                </button>
              </div>
              <div style={{ marginBottom: "16px" }}>
                <input
                  type="text"
                  autoFocus
                  placeholder="Type to filter users by name or email..."
                  value={ownerSearch}
                  onChange={(e) => setOwnerSearch(e.target.value)}
                  style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
                />
              </div>
              <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                      <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Email</th>
                      <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Name</th>
                      <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOwners.map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 600, color: "#0f172a" }}>{opt.email}</td>
                        <td style={{ padding: "12px 16px", fontSize: "13px", color: "#64748b" }}>{opt.name || "-"}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              if (onAssignedTo) {
                                onAssignedTo(opt.email);
                              }
                              setIsOwnerOpen(false);
                              setOwnerSearch("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 500, cursor: "pointer", transition: "background 0.2s" }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = "#059669")}
                            onMouseLeave={(e) => (e.currentTarget.style.background = "#099268")}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredOwners.length === 0 && (
                      <tr>
                        <td colSpan="3" style={{ padding: "24px", textAlign: "center", color: "#94a3b8", fontSize: "14px" }}>
                          No users found matching "{ownerSearch}"
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Attachments ─────────────────────────── */}
      <div
        style={{ padding: "16px 0", borderBottom: "1px solid #f1f5f9" }}
        onMouseEnter={fetchAttachments}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: attachments.length > 0 ? "10px" : 0,
          }}
        >
          <div style={rowLeftStyle}>
            <Paperclip size={16} />
            <span>Attachments</span>
          </div>
          <button
            type="button"
            style={addBtnStyle}
            title="Upload file"
            onMouseEnter={(e) => (e.currentTarget.style.background = "#e2e8f0")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#f1f5f9")}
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
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "7px 10px",
                      background: "#f8fafc",
                      borderRadius: "8px",
                      fontSize: "12px",
                      border: "1px solid #e2e8f0",
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      window.open(
                        `${API_BASE_URL.replace("/api", "")}${fileUrl
                          .replace("/api", "")
                          .replace(/^\//, "/")}`,
                        "_blank"
                      )
                    }
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#f1f5f9")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "#f8fafc")
                    }
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        flex: 1,
                        minWidth: 0,
                        color: "#334155",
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
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "7px 10px",
                      background: "#f8fafc",
                      borderRadius: "8px",
                      fontSize: "12px",
                      border: "1px solid #e2e8f0",
                      cursor: "pointer",
                      opacity: 0.8
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        flex: 1,
                        minWidth: 0,
                        color: "#334155",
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
      <div style={{ padding: "12px 0", borderBottom: "1px solid #f1f5f9" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={rowLeftStyle}>
            <Tag size={16} />
            <span>Tags</span>
          </div>
          <button
            type="button"
            style={addBtnStyle}
            title="Add tag"
            onMouseEnter={(e) => (e.currentTarget.style.background = "#e2e8f0")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#f1f5f9")}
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
              style={{
                width: "100%",
                padding: "8px 12px",
                fontSize: "13px",
                border: "1px solid #099268",
                borderRadius: "6px",
                outline: "none",
                boxShadow: "0 0 0 2px rgba(9,146,104,0.1)",
                boxSizing: "border-box",
              }}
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
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "#f1f5f9",
                  padding: "4px 10px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "#475569",
                  border: "1px solid #e2e8f0",
                }}
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#94a3b8",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    padding: 0,
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "#ef4444")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "#94a3b8")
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
      <div style={{ ...rowStyle, borderBottom: "none" }}>
        <div
          style={{ ...rowLeftStyle, cursor: "pointer" }}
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
            style={{ ...addBtnStyle, display: "flex" }}
            title="Share"
            onMouseEnter={(e) => (e.currentTarget.style.background = "#e2e8f0")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#f1f5f9")}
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
  );
}

