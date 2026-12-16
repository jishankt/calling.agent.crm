import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Check, CheckCircle2, MoreVertical, RotateCcw, Save, Settings, XCircle } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { API_BASE_URL } from "../../config";

export default function OpportunityTypeModal({ isOpen, onClose, onSuccess, isEditing, editingType }) {
  const moreMenuRef = useRef(null);
  const [name, setName] = useState(editingType?.name || "");
  const [description, setDescription] = useState(editingType?.description || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [workflowStage, setWorkflowStage] = useState("submit");
  const [isEditable, setIsEditable] = useState(true);
  const [savedRecordId, setSavedRecordId] = useState(editingType?.id || null);
  const [savedName, setSavedName] = useState("");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const oppTypeCustom = useDocTypeCustomization("Opportunity Type");

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const formEl = document.querySelector(".wh-modal-overlay .clp-workspace") || document.body;
      const discovered = discoverFormLayoutFromDOM(formEl, "Opportunity Type");
      if (discovered?.sections?.length) {
        setDiscoveredSections(discovered.sections);
      }
    } catch {
      // ignore DOM discovery fallback errors
    }
    setShowCustomizeModal(true);
  };

  const handleSaveCreate = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      const msg = "Opportunity type name is required.";
      setError(msg);
      window.alert(msg, "OpportunityType");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/opportunity-types`, {
        method: "POST",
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
        sessionStorage.setItem("newlyCreatedOppType", trimmedName);
        window.alert("Opportunity Type Created Successfully!", "OpportunityType");
        if (onSuccess) await onSuccess(trimmedName);
        if (onClose) onClose();
      } else {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to save opportunity type");
      }
    } catch (err) {
      const errMsg = err.message || "Failed to save opportunity type";
      setError(errMsg);
      window.alert(errMsg, "OpportunityType");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setName(editingType?.name || "");
      setDescription(editingType?.description || "");
      setError("");
      setSuccess("");
      setWorkflowStage("submit");
      setIsEditable(true);
      setSavedRecordId(editingType?.id || null);
      setSavedName("");
    }
  }, [isOpen, editingType]);

  const handleClose = async () => {
    if (savedName && onSuccess) {
      await onSuccess(savedName);
    }
    setName("");
    setDescription("");
    setError("");
    setSuccess("");
    setWorkflowStage("submit");
    setIsEditable(true);
    setSavedRecordId(null);
    setSavedName("");
    if (onClose) onClose();
  };

  const handleWorkflowUpdate = async (targetStage) => {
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
        setSavedName(trimmedName);

        if (targetStage === "submit") {
          setWorkflowStage("save");
          setIsEditable(true);
          setSuccess("Submitted! Click Save to finalize.");
        } else {
          setWorkflowStage("cancel");
          setIsEditable(false);
          setSuccess(
            isEditing || activeId
              ? "Opportunity type saved! Click Cancel if needed."
              : "Opportunity type saved! Click Cancel if needed."
          );
        }
        setTimeout(() => setSuccess(""), 3000);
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

  const handleCancelStage = () => {
    setError("");
    setWorkflowStage("amend");
    setIsEditable(false);
    setSuccess("Cancelled. Click Amend to edit again.");
    setTimeout(() => setSuccess(""), 3000);
  };

  const handleAmendStage = () => {
    setError("");
    setSuccess("");
    setWorkflowStage("submit");
    setIsEditable(true);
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
        <div
          className="clp-page clp-page--detail"
          data-native-customize-form="true"
          data-doctype="OpportunityType"
          onClick={(e) => e.stopPropagation()}
        >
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
                <span className="clp-status-pill clp-status-rect">
                  <span className="clp-status-dot" />
                  {isEditing ? "Editing" : "Draft / Not Saved"}
                </span>
              </div>
            </div>

            <div className="clp-header-actions">
              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="clp-more-menu-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Options"
                  aria-label="More options"
                >
                  <MoreVertical size={14} />
                </button>
                {showMoreMenu && (
                  <div className="clp-more-dropdown-menu">
                    <div
                      role="button"
                      tabIndex={0}
                      className="clp-more-dropdown-item"
                      onClick={handleOpenCustomize}
                    >
                      <Settings size={14} />
                      <span>Customize Form</span>
                    </div>
                  </div>
                )}
              </div>

              {!isEditing ? (
                <>
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    onClick={handleClose}
                  >
                    Discard
                  </button>
                  <button
                    type="button"
                    className="primary-btn-3d clp-save-btn-compact"
                    onClick={handleSaveCreate}
                    disabled={saving}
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
                              <Check size={13} strokeWidth={2.5} />
                              <span>Save Opportunity Type</span>
                            </>
                          )}
                        </span>
                      </span>
                    </span>
                  </button>
                </>
              ) : (
                <>
                  {workflowStage === "submit" && (
                    <button
                      type="button"
                      className="primary-btn-3d clp-save-btn-compact"
                      onClick={() => handleWorkflowUpdate("submit")}
                      disabled={saving}
                      title="Submit Opportunity Type"
                    >
                      <span className="button-outer">
                        <span className="button-inner">
                          <span>
                            {saving ? (
                              <>
                                <div className="wh-spinner" />
                                <span>Submitting...</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={13} strokeWidth={2.5} />
                                <span>Submit</span>
                              </>
                            )}
                          </span>
                        </span>
                      </span>
                    </button>
                  )}

                  {workflowStage === "save" && (
                    <button
                      type="button"
                      className="primary-btn-3d clp-save-btn-compact"
                      onClick={() => handleWorkflowUpdate("save")}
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
                  )}

                  {workflowStage === "cancel" && (
                    <button
                      type="button"
                      className="clp-btn-action clp-btn-cancel"
                      onClick={handleCancelStage}
                      disabled={saving}
                      title="Cancel Opportunity Type"
                    >
                      <XCircle size={14} />
                      <span>Cancel</span>
                    </button>
                  )}

                  {workflowStage === "amend" && (
                    <button
                      type="button"
                      className="primary-btn-3d clp-save-btn-compact"
                      onClick={handleAmendStage}
                      disabled={saving}
                      title="Amend Opportunity Type"
                    >
                      <span className="button-outer">
                        <span className="button-inner">
                          <span>
                            <RotateCcw size={13} strokeWidth={2.5} />
                            <span>Amend</span>
                          </span>
                        </span>
                      </span>
                    </button>
                  )}
                </>
              )}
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
                            disabled={!isEditable}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && isEditable) {
                                e.preventDefault();
                                if (!isEditing) {
                                  handleSaveCreate();
                                } else if (workflowStage === "submit" || workflowStage === "save") {
                                  handleWorkflowUpdate(workflowStage);
                                }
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
                            disabled={!isEditable}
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
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Opportunity Type"
          docType="Opportunity Type"
          discoveredSections={discoveredSections}
          onSave={() => oppTypeCustom?.refresh?.()}
          onSaveCustomization={() => oppTypeCustom?.refresh?.()}
        />
      )}
    </>,
    document.body
  );
}
