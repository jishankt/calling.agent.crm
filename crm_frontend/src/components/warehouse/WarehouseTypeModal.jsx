import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import {
    X,
    Warehouse,
    Package,
    CheckCircle2
} from "lucide-react";
import { API_BASE_URL } from "../../config";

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
                @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

                .wt-overlay {
                    position: fixed;
                    top: 64px; left: 0; right: 0; bottom: 0;
                    background: #f5f4fb;
                    display: flex;
                    align-items: stretch;
                    justify-content: center;
                    z-index: 1000;
                    padding: 0;
                }

                .wt-modal {
                    background: #f5f4fb;
                    width: 100%;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    border-radius: 0;
                    font-family: 'DM Sans', sans-serif;
                    overflow: hidden;
                }

                .wt-header {
                    padding: 20px 40px;
                    border-bottom: 1px solid #e4e2f0;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-shrink: 0;
                }

                .wt-header-left {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                }

                .wt-header-icon {
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    background: linear-gradient(135deg, #0e8a66, #0a6b50);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .wt-header-icon svg {
                    width: 18px;
                    height: 18px;
                    stroke: #fff;
                    stroke-width: 2;
                }

                .wt-title {
                    font-family: 'Sora', sans-serif;
                    font-size: 18px;
                    font-weight: 600;
                    color: #1c1b2e;
                    margin: 0;
                }

                .wt-subtitle {
                    font-size: 12px;
                    color: #9b98b8;
                    margin-left: 8px;
                    font-weight: 400;
                }

                .wt-close {
                    width: 34px;
                    height: 34px;
                    border-radius: 8px;
                    background: #f5f4fb;
                    border: 1px solid #e4e2f0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    font-size: 20px;
                    color: #7a788e;
                    transition: all 0.15s;
                }

                .wt-close:hover {
                    background: #edeaf8;
                    color: #1c1b2e;
                    border-color: #c0bde0;
                }

                .wt-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 32px 40px;
                    scroll-behavior: smooth;
                }

                .wt-body::-webkit-scrollbar {
                    width: 6px;
                }
                .wt-body::-webkit-scrollbar-thumb {
                    background: #d0cde8;
                    border-radius: 10px;
                }

                .wt-section {
                    background: #fff;
                    border: 1px solid #e4e2f0;
                    border-radius: 16px;
                    overflow: hidden;
                    margin-bottom: 24px;
                }

                .wt-section-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 16px 24px;
                    border-bottom: 1px solid #f0eef8;
                    background: #fefefe;
                }

                .wt-section-number {
                    width: 28px;
                    height: 28px;
                    border-radius: 8px;
                    background: #0e8a66;
                    color: #fff;
                    font-family: 'Sora', sans-serif;
                    font-size: 12px;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .wt-section-title {
                    font-family: 'Sora', sans-serif;
                    font-size: 13px;
                    font-weight: 600;
                    color: #1c1b2e;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .wt-section-body {
                    padding: 24px;
                }

                .wt-field-group {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    margin-bottom: 24px;
                }

                .wt-label {
                    font-size: 12px;
                    font-weight: 700;
                    color: #475569;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .wt-label-required::after {
                    content: ' *';
                    color: #ef4444;
                }

                .wt-input {
                    height: 46px;
                    padding: 0 18px;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 12px;
                    font-size: 15px;
                    font-family: 'DM Sans', sans-serif;
                    color: #1e293b;
                    background: #fff;
                    outline: none;
                    transition: all 0.2s;
                    width: 100%;
                }

                .wt-input:focus {
                    border-color: #0e8a66;
                    box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
                }

                .wt-textarea {
                    min-height: 100px;
                    padding: 14px 18px;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 12px;
                    font-size: 15px;
                    font-family: 'DM Sans', sans-serif;
                    color: #1e293b;
                    background: #fff;
                    outline: none;
                    transition: all 0.2s;
                    width: 100%;
                    resize: vertical;
                }

                .wt-textarea:focus {
                    border-color: #0e8a66;
                    box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
                }

                .wt-footer {
                    padding: 16px 40px;
                    border-top: 1px solid #e2e8f0;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 12px;
                    flex-shrink: 0;
                }

                .wt-btn {
                    height: 46px;
                    padding: 0 32px;
                    border-radius: 12px;
                    font-size: 15px;
                    font-weight: 600;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.2s;
                    font-family: 'DM Sans', sans-serif;
                    border: none;
                }

                .wt-btn-secondary {
                    background: #fff;
                    border: 1.5px solid #e2e8f0;
                    color: #475569;
                }

                .wt-btn-secondary:hover {
                    background: #f8fafc;
                    border-color: #94a3b8;
                }

                .wt-btn-primary {
                    background: #0e8a66;
                    color: #fff;
                    font-family: 'Sora', sans-serif;
                    box-shadow: 0 4px 12px rgba(14, 138, 102, 0.25);
                }

                .wt-btn-primary:hover:not(:disabled) {
                    background: #0a6b50;
                    transform: translateY(-1px);
                }

                .wt-btn-primary:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .wt-spinner {
                    width: 18px;
                    height: 18px;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: spin 0.6s linear infinite;
                }

                .sub-modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(15, 14, 30, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1100;
                    backdrop-filter: blur(4px);
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 768px) {
                    .wt-header {
                        padding: 16px 20px;
                    }
                    .wt-body {
                        padding: 16px 20px;
                    }
                    .wt-footer {
                        padding: 16px 20px;
                        flex-direction: column-reverse;
                    }
                    .wt-btn {
                        width: 100%;
                        justify-content: center;
                    }
                }
            `}</style>

            <div className="wt-overlay">
                <div className="wt-modal">
                    {/* Header */}
                    <div className="wt-header">
                        <div className="wt-header-left">
                            <div className="wt-header-icon">
                                <Warehouse size={18} />
                            </div>
                            <h2 className="wt-title">
                                {isEditing ? "Edit {getDoctypeAlias('Warehouse')} Type" : "New Warehouse Type"}
                                <span className="wt-subtitle">— {isEditing ? "Modify warehouse type" : "Create warehouse classification"}</span>
                            </h2>
                        </div>
                        <button className="wt-close" onClick={onClose}>—</button>
                    </div>

                    {/* body */}
                    <div className="wt-body">
                        <div className="wt-section">
                            <div className="wt-section-header">
                                <div className="wt-section-number">1</div>
                                <div className="wt-section-title"> {getDoctypeAlias('Warehouse Type')} Details </div>
                            </div>
                            <div className="wt-section-body">
                                <div className="wt-field-group">
                                    <label className="wt-label wt-label-required">Warehouse Type Name</label>
                                    <input
                                        type="text"
                                        className="wt-input"
                                        required
                                        value={formData.warehouse_type_name || ''}
                                        onChange={e => handleChange("warehouse_type_name", e.target.value)}
                                        placeholder="e.g., Cold Storage, Dangerous Goods, General"
                                        autoFocus
                                    />
                                </div>

                                <div className="wt-field-group">
                                    <label className="wt-label">Description</label>
                                    <textarea
                                        className="wt-textarea"
                                        value={formData.description || ''}
                                        onChange={e => handleChange("description", e.target.value)}
                                        placeholder="Enter a description for this warehouse type..."
                                        rows={4}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="wt-footer">
                        <button
                            type="button"
                            className="wt-btn wt-btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="wt-btn wt-btn-primary"
                            onClick={handleSubmit}
                            disabled={loading || !formData.warehouse_type_name}
                        >
                            {loading ? (
                                <>
                                    <div className="wt-spinner"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 size={16} />
                                    {isEditing ? "Update Warehouse Type" : "Create Warehouse Type"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}



