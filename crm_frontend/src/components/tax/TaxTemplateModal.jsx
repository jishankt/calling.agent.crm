import { useState, useEffect } from "react";
import { X, Tag, AlertCircle, CheckCircle2 } from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function TaxTemplateModal({ isOpen, onClose, onSuccess, initialData, isEditing }) {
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
                setSuccess(isEditing ? "Tax Template updated successfully!" : "Tax Template created successfully!");
                setTimeout(() => {
                    onSuccess?.(data);
                    onClose();
                }, 1500);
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

    if (!isOpen) return null;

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
                                <label className="tt-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) => handleChange("is_active", e.target.checked)}
                                        disabled={saving || success}
                                    />
                                    <span>Active</span>
                                </label>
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



