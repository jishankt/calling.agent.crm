import React, { useState, useEffect } from 'react';
import { Save, RefreshCw, AlertCircle, ChevronDown } from 'lucide-react';
import "./NamingSeries.css"

import { API_BASE_URL, MEDIA_URL } from '../../config';

function NamingSeries() {
  const [selectedDocType, setSelectedDocType] = useState('');
  const [seriesRawText, setSeriesRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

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

  // Side-effect hook to pull data from backend whenever the selected DocType changes
  useEffect(() => {
    if (selectedDocType) {
      fetchExistingSeries();
    } else {
      setSeriesRawText('');
    }
  }, [selectedDocType]);

  // Fetch current active series list configuration from database
  const fetchExistingSeries = async () => {
    setLoading(true);
    try {
      // Integrated the Dynamic API_BASE_URL cleanly here
      const response = await fetch(`${API_BASE_URL}/naming-series-setup/${selectedDocType}?t=${new Date().getTime()}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('access_token')}` }
      });
      const data = await response.json();
      setSeriesRawText(data.series_list || '');
    } catch (err) {
      showNotice('error', 'Failed to retrieve configuration parameters.');
    } finally {
      setLoading(false);
    }
  };

  // Submit and save updated configurations to backend registry repository
  const handleSave = async () => {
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
        showNotice('success', `Naming series updated for ${selectedDocType} successfully!`);
      } else {
        throw new Error();
      }
    } catch (err) {
      showNotice('error', 'Failed to update system registry configuration records.');
    } finally {
      setLoading(false);
    }
  };

  // Display status notifications with automatic multi-second clear timers
  const showNotice = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  return (
    <div style={{ padding: '40px 24px', backgroundColor: '#f4f6f8', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      {/* Top Page Title Toolbar Header Bar */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937', margin: 0 }}>Document Naming Settings</h1>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '12px' }}>
          <button
            onClick={handleSave}
            style={{ padding: '8px 24px', borderRadius: '6px', border: 'none', backgroundColor: '#00897b', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '14px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
            disabled={loading}
          >
            Save
          </button>
        </div>
      </div>

      {/* Main Structural Card Component Box */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>

        {/* Accordion Layout Header Section */}
        <div style={{ padding: '18px 24px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
          <span style={{ fontSize: '15px', fontWeight: '600', color: '#374151' }}>Setup Series for transactions</span>
          <ChevronDown size={18} color="#6b7280" />
        </div>

        {/* Inner Card Container Body Content */}
        <div style={{ padding: '24px' }}>
          <p style={{ color: '#6b7280', fontSize: '14px', marginTop: 0, marginBottom: '24px' }}>Set Naming Series options on your transactions.</p>

          {/* Dynamic Alert Status banner notification overlay */}
          {message.text && (
            <div style={{
              padding: '12px 16px', borderRadius: '6px', marginBottom: '20px', fontSize: '14px',
              backgroundColor: message.type === 'success' ? '#e6f4ea' : '#fce8e6',
              color: message.type === 'success' ? '#137333' : '#c5221f',
              display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <AlertCircle size={16} /> {message.text}
            </div>
          )}

          {/* Block 1: Target Module Transaction/DocType Select Field Menu */}
          <div style={{ marginBottom: '24px', maxWidth: '500px' }}>
            <label style={{ fontSize: '13px', color: '#4b5563', display: 'block', marginBottom: '8px' }}>Select Transaction</label>
            <select
              value={selectedDocType}
              onChange={(e) => setSelectedDocType(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', outline: 'none', backgroundColor: '#fff', fontSize: '14px', color: '#111827', cursor: 'pointer' }}
            >
              <option value="">-- Choose Transaction / DocType --</option>
              {docTypesList.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Block 2: Editable Configuration Form area (Only renders when an explicit DocType is active) */}
          {selectedDocType && (
            <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '24px', animation: 'fadeIn 0.2s ease-in' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '8px' }}>
                Configure Naming Series for "{selectedDocType}" (One prefix per line)
              </label>
              <textarea
                rows={6}
                value={seriesRawText}
                onChange={(e) => setSeriesRawText(e.target.value)}
                placeholder={"SUP-.YYYY.-.#####\nGLOBAL-SUP-.#####"}
                style={{
                  width: '100%', maxWidth: '600px', padding: '12px', borderRadius: '6px', border: '1px solid #d1d5db', outline: 'none',
                  fontFamily: 'monospace', fontSize: '14px', boxSizing: 'border-box', lineHeight: '1.6', color: '#111827', backgroundColor: '#fafafa'
                }}
                disabled={loading}
              />
              <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '8px', lineHeight: '1.4' }}>
                * The first series in the list will be the <b>default</b> format for this transaction.<br />
                * Use <b>.YYYY.</b> for year, <b>.MM.</b> for month, and consecutive hashes like <b>#####</b> for auto-number padding.
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default NamingSeries;


