import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Copy, Check, ShieldCheck, MoreVertical, Settings } from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";
import CustomizeFormModal from "../CustomizeFormModal";

const pageCss = `
  .clp-int-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-int-page .clp-save-btn-compact,
  .clp-int-page .clp-save-btn-compact .button-outer,
  .clp-int-page .clp-save-btn-compact .button-inner,
  .clp-int-page .clp-btn,
  .clp-int-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
  .int-copy-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 14px;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px;
    cursor: pointer;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    flex-shrink: 0;
  }
  .int-copy-btn:hover {
    background: var(--clp-card-bg, #ffffff);
    border-color: #94a3b8;
  }
`;

export default function CreateIntegration() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const integrationNameFromUrl = searchParams.get("name") || "";
    const moreMenuRef = useRef(null);

    const [formData, setFormData] = useState({
        integration_name: integrationNameFromUrl,
        base_url: "",
        api_key: "",
        api_secret: "",
        sync_direction: "2_way",
        webhook_url: "",
        webhook_secret: "",
        is_active: true,
    });
    const [loading, setLoading] = useState(false);
    const [copiedUrl, setCopiedUrl] = useState(false);
    const [copiedSecret, setCopiedSecret] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

    const isERPNext =
        formData.integration_name === "ERPNext" ||
        formData.integration_name === "ERP Integration" ||
        integrationNameFromUrl === "ERP Integration" ||
        integrationNameFromUrl === "ERPNext";
    const isExchangeRate =
        formData.integration_name === "Exchange Rate API" ||
        integrationNameFromUrl === "Exchange Rate API";

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    useEffect(() => {
        if (isERPNext) {
            fetchERPNextConfig();
        }
    }, []);

    const fetchERPNextConfig = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/integrations/erpnext/config`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setFormData((prev) => ({
                    ...prev,
                    integration_name: "ERPNext",
                    base_url: data.base_url || "",
                    api_key: data.api_key || "",
                    api_secret: data.api_secret || "",
                    sync_direction: data.sync_direction || "2_way",
                    webhook_url: data.webhook_url || "",
                    webhook_secret: data.webhook_secret || "",
                    is_active: data.is_active !== undefined ? data.is_active : true,
                }));
            }
        } catch (e) {
            console.error("Failed to fetch tenant ERPNext config:", e);
        }
    };

    const handleSave = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        setLoading(true);
        setSaveSuccess(false);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");

            if (isERPNext) {
                const res = await fetch(`${API_BASE_URL}/integrations/erpnext/config`, {
                    method: "POST",
                    signal: controller.signal,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        base_url: formData.base_url,
                        api_key: formData.api_key,
                        api_secret: formData.api_secret,
                        sync_direction: formData.sync_direction,
                        is_active: formData.is_active,
                    }),
                });

                if (res.ok) {
                    const data = await res.json();
                    setFormData((prev) => ({
                        ...prev,
                        webhook_url: data.webhook_url,
                        webhook_secret: data.webhook_secret,
                    }));
                    setSaveSuccess(true);
                    setTimeout(() => setSaveSuccess(false), 3000);
                } else {
                    const errData = await res.json().catch(() => ({}));
                    alert(errData.detail || "Failed to save ERPNext tenant configuration");
                }
            } else {
                const payload = {
                    integration_name: formData.integration_name,
                    base_url: formData.base_url || null,
                    api_key: formData.api_key || null,
                    api_secret: formData.api_secret || null,
                    sync_direction: formData.sync_direction || "2_way",
                    is_active: formData.is_active,
                };
                const res = await fetch(`${API_BASE_URL}/integrations/`, {
                    method: "POST",
                    signal: controller.signal,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                });

                if (res.ok) {
                    navigate("/integrations");
                } else {
                    const errData = await res.json().catch(() => ({}));
                    alert(errData.detail || "Failed to save integration");
                }
            }
        } catch (e) {
            console.error(e);
            if (e.name === "AbortError") {
                alert("Request timed out. Please check if the backend server is running and try again.");
            } else {
                alert("Network error while saving integration.");
            }
        } finally {
            clearTimeout(timeoutId);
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

    const pageTitle = isERPNext
        ? "ERPNext 2-Way Sync (Tenant Isolated)"
        : isExchangeRate
            ? "Exchange Rate API Integration"
            : "New Integration";

    return (
        <>
            <style>{pageCss}</style>
            <div className="clp-page clp-int-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate("/integrations")}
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
                            <h1 className="clp-title">{pageTitle}</h1>
                            <span className="clp-status-pill">
                                <span className="clp-status-dot" />
                                Not Saved
                            </span>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <div style={{ position: "relative" }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="clp-more-menu-btn"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                title="More Options"
                            >
                                <MoreVertical size={14} />
                            </button>
                            {menuOpen && (
                                <div className="clp-more-dropdown-menu">
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className="clp-more-dropdown-item"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            setShowCustomizeModal(true);
                                        }}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={() => navigate("/integrations")}
                        >
                            Discard
                        </button>

                        <button
                            type="submit"
                            form="integrationCreateForm"
                            className="primary-btn-3d clp-save-btn-compact"
                            disabled={loading}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                        <Check size={14} strokeWidth={2.5} />
                                        {loading ? "Saving..." : "Save Configuration"}
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                <main className="clp-workspace">
                    <div className="clp-container">
                        {saveSuccess && (
                            <div
                                style={{
                                    marginBottom: "16px",
                                    background: "rgba(16, 185, 129, 0.12)",
                                    border: "1px solid rgba(16, 185, 129, 0.35)",
                                    padding: "12px 16px",
                                    borderRadius: "6px",
                                    color: "#059669",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    fontSize: "14px",
                                    fontWeight: 500,
                                }}
                            >
                                <Check size={18} /> ERPNext configuration saved successfully for your tenant!
                            </div>
                        )}

                        <form id="integrationCreateForm" onSubmit={handleSave} className="clp-form-column">
                            {/* Section 01: Integration Details */}
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Integration Details</h2>
                                            <p className="clp-section-desc">Configure integration credentials and status</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    <div className="clp-grid-2">
                                        <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                            <label className="clp-label">
                                                Integration Name <span style={{ color: "#ef4444" }}>*</span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                className="clp-input"
                                                value={formData.integration_name || (isERPNext ? "ERPNext" : "")}
                                                onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                                                disabled={isERPNext || isExchangeRate}
                                                style={
                                                    isERPNext || isExchangeRate
                                                        ? { background: "var(--clp-card-subtle, #f8fafc)", color: "var(--clp-text-secondary, #64748b)", cursor: "not-allowed" }
                                                        : undefined
                                                }
                                            />
                                        </div>

                                        {isERPNext && (
                                            <>
                                                <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                                    <label className="clp-label">
                                                        ERPNext Base URL{" "}
                                                        <span style={{ color: "var(--clp-text-muted, #94a3b8)", fontWeight: 400, textTransform: "none" }}>
                                                            (e.g. http://157.173.96.252:8001 or https://your-domain.frappe.cloud)
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required={isERPNext}
                                                        className="clp-input"
                                                        value={formData.base_url || ""}
                                                        onChange={(e) => setFormData({ ...formData, base_url: e.target.value })}
                                                    />
                                                </div>

                                                <div className="clp-form-group">
                                                    <label className="clp-label">ERPNext API Key or Full Token</label>
                                                    <input
                                                        type="text"
                                                        required={isERPNext}
                                                        className="clp-input"
                                                        value={formData.api_key || ""}
                                                        onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                                                        autoComplete="off"
                                                    />
                                                </div>

                                                <div className="clp-form-group">
                                                    <label className="clp-label">ERPNext API Secret</label>
                                                    <input
                                                        type="password"
                                                        className="clp-input"
                                                        value={formData.api_secret || ""}
                                                        onChange={(e) => setFormData({ ...formData, api_secret: e.target.value })}
                                                        autoComplete="new-password"
                                                    />
                                                </div>

                                                <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                                    <label className="clp-label">Sync Direction</label>
                                                    <select
                                                        className="clp-input"
                                                        value={formData.sync_direction || "2_way"}
                                                        onChange={(e) => setFormData({ ...formData, sync_direction: e.target.value })}
                                                    >
                                                        <option value="2_way">2-Way Sync (CRM ↔ ERPNext)</option>
                                                        <option value="inbound_only">Inbound Only (ERPNext ➔ CRM)</option>
                                                        <option value="outbound_only">Outbound Only (CRM ➔ ERPNext)</option>
                                                    </select>
                                                </div>
                                            </>
                                        )}

                                        {isExchangeRate && (
                                            <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                                <label className="clp-label">Exchange Rate API Key</label>
                                                <input
                                                    type="password"
                                                    required={isExchangeRate}
                                                    className="clp-input"
                                                    value={formData.api_key || ""}
                                                    onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                                                    autoComplete="new-password"
                                                />
                                            </div>
                                        )}

                                        {!isERPNext && !isExchangeRate && (
                                            <>
                                                <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                                    <label className="clp-label">Base URL</label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.base_url || ""}
                                                        onChange={(e) => setFormData({ ...formData, base_url: e.target.value })}
                                                    />
                                                </div>

                                                <div className="clp-form-group">
                                                    <label className="clp-label">API Key</label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.api_key || ""}
                                                        onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                                                        autoComplete="off"
                                                    />
                                                </div>

                                                <div className="clp-form-group">
                                                    <label className="clp-label">API Secret</label>
                                                    <input
                                                        type="password"
                                                        className="clp-input"
                                                        value={formData.api_secret || ""}
                                                        onChange={(e) => setFormData({ ...formData, api_secret: e.target.value })}
                                                        autoComplete="new-password"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                            <label className="clp-label">Enable Integration</label>
                                            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                                                <span
                                                    style={{
                                                        fontSize: "13px",
                                                        fontWeight: formData.is_active ? 600 : 500,
                                                        color: formData.is_active ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)",
                                                    }}
                                                >
                                                    Active
                                                </span>
                                                <ToggleSwitch
                                                    id="int-create-active"
                                                    name="is_active"
                                                    checked={formData.is_active}
                                                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                                />
                                                <span
                                                    style={{
                                                        fontSize: "13px",
                                                        fontWeight: !formData.is_active ? 600 : 500,
                                                        color: !formData.is_active ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)",
                                                    }}
                                                >
                                                    Inactive
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Section 02: Inbound Webhook Credentials */}
                            {isERPNext && formData.webhook_secret && (
                                <section className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h2 className="clp-section-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                    <ShieldCheck size={16} color="#2563eb" />
                                                    Tenant Inbound Webhook Credentials
                                                </h2>
                                                <p className="clp-section-desc">For ERPNext Webhook Settings</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="clp-section-body">
                                        <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "var(--clp-text-secondary, #64748b)", lineHeight: "1.5" }}>
                                            Create a <strong>Webhook</strong> in your ERPNext DocType (<code>DocType: Lead</code>, <code>Event: on_update/after_insert</code>). Set the Request URL and Bearer Authorization header below:
                                        </p>

                                        <div className="clp-form-group" style={{ marginBottom: "14px" }}>
                                            <label className="clp-label">Request URL</label>
                                            <div style={{ display: "flex", gap: "8px" }}>
                                                <input
                                                    type="text"
                                                    readOnly
                                                    className="clp-input"
                                                    value={formData.webhook_url}
                                                    style={{ flex: 1, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" }}
                                                />
                                                <button
                                                    type="button"
                                                    className="int-copy-btn"
                                                    onClick={() => copyToClipboard(formData.webhook_url, "url")}
                                                >
                                                    {copiedUrl ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                                                    {copiedUrl ? "Copied" : "Copy"}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="clp-form-group">
                                            <label className="clp-label">Authorization Header Token (Bearer)</label>
                                            <div style={{ display: "flex", gap: "8px" }}>
                                                <input
                                                    type="text"
                                                    readOnly
                                                    className="clp-input"
                                                    value={`Bearer ${formData.webhook_secret}`}
                                                    style={{ flex: 1, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" }}
                                                />
                                                <button
                                                    type="button"
                                                    className="int-copy-btn"
                                                    onClick={() => copyToClipboard(formData.webhook_secret, "secret")}
                                                >
                                                    {copiedSecret ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                                                    {copiedSecret ? "Copied" : "Copy"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            )}
                        </form>
                    </div>
                </main>

                {showCustomizeModal && (
                    <CustomizeFormModal
                        doctype="Integration"
                        isOpen={showCustomizeModal}
                        onClose={() => setShowCustomizeModal(false)}
                        discoveredSections={[
                            {
                                key: "main",
                                label: "Integration Details",
                                order: 1,
                                columns: 2,
                                fields: [
                                    { fieldname: "integration_name", label: "Integration Name", fieldtype: "Data", reqd: 1, order: 1 },
                                    { fieldname: "base_url", label: "Base URL", fieldtype: "Data", order: 2 },
                                    { fieldname: "api_key", label: "API Key", fieldtype: "Data", order: 3 },
                                    { fieldname: "api_secret", label: "API Secret", fieldtype: "Password", order: 4 },
                                    { fieldname: "sync_direction", label: "Sync Direction", fieldtype: "Select", order: 5 },
                                    { fieldname: "is_active", label: "Enable Integration", fieldtype: "Check", order: 6 },
                                ],
                            },
                        ]}
                    />
                )}
            </div>
        </>
    );
}
