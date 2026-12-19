import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Settings, MoreVertical, Trash2, Check, X } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import CustomizeFormModal from '../CustomizeFormModal';
import SearchableSelect from '../common/SearchableSelect';
import { PermissionGuard } from '../PermissionGuard';
import '../../styles/clp-theme.css';

const pageCss = `
    .clp-ug-page .clp-status-pill {
        border-radius: 6px !important;
    }
    .clp-ug-page .clp-save-btn-compact,
    .clp-ug-page .clp-save-btn-compact .button-outer,
    .clp-ug-page .clp-save-btn-compact .button-inner,
    .clp-ug-page .clp-btn,
    .clp-ug-page .clp-more-menu-btn,
    .clp-ug-page .clp-input,
    .clp-ug-page .clp-ug-chip {
        border-radius: 6px !important;
    }
    .clp-ug-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
    }
    .clp-ug-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        background: #eff6ff;
        color: #1d4ed8;
        border: 1px solid #bfdbfe;
        font-size: 12.5px;
        font-weight: 500;
    }
    .clp-ug-chip-remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
        color: #1d4ed8;
        cursor: pointer;
        padding: 0;
    }
    .clp-ug-chip-remove:hover {
        color: #1e3a8a;
    }
`;

export function DetailsUserGroup() {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();
    const [formData, setFormData] = useState(() => {
        if (location.state?.preservedState) {
            return location.state.preservedState;
        }
        try {
            const savedDraft = sessionStorage.getItem(`ug_draft_detail_${id}`);
            if (savedDraft) {
                sessionStorage.removeItem(`ug_draft_detail_${id}`);
                return JSON.parse(savedDraft);
            }
        } catch (e) {
            // ignore storage errors
        }
        return {
            name: '',
            members: []
        };
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [users, setUsers] = useState([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(true);
    const [showHeaderMenu, setShowHeaderMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const headerMenuRef = useRef(null);

    const handleGoBack = () => {
        if (location.state?.returnUrl) {
            navigate(location.state.returnUrl, {
                state: {
                    preservedState: location.state.preservedState
                }
            });
        } else {
            navigate('/user-groups');
        }
    };

    useEffect(() => {
        if (location.state?.newUser) {
            setFormData(prev => {
                if (prev.members.includes(location.state.newUser)) return prev;
                return { ...prev, members: [...prev.members, location.state.newUser] };
            });
        }
    }, [location.state?.newUser]);

    useEffect(() => {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const fetchDetails = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/user-groups/${id}`, { headers });
                if (response.ok) {
                    const data = await response.json();
                    if (!location.state?.preservedState && !location.state?.newUser) {
                        setFormData({
                            name: data.name || '',
                            members: data.members || []
                        });
                    }
                } else {
                    alert('Failed to fetch User Group details.');
                    navigate('/user-groups');
                }
            } catch (error) {
                console.error('Error fetching User Group details:', error);
            } finally {
                setIsLoading(false);
            }
        };

        const fetchUsers = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/users`, { headers });
                if (response.ok) {
                    const data = await response.json();
                    let rawUsers = data.users || data.data || data;
                    if (!Array.isArray(rawUsers) && typeof rawUsers === 'object') {
                        rawUsers = rawUsers.users || rawUsers.data || [];
                    }
                    setUsers(Array.isArray(rawUsers) ? rawUsers : []);
                }
            } catch (error) {
                console.error('Failed to fetch users:', error);
            } finally {
                setIsLoadingUsers(false);
            }
        };

        fetchDetails();
        fetchUsers();
    }, [id, navigate]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (headerMenuRef.current && !headerMenuRef.current.contains(event.target)) {
                setShowHeaderMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleMemberChange = (userIdentifier) => {
        setFormData(prev => {
            const exists = prev.members.includes(userIdentifier);
            const newMembers = exists
                ? prev.members.filter(m => m !== userIdentifier)
                : [...prev.members, userIdentifier];
            return { ...prev, members: newMembers };
        });
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!formData.name.trim()) {
            alert('User Group Name is required.');
            return;
        }
        setIsSaving(true);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/user-groups/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    name: formData.name,
                    members: formData.members
                })
            });

            if (response.ok) {
                if (location.state?.returnUrl) {
                    navigate(location.state.returnUrl, {
                        state: {
                            preservedState: location.state.preservedState
                        }
                    });
                } else {
                    navigate('/user-groups');
                }
            } else {
                const err = await response.json();
                alert('Failed to update User Group: ' + (err.detail || JSON.stringify(err)));
            }
        } catch (error) {
            console.error('Error updating User Group:', error);
            alert('Error updating User Group: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this User Group?')) {
            try {
                const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/user-groups/${id}`, {
                    method: 'DELETE',
                    headers: {
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                });
                if (response.ok) {
                    navigate('/user-groups');
                } else {
                    alert('Failed to delete User Group');
                }
            } catch (error) {
                console.error('Error deleting User Group:', error);
            }
        }
    };

    const getUserDisplay = (userIdentifier) => {
        const u = users.find(usr => (usr.email || usr.id) === userIdentifier);
        if (!u) return userIdentifier;
        const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim();
        return fullName ? `${fullName} (${u.email || u.id})` : (u.email || u.id);
    };

    if (isLoading) {
        return (
            <div className="clp-page clp-ug-page">
                <div style={{ padding: '48px', textAlign: 'center', color: '#64748b' }}>
                    Loading User Group...
                </div>
            </div>
        );
    }

    return (
        <>
            <style>{pageCss}</style>
            <div className="clp-page clp-ug-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={handleGoBack}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-title-row">
                            <h1 className="clp-title">{formData.name || `User Group #${id}`}</h1>
                            <span className="clp-status-pill saved">
                                <span className="clp-status-dot" />
                                Saved
                            </span>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <div style={{ position: 'relative' }} ref={headerMenuRef}>
                            <button
                                type="button"
                                className="clp-more-menu-btn"
                                onClick={() => setShowHeaderMenu(prev => !prev)}
                                title="More Options"
                            >
                                <MoreVertical size={14} />
                            </button>
                            {showHeaderMenu && (
                                <div className="clp-more-dropdown-menu">
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className="clp-more-dropdown-item"
                                        onClick={() => {
                                            setShowHeaderMenu(false);
                                            setShowCustomizeModal(true);
                                        }}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </div>
                                    <PermissionGuard doctype="UserGroup" action="delete">
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            className="clp-more-dropdown-item"
                                            style={{ color: '#ef4444' }}
                                            onClick={() => {
                                                setShowHeaderMenu(false);
                                                handleDelete();
                                            }}
                                        >
                                            <Trash2 size={14} />
                                            <span>Delete</span>
                                        </div>
                                    </PermissionGuard>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={handleGoBack}
                        >
                            Discard
                        </button>

                        <PermissionGuard doctype="UserGroup" action="write">
                            <button
                                type="submit"
                                form="userGroupDetailForm"
                                className="primary-btn-3d clp-save-btn-compact"
                                disabled={isSaving}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                            <Check size={14} strokeWidth={2.5} />
                                            {isSaving ? 'Saving...' : 'Save'}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </PermissionGuard>
                    </div>
                </header>

                <main className="clp-workspace">
                    <div className="clp-container">
                        <form id="userGroupDetailForm" onSubmit={handleSubmit} className="clp-form-column">
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Group Details</h2>
                                            <p className="clp-section-desc">Configure the user group name and identification</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div className="clp-grid-2">
                                        <div className="clp-form-group">
                                            <label className="clp-label">
                                                Name <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                className="clp-input"
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="Enter user group name..."
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">02</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">User Group Members</h2>
                                            <p className="clp-section-desc">Select users belonging to this group</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div className="clp-form-group">
                                        <label className="clp-label">Users</label>
                                        <SearchableSelect
                                            value=""
                                            onChange={(val) => {
                                                if (val) handleMemberChange(val);
                                            }}
                                            options={users
                                                .filter((u) => !formData.members.includes(String(u.email || u.id)))
                                                .map((user) => {
                                                    const userIdentifier = String(user.email || user.id);
                                                    const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
                                                    return {
                                                        value: userIdentifier,
                                                        label: userName ? `${userName} (${user.email || user.id})` : (user.email || user.id)
                                                    };
                                                })}
                                            placeholder={isLoadingUsers ? 'Loading users...' : 'Search User...'}
                                            className="clp-input"
                                            createNewText="+ Create a new User"
                                            onCreateNew={() => {
                                                try {
                                                    sessionStorage.setItem(`ug_draft_detail_${id}`, JSON.stringify(formData));
                                                } catch (err) {
                                                    // ignore storage errors
                                                }
                                                navigate('/users/create', {
                                                    state: {
                                                        returnUrl: location.pathname,
                                                        preservedState: formData
                                                    }
                                                });
                                            }}
                                        />

                                        {formData.members.length > 0 && (
                                            <div className="clp-ug-chips">
                                                {formData.members.map(member => (
                                                    <span key={member} className="clp-ug-chip">
                                                        <span>{getUserDisplay(member)}</span>
                                                        <button
                                                            type="button"
                                                            className="clp-ug-chip-remove"
                                                            onClick={() => handleMemberChange(member)}
                                                            title="Remove user"
                                                        >
                                                            <X size={13} />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </section>
                        </form>
                    </div>
                </main>
            </div>

            {showCustomizeModal && (
                <CustomizeFormModal
                    doctype="User Group"
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    discoveredSections={[
                        {
                            key: 'group_details',
                            label: 'Group Details',
                            fields: [
                                { fieldname: 'name', label: 'Name', fieldtype: 'Data', reqd: 1 }
                            ]
                        },
                        {
                            key: 'user_group_members',
                            label: 'User Group Members',
                            fields: [
                                { fieldname: 'members', label: 'Users', fieldtype: 'Table' }
                            ]
                        }
                    ]}
                />
            )}
        </>
    );
}

export default DetailsUserGroup;
