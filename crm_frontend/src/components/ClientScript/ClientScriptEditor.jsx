import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ToggleSwitch from '../common/ToggleSwitch';
import {
  Code,
  Save,
  Check,
  AlertTriangle,
  Play,
  HelpCircle,
  FileCode,
  Sparkles,
  Search,
  ChevronDown,
  X,
  Plus
} from 'lucide-react';
import {
  getClientScript,
  createClientScript,
  updateClientScript,
  getAvailableDocTypes
} from '../../services/clientScriptService';
import { invalidateScriptCache } from '../../clientScriptEngine';

const STARTER_TEMPLATE = `frappe.ui.form.on('{{DOCTYPE}}', {
  setup: function(frm) {
    // Called once when form initializes
  }
});
`;

export default function ClientScriptEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [docTypes, setDocTypes] = useState([]);
  const [name, setName] = useState('');
  const [dt, setDt] = useState('Lead');
  const [scriptType, setScriptType] = useState('DocType Event');
  const [view, setView] = useState('Form');
  const [enabled, setEnabled] = useState(true);
  const [description, setDescription] = useState('');
  const [script, setScript] = useState(STARTER_TEMPLATE.replace(/{{DOCTYPE}}/g, 'Lead'));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [syntaxError, setSyntaxError] = useState(null);

  // Searchable DocType Dropdown State
  const [docTypeSearch, setDocTypeSearch] = useState('');
  const [isDocTypeOpen, setIsDocTypeOpen] = useState(false);
  const docTypeDropdownRef = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (docTypeDropdownRef.current && !docTypeDropdownRef.current.contains(e.target)) {
        setIsDocTypeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch dynamic DocTypes from backend
  useEffect(() => {
    async function loadDocTypes() {
      try {
        const list = await getAvailableDocTypes();
        if (Array.isArray(list) && list.length > 0) {
          setDocTypes(list);
        }
      } catch (err) {
        console.warn('Failed to fetch doctypes:', err);
      }
    }
    loadDocTypes();
  }, []);

  useEffect(() => {
    if (isEdit) {
      async function loadScript() {
        try {
          setLoading(true);
          const data = await getClientScript(id);
          setName(data.name || '');
          const currentDt = data.dt || 'Lead';
          setDt(currentDt);
          setDocTypes((prev) => (prev.includes(currentDt) ? prev : [currentDt, ...prev].sort((a, b) => a.localeCompare(b))));
          setScriptType(data.script_type || 'DocType Event');
          setView(data.view || 'Form');
          setEnabled(data.enabled !== undefined ? data.enabled : true);
          setDescription(data.description || '');
          setScript(data.script || '');
        } catch (err) {
          setError(err.message || 'Failed to load script');
        } finally {
          setLoading(false);
        }
      }
      loadScript();
    }
  }, [id, isEdit]);

  const handleDocTypeChange = (newDt) => {
    setDt(newDt);
    if (!isEdit && script.includes('frappe.ui.form.on(')) {
      setScript(STARTER_TEMPLATE.replace(/{{DOCTYPE}}/g, newDt));
    }
  };

  const handleValidateSyntax = () => {
    try {
      new Function(script);
      setSyntaxError(null);
      alert('JavaScript syntax is valid! No compilation errors.');
    } catch (err) {
      setSyntaxError(err.message);
      alert(`Syntax Error: ${err.message}`);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter a name for the Client Script');
      return;
    }

    try {
      new Function(script);
      setSyntaxError(null);
    } catch (err) {
      if (!window.confirm(`Warning: The script has a syntax error:\n${err.message}\n\nDo you still want to save?`)) {
        return;
      }
    }

    try {
      setSaving(true);
      setError(null);

      const payload = {
        name: name.trim(),
        dt: dt.trim(),
        script_type: scriptType,
        view,
        enabled,
        description: description.trim(),
        script
      };

      if (isEdit) {
        await updateClientScript(id, payload);
      } else {
        await createClientScript(payload);
      }

      invalidateScriptCache(dt);
      navigate('/client-scripts');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to save script');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: '#64748b', fontFamily: "'Inter', sans-serif" }}>
        Loading script details...
      </div>
    );
  }

  return (
    <div className="client-script-editor-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap');

        .client-script-editor-root {
          padding: 20px 24px;
          background: #f8fafc;
          min-height: calc(100vh - 64px);
          font-family: 'Inter', sans-serif;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        /* Lead Screen Standard Compact Header */
        .cs-ed-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          min-height: 44px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .cs-ed-title-box {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        /* Proportional Uiverse Go Back Button from LeadScreen */
        .uiverse-back-btn {
          position: relative;
          height: 30px;
          width: 98px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          padding-right: 10px;
          cursor: pointer;
          outline: none;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
          flex-shrink: 0;
        }

        .uiverse-back-btn:hover {
          border-color: #2563eb;
          box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
        }

        .uiverse-back-btn .blue-box {
          position: absolute;
          left: 2px;
          top: 2px;
          height: 24px;
          width: 24px;
          background: #2563eb;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.25s ease;
          z-index: 10;
        }

        .uiverse-back-btn:hover .blue-box {
          width: calc(100% - 4px);
          background: #1d4ed8;
        }

        .uiverse-back-btn .back-arrow-icon {
          width: 12px;
          height: 12px;
          fill: #ffffff;
          flex-shrink: 0;
        }

        .uiverse-back-btn .btn-label {
          font-size: 11px;
          font-weight: 600;
          color: #334155;
          z-index: 11;
          transition: color 0.25s ease;
          user-select: none;
          pointer-events: none;
          padding-left: 20px;
        }

        .uiverse-back-btn:hover .btn-label {
          color: #ffffff;
        }

        .cs-ed-title-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .cs-ed-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .cs-ed-title-box h1 {
          font-family: 'Sora', 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -0.02em;
          line-height: 1.2;
        }

        .cs-doctype-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 6px;
          background: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
        }

        .cs-ed-subtitle {
          font-size: 12px;
          color: #64748b;
          font-weight: 500;
        }

        .cs-ed-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        /* Lead Screen Compact Secondary Button */
        .clp-btn {
          height: 30px;
          min-height: 30px;
          padding: 0 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #334155;
          outline: none;
          white-space: nowrap;
          font-family: inherit;
          user-select: none;
          box-sizing: border-box;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
        }

        .clp-btn:hover:not(:disabled) {
          background: #f8fafc;
          border-color: #94a3b8;
          color: #0f172a;
        }

        /* Exact 3D Blue Button from LeadListScreen / CreateLeadPage */
        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
          position: relative;
          border-radius: 8px;
          background-color: rgba(37, 99, 235, 0.35);
          box-shadow:
            -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
            0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }

        .primary-btn-3d::after {
          content: "";
          position: absolute;
          z-index: 0;
          width: calc(100% + 0.3em);
          height: calc(100% + 0.3em);
          top: -0.15em;
          left: -0.15em;
          border-radius: inherit;
          opacity: 0.15;
          mix-blend-mode: multiply;
        }

        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          transition: box-shadow 300ms ease;
          will-change: box-shadow;
          box-shadow:
            0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
            0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
            0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2);
        }

        .primary-btn-3d:hover .button-outer {
          box-shadow:
            0 0 0 0 rgba(30, 58, 138, 0.6),
            0 0 0 0 rgba(30, 58, 138, 0.4),
            0 0 0 0 rgba(37, 99, 235, 0.25);
        }

        .primary-btn-3d .button-inner {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          height: 30px !important;
          padding: 0 13px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          box-sizing: border-box !important;
          white-space: nowrap !important;
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
          border: 1px solid rgba(255, 255, 255, 0.45) !important;
          box-shadow:
            0 1px 4px rgba(37, 99, 235, 0.3),
            inset 0 1px 1px rgba(255, 255, 255, 0.5),
            inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
          transition: box-shadow 300ms ease, transform 250ms ease;
          clip-path: inset(0 0 0 0 round 8px);
        }

        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: 'Inter', sans-serif;
          letter-spacing: -0.02em;
          font-weight: 700;
          font-size: 12px !important;
          color: #ffffff !important;
          text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
          display: flex;
          align-items: center;
          gap: 6px !important;
          white-space: nowrap !important;
          user-select: none;
        }

        .primary-btn-3d:hover .button-inner span {
          transform: scale(0.975);
        }

        .primary-btn-3d:active .button-inner span {
          transform: scale(0.96);
        }

        /* Lead-Styled Editor Grid */
        .cs-editor-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 16px;
          align-items: start;
        }

        @media (max-width: 992px) {
          .cs-editor-grid {
            grid-template-columns: 1fr;
          }
        }

        .cs-code-card {
          background: #ffffff;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }

        .cs-code-header {
          padding: 10px 16px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .cs-code-textarea {
          width: 100%;
          min-height: 560px;
          padding: 16px 20px;
          border: none;
          font-family: 'Fira Code', 'Courier New', Courier, monospace;
          font-size: 13px;
          line-height: 1.6;
          background: #ffffff;
          color: #0f172a;
          outline: none;
          resize: vertical;
          tab-size: 2;
          box-sizing: border-box;
          display: block;
        }

        .cs-sidebar-card {
          background: #ffffff;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          padding: 16px 18px;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }

        .cs-card-title {
          font-family: 'Sora', 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 14px 0;
          letter-spacing: -0.01em;
        }

        .cs-field-group {
          margin-bottom: 12px;
        }

        .cs-field-label {
          display: block;
          font-size: 11.5px;
          font-weight: 600;
          color: #475569;
          margin-bottom: 5px;
          letter-spacing: 0.01em;
        }

        .cs-input {
          width: 100%;
          height: 32px;
          padding: 0 10px;
          border-radius: 7px;
          border: 1px solid #cbd5e1;
          font-size: 12.5px;
          font-weight: 500;
          color: #0f172a;
          background: #ffffff;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
          font-family: 'Inter', sans-serif;
        }

        .cs-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
        }
      `}</style>

      {/* Header styled matching LeadScreen & LeadListScreen */}
      <div className="cs-ed-header">
        <div className="cs-ed-title-box">
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={() => navigate('/client-scripts')}
            title="Return to Client Script List"
          >
            <div className="blue-box">
              <svg className="back-arrow-icon" viewBox="0 0 16 16">
                <path d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
              </svg>
            </div>
            <span className="btn-label">Go Back</span>
          </button>

          <div className="cs-ed-title-content">
            <div className="cs-ed-title-row">
              <h1>{isEdit ? `Edit: ${name}` : 'Create Client Script'}</h1>
              <span className="cs-doctype-badge">
                <Code size={11} strokeWidth={2.5} />
                Target: {dt}
              </span>
            </div>
            <span className="cs-ed-subtitle">
              Client-side hooks, validations, and interactive field automations
            </span>
          </div>
        </div>

        <div className="cs-ed-actions">
          <button
            type="button"
            className="clp-btn"
            onClick={handleValidateSyntax}
          >
            <Play size={13} color="#2563eb" strokeWidth={2.5} />
            Check Syntax
          </button>

          <button
            type="button"
            className="primary-btn-3d"
            onClick={handleSave}
            disabled={saving}
          >
            <div className="button-outer">
              <div className="button-inner">
                <span>
                  <Check size={13} strokeWidth={2.5} />
                  {saving ? 'Saving...' : 'Save Script'}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          padding: '10px 14px',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          color: '#b91c1c',
          fontSize: '12px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertTriangle size={15} color="#ef4444" />
          <span>{error}</span>
        </div>
      )}

      {/* Editor Grid */}
      <div className="cs-editor-grid">
        {/* Left: Code Editor */}
        <div className="cs-code-card">
          <div className="cs-code-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1e293b', fontSize: '12px', fontWeight: 600 }}>
              <Code size={14} color="#2563eb" />
              <span>JavaScript Source</span>
            </div>
            <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>
              Sandboxed Execution (Isolated Scope)
            </span>
          </div>

          <textarea
            className="cs-code-textarea"
            value={script}
            onChange={(e) => setScript(e.target.value)}
            spellCheck="false"
          />

          {syntaxError && (
            <div style={{ padding: '10px 16px', background: '#450a0a', color: '#fca5a5', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px', borderTop: '1px solid #7f1d1d' }}>
              <AlertTriangle size={14} color="#f87171" />
              <span>Syntax Error: {syntaxError}</span>
            </div>
          )}
        </div>

        {/* Right: Settings & Help */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="cs-sidebar-card">
            <h3 className="cs-card-title">Script Configuration</h3>

            <div className="cs-field-group">
              <label className="cs-field-label">Script Name *</label>
              <input
                type="text"
                className="cs-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Lead Auto Calculation"
              />
            </div>

            <div className="cs-field-group" ref={docTypeDropdownRef} style={{ position: 'relative' }}>
              <label className="cs-field-label">Target DocType *</label>

              {/* Searchable input trigger button */}
              <div
                onClick={() => {
                  setIsDocTypeOpen(!isDocTypeOpen);
                  setDocTypeSearch('');
                }}
                className="cs-input"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  background: '#ffffff',
                  userSelect: 'none'
                }}
              >
                <span style={{ fontWeight: 600, color: '#0f172a' }}>{dt || 'Select DocType...'}</span>
                <ChevronDown size={14} color="#64748b" style={{ transform: isDocTypeOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </div>

              {/* Floating Searchable Menu */}
              {isDocTypeOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    marginTop: '4px',
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                    zIndex: 1000,
                    overflow: 'hidden'
                  }}
                >
                  {/* Search Input Bar */}
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '6px', background: '#f8fafc' }}>
                    <Search size={14} color="#94a3b8" />
                    <input
                      type="text"
                      autoFocus
                      placeholder={`Search among ${docTypes.length || 224} DocTypes or enter new...`}
                      value={docTypeSearch}
                      onChange={(e) => setDocTypeSearch(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        width: '100%',
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        fontSize: '12px',
                        color: '#0f172a',
                        fontWeight: 500
                      }}
                    />
                    {docTypeSearch && (
                      <X
                        size={13}
                        color="#94a3b8"
                        style={{ cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDocTypeSearch('');
                        }}
                      />
                    )}
                  </div>

                  {/* Filtered DocType List */}
                  <div style={{ maxHeight: '240px', overflowY: 'auto' }}>
                    {/* Quick-add row if user types a new / custom DocType */}
                    {docTypeSearch.trim() &&
                      !docTypes.some(
                        (d) => d.toLowerCase() === docTypeSearch.trim().toLowerCase()
                      ) && (
                        <div
                          onClick={() => {
                            const newDt = docTypeSearch.trim();
                            setDocTypes((prev) =>
                              Array.from(new Set([newDt, ...prev])).sort((a, b) =>
                                a.localeCompare(b)
                              )
                            );
                            handleDocTypeChange(newDt);
                            setIsDocTypeOpen(false);
                            setDocTypeSearch('');
                          }}
                          style={{
                            padding: '10px 12px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#2563eb',
                            background: '#eff6ff',
                            borderBottom: '1px solid #dbeafe',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <Plus size={14} color="#2563eb" />
                          <span>Use "<strong>{docTypeSearch.trim()}</strong>" as Target DocType</span>
                        </div>
                      )}

                    {docTypes
                      .filter((d) => d.toLowerCase().includes(docTypeSearch.toLowerCase().trim()))
                      .map((d) => (
                        <div
                          key={d}
                          onClick={() => {
                            handleDocTypeChange(d);
                            setIsDocTypeOpen(false);
                            setDocTypeSearch('');
                          }}
                          style={{
                            padding: '8px 12px',
                            fontSize: '12px',
                            fontWeight: d === dt ? 600 : 500,
                            color: d === dt ? '#2563eb' : '#334155',
                            background: d === dt ? '#eff6ff' : 'transparent',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            transition: 'background 0.15s ease'
                          }}
                          onMouseEnter={(e) => {
                            if (d !== dt) e.currentTarget.style.background = '#f8fafc';
                          }}
                          onMouseLeave={(e) => {
                            if (d !== dt) e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <span>{d}</span>
                          {d === dt && <Check size={13} color="#2563eb" />}
                        </div>
                      ))}
                    {docTypes.filter((d) => d.toLowerCase().includes(docTypeSearch.toLowerCase().trim())).length === 0 && (
                      <div style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#94a3b8' }}>
                        No DocType found
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }} className="cs-field-group">
              <div>
                <label className="cs-field-label">Script Type</label>
                <select
                  className="cs-input"
                  value={scriptType}
                  onChange={(e) => setScriptType(e.target.value)}
                >
                  <option value="DocType Event">DocType Event</option>
                  <option value="List View">List View</option>
                </select>
              </div>

              <div>
                <label className="cs-field-label">View</label>
                <select
                  className="cs-input"
                  value={view}
                  onChange={(e) => setView(e.target.value)}
                >
                  <option value="Form">Form</option>
                  <option value="List">List</option>
                </select>
              </div>
            </div>

            <div style={{ padding: '10px 0', borderTop: '1px solid #f1f5f9' }}>
              <label className="cs-field-label" style={{ marginBottom: '6px', display: 'block' }}>Status</label>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                <span
                  onClick={() => setEnabled(true)}
                  style={{
                    fontSize: '12px',
                    fontWeight: enabled ? 700 : 500,
                    color: enabled ? '#10b981' : '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  Active
                </span>
                <ToggleSwitch
                  id="enableToggle"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                />
                <span
                  onClick={() => setEnabled(false)}
                  style={{
                    fontSize: '12px',
                    fontWeight: !enabled ? 700 : 500,
                    color: !enabled ? '#ef4444' : '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  Inactive
                </span>
              </div>
            </div>

            <div style={{ marginTop: '6px' }}>
              <label className="cs-field-label">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="cs-input"
                placeholder="What does this script automate?"
                style={{ height: 'auto', padding: '8px 10px', resize: 'vertical', lineHeight: 1.4 }}
              />
            </div>
          </div>

          {/* Quick Cheatsheet */}
          <div className="cs-sidebar-card" style={{ fontSize: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#0f172a', marginBottom: '10px', fontFamily: "'Sora', sans-serif" }}>
              <HelpCircle size={14} color="#2563eb" />
              <span>ERPNext Quick API</span>
            </div>
            <ul style={{ margin: 0, paddingLeft: '16px', color: '#64748b', lineHeight: '1.7', fontSize: '11.5px' }}>
              <li><code style={{ color: '#2563eb', background: '#eff6ff', padding: '1px 4px', borderRadius: '4px' }}>refresh(frm)</code>: Form render hook</li>
              <li><code style={{ color: '#2563eb', background: '#eff6ff', padding: '1px 4px', borderRadius: '4px' }}>validate(frm)</code>: Pre-save validation</li>
              <li><code style={{ color: '#2563eb', background: '#eff6ff', padding: '1px 4px', borderRadius: '4px' }}>[fieldname](frm)</code>: Field change trigger</li>
              <li><code style={{ color: '#2563eb', background: '#eff6ff', padding: '1px 4px', borderRadius: '4px' }}>frm.set_value(f, v)</code>: Update field</li>
              <li><code style={{ color: '#2563eb', background: '#eff6ff', padding: '1px 4px', borderRadius: '4px' }}>frm.toggle_reqd(f, bool)</code>: Toggle required</li>
              <li><code style={{ color: '#2563eb', background: '#eff6ff', padding: '1px 4px', borderRadius: '4px' }}>frm.toggle_display(f, bool)</code>: Toggle hidden</li>
              <li><code style={{ color: '#2563eb', background: '#eff6ff', padding: '1px 4px', borderRadius: '4px' }}>frm.msgprint(msg)</code>: Show toast</li>
              <li><code style={{ color: '#2563eb', background: '#eff6ff', padding: '1px 4px', borderRadius: '4px' }}>frm.throw(msg)</code>: Halt submit</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
