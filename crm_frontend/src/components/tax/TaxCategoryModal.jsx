import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    X,
    Tag,
    CheckCircle2,
    Plus
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const INITIAL_FORM = {
    title: "",
    description: "",
    is_active: true
};

export default function TaxCategoryModal({ isOpen=true, onClose, onSubmit, initialData, isEditing }) {
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    title: initialData.title || "",
                    description: initialData.description || "",
                    is_active: initialData.is_active !== false
                });
            } else {
                setFormData(INITIAL_FORM);
            }
        }
    }, [isOpen, initialData]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const payload = { ...formData };

        try {
            const url = isEditing
                ? `${API_BASE_URL}/tax-categories/${initialData.id}`
                : `${API_BASE_URL}/tax-categories`;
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
                const createdData = await response.json();
                if (onSubmit) onSubmit(createdData);
                if (!isEditing) setFormData(INITIAL_FORM);
                
                if (location.state?.returnUrl || location.state?.returnTo) {
                    const returnTo = location.state.returnUrl || location.state.returnTo;
                    navigate(returnTo, { state: { ...location.state, newTaxCategoryValue: createdData.title } });
                } else if (onClose) {
                    onClose();
                } else {
                    navigate(-1);
                }
            } else {
                const err = await response.json();
                alert(err.detail || "Error saving tax category");
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        .tc-overlay {
          position: fixed;
          top: 64px; left: 0; right: 0; bottom: 0;
          background: #f5f4fb;
          display: flex;
          align-items: stretch;
          justify-content: center;
          z-index: 1000;
          padding: 0;
        }

        .tc-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          border-radius: 0;
          font-family: 'DM Sans', sans-serif;
          animation: tcSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
          overflow: hidden;
        }

        @keyframes tcSlide {
          from { opacity: 0; transform: translateY(0); }
          to { opacity: 1; transform: translateY(0); }
        }

        .tc-header {
          padding: 20px 40px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .tc-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .tc-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tc-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .tc-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .tc-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .tc-close {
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

        .tc-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .tc-body {
          flex: 1;
          overflow-y: auto;
          padding: 32px 40px;
          scroll-behavior: smooth;
        }

        .tc-body::-webkit-scrollbar {
          width: 6px;
        }
        .tc-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        .tc-section {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .tc-section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .tc-section-number {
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

        .tc-section-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .tc-section-body {
          padding: 24px;
        }

        .tc-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        .tc-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .tc-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .tc-input, .tc-select, .tc-textarea {
          height: 44px;
          padding: 0 14px;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .tc-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 80px;
        }

        .tc-input:focus, .tc-select:focus, .tc-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .tc-checkbox {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          padding: 8px 0;
        }

        .tc-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .tc-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        .tc-footer {
          padding: 16px 40px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .tc-btn {
          height: 44px;
          padding: 0 28px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .tc-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .tc-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .tc-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .tc-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .tc-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .tc-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @media (max-width: 768px) {
          .tc-header {
            padding: 16px 20px;
          }
          .tc-body {
            padding: 16px 20px;
          }
          .tc-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .tc-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

            <div className="tc-overlay">
                <div className="tc-modal">
                    {/* Header */}
                    <div className="tc-header">
                        <div className="tc-header-left">
                            <div className="tc-header-icon">
                                <Tag size={18} />
                            </div>
                            <h2 className="tc-title">
                                {isEditing ? "Edit Tax Category" : "New Tax Category"}
                                <span className="tc-subtitle">— {isEditing ? "Modify tax category" : "Create tax category"}</span>
                            </h2>
                        </div>
                        <button className="tc-close" onClick={onClose}>—</button>
                    </div>

                    {/* body */}
                    <div className="tc-body">
                        <div className="tc-section">
                            <div className="tc-section-header">
                                <div className="tc-section-number">1</div>
                                <div className="tc-section-title"> {getDoctypeAlias('Tax Category')} Details </div>
                            </div>
                            <div className="tc-section-body">
                                <div className="tc-field">
                                    <label className="tc-label tc-label-required">Title</label>
                                    <input
                                        type="text"
                                        className="tc-input"
                                        required
                                        value={formData.title}
                                        onChange={e => handleChange("title", e.target.value)}
                                        placeholder="e.g., GST 18%"
                                    />
                                </div>
                                <div className="tc-field">
                                    <label className="tc-label">Description</label>
                                    <textarea
                                        className="tc-textarea"
                                        rows="3"
                                        value={formData.description || ''}
                                        onChange={e => handleChange("description", e.target.value)}
                                        placeholder="Brief description of this tax category"
                                    />
                                </div>
                                <div className="tc-field">
                                    <label className="tc-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_active}
                                            onChange={e => handleChange("is_active", e.target.checked)}
                                        />
                                        <span>Active</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="tc-footer">
                        <button
                            type="button"
                            className="tc-btn tc-btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="tc-btn tc-btn-primary"
                            onClick={handleSubmit}
                            disabled={loading || !formData.title}
                        >
                            {loading ? (
                                <>
                                    <div className="tc-spinner"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Tag size={16} />
                                    {isEditing ? "Update Tax Category" : "Create Tax Category"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}



