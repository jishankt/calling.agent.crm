import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Save, Undo2, Redo2, Eye, Code, Layout, Plus, Trash2, Copy,
  ChevronUp, ChevronDown, Search, Image as ImageIcon, Table as TableIcon,
  Type, Minus, FileText, Loader2, Upload, X
} from 'lucide-react';
import '../../styles/clp-theme.css';
import {
  getPrintFormatDetails,
  updatePrintFormat,
  createPrintFormat,
  fetchPrintFields,
  fetchPrintSampleData,
  fetchPrintRecords,
  uploadPrintMedia,
} from '../../services/printFormatService';
import { fetchLetterHeads, uploadLetterHeadImage, validateImageUpload } from '../../services/letterHeadService';
import {
  PAGE_DIMENSIONS_MM,
  uid,
  normalizeDesignJson,
  resolveSampleValue,
  compileDesignToHtml,
  renderPreviewWithSampleData,
} from './printDesignerUtils';
import { API_BASE_URL } from '../../config';
import PermissionGuard from '../PermissionGuard';

const CONTENT_ELEMENTS = [
  { type: 'heading', label: 'Heading', content: 'Section Heading', style: { fontSize: 18, fontWeight: '700', color: '#0f172a', padding: '4px 0' } },
  { type: 'text', label: 'Text', content: 'Sample text block', style: { fontSize: 12, color: '#334155', padding: '4px 0' } },
  { type: 'paragraph', label: 'Paragraph', content: 'Enter terms, notes, or detailed description here.', style: { fontSize: 11.5, color: '#475569', padding: '4px 0' } },
  { type: 'divider', label: 'Divider', style: { color: '#cbd5e1' } },
  { type: 'spacer', label: 'Spacer', style: { height: 20 } },
  { type: 'page_break', label: 'Page Break', style: {} },
];

const MEDIA_ELEMENTS = [
  { type: 'logo', label: 'Company Logo', src: '', style: { height: 60, textAlign: 'left' } },
  { type: 'image', label: 'Image', src: '', style: { height: 100, textAlign: 'center' } },
  { type: 'signature', label: 'Signature', src: '', style: { height: 60, textAlign: 'right' } },
];

export default function PrintFormatEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const recordIdParam = searchParams.get('recordId') || '';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [mode, setMode] = useState('visual'); // 'visual' | 'code'

  // Record metadata
  const [formatName, setFormatName] = useState('');
  const [docType, setDocType] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const [isDefault, setIsDefault] = useState(false);
  const [showPageNumber, setShowPageNumber] = useState(true);
  const [letterHeads, setLetterHeads] = useState([]);
  const [letterHeadId, setLetterHeadId] = useState('');
  const [customHtml, setCustomHtml] = useState('');
  const [customCss, setCustomCss] = useState('');

  // Visual design_json + Undo/Redo stacks
  const [design, setDesign] = useState(null);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null); // { zone: 'header'|'footer'|'body', secIdx?, colIdx?, elId }

  // Phase 3 Dynamic Fields & Sample Data
  const [fieldsData, setFieldsData] = useState(null);
  const [sampleData, setSampleData] = useState(null);
  const [fieldSearch, setFieldSearch] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState('sample'); // 'sample' | 'record'
  const [recordsList, setRecordsList] = useState([]);
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [previewZoom, setPreviewZoom] = useState(1);
  const [uploadingCodeImg, setUploadingCodeImg] = useState(false);
  const codeEditorRef = useRef(null);
  const codeImageInputRef = useRef(null);

  const handleUploadCodeImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingCodeImg(true);
    try {
      const data = await uploadLetterHeadImage(file);
      const imgSrc = data?.url || data?.data_url;
      if (!imgSrc) {
        alert('Failed to upload image');
        return;
      }
      const imgTag = `<img src="${imgSrc}" alt="Logo" style="max-width: 150px; max-height: 60px; width: auto; height: auto; display: block;" />`;
      const ta = codeEditorRef.current;
      if (ta && typeof ta.selectionStart === 'number') {
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const next = (customHtml || '').slice(0, start) + imgTag + (customHtml || '').slice(end);
        setCustomHtml(next);
        setDirty(true);
        setTimeout(() => {
          ta.focus();
          ta.setSelectionRange(start + imgTag.length, start + imgTag.length);
        }, 0);
      } else {
        setCustomHtml((prev) => (prev || '') + '\n' + imgTag);
        setDirty(true);
      }
    } catch (err) {
      console.error('Failed to upload image:', err);
      alert(err.message || 'Error uploading image');
    } finally {
      setUploadingCodeImg(false);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);
        const rec = await getPrintFormatDetails(id);
        setFormatName(rec.format_name || '');
        setDocType(rec.doc_type || '');
        setIsEnabled(rec.is_enabled ?? true);
        setIsDefault(rec.is_default ?? false);
        setShowPageNumber(rec.show_page_number ?? true);
        setLetterHeadId(rec.letter_head_id ? String(rec.letter_head_id) : '');
        fetchLetterHeads({ enabledOnly: true }).then((lhs) => setLetterHeads(Array.isArray(lhs) ? lhs : [])).catch(() => { });
        setCustomHtml(rec.custom_html || '');
        setCustomCss(rec.custom_css || '');
        const normDesign = normalizeDesignJson(rec.design_json, rec.doc_type, rec);
        setDesign(normDesign);
        if (rec.custom_html && rec.custom_html.trim() !== (compileDesignToHtml(normDesign).custom_html || '').trim()) {
          setMode('code');
        }

        const [fData, recList] = await Promise.all([
          fetchPrintFields(rec.doc_type).catch(() => null),
          fetchPrintRecords(rec.doc_type).catch(() => []),
        ]);
        const safeRecords = Array.isArray(recList) ? recList : [];
        setFieldsData(fData);
        setRecordsList(safeRecords);

        const targetRecordId = recordIdParam || (safeRecords.length > 0 ? String(safeRecords[0].id) : '');
        let sData = null;
        if (targetRecordId) {
          sData = await fetchPrintSampleData(rec.doc_type, targetRecordId).catch(() => null);
        }
        if (sData) {
          setPreviewMode('record');
          setSelectedRecordId(targetRecordId);
          setSampleData(sData);
        } else {
          setPreviewMode('sample');
          setSampleData(await fetchPrintSampleData(rec.doc_type).catch(() => null));
        }
      } catch (err) {
        setError(err.message || 'Failed to load Print Format');
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, [id]);

  // Unsaved changes warning
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const commitDesign = useCallback((updater) => {
    setDesign((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setHistory((h) => [...h.slice(-24), prev]);
      setRedoStack([]);
      setDirty(true);
      return next;
    });
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRedoStack((r) => [...r, design]);
    setDesign(prev);
    setDirty(true);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistory((h) => [...h, design]);
    setDesign(next);
    setDirty(true);
  };

  const buildElementFromDrag = (dragPayload) => {
    if (dragPayload.kind === 'field') {
      return {
        id: uid('fld'),
        type: 'field',
        fieldname: dragPayload.field.fieldname,
        label: dragPayload.field.label,
        token: dragPayload.field.token,
        showLabel: true,
        hideIfEmpty: false,
        style: { fontSize: 12, color: '#1e293b', padding: '4px 0' },
      };
    }
    if (dragPayload.kind === 'table') {
      const ct = dragPayload.table;
      return {
        id: uid('tbl'),
        type: 'table',
        relationship: ct.fieldname,
        label: ct.label,
        columns: (ct.columns || []).slice(0, 6).map((c) => ({
          fieldname: c.fieldname,
          label: c.label,
          width: '',
        })),
        allColumns: ct.columns || [],
        style: { headerBg: design?.styles?.accentColor || '#099268', borderColor: '#e2e8f0' },
      };
    }
    return {
      id: uid('el'),
      ...JSON.parse(JSON.stringify(dragPayload.element)),
    };
  };

  const handleDropIntoZone = (e, zone, secIdx = null, colIdx = null) => {
    e.preventDefault();
    e.stopPropagation();
    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return;
    }
    const newEl = buildElementFromDrag(payload);
    commitDesign((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      if (zone === 'header') copy.header.elements.push(newEl);
      else if (zone === 'footer') copy.footer.elements.push(newEl);
      else if (zone === 'body') copy.body.sections[secIdx].columnElements[colIdx].push(newEl);
      return copy;
    });
    setSelectedLoc({ zone, secIdx, colIdx, elId: newEl.id });
  };

  const addSection = (columns) => {
    commitDesign((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy.body.sections.push({
        id: uid('sec'),
        title: `${columns}-Column Section`,
        columns,
        columnElements: Array.from({ length: columns }, () => []),
      });
      return copy;
    });
  };

  const moveSection = (secIdx, dir) => {
    commitDesign((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      const target = secIdx + dir;
      if (target < 0 || target >= copy.body.sections.length) return prev;
      const [item] = copy.body.sections.splice(secIdx, 1);
      copy.body.sections.splice(target, 0, item);
      return copy;
    });
  };

  const deleteSection = (secIdx) => {
    commitDesign((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy.body.sections.splice(secIdx, 1);
      return copy;
    });
    setSelectedLoc(null);
  };

  const getSelectedElement = () => {
    if (!selectedLoc || !design) return null;
    const { zone, secIdx, colIdx, elId } = selectedLoc;
    const list =
      zone === 'header'
        ? design.header.elements
        : zone === 'footer'
          ? design.footer.elements
          : design.body.sections[secIdx]?.columnElements[colIdx] || [];
    return list.find((e) => e.id === elId) || null;
  };

  const updateSelectedElement = (updater) => {
    if (!selectedLoc) return;
    const { zone, secIdx, colIdx, elId } = selectedLoc;
    commitDesign((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      const list =
        zone === 'header'
          ? copy.header.elements
          : zone === 'footer'
            ? copy.footer.elements
            : copy.body.sections[secIdx].columnElements[colIdx];
      const idx = list.findIndex((e) => e.id === elId);
      if (idx >= 0) {
        list[idx] = typeof updater === 'function' ? updater(list[idx]) : { ...list[idx], ...updater };
      }
      return copy;
    });
  };

  const deleteSelectedElement = () => {
    if (!selectedLoc) return;
    const { zone, secIdx, colIdx, elId } = selectedLoc;
    commitDesign((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      if (zone === 'header') copy.header.elements = copy.header.elements.filter((e) => e.id !== elId);
      else if (zone === 'footer') copy.footer.elements = copy.footer.elements.filter((e) => e.id !== elId);
      else copy.body.sections[secIdx].columnElements[colIdx] = copy.body.sections[secIdx].columnElements[colIdx].filter((e) => e.id !== elId);
      return copy;
    });
    setSelectedLoc(null);
  };

  const duplicateSelectedElement = () => {
    const el = getSelectedElement();
    if (!el || !selectedLoc) return;
    const dup = { ...JSON.parse(JSON.stringify(el)), id: uid('el') };
    const { zone, secIdx, colIdx } = selectedLoc;
    commitDesign((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      if (zone === 'header') copy.header.elements.push(dup);
      else if (zone === 'footer') copy.footer.elements.push(dup);
      else copy.body.sections[secIdx].columnElements[colIdx].push(dup);
      return copy;
    });
    setSelectedLoc({ ...selectedLoc, elId: dup.id });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      const useCustom = mode === 'code' || Boolean(customHtml && customHtml.trim() !== (compileDesignToHtml(design).custom_html || '').trim());
      const compiled = useCustom ? { custom_html: customHtml, custom_css: customCss } : compileDesignToHtml(design);
      await updatePrintFormat(id, {
        format_name: formatName.trim(),
        doc_type: docType,
        is_enabled: isEnabled,
        is_default: isDefault,
        design_json: design,
        custom_html: compiled.custom_html,
        custom_css: compiled.custom_css,
        header_html: compiled.header_html,
        footer_html: compiled.footer_html,
        letter_head_id: letterHeadId ? Number(letterHeadId) : null,
        page_size: design.page.size,
        orientation: design.page.orientation,
        margin_top: design.page.margins.top,
        margin_bottom: design.page.margins.bottom,
        margin_left: design.page.margins.left,
        margin_right: design.page.margins.right,
        font_family: design.styles.fontFamily,
        font_size: design.styles.fontSize,
        show_page_number: showPageNumber,
      });
      setCustomHtml(compiled.custom_html);
      setCustomCss(compiled.custom_css);
      setDirty(false);
      setPreviewOpen(true);
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAs = async () => {
    const newName = window.prompt('Save copy as:', `${formatName} (Copy)`);
    if (!newName || !newName.trim()) return;
    try {
      setSaving(true);
      const compiled = mode === 'visual' ? compileDesignToHtml(design) : { custom_html: customHtml, custom_css: customCss };
      const created = await createPrintFormat({
        format_name: newName.trim(),
        doc_type: docType,
        is_enabled: true,
        is_default: false,
        design_json: design,
        custom_html: compiled.custom_html,
        custom_css: compiled.custom_css,
        header_html: compiled.header_html,
        footer_html: compiled.footer_html,
        letter_head_id: letterHeadId ? Number(letterHeadId) : null,
        page_size: design.page.size,
        orientation: design.page.orientation,
      });
      setDirty(false);
      navigate(`/print-format/edit/${created.id}`);
    } catch (err) {
      setError(err.message || 'Save As failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !design) {
    return (
      <div style={{ padding: '80px', textAlign: 'center', color: '#64748b' }}>
        <Loader2 className="animate-spin" size={28} />
        <div style={{ marginTop: '8px' }}>Loading Print Format Designer...</div>
      </div>
    );
  }

  const selectedEl = getSelectedElement();
  const dims = PAGE_DIMENSIONS_MM[design.page.size] || PAGE_DIMENSIONS_MM.A4;
  const pageW = design.page.customWidth || (design.page.orientation === 'landscape' ? dims.h : dims.w);
  const pageH = design.page.customHeight || (design.page.orientation === 'landscape' ? dims.w : dims.h);
  const scalePx = 3.2; // ~672px for A4 portrait

  const allFields = [
    ...(fieldsData?.standard_fields || []),
    ...(fieldsData?.custom_fields || []),
    ...(fieldsData?.calculated_fields || []),
    ...(fieldsData?.linked_fields || []),
  ].filter((f) => !fieldSearch || f.label.toLowerCase().includes(fieldSearch.toLowerCase()) || f.fieldname.toLowerCase().includes(fieldSearch.toLowerCase()));

  const renderElementPreview = (el, zone, secIdx, colIdx) => {
    const isSel = selectedLoc?.elId === el.id;
    return (
      <div
        key={el.id}
        onClick={(e) => { e.stopPropagation(); setSelectedLoc({ zone, secIdx, colIdx, elId: el.id }); }}
        style={{
          position: 'relative',
          border: isSel ? '1.5px solid #099268' : '1px dashed transparent',
          borderRadius: '4px',
          padding: el.style?.padding || '4px 6px',
          background: isSel ? 'rgba(9, 146, 104, 0.04)' : el.style?.backgroundColor || 'transparent',
          cursor: 'pointer',
          marginBottom: '4px',
        }}
      >
        {el.type === 'heading' && <div style={{ fontSize: el.style?.fontSize || 18, fontWeight: el.style?.fontWeight || '700', color: el.style?.color || '#0f172a', textAlign: el.style?.textAlign || 'left' }}>{el.content}</div>}
        {(el.type === 'text' || el.type === 'paragraph') && <div style={{ fontSize: el.style?.fontSize || 12, color: el.style?.color || '#334155', textAlign: el.style?.textAlign || 'left' }}>{el.content}</div>}
        {el.type === 'divider' && <hr style={{ border: 'none', borderTop: `1px solid ${el.style?.color || '#cbd5e1'}`, margin: '6px 0' }} />}
        {el.type === 'spacer' && <div style={{ height: `${el.style?.height || 16}px`, background: isSel ? '#f1f5f9' : 'transparent' }} />}
        {el.type === 'page_break' && <div style={{ borderTop: '2px dashed #94a3b8', textAlign: 'center', fontSize: '10px', color: '#64748b', padding: '2px 0' }}>--- PAGE BREAK ---</div>}
        {(el.type === 'logo' || el.type === 'image' || el.type === 'signature') && (
          el.src ? <img src={el.src} alt={el.label} style={{ maxHeight: `${el.style?.height || 60}px`, maxWidth: '100%' }} /> : <div style={{ padding: '12px', background: '#f8fafc', border: '1px dashed #cbd5e1', fontSize: '11px', color: '#64748b', textAlign: 'center' }}>{el.label} (Select & upload image)</div>
        )}
        {el.type === 'field' && (
          <div style={{ fontSize: el.style?.fontSize || 12, color: el.style?.color || '#1e293b', textAlign: el.style?.textAlign || 'left' }}>
            {el.showLabel !== false && <strong>{el.label}: </strong>}
            <span>{String(resolveSampleValue(el, sampleData) || el.token)}</span>
          </div>
        )}
        {el.type === 'table' && (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
            <thead>
              <tr>
                {(el.columns || []).map((c) => (
                  <th key={c.fieldname} style={{ background: el.style?.headerBg || '#099268', color: '#fff', padding: '6px', textAlign: 'left' }}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {(el.columns || []).map((c) => (
                  <td key={c.fieldname} style={{ padding: '6px', borderBottom: '1px solid #e2e8f0' }}>
                    {sampleData?.[el.relationship]?.[0]?.[c.fieldname] ?? `{{ row.${c.fieldname} }}`}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        )}
      </div>
    );
  };

  return (
    <div className="clp-page" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)', fontFamily: 'Inter, sans-serif', background: 'var(--clp-bg)', color: 'var(--clp-text-primary)' }}>
      {/* Top Toolbar */}
      <div style={{ background: 'var(--clp-header-bg)', borderBottom: '1px solid var(--clp-border)', padding: '10px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button type="button" className="uiverse-back-btn" onClick={() => navigate('/print-format-list')} title="Go Back">
            <div className="green-box">←</div>
            <span className="btn-label">Go Back</span>
          </button>
          <input value={formatName} onChange={(e) => { setFormatName(e.target.value); setDirty(true); }} style={{ fontWeight: 700, fontSize: '15px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', borderRadius: '6px', padding: '5px 10px' }} />
          <span style={{ fontSize: '12px', padding: '3px 8px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.14)', color: '#10b981', fontWeight: 600 }}>{docType}</span>
          {dirty && <span style={{ fontSize: '11.5px', color: '#f59e0b', fontWeight: 600 }}>• Unsaved</span>}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button type="button" onClick={handleUndo} disabled={history.length === 0} title="Undo" style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer' }}><Undo2 size={15} /></button>
          <button type="button" onClick={handleRedo} disabled={redoStack.length === 0} title="Redo" style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer' }}><Redo2 size={15} /></button>
          <button
            type="button"
            onClick={() => {
              if (mode === 'visual') {
                if (!customHtml || !customHtml.trim()) {
                  const compiled = compileDesignToHtml(design);
                  setCustomHtml(compiled.custom_html);
                  setCustomCss(compiled.custom_css);
                }
                setMode('code');
              } else {
                setMode('visual');
              }
            }}
            style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}
          >
            {mode === 'visual' ? <><Code size={14} /> HTML</> : <><Layout size={14} /> Visual</>}
          </button>
          <button type="button" onClick={() => setPreviewOpen(true)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Eye size={14} /> Preview
          </button>
          <PermissionGuard doctype="PrintFormat" action="create">
            <button type="button" onClick={handleSaveAs} disabled={saving} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600 }}>Save As</button>
          </PermissionGuard>
          <PermissionGuard doctype="PrintFormat" action="write">
            <button type="button" onClick={handleSave} disabled={saving} style={{ padding: '7px 16px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', cursor: 'pointer', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Save size={14} /> {saving ? 'Saving...' : 'Save'}
            </button>
          </PermissionGuard>
        </div>
      </div>

      {error && <div style={{ background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', padding: '8px 18px', fontSize: '12.5px', borderBottom: '1px solid rgba(239, 68, 68, 0.35)' }}>{error}</div>}

      {mode === 'code' ? (
        <div style={{ padding: '16px 20px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--clp-card-bg)', border: '1px solid var(--clp-border)', borderRadius: '8px', padding: '8px 12px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--clp-text-secondary)' }}>
              HTML / Jinja2 Editor
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                ref={codeImageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                onChange={handleUploadCodeImage}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                onClick={() => codeImageInputRef.current?.click()}
                disabled={uploadingCodeImg}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', fontSize: '12px', fontWeight: 600, cursor: uploadingCodeImg ? 'not-allowed' : 'pointer' }}
              >
                <ImageIcon size={14} />
                {uploadingCodeImg ? 'Uploading...' : 'Upload Image'}
              </button>
            </div>
          </div>
          <textarea ref={codeEditorRef} rows={22} value={customHtml} onChange={(e) => { setCustomHtml(e.target.value); setDirty(true); }} style={{ width: '100%', fontFamily: 'monospace', fontSize: '13px', padding: '14px', borderRadius: '8px', border: '1px solid var(--clp-input-border)', background: '#1e293b', color: '#f8fafc', boxSizing: 'border-box' }} />
        </div>
      ) : (
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* LEFT PANEL: Element Library */}
          <aside style={{ width: '270px', background: 'var(--clp-card-bg)', borderRight: '1px solid var(--clp-border)', color: 'var(--clp-text-primary)', overflowY: 'auto', padding: '14px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--clp-text-secondary)', marginBottom: '8px' }}>Content & Media</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px' }}>
              {[...CONTENT_ELEMENTS, ...MEDIA_ELEMENTS].map((el) => (
                <div
                  key={el.type}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ kind: 'element', element: el }))}
                  style={{ padding: '7px 8px', border: '1px solid var(--clp-border)', borderRadius: '6px', fontSize: '11.5px', fontWeight: 500, cursor: 'grab', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  {el.type === 'divider' ? <Minus size={12} /> : el.type === 'logo' || el.type === 'image' ? <ImageIcon size={12} /> : <Type size={12} />}
                  {el.label}
                </div>
              ))}
            </div>

            {fieldsData?.child_tables?.length > 0 && (
              <>
                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--clp-text-secondary)', marginBottom: '8px' }}>Tables</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
                  {fieldsData.child_tables.map((ct) => (
                    <div
                      key={ct.fieldname}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ kind: 'table', table: ct }))}
                      style={{ padding: '7px 10px', border: '1px solid rgba(16, 185, 129, 0.35)', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'grab', background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <TableIcon size={13} /> {ct.label}
                    </div>
                  ))}
                </div>
              </>
            )}

            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--clp-text-secondary)', marginBottom: '6px' }}>Document Fields</div>
            <div style={{ position: 'relative', marginBottom: '8px' }}>
              <Search size={13} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--clp-text-muted)' }} />
              <input placeholder="Filter fields..." value={fieldSearch} onChange={(e) => setFieldSearch(e.target.value)} style={{ width: '100%', padding: '6px 8px 6px 26px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {allFields.map((f) => (
                <div
                  key={f.fieldname}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ kind: 'field', field: f }))}
                  style={{ padding: '6px 8px', border: '1px solid var(--clp-border)', borderRadius: '6px', fontSize: '11.5px', cursor: 'grab', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <span>{f.label}</span>
                  <span style={{ fontSize: '10px', color: 'var(--clp-text-muted)' }}>{f.category}</span>
                </div>
              ))}
            </div>
          </aside>

          {/* CENTER PANEL: Page Canvas */}
          <main style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--clp-bg)' }} onClick={() => setSelectedLoc(null)}>
            <div style={{ width: `${pageW * scalePx}px`, minHeight: `${Math.round(pageH * scalePx)}px`, height: 'auto', flexShrink: 0, display: 'flex', flexDirection: 'column', background: '#ffffff', color: '#0f172a', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', borderRadius: '4px', border: design.styles.pageBorder ? `${design.styles.pageBorderWidth || 1}px solid ${design.styles.pageBorderColor || '#ffffff'}` : 'none', padding: `${design.page.margins.top * 2}px ${design.page.margins.right * 2}px ${design.page.margins.bottom * 2}px ${design.page.margins.left * 2}px`, boxSizing: 'border-box', fontFamily: design.styles.fontFamily }}>
              {/* Selected Letter Head Header Preview */}
              {(() => {
                const activeLh = letterHeads.find((lh) => String(lh.id) === String(letterHeadId));
                if (!activeLh) return null;
                return (
                  <div style={{ border: '1px solid #bfdbfe', background: '#eff6ff', borderRadius: '6px', padding: '10px 12px', marginBottom: '12px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: '#2563eb', marginBottom: '6px' }}>LETTER HEAD: {activeLh.letter_head_name}</div>
                    {activeLh.header_type === 'image' && activeLh.header_image ? (
                      <div style={{ textAlign: activeLh.image_alignment || 'left' }}>
                        <img src={activeLh.header_image} alt="Letter Head" style={{ maxWidth: '100%', height: activeLh.image_height ? `${activeLh.image_height}px` : 'auto', width: activeLh.image_width ? `${activeLh.image_width}px` : 'auto', objectFit: 'contain' }} />
                      </div>
                    ) : (
                      <div dangerouslySetInnerHTML={{ __html: activeLh.header_html || '' }} />
                    )}
                  </div>
                );
              })()}

              {customHtml && customHtml.trim() !== (compileDesignToHtml(design).custom_html || '').trim() ? (
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '6px', padding: '8px 12px', marginBottom: '12px', fontSize: '12px', color: '#1e40af' }}>
                    <span><strong>Custom HTML Active</strong> — Previewing your HTML code.</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm('Discard custom HTML and switch back to Drag & Drop Visual Builder?')) {
                          setCustomHtml('');
                          setDirty(true);
                        }
                      }}
                      style={{ border: '1px solid #93c5fd', background: '#fff', color: '#2563eb', borderRadius: '5px', padding: '3px 8px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Use Visual Builder
                    </button>
                  </div>
                  {customCss && <style>{customCss}</style>}
                  <div dangerouslySetInnerHTML={{ __html: renderPreviewWithSampleData(customHtml, sampleData) }} />
                </div>
              ) : (
              <>
              {/* Header Zone */}
              <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDropIntoZone(e, 'header')} style={{ border: '1px dashed #cbd5e1', borderRadius: '6px', padding: '8px', marginBottom: '14px', minHeight: '42px', resize: 'both', overflow: 'auto', maxWidth: '100%', flexShrink: 0 }}>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '4px' }}>HEADER</div>
                {design.header.elements.map((el) => renderElementPreview(el, 'header', null, null))}
              </div>

              {/* Body Sections */}
              {design.body.sections.map((sec, sIdx) => (
                <div key={sec.id} style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '10px', marginBottom: '12px', resize: 'both', overflow: 'auto', maxWidth: '100%', flexShrink: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '4px' }}>
                    <input value={sec.title} onClick={(e) => e.stopPropagation()} onChange={(e) => commitDesign((p) => { const c = JSON.parse(JSON.stringify(p)); c.body.sections[sIdx].title = e.target.value; return c; })} style={{ border: 'none', background: 'transparent', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: design.styles.accentColor, outline: 'none' }} />
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveSection(sIdx, -1); }} style={{ border: 'none', background: 'none', color: '#475569', cursor: 'pointer' }}><ChevronUp size={13} /></button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveSection(sIdx, 1); }} style={{ border: 'none', background: 'none', color: '#475569', cursor: 'pointer' }}><ChevronDown size={13} /></button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); deleteSection(sIdx); }} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={13} /></button>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${sec.columns}, 1fr)`, gap: '10px' }}>
                    {sec.columnElements.map((colEls, cIdx) => (
                      <div key={cIdx} onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDropIntoZone(e, 'body', sIdx, cIdx)} style={{ minHeight: '52px', border: '1px dashed #e2e8f0', borderRadius: '4px', padding: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {colEls.length === 0 ? (
                          <div style={{ fontSize: '11px', color: '#cbd5e1', textAlign: 'center', padding: '10px 0' }}>Drop fields here</div>
                        ) : (
                          <>
                            {colEls.map((el) => renderElementPreview(el, 'body', sIdx, cIdx))}
                            <div style={{ fontSize: '10px', color: '#cbd5e1', textAlign: 'center', padding: '4px 0', borderTop: '1px dashed #f1f5f9', marginTop: '2px' }}>+ Drop another field</div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Add Section Bar */}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', margin: '12px 0', flexShrink: 0 }}>
                {[1, 2, 3, 4].map((cols) => (
                  <button key={cols} type="button" onClick={(e) => { e.stopPropagation(); addSection(cols); }} style={{ padding: '5px 10px', borderRadius: '6px', border: '1px dashed #94a3b8', background: '#f8fafc', color: '#334155', fontSize: '11.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Plus size={12} /> {cols}-Col Section
                  </button>
                ))}
              </div>

              {/* Footer Zone */}
              <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDropIntoZone(e, 'footer')} style={{ border: '1px dashed #cbd5e1', borderRadius: '6px', padding: '8px', marginTop: '14px', minHeight: '42px', resize: 'both', overflow: 'auto', maxWidth: '100%', flexShrink: 0 }}>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '4px' }}>FOOTER</div>
                {design.footer.elements.map((el) => renderElementPreview(el, 'footer', null, null))}
              </div>
              {showPageNumber && (
                <div style={{ textAlign: 'right', fontSize: '10px', color: '#64748b', marginTop: '10px' }}>Page 1 of 1</div>
              )}
              </>
              )}
            </div>
          </main>

          {/* RIGHT PANEL: Properties Editor */}
          <aside style={{ width: '280px', background: 'var(--clp-card-bg)', borderLeft: '1px solid var(--clp-border)', color: 'var(--clp-text-primary)', overflowY: 'auto', padding: '14px' }}>
            {selectedEl ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--clp-text-primary)' }}>{selectedEl.type} Properties</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button type="button" onClick={duplicateSelectedElement} title="Duplicate" style={{ border: '1px solid var(--clp-input-border)', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', borderRadius: '4px', padding: '4px', cursor: 'pointer' }}><Copy size={13} /></button>
                    <button type="button" onClick={deleteSelectedElement} title="Delete" style={{ border: '1px solid rgba(239, 68, 68, 0.35)', background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', borderRadius: '4px', padding: '4px', cursor: 'pointer' }}><Trash2 size={13} /></button>
                  </div>
                </div>

                {selectedEl.type === 'field' && (
                  <>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Label</label>
                    <input value={selectedEl.label || ''} onChange={(e) => updateSelectedElement({ label: e.target.value })} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px', marginBottom: '10px', boxSizing: 'border-box' }} />
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', marginBottom: '8px', color: 'var(--clp-text-primary)' }}>
                      <input type="checkbox" checked={selectedEl.showLabel !== false} onChange={(e) => updateSelectedElement({ showLabel: e.target.checked })} /> Show Label
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', marginBottom: '12px', color: 'var(--clp-text-primary)' }}>
                      <input type="checkbox" checked={Boolean(selectedEl.hideIfEmpty)} onChange={(e) => updateSelectedElement({ hideIfEmpty: e.target.checked })} /> Hide when empty
                    </label>
                  </>
                )}

                {(selectedEl.type === 'heading' || selectedEl.type === 'text' || selectedEl.type === 'paragraph') && (
                  <>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Content</label>
                    <textarea rows={3} value={selectedEl.content || ''} onChange={(e) => updateSelectedElement({ content: e.target.value })} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px', marginBottom: '10px', boxSizing: 'border-box' }} />
                  </>
                )}

                {(selectedEl.type === 'logo' || selectedEl.type === 'image' || selectedEl.type === 'signature') && (
                  <>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Upload Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        const validationError = validateImageUpload(file);
                        if (validationError) {
                          setError(validationError);
                          alert(validationError);
                          return;
                        }
                        try {
                          const uploaded = await uploadPrintMedia(id, file);
                          const base = API_BASE_URL.replace(/\/api$/, '');
                          updateSelectedElement({ src: `${base}${uploaded.file_path}` });
                        } catch (err) {
                          const msg = err.message || 'Image upload failed';
                          setError(msg);
                          alert(msg);
                        }
                      }}
                      style={{ fontSize: '11.5px', marginBottom: '10px', color: 'var(--clp-text-primary)' }}
                    />
                  </>
                )}

                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Font Size (px)</label>
                <input type="number" min={8} max={48} value={selectedEl.style?.fontSize || 12} onChange={(e) => updateSelectedElement((el) => ({ ...el, style: { ...el.style, fontSize: Number(e.target.value) } }))} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px', marginBottom: '10px', boxSizing: 'border-box' }} />

                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Text Color</label>
                <input type="color" value={selectedEl.style?.color || '#1e293b'} onChange={(e) => updateSelectedElement((el) => ({ ...el, style: { ...el.style, color: e.target.value } }))} style={{ width: '100%', height: '32px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', marginBottom: '10px' }} />

                {selectedEl.type === 'table' && (
                  <>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Table Header Color</label>
                    <input type="color" value={selectedEl.style?.headerBg || design.styles.accentColor || '#099268'} onChange={(e) => updateSelectedElement((el) => ({ ...el, style: { ...el.style, headerBg: e.target.value } }))} style={{ width: '100%', height: '32px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', marginBottom: '10px' }} />
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Table Width (%)</label>
                    <input type="number" min={20} max={100} value={selectedEl.style?.tableWidth || 100} onChange={(e) => updateSelectedElement((el) => ({ ...el, style: { ...el.style, tableWidth: Number(e.target.value) } }))} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px', marginBottom: '10px', boxSizing: 'border-box' }} />
                  </>
                )}

                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Alignment</label>
                <select value={selectedEl.style?.textAlign || 'left'} onChange={(e) => updateSelectedElement((el) => ({ ...el, style: { ...el.style, textAlign: e.target.value } }))} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px' }}>
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--clp-text-primary)', marginBottom: '12px' }}>Page Settings</div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Page Size</label>
                <select value={design.page.size} onChange={(e) => commitDesign((p) => ({ ...p, page: { ...p.page, size: e.target.value } }))} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px', marginBottom: '10px' }}>
                  {Object.keys(PAGE_DIMENSIONS_MM).map((sz) => <option key={sz} value={sz}>{sz}</option>)}
                </select>

                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Orientation</label>
                <select value={design.page.orientation} onChange={(e) => commitDesign((p) => ({ ...p, page: { ...p.page, orientation: e.target.value } }))} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px', marginBottom: '10px' }}>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>

                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Accent Color</label>
                <input type="color" value={design.styles.accentColor || '#099268'} onChange={(e) => commitDesign((p) => ({ ...p, styles: { ...p.styles, accentColor: e.target.value } }))} style={{ width: '100%', height: '32px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', marginBottom: '12px' }} />

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', marginBottom: '8px', color: 'var(--clp-text-primary)' }}>
                  <input type="checkbox" checked={isDefault} onChange={(e) => { setIsDefault(e.target.checked); setDirty(true); }} /> Set as Default Format
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', marginBottom: '8px', color: 'var(--clp-text-primary)' }}>
                  <input type="checkbox" checked={isEnabled} onChange={(e) => { setIsEnabled(e.target.checked); setDirty(true); }} /> Enabled
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', marginBottom: '12px', color: 'var(--clp-text-primary)' }}>
                  <input type="checkbox" checked={showPageNumber} onChange={(e) => { setShowPageNumber(e.target.checked); setDirty(true); }} /> Show Page Number
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', marginBottom: '8px', color: 'var(--clp-text-primary)' }}>
                  <input type="checkbox" checked={Boolean(design.styles.pageBorder)} onChange={(e) => commitDesign((p) => ({ ...p, styles: { ...p.styles, pageBorder: e.target.checked } }))} /> Show Page Outline Border
                </label>
                {design.styles.pageBorder && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: '3px', color: 'var(--clp-text-secondary)' }}>Border (px)</label>
                      <input type="number" min={1} max={10} placeholder="1" value={design.styles.pageBorderWidth ?? ''} onChange={(e) => commitDesign((p) => ({ ...p, styles: { ...p.styles, pageBorderWidth: e.target.value === '' ? '' : Number(e.target.value) } }))} style={{ width: '100%', padding: '5px 7px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12px', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: '3px', color: 'var(--clp-text-secondary)' }}>Border Color</label>
                      <input type="color" value={design.styles.pageBorderColor || '#ffffff'} onChange={(e) => commitDesign((p) => ({ ...p, styles: { ...p.styles, pageBorderColor: e.target.value } }))} style={{ width: '100%', height: '28px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)' }} />
                    </div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: '3px', color: 'var(--clp-text-secondary)' }}>Width (mm)</label>
                    <input type="number" min={50} max={500} placeholder="210" value={design.page.customWidth || ''} onChange={(e) => commitDesign((p) => ({ ...p, page: { ...p.page, customWidth: e.target.value ? Number(e.target.value) : undefined } }))} style={{ width: '100%', padding: '5px 7px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: '3px', color: 'var(--clp-text-secondary)' }}>Height (mm)</label>
                    <input type="number" min={50} max={800} placeholder="297" value={design.page.customHeight || ''} onChange={(e) => commitDesign((p) => ({ ...p, page: { ...p.page, customHeight: e.target.value ? Number(e.target.value) : undefined } }))} style={{ width: '100%', padding: '5px 7px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12px', boxSizing: 'border-box' }} />
                  </div>
                </div>

                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, marginBottom: '4px', color: 'var(--clp-text-secondary)' }}>Letter Head</label>
                <select
                  value={letterHeadId}
                  onChange={(e) => { setLetterHeadId(e.target.value); setDirty(true); }}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12.5px', marginBottom: '8px' }}
                >
                  <option value="">No Letter Head</option>
                  {letterHeads.map((lh) => (
                    <option key={lh.id} value={String(lh.id)}>
                      {lh.letter_head_name}{lh.is_default ? ' (Default)' : ''}
                    </option>
                  ))}
                </select>
                {(() => {
                  const selLh = letterHeads.find((lh) => String(lh.id) === String(letterHeadId));
                  if (!selLh) return null;
                  return (
                    <div style={{ fontSize: '11px', color: 'var(--clp-text-secondary)', background: 'var(--clp-card-subtle)', border: '1px solid var(--clp-border)', borderRadius: '6px', padding: '8px' }}>
                      <div><strong>Header:</strong> {selLh.header_type} | <strong>Footer:</strong> {selLh.footer_type}</div>
                    </div>
                  );
                })()}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setPreviewOpen(false); }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.65)', zIndex: 100050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', boxSizing: 'border-box' }}
        >
          <div style={{ background: 'var(--clp-card-bg)', border: '1px solid var(--clp-border)', color: 'var(--clp-text-primary)', borderRadius: '12px', width: '100%', maxWidth: '920px', maxHeight: 'calc(100vh - 48px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 50px rgba(15,23,42,0.28)' }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--clp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--clp-text-primary)' }}>{formatName} — Live Preview</h3>
                <select
                  value={previewMode}
                  onChange={async (e) => {
                    const m = e.target.value;
                    setPreviewMode(m);
                    if (m === 'sample') {
                      setSampleData(await fetchPrintSampleData(docType).catch(() => null));
                    } else if (recordsList.length > 0) {
                      const rid = selectedRecordId || recordsList[0].id;
                      setSelectedRecordId(rid);
                      setSampleData(await fetchPrintSampleData(docType, rid).catch(() => null));
                    }
                  }}
                  style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12px' }}
                >
                  <option value="sample">Sample Data</option>
                  {recordsList.length > 0 && <option value="record">Actual CRM Record</option>}
                </select>
                {previewMode === 'record' && recordsList.length > 0 && (
                  <select
                    value={selectedRecordId}
                    onChange={async (e) => {
                      const rid = e.target.value;
                      setSelectedRecordId(rid);
                      setSampleData(await fetchPrintSampleData(docType, rid).catch(() => null));
                    }}
                    style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid var(--clp-input-border)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '12px', maxWidth: '200px' }}
                  >
                    {recordsList.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                  </select>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button type="button" onClick={() => setPreviewZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(1)))} style={{ padding: '4px 8px', border: '1px solid var(--clp-input-border)', borderRadius: '4px', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer', fontSize: '12px' }}>-</button>
                <span style={{ fontSize: '12px', minWidth: '42px', textAlign: 'center', color: 'var(--clp-text-primary)' }}>{Math.round(previewZoom * 100)}%</span>
                <button type="button" onClick={() => setPreviewZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(1)))} style={{ padding: '4px 8px', border: '1px solid var(--clp-input-border)', borderRadius: '4px', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer', fontSize: '12px' }}>+</button>
                <button type="button" onClick={() => setPreviewZoom(1)} style={{ padding: '4px 8px', border: '1px solid var(--clp-input-border)', borderRadius: '4px', background: 'var(--clp-card-subtle)', color: 'var(--clp-text-primary)', cursor: 'pointer', fontSize: '11.5px' }}>100%</button>
                <button
                  type="button"
                  onClick={() => {
                    const rid = selectedRecordId || recordsList[0]?.id;
                    if (rid) {
                      window.open(`/print/${encodeURIComponent(docType)}/${rid}?format=${encodeURIComponent(formatName)}`, '_blank');
                    } else {
                      window.print();
                    }
                  }}
                  style={{ padding: '5px 12px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', cursor: 'pointer', fontSize: '12px', fontWeight: 600, marginLeft: '6px' }}
                >
                  Download PDF
                </button>
                <button type="button" onClick={() => setPreviewOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: '6px', color: 'var(--clp-text-secondary)' }}><X size={20} /></button>
              </div>
            </div>
            <style>{`
              @media print {
                body * { visibility: hidden !important; }
                .pf-preview-sheet, .pf-preview-sheet * { visibility: visible !important; }
                .pf-preview-sheet {
                  position: fixed !important;
                  inset: 0 !important;
                  width: 100% !important;
                  max-width: 100% !important;
                  margin: 0 !important;
                  padding: 12mm !important;
                  box-shadow: none !important;
                  border: none !important;
                  border-radius: 0 !important;
                  transform: none !important;
                  background: #ffffff !important;
                }
              }
            `}</style>
            <div style={{ padding: '24px', overflow: 'auto', background: 'var(--clp-bg)', flex: 1 }}>
              <div className="pf-preview-sheet" style={{ transform: `scale(${previewZoom})`, transformOrigin: 'top center', background: '#fff', color: '#0f172a', padding: `${design.page.margins.top * 2}px ${design.page.margins.right * 2}px`, borderRadius: '8px', border: design.styles.pageBorder ? `${design.styles.pageBorderWidth || 1}px solid ${design.styles.pageBorderColor || '#ffffff'}` : 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', maxWidth: `${pageW * scalePx}px`, margin: '0 auto' }}>
                {(() => {
                  const activeLh = letterHeads.find((lh) => String(lh.id) === String(letterHeadId));
                  if (!activeLh) return null;
                  return (
                    <div style={{ marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>
                      {activeLh.header_type === 'image' && activeLh.header_image ? (
                        <div style={{ textAlign: activeLh.image_alignment || 'left' }}>
                          <img src={activeLh.header_image} alt="Letter Head" style={{ maxWidth: '100%', height: activeLh.image_height ? `${activeLh.image_height}px` : 'auto', width: activeLh.image_width ? `${activeLh.image_width}px` : 'auto', objectFit: 'contain' }} />
                        </div>
                      ) : (
                        <div dangerouslySetInnerHTML={{ __html: activeLh.header_html || '' }} />
                      )}
                    </div>
                  );
                })()}
                {customCss && <style>{customCss}</style>}
                <div dangerouslySetInnerHTML={{ __html: renderPreviewWithSampleData((mode === 'code' || (customHtml && customHtml.trim() !== (compileDesignToHtml(design).custom_html || '').trim())) ? customHtml : compileDesignToHtml(design).custom_html, sampleData) }} />
                {(() => {
                  const activeLh = letterHeads.find((lh) => String(lh.id) === String(letterHeadId));
                  if (!activeLh || activeLh.footer_type === 'none') return null;
                  return (
                    <div style={{ marginTop: '14px', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
                      {activeLh.footer_type === 'image' && activeLh.footer_image ? (
                        <div style={{ textAlign: activeLh.footer_alignment || 'left' }}>
                          <img src={activeLh.footer_image} alt="Letter Head Footer" style={{ maxWidth: '100%', height: activeLh.footer_height ? `${activeLh.footer_height}px` : 'auto', width: activeLh.footer_width ? `${activeLh.footer_width}px` : 'auto', objectFit: 'contain' }} />
                        </div>
                      ) : (
                        <div dangerouslySetInnerHTML={{ __html: activeLh.footer_html || '' }} />
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}