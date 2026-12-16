import "../../styles/clp-theme.css";
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, RotateCcw, Save, XCircle } from 'lucide-react';
import "./NamingSeries.css";

import { API_BASE_URL } from '../../config';

function NamingSeries() {
  const [selectedDocType, setSelectedDocType] = useState('');
  const [seriesRawText, setSeriesRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [workflowStage, setWorkflowStage] = useState('submit');
  const [isEditing, setIsEditing] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const noticeTimerRef = useRef(null);

  // List of all transactions / DocTypes available in the system
  const docTypesList = [
    "Supplier",  // Supplier Master Module
    "Lead",      // Lead Intake Module
    "Opportunity",
    "Quotation",
    "Sales Order",
    "Purchase Order",
    "Purchase Receipt",
    "Purchase Invoice",
    "Delivery Note",
    "Delivery Trip",
    "Sales Invoice",
    "Payment Entry",
    "Journal Entry",
    "GL Entry",
    "Stock Entry",
    "Material Request",
    "Stock Reconciliation",
    "Project"
  ];

  // Display status notifications with automatic multi-second clear timers
  const showNotice = useCallback((type, text) => {
    setMessage({ type, text });
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = setTimeout(() => {
      setMessage({ type: '', text: '' });
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Side-effect hook to pull data from backend whenever the selected DocType changes
  useEffect(() => {
    if (!selectedDocType) return;
    let active = true;

    Promise.resolve().then(async () => {
      if (!active) return;
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/naming-series-setup/${selectedDocType}?t=${new Date().getTime()}`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('access_token')}` }
        });
        const data = await response.json();
        if (active) {
          setSeriesRawText(data.series_list || '');
        }
      } catch {
        if (active) {
          showNotice('error', 'Failed to retrieve configuration parameters.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
    };
  }, [selectedDocType, showNotice]);

  // Submit and save updated configurations to backend registry repository
  const handleWorkflowUpdate = async (targetStage) => {
    if (!selectedDocType) {
      showNotice('error', 'Please select a transaction type first.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/naming-series-setup/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          doctype: selectedDocType,
          series_list: seriesRawText,
        }),
      });
      if (response.ok) {
        if (targetStage === 'submit') {
          sessionStorage.setItem(`ns_workflow_stage_${selectedDocType}`, 'save');
          setWorkflowStage('save');
          setIsEditing(true);
          showNotice('success', 'Submitted! Click Save to finalize.');
        } else {
          sessionStorage.setItem(`ns_workflow_stage_${selectedDocType}`, 'cancel');
          setWorkflowStage('cancel');
          setIsEditing(false);
          showNotice('success', `Naming series updated for ${selectedDocType} successfully!`);
        }
      } else {
        throw new Error();
      }
    } catch {
      showNotice('error', 'Failed to update system registry configuration records.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelStage = () => {
    if (selectedDocType) {
      sessionStorage.setItem(`ns_workflow_stage_${selectedDocType}`, 'amend');
    }
    setWorkflowStage('amend');
    setIsEditing(false);
    showNotice('success', 'Cancelled. Click Amend to edit again.');
  };

  const handleAmendStage = () => {
    if (selectedDocType) {
      sessionStorage.setItem(`ns_workflow_stage_${selectedDocType}`, 'submit');
    }
    setWorkflowStage('submit');
    setIsEditing(true);
    setMessage({ type: '', text: '' });
  };

  const css = `
    .ns-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }
    .ns-topbar {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
      border-bottom: 1px solid var(--clp-border);
      background: var(--clp-header-bg);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      z-index: 20;
      gap: 12px;
    }
    .ns-topbar-title {
      font-family: 'Sora', var(--clp-font-family);
      font-size: 15px;
      font-weight: 700;
      color: var(--clp-text-primary);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ns-topbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .ns-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .ns-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }
    .ns-shell .clp-btn-action {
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
      font-family: var(--clp-font-family);
    }
    .ns-shell .clp-btn-action:hover:not(:disabled) {
      transform: translateY(-1px);
    }
    .ns-shell .clp-btn-action:active:not(:disabled) {
      transform: translateY(0);
    }
    .ns-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #b91c1c;
      box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
    }
    .ns-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #b91c1c;
      color: #ffffff;
      border-color: #991b1b;
      box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
    }
    [data-theme="dark"] .ns-shell .clp-btn-cancel,
    html[data-theme="dark"] .ns-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #ef4444;
    }
    [data-theme="dark"] .ns-shell .clp-btn-cancel:hover:not(:disabled),
    html[data-theme="dark"] .ns-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #ef4444;
      color: #ffffff;
    }
    .ns-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
    }
    .ns-main::-webkit-scrollbar { width: 6px; }
    .ns-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }
    .ns-section-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-shadow);
      overflow: hidden;
    }
    .ns-section-header {
      width: 100%;
      background: transparent;
      border: none;
      border-bottom: 1px solid var(--clp-border-subtle);
      padding: 14px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      text-align: left;
      transition: background-color 0.15s ease;
    }
    .ns-section-header.is-collapsed {
      border-bottom-color: transparent;
    }
    .ns-section-header:hover {
      background: var(--clp-card-subtle);
    }
    .ns-section-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      font-family: var(--clp-font-family);
    }
    .ns-chevron {
      color: var(--clp-text-muted);
      transition: transform 0.2s ease;
      flex-shrink: 0;
    }
    .ns-chevron.is-collapsed {
      transform: rotate(-90deg);
    }
    .ns-section-body {
      padding: 18px 20px 22px;
    }
    .ns-description {
      color: var(--clp-text-muted);
      font-size: 13px;
      margin: 0 0 18px 0;
      line-height: 1.5;
    }
    .ns-alert {
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 18px;
      font-size: 13px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ns-alert.is-success {
      background: rgba(16, 185, 129, 0.12);
      color: #059669;
      border: 1px solid rgba(16, 185, 129, 0.28);
    }
    .ns-alert.is-error {
      background: rgba(239, 68, 68, 0.1);
      color: #dc2626;
      border: 1px solid rgba(239, 68, 68, 0.25);
    }
    [data-theme="dark"] .ns-alert.is-success,
    html[data-theme="dark"] .ns-alert.is-success {
      color: #34d399;
    }
    [data-theme="dark"] .ns-alert.is-error,
    html[data-theme="dark"] .ns-alert.is-error {
      color: #f87171;
    }
    .ns-field-block {
      max-width: 500px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .ns-shell .clp-label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary) !important;
      letter-spacing: 0.01em !important;
      text-transform: none !important;
    }
    .ns-shell .ns-select {
      width: 100%;
      height: 38px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      font-size: 13px !important;
      border: 1px solid var(--clp-input-border) !important;
      background: var(--clp-input-bg) !important;
      color: var(--clp-text-primary) !important;
      cursor: pointer;
    }
    .ns-config-block {
      border-top: 1px solid var(--clp-border-subtle);
      padding-top: 20px;
      margin-top: 20px;
      animation: fadeIn 0.2s ease-in;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .ns-shell .ns-textarea {
      width: 100%;
      max-width: 600px;
      min-height: 140px;
      height: auto !important;
      padding: 10px 12px !important;
      border-radius: 7px !important;
      border: 1px solid var(--clp-input-border) !important;
      background: var(--clp-input-bg) !important;
      color: var(--clp-text-primary) !important;
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace;
      font-size: 13px !important;
      line-height: 1.6;
      resize: vertical;
      box-sizing: border-box;
    }
    .ns-shell .ns-select:hover:not(:disabled),
    .ns-shell .ns-textarea:hover:not(:disabled) {
      border-color: var(--clp-input-hover) !important;
    }
    .ns-shell .ns-select:focus,
    .ns-shell .ns-textarea:focus {
      outline: none;
      border-color: var(--clp-primary) !important;
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
    }
    .ns-helper-notes {
      font-size: 12px;
      color: var(--clp-text-muted);
      margin-top: 4px;
      line-height: 1.5;
    }
    @media (max-width: 1023px) {
      .ns-topbar { padding: 0 16px !important; }
      .ns-main { padding: 14px 16px 24px; }
    }
    @media (max-width: 767px) {
      .ns-topbar { padding: 0 12px !important; }
      .ns-main { padding: 12px; }
      .ns-section-header { padding: 12px 14px; }
      .ns-section-body { padding: 14px; }
      .ns-topbar-title { font-size: 13.5px; }
      .ns-field-block,
      .ns-shell .ns-textarea { max-width: 100%; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail ns-shell">
        {/* Top Page Title Toolbar Header Bar */}
        <div className="clp-header ns-topbar">
          <h1 className="ns-topbar-title">Document Naming Settings</h1>
          <div className="ns-topbar-right">
            {workflowStage === 'submit' && (
              <button
                type="button"
                onClick={() => handleWorkflowUpdate('submit')}
                className="primary-btn-3d clp-save-btn-compact"
                disabled={loading}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <CheckCircle2 size={13} strokeWidth={2.5} />
                      {loading ? 'Submitting...' : 'Submit'}
                    </span>
                  </div>
                </div>
              </button>
            )}

            {workflowStage === 'save' && (
              <button
                type="button"
                onClick={() => handleWorkflowUpdate('save')}
                className="primary-btn-3d clp-save-btn-compact"
                disabled={loading}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Save size={13} strokeWidth={2.5} />
                      {loading ? 'Saving...' : 'Save'}
                    </span>
                  </div>
                </div>
              </button>
            )}

            {workflowStage === 'cancel' && (
              <button
                type="button"
                onClick={handleCancelStage}
                className="clp-btn-action clp-btn-cancel"
                disabled={loading}
              >
                <XCircle size={14} />
                <span>Cancel</span>
              </button>
            )}

            {workflowStage === 'amend' && (
              <button
                type="button"
                onClick={handleAmendStage}
                className="primary-btn-3d clp-save-btn-compact"
                disabled={loading}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <RotateCcw size={13} strokeWidth={2.5} />
                      Amend
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>

        <div className="ns-main">
          {/* Main Structural Card Component Box */}
          <div className="ns-section-card">
            {/* Accordion Layout Header Section */}
            <button
              type="button"
              className={`ns-section-header${isExpanded ? '' : ' is-collapsed'}`}
              onClick={() => setIsExpanded((prev) => !prev)}
            >
              <span className="ns-section-title">Setup Series for transactions</span>
              <ChevronDown
                size={18}
                className={`ns-chevron${isExpanded ? '' : ' is-collapsed'}`}
              />
            </button>

            {/* Inner Card Container Body Content */}
            {isExpanded && (
              <div className="ns-section-body">
                <p className="ns-description">Set Naming Series options on your transactions.</p>

                {/* Dynamic Alert Status banner notification overlay */}
                {message.text && (
                  <div className={`ns-alert ${message.type === 'success' ? 'is-success' : 'is-error'}`}>
                    <AlertCircle size={16} />
                    <span>{message.text}</span>
                  </div>
                )}

                {/* Block 1: Target Module Transaction/DocType Select Field Menu */}
                <div className="ns-field-block">
                  <label htmlFor="ns-doctype-select" className="clp-label">
                    Select Transaction
                  </label>
                  <select
                    id="ns-doctype-select"
                    value={selectedDocType}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedDocType(val);
                      if (!val) {
                        setSeriesRawText('');
                        setWorkflowStage('submit');
                        setIsEditing(true);
                      } else {
                        const savedStage = sessionStorage.getItem(`ns_workflow_stage_${val}`) || 'submit';
                        setWorkflowStage(savedStage);
                        setIsEditing(savedStage === 'submit' || savedStage === 'save');
                      }
                    }}
                    className="clp-input ns-select"
                  >
                    <option value="">-- Choose Transaction / DocType --</option>
                    {docTypesList.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Block 2: Editable Configuration Form area (Only renders when an explicit DocType is active) */}
                {selectedDocType && (
                  <div className="ns-config-block">
                    <label htmlFor="ns-series-textarea" className="clp-label">
                      Configure Naming Series for "{selectedDocType}" (One prefix per line)
                    </label>
                    <textarea
                      id="ns-series-textarea"
                      rows={6}
                      value={seriesRawText}
                      onChange={(e) => setSeriesRawText(e.target.value)}
                      placeholder={"SUP-.YYYY.-.#####\nGLOBAL-SUP-.#####"}
                      className="clp-input ns-textarea"
                      disabled={loading || !isEditing}
                    />
                    <div className="ns-helper-notes">
                      * The first series in the list will be the <b>default</b> format for this transaction.<br />
                      * Use <b>.YYYY.</b> for year, <b>.MM.</b> for month, and consecutive hashes like <b>#####</b> for auto-number padding.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default NamingSeries;


