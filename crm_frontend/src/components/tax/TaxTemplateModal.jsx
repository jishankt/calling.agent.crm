import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X, Tag, AlertCircle, CheckCircle2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";

export default function TaxTemplateModal({ isOpen, onClose, onSuccess, initialData, isEditing, isPage = false }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        is_active: true
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    useEffect(() => {
        if (isOpen) {
            if (initialData && isEditing) {
                setFormData({
                    name: initialData.name || "",
                    description: initialData.description || "",
                    is_active: initialData.is_active !== false
                });
            } else {
                setFormData({
                    name: "",
                    description: "",
                    is_active: true
                });
            }
            setError("");
            setSuccess("");
        }
    }, [isOpen, initialData, isEditing]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            setError("Tax Template Name is required");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const url = isEditing
                ? `${API_BASE_URL}/tax-templates/${initialData.id}`
                : `${API_BASE_URL}/tax-templates/`;
            const method = isEditing ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    description: formData.description.trim() || null,
                    is_active: formData.is_active
                }),
            });

            if (res.ok) {
                const data = await res.json();
                const createdName = data?.name || formData.name.trim();
                sessionStorage.setItem("newlyCreatedItemTaxTemplate", createdName);
                if (location.state?.rowIndex !== undefined && location.state?.rowIndex !== null) {
                    sessionStorage.setItem("newlyCreatedItemTaxTemplateRowIndex", String(location.state.rowIndex));
                }
                setSuccess(isEditing ? "Tax Template updated successfully!" : "Tax Template created successfully!");
                setTimeout(() => {
                    onSuccess?.(data);
                    if (isPage) {
                        if (location.state?.returnUrl) {
                            navigate(location.state.returnUrl);
                        } else {
                            navigate(-1);
                        }
                    } else {
                        onClose?.();
                    }
                }, isPage ? 400 : 1500);
            } else {
                const errData = await res.json();
                setError(errData.detail || "Failed to save tax template");
            }
        } catch (err) {
            console.error("Error saving tax template:", err);
            setError("Error connecting to server");
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen && !isPage) return null;

    if (isPage) {
        const handleBack = () => {
            if (location.state?.returnUrl) {
                navigate(location.state.returnUrl);
            } else {
                navigate(-1);
            }
        };

        return (
            <div className="clp-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <div className="clp-title-row">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={handleBack}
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

                            <h1 className="clp-title">{isEditing ? "Edit Tax Template" : "New Tax Template"}</h1>
                            <div className="clp-status-pill">
                                <div className={`clp-status-dot ${!isEditing ? "not-saved" : ""}`} />
                                {isEditing ? "Saved" : "Not Saved"}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSubmit}
                            disabled={saving}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                            style={{ width: 11, height: 11 }}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        {saving ? "Saving..." : isEditing ? "Update" : "Save"}
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                <main className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-section-stack">
                            {error && (
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        padding: "12px 16px",
                                        borderRadius: "10px",
                                        background: "rgba(239, 68, 68, 0.1)",
                                        border: "1px solid rgba(239, 68, 68, 0.25)",
                                        color: "#dc2626",
                                        fontSize: "13px",
                                        fontWeight: 500,
                                    }}
                                >
                                    <AlertCircle size={16} />
                                    <span>{error}</span>
                                </div>
                            )}
                            {success && (
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        padding: "12px 16px",
                                        borderRadius: "10px",
                                        background: "rgba(16, 185, 129, 0.1)",
                                        border: "1px solid rgba(16, 185, 129, 0.25)",
                                        color: "#059669",
                                        fontSize: "13px",
                                        fontWeight: 500,
                                    }}
                                >
                                    <CheckCircle2 size={16} />
                                    <span>{success}</span>
                                </div>
                            )}

                            <form
                                onSubmit={handleSubmit}
                                className="clp-section-stack"
                                style={{ display: "flex", flexDirection: "column", gap: "16px" }}
                            >
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Tax Template Information</h3>
                                                <p className="clp-section-desc">
                                                    Define the item tax template name and active status
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="clp-section-body">
                                        <div className="clp-grid-2">
                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    Tax Template Name <span className="clp-required-star">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    className="clp-input"
                                                    placeholder="e.g., GST 18% Template"
                                                    value={formData.name}
                                                    onChange={(e) => handleChange("name", e.target.value)}
                                                    autoFocus
                                                    disabled={saving}
                                                />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">Status</label>
                                                <div style={{ display: "flex", alignItems: "center", minHeight: "34px", paddingTop: "2px" }}>
                                                    <ToggleSwitch
                                                        id="tax-template-page-active"
                                                        name="is_active"
                                                        checked={formData.is_active}
                                                        onChange={(e) => handleChange("is_active", e.target.checked)}
                                                        disabled={saving}
                                                        label="Active"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Description &amp; Notes</h3>
                                                <p className="clp-section-desc">
                                                    Optional description for this item tax template
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="clp-section-body">
                                        <div className="clp-form-group">
                                            <label className="clp-label">Description</label>
                                            <textarea
                                                className="clp-textarea"
                                                rows={4}
                                                placeholder="Enter template description..."
                                                value={formData.description}
                                                onChange={(e) => handleChange("description", e.target.value)}
                                                disabled={saving}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

                .tt-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(15, 14, 30, 0.55);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    backdrop-filter: blur(5px);
                }

                .tt-modal {
                    background: #f5f4fb;
                    width: 550px;
                    max-width: 90vw;
                    border-radius: 20px;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
                    font-family: 'DM Sans', sans-serif;
                    animation: ttSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
                }

                @keyframes ttSlide {
                    from { opacity: 0; transform: translateY(14px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .tt-header {
                    height: 68px;
                    padding: 0 28px;
                    border-bottom: 1px solid #e4e2f0;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-shrink: 0;
                }

                .tt-header-left {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .tt-header-icon {
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    background: linear-gradient(135deg, #0e8a66, #0a6b50);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .tt-header-icon svg {
                    width: 18px;
                    height: 18px;
                    stroke: #fff;
                    stroke-width: 2;
                }

                .tt-title {
                    font-family: 'Sora', sans-serif;
                    font-size: 16px;
                    font-weight: 600;
                    color: #1c1b2e;
                    margin: 0;
                }

                .tt-close {
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    background: #f5f4fb;
                    border: 1px solid #e4e2f0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    color: #7a788e;
                    transition: all 0.15s;
                }

                .tt-close:hover {
                    background: #edeaf8;
                    color: #1c1b2e;
                    border-color: #c0bde0;
                }

                .tt-body {
                    padding: 28px;
                }

                .tt-group {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    margin-bottom: 20px;
                }

                .tt-label {
                    font-size: 11.5px;
                    font-weight: 700;
                    color: #6b6884;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .tt-label-required::after {
                    content: ' *';
                    color: #ef4444;
                }

                .tt-input, .tt-textarea {
                    padding: 12px 16px;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 12px;
                    font-size: 15px;
                    font-family: 'DM Sans', sans-serif;
                    color: #1e293b;
                    background: #fff;
                    outline: none;
                    transition: all 0.2s;
                    width: 100%;
                    box-sizing: border-box;
                }

                .tt-input {
                    height: 46px;
                }

                .tt-textarea {
                    resize: vertical;
                    min-height: 80px;
                }

                .tt-input:focus, .tt-textarea:focus {
                    border-color: #0e8a66;
                    box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
                }

                .tt-checkbox {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                    padding: 8px 0;
                }

                .tt-checkbox input {
                    width: 18px;
                    height: 18px;
                    accent-color: #0e8a66;
                    cursor: pointer;
                }

                .tt-checkbox span {
                    font-size: 13.5px;
                    font-weight: 500;
                    color: #2d2a44;
                }

                .tt-alert {
                    padding: 12px 16px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 13.5px;
                }

                .tt-alert-error {
                    background: #fee2e2;
                    color: #991b1b;
                    border: 1px solid #fecaca;
                }

                .tt-alert-success {
                    background: #e0f2e9;
                    color: #0a6b50;
                    border: 1px solid #b4dfcf;
                }

                .tt-footer {
                    padding: 18px 28px;
                    border-top: 1px solid #e4e2f0;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 12px;
                    flex-shrink: 0;
                }

                .tt-btn {
                    height: 42px;
                    padding: 0 24px;
                    border-radius: 10px;
                    font-size: 13.5px;
                    font-weight: 600;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    transition: all 0.15s;
                    font-family: 'DM Sans', sans-serif;
                    border: none;
                }

                .tt-btn-secondary {
                    background: #fff;
                    border: 1.5px solid #e4e2f0;
                    color: #6b6884;
                }

                .tt-btn-secondary:hover {
                    background: #f5f4fb;
                    border-color: #c0bde0;
                    color: #1c1b2e;
                }

                .tt-btn-primary {
                    background: linear-gradient(135deg, #0e8a66, #0a6b50);
                    color: #fff;
                    font-family: 'Sora', sans-serif;
                }

                .tt-btn-primary:hover:not(:disabled) {
                    opacity: 0.92;
                    transform: translateY(-1px);
                }

                .tt-btn-primary:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .tt-spinner {
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: ttSpin 0.6s linear infinite;
                }

                @keyframes ttSpin {
                    to { transform: rotate(360deg); }
                }
            `}</style>

            <div className="tt-overlay" onClick={onClose}>
                <div className="tt-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="tt-header">
                        <div className="tt-header-left">
                            <div className="tt-header-icon">
                                <Tag size={16} />
                            </div>
                            <h3 className="tt-title">{isEditing ? "Edit Tax Template" : "Create Tax Template"}</h3>
                        </div>
                        <button className="tt-close" onClick={onClose}>
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="tt-body">
                            {error && (
                                <div className="tt-alert tt-alert-error">
                                    <AlertCircle size={16} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {success && (
                                <div className="tt-alert tt-alert-success">
                                    <CheckCircle2 size={16} />
                                    <span>{success}</span>
                                </div>
                            )}

                            <div className="tt-group">
                                <label className="tt-label tt-label-required">Tax Template Name</label>
                                <input
                                    type="text"
                                    className="tt-input"
                                    value={formData.name}
                                    onChange={(e) => handleChange("name", e.target.value)}
                                    placeholder="e.g., GST 18% Template"
                                    disabled={saving || success}
                                    autoFocus
                                />
                            </div>

                            <div className="tt-group">
                                <label className="tt-label">Description</label>
                                <textarea
                                    className="tt-textarea"
                                    value={formData.description}
                                    onChange={(e) => handleChange("description", e.target.value)}
                                    placeholder="Enter template description"
                                    disabled={saving || success}
                                />
                            </div>

                            <div className="tt-group">
                                <ToggleSwitch
                                    checked={formData.is_active}
                                    onChange={(e) => handleChange("is_active", e.target.checked)}
                                    disabled={saving || success}
                                    label="Active"
                                />
                            </div>
                        </div>

                        <div className="tt-footer">
                            <button
                                type="button"
                                className="tt-btn tt-btn-secondary"
                                onClick={onClose}
                                disabled={saving || success}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="tt-btn tt-btn-primary"
                                disabled={saving || success || !formData.name.trim()}
                            >
                                {saving ? <div className="tt-spinner" /> : "Save"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}


