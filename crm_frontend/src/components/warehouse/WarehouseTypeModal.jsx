import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import {
    CheckCircle2
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import "../../styles/clp-theme.css";

const INITIAL_FORM = {
    warehouse_type_name: "",
    description: ""
};

export default function WarehouseTypeModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    const currentPathRef = useRef(window.location.pathname + window.location.search);

    // Save modal state before navigation
    const saveModalState = () => {
        sessionStorage.setItem('warehouseTypeModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('navigatingFromWarehouseTypeModal', 'true');
    };

    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem('warehouseTypeModalFormData');
        const navigatingBack = sessionStorage.getItem('navigatingFromWarehouseTypeModal') === 'true';

        if (navigatingBack && savedFormData) {
            try {
                const parsedData = JSON.parse(savedFormData);
                setFormData(parsedData);
                sessionStorage.removeItem('navigatingFromWarehouseTypeModal');
                sessionStorage.removeItem('warehouseTypeModalFormData');
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    // Handle return from detail page
    useEffect(() => {
        const shouldReturn = sessionStorage.getItem('returnToWarehouseTypeModal');
        const savedFormData = sessionStorage.getItem('warehouseTypeModalFormData');

        if (shouldReturn === 'true' && savedFormData && isOpen) {
            try {
                setFormData(JSON.parse(savedFormData));
                sessionStorage.removeItem('returnToWarehouseTypeModal');
                sessionStorage.removeItem('warehouseTypeModalFormData');
            } catch (err) {
                console.error("Error restoring data:", err);
            }
        }
    }, [location.pathname, isOpen]);

    const handleNavigateToDetail = (path) => {
        saveModalState();
        sessionStorage.setItem('returnToWarehouseTypeModal', 'true');
        navigate(path);
    };

    // Browser back button handling
    useEffect(() => {
        if (!isOpen) return;

        if (!window.history.state?.modal === 'warehouseType') {
            window.history.pushState({ modal: 'warehouseType' }, '', window.location.href);
            currentPathRef.current = window.location.pathname + window.location.search;
        }
    }, [isOpen]);

    useEffect(() => {
        const handlePopState = (event) => {
            if (!isOpen) return;
            onClose();
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (isOpen) {
            const restored = restoreModalState();

            if (!restored) {
                if (initialData) {
                    setFormData({
                        warehouse_type_name: initialData.warehouse_type_name || "",
                        description: initialData.description || ""
                    });
                } else {
                    setFormData(INITIAL_FORM);
                }
            }
        }
    }, [isOpen, initialData]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const payload = {
            warehouse_type_name: formData.warehouse_type_name,
            description: formData.description || null
        };

        try {
            const url = isEditing
                ? `${API_BASE_URL}/warehouse-types/${initialData.id}`
                : `${API_BASE_URL}/warehouse-types`;
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                sessionStorage.removeItem('warehouseTypeModalFormData');
                sessionStorage.removeItem('navigatingFromWarehouseTypeModal');
                sessionStorage.removeItem('returnToWarehouseTypeModal');

                const result = await response.json();
                onSubmit(result);
                if (!isEditing) setFormData(INITIAL_FORM);
                onClose();
            } else {
                const err = await response.json();
                console.error('Validation error:', err);
                alert(err.detail || "Error saving warehouse type");
            }
        } catch (error) {
            console.error(error);
            alert("Error saving warehouse type");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
                .wt-overlay {
                    position: fixed;
                    top: 64px; left: 0; right: 0; bottom: 0;
                    background: var(--clp-bg, #f3f7fa);
                    z-index: 1000;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }
                .wt-overlay .clp-page {
                    height: 100%;
                    min-height: 0;
                }
                .wt-overlay .clp-workspace {
                    flex: 1;
                    overflow-y: auto;
                }
            `}</style>

            <div className="wt-overlay">
                <div className="clp-page">
                    {/* ── 1. STICKY HEADER BAR ── */}
                    <header className="clp-header">
                        <div className="clp-header-left">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={onClose}
                                title="Go Back"
                            >
                                <div className="green-box">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 1024 1024"
                                        className="back-arrow-icon"
                                    >
                                        <path
                                            d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                                            fill="#ffffff"
                                        />
                                        <path
                                            d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                                            fill="#ffffff"
                                        />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>

                            <div className="clp-title-row">
                                <h1 className="clp-title">
                                    {isEditing
                                        ? `Edit ${getDoctypeAlias('Warehouse Type')}`
                                        : `New ${getDoctypeAlias('Warehouse Type')}`}
                                </h1>
                                <span className="clp-status-pill clp-status-draft">
                                    <span className="clp-status-dot" />
                                    Not Saved
                                </span>
                            </div>
                        </div>

                        <div className="clp-header-actions">
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSubmit}
                                disabled={loading || !formData.warehouse_type_name}
                            >
                                <span className="button-outer">
                                    <span className="button-inner">
                                        <span>
                                            {loading ? (
                                                <>
                                                    <div
                                                        className="clp-spinner"
                                                        style={{
                                                            width: "14px",
                                                            height: "14px",
                                                            border: "2px solid rgba(255,255,255,0.3)",
                                                            borderRadius: "50%",
                                                            borderTopColor: "#fff",
                                                            animation: "spin 0.8s linear infinite",
                                                            display: "inline-block",
                                                        }}
                                                    />
                                                    <span>Saving...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 size={13} strokeWidth={2.5} />
                                                    <span>{isEditing ? `Update ${getDoctypeAlias('Warehouse Type')}` : `Save ${getDoctypeAlias('Warehouse Type')}`}</span>
                                                </>
                                            )}
                                        </span>
                                    </span>
                                </span>
                            </button>

                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </button>
                        </div>
                    </header>

                    {/* ── 2. WORKSPACE / MAIN BODY ── */}
                    <div className="clp-workspace">
                        <div className="clp-container">
                            <div className="clp-main-content-layout">
                                <div className="clp-form-column">
                                    <form
                                        className="clp-form-cards-wrapper"
                                        onSubmit={handleSubmit}
                                        style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%" }}
                                    >
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">{getDoctypeAlias('Warehouse Type')} Details</h3>
                                                        <p className="clp-section-desc">
                                                            Define warehouse classification name and description
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="clp-section-body">
                                                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">
                                                            Warehouse Type Name <span className="clp-required-star">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="clp-input"
                                                            required
                                                            value={formData.warehouse_type_name || ''}
                                                            onChange={e => handleChange("warehouse_type_name", e.target.value)}
                                                            placeholder="e.g., Cold Storage, Dangerous Goods, General"
                                                            autoFocus
                                                        />
                                                    </div>

                                                    <div className="clp-form-group">
                                                        <label className="clp-label">Description</label>
                                                        <textarea
                                                            className="clp-textarea"
                                                            value={formData.description || ''}
                                                            onChange={e => handleChange("description", e.target.value)}
                                                            placeholder="Enter a description for this warehouse type..."
                                                            rows={4}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}


