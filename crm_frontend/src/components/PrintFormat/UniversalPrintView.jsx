import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, Loader2, Download } from 'lucide-react';

const API_BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" ? "http://localhost:8000/api" : "/api";

export default function UniversalPrintView() {
  const { doctype, id } = useParams();
  const navigate = useNavigate();
  const [formats, setFormats] = useState([]);
  const [selectedFormat, setSelectedFormat] = useState('');
  const [compiledHtml, setCompiledHtml] = useState('');
  const [loading, setLoading] = useState(false);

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
      setFormats(data);
      if (data.length > 0) setSelectedFormat(data[0].id); // Default to the first layout variant row
    };
    loadFormatsList();
  }, [doctype]);

  // Fetch the custom HTML render whenever the format selection changes
  useEffect(() => {
    if (selectedFormat) fetchRenderedCanvas();
  }, [selectedFormat, id]);

  const fetchRenderedCanvas = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/print-format/render/${selectedFormat}/${id}`, {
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

  const generatePDF = () => {
    const element = document.getElementById('printable-document');
    const opt = {
      margin:       [10, 10, 10, 10], // top, left, bottom, right
      filename:     `${doctype}_${id}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    window.html2pdf().set(opt).from(element).save();
  };

  const handleDownloadPDF = () => {
    if (window.html2pdf) {
      generatePDF();
      return;
    }
    // Load script via CDN if not present
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    script.onload = () => {
      generatePDF();
    };
    document.body.appendChild(script);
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
          <button onClick={() => navigate(-1)} style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 500, color: '#475569', transition: 'all 0.2s' }}>
            <ArrowLeft size={16} /> Back
          </button>
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '24px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Select Layout</label>
          <select value={selectedFormat} onChange={(e) => setSelectedFormat(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', color: '#1e293b', outline: 'none', backgroundColor: '#f8fafc', cursor: 'pointer' }}>
            {formats.map(fmt => (
              <option key={fmt.id} value={fmt.id}>{fmt.format_name}</option>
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

      {/* Main Printable Document Area */}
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
    </div>
  );
}