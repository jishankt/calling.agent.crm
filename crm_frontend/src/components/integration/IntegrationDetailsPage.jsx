import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function IntegrationDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const isNew = id === "new";

    const [formData, setFormData] = useState({
        integration_name: isNew ? (searchParams.get("name") || "") : "",
        base_url: "",
        api_key: "",
        is_active: true
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isNew) {
            fetchIntegration();
        }
    }, [id]);

    const fetchIntegration = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/integrations/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setFormData(data);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const url = isNew ? `${API_BASE_URL}/integrations` : `${API_BASE_URL}/integrations/${id}`;
            const method = isNew ? "POST" : "PUT";

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                navigate("/integrations");
            } else {
                alert("Failed to save integration");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="layout-container" style={{ padding: "24px", width: "100%", boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px", minHeight: "48px" }}>
                <button
                    onClick={() => navigate("/integrations")}
                    style={{ background: "#f1f5f9", border: "1px solid #e2e8f0", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", padding: "6px 14px", borderRadius: "8px", color: "#475569", fontWeight: "600", fontSize: "13px", transition: "all 0.2s" }}
                    onMouseOver={(e) => { e.currentTarget.style.background = "#e2e8f0"; e.currentTarget.style.color = "#0f172a"; }}
                    onMouseOut={(e) => { e.currentTarget.style.background = "#f1f5f9"; e.currentTarget.style.color = "#475569"; }}
                >
                    <ArrowLeft size={16} /> Back
                </button>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: "26px", fontWeight: "800", color: "#0f172a", letterSpacing: "-0.02em", margin: "0" }}>
                        {isNew ? "New Integration" : "Edit Integration"}
                    </h1>
                </div>
            </div>

            <form onSubmit={handleSave} style={{ background: "white", padding: "32px", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", width: "100%", boxSizing: "border-box" }}>
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>Integration Name *</label>
                    {isNew ? (
                        <select
                            required
                            value={formData.integration_name}
                            onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                            style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", backgroundColor: "white", fontSize: "14px", color: "#0f172a", outline: "none", transition: "border-color 0.2s" }}
                            onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
                            onBlur={(e) => e.target.style.borderColor = "#cbd5e1"}
                        >
                            <option value="">-- Select Integration --</option>
                            <option value="Exchange Rate API">Exchange Rate API</option>
                            <option value="ERP Integration">ERP Integration</option>
                            <option value="Custom API">Custom API</option>
                        </select>
                    ) : (
                        <input
                            type="text"
                            required
                            value={formData.integration_name}
                            onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                            style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#64748b", background: "#f8fafc", cursor: "not-allowed", outline: "none" }}
                            disabled={formData.integration_name === "Exchange Rate API" || formData.integration_name === "ERP Integration"}
                        />
                    )}
                </div>

                {formData.integration_name !== "Exchange Rate API" && (
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                            Base URL {formData.integration_name === "ERP Integration" && <span style={{color: "#94a3b8", fontWeight: "400"}}>(e.g. http://157.173.96.252:8001)</span>}
                        </label>
                        <input
                            type="text"
                            autoComplete="off"
                            value={formData.base_url || ""}
                            onChange={(e) => setFormData({ ...formData, base_url: e.target.value })}
                            style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none", transition: "border-color 0.2s" }}
                            onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
                            onBlur={(e) => e.target.style.borderColor = "#cbd5e1"}
                            placeholder="Enter Base URL (if applicable)"
                        />
                    </div>
                )}

                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                        {formData.integration_name === "Exchange Rate API" ? "Exchange Rate API Key" : formData.integration_name === "ERP Integration" ? "ERP Token" : "API Key"}
                    </label>
                    <input
                        type="password"
                        autoComplete="new-password"
                        value={formData.api_key || ""}
                        onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                        style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none", transition: "border-color 0.2s" }}
                        onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
                        onBlur={(e) => e.target.style.borderColor = "#cbd5e1"}
                        placeholder={formData.integration_name === "Exchange Rate API" ? "Enter Exchange Rate API Key" : formData.integration_name === "ERP Integration" ? "Enter ERP Token (e.g. token c0d0...)" : "Enter API Key"}
                    />
                </div>

                <div style={{ marginBottom: "32px", marginTop: "12px" }}>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "10px", cursor: "pointer", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                        <input
                            type="checkbox"
                            checked={formData.is_active}
                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                            style={{ width: "18px", height: "18px", cursor: "pointer", accentColor: "#2563eb" }}
                        />
                        <span style={{ fontWeight: "600", color: "#0f172a", fontSize: "14px" }}>Active Integration</span>
                    </label>
                </div>

                <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "20px", display: "flex", justifyContent: "flex-end" }}>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{ background: "#2563eb", color: "white", padding: "10px 24px", borderRadius: "8px", display: "flex", alignItems: "center", gap: "8px", border: "none", cursor: "pointer", opacity: loading ? 0.7 : 1, fontSize: "14px", fontWeight: "600", boxShadow: "0 1px 2px rgba(0,0,0,0.05)", transition: "all 0.2s" }}
                        onMouseOver={(e) => { if(!loading) e.currentTarget.style.background = "#1d4ed8"; }}
                        onMouseOut={(e) => { if(!loading) e.currentTarget.style.background = "#2563eb"; }}
                    >
                        <Save size={16} /> {loading ? "Saving..." : "Save Configuration"}
                    </button>
                </div>
            </form>
        </div>
    );
}
