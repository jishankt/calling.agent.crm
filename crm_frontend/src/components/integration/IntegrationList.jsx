import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

export default function IntegrationList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const [integrations, setIntegrations] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchIntegrations();
    }, []);

    const fetchIntegrations = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/integrations`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setIntegrations(data);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this integration?")) return;
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            await fetch(`${API_BASE_URL}/integrations/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchIntegrations();
        } catch (e) {
            console.error(e);
        }
    };

    const standardIntegrations = [
        { integration_name: "ERPNext", is_active: false, is_configured: false },
        { integration_name: "Exchange Rate API", is_active: false, is_configured: false }
    ];

    const combinedIntegrations = [...integrations];
    standardIntegrations.forEach(std => {
        if (!integrations.find(i => i.integration_name === std.integration_name)) {
            combinedIntegrations.push({ ...std, id: `new_${std.integration_name}` });
        }
    });

    return (
        <div className="layout-container" style={{ padding: "24px", width: "100%", boxSizing: "border-box" }}>
            <style>{`
        .integration-row {
          border-bottom: 1px solid #e2e8f0;
          cursor: pointer;
          transition: background-color 0.15s ease;
          height: 56px;
        }
        .integration-row:hover {
          background-color: #f8fafc;
        }
        .btn-edit, .btn-delete {
          padding: 6px 14px;
          border-radius: 6px;
          transition: all 0.2s;
          font-size: 13px;
        }
        .btn-edit:hover {
          background-color: #eff6ff !important;
        }
        .btn-delete:hover {
          background-color: #fef2f2 !important;
        }
      `}</style>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "24px", minHeight: "48px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: "26px", fontWeight: "800", color: "#0f172a", letterSpacing: "-0.02em", margin: "0" }}>Integrations</h1>
                    <span style={{ fontSize: "13px", color: "#64748b", fontWeight: "500" }}>Manage system connections</span>
                </div>
                <button
                    onClick={() => navigate("/integration/new")}
                    style={{ background: "#2563eb", color: "white", padding: "8px 16px", borderRadius: "8px", display: "flex", alignItems: "center", gap: "6px", border: "none", cursor: "pointer", fontSize: "14px", fontWeight: "600", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
                >
                    <Plus size={16} /> New Integration
                </button>
            </div>

            <div style={{ background: "white", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", whiteSpace: "nowrap" }}>
                    <thead style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", height: "44px" }}>
                        <tr>
                            <th style={{ padding: "10px 16px", textAlign: "left", color: "#64748b", fontWeight: "700", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Name</th>
                            <th style={{ padding: "10px 16px", textAlign: "left", color: "#64748b", fontWeight: "700", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Status</th>
                            <th style={{ padding: "10px 16px", textAlign: "right", color: "#64748b", fontWeight: "700", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginateItems(combinedIntegrations, __pgPage, __pgSize).map(intg => {
                            const isConfigured = intg.is_configured !== false;
                            return (
                                <tr
                                    key={intg.id}
                                    className="integration-row"
                                    onClick={() => isConfigured ? navigate(`/integration/${intg.id}`) : navigate(`/integration/new?name=${encodeURIComponent(intg.integration_name)}`)}
                                >
                                    <td style={{ padding: "10px 16px", fontSize: "13px", color: "#334155", fontWeight: "500", verticalAlign: "middle" }}>{intg.integration_name}</td>
                                    <td style={{ padding: "10px 16px", verticalAlign: "middle" }}>
                                        {!isConfigured ? (
                                            <span style={{
                                                padding: "4px 10px",
                                                borderRadius: "9999px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                background: "#f1f5f9",
                                                color: "#64748b"
                                            }}>
                                                Not Configured
                                            </span>
                                        ) : (
                                            <span style={{
                                                padding: "4px 10px",
                                                borderRadius: "9999px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                background: intg.is_active ? "#dcfce7" : "#fef2f2",
                                                color: intg.is_active ? "#166534" : "#991b1b"
                                            }}>
                                                {intg.is_active ? "Active" : "Inactive"}
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: "10px 16px", textAlign: "right", verticalAlign: "middle" }}>
                                        <button
                                            className="btn-edit"
                                            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#3b82f6", fontWeight: "600", marginRight: "8px" }}
                                        >
                                            Edit
                                        </button>
                                        {isConfigured && (
                                            <button
                                                className="btn-delete"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDelete(intg.id);
                                                }}
                                                style={{ background: "transparent", border: "none", cursor: "pointer", color: "#ef4444", fontWeight: "600" }}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        {combinedIntegrations.length === 0 && (
                            <tr>
                                <td colSpan="3" style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                                    No integrations found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
      <PaginationBar
        totalItems={(combinedIntegrations || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
        </div>
    );
}
