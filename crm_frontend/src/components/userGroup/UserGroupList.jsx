import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const UserGroupList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const [userGroups, setUserGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    useEffect(() => {
        fetchUserGroups();
    }, []);

    const fetchUserGroups = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/user-groups/`, {
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { "Authorization": `Bearer ${token}` })
                }
            });
            if (response.ok) {
                const data = await response.json();
                setUserGroups(data);
            } else {
                console.error("Failed to fetch user groups");
            }
        } catch (error) {
            console.error("Error fetching user groups:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRowClick = (id) => {
        navigate(`/user-groups/${id}`);
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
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
                    // Refresh the list after successful deletion
                    fetchUserGroups();
                } else {
                    alert("Failed to delete user group");
                }
            } catch (error) {
                console.error("Error deleting user group:", error);
            }
        }
    };

    return (
        <div style={{ padding: "24px", backgroundColor: "#f8fafc", minHeight: "100vh" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h1 style={{ fontSize: "24px", fontWeight: "600", color: "#0f172a", margin: 0 }}>User Groups</h1>
                <button
                    onClick={() => navigate("/user-groups/new")}
                    style={{
                        backgroundColor: "#099268", color: "#fff", padding: "8px 16px",
                        borderRadius: "6px", border: "none", cursor: "pointer", fontWeight: "500"
                    }}
                >
                    + Add User Group
                </button>
            </div>

            <div style={{ backgroundColor: "#fff", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ backgroundColor: "#f1f5f9", borderBottom: "1px solid #e2e8f0" }}>
                            <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "14px", color: "#475569", fontWeight: "600" }}>Name</th>
                            <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "14px", color: "#475569", fontWeight: "600" }}>Members Count</th>
                            <th style={{ padding: "12px 16px", textAlign: "right", fontSize: "14px", color: "#475569", fontWeight: "600" }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="3" style={{ padding: "16px", textAlign: "center", color: "#64748b" }}>Loading...</td>
                            </tr>
                        ) : userGroups.length === 0 ? (
                            <tr>
                                <td colSpan="3" style={{ padding: "16px", textAlign: "center", color: "#64748b" }}>No User Groups found.</td>
                            </tr>
                        ) : (
                            paginateItems(userGroups, __pgPage, __pgSize).map((group) => (
                                <tr
                                    key={group.id}
                                    onClick={() => handleRowClick(group.id)}
                                    style={{ borderBottom: "1px solid #e2e8f0", cursor: "pointer", transition: "background-color 0.2s" }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f8fafc"}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                >
                                    <td style={{ padding: "12px 16px", fontSize: "14px", color: "#0f172a" }}>{group.name}</td>
                                    <td style={{ padding: "12px 16px", fontSize: "14px", color: "#64748b" }}>{group.members ? group.members.length : 0}</td>
                                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                                        <button
                                            onClick={(e) => handleDelete(group.id, e)}
                                            style={{
                                                backgroundColor: "transparent",
                                                border: "none",
                                                color: "#ef4444",
                                                cursor: "pointer",
                                                padding: "4px 8px",
                                                borderRadius: "4px",
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center"
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#fee2e2"}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                            title="Delete"
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="3 6 5 6 21 6"></polyline>
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                            </svg>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
      <PaginationBar
        totalItems={(userGroups || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
        </div>
    );
};

export default UserGroupList;
