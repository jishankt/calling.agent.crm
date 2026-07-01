// src/components/UniversalPrintView.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, Loader2, FileText } from 'lucide-react';
import './UniversalPrintView.css';

// Dynamic API Base URL configuration matching your system environment state
const API_BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8000/api"
  : "/api";

export default function UniversalPrintView() {
  const { doctype, id } = useParams(); // Extracts parameter slugs directly from the URL route
  const navigate = useNavigate();
  const [docData, setDocData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRecordData();
  }, [doctype, id]);

  const fetchRecordData = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      
      // Calls the dynamic universal backend printing endpoint
      const response = await fetch(`${API_BASE_URL}/print-format/${doctype}/${id}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        if (response.status === 404) throw new Error(`The requested ${doctype} record could not be found.`);
        throw new Error("Failed to compile print document canvas layout.");
      }
      
      const data = await response.json();
      setDocData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintTrigger = () => {
    window.print(); // Opens browser's native print layout manager preview
  };

  if (loading) {
    return (
      <div className="print-loading-screen">
        <Loader2 className="animate-spin" size={24} color="#00897b" />
        <span>Compiling Document Print Canvas...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="print-error-wrapper">
        <div className="print-error-banner">
          <span>Error compiling document: {error}</span>
        </div>
        <button onClick={() => navigate(-1)} className="btn-print-toolbar-back" style={{ marginTop: '16px' }}>
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );
  }

  // Extract key-value matrix fields dynamically from the backend schema dictionary
  const dataFields = Object.entries(docData.fields || {});

  return (
    <div className="print-view-wrapper">
      
      {/* Action Controller Menu Bar (Completely invisible on printed paper sheet outputs) */}
      <div className="print-control-toolbar no-print">
        <button onClick={() => navigate(-1)} className="btn-print-toolbar-back">
          <ArrowLeft size={16} /> Back
        </button>
        <button onClick={handlePrintTrigger} className="btn-print-action-trigger">
          <Printer size={16} /> Print Document
        </button>
      </div>

      {/* The Printable Page A4 Simulation Sheet */}
      <div className="printable-document-sheet">
        
        {/* Document Global Branding Header Block */}
        <div className="print-document-header-branding">
          <div className="company-branding-meta">
            <h2 className="print-logo-text">KYLE SOLUTIONS CRM</h2>
            <p>101 Innovation Park, Kakkanad, Kerala, India</p>
            <p>Email: systems@kylesolutions.com | Web: kylesolutions.com</p>
          </div>
          <div className="document-type-badge-block">
            <h1 className="print-document-title-slug">{doctype.toUpperCase()} SHEET</h1>
            <p className="print-doc-id-string">System ID Ref: #{docData.id}</p>
          </div>
        </div>

        <hr className="print-divider-line" />

        {/* Dynamic Parameter Grid Core Fields */}
        <div className="print-data-matrix-grid">
          {dataFields.map(([fieldLabel, fieldValue]) => (
            <div key={fieldLabel} className="print-matrix-field-node">
              <span className="print-node-label">
                {fieldLabel.replace(/_/g, ' ').toUpperCase()}
              </span>
              <span className="print-node-value">
                {typeof fieldValue === 'boolean' ? (fieldValue ? 'YES' : 'NO') : String(fieldValue)}
              </span>
            </div>
          ))}
        </div>

        {/* Child Matrix Section 1: Phone Numbers (Only renders if array has values) */}
        {docData.phone_numbers && docData.phone_numbers.length > 0 && (
          <div className="print-child-grid-section">
            <h3 className="print-child-grid-title">Connected Contact Lines</h3>
            <table className="print-child-data-table">
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>Classification Type</th>
                  <th>Telephone Line String</th>
                </tr>
              </thead>
              <tbody>
                {docData.phone_numbers.map((phone, idx) => (
                  <tr key={idx}>
                    <td><b>{phone.phone_type}</b></td>
                    <td>{phone.phone_number}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Child Matrix Section 2: Social Links (Only renders if array has values) */}
        {docData.social_links && docData.social_links.length > 0 && (
          <div className="print-child-grid-section">
            <h3 className="print-child-grid-title">Enterprise Social Channels Matrix</h3>
            <table className="print-child-data-table">
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>Platform</th>
                  <th>Verified Profile URL Address</th>
                </tr>
              </thead>
              <tbody>
                {docData.social_links.map((social, idx) => (
                  <tr key={idx}>
                    <td><b>{social.platform}</b></td>
                    <td>{social.profile_url}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Child Matrix Section 3: Addresses (Only renders if array has values) */}
        {docData.addresses && docData.addresses.length > 0 && (
          <div className="print-child-grid-section">
            <h3 className="print-child-grid-title">Registered Corporate Addresses Matrix</h3>
            <table className="print-child-data-table">
              <thead>
                <tr>
                  <th>Title Reference</th>
                  <th>Type</th>
                  <th>Address Line Details</th>
                  <th>City</th>
                  <th>Country</th>
                </tr>
              </thead>
              <tbody>
                {docData.addresses.map((addr, idx) => (
                  <tr key={idx}>
                    <td><b>{addr.address_title}</b></td>
                    <td>{addr.address_type}</td>
                    <td>{addr.address_line1}</td>
                    <td>{addr.city}</td>
                    <td>{addr.country}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Global Standard Document Signoff Block */}
        <div className="print-document-signoff-footer">
          <div className="sign-block">
            <div className="signature-line"></div>
            <p>Prepared By / Registry Clerk</p>
          </div>
          <div className="sign-block">
            <div className="signature-line"></div>
            <p>Authorized Controller Seal</p>
          </div>
        </div>

      </div>
    </div>
  );
}