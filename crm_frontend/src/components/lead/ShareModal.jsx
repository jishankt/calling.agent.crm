import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { API_BASE_URL } from "../../config";

function Checkbox({ checked, onChange, disabled = false }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="share-checkbox-custom"
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.5 : 1,
        }}
      />
    </div>
  );
}

export default function ShareModal({ onClose, leadId, leadSeries, entityType, entityId }) {
  const type = entityType || getDoctypeAlias('Lead');
  const docId = entityId || leadId;
  const displayId = leadSeries || docId;
  const [permissions, setPermissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [permissionsToAdd, setPermissionsToAdd] = useState({
    can_read: true,
    can_write: false,
    can_submit: false,
    can_share: false
  });

  const [everyonePermissions, setEveryonePermissions] = useState({
    can_read: false,
    can_write: false,
    can_submit: false,
    can_share: false
  });

  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch current permissions
  const fetchPermissions = useCallback(async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/document-permissions/${type}/${docId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPermissions(data);

        // Check if there's an "everyone" permission
        const everyone = data.find(p => p.user_email === "Everyone" || p.user_id === -1);
        if (everyone) {
          setEveryonePermissions({
            can_read: everyone.can_read,
            can_write: everyone.can_write,
            can_submit: everyone.can_submit,
            can_share: everyone.can_share
          });
        }
      }
    } catch (err) {
      console.error("Failed to fetch permissions:", err);
    }
  }, [type, docId]);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    const authHeader = { 'Authorization': `Bearer ${token}` };

    fetch(`${API_BASE_URL}/document-permissions/${type}/${docId}`, { headers: authHeader })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setPermissions(data);
        const everyone = data.find(p => p.user_email === "Everyone" || p.user_id === -1);
        if (everyone) {
          setEveryonePermissions({
            can_read: everyone.can_read,
            can_write: everyone.can_write,
            can_submit: everyone.can_submit,
            can_share: everyone.can_share
          });
        }
      })
      .catch((err) => console.error("Failed to fetch permissions:", err));

    fetch(`${API_BASE_URL}/users`, { headers: authHeader })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.users) return;
        setUsers(data.users);
      })
      .catch((err) => console.error("Failed to fetch users:", err));

    return () => {
      active = false;
    };
  }, [type, docId]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.first_name + " " + user.last_name)?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Update existing permission
  const updatePermission = async (permissionId, field, value) => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/document-permissions/${type}/${docId}/${permissionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          [field]: value
        })
      });

      if (response.ok) {
        await fetchPermissions();
      }
    } catch (err) {
      console.error("Failed to update permission:", err);
    }
  };

  // Update everyone permission
  const updateEveryonePermission = async (field, value) => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      // Try to find existing everyone permission
      const everyone = permissions.find(p => p.user_email === "Everyone" || p.user_id === -1);

      let response;
      if (everyone) {
        // Update existing
        response = await fetch(`${API_BASE_URL}/document-permissions/${type}/${docId}/${everyone.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            [field]: value
          })
        });
      } else {
        // Create new everyone permission
        response = await fetch(`${API_BASE_URL}/document-permissions/${type}/${docId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            user_id: -1,
            user_email: "Everyone",
            can_read: false,
            can_write: false,
            can_submit: false,
            can_share: false,
            [field]: value
          })
        });
      }

      if (response.ok) {
        setEveryonePermissions(prev => ({ ...prev, [field]: value }));
        await fetchPermissions();
      }
    } catch (err) {
      console.error("Failed to update everyone permission:", err);
    }
  };

  // Handle adding permissions
  const handleAddPermission = async () => {
    if (!selectedUser) return;

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/document-permissions/${type}/${docId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: selectedUser.id,
          user_email: selectedUser.email,
          can_read: permissionsToAdd.can_read,
          can_write: permissionsToAdd.can_write,
          can_submit: permissionsToAdd.can_submit,
          can_share: permissionsToAdd.can_share
        })
      });

      if (response.ok) {
        await fetchPermissions();
        setSelectedUser(null);
        setSearchTerm("");
        setPermissionsToAdd({
          can_read: true,
          can_write: false,
          can_submit: false,
          can_share: false
        });
        onClose();
      }
    } catch (err) {
      console.error("Failed to add permission:", err);
    }
  };

  // Delete permission
  const deletePermission = async (permissionId) => {
    if (!window.confirm("Are you sure you want to remove this permission?")) return;

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/document-permissions/${type}/${docId}/${permissionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        await fetchPermissions();
      }
    } catch (err) {
      console.error("Failed to delete permission:", err);
    }
  };

  return createPortal(
    <div
      onClick={onClose}
      className="share-modal-overlay-custom"
      style={{
        position: "fixed", inset: 0,
        background: "rgba(15, 23, 42, 0.5)",
        backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 99999,
        padding: "16px",
        boxSizing: "border-box"
      }}
    >
      <style>{`
        .share-modal-dialog {
          width: 760px;
          max-width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-sizing: border-box;
          background: var(--clp-card-bg, #ffffff);
          color: var(--clp-text-primary, #0f172a);
          border: 1px solid var(--clp-border, #e2e8f0);
          border-radius: 12px;
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          box-shadow: var(--clp-card-elevated-shadow, 0 20px 25px -5px rgba(15, 23, 42, 0.12));
        }
        .share-modal-dialog::-webkit-scrollbar { width: 6px; }
        .share-modal-dialog::-webkit-scrollbar-thumb {
          background: var(--clp-border, #e2e8f0);
          border-radius: 10px;
        }
        .share-modal-header {
          padding: 16px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--clp-border, #e2e8f0);
          position: sticky;
          top: 0;
          background: var(--clp-header-bg, #ffffff);
          z-index: 10;
        }
        .share-modal-title {
          font-family: 'Sora', var(--clp-font-family, 'Inter', sans-serif);
          font-size: 16px;
          font-weight: 700;
          line-height: 1.3;
          word-break: break-word;
          color: var(--clp-text-primary, #0f172a);
          padding-right: 12px;
        }
        .share-modal-close {
          background: transparent;
          border: 1px solid transparent;
          cursor: pointer;
          color: var(--clp-text-secondary, #475569);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          flex-shrink: 0;
          transition: all 0.15s ease;
        }
        .share-modal-close:hover {
          background: var(--clp-card-subtle, #f8fafc);
          border-color: var(--clp-border, #e2e8f0);
          color: var(--clp-text-primary, #0f172a);
        }
        .share-modal-body {
          padding: 20px 24px;
        }
        .share-modal-footer {
          padding: 14px 24px;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          border-top: 1px solid var(--clp-border, #e2e8f0);
          position: sticky;
          bottom: 0;
          background: var(--clp-header-bg, #ffffff);
          z-index: 10;
        }
        .share-table-wrapper {
          border-radius: 10px;
          border: 1px solid var(--clp-border, #e2e8f0);
          background: var(--clp-card-bg, #ffffff);
          box-shadow: var(--clp-card-shadow, 0 1px 3px rgba(15, 23, 42, 0.04));
          overflow: hidden;
          width: 100%;
          box-sizing: border-box;
        }
        .share-table-min-width {
          width: 100%;
          box-sizing: border-box;
        }
        .share-table-grid {
          display: grid;
          grid-template-columns: minmax(130px, 1fr) 78px 78px 82px 78px;
          gap: 4px;
          padding: 10px 14px;
          align-items: center;
          box-sizing: border-box;
        }
        .share-table-head {
          background: var(--clp-card-subtle, #f8fafc);
          border-bottom: 1px solid var(--clp-border, #e2e8f0);
          font-weight: 600;
          font-size: 12.5px;
          color: var(--clp-text-secondary, #475569);
        }
        .share-col-header {
          text-align: center;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--clp-text-secondary, #475569);
          white-space: nowrap;
        }
        .share-input-search {
          width: 100%;
          height: 38px;
          padding: 0 12px;
          border: 1px solid var(--clp-input-border, #cbd5e1);
          border-radius: 7px;
          font-size: 13px;
          font-family: inherit;
          outline: none;
          color: var(--clp-text-primary, #0f172a);
          background: var(--clp-input-bg, #ffffff);
          box-sizing: border-box;
          transition: all 0.15s ease;
        }
        .share-input-search::placeholder {
          color: var(--clp-text-muted, #94a3b8);
        }
        .share-input-search:hover {
          border-color: var(--clp-input-hover, #94a3b8);
        }
        .share-input-search:focus {
          border-color: var(--clp-primary, #2563eb);
          box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
        }
        .share-checkbox-custom {
          width: 15px;
          height: 15px;
          accent-color: var(--clp-primary, #2563eb);
          cursor: pointer;
          margin: 0;
        }
        .share-user-dropdown {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          right: 0;
          background: var(--clp-header-bg, #ffffff);
          border: 1px solid var(--clp-border, #e2e8f0);
          border-radius: 9px;
          max-height: 250px;
          overflow-y: auto;
          z-index: 100;
          box-shadow: var(--clp-card-elevated-shadow, 0 10px 25px -5px rgba(15, 23, 42, 0.12));
        }
        .share-user-dropdown-item {
          padding: 9px 14px;
          cursor: pointer;
          border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
          color: var(--clp-text-primary, #0f172a);
          transition: background 0.15s ease;
        }
        .share-user-dropdown-item:last-child {
          border-bottom: none;
        }
        .share-user-dropdown-item:hover {
          background: var(--clp-primary-tint, #eff6ff);
        }
        .share-user-dropdown-email {
          font-weight: 600;
          font-size: 13px;
          color: var(--clp-text-primary, #0f172a);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .share-user-dropdown-sub {
          font-size: 11.5px;
          color: var(--clp-text-muted, #94a3b8);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 2px;
        }
        .share-remove-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: #ef4444;
          font-size: 15px;
          padding: 2px 6px;
          border-radius: 4px;
          transition: background 0.15s ease;
          flex-shrink: 0;
        }
        .share-remove-btn:hover {
          background: rgba(239, 68, 68, 0.14);
        }
        .share-add-btn {
          height: 36px;
          padding: 0 24px;
          background-color: var(--clp-primary, #2563eb);
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          box-shadow: 0 1px 4px rgba(37, 99, 235, 0.28), inset 0 1px 1px rgba(255, 255, 255, 0.35);
          transition: all 0.15s ease;
        }
        .share-add-btn:hover:not(:disabled) {
          background-image: linear-gradient(135deg, #2563eb 0%, #1d4ed8 55%, #1e40af 100%);
          box-shadow: 0 3px 10px rgba(37, 99, 235, 0.35);
        }
        html[data-theme="dark"] .share-add-btn:not(:disabled),
        [data-theme="dark"] .share-add-btn:not(:disabled) {
          background-color: #00a878;
          background-image: linear-gradient(135deg, #10b981 0%, #00a878 50%, #008f66 100%);
          border-color: rgba(255, 255, 255, 0.25);
          box-shadow: 0 2px 8px rgba(0, 168, 120, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.3);
        }
        html[data-theme="dark"] .share-add-btn:hover:not(:disabled),
        [data-theme="dark"] .share-add-btn:hover:not(:disabled) {
          background-image: linear-gradient(135deg, #00a878 0%, #008f66 60%, #047857 100%);
          box-shadow: 0 4px 12px rgba(0, 168, 120, 0.45);
        }
        .share-add-btn:disabled {
          background: var(--clp-btn-ghost-bg, #f1f5f9);
          background-image: none;
          color: var(--clp-text-muted, #94a3b8);
          border: 1px solid var(--clp-border, #e2e8f0);
          box-shadow: none;
          cursor: not-allowed;
        }

        /* Medium screen adjustments (<= 768px) */
        @media (max-width: 768px) {
          .share-modal-dialog {
            width: 100%;
            max-height: 92vh;
            border-radius: 12px;
          }
          .share-modal-header {
            padding: 14px 16px;
          }
          .share-modal-title {
            font-size: 15px;
          }
          .share-modal-body {
            padding: 16px;
          }
          .share-modal-footer {
            padding: 12px 16px;
          }
          .share-table-grid {
            padding: 8px 10px;
            grid-template-columns: minmax(90px, 1fr) 52px 52px 52px 52px;
            gap: 2px;
          }
          .share-col-header {
            font-size: 11px;
            letter-spacing: -0.2px;
          }
          .share-input-search {
            height: 34px;
            padding: 0 8px;
            font-size: 12px;
            border-radius: 6px;
          }
          .share-checkbox-custom {
            width: 14px;
            height: 14px;
          }
          .share-user-dropdown-item {
            padding: 8px 10px;
          }
          .share-user-dropdown-email {
            font-size: 12px;
          }
          .share-user-dropdown-sub {
            font-size: 10.5px;
          }
        }

        /* Small mobile screens (<= 520px) */
        @media (max-width: 520px) {
          .share-modal-overlay-custom {
            padding: 8px !important;
          }
          .share-modal-dialog {
            border-radius: 10px;
          }
          .share-modal-header {
            padding: 12px 14px;
          }
          .share-modal-title {
            font-size: 14px;
          }
          .share-modal-body {
            padding: 12px 10px;
          }
          .share-table-grid {
            padding: 6px 6px;
            grid-template-columns: minmax(75px, 1fr) 42px 42px 42px 42px;
            gap: 2px;
          }
          .share-col-header {
            font-size: 9.5px;
            line-height: 1.15;
            white-space: normal;
            word-break: break-word;
          }
          .share-user-text {
            font-size: 11.5px !important;
          }
          .share-input-search {
            height: 32px;
            padding: 0 6px;
            font-size: 11px;
            border-radius: 6px;
          }
          .share-checkbox-custom {
            width: 13px;
            height: 13px;
          }
          .share-user-dropdown-item {
            padding: 6px 8px;
          }
          .share-user-dropdown-email {
            font-size: 11px;
          }
          .share-user-dropdown-sub {
            font-size: 9.5px;
          }
          .share-add-btn {
            height: 32px;
            padding: 0 18px;
            font-size: 12px;
          }
        }
      `}</style>

      <div
        onClick={e => e.stopPropagation()}
        className="share-modal-dialog"
      >
        {/* Header */}
        <div className="share-modal-header">
          <span className="share-modal-title">
            Share {displayId || type} with
          </span>
          <button
            type="button"
            onClick={onClose}
            className="share-modal-close"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* body */}
        <div className="share-modal-body">

          {/* Existing Permissions Table Container */}
          <div className="share-table-wrapper" style={{ marginBottom: "18px" }}>
            <div className="share-table-min-width">
              {/* Header Row */}
              <div className="share-table-grid share-table-head">
                <div style={{ fontWeight: 600 }}>User</div>
                <div className="share-col-header">Can Read</div>
                <div className="share-col-header">Can Write</div>
                <div className="share-col-header">Can Submit</div>
                <div className="share-col-header">Can Share</div>
              </div>

              {/* Everyone row */}
              <div
                className="share-table-grid"
                style={{
                  borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                  background: "var(--clp-card-bg, #ffffff)"
                }}
              >
                <div className="share-user-text" style={{ fontWeight: 600, fontSize: "13px", color: "var(--clp-text-primary, #0f172a)" }}>
                  Everyone
                </div>
                <Checkbox
                  checked={everyonePermissions.can_read}
                  onChange={(e) => updateEveryonePermission("can_read", e.target.checked)}
                />
                <Checkbox
                  checked={everyonePermissions.can_write}
                  onChange={(e) => updateEveryonePermission("can_write", e.target.checked)}
                />
                <Checkbox
                  checked={everyonePermissions.can_submit}
                  onChange={(e) => updateEveryonePermission("can_submit", e.target.checked)}
                  disabled
                />
                <Checkbox
                  checked={everyonePermissions.can_share}
                  onChange={(e) => updateEveryonePermission("can_share", e.target.checked)}
                />
              </div>

              {/* Existing users with permissions */}
              {permissions
                .filter(p => p.user_email !== "Everyone" && p.user_id !== -1)
                .map((perm, index) => (
                  <div
                    key={index}
                    className="share-table-grid"
                    style={{
                      borderBottom: index < permissions.filter(p => p.user_email !== "Everyone" && p.user_id !== -1).length - 1 ? "1px solid var(--clp-border-subtle, #f1f5f9)" : "none",
                      background: index % 2 === 0 ? "var(--clp-card-bg, #ffffff)" : "var(--clp-card-subtle, #f8fafc)"
                    }}
                  >
                    <div className="share-user-text" style={{
                      fontSize: "13px",
                      color: "var(--clp-text-primary, #0f172a)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "4px",
                      overflow: "hidden"
                    }}>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {perm.user_email || perm.user_name || "Unknown User"}
                      </span>
                      <button
                        type="button"
                        onClick={() => deletePermission(perm.id)}
                        className="share-remove-btn"
                        title="Remove permission"
                      >
                        —
                      </button>
                    </div>
                    <Checkbox
                      checked={perm.can_read}
                      onChange={(e) => updatePermission(perm.id, "can_read", e.target.checked)}
                    />
                    <Checkbox
                      checked={perm.can_write}
                      onChange={(e) => updatePermission(perm.id, "can_write", e.target.checked)}
                    />
                    <Checkbox
                      checked={perm.can_submit}
                      disabled
                    />
                    <Checkbox
                      checked={perm.can_share}
                      onChange={(e) => updatePermission(perm.id, "can_share", e.target.checked)}
                    />
                  </div>
                ))}

              {permissions.filter(p => p.user_email !== "Everyone" && p.user_id !== -1).length === 0 && (
                <div style={{
                  padding: "18px 16px",
                  textAlign: "center",
                  color: "var(--clp-text-muted, #94a3b8)",
                  fontSize: "12.5px",
                  background: "var(--clp-card-subtle, #f8fafc)"
                }}>
                  No shared users yet
                </div>
              )}
            </div>
          </div>

          {/* Add New Permission Table Container */}
          <div className="share-table-wrapper" style={{ marginTop: "18px", overflow: "visible" }}>
            <div className="share-table-min-width">
              <div className="share-table-grid share-table-head">
                <div style={{ fontWeight: 600 }}>Share this document with</div>
                <div className="share-col-header">Can Read</div>
                <div className="share-col-header">Can Write</div>
                <div className="share-col-header">Can Submit</div>
                <div className="share-col-header">Can Share</div>
              </div>

              <div
                className="share-table-grid"
                style={{
                  background: "var(--clp-card-bg, #ffffff)"
                }}
              >
                <div style={{ position: "relative" }}>
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setIsDropdownOpen(true); }}
                    onFocus={() => setIsDropdownOpen(true)}
                    placeholder="Search for user..."
                    className="share-input-search"
                  />
                  {isDropdownOpen && (
                    <div ref={dropdownRef} className="share-user-dropdown">
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map(user => (
                          <div
                            key={user.id}
                            className="share-user-dropdown-item"
                            onClick={() => {
                              setSelectedUser(user);
                              setSearchTerm(user.email);
                              setIsDropdownOpen(false);
                            }}
                          >
                            <div className="share-user-dropdown-email">{user.email}</div>
                            <div className="share-user-dropdown-sub">
                              {user.first_name} {user.last_name || ''} — {user.role || user.employee_type || 'User'}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div style={{ padding: "12px 16px", color: "var(--clp-text-muted, #94a3b8)", fontSize: "12.5px" }}>
                          No users found
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <Checkbox
                  checked={permissionsToAdd.can_read}
                  onChange={(e) => setPermissionsToAdd({ ...permissionsToAdd, can_read: e.target.checked })}
                />
                <Checkbox
                  checked={permissionsToAdd.can_write}
                  onChange={(e) => setPermissionsToAdd({ ...permissionsToAdd, can_write: e.target.checked })}
                />
                <Checkbox
                  checked={permissionsToAdd.can_submit}
                  disabled
                />
                <Checkbox
                  checked={permissionsToAdd.can_share}
                  onChange={(e) => setPermissionsToAdd({ ...permissionsToAdd, can_share: e.target.checked })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="share-modal-footer">
          <button
            type="button"
            onClick={handleAddPermission}
            disabled={!selectedUser}
            className="share-add-btn"
          >
            Add
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

