import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, Loader2, Download } from 'lucide-react';

import { API_BASE_URL } from '../../config';
import { fetchLetterHeads } from '../../services/letterHeadService';

export default function UniversalPrintView() {
  const { doctype, id } = useParams();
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
        const def = list.find((f) => f.is_default) || list[0];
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
        setCompiledHtml(`<div style="color:red; text-align:center;">Failed to render: ${res.statusText}</div>`);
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
    <div style={{ display: 'flex', backgroundColor: '#f1f5f9', minHeight: 'calc(100vh - 70px)' }}>

      {/* Sidebar Controls - hidden during print */}
      <div className="no-print" style={{
        width: '300px',
        backgroundColor: '#fff',
        borderRight: '1px solid #e2e8f0',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        height: 'calc(100vh - 70px)',
        position: 'sticky',
        top: 0,
        boxShadow: '1px 0 10px rgba(0,0,0,0.03)'
      }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={() => { if (window.history.length > 1) { navigate(-1); } else { window.close(); navigate('/print-format-list'); } }} style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 500, color: '#475569', transition: 'all 0.2s' }}>
            <ArrowLeft size={16} /> Back
          </button>
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '24px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Select Layout</label>
          <select value={selectedFormat} onChange={(e) => setSelectedFormat(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', color: '#1e293b', outline: 'none', backgroundColor: '#f8fafc', cursor: 'pointer', marginBottom: '16px' }}>
            {formats.map(fmt => (
              <option key={fmt.id} value={fmt.id}>{fmt.format_name}</option>
            ))}
          </select>

          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Letter Head</label>
          <select value={selectedLetterHead} onChange={(e) => setSelectedLetterHead(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', color: '#1e293b', outline: 'none', backgroundColor: '#f8fafc', cursor: 'pointer' }}>
            <option value="">Default / Format Letter Head</option>
            <option value="none">No Letter Head</option>
            {letterHeads.map(lh => (
              <option key={lh.id} value={String(lh.id)}>{lh.letter_head_name}{lh.is_default ? ' (Default)' : ''}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: 'auto' }}>
          <button onClick={handleDownloadPDF} style={{ width: '100%', padding: '12px', background: '#e2e8f0', color: '#1e293b', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', transition: 'background 0.2s' }}>
            <Download size={16} /> Download PDF
          </button>

          <button onClick={() => window.print()} style={{ width: '100%', padding: '14px', background: '#00897b', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', boxShadow: '0 4px 6px -1px rgba(0,137,123,0.2)' }}>
            <Printer size={18} /> Print Document
          </button>
        </div>
      </div>

      {/* Main Printable Document area */}
      <div style={{ flex: 1, padding: '40px', display: 'flex', justifyContent: 'center', overflowY: 'auto' }}>
        <div id="printable-document" className="print-canvas-wrapper" style={{ backgroundColor: '#fff', width: '100%', maxWidth: '800px', minHeight: '297mm', padding: '40px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b', gap: '10px', fontSize: '16px', fontWeight: 500 }}>
              <Loader2 size={24} /> Compiling Document...
            </div>
          ) : (
            <div dangerouslySetInnerHTML={{ __html: compiledHtml }} />
          )}
        </div>
      </div>

      {/* PDF Preview Modal */}
      {pdfPreviewUrl && (
        <div className="no-print" style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.65)', zIndex: 100050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', boxSizing: 'border-box' }}>
          <div style={{ background: '#fff', borderRadius: '12px', width: '100%', maxWidth: '960px', height: '90vh', maxHeight: 'calc(100vh - 48px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 50px rgba(15,23,42,0.28)' }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>PDF Preview — {doctype} #{id}</h3>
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
                  style={{ padding: '7px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600 }}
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

