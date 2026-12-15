import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Tag,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";

const INITIAL_FORM = {
  title: "",
  description: "",
  is_active: true
};

export default function TaxCategoryModal({ isOpen = true, onClose, onSubmit, initialData, isEditing }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  useDocTypeCustomization("Tax Category", {
    form: formData,
    setForm: setFormData,
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    const discovered = discoverFormLayoutFromDOM();
    if (discovered && discovered.length > 0) {
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    if (isOpen) {
      setError("");
      setSuccess("");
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

  const handleClose = () => {
    if (location.state?.returnUrl || location.state?.returnTo) {
      navigate(location.state.returnUrl || location.state.returnTo);
    } else if (onClose) {
      onClose();
    } else {
      navigate(-1);
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.title?.trim()) {
      alert("Tax Category Title is required.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const payload = {
      title: formData.title.trim(),
      description: formData.description || "",
      is_active: !!formData.is_active
    };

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
        if (createdData?.title) {
          sessionStorage.setItem('newlyCreatedTaxCategory', createdData.title);
        }
        setSuccess(isEditing ? "Tax Category updated successfully" : "Tax Category created successfully");

        setTimeout(() => {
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
        }, 600);
      } else {
        const err = await response.json();
        setError(err.detail || "Error saving tax category");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        .tc-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.5);
          backdrop-filter: blur(4px);
          z-index: 1050;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .tc-modal-overlay .clp-page {
          height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #F8FAFC);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        .tc-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 13px;
          margin-bottom: 16px;
        }

        .tc-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #15803d;
          font-size: 13px;
          margin-bottom: 16px;
        }

        .tc-checkbox-wrap {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          color: var(--clp-text-primary, #0f172a);
          padding-top: 6px;
        }

        .tc-checkbox-wrap input[type="checkbox"] {
          width: 16px;
          height: 16px;
          accent-color: var(--clp-primary, #2563EB);
          cursor: pointer;
          border-radius: 4px;
        }

        .clp-textarea {
          width: 100%;
          min-height: 56px;
          height: 56px;
          padding: 6px 10px;
          border: 1px solid var(--clp-input-border, #CBD5E1);
          border-radius: 6px;
          background: var(--clp-input-bg, #FFFFFF);
          color: var(--clp-text-primary, #0F172A);
          font-family: var(--clp-font-family, 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
          font-size: 12px;
          font-weight: 400;
          line-height: 1.5;
          outline: none;
          resize: vertical;
          box-sizing: border-box;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .clp-textarea:hover {
          border-color: var(--clp-input-hover, #94A3B8);
        }

        .clp-textarea:focus {
          border-color: var(--clp-primary, #2563EB);
          box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.15));
        }

        .clp-textarea::placeholder {
          color: var(--clp-text-muted, #94A3B8);
          font-size: 12px;
          font-family: var(--clp-font-family, 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
        }

        [data-theme="dark"] .clp-textarea,
        html[data-theme="dark"] .clp-textarea {
          background: var(--clp-input-bg, #0D151F);
          border-color: var(--clp-input-border, #2A3B4E);
          color: var(--clp-text-primary, #F1F5F9);
        }

        [data-theme="dark"] .clp-textarea:focus,
        html[data-theme="dark"] .clp-textarea:focus {
          border-color: var(--clp-primary, #00A878);
          box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.2);
        }
      `}</style>

      <div className="tc-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
        <div className="clp-page">
          {/* Header */}
          <header className="clp-header">
            <div className="clp-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={handleClose}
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
                  {isEditing ? `Edit ${getDoctypeAlias('Tax Category')}` : `New ${getDoctypeAlias('Tax Category')}`}
                </h1>
                <span className={`clp-status-pill ${isEditing ? (formData.is_active ? 'clp-status-active' : 'clp-status-draft') : 'clp-status-draft'}`}>
                  <span className="clp-status-dot" />
                  {isEditing ? (formData.is_active ? "Active" : "Inactive") : "Not Saved"}
                </span>
              </div>
            </div>

            <div className="clp-header-actions">
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSubmit}
                disabled={loading}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {loading ? (
                        <>
                          <div
                            className="clp-spinner"
                            style={{
                              width: '14px',
                              height: '14px',
                              border: '2px solid rgba(255,255,255,0.3)',
                              borderRadius: '50%',
                              borderTopColor: '#fff',
                              animation: 'spin 0.8s linear infinite',
                              display: 'inline-block'
                            }}
                          />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} strokeWidth={2.5} />
                          <span>{isEditing ? "Update Tax Category" : "Save Tax Category"}</span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef} data-has-customize-form="true">
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  style={{ padding: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}
                  onClick={() => setIsMoreMenuOpen(prev => !prev)}
                  title="More Options"
                >
                  <MoreVertical size={16} />
                </button>
                {isMoreMenuOpen && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "100%",
                      marginTop: "4px",
                      background: "var(--clp-card-bg, #fff)",
                      border: "1px solid var(--clp-border, #e2e8f0)",
                      borderRadius: "8px",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                      zIndex: 50,
                      minWidth: "160px",
                      overflow: "hidden"
                    }}
                  >
                    <button
                      type="button"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        width: "100%",
                        padding: "10px 14px",
                        border: "none",
                        background: "none",
                        cursor: "pointer",
                        fontSize: "13px",
                        color: "var(--clp-text-primary, #374151)",
                        textAlign: "left"
                      }}
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        handleOpenCustomize();
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--clp-card-hover, #f3f4f6)"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >
                      <Settings size={14} />
                      <span>Customize Form</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Workspace */}
          <div className="clp-workspace">
            <div className="clp-container">
              <div className="clp-main-content-layout">
                <div className="clp-form-column">
                  {error && (
                    <div className="tc-alert-error">
                      <AlertCircle size={16} />
                      <span>{error}</span>
                    </div>
                  )}
                  {success && (
                    <div className="tc-alert-success">
                      <CheckCircle2 size={16} />
                      <span>{success}</span>
                    </div>
                  )}

                  {/* Section 01: Tax Category Details */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">{getDoctypeAlias('Tax Category')} Details</h3>
                          <p className="clp-section-desc">
                            Basic tax category identity, description, and status
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {/* Title */}
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Title <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            required
                            value={formData.title}
                            onChange={e => handleChange("title", e.target.value)}
                            placeholder="e.g., GST 18%"
                          />
                        </div>

                        {/* Status */}
                        <div className="clp-form-group">
                          <label className="clp-label">Status</label>
                          <ToggleSwitch
                            checked={formData.is_active}
                            onChange={e => handleChange("is_active", e.target.checked)}
                            label="Active"
                          />
                        </div>

                        {/* Description */}
                        <div className="clp-form-group">
                          <label className="clp-label">Description</label>
                          <textarea
                            className="clp-textarea"
                            rows="2"
                            value={formData.description || ''}
                            onChange={e => handleChange("description", e.target.value)}
                            placeholder="Brief description of this tax category..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Tax Category"
        defaultSections={discoveredSections}
      />
    </>
  );
}
