
import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import RolePermissionModal from "../rolePermissions/RolePermissionModal";
import RecordSidebar from "../common/RecordSidebar";
import { MessageSquare, Star, ArrowRight, AlertCircle, Eye } from "lucide-react";

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
);

const COUNTRIES = [
    { name: "India", code: "IN", dial_code: "+91" },
    { name: "United States", code: "US", dial_code: "+1" },
    { name: "United Kingdom", code: "GB", dial_code: "+44" },
    { name: "United Arab Emirates", code: "AE", dial_code: "+971" },
    { name: "Saudi Arabia", code: "SA", dial_code: "+966" },
    { name: "Qatar", code: "QA", dial_code: "+974" },
    { name: "Oman", code: "OM", dial_code: "+968" },
    { name: "Kuwait", code: "KW", dial_code: "+965" },
    { name: "Bahrain", code: "BH", dial_code: "+973" },
    { name: "Canada", code: "CA", dial_code: "+1" },
    { name: "Australia", code: "AU", dial_code: "+61" },
    { name: "Singapore", code: "SG", dial_code: "+65" },
    { name: "Malaysia", code: "MY", dial_code: "+60" },
    { name: "Germany", code: "DE", dial_code: "+49" },
    { name: "France", code: "FR", dial_code: "+33" },
    { name: "Italy", code: "IT", dial_code: "+39" },
    { name: "Spain", code: "ES", dial_code: "+34" },
    { name: "Netherlands", code: "NL", dial_code: "+31" },
    { name: "New Zealand", code: "NZ", dial_code: "+64" },
    { name: "South Africa", code: "ZA", dial_code: "+27" },
    { name: "Sri Lanka", code: "LK", dial_code: "+94" },
    { name: "Pakistan", code: "PK", dial_code: "+92" },
    { name: "Bangladesh", code: "BD", dial_code: "+880" },
    { name: "Nepal", code: "NP", dial_code: "+977" },
    { name: "Maldives", code: "MV", dial_code: "+960" },
];


const css = `
  * { margin: 0; padding: 0; box-sizing: border-box; }

  Body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: #f5f7fa;
    color: #1e293b;
  }

  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #f5f7fa;
  }

  .top-bar {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 52px;
    flex-shrink: 0;
  }

  .breadcrumb {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: #64748b;
  }

  .breadcrumb a {
    color: #64748b;
    text-decoration: none;
    cursor: pointer;
  }

  .breadcrumb a:hover { color: #2490ef; }

  .breadcrumb-sep { color: #cbd5e1; }

  .breadcrumb-current { color: #1e293b; font-weight: 500; }

  .top-bar-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .action-btn {
    padding: 6px 14px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    border: 1px solid #e2e8f0;
    background: white;
    color: #475569;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.15s;
  }

  .action-btn:hover { background: #f8fafc; border-color: #cbd5e1; }

  .action-btn.primary {
    background: #1e293b;
    color: white;
    border-color: #1e293b;
  }

  .action-btn.primary:hover { background: #0f172a; }

  .action-btn.danger { color: #dc3545; }
  .action-btn.danger:hover { background: #fef2f2; border-color: #fecaca; }

  .nav-arrows {
    display: flex;
    gap: 2px;
  }

  .arrow-btn {
    width: 28px;
    height: 28px;
    border: 1px solid #e2e8f0;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    font-size: 14px;
    transition: all 0.15s;
  }

  .arrow-btn:hover { background: #f8fafc; }

  .page-body {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    gap: 20px;
    align-items: flex-start;
  }

  .left-panel {
    width: 220px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .avatar-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .avatar-circle {
    width: 90px;
    height: 90px;
    border-radius: 50%;
    background: #e8f4ff;
    color: #2490ef;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36px;
    font-weight: 600;
    border: 3px solid #dbeafe;
  }

  .avatar-name {
    font-size: 16px;
    font-weight: 600;
    color: #0f172a;
    text-align: center;
  }

  .avatar-role {
    font-size: 13px;
    color: #64748b;
    text-align: center;
  }

  .meta-panel {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    overflow: hidden;
  }

  .meta-item {
    padding: 10px 14px;
    border-bottom: 1px solid #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    transition: background 0.15s;
    font-size: 13px;
    color: #475569;
  }

  .meta-item:last-child { border-bottom: none; }
  .meta-item:hover { background: #f8fafc; }

  .meta-item-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #475569;
  }

  .meta-add {
    color: #94a3b8;
    font-size: 18px;
    font-weight: 300;
  }

  .activity-panel {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 14px;
  }

  .activity-panel p {
    font-size: 13px;
    color: #64748b;
    line-height: 1.6;
  }

  .user-icon-small {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #2490ef;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .activity-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 0;
    border-bottom: 1px solid #f1f5f9;
  }

  .activity-row:last-child { border-bottom: none; }

  .stats-row {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 13px;
    color: #94a3b8;
    padding: 4px 0;
  }

  .right-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .detail-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    overflow: hidden;
  }

  .status-bar {
    padding: 12px 24px;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .status-checkbox {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 500;
    color: #1e293b;
    cursor: pointer;
  }

  .status-checkbox input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: #2490ef;
    cursor: pointer;
  }

  .tab-bar {
    display: flex;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 24px;
    background: white;
  }

  .tab {
    padding: 12px 16px;
    font-size: 14px;
    font-weight: 500;
    color: #64748b;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    transition: all 0.15s;
    white-space: nowrap;
  }

  .tab:hover { color: #1e293b; }

  .tab.active {
    color: #2490ef;
    border-bottom-color: #2490ef;
  }

  .tab-content {
    padding: 24px;
  }

  .form-section {
    margin-bottom: 28px;
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #0f172a;
    margin-bottom: 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid #e2e8f0;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .form-group.span-2 { grid-column: span 2; }
  .form-group.span-3 { grid-column: span 3; }

  .form-label {
    font-size: 13px;
    font-weight: 500;
    color: #64748b;
  }

  .form-label.required::after {
    content: ' *';
    color: #dc3545;
  }

  .form-input, .form-select {
    padding: 10px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;
    font-family: inherit;
    background: white;
    color: #1e293b;
    transition: all 0.15s;
  }

  .form-input:focus, .form-select:focus {
    outline: none;
    border-color: #2490ef;
    box-shadow: 0 0 0 3px rgba(36, 144, 239, 0.1);
  }

  .form-input[readonly] {
    background: #f8fafc;
    color: #64748b;
    cursor: not-allowed;
    border-color: #e2e8f0;
  }

  select:disabled {
    background: #f8fafc;
    color: #64748b;
    cursor: not-allowed;
  }

  .comments-section {
    padding: 24px;
    border-top: 1px solid #e2e8f0;
  }

  .comments-title {
    font-size: 16px;
    font-weight: 600;
    color: #0f172a;
    margin-bottom: 16px;
  }

  .comment-input-row {
    display: flex;
    gap: 10px;
    align-items: flex-start;
  }

  .comment-input {
    flex: 1;
    padding: 12px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 14px;
    font-family: inherit;
    color: #94a3b8;
    cursor: pointer;
    background: #f8fafc;
  }

  .comment-input:focus {
    outline: none;
    border-color: #2490ef;
    background: white;
    color: #1e293b;
  }

  .activity-section {
    padding: 24px;
    border-top: 1px solid #e2e8f0;
  }

  .activity-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .activity-title {
    font-size: 16px;
    font-weight: 600;
    color: #0f172a;
  }

  .activity-item {
    display: flex;
    gap: 10px;
    padding: 8px 0;
    font-size: 14px;
    color: #475569;
    border-bottom: 1px solid #f1f5f9;
  }

  .activity-item:last-child { border-bottom: none; }

  .activity-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #cbd5e1;
    margin-top: 6px;
    flex-shrink: 0;
  }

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
    width: 36px;
    height: 36px;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .error-banner {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #c5221f;
    padding: 12px 16px;
    border-radius: 8px;
    font-size: 14px;
    margin-bottom: 16px;
  }

  .warning-banner {
    background: #fff3e0;
    border: 1px solid #ffd699;
    color: #e65100;
    padding: 12px 16px;
    border-radius: 8px;
    font-size: 14px;
    margin-bottom: 16px;
  }

  .success-toast {
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #34a853;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 14px;
    z-index: 1000;
    animation: slideIn 0.3s ease;
  }

  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }

  .badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
  }

  .badge-active { background: #e6f9f0; color: #0f6e56; }
  .badge-inactive { background: #fce8e6; color: #c5221f; }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes scaleIn {
    from { transform: scale(0.95); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }
`;

const TABS = ['User Details', 'Roles & Permissions', 'More Information', 'Settings', 'Connections'];

// Professional SVG Icons
const PrinterIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
        <path d="M6 14h12v8H6z" />
    </svg>
);

const MoreIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
    </svg>
);

const BackIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
);

const EmailIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
    </svg>
);

const PhoneIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
);

const LocationIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
    </svg>
);

const CalendarIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);

const UserIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
);

const TagIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
);

const ShareIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
        <polyline points="16 6 12 2 8 6" />
        <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
);

const AttachmentIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
);

export default function UserDetailPage({ currentModule }) {
    const { userId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [showPasswordPromptModal, setShowPasswordPromptModal] = useState(false);

    useEffect(() => {
        if (location.state?.showPasswordPrompt) {
            setShowPasswordPromptModal(true);
            // Clear location.state so it doesn't trigger again on page refreshes
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state, navigate, location.pathname]);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeTab, setActiveTab] = useState('User Details');
    const [formData, setFormData] = useState({});
    const [comment, setComment] = useState('');
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });
    const [logoutAllDevices, setLogoutAllDevices] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [selectedPermissionRole, setSelectedPermissionRole] = useState(null);
    const [showAppPassword, setShowAppPassword] = useState(false);

    // Permission states
    const [currentUser, setCurrentUser] = useState(null);
    const [canEdit, setCanEdit] = useState(false);
    const [canEditRoles, setCanEditRoles] = useState(false);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [ownerOptions, setOwnerOptions] = useState([]);

    const [availableRoles] = useState([
        { value: "user", label: "User", description: "Basic access" },
        { value: "sales_manager", label: "Sales Manager", description: "Can manage leads & opportunities" },
        { value: "support_agent", label: "Support Agent", description: "Can view and update tickets" },
        { value: "admin", label: "Admin", description: "Full access except system settings" },
        { value: "Administrator", label: "Administrator", description: "All system privileges" },
    ]);

    const token = () => localStorage.getItem('token') || localStorage.getItem('access_token');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Get current user info and check permissions
    useEffect(() => {
        const getCurrentUser = async () => {
            try {
                const tokenStr = localStorage.getItem('token');
                if (tokenStr) {
                    const decoded = JSON.parse(atob(tokenStr.split('.')[1]));
                    setCurrentUser({
                        id: decoded.user_id,
                        email: decoded.sub,
                        role: decoded.role
                    });

                    const isAdminUser = decoded.role === 'super_admin' || decoded.role === 'admin' || decoded.role === 'Administrator' || decoded.role === 'System Admin';
                    const isEditingAdmin = userId === "0";

                    // Fallback to true if editing admin, or if role is admin
                    if (isEditingAdmin && decoded.sub === "admin") {
                        setCanEdit(true);
                    } else if (isAdminUser && !isEditingAdmin) {
                        setCanEdit(true);
                    } else if (userId === "0") {
                        setCanEdit(false);
                    }

                    setCanEditRoles(isAdminUser);
                }
            } catch (err) {
                console.error('Error getting current user:', err);
            }
        };
        getCurrentUser();
    }, [userId]);

    useEffect(() => {
        fetchUser();
    }, [userId]);

    const fetchUser = async () => {
        setLoading(true);
        setError("");
        try {
            // Handle virtual admin user (ID 0)
            if (userId === "0") {
                setUser({
                    id: 0,
                    email: "admin@example.com",
                    first_name: "Admin",
                    last_name: "User",
                    role: "super_admin",
                    roles: ["super_admin"],
                });
                setFormData({
                    email: "admin@example.com",
                    first_name: "Admin",
                    middle_name: "",
                    last_name: "User",
                    full_name: "Admin User",
                    language: "English",
                    timezone: "Asia/Kolkata",
                    gender: "",
                    phone: "",
                    mobile: "9999999999",
                    birth_date: "",
                    location: "",
                    country: "",
                    role: "super_admin",
                    designation: "System Administrator",
                    employee_type: "Full-time",
                    is_active: true,
                });
                setLoading(false);
                return;
            }

            // Fetch regular user from API
            const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
                headers: { Authorization: `Bearer ${token()}` },
            });
            if (!res.ok) throw new Error(`Failed to load user: ${res.status}`);
            const data = await res.json();
            const u = data.user || data;

            setUser(u);
            setFormData({
                email: u.email || "",
                first_name: u.first_name || "",
                middle_name: u.middle_name || "",
                last_name: u.last_name || "",
                full_name:
                    u.full_name || `${u.first_name || ""} ${u.last_name || ""}`.trim(),
                language: u.language || "English",
                timezone: u.timezone || "Asia/Kolkata",
                gender: u.gender || "",
                phone: u.phone || "",
                mobile: u.mobile || "",
                birth_date: u.birth_date || "",
                location: u.location || "",
                country: u.country || "",
                region: u.region || "",

                role: u.role || "user",
                roles: u.roles || (u.role ? [u.role] : ["user"]),
                designation: u.designation || u.position || "",
                position: u.position || "",
                employee_type: u.employee_type || "",
                is_active: u.is_active !== false,
                assigned_to: u.assigned_to || "",
                tags: u.tags || "",
            });

            // Set canEdit Dynamically based on actual loaded user email
            const tokenStr = localStorage.getItem("token");
            if (tokenStr) {
                const decoded = JSON.parse(atob(tokenStr.split(".")[1]));
                const isAdminUser =
                    decoded.role === "super_admin" ||
                    decoded.role === "admin" ||
                    decoded.role === "Administrator" ||
                    decoded.role === "System Admin";
                const isOwnProfile = decoded.sub === u.email;

                if (isOwnProfile) {
                    setCanEdit(true);
                } else if (isAdminUser) {
                    setCanEdit(true);
                } else {
                    setCanEdit(false);
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/users`, {
                    headers: { 'Authorization': `Bearer ${token()}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setOwnerOptions(data.users || data || []);
                }
            } catch (err) {
                console.error("Error fetching users:", err);
            }
        };
        fetchUsers();
    }, []);

    const toggleRole = (roleValue) => {
        if (!canEditRoles) return; // ? was canEdit
        setSelectedRoles(prev =>
            prev.includes(roleValue)
                ? prev.filter(r => r !== roleValue)
                : [...prev, roleValue]
        );
    };

    // Load existing role when user loads
    useEffect(() => {
        if (formData.roles && formData.roles.length > 0) {
            setSelectedRoles(formData.roles);
        } else if (formData.role) {
            setSelectedRoles([formData.role]);
        }
    }, [formData.role, formData.roles]);

    const handleChange = (e) => {
        if (!canEdit) return;
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
            ...(name === 'first_name' || name === 'last_name' ? {
                full_name: name === 'first_name'
                    ? `${value} ${prev.last_name || ''}`.trim()
                    : `${prev.first_name || ''} ${value}`.trim()
            } : {})
        }));
    };

    const handleCountryChange = (e) => {
        if (!canEdit) return;
        const selectedCountryName = e.target.value;
        const selectedCountryObj = COUNTRIES.find(c => c.name === selectedCountryName);

        setFormData(prev => {
            let updatedMobile = prev.mobile || "";
            if (selectedCountryObj) {
                const newDialCode = selectedCountryObj.dial_code;

                // Find if old country has a dial code
                const oldCountryObj = COUNTRIES.find(c => c.name === prev.country);
                if (oldCountryObj) {
                    const oldDialCode = oldCountryObj.dial_code;
                    if (updatedMobile.startsWith(oldDialCode)) {
                        // Replace old dial code with new dial code
                        updatedMobile = newDialCode + updatedMobile.slice(oldDialCode.length);
                    } else {
                        if (!updatedMobile || updatedMobile.trim() === "" || updatedMobile === oldDialCode) {
                            updatedMobile = newDialCode;
                        } else {
                            updatedMobile = newDialCode + " " + updatedMobile.replace(/^\+?\d+\s*/, "");
                        }
                    }
                } else {
                    if (!updatedMobile || updatedMobile.trim() === "") {
                        updatedMobile = newDialCode;
                    } else if (!updatedMobile.startsWith("+")) {
                        updatedMobile = newDialCode + " " + updatedMobile;
                    }
                }
            }

            return {
                ...prev,
                country: selectedCountryName,
                mobile: updatedMobile
            };
        });
    };

    const handleSave = async () => {
        if (!canEdit) {
            setError("You don't have permission to edit this user");
            return;
        }
        setSaving(true);
        setError("");
        try {
            const payload = {
                firstName: formData.first_name,
                lastName: formData.last_name ? formData.last_name : null,
                middleName: formData.middle_name,
                email: formData.email,
                mobile: formData.mobile,
                phone: formData.phone,
                gender: formData.gender,
                birth_date: formData.birth_date,
                location: formData.location,
                country: formData.country,
                region: formData.region,
                designation: formData.designation,
                employee_type: formData.employee_type,
                language: formData.language,
                timezone: formData.timezone,
                app_password: formData.appPassword,
                assigned_to: formData.assigned_to,
                tags: formData.tags,
            };

            // Only send role if current user is admin
            if (canEditRoles) {
                payload.roles = selectedRoles;
                payload.role = selectedRoles[0] || formData.role;
            }

            const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token()}`,
                },
                body: JSON.stringify(payload),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Failed to save");
            }
            setSuccess("User updated successfully");
            setTimeout(() => setSuccess(""), 3000);
            fetchUser();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
        setPasswordError('');
        setPasswordSuccess('');
    };

    const validatePassword = () => {
        if (!passwordData.new_password) {
            setPasswordError('New password is required');
            return false;
        }
        if (passwordData.new_password.length < 6) {
            setPasswordError('New password must be at least 6 characters');
            return false;
        }
        if (passwordData.new_password !== passwordData.confirm_password) {
            setPasswordError('New passwords do not match');
            return false;
        }
        return true;
    };

    const handleUpdatePassword = async () => {
        if (!validatePassword()) return;

        setChangingPassword(true);
        setPasswordError('');
        setPasswordSuccess('');

        try {
            const res = await fetch(`${API_BASE_URL}/users/${userId}/change-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token()}`
                },
                body: JSON.stringify({
                    current_password: passwordData.current_password,
                    new_password: passwordData.new_password,
                    logout_all_devices: logoutAllDevices
                })
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Failed to change password');
            }

            setPasswordSuccess('Password changed successfully!');
            setPasswordData({
                current_password: '',
                new_password: '',
                confirm_password: ''
            });
            setShowChangePassword(false);
            setLogoutAllDevices(false);

            if (logoutAllDevices) {
                localStorage.clear();
                setTimeout(() => {
                    navigate('/');
                }, 2000);
            }

            setTimeout(() => setPasswordSuccess(''), 3000);
        } catch (err) {
            setPasswordError(err.message);
        } finally {
            setChangingPassword(false);
        }
    };

    const initials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    };

    const timeAgo = (dateStr) => {
        if (!dateStr) return '';
        const diff = Date.now() - new Date(dateStr).getTime();
        const days = Math.floor(diff / 86400000);
        const months = Math.floor(days / 30);
        if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
        if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
        return 'today';
    };

    if (loading) return (
        <>
            <style>{css}</style>
            <div className="loading-container"><div className="spinner" /></div>
        </>
    );

    return (
        <>
            <style>{css}</style>
            <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f7fa' }}>
                {/* Top bar */}
                <div className="top-bar">
                    <div className="breadcrumb">
                        <span onClick={() => navigate('/users')} style={{ cursor: 'pointer', color: '#2490ef' }}>User</span>
                        <span className="breadcrumb-sep">—</span>
                        <span className="breadcrumb-current">{formData.email}</span>
                    </div>
                    <div className="top-bar-actions">
                        <button className="action-btn" onClick={() => navigate('/users')}>
                            <BackIcon /> Back
                        </button>
                        <div className="nav-arrows">
                            <button className="arrow-btn">—</button>
                            <button className="arrow-btn">—</button>
                        </div>
                        <button className="action-btn"><PrinterIcon /></button>
                        <button className="action-btn"><MoreIcon /></button>
                        {canEdit && (
                            <button className="action-btn primary" onClick={handleSave} disabled={saving}>
                                {saving ? 'Saving...' : 'Save'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Page Body */}
                <div className="page-body">
                    {/* Left panel */}
                    <div className="left-panel">
                        <div className="avatar-card">
                            <div className="avatar-circle">
                                {initials(formData.full_name || `${formData.first_name} ${formData.last_name}`)}
                            </div>
                            <div className="avatar-name">
                                {formData.full_name || `${formData.first_name} ${formData.last_name}`.trim() || 'Unknown'}
                            </div>
                            <div className="avatar-role">{formData.role}</div>
                            <span className={`badge ${formData.is_active ? 'badge-active' : 'badge-inactive'}`}>
                                {formData.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>

                        <RecordSidebar
                            doctype="users"
                            docId={userId}
                            assignedTo={formData.assigned_to || ""}
                            onAssignedTo={(email) => setFormData(prev => ({ ...prev, assigned_to: email }))}
                            ownerOptions={ownerOptions}
                            tags={formData.tags || ""}
                            onTagsChange={(newTags) => setFormData(prev => ({ ...prev, tags: newTags }))}
                            sharedWith={[]}
                        />

                        <div className="activity-panel">
                            <div className="stats-row">
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MessageSquare size={14} /> 0</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Star size={14} /> 0</span>
                                <span style={{ marginLeft: 'auto', cursor: 'pointer', color: '#2490ef', fontSize: '12px' }}>FOLLOW</span>
                            </div>
                            {user?.created_at && (
                                <p style={{ marginTop: '10px', fontSize: '13px', color: '#94a3b8' }}>
                                    You created this — {timeAgo(user.created_at)}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Right panel */}
                    <div className="right-panel">
                        {error && <div className="error-banner">{error}</div>}



                        {userId === "0" && !canEdit && (
                            <div className="warning-banner" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <strong style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><AlertCircle size={16} /> System Admin</strong> - This user cannot be edited.
                            </div>
                        )}

                        <div className="detail-card">
                            {/* Enabled checkbox */}
                            <div className="status-bar">
                                <label className="status-checkbox">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={formData.is_active}
                                        onChange={handleChange}
                                        disabled={!canEditRoles}
                                    />
                                    Enabled
                                </label>
                            </div>

                            {/* Tabs */}
                            <div className="tab-bar">
                                {TABS.map(tab => (
                                    <div
                                        key={tab}
                                        className={`tab ${activeTab === tab ? 'active' : ''}`}
                                        onClick={() => setActiveTab(tab)}
                                    >
                                        {tab}
                                    </div>
                                ))}
                            </div>

                            {/* Tab content */}
                            {activeTab === 'User Details' && (
                                <div className="tab-content">
                                    <div className="form-section">
                                        <div className="section-title">Basic Information</div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label className="form-label required">Email</label>
                                                <input
                                                    className="form-input"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    readOnly={true}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Full Name</label>
                                                <input
                                                    className="form-input"
                                                    name="full_name"
                                                    value={formData.full_name}
                                                    readOnly
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Language</label>
                                                <select
                                                    className="form-select"
                                                    name="language"
                                                    value={formData.language}
                                                    onChange={handleChange}
                                                    disabled={!canEdit}
                                                >
                                                    <option value="English">English</option>
                                                    <option value="Hindi">Hindi</option>
                                                    <option value="Spanish">Spanish</option>
                                                    <option value="French">French</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label required">First Name</label>
                                                <input
                                                    className="form-input"
                                                    name="first_name"
                                                    value={formData.first_name}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Username</label>
                                                <input className="form-input" value={formData.email?.split('@')[0] || ''} readOnly />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Time Zone</label>
                                                <select
                                                    className="form-select"
                                                    name="timezone"
                                                    value={formData.timezone}
                                                    onChange={handleChange}
                                                    disabled={!canEdit}
                                                >
                                                    <option value="Asia/Kolkata">Asia/Kolkata</option>
                                                    <option value="America/New_York">America/New_York</option>
                                                    <option value="Europe/London">Europe/London</option>
                                                    <option value="Asia/Dubai">Asia/Dubai</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Middle Name</label>
                                                <input
                                                    className="form-input"
                                                    name="middle_name"
                                                    value={formData.middle_name}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                            <div className="form-group span-2" />
                                            <div className="form-group">
                                                <label className="form-label">Last Name</label>
                                                <input
                                                    className="form-input"
                                                    name="last_name"
                                                    value={formData.last_name || ""}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="form-section">
                                        <div className="section-title">Work Information</div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label className="form-label">Role</label>
                                                <select
                                                    className="form-select"
                                                    name="role"
                                                    value={formData.role}
                                                    onChange={handleChange}
                                                    disabled={!canEditRoles}
                                                >
                                                    <option value="user">User</option>
                                                    <option value="admin">Admin</option>
                                                    <option value="manager">Manager</option>
                                                    <option value="Administrator">Administrator</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Designation</label>
                                                <input
                                                    className="form-input"
                                                    name="designation"
                                                    value={formData.designation || formData.position || ""}
                                                    onChange={handleChange}
                                                    readOnly={!canEditRoles}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Employee Type</label>
                                                <select
                                                    className="form-select"
                                                    name="employee_type"
                                                    value={formData.employee_type}
                                                    onChange={handleChange}
                                                    disabled={!canEditRoles}
                                                >
                                                    <option value="Full-time">Full-time</option>
                                                    <option value="Part-time">Part-time</option>
                                                    <option value="Contract">Contract</option>
                                                    <option value="Intern">Intern</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Gender</label>
                                                <select
                                                    className="form-select"
                                                    name="gender"
                                                    value={formData.gender}
                                                    onChange={handleChange}
                                                    disabled={!canEdit}
                                                >
                                                    <option value="">Select</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Birth Date</label>
                                                <input
                                                    type="date"
                                                    className="form-input"
                                                    name="birth_date"
                                                    value={formData.birth_date}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Location</label>
                                                <input
                                                    className="form-input"
                                                    name="location"
                                                    value={formData.location || ""}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                    placeholder="City, State"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Country</label>
                                                <select
                                                    className="form-select"
                                                    name="country"
                                                    value={formData.country || ""}
                                                    onChange={handleCountryChange}
                                                    disabled={!canEdit}
                                                >
                                                    <option value="">Select Country</option>
                                                    {COUNTRIES.map(c => (
                                                        <option key={c.name} value={c.name}>
                                                            {c.name} ({c.dial_code})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Region</label>
                                                <input
                                                    className="form-input"
                                                    name="region"
                                                    value={formData.region || ""}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                    placeholder="e.g., North America, APAC"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="form-section">
                                        <div className="section-title">Contact Information</div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label className="form-label">Mobile</label>
                                                <input
                                                    className="form-input"
                                                    name="mobile"
                                                    value={formData.mobile}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Phone</label>
                                                <input
                                                    className="form-input"
                                                    name="phone"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'Roles & Permissions' && (
                                <div className="tab-content">
                                    <div className="form-section">
                                        <div className="section-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <span>Roles</span>
                                            {canEditRoles && (
                                                <button
                                                    onClick={() => {
                                                        if (selectedRoles.length === availableRoles.length) {
                                                            setSelectedRoles([]);
                                                        } else {
                                                            setSelectedRoles(availableRoles.map(r => r.value));
                                                        }
                                                    }}
                                                    style={{
                                                        padding: '4px 12px',
                                                        fontSize: '12px',
                                                        border: '1px solid #e2e8f0',
                                                        borderRadius: '6px',
                                                        background: 'white',
                                                        cursor: 'pointer',
                                                        color: '#2490ef',
                                                        fontWeight: '500'
                                                    }}
                                                >
                                                    {selectedRoles.length === availableRoles.length ? 'Deselect All' : 'Select All'}
                                                </button>
                                            )}
                                        </div>

                                        {!canEditRoles && (
                                            <div className="warning-banner" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <strong style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Eye size={16} /> View Only</strong> — Only admins can modify role assignments.
                                            </div>
                                        )}

                                        <p style={{ color: '#64748b', marginBottom: '20px', fontSize: '14px' }}>
                                            {canEditRoles
                                                ? 'Select roles to assign, then click Save. Click "View Permissions" to inspect each role.'
                                                : 'Click "View Permissions" to inspect what each role can access.'}
                                        </p>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {availableRoles.map(role => (
                                                <div
                                                    key={role.value}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        padding: '14px 16px',
                                                        border: `1px solid ${selectedRoles.includes(role.value) ? '#bfdbfe' : '#e2e8f0'}`,
                                                        borderRadius: '8px',
                                                        background: selectedRoles.includes(role.value) ? '#f0f9ff' : 'white',
                                                        opacity: !canEditRoles && !selectedRoles.includes(role.value) ? 0.6 : 1,
                                                    }}
                                                >
                                                    <label style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '12px',
                                                        cursor: canEditRoles ? 'pointer' : 'not-allowed',
                                                        flex: 1,
                                                    }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedRoles.includes(role.value)}
                                                            onChange={() => toggleRole(role.value)}
                                                            disabled={!canEditRoles}   // ? canEditRoles not canEdit
                                                            style={{ width: '18px', height: '18px', accentColor: '#2490ef' }}
                                                        />
                                                        <div>
                                                            <div style={{ fontWeight: '500', fontSize: '15px', color: '#1e293b' }}>
                                                                {role.label}
                                                                {selectedRoles.includes(role.value) && (
                                                                    <span style={{
                                                                        marginLeft: '8px',
                                                                        fontSize: '11px',
                                                                        background: '#dbeafe',
                                                                        color: '#1d4ed8',
                                                                        padding: '2px 8px',
                                                                        borderRadius: '20px',
                                                                        fontWeight: '500'
                                                                    }}>
                                                                        Assigned
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div style={{ fontSize: '13px', color: '#64748b' }}>{role.description}</div>
                                                        </div>
                                                    </label>

                                                    {/* View Permissions button — visible to ALL users */}
                                                    <button
                                                        onClick={() => setSelectedPermissionRole(role.value)}
                                                        style={{
                                                            padding: '6px 14px',
                                                            border: '1px solid #e2e8f0',
                                                            borderRadius: '6px',
                                                            background: 'white',
                                                            fontSize: '13px',
                                                            cursor: 'pointer',
                                                            color: '#2490ef',
                                                            fontWeight: '500',
                                                            flexShrink: 0,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '6px'
                                                        }}
                                                    >
                                                        View Permissions <ArrowRight size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {selectedPermissionRole && (
                                        <RolePermissionModal
                                            roleName={selectedPermissionRole}
                                            onClose={() => setSelectedPermissionRole(null)}
                                            readOnly={!canEditRoles}   // ? canEditRoles not canEdit
                                        />
                                    )}
                                </div>
                            )}

                            {activeTab === 'More Information' && (
                                <div className="tab-content">
                                    <div className="form-section">
                                        <div className="section-title"> Additional Details </div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label className="form-label">Gender</label>
                                                <select
                                                    className="form-select"
                                                    name="gender"
                                                    value={formData.gender}
                                                    onChange={handleChange}
                                                    disabled={!canEdit}
                                                >
                                                    <option value="">Select</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Birth Date</label>
                                                <input
                                                    type="date"
                                                    className="form-input"
                                                    name="birth_date"
                                                    value={formData.birth_date}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Location</label>
                                                <input
                                                    className="form-input"
                                                    name="location"
                                                    value={formData.location}
                                                    onChange={handleChange}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'Settings' && (
                                <div className="tab-content">
                                    {canEdit ? (
                                        <>
                                            {/* Password Change Section */}
                                            <div className="form-section">
                                                <div className="section-title">Password</div>

                                                {!showChangePassword ? (
                                                    <div style={{ padding: '20px 0' }}>
                                                        <button
                                                            className="action-btn primary"
                                                            onClick={() => setShowChangePassword(true)}
                                                            style={{ padding: '10px 24px', fontSize: '14px' }}
                                                        >
                                                            Change Password
                                                        </button>
                                                        <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '12px' }}>
                                                            Choose a strong password that you don't use elsewhere
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div style={{ maxWidth: '550px' }}>
                                                        {passwordError && (
                                                            <div className="error-banner" style={{ marginBottom: '24px' }}>
                                                                {passwordError}
                                                            </div>
                                                        )}
                                                        {passwordSuccess && (
                                                            <div style={{
                                                                background: '#e6f9f0',
                                                                color: '#0f6e56',
                                                                padding: '12px 16px',
                                                                borderRadius: '8px',
                                                                marginBottom: '24px',
                                                                fontSize: '14px'
                                                            }}>
                                                                ? {passwordSuccess}
                                                            </div>
                                                        )}

                                                        <div className="form-group" style={{ marginBottom: '20px' }}>
                                                            <label className="form-label required" style={{ marginBottom: '8px', fontSize: '13px' }}>
                                                                New Password
                                                            </label>
                                                            <div style={{ position: 'relative' }}>
                                                                <input
                                                                    type={showNewPassword ? "text" : "password"}
                                                                    name="new_password"
                                                                    className="form-input"
                                                                    value={passwordData.new_password}
                                                                    onChange={handlePasswordChange}
                                                                    placeholder="Enter new password (min. 6 characters)"
                                                                    style={{ width: '100%', padding: '12px', paddingRight: '40px' }}
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                                    style={{
                                                                        position: 'absolute',
                                                                        right: '12px',
                                                                        top: '50%',
                                                                        transform: 'translateY(-50%)',
                                                                        background: 'none',
                                                                        border: 'none',
                                                                        cursor: 'pointer',
                                                                        color: '#94a3b8',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        padding: '4px',
                                                                    }}
                                                                >
                                                                    {showNewPassword ? <EyeOffIcon /> : <EyeIcon />}
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="form-group" style={{ marginBottom: '24px' }}>
                                                            <label className="form-label required" style={{ marginBottom: '8px', fontSize: '13px' }}>
                                                                Confirm New Password
                                                            </label>
                                                            <div style={{ position: 'relative' }}>
                                                                <input
                                                                    type={showConfirmPassword ? "text" : "password"}
                                                                    name="confirm_password"
                                                                    className="form-input"
                                                                    value={passwordData.confirm_password}
                                                                    onChange={handlePasswordChange}
                                                                    placeholder="Re-enter your new password"
                                                                    style={{ width: '100%', padding: '12px', paddingRight: '40px' }}
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                                    style={{
                                                                        position: 'absolute',
                                                                        right: '12px',
                                                                        top: '50%',
                                                                        transform: 'translateY(-50%)',
                                                                        background: 'none',
                                                                        border: 'none',
                                                                        cursor: 'pointer',
                                                                        color: '#94a3b8',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        padding: '4px',
                                                                    }}
                                                                >
                                                                    {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="form-group" style={{ marginBottom: '28px' }}>
                                                            <label className="status-checkbox" style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '12px',
                                                                cursor: 'pointer',
                                                                padding: '12px',
                                                                background: '#f8fafc',
                                                                borderRadius: '8px',
                                                                border: '1px solid #e2e8f0'
                                                            }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={logoutAllDevices}
                                                                    onChange={(e) => setLogoutAllDevices(e.target.checked)}
                                                                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                                                />
                                                                <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>
                                                                    Logout From All Devices After Changing Password
                                                                </span>
                                                            </label>
                                                            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '8px', marginLeft: '12px' }}>
                                                                This will invalidate all existing sessions and require you to login again on all devices.
                                                            </p>
                                                        </div>

                                                        <div style={{
                                                            display: 'flex',
                                                            gap: '12px',
                                                            justifyContent: 'flex-start',
                                                            borderTop: '1px solid #e2e8f0',
                                                            paddingTop: '24px',
                                                            marginTop: '8px'
                                                        }}>
                                                            <button
                                                                className="action-btn"
                                                                onClick={() => {
                                                                    setShowChangePassword(false);
                                                                    setPasswordData({
                                                                        current_password: '',
                                                                        new_password: '',
                                                                        confirm_password: ''
                                                                    });
                                                                    setPasswordError('');
                                                                    setLogoutAllDevices(false);
                                                                }}
                                                                style={{ padding: '10px 20px' }}
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                className="action-btn primary"
                                                                onClick={handleUpdatePassword}
                                                                disabled={changingPassword}
                                                                style={{ padding: '10px 24px' }}
                                                            >
                                                                {changingPassword ? 'Updating...' : 'Update Password'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Session Management Section */}
                                            <div className="form-section" style={{ borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '8px' }}>
                                                <div className="section-title">Session</div>
                                                <div style={{ padding: '8px 0' }}>
                                                    <button
                                                        className="action-btn danger"
                                                        onClick={() => {
                                                            if (window.confirm('Are you sure you want to logout from all devices? This will end all active sessions across all devices.')) {
                                                                localStorage.clear();
                                                                navigate('/');
                                                            }
                                                        }}
                                                        style={{ padding: '10px 24px' }}
                                                    >
                                                        Logout From All Devices
                                                    </button>
                                                    <p style={{ fontSize: '13px', color: '#64748b', marginTop: '12px' }}>
                                                        This will end all active sessions and require you to login again on all devices.
                                                    </p>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="warning-banner" style={{ textAlign: 'center' }}>
                                            <strong>Settings Unavailable</strong><br />
                                            Settings are only available for your own profile or users you have permission to edit.
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "Security" && (
                                <div className="tab-content">
                                    <div className="form-section">
                                        <div className="section-title">Email & Password Settings</div>
                                        <div className="form-grid">

                                            {/* Email Address */}
                                            <div className="form-group span-2">
                                                <label className="form-label">Email Address</label>
                                                <input
                                                    className="form-input"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    readOnly={!canEditRoles}
                                                    style={{ backgroundColor: !canEditRoles ? "#f8fafc" : "white" }}
                                                />
                                            </div>

                                            {canEditRoles && (
                                                <div className="form-group span-2">
                                                    <label className="form-label">Reset Password</label>
                                                    <button
                                                        className="action-btn"
                                                        onClick={() => setShowChangePassword(true)}
                                                    >
                                                        Send Password Reset Link
                                                    </button>
                                                </div>
                                            )}

                                            {!canEditRoles && (
                                                <div className="form-group span-2">
                                                    <p style={{ fontSize: "13px", color: "#64748b" }}>
                                                        * Only administrators can change email or reset passwords.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Comments */}
                            <div className="comments-section">
                                <div className="comments-title">Comments</div>
                                <div className="comment-input-row">
                                    <div className="user-icon-small">
                                        {formData.full_name?.charAt(0) || 'U'}
                                    </div>
                                    <input
                                        className="comment-input"
                                        placeholder="Type a reply / comment"
                                        value={comment}
                                        onChange={e => setComment(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Activity */}
                            <div className="activity-section">
                                <div className="activity-header">
                                    <div className="activity-title">Activity</div>
                                    <button className="action-btn" style={{ fontSize: '12px', padding: '4px 10px' }}>+ New Email</button>
                                </div>
                                {user?.created_at && (
                                    <div className="activity-item">
                                        <div className="activity-dot" />
                                        <span>You created this — {timeAgo(user.created_at)}</span>
                                    </div>
                                )}
                                {user?.updated_at && user.updated_at !== user.created_at && (
                                    <div className="activity-item">
                                        <div className="activity-dot" />
                                        <span>You last edited this — {timeAgo(user.updated_at)}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showPasswordPromptModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(13, 13, 20, 0.75)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 10000,
                    animation: 'fadeIn 0.25s ease-out'
                }}>
                    <div style={{
                        background: 'linear-gradient(145deg, #ffffff 0%, #f5f7fa 100%)',
                        borderRadius: '20px',
                        width: '90%',
                        maxWidth: '440px',
                        padding: '36px',
                        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
                        textAlign: 'center',
                        border: '1px solid rgba(255, 255, 255, 0.6)',
                        animation: 'scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
                    }}>
                        <div style={{
                            width: '72px',
                            height: '72px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, rgba(99,85,220,0.1) 0%, rgba(32,201,151,0.1) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 24px',
                            border: '1px solid rgba(99,85,220,0.2)'
                        }}>
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6355dc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                        </div>

                        <h2 style={{
                            fontFamily: 'Sora, sans-serif',
                            fontSize: '22px',
                            fontWeight: '600',
                            color: '#1a1830',
                            marginBottom: '12px'
                        }}>
                            Set Your Password
                        </h2>

                        <p style={{
                            fontSize: '14.5px',
                            color: '#5e5c72',
                            lineHeight: '1.6',
                            marginBottom: '32px',
                            fontFamily: 'DM Sans, sans-serif'
                        }}>
                            Please set a secure password for your account to ensure your CRM space is fully protected.
                        </p>

                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px'
                        }}>
                            <button
                                onClick={() => {
                                    setShowPasswordPromptModal(false);
                                    setActiveTab('Settings');
                                    setShowChangePassword(true);
                                }}
                                style={{
                                    background: 'linear-gradient(135deg, #6355dc, #4f3fc0)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    padding: '14px',
                                    fontSize: '15px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    boxShadow: '0 8px 16px rgba(99,85,220,0.25)',
                                    transition: 'transform 0.15s, opacity 0.15s',
                                    fontFamily: 'Sora, sans-serif'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.opacity = '0.95'}
                                onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                            >
                                Set Password Now
                            </button>

                            <button
                                onClick={() => setShowPasswordPromptModal(false)}
                                style={{
                                    background: 'transparent',
                                    color: '#7a788e',
                                    border: 'none',
                                    borderRadius: '12px',
                                    padding: '12px',
                                    fontSize: '14.5px',
                                    fontWeight: '500',
                                    cursor: 'pointer',
                                    transition: 'color 0.15s',
                                    fontFamily: 'DM Sans, sans-serif'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#1a1830'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#7a788e'}
                            >
                                Skip for Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {success && <div className="success-toast">{success}</div>}
        </>
    );
}


