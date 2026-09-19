import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { API_BASE_URL } from "../../config";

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
  const fetchPermissions = async () => {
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
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.users) {
          setUsers(data.users);
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  useEffect(() => {
    fetchPermissions();
    fetchUsers();
  }, []);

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

  // Checkbox component with proper alignment
  const Checkbox = ({ checked, onChange, disabled = false }) => (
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

  return createPortal(
    <div
      onClick={onClose}
      className="share-modal-overlay-custom"
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(2px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1300,
        padding: "16px",
        boxSizing: "border-box"
      }}
    >
      <style>{`
        .share-modal-dialog {
          width: 780px;
          max-width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-sizing: border-box;
        }
        .share-modal-header {
          padding: 18px 24px 16px;
        }
        .share-modal-title {
          font-size: 17px;
          font-weight: 700;
          line-height: 1.3;
          word-break: break-word;
        }
        .share-modal-body {
          padding: 20px 24px;
        }
        .share-modal-footer {
          padding: 16px 24px 20px;
        }
        .share-table-wrapper {
          border-radius: 8px;
          border: 1px solid var(--lp-border, #e2e8f0);
          background: var(--lp-bg-card, #ffffff);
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
          grid-template-columns: minmax(130px, 1fr) 72px 72px 72px 72px;
          gap: 4px;
          padding: 10px 14px;
          align-items: center;
          box-sizing: border-box;
        }
        .share-col-header {
          text-align: center;
          font-size: 13px;
          font-weight: 600;
          color: var(--lp-text-secondary, #475569);
          white-space: nowrap;
        }
        .share-input-search {
          width: 100%;
          height: 38px;
          padding: 0 12px;
          border: 1.5px solid var(--lp-border, #e2e8f0);
          border-radius: 8px;
          font-size: 13px;
          font-family: inherit;
          outline: none;
          color: var(--lp-text-primary, #111827);
          background: var(--lp-bg-input, #ffffff);
          box-sizing: border-box;
        }
        .share-checkbox-custom {
          width: 16px;
          height: 16px;
          accent-color: var(--lp-accent-primary, #099268);
          cursor: pointer;
          margin: 0;
        }
        .share-user-dropdown-item {
          padding: 10px 14px;
          cursor: pointer;
          border-bottom: 1px solid var(--lp-border, #f1f3f5);
          color: var(--lp-text-primary, #111827);
          transition: background 0.15s;
        }
        .share-user-dropdown-email {
          font-weight: 500;
          font-size: 13px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .share-user-dropdown-sub {
          font-size: 11px;
          color: var(--lp-text-secondary, #868e96);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Medium screen adjustments (<= 768px) */
        @media (max-width: 768px) {
          .share-modal-dialog {
            width: 100%;
            max-height: 92vh;
            border-radius: 16px !important;
          }
          .share-modal-header {
            padding: 14px 16px 12px;
          }
          .share-modal-title {
            font-size: 15px;
          }
          .share-modal-body {
            padding: 14px 14px;
          }
          .share-modal-footer {
            padding: 12px 16px 14px;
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
            width: 15px;
            height: 15px;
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
            border-radius: 14px !important;
          }
          .share-modal-header {
            padding: 12px 14px 10px;
          }
          .share-modal-title {
            font-size: 13.5px;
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
            height: 30px;
            padding: 0 6px;
            font-size: 11px;
            border-radius: 6px;
          }
          .share-checkbox-custom {
            width: 14px;
            height: 14px;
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
            padding: 7px 20px !important;
            font-size: 12.5px !important;
          }
        }
      `}</style>

      <div
        onClick={e => e.stopPropagation()}
        className="share-modal-dialog"
        style={{
          background: "var(--lp-bg-card, #ffffff)",
          color: "var(--lp-text-primary, #111827)",
          border: "1px solid var(--lp-border, #e2e8f0)",
          borderRadius: "20px",
          fontFamily: "Inter, sans-serif",
          boxShadow: "var(--lp-card-shadow, 0 25px 50px rgba(0,0,0,0.25))"
        }}
      >
        {/* Header */}
        <div
          className="share-modal-header"
          style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            borderBottom: "1px solid var(--lp-border, #f1f3f5)",
            position: "sticky", top: 0,
            background: "var(--lp-bg-card, #ffffff)",
            zIndex: 10,
          }}
        >
          <span
            className="share-modal-title"
            style={{ color: "var(--lp-text-primary, #111827)", paddingRight: "12px" }}
          >
            Share {displayId || type} with
          </span>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "var(--lp-text-secondary, #6b7280)", fontSize: "20px", lineHeight: 1,
              display: "flex", alignItems: "center", justifyContent: "center",
              width: "36px", height: "36px", borderRadius: "8px", flexShrink: 0
            }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--lp-bg-input-hover, #f3f4f6)"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          >
            <X size={22} />
          </button>
        </div>

        {/* body */}
        <div className="share-modal-body">

          {/* Existing Permissions Table Container */}
          <div className="share-table-wrapper" style={{ marginBottom: "24px" }}>
            <div className="share-table-min-width">
              {/* Header Row */}
              <div
                className="share-table-grid"
                style={{
                  background: "var(--lp-bg-card-secondary, #f8fafc)",
                  borderBottom: "1px solid var(--lp-border, #e2e8f0)",
                  fontWeight: 600,
                  fontSize: "13px",
                  color: "var(--lp-text-secondary, #475569)"
                }}
              >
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
                  borderBottom: "1px solid var(--lp-border, #f1f3f5)",
                  background: "var(--lp-bg-card, #ffffff)"
                }}
              >
                <div className="share-user-text" style={{ fontWeight: 600, fontSize: "14px", color: "var(--lp-text-primary, #1e293b)" }}>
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
                      borderBottom: index < permissions.filter(p => p.user_email !== "Everyone" && p.user_id !== -1).length - 1 ? "1px solid var(--lp-border, #f1f3f5)" : "none",
                      background: index % 2 === 0 ? "var(--lp-bg-card, #ffffff)" : "var(--lp-bg-card-hover, #fafbfc)"
                    }}
                  >
                    <div className="share-user-text" style={{
                      fontSize: "14px",
                      color: "var(--lp-text-primary, #374151)",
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
                        onClick={() => deletePermission(perm.id)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#ef4444",
                          fontSize: "15px",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          transition: "background 0.2s",
                          flexShrink: 0
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(239, 68, 68, 0.15)"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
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
                  padding: "20px 16px",
                  textAlign: "center",
                  color: "var(--lp-text-secondary, #94a3b8)",
                  fontSize: "13px",
                  background: "var(--lp-bg-card-secondary, #fafbfc)"
                }}>
                  No shared users yet
                </div>
              )}
            </div>
          </div>

          {/* Add New Permission Table Container */}
          <div className="share-table-wrapper" style={{ marginTop: "20px", overflow: "visible" }}>
            <div className="share-table-min-width">
              <div
                className="share-table-grid"
                style={{
                  background: "var(--lp-bg-card-secondary, #f8fafc)",
                  borderBottom: "1px solid var(--lp-border, #e2e8f0)",
                  fontWeight: 600,
                  fontSize: "13px",
                  color: "var(--lp-text-secondary, #475569)"
                }}
              >
                <div style={{ fontWeight: 600 }}>Share this document with</div>
                <div className="share-col-header">Can Read</div>
                <div className="share-col-header">Can Write</div>
                <div className="share-col-header">Can Submit</div>
                <div className="share-col-header">Can Share</div>
              </div>

              <div
                className="share-table-grid"
                style={{
                  background: "var(--lp-bg-card, #ffffff)"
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
                    <div ref={dropdownRef} style={{
                      position: "absolute", top: "100%", left: 0, right: 0,
                      background: "var(--lp-bg-card, #ffffff)",
                      border: "1.5px solid var(--lp-border, #dee2e6)",
                      borderRadius: "12px", marginTop: "6px", maxHeight: "250px",
                      overflowY: "auto", zIndex: 100,
                      boxShadow: "var(--lp-card-shadow, 0 8px 20px rgba(0,0,0,0.12))"
                    }}>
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
                            onMouseEnter={e => e.currentTarget.style.background = "var(--lp-bg-card-hover, #f8f9fa)"}
                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                          >
                            <div className="share-user-dropdown-email">{user.email}</div>
                            <div className="share-user-dropdown-sub">
                              {user.first_name} {user.last_name || ''} — {user.role || user.employee_type || 'User'}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div style={{ padding: "12px 16px", color: "var(--lp-text-secondary, #9ca3af)", fontSize: "12px" }}>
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
        <div
          className="share-modal-footer"
          style={{
            display: "flex", justifyContent: "flex-end",
            borderTop: "1px solid var(--lp-border, #f1f3f5)",
            position: "sticky", bottom: 0,
            background: "var(--lp-bg-card, #ffffff)"
          }}
        >
          <button
            onClick={handleAddPermission}
            disabled={!selectedUser}
            className="share-add-btn"
            style={{
              padding: "9px 28px",
              background: !selectedUser ? "var(--lp-btn-secondary-bg, #9ca3af)" : "var(--lp-accent-primary, #111827)",
              color: !selectedUser ? "var(--lp-text-muted, #fff)" : "#ffffff",
              border: "1px solid var(--lp-border, transparent)", borderRadius: "10px",
              fontSize: "14px", fontWeight: 600,
              cursor: !selectedUser ? "not-allowed" : "pointer", fontFamily: "inherit",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={e => { if (selectedUser) e.currentTarget.style.opacity = "0.9"; }}
            onMouseLeave={e => { if (selectedUser) e.currentTarget.style.opacity = "1"; }}
          >
            Add
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


