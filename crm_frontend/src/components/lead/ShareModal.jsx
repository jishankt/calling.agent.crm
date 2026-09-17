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
        style={{
          width: "18px",
          height: "18px",
          accentColor: "var(--lp-accent-primary, #099268)",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.5 : 1,
          margin: 0
        }}
      />
    </div>
  );

  return createPortal(
    <div
      onClick={onClose}
      className="share-modal-overlay"
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(2px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1300,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--lp-bg-card, #ffffff)",
          color: "var(--lp-text-primary, #111827)",
          border: "1px solid var(--lp-border, #e2e8f0)",
          borderRadius: "20px",
          width: "850px",
          maxWidth: "95%",
          maxHeight: "90vh",
          overflowY: "auto",
          fontFamily: "Inter, sans-serif",
          boxShadow: "var(--lp-card-shadow, 0 25px 50px rgba(0,0,0,0.25))"
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "24px 32px 20px",
          borderBottom: "1px solid var(--lp-border, #f1f3f5)",
          position: "sticky", top: 0,
          background: "var(--lp-bg-card, #ffffff)",
          zIndex: 10,
        }}>
          <span style={{ fontSize: "18px", fontWeight: 700, color: "var(--lp-text-primary, #111827)" }}>
            Share {displayId || type} with
          </span>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "var(--lp-text-secondary, #6b7280)", fontSize: "24px", lineHeight: 1,
              display: "flex", alignItems: "center", justifyContent: "center",
              width: "36px", height: "36px", borderRadius: "8px",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--lp-bg-input-hover, #f3f4f6)"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          >
            <X size={24} />
          </button>
        </div>

        {/* body */}
        <div style={{ padding: "28px 32px" }}>

          {/* Existing Permissions */}
          <div style={{ marginBottom: "24px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--lp-border, #e2e8f0)" }}>
            {/* Header Row */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "minmax(200px, 1fr) 100px 100px 100px 100px",
              gap: "8px",
              padding: "12px 16px",
              background: "var(--lp-bg-card-secondary, #f8fafc)",
              borderBottom: "1px solid var(--lp-border, #e2e8f0)",
              fontWeight: 600,
              fontSize: "13px",
              color: "var(--lp-text-secondary, #475569)"
            }}>
              <div>User</div>
              <div style={{ textAlign: "center" }}>Can Read</div>
              <div style={{ textAlign: "center" }}>Can Write</div>
              <div style={{ textAlign: "center" }}>Can Submit</div>
              <div style={{ textAlign: "center" }}>Can Share</div>
            </div>

            {/* Everyone row */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "minmax(200px, 1fr) 100px 100px 100px 100px",
              gap: "8px",
              padding: "12px 16px",
              borderBottom: "1px solid var(--lp-border, #f1f3f5)",
              alignItems: "center",
              background: "var(--lp-bg-card, #ffffff)"
            }}>
              <div style={{ fontWeight: 600, fontSize: "14px", color: "var(--lp-text-primary, #1e293b)" }}>Everyone</div>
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
                <div key={index} style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(200px, 1fr) 100px 100px 100px 100px",
                  gap: "8px",
                  padding: "12px 16px",
                  borderBottom: index < permissions.filter(p => p.user_email !== "Everyone" && p.user_id !== -1).length - 1 ? "1px solid var(--lp-border, #f1f3f5)" : "none",
                  alignItems: "center",
                  background: index % 2 === 0 ? "var(--lp-bg-card, #ffffff)" : "var(--lp-bg-card-hover, #fafbfc)"
                }}>
                  <div style={{
                    fontSize: "14px",
                    color: "var(--lp-text-primary, #374151)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between"
                  }}>
                    <span>{perm.user_email || perm.user_name || "Unknown User"}</span>
                    <button
                      onClick={() => deletePermission(perm.id)}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#ef4444",
                        fontSize: "16px",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        transition: "background 0.2s"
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
                padding: "24px 16px",
                textAlign: "center",
                color: "var(--lp-text-secondary, #94a3b8)",
                fontSize: "14px",
                background: "var(--lp-bg-card-secondary, #fafbfc)"
              }}>
                No shared users yet
              </div>
            )}
          </div>

          {/* Add New Permission */}
          <div style={{ marginTop: "32px", borderRadius: "8px", overflow: "visible", border: "1px solid var(--lp-border, #e2e8f0)" }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "minmax(200px, 1fr) 100px 100px 100px 100px",
              gap: "8px",
              padding: "12px 16px",
              background: "var(--lp-bg-card-secondary, #f8fafc)",
              borderBottom: "1px solid var(--lp-border, #e2e8f0)",
              borderRadius: "8px 8px 0 0",
              fontWeight: 600,
              fontSize: "13px",
              color: "var(--lp-text-secondary, #475569)"
            }}>
              <div>Share this document with</div>
              <div style={{ textAlign: "center" }}>Can Read</div>
              <div style={{ textAlign: "center" }}>Can Write</div>
              <div style={{ textAlign: "center" }}>Can Submit</div>
              <div style={{ textAlign: "center" }}>Can Share</div>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "minmax(200px, 1fr) 100px 100px 100px 100px",
              gap: "8px",
              padding: "12px 16px",
              alignItems: "center",
              background: "var(--lp-bg-card, #ffffff)",
              borderRadius: "0 0 8px 8px"
            }}>
              <div style={{ position: "relative" }}>
                <input
                  ref={inputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setIsDropdownOpen(true); }}
                  onFocus={() => setIsDropdownOpen(true)}
                  placeholder="Search for user..."
                  style={{
                    width: "100%", height: "44px", padding: "0 16px",
                    border: "1.5px solid var(--lp-border, #e2e8f0)", borderRadius: "10px",
                    fontSize: "14px", fontFamily: "inherit", outline: "none",
                    color: "var(--lp-text-primary, #111827)",
                    background: "var(--lp-bg-input, #ffffff)",
                  }}
                />
                {isDropdownOpen && (
                  <div ref={dropdownRef} style={{
                    position: "absolute", top: "100%", left: 0, right: 0,
                    background: "var(--lp-bg-card, #ffffff)",
                    border: "1.5px solid var(--lp-border, #dee2e6)",
                    borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
                    overflowY: "auto", zIndex: 100,
                    boxShadow: "var(--lp-card-shadow, 0 8px 20px rgba(0,0,0,0.12))"
                  }}>
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map(user => (
                        <div
                          key={user.id}
                          onClick={() => {
                            setSelectedUser(user);
                            setSearchTerm(user.email);
                            setIsDropdownOpen(false);
                          }}
                          style={{
                            padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                            borderBottom: "1px solid var(--lp-border, #f1f3f5)",
                            color: "var(--lp-text-primary, #111827)",
                            transition: "background 0.15s"
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = "var(--lp-bg-card-hover, #f8f9fa)"}
                          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                        >
                          <div style={{ fontWeight: 500 }}>{user.email}</div>
                          <div style={{ fontSize: "12px", color: "var(--lp-text-secondary, #868e96)" }}>
                            {user.first_name} {user.last_name || ''} — {user.role || user.employee_type || 'User'}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: "12px 16px", color: "var(--lp-text-secondary, #9ca3af)", fontSize: "14px" }}>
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

        {/* Footer */}
        <div style={{
          display: "flex", justifyContent: "flex-end",
          padding: "20px 32px 28px",
          borderTop: "1px solid var(--lp-border, #f1f3f5)",
          position: "sticky", bottom: 0,
          background: "var(--lp-bg-card, #ffffff)"
        }}>
          <button
            onClick={handleAddPermission}
            disabled={!selectedUser}
            style={{
              padding: "10px 32px",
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


