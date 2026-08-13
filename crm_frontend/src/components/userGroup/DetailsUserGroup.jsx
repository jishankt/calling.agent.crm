import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";

const DetailsUserGroup = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const API_BASE_URL = "http://127.0.0.1:8000/api";
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    const [formData, setFormData] = useState({
        name: "",
        members: []
    });
    const [loading, setLoading] = useState(true);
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
        fetchUserGroup();
        fetchUsers();
    }, [id]);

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
                setUsers(data.users || data || []);
            }
        } catch (err) {
            console.error("Error fetching users:", err);
        } finally {
            setIsLoadingUsers(false);
        }
    };

    const fetchUserGroup = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/user-groups/${id}`, {
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { "Authorization": `Bearer ${token}` })
                }
            });
            if (response.ok) {
                const data = await response.json();
                setFormData({
                    name: data.name || "",
                    members: data.members || []
                });
            } else {
                console.error("Failed to fetch user group");
                navigate("/user-groups");
            }
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setLoading(false);
        }
    };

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

            const response = await fetch(`${API_BASE_URL}/user-groups/${id}`, {
                method: "PUT",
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
            console.error("Failed to update User Group:", err);
            alert("An unexpected error occurred.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm("Are you sure you want to delete this User Group?")) {
            try {
                const response = await fetch(`${API_BASE_URL}/user-groups/${id}`, {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token && { "Authorization": `Bearer ${token}` })
                    }
                });
                if (response.ok || response.status === 204) {
                    navigate("/user-groups");
                } else {
                    alert("Failed to delete user group");
                }
            } catch (error) {
                console.error("Error deleting user group:", error);
            }
        }
    };

    if (loading) {
        return <div style={{ padding: "24px" }}>Loading...</div>;
    }

    return (
        <div className="so-container" style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#f8fafc' }}>
            <header className="so-header" style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 24px', backgroundColor: '#fff', borderBottom: '1px solid #e2e8f0',
                position: 'sticky', top: 0, zIndex: 10
            }}>
                <div className="so-header-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <h1 className="so-title" style={{ fontSize: '20px', fontWeight: 600, color: '#000', margin: 0 }}>
                        {formData.name}
                    </h1>
                    <span className="so-status-badge" style={{
                        fontSize: '12px', padding: '4px 10px', borderRadius: '16px',
                        backgroundColor: '#dcfce7', color: '#166534', fontWeight: 500
                    }}>
                        Saved
                    </span>
                </div>
                <div className="so-header-right" style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={handleDelete}
                        className="so-btn-danger"
                        style={{
                            backgroundColor: '#fee2e2', color: '#ef4444', padding: '8px 16px',
                            borderRadius: '6px', border: '1px solid #fca5a5', cursor: 'pointer',
                            fontWeight: 500, fontSize: '14px'
                        }}
                    >
                        Delete
                    </button>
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

            <main className="so-main" style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                <form onSubmit={handleSubmit}>
                    <div className="so-card" style={{
                        backgroundColor: '#fff', borderRadius: '8px', padding: '24px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0',
                        maxWidth: '100%', margin: '0',
                        display: 'flex', gap: '32px', flexWrap: 'wrap'
                    }}>

                        {/* LEFT COLUMN: Name */}
                        <div style={{ flex: '1', minWidth: '350px' }}>
                            <div className="so-fg" style={{ marginBottom: '20px' }}>
                                <label className="so-label" style={{
                                    display: 'block', marginBottom: '8px', fontSize: '14px',
                                    fontWeight: 500, color: '#475569'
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

                        {/* RIGHT COLUMN: User Group Members */}
                        <div style={{ flex: '1', minWidth: '350px' }}>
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

export default DetailsUserGroup;