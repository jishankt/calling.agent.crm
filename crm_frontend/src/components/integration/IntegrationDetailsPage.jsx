import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Save, Copy, Check, ShieldCheck, RefreshCw } from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function IntegrationDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        integration_name: "",
        base_url: "",
        api_key: "",
        api_secret: "",
        sync_direction: "2_way",
        webhook_url: "",
        webhook_secret: "",
        is_active: true
    });
    const [loading, setLoading] = useState(false);
    const [copiedUrl, setCopiedUrl] = useState(false);
    const [copiedSecret, setCopiedSecret] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    const isERPNext = formData.integration_name === "ERPNext" || formData.integration_name === "ERP Integration";
    const isExchangeRate = formData.integration_name === "Exchange Rate API";
    useEffect(() => {
        if (id) {
            // First fetch generic integration to get the name, 
            // if it's ERPNext, the specific fetch will run next?
            // Actually, we should just fetch the integration by ID.
            fetchIntegration();
        }
    }, [id]);

    const fetchERPNextConfig = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/integrations/erpnext/config`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setFormData(prev => ({
                    ...prev,
                    integration_name: "ERPNext",
                    base_url: data.base_url || "",
                    api_key: data.api_key || "",
                    api_secret: data.api_secret || "",
                    sync_direction: data.sync_direction || "2_way",
                    webhook_url: data.webhook_url || "",
                    webhook_secret: data.webhook_secret || "",
                    is_active: data.is_active !== undefined ? data.is_active : true
                }));
            }
        } catch (e) {
            console.error("Failed to fetch tenant ERPNext config:", e);
        }
    };

    const fetchIntegration = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/integrations/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setFormData(data);
                
                // If it's ERPNext, fetch the specific config to get the webhook_url
                if (data.integration_name === "ERPNext" || data.integration_name === "ERP Integration") {
                    fetchERPNextConfig();
                }
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSaveSuccess(false);
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            
            if (isERPNext) {
                const res = await fetch(`${API_BASE_URL}/integrations/erpnext/config`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        base_url: formData.base_url,
                        api_key: formData.api_key,
                        api_secret: formData.api_secret,
                        sync_direction: formData.sync_direction,
                        is_active: formData.is_active
                    })
                });

                if (res.ok) {
                    const data = await res.json();
                    setFormData(prev => ({
                        ...prev,
                        webhook_url: data.webhook_url,
                        webhook_secret: data.webhook_secret
                    }));
                    setSaveSuccess(true);
                    setTimeout(() => setSaveSuccess(false), 3000);
                } else {
                    alert("Failed to save ERPNext tenant configuration");
                }
            } else {
                const url = `${API_BASE_URL}/integrations/${id}`;
                const method = "PUT";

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
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (textToCopy, type) => {
        navigator.clipboard.writeText(textToCopy);
        if (type === "url") {
            setCopiedUrl(true);
            setTimeout(() => setCopiedUrl(false), 2000);
        } else {
            setCopiedSecret(true);
            setTimeout(() => setCopiedSecret(false), 2000);
        }
    };

    return (
        <div className="layout-container" style={{ padding: "24px", width: "100%", boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px", minHeight: "48px" }}>
                <button
                    onClick={() => navigate("/integrations")}
                    style={{ background: "#f1f5f9", border: "1px solid #e2e8f0", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", padding: "6px 14px", borderRadius: "8px", color: "#475569", fontWeight: "600", fontSize: "13px", transition: "all 0.2s" }}
                >
                    <ArrowLeft size={16} /> Back
                </button>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: "24px", fontWeight: "800", color: "#0f172a", letterSpacing: "-0.02em", margin: "0" }}>
                        {isERPNext ? "ERPNext 2-Way Sync (Tenant Isolated)" : isExchangeRate ? "Exchange Rate API Integration" : "Edit Integration"}
                    </h1>
                </div>
            </div>

            {saveSuccess && (
                <div style={{ marginBottom: "20px", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "12px 16px", borderRadius: "8px", color: "#166534", display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "500" }}>
                    <Check size={18} /> ERPNext configuration saved successfully for your tenant!
                </div>
            )}

            <form onSubmit={handleSave} style={{ background: "white", padding: "32px", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", width: "100%", boxSizing: "border-box" }}>
                
                {/* Integration Name */}
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>Integration Name *</label>
                    <input
                        type="text"
                        required
                        value={formData.integration_name || (isERPNext ? "ERPNext" : "")}
                        onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                        disabled={true}
                        style={{ 
                            width: "100%", padding: "10px 14px", borderRadius: "8px", 
                            border: "1px solid #cbd5e1", fontSize: "14px", 
                            color: "#64748b", 
                            background: "#f8fafc", 
                            cursor: "not-allowed", 
                            outline: "none" 
                        }}
                    />
                </div>

                {/* ERPNext Specific Outbound Config */}
                {isERPNext && (
                    <>
                        <div style={{ marginBottom: "20px" }}>
                            <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                                ERPNext Base URL <span style={{ color: "#94a3b8", fontWeight: "400" }}>(e.g. http://157.173.96.252:8001 or https://your-domain.frappe.cloud)</span>
                            </label>
                            <input
                                type="text"
                                required={isERPNext}
                                value={formData.base_url || ""}
                                onChange={(e) => setFormData({ ...formData, base_url: e.target.value })}
                                style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none" }}
                            />
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
                            <div>
                                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                                    ERPNext API Key or Full Token
                                </label>
                                <input
                                    type="text"
                                    required={isERPNext}
                                    value={formData.api_key || ""}
                                    onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                                    autoComplete="off"
                                    style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none" }}
                                />
                            </div>
                            <div>
                                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                                    ERPNext API Secret
                                </label>
                                <input
                                    type="password"
                                    value={formData.api_secret || ""}
                                    onChange={(e) => setFormData({ ...formData, api_secret: e.target.value })}
                                    autoComplete="new-password"
                                    style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none" }}
                                />
                            </div>
                        </div>
                    </>
                )}

                {/* Exchange Rate API Specific Config */}
                {isExchangeRate && (
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                            Exchange Rate API Key
                        </label>
                        <input
                            type="password"
                            required={isExchangeRate}
                            value={formData.api_key || ""}
                            onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                            autoComplete="new-password"
                            style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none" }}
                        />
                    </div>
                )}

                {/* Generic / Custom Integration Config */}
                {!isERPNext && !isExchangeRate && (
                    <>
                        <div style={{ marginBottom: "20px" }}>
                            <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                                Base URL
                            </label>
                            <input
                                type="text"
                                value={formData.base_url || ""}
                                onChange={(e) => setFormData({ ...formData, base_url: e.target.value })}
                                style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none" }}
                            />
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
                            <div>
                                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                                    API Key
                                </label>
                                <input
                                    type="text"
                                    value={formData.api_key || ""}
                                    onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                                    autoComplete="off"
                                    style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none" }}
                                />
                            </div>
                            <div>
                                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>
                                    API Secret
                                </label>
                                <input
                                    type="password"
                                    value={formData.api_secret || ""}
                                    onChange={(e) => setFormData({ ...formData, api_secret: e.target.value })}
                                    autoComplete="new-password"
                                    style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", color: "#0f172a", outline: "none" }}
                                />
                            </div>
                        </div>
                    </>
                )}

                {isERPNext && (
                    <div style={{ marginBottom: "24px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#334155", fontSize: "13px" }}>Sync Direction</label>
                        <select
                            value={formData.sync_direction || "2_way"}
                            onChange={(e) => setFormData({ ...formData, sync_direction: e.target.value })}
                            style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", backgroundColor: "white", fontSize: "14px", color: "#0f172a" }}
                        >
                            <option value="2_way">2-Way Sync (CRM ↔ ERPNext)</option>
                            <option value="inbound_only">Inbound Only (ERPNext ➔ CRM)</option>
                            <option value="outbound_only">Outbound Only (CRM ➔ ERPNext)</option>
                        </select>
                    </div>
                )}

                {/* INBOUND WEBHOOK INSTRUCTIONS & CREDENTIALS FOR THIS TENANT */}
                {isERPNext && formData.webhook_secret && (
                    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "20px", marginBottom: "24px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", color: "#1e293b", fontWeight: "700", fontSize: "14px" }}>
                            <ShieldCheck size={18} color="#2563eb" />
                            Tenant Inbound Webhook Credentials (For ERPNext Webhook Settings)
                        </div>
                        <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#64748b", lineHeight: "1.5" }}>
                            Create a <strong>Webhook</strong> in your ERPNext DocType (<code>DocType: Lead</code>, <code>Event: on_update/after_insert</code>). Set the Request URL and Bearer Authorization header below:
                        </p>

                        <div style={{ marginBottom: "12px" }}>
                            <span style={{ fontSize: "12px", fontWeight: "600", color: "#475569", display: "block", marginBottom: "4px" }}>Request URL</span>
                            <div style={{ display: "flex", gap: "8px" }}>
                                <input
                                    type="text"
                                    readOnly
                                    value={formData.webhook_url}
                                    style={{ flex: 1, padding: "8px 12px", background: "white", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", fontFamily: "monospace", color: "#334155" }}
                                />
                                <button
                                    type="button"
                                    onClick={() => copyToClipboard(formData.webhook_url, "url")}
                                    style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 14px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}
                                >
                                    {copiedUrl ? <Check size={14} color="#16a34a" /> : <Copy size={14} />} {copiedUrl ? "Copied" : "Copy"}
                                </button>
                            </div>
                        </div>

                        <div>
                            <span style={{ fontSize: "12px", fontWeight: "600", color: "#475569", display: "block", marginBottom: "4px" }}>Authorization Header Token (Bearer)</span>
                            <div style={{ display: "flex", gap: "8px" }}>
                                <input
                                    type="text"
                                    readOnly
                                    value={`Bearer ${formData.webhook_secret}`}
                                    style={{ flex: 1, padding: "8px 12px", background: "white", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", fontFamily: "monospace", color: "#334155" }}
                                />
                                <button
                                    type="button"
                                    onClick={() => copyToClipboard(formData.webhook_secret, "secret")}
                                    style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 14px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}
                                >
                                    {copiedSecret ? <Check size={14} color="#16a34a" /> : <Copy size={14} />} {copiedSecret ? "Copied" : "Copy"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Active Checkbox */}
                <div style={{ marginBottom: "32px", marginTop: "12px" }}>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "10px", cursor: "pointer", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                        <input
                            type="checkbox"
                            checked={formData.is_active}
                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                            style={{ width: "18px", height: "18px", cursor: "pointer", accentColor: "#2563eb" }}
                        />
                        <span style={{ fontWeight: "600", color: "#0f172a", fontSize: "14px" }}>Enable Integration</span>
                    </label>
                </div>

                {/* Save Button */}
                <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "20px", display: "flex", justifyContent: "flex-end" }}>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{ background: "#2563eb", color: "white", padding: "10px 24px", borderRadius: "8px", display: "flex", alignItems: "center", gap: "8px", border: "none", cursor: "pointer", opacity: loading ? 0.7 : 1, fontSize: "14px", fontWeight: "600", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
                    >
                        <Save size={16} /> {loading ? "Saving..." : "Save Configuration"}
                    </button>
                </div>
            </form>
        </div>
    );
}

