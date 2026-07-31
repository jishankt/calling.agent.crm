import { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import { X } from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function AddToDoModal({ onClose, onSubmit, leadId }) {
  const [assignToMe, setAssignToMe] = useState(false);
  const [assignedTo, setAssignedTo] = useState("");
  const [assignToGroup, setAssignToGroup] = useState("");
  const [completeBy, setCompleteBy] = useState("");
  const [priority, setPriority] = useState("");
  const [comment, setComment] = useState("");
  
  // Dropdown states
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userGroups, setUserGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  
  // Search states
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [groupSearchTerm, setGroupSearchTerm] = useState("");
  const [isGroupDropdownOpen, setIsGroupDropdownOpen] = useState(false);
  
  const dropdownRef = useRef(null);
  const groupDropdownRef = useRef(null);
  const inputRef = useRef(null);
  const groupInputRef = useRef(null);

  // Priority options
  const priorityOptions = ["Low", "Medium", "High"];

  // Fetch users from backend
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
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
    } finally {
      setUsersLoading(false);
    }
  };

  // Fetch user groups from backend
  const fetchUserGroups = async () => {
    setGroupsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/user-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUserGroups(data);
      }
    } catch (err) {
      console.error("Failed to fetch user groups:", err);
    } finally {
      setGroupsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchUserGroups();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          inputRef.current && !inputRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
      if (groupDropdownRef.current && !groupDropdownRef.current.contains(event.target) &&
          groupInputRef.current && !groupInputRef.current.contains(event.target)) {
        setIsGroupDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    user.first_name?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    (user.first_name + " " + user.last_name)?.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  // Filter groups based on search term
  const filteredGroups = userGroups.filter(group =>
    group.name?.toLowerCase().includes(groupSearchTerm.toLowerCase())
  );

  // Handle assign to me checkbox
  const handleAssignToMeChange = (e) => {
    const checked = e.target.checked;
    setAssignToMe(checked);
    if (checked) {
      // Get current user email from localStorage
      const currentUserEmail = localStorage.getItem("user_email");
      if (currentUserEmail) {
        setAssignedTo(currentUserEmail);
      }
    } else {
      setAssignedTo("");
    }
  };

  // Handle form submission
  const handleSubmit = () => {
    const finalAssignedTo = assignedTo.trim() || userSearchTerm.trim();
    if (!finalAssignedTo) {
      alert("Please assign this task to someone");
      return;
    }

    onSubmit({
      assignedTo: finalAssignedTo,
      assignToGroup: assignToGroup,
      completeBy: completeBy,
      priority: priority,
      comment: comment,
      assignToMe: assignToMe
    });
  };

  return ReactDOM.createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1300,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "white",
          borderRadius: "20px",
          width: "750px",
          maxWidth: "95%",
          maxHeight: "90vh",
          overflowY: "auto",
          fontFamily: "Inter, sans-serif",
          boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "24px 32px 20px",
          borderBottom: "1px solid #f1f3f5",
          position: "sticky", top: 0, background: "white", zIndex: 10,
        }}>
          <span style={{ fontSize: "20px", fontWeight: 700, color: "#111827" }}>Add to ToDo</span>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#6b7280", fontSize: "24px", lineHeight: 1,
              display: "flex", alignItems: "center", justifyContent: "center",
              width: "36px", height: "36px", borderRadius: "8px",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          >
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "28px 32px" }}>
          
          {/* Assign to me checkbox */}
          <div style={{ marginBottom: "20px" }}>
            <label style={{
              display: "flex", alignItems: "center", gap: "10px",
              fontSize: "14px", color: "#374151", cursor: "pointer",
              fontWeight: 500
            }}>
              <input
                type="checkbox"
                checked={assignToMe}
                onChange={handleAssignToMeChange}
                style={{
                  width: "16px", height: "16px",
                  accentColor: "#099268", cursor: "pointer"
                }}
              />
              Assign to me
            </label>
          </div>

          {/* Assigned To - Required */}
          <div style={{ marginBottom: "20px", position: "relative" }}>
            <label style={{
              fontSize: "13px", fontWeight: 600, color: "#374151",
              display: "block", marginBottom: "8px"
            }}>
              Assign To <span style={{ color: "#e53e3e" }}>*</span>
            </label>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <div style={{ flex: 1, position: "relative" }}>
                <input
                  ref={inputRef}
                  type="text"
                  value={userSearchTerm || assignedTo || ""}
                  onChange={(e) => { setUserSearchTerm(e.target.value); setIsUserDropdownOpen(true); }}
                  onFocus={() => setIsUserDropdownOpen(true)}
                  placeholder={usersLoading ? "Loading users..." : "Type to search or select user..."}
                  disabled={assignToMe}
                  style={{
                    width: "100%", height: "44px", padding: "0 16px",
                    border: assignToMe ? "1px solid #e2e8f0" : "1.5px solid #e2e8f0",
                    borderRadius: "10px", fontSize: "14px", fontFamily: "inherit",
                    outline: "none", color: "#111827", background: assignToMe ? "#f3f4f6" : "white",
                    opacity: assignToMe ? 0.7 : 1,
                  }}
                />
                {isUserDropdownOpen && !usersLoading && !assignToMe && (
                  <div ref={dropdownRef} style={{
                    position: "absolute", top: "100%", left: 0, right: 0,
                    background: "white", border: "1.5px solid #dee2e6",
                    borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
                    overflowY: "auto", zIndex: 100,
                    boxShadow: "0 8px 20px rgba(0,0,0,0.12)"
                  }}>
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={userSearchTerm}
                      onChange={(e) => setUserSearchTerm(e.target.value)}
                      style={{
                        margin: "8px", width: "calc(100% - 16px)", height: "38px",
                        padding: "0 12px", border: "1.5px solid #e2e6ea",
                        borderRadius: "8px", fontSize: "13px", outline: "none"
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map(user => (
                        <div
                          key={user.id}
                          onClick={() => {
                            setAssignedTo(user.email);
                            setUserSearchTerm("");
                            setIsUserDropdownOpen(false);
                          }}
                          style={{
                            padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                            borderBottom: "1px solid #f1f3f5",
                            transition: "background 0.15s"
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
                          onMouseLeave={e => e.currentTarget.style.background = "white"}
                        >
                          <div style={{ fontWeight: 500 }}>{user.email}</div>
                          <div style={{ fontSize: "12px", color: "#868e96" }}>
                            {user.first_name} {user.last_name || ''} • {user.role || user.employee_type || 'User'}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: "12px 16px", color: "#9ca3af", fontSize: "14px" }}>
                        No users found matching "{userSearchTerm}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Assign To User Group */}
          <div style={{ marginBottom: "24px", position: "relative" }}>
            <label style={{
              fontSize: "13px", fontWeight: 600, color: "#374151",
              display: "block", marginBottom: "8px"
            }}>
              Assign To User Group
            </label>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <div style={{ flex: 1, position: "relative" }}>
                <input
                  ref={groupInputRef}
                  type="text"
                  value={groupSearchTerm || assignToGroup || ""}
                  onChange={(e) => { setGroupSearchTerm(e.target.value); setIsGroupDropdownOpen(true); }}
                  onFocus={() => setIsGroupDropdownOpen(true)}
                  placeholder={groupsLoading ? "Loading groups..." : "Type to search or select group..."}
                  style={{
                    width: "100%", height: "44px", padding: "0 16px",
                    border: "1.5px solid #e2e8f0", borderRadius: "10px",
                    fontSize: "14px", fontFamily: "inherit", outline: "none",
                    color: "#111827", background: "white",
                  }}
                />
                {isGroupDropdownOpen && !groupsLoading && (
                  <div ref={groupDropdownRef} style={{
                    position: "absolute", top: "100%", left: 0, right: 0,
                    background: "white", border: "1.5px solid #dee2e6",
                    borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
                    overflowY: "auto", zIndex: 100,
                    boxShadow: "0 8px 20px rgba(0,0,0,0.12)"
                  }}>
                    <input
                      type="text"
                      placeholder="Search groups..."
                      value={groupSearchTerm}
                      onChange={(e) => setGroupSearchTerm(e.target.value)}
                      style={{
                        margin: "8px", width: "calc(100% - 16px)", height: "38px",
                        padding: "0 12px", border: "1.5px solid #e2e6ea",
                        borderRadius: "8px", fontSize: "13px", outline: "none"
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    {filteredGroups.length > 0 ? (
                      filteredGroups.map(group => (
                        <div
                          key={group.id}
                          onClick={() => {
                            setAssignToGroup(group.name);
                            setGroupSearchTerm("");
                            setIsGroupDropdownOpen(false);
                          }}
                          style={{
                            padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                            borderBottom: "1px solid #f1f3f5",
                            transition: "background 0.15s"
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
                          onMouseLeave={e => e.currentTarget.style.background = "white"}
                        >
                          <div style={{ fontWeight: 500 }}>{group.name}</div>
                          <div style={{ fontSize: "12px", color: "#868e96" }}>
                            {group.description || 'User Group'}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: "12px 16px", color: "#9ca3af", fontSize: "14px" }}>
                        No groups found matching "{groupSearchTerm}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Two column layout for Complete By and Priority */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr",
            gap: "24px", marginBottom: "24px"
          }}>
            {/* Complete By - Date Picker */}
            <div>
              <label style={{
                fontSize: "13px", fontWeight: 600, color: "#374151",
                display: "block", marginBottom: "8px"
              }}>
                Complete By
              </label>
              <input
                type="date"
                value={completeBy}
                onChange={(e) => setCompleteBy(e.target.value)}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                style={{
                  width: "100%", height: "44px", padding: "0 16px",
                  border: "1.5px solid #e2e8f0", borderRadius: "10px",
                  fontSize: "14px", fontFamily: "inherit", outline: "none",
                  color: "#111827", background: "white", cursor: "pointer"
                }}
              />
            </div>

            {/* Priority - Dropdown */}
            <div>
              <label style={{
                fontSize: "13px", fontWeight: 600, color: "#374151",
                display: "block", marginBottom: "8px"
              }}>
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{
                  width: "100%", height: "44px", padding: "0 16px",
                  border: "1.5px solid #e2e8f0", borderRadius: "10px",
                  fontSize: "14px", fontFamily: "inherit", outline: "none",
                  color: "#111827", background: "white", cursor: "pointer"
                }}
              >
                <option value="">Select priority...</option>
                {priorityOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Comment - Text Area */}
          <div style={{ marginBottom: "24px" }}>
            <label style={{
              fontSize: "13px", fontWeight: 600, color: "#374151",
              display: "block", marginBottom: "8px"
            }}>
              Comment
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              style={{
                width: "100%", minHeight: "120px", padding: "12px 16px",
                border: "1.5px solid #e2e8f0", borderRadius: "10px",
                fontSize: "14px", fontFamily: "inherit", outline: "none",
                color: "#111827", resize: "vertical",
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", justifyContent: "flex-end",
          padding: "20px 32px 28px",
          borderTop: "1px solid #f1f3f5",
          position: "sticky", bottom: 0, background: "white"
        }}>
          <button
            onClick={handleSubmit}
            style={{
              padding: "10px 32px",
              background: "#111827", color: "white",
              border: "none", borderRadius: "10px",
              fontSize: "14px", fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit",
              transition: "background 0.12s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#1f2937"}
            onMouseLeave={e => e.currentTarget.style.background = "#111827"}
          >
            Add
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
