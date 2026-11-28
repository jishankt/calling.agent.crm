import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const CreateUserGroup = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    const [formData, setFormData] = useState({
        name: "",
        members: []
    });
    const [isSaving, setIsSaving] = useState(false);
    const [users, setUsers] = useState([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/users`, {
                    headers: {
                        "Content-Type": "application/json",
                        ...(token && { "Authorization": `Bearer ${token}` })
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    // Adjust based on the actual response structure (data.users or data)
                    setUsers(data.users || data || []);
                } else {
                    console.error("Failed to fetch users");
                }
            } catch (err) {
                console.error("Error fetching users:", err);
            } finally {
                setIsLoadingUsers(false);
            }
        };

        fetchUsers();
    }, [token]);

    const handleMemberChange = (email) => {
        setFormData((prev) => {
            const isSelected = prev.members.includes(email);
            const newMembers = isSelected
                ? prev.members.filter((m) => m !== email)
                : [...prev.members, email];
            return { ...prev, members: newMembers };
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const payload = {
                name: formData.name,
                members: formData.members
            };

            const response = await fetch(`${API_BASE_URL}/user-groups/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { "Authorization": `Bearer ${token}` })
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                navigate("/user-groups");
            } else {
                const err = await response.json();
                alert(`Error: ${JSON.stringify(err)}`);
            }
        } catch (err) {
            console.error("Failed to create User Group:", err);
            alert("An unexpected error occurred.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="so-container" style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#f8fafc' }}>
            {/* Header */}
            <header className="so-header" style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 24px', backgroundColor: '#fff', borderBottom: '1px solid #e2e8f0',
                position: 'sticky', top: 0, zIndex: 10
            }}>
                <div className="so-header-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {/* Hamburger icon placeholder based on image */}
                    <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#475569' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                    </span>
                    <h1 className="so-title" style={{ fontSize: '20px', fontWeight: 600, color: '#000', margin: 0 }}>
                        New User Group
                    </h1>
                    <span className="so-status-badge" style={{
                        fontSize: '12px', padding: '4px 10px', borderRadius: '16px',
                        backgroundColor: '#ffedd5', color: '#ea580c', fontWeight: 500
                    }}>
                        Not Saved
                    </span>
                </div>
                <div className="so-header-right">
                    <button
                        onClick={handleSubmit}
                        disabled={isSaving}
                        className="so-btn-primary"
                        style={{
                            backgroundColor: '#0f172a', color: '#fff', padding: '8px 16px',
                            borderRadius: '6px', border: 'none', cursor: isSaving ? 'not-allowed' : 'pointer',
                            fontWeight: 500, fontSize: '14px'
                        }}
                    >
                        {isSaving ? "Saving..." : "Save"}
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="so-main" style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                <style>{`
                    .ug-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
                    .ug-section-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); overflow: visible; }
                    .ug-section-header { display: flex; align-items: center; gap: 10px; padding: 14px 20px; border-bottom: 1px solid #f1f5f9; }
                    .ug-section-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
                    .ug-section-title { font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; }
                    .ug-section-body { padding: 18px 20px 20px; }
                    html[data-theme="dark"] .ug-section-card, [data-theme="dark"] .ug-section-card { background: #111726; border-color: #1e293b; }
                    html[data-theme="dark"] .ug-section-header, [data-theme="dark"] .ug-section-header { border-bottom-color: #1e293b; }
                    html[data-theme="dark"] .ug-section-badge, [data-theme="dark"] .ug-section-badge { background: rgba(0, 168, 120, 0.14); color: #34d399; border-color: rgba(0, 168, 120, 0.35); }
                    html[data-theme="dark"] .ug-section-title, [data-theme="dark"] .ug-section-title { color: #f1f5f9; }
                `}</style>
                <form onSubmit={handleSubmit} className="ug-section-stack">
                    <div className="ug-section-card">
                        <div className="ug-section-header">
                            <span className="ug-section-badge">01</span>
                            <h3 className="ug-section-title">Group Details</h3>
                        </div>
                        <div className="ug-section-body">
                            <div className="so-fg" style={{ marginBottom: 0 }}>
                                <label className="so-label" style={{
                                    display: 'block', marginBottom: '8px', fontSize: '14px',
                                    fontWeight: 500, color: '#474569'
                                }}>
                                    Name <span style={{ color: '#ef4444' }}>*</span>
                                </label>
                                <input
                                    className="so-input"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    style={{
                                        width: '100%', maxWidth: '400px', padding: '8px 12px', borderRadius: '6px',
                                        border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none'
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="ug-section-card">
                        <div className="ug-section-header">
                            <span className="ug-section-badge">02</span>
                            <h3 className="ug-section-title">User Group Members</h3>
                        </div>
                        <div className="ug-section-body">
                            <div className="so-fg">
                                <label className="so-label" style={{
                                    display: 'block', marginBottom: '8px', fontSize: '14px',
                                    fontWeight: 500, color: '#475569'
                                }}>
                                    User Group Members <span style={{ color: '#ef4444' }}>*</span>
                                </label>

                                <div ref={dropdownRef} style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
                                    {/* Input box that acts as dropdown trigger */}
                                    <div
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                        style={{
                                            width: '100%', minHeight: '38px', padding: '6px 12px',
                                            borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px',
                                            backgroundColor: '#fff', cursor: 'text', display: 'flex', flexWrap: 'wrap', gap: '4px',
                                            alignItems: 'center'
                                        }}
                                    >
                                        {formData.members.length === 0 ? (
                                            <span style={{ color: '#94a3b8' }}>Select members...</span>
                                        ) : (
                                            formData.members.map(memberId => {
                                                const user = users.find(u => (u.email || u.id) === memberId);
                                                const display = user ? (user.email || user.first_name) : memberId;
                                                return (
                                                    <div key={memberId} style={{
                                                        backgroundColor: '#e2e8f0', padding: '2px 8px', borderRadius: '4px',
                                                        display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155'
                                                    }}>
                                                        {display}
                                                        <span
                                                            onClick={(e) => { e.stopPropagation(); handleMemberChange(memberId); }}
                                                            style={{ cursor: 'pointer', fontWeight: 'bold' }}
                                                        >
                                                            ×
                                                        </span>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>

                                    {/* Dropdown Menu */}
                                    {isDropdownOpen && (
                                        <div style={{
                                            position: 'absolute', top: '100%', left: '0', zIndex: 100,
                                            width: '100%', marginTop: '4px',
                                            backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px',
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                                            maxHeight: '320px', display: 'flex', flexDirection: 'column'
                                        }}>
                                            {/* User List Container */}
                                            <div style={{ overflowY: 'auto', flex: 1 }}>
                                                {isLoadingUsers ? (
                                                    <div style={{ padding: '12px', fontSize: '14px', color: '#64748b' }}>Loading...</div>
                                                ) : users.length === 0 ? (
                                                    <div style={{ padding: '12px', fontSize: '14px', color: '#64748b' }}>No users found.</div>
                                                ) : (
                                                    users.map((user, idx) => {
                                                        const userIdentifier = user.email || user.id;
                                                        const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
                                                        const isSelected = formData.members.includes(userIdentifier);

                                                        return (
                                                            <div
                                                                key={idx}
                                                                onClick={() => handleMemberChange(userIdentifier)}
                                                                style={{
                                                                    padding: '10px 16px', cursor: 'pointer',
                                                                    borderBottom: '1px solid #f1f5f9',
                                                                    backgroundColor: isSelected ? '#f8fafc' : '#fff',
                                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                                                }}
                                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isSelected ? '#f8fafc' : '#fff'}
                                                            >
                                                                <div>
                                                                    <div style={{ fontSize: '14px', fontWeight: 500, color: '#0f172a' }}>
                                                                        {user.email || userIdentifier}
                                                                    </div>
                                                                    {userName && (
                                                                        <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
                                                                            {userName}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                {isSelected && (
                                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                                                )}
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>

                                            {/* Footer Actions */}
                                            <div style={{
                                                borderTop: '1px solid #e2e8f0', padding: '8px 0',
                                                backgroundColor: '#fff', borderBottomLeftRadius: '6px', borderBottomRightRadius: '6px'
                                            }}>
                                                <div
                                                    onClick={() => navigate('/users/create')}
                                                    style={{
                                                        padding: '10px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px',
                                                        fontSize: '14px', color: '#334155'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fff'}
                                                >
                                                    <span style={{ fontWeight: 'bold', fontSize: '16px' }}>+</span> Create a new User
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </main>
        </div>
    );
};

export default CreateUserGroup;


