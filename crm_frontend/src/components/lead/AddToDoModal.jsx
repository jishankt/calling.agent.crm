import "../../styles/clp-theme.css";
import { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import { X } from "lucide-react";
import { API_BASE_URL } from "../../config";

const todoModalCss = `
  .todo-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.5);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 99999;
    padding: 16px;
    box-sizing: border-box;
    font-family: var(--clp-font-family, 'Inter', sans-serif);
  }
  .todo-modal-dialog {
    background: var(--clp-card-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 12px;
    width: 680px;
    max-width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    box-shadow: var(--clp-card-elevated-shadow, 0 20px 25px -5px rgba(15, 23, 42, 0.12));
    box-sizing: border-box;
  }
  .todo-modal-dialog *,
  .todo-modal-dialog *::before,
  .todo-modal-dialog *::after {
    box-sizing: border-box;
  }
  .todo-modal-dialog::-webkit-scrollbar { width: 6px; }
  .todo-modal-dialog::-webkit-scrollbar-thumb {
    background: var(--clp-border, #e2e8f0);
    border-radius: 10px;
  }
  .todo-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 24px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    position: sticky;
    top: 0;
    background: var(--clp-header-bg, #ffffff);
    z-index: 10;
  }
  .todo-modal-title {
    font-family: 'Sora', var(--clp-font-family, 'Inter', sans-serif);
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    line-height: 1.3;
  }
  .todo-modal-close {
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
    transition: all 0.15s ease;
  }
  .todo-modal-close:hover {
    background: var(--clp-card-subtle, #f8fafc);
    border-color: var(--clp-border, #e2e8f0);
    color: var(--clp-text-primary, #0f172a);
  }
  .todo-modal-body {
    padding: 20px 24px;
  }
  .todo-field {
    margin-bottom: 16px;
    position: relative;
  }
  .todo-checkbox-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--clp-text-secondary, #475569);
    cursor: pointer;
    font-weight: 500;
  }
  .todo-checkbox {
    width: 15px;
    height: 15px;
    accent-color: var(--clp-primary, #2563eb);
    cursor: pointer;
    margin: 0;
  }
  .todo-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary, #475569);
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    gap: 3px;
    margin-bottom: 6px;
  }
  .todo-required-star {
    color: #ef4444;
    font-weight: 700;
    margin-left: 1px;
  }
  .todo-input {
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
    transition: all 0.15s ease;
  }
  .todo-input:hover:not(:disabled) {
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .todo-input:focus {
    border-color: var(--clp-primary, #2563eb);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
  }
  .todo-input:disabled {
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-muted, #94a3b8);
    cursor: not-allowed;
    opacity: 0.8;
  }
  .todo-input::placeholder,
  .todo-textarea::placeholder {
    color: var(--clp-text-muted, #94a3b8);
  }
  [data-theme="dark"] .todo-input[type="date"],
  html[data-theme="dark"] .todo-input[type="date"] {
    color-scheme: dark;
  }
  .todo-textarea {
    width: 100%;
    min-height: 104px;
    padding: 10px 12px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px;
    font-size: 13px;
    font-family: inherit;
    line-height: 1.5;
    outline: none;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
    resize: vertical;
    transition: all 0.15s ease;
  }
  .todo-textarea:hover {
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .todo-textarea:focus {
    border-color: var(--clp-primary, #2563eb);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
  }
  .todo-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 16px;
  }
  .todo-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--clp-header-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 9px;
    max-height: 260px;
    overflow-y: auto;
    z-index: 100;
    box-shadow: var(--clp-card-elevated-shadow, 0 10px 25px -5px rgba(15, 23, 42, 0.12));
  }
  .todo-dropdown-search {
    margin: 8px;
    width: calc(100% - 16px);
    height: 34px;
    padding: 0 10px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px;
    font-size: 12.5px;
    font-family: inherit;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
    outline: none;
  }
  .todo-dropdown-search:focus {
    border-color: var(--clp-primary, #2563eb);
    box-shadow: 0 0 0 2px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
  }
  .todo-dropdown-item {
    padding: 9px 14px;
    cursor: pointer;
    font-size: 13px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    transition: background 0.15s ease;
    color: var(--clp-text-primary, #0f172a);
  }
  .todo-dropdown-item:last-child {
    border-bottom: none;
  }
  .todo-dropdown-item:hover {
    background: var(--clp-primary-tint, #eff6ff);
  }
  .todo-dropdown-item-title {
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
  }
  .todo-dropdown-item-sub {
    font-size: 11.5px;
    color: var(--clp-text-muted, #94a3b8);
    margin-top: 2px;
  }
  .todo-dropdown-empty {
    padding: 12px 14px;
    color: var(--clp-text-muted, #94a3b8);
    font-size: 12.5px;
  }
  .todo-modal-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    padding: 14px 24px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    position: sticky;
    bottom: 0;
    background: var(--clp-header-bg, #ffffff);
    z-index: 10;
  }
  .todo-btn-primary {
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
  .todo-btn-primary:hover {
    background-image: linear-gradient(135deg, #2563eb 0%, #1d4ed8 55%, #1e40af 100%);
    box-shadow: 0 3px 10px rgba(37, 99, 235, 0.35);
  }
  html[data-theme="dark"] .todo-btn-primary,
  [data-theme="dark"] .todo-btn-primary {
    background-color: #00a878;
    background-image: linear-gradient(135deg, #10b981 0%, #00a878 50%, #008f66 100%);
    border-color: rgba(255, 255, 255, 0.25);
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.3);
  }
  html[data-theme="dark"] .todo-btn-primary:hover,
  [data-theme="dark"] .todo-btn-primary:hover {
    background-image: linear-gradient(135deg, #00a878 0%, #008f66 60%, #047857 100%);
    box-shadow: 0 4px 12px rgba(0, 168, 120, 0.45);
  }
  @media (max-width: 640px) {
    .todo-modal-header { padding: 14px 16px; }
    .todo-modal-body { padding: 16px; }
    .todo-two-col { grid-template-columns: 1fr; gap: 14px; }
    .todo-modal-footer { padding: 12px 16px; }
  }
`;

export default function AddToDoModal({ onClose, onSubmit }) {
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
      const response = await fetch(`${API_BASE_URL}/user-groups/lookup`, {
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
    <>
      <style>{todoModalCss}</style>
      <div onClick={onClose} className="todo-modal-overlay">
        <div onClick={e => e.stopPropagation()} className="todo-modal-dialog">
          {/* Header */}
          <div className="todo-modal-header">
            <span className="todo-modal-title">Add to ToDo</span>
            <button
              type="button"
              onClick={onClose}
              className="todo-modal-close"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* body */}
          <div className="todo-modal-body">

            {/* Assign to me checkbox */}
            <div className="todo-field">
              <label className="todo-checkbox-label">
                <input
                  type="checkbox"
                  checked={assignToMe}
                  onChange={handleAssignToMeChange}
                  className="todo-checkbox"
                />
                Assign to me
              </label>
            </div>

            {/* Assigned To - Required */}
            <div className="todo-field">
              <label className="todo-label">
                Assign To <span className="todo-required-star">*</span>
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
                    className="todo-input"
                  />
                  {isUserDropdownOpen && !usersLoading && !assignToMe && (
                    <div ref={dropdownRef} className="todo-dropdown-menu">
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={userSearchTerm}
                        onChange={(e) => setUserSearchTerm(e.target.value)}
                        className="todo-dropdown-search"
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
                            className="todo-dropdown-item"
                          >
                            <div className="todo-dropdown-item-title">{user.email}</div>
                            <div className="todo-dropdown-item-sub">
                              {user.first_name} {user.last_name || ''} — {user.role || user.employee_type || 'User'}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="todo-dropdown-empty">
                          No users found matching &quot;{userSearchTerm}&quot;
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Assign To User Group */}
            <div className="todo-field">
              <label className="todo-label">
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
                    className="todo-input"
                  />
                  {isGroupDropdownOpen && !groupsLoading && (
                    <div ref={groupDropdownRef} className="todo-dropdown-menu">
                      <input
                        type="text"
                        placeholder="Search groups..."
                        value={groupSearchTerm}
                        onChange={(e) => setGroupSearchTerm(e.target.value)}
                        className="todo-dropdown-search"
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
                            className="todo-dropdown-item"
                          >
                            <div className="todo-dropdown-item-title">{group.name}</div>
                            <div className="todo-dropdown-item-sub">
                              {group.description || 'User Group'}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="todo-dropdown-empty">
                          No groups found matching &quot;{groupSearchTerm}&quot;
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Two column layout for Complete By and Priority */}
            <div className="todo-two-col">
              {/* Complete By - Date Picker */}
              <div>
                <label className="todo-label">
                  Complete By
                </label>
                <input
                  type="date"
                  value={completeBy}
                  onChange={(e) => setCompleteBy(e.target.value)}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  className="todo-input"
                  style={{ cursor: "pointer" }}
                />
              </div>

              {/* Priority - Dropdown */}
              <div>
                <label className="todo-label">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="todo-input"
                  style={{ cursor: "pointer" }}
                >
                  <option value="">Select priority...</option>
                  {priorityOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Comment - Text area */}
            <div>
              <label className="todo-label">
                Comment
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment..."
                className="todo-textarea"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="todo-modal-footer">
            <button
              type="button"
              onClick={handleSubmit}
              className="todo-btn-primary"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}

