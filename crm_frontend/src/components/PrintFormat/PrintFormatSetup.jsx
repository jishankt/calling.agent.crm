// src/pages/PrintFormatSetup.jsx
import React, { useState } from 'react';
import { Save, Code, CheckCircle, ToggleLeft, ToggleRight } from 'lucide-react';

const API_BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" ? "http://localhost:8000/api" : "/api";

export default function PrintFormatSetup() {
  const [formatName, setFormatName] = useState('');
  const [targetDocType, setTargetDocType] = useState('Supplier');
  const [isEnabled, setIsEnabled] = useState(true);
  const [customHtml, setCustomHtml] = useState(`<div style="padding: 20px; border: 2px solid #000;">
  <h1 style="color: #00897b;">CUSTOM PRINT: {supplier_name}</h1>
  <p><b>Registration Registry No:</b> {company_reg_no}</p>
  <p><b>Tax Ledger Reference TRN:</b> {trn_vat_number}</p>
</div>`);

  const handleSaveConfig = async () => {
    if (!formatName.trim()) return alert("Format Name is required.");
    
    try {
      const response = await fetch(`${API_BASE_URL}/print-format/setup-create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          format_name: formatName,
          doc_type: targetDocType,
          is_enabled: isEnabled,
          custom_html: customHtml
        })
      });
      if (response.ok) alert("Custom HTML Template saved successfully!");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ padding: '40px 24px', backgroundColor: '#f4f6f8', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '32px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#1f2937', margin: '0 0 4px 0' }}>Custom Print Format Setup</h2>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 32px 0' }}>Write raw HTML layouts and inject field tokens using brackets (e.g. <code>{"{supplier_name}"}</code>).</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ fontSize: '13px', display: 'block', marginBottom: '6px', fontWeight: '600' }}>Template Variant Name *</label>
            <input type="text" value={formatName} onChange={(e) => setFormatName(e.target.value)} placeholder="e.g., Tax Invoice Format" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ fontSize: '13px', display: 'block', marginBottom: '6px', fontWeight: '600' }}>Bind to DocType Module *</label>
            <select value={targetDocType} onChange={(e) => setTargetDocType(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#fff' }}>
              <option value="Supplier">Supplier</option>
              <option value="Lead">Lead</option>
              <option value="Opportunity">Opportunity</option>
              <option value="Quotation">Quotation</option>
              <option value="SalesOrder">Sales Order</option>
              <option value="Customer">Customer</option>
              <option value="Project">Project</option>
              <option value="Company">Company</option>
              <option value="Item">Item</option>
            </select>
          </div>
        </div>

        {/* Toggle Execution Handle Switcher */}
        <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => setIsEnabled(!isEnabled)}>
          {isEnabled ? <ToggleRight color="#00897b" size={32} /> : <ToggleLeft color="#94a3b8" size={32} />}
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>Enable this print format layout for active workspace routing</span>
        </div>

        {/* Live Code Area View Editor */}
        <div style={{ marginBottom: '32px' }}>
          <label style={{ fontSize: '13px', display: 'block', marginBottom: '6px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}><Code size={16} /> Custom HTML Code Interface Layout</label>
          <textarea rows={12} value={customHtml} onChange={(e) => setCustomHtml(e.target.value)} style={{ width: '100%', fontFamily: 'monospace', fontSize: '14px', padding: '16px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#1e293b', color: '#f8fafc', lineHeight: '1.5', boxSizing: 'border-box' }} />
        </div>

        <button onClick={handleSaveConfig} style={{ padding: '12px 28px', backgroundColor: '#00897b', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
          <Save size={16} /> Save Format Configuration
        </button>
      </div>
    </div>
  );
}