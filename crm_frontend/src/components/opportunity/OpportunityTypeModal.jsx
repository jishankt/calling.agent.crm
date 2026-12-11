import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Save } from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function OpportunityTypeModal({ isOpen, onClose, onSuccess, isEditing, editingType }) {
  const [name, setName] = useState(editingType?.name || "");
  const [description, setDescription] = useState(editingType?.description || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savedRecordId, setSavedRecordId] = useState(editingType?.id || null);

  useEffect(() => {
    if (isOpen) {
      setName(editingType?.name || "");
      setDescription(editingType?.description || "");
      setError("");
      setSuccess("");
      setSavedRecordId(editingType?.id || null);
    }
  }, [isOpen, editingType]);

  const handleClose = () => {
    setName("");
    setDescription("");
    setError("");
    setSuccess("");
    setSavedRecordId(null);
    if (onClose) onClose();
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Opportunity type name is required");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("access_token");
      const activeId = savedRecordId || (isEditing ? editingType?.id : null);
      const url = activeId
        ? `${API_BASE_URL}/opportunity-types/${activeId}`
        : `${API_BASE_URL}/opportunity-types`;
      const method = activeId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: trimmedName,
          description: description.trim() || null,
          is_active: true,
        }),
      });

      if (response.ok) {
        const resData = await response.json().catch(() => null);
        if (resData?.id) {
          setSavedRecordId(resData.id);
        }
        sessionStorage.setItem("newlyCreatedOppType", trimmedName);
        setSuccess("Opportunity type saved!");
        if (onSuccess) {
          await onSuccess(trimmedName);
        }
        handleClose();
      } else {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to save opportunity type");
      }
    } catch (err) {
      setError(err.message || "Failed to save opportunity type");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      <style>{`
        .wh-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 99999;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: var(--clp-bg, #f8fafc);
        }

        .wh-modal-overlay .clp-page {
          height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #f8fafc);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        .wh-modal-overlay .clp-container {
          width: 100% !important;
          max-width: 100% !important;
        }

        .wh-modal-overlay .clp-main-content-layout {
          display: flex !important;
          flex-direction: column !important;
          width: 100% !important;
          grid-template-columns: none !important;
        }

        .wh-modal-overlay .clp-form-column {
          width: 100% !important;
          max-width: 100% !important;
        }

        .wh-modal-overlay .clp-section-card {
          width: 100% !important;
        }

        .wh-modal-overlay .clp-label {
          display: flex !important;
          align-items: center !important;
          justify-content: flex-start !important;
          gap: 4px !important;
        }

        .wh-modal-overlay .clp-btn-action {
          height: 32px;
          padding: 0 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          transition: all 0.18s ease;
          text-decoration: none;
          user-select: none;
          font-family: var(--clp-font-family, 'Inter', sans-serif);
        }
        .wh-modal-overlay .clp-btn-action:hover:not(:disabled) {
          transform: translateY(-1px);
        }
        .wh-modal-overlay .clp-btn-action:active:not(:disabled) {
          transform: translateY(0);
        }
        .wh-modal-overlay .clp-btn-cancel {
          background: #dc2626;
          color: #ffffff;
          border: 1px solid #b91c1c;
          box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
        }
        .wh-modal-overlay .clp-btn-cancel:hover:not(:disabled) {
          background: #b91c1c;
          color: #ffffff;
          border-color: #991b1b;
          box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
        }
        [data-theme="dark"] .wh-modal-overlay .clp-btn-cancel,
        html[data-theme="dark"] .wh-modal-overlay .clp-btn-cancel {
          background: #dc2626;
          color: #ffffff;
          border: 1px solid #ef4444;
        }
        [data-theme="dark"] .wh-modal-overlay .clp-btn-cancel:hover:not(:disabled),
        html[data-theme="dark"] .wh-modal-overlay .clp-btn-cancel:hover:not(:disabled) {
          background: #ef4444;
          color: #ffffff;
        }

        .wh-alert-error {
          padding: 10px 14px;
          border-radius: 7px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #dc2626;
          font-size: 13px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .opptype-hint-subtle {
          font-size: 11px;
          color: var(--clp-text-muted, #64748b);
          margin-top: 2px;
        }

        .wh-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: opptypeSpin 0.6s linear infinite;
        }

        @keyframes opptypeSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="wh-modal-overlay" onClick={handleClose}>
        <div className="clp-page clp-page--detail" onClick={(e) => e.stopPropagation()}>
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
                  {isEditing ? `Edit ${getDoctypeAlias('Opportunity Type')}` : `New ${getDoctypeAlias('Opportunity Type')}`}
                </h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  {isEditing ? "Editing" : "Not Saved"}
                </span>
              </div>
            </div>

            <div className="clp-header-actions">
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSave}
                disabled={saving}
                title="Save Opportunity Type"
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {saving ? (
                        <>
                          <div className="wh-spinner" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save size={13} strokeWidth={2.5} />
                          <span>Save</span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>
            </div>
          </header>

          <div className="clp-workspace">
            <div className="clp-container">
              <div className="clp-main-content-layout">
                <div className="clp-form-column">
                  {error && (
                    <div className="wh-alert-error">
                      <span>{error}</span>
                    </div>
                  )}
                  {success && (
                    <div className="clp-alert clp-alert-success" style={{ marginBottom: "12px" }}>
                      <span>{success}</span>
                    </div>
                  )}

                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Basic Information</h3>
                          <p className="clp-section-desc">
                            Opportunity classification category and description
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div className="clp-form-group">
                          <label className="clp-label" style={{ justifyContent: "flex-start", gap: "4px" }}>
                            <span>Type Name <span className="clp-required-star">*</span></span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., New Business, Existing Business, Upgrade"
                            autoFocus
                            required
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleSave();
                              }
                            }}
                          />
                          <span className="opptype-hint-subtle">
                            Unique identifier for this opportunity classification.
                          </span>
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">
                            Description <span style={{ color: "#64748b", fontWeight: 400, textTransform: "none" }}>(Optional)</span>
                          </label>
                          <textarea
                            className="clp-input"
                            style={{ minHeight: "80px", padding: "10px 12px", resize: "vertical", height: "auto" }}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe when to use this opportunity type..."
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
    </>,
    document.body
  );
}