import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const css = `
  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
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

  /* Top breadcrumb bar */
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

  /* Page body */
  .page-body {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    gap: 20px;
    align-items: flex-start;
  }

  /* Left sidebar panel */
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

  /* Right main panel */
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

  /* Status bar */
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

  /* Tabs */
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

  /* Form content */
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

  /* Comments section */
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

  /* Activity section */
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

  /* Loading / error */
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
`;

const TABS = ['User Details', 'Roles & Permissions', 'More Information', 'Settings', 'Connections'];

export default function UserDetailPage({ currentModule }) {
    const { userId } = useParams();
    const navigate = useNavigate();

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

    const token = () => localStorage.getItem('token') || localStorage.getItem('access_token');

    useEffect(() => {
        fetchUser();
    }, [userId]);

    const fetchUser = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
                headers: { 'Authorization': `Bearer ${token()}` }
            });
            if (!res.ok) throw new Error(`Failed to load user: ${res.status}`);
            const data = await res.json();
            const u = data.user || data;
            setUser(u);
            setFormData({
                email: u.email || '',
                first_name: u.first_name || '',
                middle_name: u.middle_name || '',
                last_name: u.last_name || '',
                full_name: u.full_name || `${u.first_name || ''} ${u.last_name || ''}`.trim(),
                language: u.language || 'English',
                timezone: u.timezone || 'Asia/Kolkata',
                gender: u.gender || '',
                phone: u.phone || '',
                mobile: u.mobile || '',
                birth_date: u.birth_date || '',
                location: u.location || '',
                role: u.role || 'user',
                designation: u.designation || '',
                employee_type: u.employee_type || '',
                is_active: u.is_active !== false,
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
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

    const handleSave = async () => {
        setSaving(true);
        setError('');
        try {
            const res = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token()}`
                },
                body: JSON.stringify({
                    firstName: formData.first_name,
                    lastName: formData.last_name,
                    middleName: formData.middle_name,
                    email: formData.email,
                    mobile: formData.mobile,
                    phone: formData.phone,
                    gender: formData.gender,
                    birth_date: formData.birth_date,
                    location: formData.location,
                    designation: formData.designation,
                    role: formData.role,
                    employee_type: formData.employee_type,
                    language: formData.language,           
                timezone: formData.timezone,
                })
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Failed to save');
            }
            setSuccess('User updated successfully');
            setTimeout(() => setSuccess(''), 3000);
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
        // Clear errors when user types
        setPasswordError('');
        setPasswordSuccess('');
    };

    const validatePassword = () => {
        if (!passwordData.current_password) {
            setPasswordError('Current password is required');
            return false;
        }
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
            const res = await fetch(`${API_BASE_URL}/api/users/${userId}/change-password`, {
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

            // If logout all devices is checked, clear all tokens
            if (logoutAllDevices) {
                localStorage.clear();
                setTimeout(() => {
                    navigate('/login');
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
                        <span className="breadcrumb-sep">›</span>
                        <span className="breadcrumb-current">{formData.email}</span>
                    </div>
                    <div className="top-bar-actions">
                        <button className="action-btn" onClick={() => navigate('/users')}>
                            ← Back
                        </button>
                        <div className="nav-arrows">
                            <button className="arrow-btn">‹</button>
                            <button className="arrow-btn">›</button>
                        </div>
                        <button className="action-btn">🖨</button>
                        <button className="action-btn">···</button>
                        <button className="action-btn primary" onClick={handleSave} disabled={saving}>
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </div>

                {/* Page body */}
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

                        <div className="meta-panel">
                            {[
                                { label: 'Assigned To', icon: '👤' },
                                { label: 'Attachments', icon: '📎' },
                                { label: 'Tags', icon: '🏷' },
                                { label: 'Share', icon: '🔗' },
                            ].map(item => (
                                <div className="meta-item" key={item.label}>
                                    <span className="meta-item-label">
                                        <span>{item.icon}</span> {item.label}
                                    </span>
                                    <span className="meta-add">+</span>
                                </div>
                            ))}
                        </div>

                        <div className="activity-panel">
                            <div className="stats-row">
                                <span>♡ 0</span>
                                <span>💬 0</span>
                                <span style={{ marginLeft: 'auto', cursor: 'pointer', color: '#2490ef', fontSize: '12px' }}>FOLLOW</span>
                            </div>
                            {user?.created_at && (
                                <p style={{ marginTop: '10px', fontSize: '13px', color: '#94a3b8' }}>
                                    You created this · {timeAgo(user.created_at)}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Right panel */}
                    <div className="right-panel">
                        {error && <div className="error-banner">{error}</div>}

                        <div className="detail-card">
                            {/* Enabled checkbox */}
                            <div className="status-bar">
                                <label className="status-checkbox">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={formData.is_active}
                                        onChange={handleChange}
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
                                        <div className="section-title">Basic Info</div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label className="form-label required">Email</label>
                                                <input
                                                    className="form-input"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    readOnly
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
                                                <select className="form-select" name="language" value={formData.language} onChange={handleChange}>
                                                    <option value="English">English</option>
                                                    <option value="Hindi">Hindi</option>
                                                    <option value="Spanish">Spanish</option>
                                                    <option value="French">French</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label required">First Name</label>
                                                <input className="form-input" name="first_name" value={formData.first_name} onChange={handleChange} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Username</label>
                                                <input className="form-input" value={formData.email?.split('@')[0] || ''} readOnly />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Time Zone</label>
                                                <select className="form-select" name="timezone" value={formData.timezone} onChange={handleChange}>
                                                    <option value="Asia/Kolkata">Asia/Kolkata</option>
                                                    <option value="America/New_York">America/New_York</option>
                                                    <option value="Europe/London">Europe/London</option>
                                                    <option value="Asia/Dubai">Asia/Dubai</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Middle Name</label>
                                                <input className="form-input" name="middle_name" value={formData.middle_name} onChange={handleChange} />
                                            </div>
                                            <div className="form-group span-2" />
                                            <div className="form-group">
                                                <label className="form-label">Last Name</label>
                                                <input className="form-input" name="last_name" value={formData.last_name} onChange={handleChange} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="form-section">
                                        <div className="section-title">Work Info</div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label className="form-label">Role</label>
                                                <select className="form-select" name="role" value={formData.role} onChange={handleChange}>
                                                    <option value="user">User</option>
                                                    <option value="admin">Admin</option>
                                                    <option value="manager">Manager</option>
                                                    <option value="super_admin">Super Admin</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Designation</label>
                                                <input className="form-input" name="designation" value={formData.designation} onChange={handleChange} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Employee Type</label>
                                                <select className="form-select" name="employee_type" value={formData.employee_type} onChange={handleChange}>
                                                    <option value="Full-time">Full-time</option>
                                                    <option value="Part-time">Part-time</option>
                                                    <option value="Contract">Contract</option>
                                                    <option value="Intern">Intern</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Gender</label>
                                                <select className="form-select" name="gender" value={formData.gender} onChange={handleChange}>
                                                    <option value="">Select</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Birth Date</label>
                                                <input type="date" className="form-input" name="birth_date" value={formData.birth_date} onChange={handleChange} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Location</label>
                                                <input className="form-input" name="location" value={formData.location} onChange={handleChange} placeholder="City, Country" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="form-section">
                                        <div className="section-title">Contact</div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label className="form-label">Mobile</label>
                                                <input className="form-input" name="mobile" value={formData.mobile} onChange={handleChange} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Phone</label>
                                                <input className="form-input" name="phone" value={formData.phone} onChange={handleChange} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'Roles & Permissions' && (
                                <div className="tab-content">
                                    <div className="form-section">
                                        <div className="section-title">Role</div>
                                        <div className="form-grid">
                                            <div className="form-group span-2">
                                                <label className="form-label">Current Role</label>
                                                <select className="form-select" name="role" value={formData.role} onChange={handleChange}>
                                                    <option value="user">User</option>
                                                    <option value="admin">Admin</option>
                                                    <option value="manager">Manager</option>
                                                    <option value="super_admin">Super Admin</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'More Information' && (
                                <div className="tab-content">
                                    <div className="form-section">
                                        <div className="section-title">Additional Details</div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label className="form-label">Gender</label>
                                                <select className="form-select" name="gender" value={formData.gender} onChange={handleChange}>
                                                    <option value="">Select</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Birth Date</label>
                                                <input type="date" className="form-input" name="birth_date" value={formData.birth_date} onChange={handleChange} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Location</label>
                                                <input className="form-input" name="location" value={formData.location} onChange={handleChange} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'Settings' && (
                                <div className="tab-content">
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
                                                        ✓ {passwordSuccess}
                                                    </div>
                                                )}

                                                {/* Current Password */}
                                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                                    <label className="form-label required" style={{ marginBottom: '8px', fontSize: '13px' }}>
                                                        Current Password
                                                    </label>
                                                    <input
                                                        type="password"
                                                        name="current_password"
                                                        className="form-input"
                                                        value={passwordData.current_password}
                                                        onChange={handlePasswordChange}
                                                        placeholder="Enter your current password"
                                                        style={{ width: '100%', padding: '12px' }}
                                                    />
                                                </div>

                                                {/* New Password */}
                                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                                    <label className="form-label required" style={{ marginBottom: '8px', fontSize: '13px' }}>
                                                        New Password
                                                    </label>
                                                    <input
                                                        type="password"
                                                        name="new_password"
                                                        className="form-input"
                                                        value={passwordData.new_password}
                                                        onChange={handlePasswordChange}
                                                        placeholder="Enter new password (min. 6 characters)"
                                                        style={{ width: '100%', padding: '12px' }}
                                                    />
                                                </div>

                                                {/* Confirm Password */}
                                                <div className="form-group" style={{ marginBottom: '24px' }}>
                                                    <label className="form-label required" style={{ marginBottom: '8px', fontSize: '13px' }}>
                                                        Confirm New Password
                                                    </label>
                                                    <input
                                                        type="password"
                                                        name="confirm_password"
                                                        className="form-input"
                                                        value={passwordData.confirm_password}
                                                        onChange={handlePasswordChange}
                                                        placeholder="Re-enter your new password"
                                                        style={{ width: '100%', padding: '12px' }}
                                                    />
                                                </div>

                                                {/* Logout From All Devices Checkbox */}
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

                                                {/* Action Buttons - NOW ALIGNED TO LEFT */}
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
                                                        navigate('/login');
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
                                </div>
                            )}

                            {/* Comments */}
                            <div className="comments-section">
                                <div className="comments-title">Comments</div>
                                <div className="comment-input-row">
                                    <div className="user-icon-small">A</div>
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
                                        <span>You created this · {timeAgo(user.created_at)}</span>
                                    </div>
                                )}
                                {user?.updated_at && user.updated_at !== user.created_at && (
                                    <div className="activity-item">
                                        <div className="activity-dot" />
                                        <span>You last edited this · {timeAgo(user.updated_at)}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {success && <div className="success-toast">{success}</div>}
        </>
    );
}