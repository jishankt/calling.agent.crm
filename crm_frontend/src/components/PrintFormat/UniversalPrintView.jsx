import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Printer, Loader2, Download } from 'lucide-react';

import { API_BASE_URL } from '../../config';
import { fetchLetterHeads } from '../../services/letterHeadService';
import '../../styles/clp-theme.css';

export default function UniversalPrintView() {
  const { doctype, id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [formats, setFormats] = useState([]);
  const [selectedFormat, setSelectedFormat] = useState('');
  const [letterHeads, setLetterHeads] = useState([]);
  const [selectedLetterHead, setSelectedLetterHead] = useState('');
  const [compiledHtml, setCompiledHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState('');

  // Load all available format choices for this specific DocType
  useEffect(() => {
    const loadFormatsList = async () => {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/print-format/layouts/${doctype}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      setFormats(list);
      if (list.length > 0) {
        const formatParam = searchParams.get('format');
        const requested = formatParam
          ? list.find((f) => f.format_name === formatParam || String(f.id) === formatParam)
          : null;
        const def = requested || list.find((f) => f.is_default) || list[0];
        setSelectedFormat(def.id);
      } else {
        setCompiledHtml(
          `<div style="padding:40px;text-align:center;color:#475569;font-family:Inter,sans-serif;">
            <h3 style="margin:0 0 8px;color:#0f172a;">No Print Format Configured for ${doctype}</h3>
            <p style="margin:0 0 16px;font-size:13px;">Create a template in Print Format Gallery or use Browser Print.</p>
          </div>`
        );
      }
    };
    loadFormatsList();
    fetchLetterHeads({ enabledOnly: true }).then((lhs) => setLetterHeads(Array.isArray(lhs) ? lhs : [])).catch(() => { });
  }, [doctype]);

  // Fetch the custom HTML render whenever the format or letter head selection changes
  useEffect(() => {
    if (selectedFormat) fetchRenderedCanvas();
  }, [selectedFormat, selectedLetterHead, id]);

  const fetchRenderedCanvas = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const lhParam = selectedLetterHead ? `?letter_head_id=${encodeURIComponent(selectedLetterHead)}` : '';
      const res = await fetch(`${API_BASE_URL}/print-format/render/${selectedFormat}/${id}${lhParam}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCompiledHtml(data.html);
      } else {
        const errData = await res.json().catch(() => ({}));
        setCompiledHtml(`<div style="color:red; text-align:center;">Failed to render: ${errData.detail || res.statusText}</div>`);
      }
    } catch (err) {
      console.error(err);
      setCompiledHtml(`<div style="color:red; text-align:center;">Network error failed to load format.</div>`);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!selectedFormat) return;
    setLoading(true);
    try {
      const { generatePrintFormatPdfBlobUrl } = await import('../../services/printFormatService');
      const url = await generatePrintFormatPdfBlobUrl(selectedFormat, id, selectedLetterHead || null);
      setPdfPreviewUrl(url);
    } catch (err) {
      console.error('Server PDF failed:', err);
      alert(err.message || 'Failed to generate PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', backgroundColor: 'var(--clp-bg, #f4f5fa)', minHeight: 'calc(100vh - 70px)', fontFamily: "'Inter', sans-serif", color: 'var(--clp-text-primary, #0f172a)' }}>
      <style>{`
        .upv-sidebar {
          width: 300px;
          background: var(--clp-card-bg, #ffffff);
          border-right: 1px solid var(--clp-border, #e2e8f0);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          height: calc(100vh - 70px);
          position: sticky;
          top: 0;
          box-shadow: 1px 0 10px rgba(0, 0, 0, 0.03);
        }
        .upv-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: var(--clp-text-secondary, #64748b);
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .upv-select {
          width: 100%;
          height: 36px;
          padding: 0 12px;
          border-radius: 8px;
          border: 1px solid var(--clp-input-border, #cbd5e1);
          font-size: 13px;
          font-weight: 500;
          font-family: 'Inter', sans-serif;
          color: var(--clp-text-primary, #1e293b);
          background-color: var(--clp-input-bg, #f8fafc);
          outline: none;
          cursor: pointer;
        }
        .upv-select:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
        }
        .upv-btn-secondary {
          width: 100%;
          height: 36px;
          background: var(--clp-card-subtle, #f8fafc);
          color: var(--clp-text-primary, #1e293b);
          border: 1px solid var(--clp-border, #cbd5e1);
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 13px;
          font-family: 'Inter', sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .upv-btn-secondary:hover {
          border-color: #2563eb;
        }
      `}</style>

      {/* Sidebar Controls - hidden during print */}
      <div className="no-print upv-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={() => { if (window.history.length > 1) { navigate(-1); } else { window.close(); navigate('/print-format-list'); } }}
            title="Go Back"
          >
            <div className="green-box">←</div>
            <span className="btn-label">Go Back</span>
          </button>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--clp-text-secondary, #64748b)' }}>
            Print Preview
          </span>
        </div>

        <div style={{ borderTop: '1px solid var(--clp-border-subtle, #f1f5f9)', paddingTop: '18px' }}>
          <label className="upv-label">Select Layout</label>
          <select className="upv-select" value={selectedFormat} onChange={(e) => setSelectedFormat(e.target.value)} style={{ marginBottom: '16px' }}>
            {formats.map(fmt => (
              <option key={fmt.id} value={fmt.id}>{fmt.format_name}</option>
            ))}
          </select>

          <label className="upv-label">Letter Head</label>
          <select className="upv-select" value={selectedLetterHead} onChange={(e) => setSelectedLetterHead(e.target.value)}>
            <option value="">Default / Format Letter Head</option>
            <option value="none">No Letter Head</option>
            {letterHeads.map(lh => (
              <option key={lh.id} value={String(lh.id)}>{lh.letter_head_name}{lh.is_default ? ' (Default)' : ''}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
          <button type="button" className="upv-btn-secondary" onClick={handleDownloadPDF}>
            <Download size={15} /> Download PDF
          </button>

          <button
            type="button"
            className="primary-btn-3d"
            style={{ width: '100%' }}
            onClick={() => window.print()}
          >
            <span className="button-outer" style={{ width: '100%' }}>
              <span className="button-inner" style={{ width: '100%', justifyContent: 'center', height: '38px' }}>
                <span style={{ justifyContent: 'center', fontSize: '13px' }}>
                  <Printer size={15} /> Print Document
                </span>
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Main Printable Document area */}
      <div style={{ flex: 1, padding: '32px', display: 'flex', justifyContent: 'center', overflowY: 'auto' }}>
        <div id="printable-document" className="print-canvas-wrapper" style={{ backgroundColor: '#fff', color: '#0f172a', width: '100%', maxWidth: '800px', minHeight: '297mm', padding: '40px', boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)', borderRadius: '10px', border: '1px solid var(--clp-border, #e2e8f0)', fontFamily: "'Inter', sans-serif" }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b', gap: '10px', fontSize: '14px', fontWeight: 500 }}>
              <Loader2 size={20} /> Compiling Document...
            </div>
          ) : (
            <div dangerouslySetInnerHTML={{ __html: compiledHtml }} />
          )}
        </div>
      </div>

      {/* PDF Preview Modal */}
      {pdfPreviewUrl && (
        <div className="no-print" style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.65)', zIndex: 100050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', boxSizing: 'border-box' }}>
          <div style={{ background: 'var(--clp-card-bg, #fff)', border: '1px solid var(--clp-border, #e2e8f0)', borderRadius: '12px', width: '100%', maxWidth: '960px', height: '90vh', maxHeight: 'calc(100vh - 48px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 50px rgba(15,23,42,0.28)' }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--clp-border, #e2e8f0)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--clp-text-primary, #0f172a)' }}>PDF Preview — {doctype} #{id}</h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <a
                  href={pdfPreviewUrl}
                  download={`${doctype}_${id}.pdf`}
                  style={{ padding: '7px 14px', borderRadius: '8px', background: '#2563eb', color: '#fff', textDecoration: 'none', fontSize: '12.5px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Download size={14} /> Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => {
                    window.URL.revokeObjectURL(pdfPreviewUrl);
                    setPdfPreviewUrl('');
                  }}
                  style={{ padding: '7px 12px', borderRadius: '8px', border: '1px solid var(--clp-border, #cbd5e1)', background: 'var(--clp-card-bg, #fff)', color: 'var(--clp-text-primary, #0f172a)', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600 }}
                >
                  Close
                </button>
              </div>
            </div>
            <iframe src={pdfPreviewUrl} title="PDF Preview" style={{ flex: 1, width: '100%', border: 'none' }} />
          </div>
        </div>
      )}
    </div>
  );
}
