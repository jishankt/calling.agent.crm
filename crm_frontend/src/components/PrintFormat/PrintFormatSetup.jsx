// src/components/PrintFormat/PrintFormatSetup.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search, Eye, Check, ArrowLeft, Sparkles, Loader2, X, FileText, Layers
} from 'lucide-react';
import {
  fetchAvailablePrintDocTypes,
  fetchPrintTemplates,
  previewPrintTemplate,
  createPrintFormatFromTemplate,
} from '../../services/printFormatService';
import { API_BASE_URL } from '../../config';
import '../../styles/clp-theme.css';
import PermissionGuard from '../PermissionGuard';

export default function PrintFormatSetup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialDocType = searchParams.get('doctype') || 'Quotation';
  const recordIdParam = searchParams.get('recordId') || '';
  const [doctypes, setDoctypes] = useState([]);
  const [templateCounts, setTemplateCounts] = useState({});
  const [selectedDocType, setSelectedDocType] = useState(initialDocType);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [docTypeDropdownOpen, setDocTypeDropdownOpen] = useState(false);
  const [docTypeSearch, setDocTypeSearch] = useState('');
  const [templates, setTemplates] = useState([]);
  const [loadingDocTypes, setLoadingDocTypes] = useState(true);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [error, setError] = useState('');

  // Preview Modal State
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Use Template Modal State
  const [useModalTemplate, setUseModalTemplate] = useState(null);
  const [formatName, setFormatName] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadDocTypes = async () => {
      try {
        setLoadingDocTypes(true);
        const data = await fetchAvailablePrintDocTypes();
        const list = Array.isArray(data?.doctypes) ? data.doctypes : [];
        setDoctypes(list);
        setTemplateCounts(data?.template_counts || {});
        if (list.length > 0 && !list.includes('Quotation')) {
          setSelectedDocType(list[0]);
        }
      } catch (err) {
        setError(err.message || 'Failed to load Document Types');
      } finally {
        setLoadingDocTypes(false);
      }
    };
    loadDocTypes();
  }, []);

  useEffect(() => {
    if (!selectedDocType) return;
    const loadTemplates = async () => {
      try {
        setLoadingTemplates(true);
        setError('');
        const data = await fetchPrintTemplates({
          doctype: selectedDocType,
          category: selectedCategory,
          search: searchQuery,
        });
        setCategories(['All', ...(data.categories || [])]);
        setTemplates(data.templates || []);
      } catch (err) {
        setError(err.message || 'Failed to load templates');
      } finally {
        setLoadingTemplates(false);
      }
    };
    loadTemplates();
  }, [selectedDocType, selectedCategory, searchQuery]);

  const handlePreview = async (tpl) => {
    try {
      setPreviewLoading(true);
      const data = await previewPrintTemplate(tpl.template_id, selectedDocType);
      setPreviewData(data);
    } catch (err) {
      setError(err.message || 'Preview failed');
    } finally {
      setPreviewLoading(false);
    }
  };

  const openUseModal = (tpl) => {
    setUseModalTemplate(tpl);
    setFormatName(`${tpl.name} (${selectedDocType})`);
    setIsDefault(false);
    setError('');
  };

  const handleConfirmUseTemplate = async (e) => {
    e.preventDefault();
    if (!formatName.trim() || !useModalTemplate) return;
    try {
      setSaving(true);
      const created = await createPrintFormatFromTemplate({
        template_id: useModalTemplate.template_id,
        doc_type: selectedDocType,
        format_name: formatName.trim(),
        is_default: isDefault,
      });
      navigate(`/print-format/edit/${created.id}${recordIdParam ? `?recordId=${encodeURIComponent(recordIdParam)}` : ''}`);
    } catch (err) {
      setError(err.message || 'Failed to create Print Format');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateBlank = async () => {
    const name = window.prompt(`Enter name for blank ${selectedDocType} print format:`, `Custom ${selectedDocType}`);
    if (!name || !name.trim()) return;
    try {
      setSaving(true);
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/print-format/setup-create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          format_name: name.trim(),
          doc_type: selectedDocType,
          is_enabled: true,
          is_default: false,
          custom_html: '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to create blank format');
      navigate(`/print-format/edit/${data.id}${recordIdParam ? `?recordId=${encodeURIComponent(recordIdParam)}` : ''}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="clp-page" style={{ padding: '24px 28px', width: '100%', minHeight: '100vh', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif', background: 'var(--clp-bg)', color: 'var(--clp-text-primary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={() => navigate('/print-format-list')}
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
          <div>
            <h1 className="clp-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} color="#2563eb" /> Print Format Template Gallery
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--clp-text-secondary)' }}>
              Select a document type, preview ready-made designs, and customize your own copy.
            </p>
          </div>
        </div>
        <PermissionGuard doctype="PrintFormat" action="create">
          <button
            type="button"
            onClick={handleCreateBlank}
            disabled={saving || !selectedDocType}
            style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #2563eb', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)' }}
          >
            + Start Blank
          </button>
        </PermissionGuard>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.35)', borderRadius: '8px', color: '#ef4444', marginBottom: '16px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      {/* Step 1 & Filters */}
      <div style={{ background: 'var(--clp-card-bg)', border: '1px solid var(--clp-border)', borderRadius: '12px', padding: '18px 20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between', boxShadow: 'var(--clp-card-shadow)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--clp-text-secondary)' }}>Document Type:</label>
          {loadingDocTypes ? (
            <span style={{ fontSize: '13px', color: 'var(--clp-text-secondary)' }}>Loading...</span>
          ) : (
            <div style={{ position: 'relative', minWidth: '240px' }}>
              <button
                type="button"
                onClick={() => setDocTypeDropdownOpen((o) => !o)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--clp-input-border)', fontSize: '13.5px', fontWeight: 500, background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>{selectedDocType ? `${selectedDocType}${templateCounts[selectedDocType] ? ` (${templateCounts[selectedDocType]})` : ''}` : 'Select Document Type...'}</span>
                <span style={{ fontSize: '10px', color: 'var(--clp-text-secondary)' }}>▼</span>
              </button>
              {docTypeDropdownOpen && (
                <>
                  <div onClick={() => setDocTypeDropdownOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 99 }} />
                  <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '4px', background: 'var(--clp-card-bg)', border: '1px solid var(--clp-input-border)', borderRadius: '8px', boxShadow: '0 10px 25px rgba(15,23,42,0.25)', zIndex: 100, overflow: 'hidden' }}>
                    <div style={{ padding: '8px', borderBottom: '1px solid var(--clp-border)' }}>
                      <input
                        type="text"
                        autoFocus
                        placeholder="Search DocType..."
                        value={docTypeSearch}
                        onChange={(e) => setDocTypeSearch(e.target.value)}
                        style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px', boxSizing: 'border-box', outline: 'none' }}
                      />
                    </div>
                    <div style={{ maxHeight: '260px', overflowY: 'auto' }}>
                      {doctypes
                        .filter((dt) => dt.toLowerCase().includes(docTypeSearch.toLowerCase()))
                        .map((dt) => (
                          <div
                            key={dt}
                            onClick={() => {
                              setSelectedDocType(dt);
                              setDocTypeDropdownOpen(false);
                              setDocTypeSearch('');
                            }}
                            style={{
                              padding: '8px 12px',
                              fontSize: '13px',
                              cursor: 'pointer',
                              background: dt === selectedDocType ? 'var(--clp-primary-tint)' : 'var(--clp-card-bg)',
                              color: dt === selectedDocType ? 'var(--clp-primary)' : 'var(--clp-text-primary)',
                              fontWeight: dt === selectedDocType ? 600 : 400,
                            }}
                          >
                            {dt}{templateCounts[dt] ? ` (${templateCounts[dt]})` : ''}
                          </div>
                        ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div style={{ position: 'relative', minWidth: '260px', flex: '0 1 320px' }}>
          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--clp-text-muted)' }} />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }}
          />
        </div>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: active ? '1px solid var(--clp-primary)' : '1px solid var(--clp-border)',
                background: active ? 'var(--clp-primary)' : 'var(--clp-card-bg)',
                color: active ? '#ffffff' : 'var(--clp-text-secondary)',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Template Grid */}
      {loadingTemplates ? (
        <div style={{ padding: '60px', textAlign: 'center', color: 'var(--clp-text-secondary)' }}>
          <Loader2 className="animate-spin" size={26} style={{ marginBottom: '8px' }} />
          <div>Loading templates for {selectedDocType}...</div>
        </div>
      ) : templates.length === 0 ? (
        <div style={{ padding: '56px 24px', textAlign: 'center', background: 'var(--clp-card-bg)', border: '1px dashed var(--clp-input-border)', borderRadius: '12px' }}>
          <Layers size={36} color="var(--clp-text-muted)" style={{ marginBottom: '10px' }} />
          <h3 style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--clp-text-primary)' }}>No predefined templates for {selectedDocType}</h3>
          <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--clp-text-secondary)' }}>
            You can start with a blank format and use dynamic fields in the editor.
          </p>
          <button
            type="button"
            onClick={handleCreateBlank}
            style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
          >
            + Create Blank {selectedDocType} Format
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '20px' }}>
          {templates.map((tpl) => (
            <div
              key={tpl.template_id}
              style={{
                background: 'var(--clp-card-bg)',
                border: '1px solid var(--clp-border)',
                borderRadius: '12px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 'var(--clp-card-shadow)',
              }}
            >
              {/* Visual Mini-Document Thumbnail */}
              <div style={{ background: 'var(--clp-card-subtle)', borderBottom: '1px solid var(--clp-border-subtle)', padding: '16px', display: 'flex', justifyContent: 'center' }}>
                <div style={{ width: '100%', maxWidth: '210px', height: '140px', background: '#ffffff', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '10px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ height: '14px', width: '55%', background: tpl.accent_color || '#099268', borderRadius: '3px', marginBottom: '6px' }} />
                    <div style={{ height: '6px', width: '80%', background: '#e2e8f0', borderRadius: '2px', marginBottom: '4px' }} />
                    <div style={{ height: '6px', width: '65%', background: '#e2e8f0', borderRadius: '2px', marginBottom: '10px' }} />
                    <div style={{ borderTop: `2px solid ${tpl.accent_color || '#099268'}`, paddingTop: '6px' }}>
                      <div style={{ height: '6px', width: '100%', background: '#f1f5f9', marginBottom: '4px' }} />
                      <div style={{ height: '6px', width: '100%', background: '#f1f5f9', marginBottom: '4px' }} />
                      <div style={{ height: '6px', width: '90%', background: '#f1f5f9' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div style={{ height: '10px', width: '40%', background: tpl.accent_color || '#099268', opacity: 0.25, borderRadius: '2px' }} />
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.14)', color: '#10b981' }}>
                      {tpl.category}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--clp-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FileText size={12} /> {tpl.doc_type}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '15px', fontWeight: 700, color: 'var(--clp-text-primary)' }}>{tpl.name}</h3>
                  <p style={{ margin: '0 0 14px', fontSize: '12.5px', color: 'var(--clp-text-secondary)', lineHeight: 1.45 }}>{tpl.description}</p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => handlePreview(tpl)}
                    disabled={previewLoading}
                    style={{ flex: 1, padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <Eye size={14} /> Preview
                  </button>
                  <PermissionGuard doctype="PrintFormat" action="create">
                    <button
                      type="button"
                      onClick={() => openUseModal(tpl)}
                      style={{ flex: 1, padding: '8px 10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      <Check size={14} /> Use Template
                    </button>
                  </PermissionGuard>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Preview Modal */}
      {previewData && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: 'var(--clp-card-bg)', border: '1px solid var(--clp-border)', color: 'var(--clp-text-primary)', borderRadius: '12px', width: '100%', maxWidth: '860px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--clp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--clp-text-primary)' }}>{previewData.template?.name} — Live Sample Preview</h3>
                <span style={{ fontSize: '12px', color: 'var(--clp-text-secondary)' }}>DocType: {previewData.doc_type}</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => { const t = previewData.template; setPreviewData(null); openUseModal(t); }}
                  style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Use This Template
                </button>
                <button type="button" onClick={() => setPreviewData(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--clp-text-secondary)' }}>
                  <X size={20} />
                </button>
              </div>
            </div>
            <div style={{ padding: '24px', overflowY: 'auto', background: 'var(--clp-bg)', flex: 1 }}>
              <div
                style={{ background: '#ffffff', color: '#0f172a', padding: '28px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', maxWidth: '794px', margin: '0 auto' }}
                dangerouslySetInnerHTML={{ __html: previewData.html }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Use Template Modal */}
      {useModalTemplate && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <form onSubmit={handleConfirmUseTemplate} style={{ background: 'var(--clp-card-bg)', border: '1px solid var(--clp-border)', color: 'var(--clp-text-primary)', borderRadius: '12px', width: '100%', maxWidth: '440px', padding: '22px' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: '17px', fontWeight: 700, color: 'var(--clp-text-primary)' }}>Save New Print Format</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12.5px', color: 'var(--clp-text-secondary)' }}>
              Creates an independent editable copy of <strong>{useModalTemplate.name}</strong> for <strong>{selectedDocType}</strong>.
            </p>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '6px', color: 'var(--clp-text-primary)' }}>Format Name *</label>
            <input
              type="text"
              required
              value={formatName}
              onChange={(e) => setFormatName(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '13.5px', marginBottom: '14px', boxSizing: 'border-box', outline: 'none' }}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer', marginBottom: '18px', color: 'var(--clp-text-primary)' }}>
              <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} />
              Set as default print format for {selectedDocType}
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setUseModalTemplate(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer', fontSize: '13px' }}>
                Cancel
              </button>
              <button type="submit" disabled={saving} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}>
                {saving ? 'Creating...' : 'Create & Open Editor'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}