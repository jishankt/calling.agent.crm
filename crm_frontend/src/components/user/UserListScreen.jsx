import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CreateUserModal from "./CreateUserModal";
import { API_BASE_URL } from "../../config";

const css = `
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body, #root {
    height: 100%;
    width: 100%;
  }

  Body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif;
    background: #f5f7fa;
    color: #1e293b;
    font-size: 14px;
  }

  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    overflow: hidden;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .top-bar {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 20px 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .page-title {
    font-size: 24px;
    font-weight: 600;
    color: #0f172a;
  }

  .top-bar-actions {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .btn {
    padding: 10px 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-family: inherit;
  }

  .btn-primary {
    background: #0f172a;
    color: white;
  }

  .btn-primary:hover {
    background: #1e293b;
  }

  .btn-secondary {
    background: white;
    border: 1px solid #cbd5e1;
    color: #475569;
  }

  .btn-secondary:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }

  .view-dropdown {
    padding: 10px 16px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    background: white;
    font-size: 14px;
    cursor: pointer;
  }

  .action-icons {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 8px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    color: #64748b;
  }

  .icon-btn:hover {
    background: #f1f5f9;
  }

  .filter-bar {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 16px 32px;
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }

  .filter-input-field {
    padding: 10px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    background: white;
    color: #1e293b;
    width: 140px;
  }

  .filter-input-field:focus {
    outline: none;
    border-color: #2490ef;
  }

  .filter-input-field::placeholder {
    color: #94a3b8;
  }

  .active-filter {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: #e8f4ff;
    border-radius: 20px;
    font-size: 14px;
    color: #2490ef;
    cursor: pointer;
    border: 1px solid #b3d9ff;
  }

  .sort-button {
    padding: 10px 16px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    background: white;
    font-size: 14px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    color: #475569;
  }

  .sort-button:hover {
    background: #f8fafc;
  }

  .table-container {
    flex: 1;
    overflow: auto;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    background: white;
  }

  .data-table th {
    text-align: left;
    padding: 14px 16px;
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
  }

  .data-table td {
    padding: 14px 16px;
    border-bottom: 1px solid #f1f5f9;
    font-size: 14px;
    color: #1e293b;
  }

  .data-table tr:hover td {
    background: #f8fafc;
  }

  .checkbox-cell {
    width: 40px;
    text-align: center;
  }

  .checkbox-cell input {
    width: 18px;
    height: 18px;
    cursor: pointer;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 500;
  }

  .status-active { background: #e6f9f0; color: #0f6e56; }
  .status-inactive { background: #fce8e6; color: #c5221f; }
  .status-suspended { background: #fff3e0; color: #e65100; }

  .row-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    justify-content: flex-end;
  }

  .time-elapsed {
    font-size: 13px;
    color: #94a3b8;
    min-width: 32px;
    text-align: right;
  }

  .comment-count {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    color: #94a3b8;
  }

  .favorite-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px 6px;
    display: inline-flex;
    align-items: center;
    color: #94a3b8;
  }

  .favorite-btn:hover { color: #ea4335; }
  .favorite-btn.active { color: #ea4335; }

  .delete-row-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px 8px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    color: #dc3545;
    transition: all 0.2s;
  }

  .delete-row-btn:hover {
    background: #fce8e6;
    color: #c5221f;
  }

  .row-count {
    font-size: 14px;
    color: #64748b;
  }

  .bulk-actions-bar {
    background: #e8f4ff;
    padding: 12px 32px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #e2e8f0;
    flex-shrink: 0;
  }

  .selected-count {
    font-size: 14px;
    font-weight: 500;
    color: #2490ef;
  }

  .bulk-action-buttons {
    display: flex;
    gap: 12px;
  }

  .user-card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: 20px;
    padding: 24px 32px;
    overflow-y: auto;
  }

  .user-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 20px;
    transition: all 0.2s;
    cursor: pointer;
  }

  .user-card:hover {
    box-shadow: 0 4px 6px rgba(0,0,0,0.07);
    transform: translateY(-2px);
  }

  .user-card-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 16px;
  }

  .user-avatar {
    width: 56px;
    height: 56px;
    background: #e8f4ff;
    color: #2490ef;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 22px;
  }

  .user-card-title h3 {
    font-size: 17px;
    font-weight: 600;
    margin-bottom: 4px;
    color: #0f172a;
  }

  .user-card-title p {
    font-size: 13px;
    color: #64748b;
  }

  .user-card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin: 16px 0;
  }

  .detail-item {
    font-size: 13px;
  }

  .detail-label {
    color: #64748b;
    margin-bottom: 4px;
    font-size: 12px;
    text-transform: uppercase;
  }

  .detail-value {
    font-weight: 500;
    color: #1e293b;
    font-size: 14px;
  }

  .user-card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 12px;
    border-top: 1px solid #e2e8f0;
    font-size: 12px;
    color: #64748b;
  }

  .kanban-board {
    display: flex;
    gap: 20px;
    padding: 24px 32px;
    overflow-x: auto;
    flex: 1;
    align-items: flex-start;
  }

  .kanban-column {
    min-width: 340px;
    background: #f1f5f9;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
  }

  .column-header {
    padding: 16px;
    background: white;
    border-radius: 12px 12px 0 0;
    border-bottom: 1px solid #e2e8f0;
    font-weight: 600;
    font-size: 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .column-count {
    background: #e2e8f0;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 13px;
  }

  .column-cards {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 200px;
  }

  .kanban-card {
    background: white;
    border-radius: 8px;
    padding: 14px;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    transition: all 0.2s;
  }

  .kanban-card:hover {
    border-color: #cbd5e1;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  }

  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .kanban-avatar {
    width: 40px;
    height: 40px;
    background: #e8f4ff;
    color: #2490ef;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 15px;
  }

  .kanban-delete-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    color: #dc3545;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
  }

  .kanban-delete-btn:hover {
    background: #fce8e6;
    color: #c5221f;
  }

  .kanban-title {
    font-weight: 600;
    font-size: 15px;
    margin-bottom: 4px;
  }

  .kanban-username {
    font-size: 12px;
    color: #64748b;
    margin-top: 4px;
  }

  .kanban-type {
    font-size: 13px;
    color: #475569;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid #e2e8f0;
  }

  .pagination {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 20px 32px;
    background: white;
    border-top: 1px solid #e2e8f0;
    flex-shrink: 0;
  }

  .page-btn {
    padding: 8px 14px;
    border: 1px solid #e2e8f0;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
  }

  .page-btn:hover { background: #f8fafc; }
  .page-btn.active { background: #2490ef; color: white; border-color: #2490ef; }
  .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }

  .spinner {
    border: 3px solid #e2e8f0;
    border-top: 3px solid #2490ef;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .success-toast {
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #34a853;
    color: white;
    padding: 14px 24px;
    border-radius: 8px;
    animation: slideIn 0.3s ease;
    z-index: 1000;
    font-size: 14px;
  }

  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }

  .empty-state {
    text-align: center;
    padding: 60px 32px;
    color: #64748b;
    font-size: 15px;
  }

  .empty-state p {
    margin-top: 8px;
    font-size: 14px;
    color: #94a3b8;
  }

  @media (max-width: 768px) {
    .filter-bar {
      padding: 16px;
    }
    
    .filter-input-field {
      width: 100%;
    }
    
    .user-card-grid {
      grid-template-columns: 1fr;
      padding: 16px;
    }
    
    .table-container {
      padding: 16px;
    }
  }
`;

const Icons = {
    refresh: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M23 4v6h-6M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
    ),
    more: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
        </svg>
    ),
};

const CommentIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
);

const HeartIcon = ({ filled }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "#ea4335" : "none"} stroke={filled ? "#ea4335" : "currentColor"} strokeWidth="2">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
);

const DeleteIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M10 11v5M14 11v5" />
    </svg>
);

export default function UserListScreen({ currentModule }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('table');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortField, setSortField] = useState('modified');
    const [sortDirection, setSortDirection] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [filters, setFilters] = useState({ id: '', full_name: '', user_type: '' });
    const [isFilterActive, setIsFilterActive] = useState(false);
    const [favorites, setFavorites] = useState({});
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Permission states
    const [currentUser, setCurrentUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const itemsPerPage = 20;
    const navigate = useNavigate();

    // Get current user info
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = JSON.parse(atob(token.split('.')[1]));
                setCurrentUser({
                    id: decoded.user_id,
                    email: decoded.sub,
                    role: decoded.role
                });
                setIsAdmin(decoded.role === 'super_admin' || decoded.role === 'admin' || decoded.role === 'Administrator' || decoded.role === 'System Admin');
            } catch (err) {
                console.error('Error decoding token:', err);
            }
        }
    }, []);

    const handleCreateUser = async (newUser) => {
        try {
            await fetchUsers();
            setIsCreateModalOpen(false);
            toast('User created successfully');
        } catch (err) {
            console.error('Error creating user:', err);
            setError(err.message);
        }
    };


    const fetchUsers = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');

            if (!token) {
                throw new Error("No token found. Please login again.");
            }

            const payload = JSON.parse(atob(token.split('.')[1]));
            const isSuperAdmin = payload.role === 'super_admin';

            const endpoint = isSuperAdmin
                ? `${API_BASE_URL}/admin/master/users`
                : `${API_BASE_URL}/users`;

            const response = await fetch(endpoint, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error(`Failed to fetch users: ${response.status}`);
            const result = await response.json();

            let rawUsers = [];
            if (isSuperAdmin) {
                rawUsers = result.data || result.users || result;
            } else {
                rawUsers = result.users || result.data || result;
            }

            if (!Array.isArray(rawUsers) && typeof rawUsers === 'object') {
                rawUsers = rawUsers.users || rawUsers.data || [];
            }

            let mappedUsers = Array.isArray(rawUsers) ? rawUsers.map(mapUser) : [];

            mappedUsers = mappedUsers.map((u, index) => {
                const schema = isSuperAdmin ? (rawUsers[index].company_schema || 'public') : 'tenant';
                return {
                    ...u,
                    company_schema: isSuperAdmin ? schema : null,

                    uniqueKey: `${schema}-${u.id}`
                };
            });
            const currentUserEmailInToken = payload.sub;
            const currentUserExists = mappedUsers.some(u => u.email === currentUserEmailInToken);
            const systemAdminExists = mappedUsers.some(u => u.email === "admin@example.com" || u.id === 0);
            if (!systemAdminExists && isAdmin && currentUserEmailInToken === 'admin') {
                const adminUser = {
                    id: 0,
                    uniqueKey: 'system-admin-0',
                    email: "admin@example.com",
                    full_name: "Admin User",
                    username: "admin",
                    user_type: "Super Admin",
                    role: "super_admin",
                    status: "Active",
                    modified: new Date().toISOString(),
                    modified_raw: Date.now(),
                    timeElapsed: "Just now",
                    commentCount: 0,
                };
                mappedUsers = [adminUser, ...mappedUsers];
            }

            if (!currentUserExists && currentUserEmailInToken !== 'admin') {
                const nameFromEmail = currentUserEmailInToken.split('@')[0]
                    .split(/[._]/)
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');
                const loggedInUser = {
                    id: payload.user_id || 'admin-01',
                    uniqueKey: `logged-in-${payload.user_id}`,
                    email: currentUserEmailInToken,
                    full_name: payload.name || nameFromEmail || "Admin User",
                    username: currentUserEmailInToken.split('@')[0],
                    user_type: "Admin",
                    role: "admin",
                    status: "Active",
                    modified: new Date().toISOString(),
                    modified_raw: Date.now(),
                    timeElapsed: "Just now",
                    commentCount: 0,
                };
                mappedUsers = [loggedInUser, ...mappedUsers];
            }

            setUsers(mappedUsers);
        } catch (err) {
            console.error('Error fetching users:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const mapUser = (raw) => {
        let modifiedDate = null;
        let timestamp = null;

        const possibleDateFields = [
            'updated_at', 'updatedAt', 'modified', 'modified_at',
            'last_modified', 'updated', 'last_updated', 'changed',
            'created_at', 'createdAt', 'creation', 'created'
        ];

        for (const field of possibleDateFields) {
            if (raw[field]) {
                modifiedDate = raw[field];
                break;
            }
        }

        if (modifiedDate) {
            try {
                const date = new Date(modifiedDate);
                if (!isNaN(date.getTime())) {
                    timestamp = date.getTime();
                }
            } catch (e) {
                console.warn('Date parsing error for:', modifiedDate);
            }
        }

        if (!timestamp) {
            timestamp = Date.now();
        }

        let userType = 'User';
        if (raw.role === 'admin' || raw.role === 'Administrator' || raw.role === 'super_admin') {
            userType = 'Admin';
        } else if (raw.role === 'manager') {
            userType = 'Manager';
        } else if (raw.employee_type) {
            userType = raw.employee_type;
        } else if (raw.user_type) {
            userType = raw.user_type;
        } else if (raw.role && raw.role !== 'user') {
            userType = raw.role;
        }

        return {
            id: raw.id || '',
            full_name: raw.full_name || `${raw.first_name || raw.firstName || ''} ${raw.last_name || raw.lastName || ''}`.trim(),
            username: raw.email || raw.username || '',
            email: raw.email || '',
            user_type: userType,
            role: raw.role || 'user',
            employee_type: raw.employee_type || '',
            status: raw.is_active === false || raw.status === 'Inactive' ? 'Inactive' : 'Active',
            modified: modifiedDate || new Date().toISOString(),
            modified_raw: timestamp,
            creation: raw.created_at || raw.createdAt || raw.creation,
            timeElapsed: calculateTimeElapsed(timestamp),
            commentCount: 0,
        };
    };

    const calculateTimeElapsed = (timestamp) => {
        if (!timestamp) return 'N/A';
        try {
            const now = Date.now();
            const diffMins = Math.floor((now - timestamp) / (1000 * 60));
            if (diffMins < 1) return 'Just now';
            if (diffMins < 60) return `${diffMins}m`;
            const diffHours = Math.floor(diffMins / 60);
            if (diffHours < 24) return `${diffHours}h`;
            const diffDays = Math.floor(diffHours / 24);
            if (diffDays < 7) return `${diffDays}d`;
            if (diffDays < 30) return `${Math.floor(diffDays / 7)}w`;
            return `${Math.floor(diffDays / 30)}mo`;
        } catch (e) {
            return 'N/A';
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedUsers(paginatedUsers.map(u => u.id));
            setShowBulkActions(true);
        } else {
            setSelectedUsers([]);
            setShowBulkActions(false);
        }
    };

    const handleSelectUser = (userId, e) => {
        e.stopPropagation();
        setSelectedUsers(prev => {
            const next = prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId];
            setShowBulkActions(next.length > 0);
            return next;
        });
    };

    const handleDeleteUser = async (userId, event) => {
        if (event) event.stopPropagation();

        // Prevent deleting virtual admin
        if (userId === 0 || userId === "0") {
            toast('Cannot delete the system admin user');
            return;
        }

        // Get current user info from token
        const token = localStorage.getItem('token');
        let currentUserId = null;
        let isAdmin = false;

        if (token) {
            try {
                const decoded = JSON.parse(atob(token.split('.')[1]));
                currentUserId = decoded.user_id;
                isAdmin = decoded.role === 'super_admin' || decoded.role === 'admin' || decoded.role === 'Administrator' || decoded.role === 'System Admin';
            } catch (err) {
                console.error('Error decoding token:', err);
            }
        }

        // Check if user is trying to delete themselves
        const isDeletingSelf = currentUserId === userId;

        // Regular users can only delete themselves
        if (!isAdmin && !isDeletingSelf) {
            toast('You can only delete your own account');
            return;
        }

        const confirmMessage = isDeletingSelf
            ? 'Are you sure you want to delete your own account? This action cannot be undone and you will be logged out.'
            : 'Are you sure you want to delete this user?';

        if (!window.confirm(confirmMessage)) return;

        setDeleteLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || `Failed to delete user: ${response.status}`);
            }

            // Remove user from list
            setUsers(prev => prev.filter(u => u.id !== userId));
            toast(isDeletingSelf ? 'Your account has been deleted' : 'User deleted successfully');

            // If user deleted themselves, logout and redirect to login
            if (isDeletingSelf) {
                localStorage.clear(); // Clear all tokens
                setTimeout(() => {
                    window.location.href = '/'; // Redirect to login page
                }, 2000);
            }
        } catch (err) {
            console.error('Error deleting user:', err);
            setError(err.message);
            toast(err.message);
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleBulkDelete = async () => {
        if (!window.confirm(`Delete ${selectedUsers.length} users?`)) return;
        setDeleteLoading(true);
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            for (const uid of selectedUsers) {
                // Skip virtual admin in bulk delete
                if (uid === 0) continue;
                await fetch(`${API_BASE_URL}/users/${uid}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
            }
            setUsers(prev => prev.filter(u => !selectedUsers.includes(u.id)));
            setSelectedUsers([]);
            setShowBulkActions(false);
            toast(`${selectedUsers.length} users deleted successfully`);
        } catch (err) {
            setError(err.message);
        } finally {
            setDeleteLoading(false);
        }
    };

    const toast = (msg) => {
        setSuccessMessage(msg);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        const next = { ...filters, [name]: value };
        setFilters(next);
        setIsFilterActive(Object.values(next).some(v => v !== ''));
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setFilters({ id: '', full_name: '', user_type: '' });
        setSearchTerm('');
        setIsFilterActive(false);
        setCurrentPage(1);
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const toggleFavorite = (userId, e) => {
        e.stopPropagation();
        setFavorites(prev => ({ ...prev, [userId]: !prev[userId] }));
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Active': return 'status-active';
            case 'Inactive': return 'status-inactive';
            case 'Suspended': return 'status-suspended';
            default: return 'status-active';
        }
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch = searchTerm === '' ||
            u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesId = filters.id === '' ||
            u.id?.toString().toLowerCase().includes(filters.id.toLowerCase()) ||
            u.email?.toLowerCase().includes(filters.id.toLowerCase());
        const matchesName = filters.full_name === '' || u.full_name?.toLowerCase().includes(filters.full_name.toLowerCase());
        const matchesType = filters.user_type === '' || u.user_type?.toLowerCase().includes(filters.user_type.toLowerCase());
        return matchesSearch && matchesId && matchesName && matchesType;
    });

    const sortedUsers = [...filteredUsers].sort((a, b) => {
        if (sortField === 'modified') {
            const aTime = a.modified_raw || 0;
            const bTime = b.modified_raw || 0;
            return sortDirection === 'asc' ? aTime - bTime : bTime - aTime;
        } else if (sortField === 'full_name') {
            const aVal = (a.full_name || '').toLowerCase();
            const bVal = (b.full_name || '').toLowerCase();
            return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        } else if (sortField === 'user_type') {
            const aVal = (a.user_type || '').toLowerCase();
            const bVal = (b.user_type || '').toLowerCase();
            return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        } else if (sortField === 'id') {
            const aVal = parseInt(a.id) || 0;
            const bVal = parseInt(b.id) || 0;
            return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
        } else if (sortField === 'status') {
            const aVal = (a.status || '').toLowerCase();
            const bVal = (b.status || '').toLowerCase();
            return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        return 0;
    });

    const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
    const paginatedUsers = sortedUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const activeFilterCount = Object.values(filters).filter(Boolean).length;

    const kanbanColumns = {
        'Active': paginatedUsers.filter(u => u.status === 'Active'),
        'Inactive': paginatedUsers.filter(u => u.status === 'Inactive'),
        'Suspended': paginatedUsers.filter(u => u.status === 'Suspended'),
    };

    // Check if user can delete a specific user
    const canDeleteUser = (userId) => {
        if (userId === 0) return false; // Cannot delete virtual admin
        if (isAdmin) return true; // Admin can delete anyone
        return currentUser?.id === userId; // Regular users can only delete themselves
    };

    if (loading) {
        return (
            <>
                <style>{css}</style>
                <div className="app-container">
                                        <div className="main-content">
                        <div className="loading-container"><div className="spinner" /></div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
                
                <div className="main-content">
                    <div className="top-bar">
                        <h2 className="page-title">Users</h2>
                        <div className="top-bar-actions">
                            <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                                <option value="kanban">Kanban View</option>
                            </select>
                            <div className="action-icons">
                                <button className="icon-btn" onClick={fetchUsers} title="Refresh">
                                    {Icons.refresh}
                                </button>
                                <button className="icon-btn" title="More Actions">
                                    {Icons.more}
                                </button>
                            </div>
                            {isAdmin && (
                                <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>
                                    + Add User
                                </button>
                            )}
                        </div>
                    </div>

                    {showBulkActions && viewMode === 'table' && (
                        <div className="bulk-actions-bar">
                            <span className="selected-count">{selectedUsers.length} users selected</span>
                            <div className="bulk-action-buttons">
                                <button className="btn btn-secondary" onClick={handleBulkDelete} disabled={deleteLoading}>
                                    Delete Selected
                                </button>
                                <button className="btn btn-secondary" onClick={() => { setSelectedUsers([]); setShowBulkActions(false); }}>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="filter-bar">
                        <input
                            type="text"
                            name="id"
                            className="filter-input-field"
                            placeholder="ID or Email"
                            value={filters.id}
                            onChange={handleFilterChange}
                        />
                        <input
                            type="text"
                            name="full_name"
                            className="filter-input-field"
                            placeholder="Full Name"
                            value={filters.full_name}
                            onChange={handleFilterChange}
                        />
                        <input
                            type="text"
                            name="user_type"
                            className="filter-input-field"
                            placeholder="User Type"
                            value={filters.user_type}
                            onChange={handleFilterChange}
                            list="userTypes"
                        />
                        <datalist id="userTypes">
                            <option value="Admin" />
                            <option value="Manager" />
                            <option value="User" />
                            <option value="Full-time" />
                            <option value="Part-time" />
                            <option value="Contract" />
                            <option value="Intern" />
                        </datalist>

                        {isFilterActive && (
                            <span className="active-filter" onClick={clearFilters}>
                                Filters {activeFilterCount} ?
                            </span>
                        )}

                        <button className="sort-button" onClick={() => handleSort('modified')}>
                            ? Last Updated
                            {sortField === 'modified' && (sortDirection === 'asc' ? ' ?' : ' ?')}
                        </button>
                    </div>

                    {viewMode === 'table' && (
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        {isAdmin && (
                                            <th className="checkbox-cell">
                                                <input
                                                    type="checkbox"
                                                    onChange={handleSelectAll}
                                                    checked={paginatedUsers.length > 0 && selectedUsers.length === paginatedUsers.length}
                                                />
                                            </th>
                                        )}
                                        <th onClick={() => handleSort('full_name')} style={{ cursor: 'pointer' }}>
                                            Full Name {sortField === 'full_name' && (sortDirection === 'asc' ? '?' : '?')}
                                        </th>
                                        <th onClick={() => handleSort('status')} style={{ cursor: 'pointer' }}>
                                            Status {sortField === 'status' && (sortDirection === 'asc' ? '?' : '?')}
                                        </th>
                                        <th onClick={() => handleSort('user_type')} style={{ cursor: 'pointer' }}>
                                            User Type {sortField === 'user_type' && (sortDirection === 'asc' ? '?' : '?')}
                                        </th>
                                        <th onClick={() => handleSort('id')} style={{ cursor: 'pointer' }}>
                                            ID / Email {sortField === 'id' && (sortDirection === 'asc' ? '?' : '?')}
                                        </th>
                                        <th onClick={() => handleSort('modified')} style={{ cursor: 'pointer' }}>
                                            Last Updated {sortField === 'modified' && (sortDirection === 'asc' ? '?' : '?')}
                                        </th>
                                        <th style={{ textAlign: 'right' }}>
                                            <span className="row-count">{filteredUsers.length} of {users.length}</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan="7">
                                                <div className="empty-state">
                                                    No users found
                                                    <p>Try adjusting your filters or add a new user.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedUsers.map((user) => (
                                            <tr key={user.uniqueKey}>
                                                {isAdmin && (
                                                    <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedUsers.includes(user.id)}
                                                            onChange={(e) => handleSelectUser(user.id, e)}
                                                        />
                                                    </td>
                                                )}
                                                <td onClick={() => navigate(`/users/${user.id}`)} style={{ cursor: 'pointer', fontWeight: 500 }}>
                                                    {user.full_name}
                                                </td>
                                                <td onClick={() => navigate(`/users/${user.id}`)}>
                                                    <span className={`status-badge ${getStatusClass(user.status)}`}>
                                                        {user.status}
                                                    </span>
                                                </td>
                                                <td onClick={() => navigate(`/users/${user.id}`)}>
                                                    {user.user_type}
                                                </td>
                                                <td onClick={() => navigate(`/users/${user.id}`)} style={{ color: '#64748b' }}>
                                                    {user.email || user.id}
                                                </td>
                                                <td onClick={() => navigate(`/users/${user.id}`)} style={{ color: '#64748b', fontSize: '13px' }}>
                                                    {user.modified ? new Date(user.modified).toLocaleDateString() : '—'}
                                                </td>
                                                <td onClick={(e) => e.stopPropagation()}>
                                                    <div className="row-meta">
                                                        <span className="time-elapsed">{user.timeElapsed}</span>
                                                        <span className="comment-count">
                                                            <CommentIcon /> {user.commentCount}
                                                        </span>
                                                        <button
                                                            className={`favorite-btn ${favorites[user.id] ? 'active' : ''}`}
                                                            onClick={(e) => toggleFavorite(user.id, e)}
                                                            title="Favorite"
                                                        >
                                                            <HeartIcon filled={!!favorites[user.id]} />
                                                        </button>
                                                        {canDeleteUser(user.id) && (
                                                            <button
                                                                className="delete-row-btn"
                                                                onClick={(e) => handleDeleteUser(user.id, e)}
                                                                disabled={deleteLoading}
                                                                title="Delete user"
                                                            >
                                                                <DeleteIcon />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

                            {totalPages > 1 && (
                                <div className="pagination">
                                    <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                                        Previous
                                    </button>
                                    {[...Array(totalPages)].map((_, i) => (
                                        <button
                                            key={i}
                                            className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                            onClick={() => setCurrentPage(i + 1)}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                    <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {viewMode === 'card' && (
                        <div className="user-card-grid">
                            {paginatedUsers.map((user) => (
                                <div key={user.id} className="user-card" onClick={() => navigate(`/users/${user.id}`)}>
                                    <div className="user-card-header">
                                        <div className="user-avatar">{user.full_name?.charAt(0) || 'U'}</div>
                                        <div className="user-card-title">
                                            <h3>{user.full_name}</h3>
                                            <p>@{user.username}</p>
                                        </div>
                                    </div>
                                    <div className="user-card-details">
                                        <div className="detail-item">
                                            <div className="detail-label">Email</div>
                                            <div className="detail-value">{user.email}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">User Type</div>
                                            <div className="detail-value">{user.user_type}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Status</div>
                                            <div className="detail-value">
                                                <span className={`status-badge ${getStatusClass(user.status)}`}>{user.status}</span>
                                            </div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Last Active</div>
                                            <div className="detail-value">{user.timeElapsed}</div>
                                        </div>
                                    </div>
                                    <div className="user-card-footer">
                                        <span>ID: {user.id}</span>
                                        {canDeleteUser(user.id) && (
                                            <button
                                                className="delete-row-btn"
                                                onClick={(e) => handleDeleteUser(user.id, e)}
                                                disabled={deleteLoading}
                                                title="Delete user"
                                            >
                                                <DeleteIcon />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {totalPages > 1 && (
                                <div className="pagination" style={{ gridColumn: '1 / -1' }}>
                                    <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                                        Previous
                                    </button>
                                    {[...Array(totalPages)].map((_, i) => (
                                        <button
                                            key={i}
                                            className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                            onClick={() => setCurrentPage(i + 1)}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                    <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {viewMode === 'kanban' && (
                        <div className="kanban-board">
                            {Object.entries(kanbanColumns).map(([status, statusUsers]) => (
                                statusUsers.length > 0 && (
                                    <div key={status} className="kanban-column">
                                        <div className="column-header">
                                            <span>{status}</span>
                                            <span className="column-count">{statusUsers.length}</span>
                                        </div>
                                        <div className="column-cards">
                                            {statusUsers.map(user => (
                                                <div key={user.id} className="kanban-card" onClick={() => navigate(`/users/${user.id}`)}>
                                                    <div className="kanban-card-header">
                                                        <div className="kanban-avatar">{user.full_name?.charAt(0) || 'U'}</div>
                                                        {canDeleteUser(user.id) && (
                                                            <button
                                                                className="kanban-delete-btn"
                                                                onClick={(e) => handleDeleteUser(user.id, e)}
                                                                disabled={deleteLoading}
                                                                title="Delete user"
                                                            >
                                                                <DeleteIcon />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="kanban-title">{user.full_name}</div>
                                                    <div className="kanban-username">@{user.username}</div>
                                                    <div className="kanban-type">{user.user_type}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <CreateUserModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateUser}
                isEditing={false}
            />

            {showSuccess && (
                <div className="success-toast">{successMessage}</div>
            )}
        </>
    );
}

