import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Check, MoreVertical, Settings } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import SearchableSelect from '../common/SearchableSelect';
import CustomizeFormModal from "../CustomizeFormModal";
import { PermissionGuard } from "../PermissionGuard";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const CreateDataImport = () => {
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);
  const [doctypes, setDoctypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [formData, setFormData] = useState({
    document_type: '',
    import_type: '',
    dont_send_emails: true,
  });

  const dataImportCustom = useDocTypeCustomization("Data Import");

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const loadDoctypes = useCallback(async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.get(`${API_BASE_URL}/system/doctypes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data && res.data.doctypes) {
        return res.data.doctypes.map(dt => ({ value: dt, label: dt }));
      }
      return [];
    } catch (error) {
      console.error("Error fetching doctypes:", error);
      return [];
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadDoctypes().then((options) => {
      if (active) setDoctypes(options);
    });
    return () => {
      active = false;
    };
  }, [loadDoctypes]);

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const formEl = document.querySelector(".di-form-main") || document.body;
      const discovered = discoverFormLayoutFromDOM(formEl, "Data Import");
      if (discovered?.sections?.length) {
        setDiscoveredSections(discovered.sections);
      }
    } catch {
      // ignore DOM discovery fallback errors
    }
    setShowCustomizeModal(true);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.post(`${API_BASE_URL}/data-imports`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      window.alert("Data Import Created Successfully!", "DataImport");
      navigate(`/data-import/${res.data.id}`);
    } catch (error) {
      console.error("Error creating data import:", error);
      window.alert("Failed to save Data Import. Please try again.", "DataImport");
    } finally {
      setLoading(false);
    }
  };

  const css = `
    .di-form-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }

    .di-form-shell .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
    }
    .di-form-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .di-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }

    .di-form-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
    }
    .di-form-main::-webkit-scrollbar { width: 6px; }
    .di-form-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }

    .di-section-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-shadow);
      overflow: visible;
    }
    .di-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .di-section-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .di-section-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      margin: 0;
    }
    .di-section-body {
      padding: 18px 20px;
    }

    .di-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 18px;
      align-items: end;
    }
    .di-fg {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .di-check-row {
      display: flex;
      align-items: center;
      height: 38px;
      gap: 8px;
    }
    .di-checkbox-input {
      width: 16px;
      height: 16px;
      accent-color: var(--clp-primary);
      cursor: pointer;
    }
    .di-form-shell .clp-label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary) !important;
      letter-spacing: 0.01em !important;
      text-transform: none !important;
    }
    .di-form-shell .clp-input,
    .di-form-shell .searchable-input,
    .di-form-shell select.clp-input {
      height: 38px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      font-size: 13px !important;
      border: 1px solid var(--clp-input-border) !important;
      background: var(--clp-input-bg) !important;
      color: var(--clp-text-primary) !important;
      box-sizing: border-box;
      width: 100%;
    }
    .di-form-shell .clp-input:hover:not(:disabled),
    .di-form-shell .searchable-input:hover:not(:disabled) {
      border-color: var(--clp-input-hover) !important;
    }
    .di-form-shell .clp-input:focus,
    .di-form-shell .searchable-input:focus {
      outline: none;
      border-color: var(--clp-primary) !important;
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
    }

    @media (max-width: 1023px) {
      .di-form-shell .clp-header { padding: 0 16px !important; gap: 12px; }
      .di-form-main { padding: 14px 16px 24px; }
    }
    @media (max-width: 767px) {
      .di-form-shell .clp-header {
        height: auto !important;
        min-height: 52px !important;
        padding: 10px 14px !important;
        flex-wrap: wrap;
        gap: 10px;
      }
      .di-form-shell .clp-header-left {
        width: 100%;
        justify-content: space-between;
        gap: 10px;
      }
      .di-form-shell .clp-header-actions {
        width: 100%;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
      }
      .di-form-main { padding: 12px; }
      .di-section-body { padding: 14px; }
      .di-two-col { grid-template-columns: 1fr; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail di-form-shell" data-native-customize-form="true" data-doctype="DataImport">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/data-import')}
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

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div className="clp-title-row">
                <h1 className="clp-title">New Data Import</h1>
                <span className="clp-status-pill clp-status-rect">
                  <span className="clp-status-dot" />
                  Draft / Not Saved
                </span>
              </div>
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

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate('/data-import')}
            >
              Discard
            </button>

            <PermissionGuard doctype="DataImport" action="create">
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSave}
                disabled={loading}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      {loading ? (
                        <>Saving...</>
                      ) : (
                        <>
                          <Check size={13} strokeWidth={2.5} />
                          Save Import
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </header>

        <div className="di-form-main">
          <div className="di-section-card">
            <div className="di-section-header">
              <div className="di-section-header-left">
                <span className="clp-section-number-badge">01</span>
                <h3 className="di-section-title">{getDoctypeAlias('Data Import')} Details</h3>
              </div>
            </div>

            <div className="di-section-body">
              <div className="di-two-col">
                <div className="di-fg" style={{ position: 'relative' }}>
                  <label className="clp-label">
                    Document Type <span className="clp-required-star">*</span>
                  </label>
                  <SearchableSelect
                    value={formData.document_type}
                    options={doctypes}
                    onChange={(val) => setFormData(prev => ({ ...prev, document_type: val }))}
                    placeholder="Select Document Type"
                    className="clp-input"
                  />
                </div>

                <div className="di-check-row">
                  <input
                    id="create-di-dont-send-emails"
                    type="checkbox"
                    name="dont_send_emails"
                    className="di-checkbox-input"
                    checked={formData.dont_send_emails}
                    onChange={handleChange}
                  />
                  <label htmlFor="create-di-dont-send-emails" className="clp-label" style={{ margin: 0, cursor: 'pointer' }}>
                    Don&apos;t Send Emails
                  </label>
                </div>

                <div className="di-fg">
                  <label className="clp-label">
                    Import Type <span className="clp-required-star">*</span>
                  </label>
                  <select
                    name="import_type"
                    className="clp-input"
                    value={formData.import_type}
                    onChange={handleChange}
                  >
                    <option value=""></option>
                    <option value="insert">Insert New Records</option>
                    <option value="update">Update Existing Records</option>
                  </select>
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
          doctype="Data Import"
          docType="Data Import"
          discoveredSections={discoveredSections}
          onSave={() => dataImportCustom?.refresh?.()}
          onSaveCustomization={() => dataImportCustom?.refresh?.()}
        />
      )}
    </>
  );
};

export default CreateDataImport;
