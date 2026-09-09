import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import SearchableSelect from '../common/SearchableSelect';

export default function DetailsJournalEntryTemplate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    template_title: '',
    company_id: '',
    entry_type: 'Journal Entry',
    is_opening: 'No',
    series: '',
    multi_currency: false,
  });

  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Still fetching accounts for displaying names if needed, though they are stored as strings in DB.
  const [accountOptions, setAccountOptions] = useState([]);
  const [companiesMap, setCompaniesMap] = useState({});

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const accountsRes = await fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers });
      if (accountsRes.ok) {
        const accountsData = await accountsRes.json();
        const arr = Array.isArray(accountsData) ? accountsData : (accountsData.data || []);
        setAccountOptions(arr);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  useEffect(() => {
    fetchAccounts();

    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };
        const res = await fetch(`${API_BASE_URL}/companies`, { method: "GET", headers });
        if (res.ok) {
          const data = await res.json();
          const compMap = {};
          data.forEach(c => compMap[c.id] = c.company_name);
          setCompaniesMap(compMap);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchCompanies();

    const fetchTemplateDetails = async () => {
      try {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/journal-entry-templates/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = response.data;
        setFormData({
          template_title: data.template_title || '',
          company_id: data.company_id || '',
          entry_type: data.entry_type || 'Journal Entry',
          is_opening: data.is_opening || 'No',
          series: data.series || '',
          multi_currency: data.multi_currency || false,
        });
        
        if (data.accounts && data.accounts.length > 0) {
          setAccounts(data.accounts.map(a => ({ account: a.account })));
        }
      } catch (err) {
        console.error("Error fetching template details:", err);
        setError("Failed to fetch template details.");
      } finally {
        setLoading(false);
      }
    };

    fetchTemplateDetails();
  }, [id]);

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    .fullscreen-container {
      position: fixed;
      top: 64px; left: 0; right: 0; bottom: 0;
      background: #f4f5fa;
      display: flex;
      flex-direction: column;
      font-family: 'DM Sans', sans-serif;
      overflow: hidden;
      z-index: 1000;
    }

    /* Header */
    .page-header {
      height: 70px;
      padding: 0 40px;
      border-bottom: 1px solid #e9ecf2;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      z-index: 10;
    }

    .header-left { display: flex; align-items: center; gap: 14px; }
    .header-title {
      font-family: 'Sora', sans-serif;
      font-size: 18px;
      font-weight: 600;
      color: #0f172a;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .badge-saved {
      background: #f0fdf4;
      color: #16a34a;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 20px;
      border: 1px solid #bbf7d0;
    }

    /* Scrollable Body */
    .form-body {
      flex: 1;
      overflow-y: auto;
      padding: 32px 40px;
      scroll-behavior: smooth;
    }

    .form-body::-webkit-scrollbar { width: 6px; }
    .form-body::-webkit-scrollbar-track { background: transparent; }
    .form-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .form-body::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

    /* Form Cards */
    .form-section-card {
      background: #ffffff;
      border: 1px solid #e9ecf2;
      border-radius: 8px;
      padding: 28px 32px;
      margin-bottom: 28px;
      transition: box-shadow 0.2s ease;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
    }

    .section-title-wrapper {
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid transparent;
    }

    .section-title {
      font-family: 'DM Sans', sans-serif;
      font-size: 15px;
      font-weight: 700;
      color: #1e293b;
      margin: 0;
    }

    /* Grid Layout */
    .two-column-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px 32px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .form-group input,
    .form-group select {
      height: 38px;
      padding: 0 12px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 13px;
      font-family: 'DM Sans', sans-serif;
      color: #1e293b;
      background: #f8fafc;
      outline: none;
      width: 100%;
    }
    
    .form-group input:disabled,
    .form-group select:disabled {
      cursor: not-allowed;
      color: #64748b;
    }

    .checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 16px;
      justify-content: center;
      margin-top: 12px;
    }

    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .checkbox-item input {
      width: 16px;
      height: 16px;
      margin: 0;
      accent-color: #3b82f6;
      cursor: not-allowed;
    }

    .checkbox-item label {
      font-size: 12px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      cursor: not-allowed;
    }

    /* Table Styles */
    .table-container {
      border: 1px solid #e9ecf2;
      border-radius: 8px;
      overflow: visible;
      margin-bottom: 20px;
    }

    .tax-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .tax-table th {
      background: #f8fafc;
      padding: 14px 16px;
      text-align: left;
      font-weight: 700;
      color: #64748b;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }

    .tax-table td {
      padding: 12px 16px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
      color: #1e293b;
    }

    .tax-table input[type="checkbox"] {
      width: 14px;
      height: 14px;
      border: 1px solid #cbd5e1;
      border-radius: 3px;
      cursor: not-allowed;
    }

    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      font-family: 'DM Sans', sans-serif;
      cursor: pointer;
      transition: all 0.2s;
      border: 1px solid #e2e8f0;
      background: #ffffff;
      color: #1e293b;
    }

    .btn:hover {
      background: #f8fafc;
    }
  `;

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'sans-serif' }}>Loading Template Details...</div>;
  }

  return (
    <>
      <style>{styles}</style>
      <div className="fullscreen-container">
        
        <div className="page-header">
          <div className="header-left">
            <h1 className="header-title"> {getDoctypeAlias('Journal Entry Template')} Details <span className="badge-saved">Saved</span>
            </h1>
          </div>
          <div className="header-right">
             <button className="btn" onClick={() => navigate('/journal-entry-templates')}>
              Back
            </button>
          </div>
        </div>

        <div className="form-body">
          {error && <div style={{ background: '#fef2f2', color: '#ef4444', padding: '12px 16px', borderRadius: '8px', marginBottom: '24px', fontSize: '13px', border: '1px solid #fecaca' }}>{error}</div>}

          <div className="form-section-card">
            <div className="two-column-grid">
              
              <div className="form-group">
                <label>Template Title</label>
                <input type="text" name="template_title" value={formData.template_title} disabled />
              </div>
              
              <div className="form-group">
                <label>Company</label>
                <input type="text" name="company_id" value={companiesMap[formData.company_id] || formData.company_id} disabled />
              </div>

              <div className="form-group">
                <label>Journal Entry Type</label>
                <input type="text" name="entry_type" value={formData.entry_type} disabled />
              </div>
              
              <div className="form-group">
                <label>Is Opening</label>
                <input type="text" name="is_opening" value={formData.is_opening} disabled />
              </div>

              <div className="form-group">
                <label>Series</label>
                <input type="text" name="series" value={formData.series} disabled />
              </div>
              
              <div className="checkbox-group">
                <div className="checkbox-item">
                  <input type="checkbox" name="multi_currency" checked={formData.multi_currency} disabled id="multiCurCheck" />
                  <label htmlFor="multiCurCheck">Multi Currency</label>
                </div>
              </div>
            </div>
          </div>

          <div className="form-section-card">
            <div className="section-title-wrapper" style={{ borderBottom: 'none', marginBottom: '8px' }}>
              <h3 className="section-title">Accounting Entries</h3>
            </div>
            
            <div className="table-container">
              <table className="tax-table">
                <thead>
                  <tr>
                    <th style={{ width: 40, padding: '14px 16px' }}><input type="checkbox" disabled /></th>
                    <th style={{ width: 60 }}>No.</th>
                    <th>Account</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((row, index) => (
                    <tr key={index}>
                      <td><input type="checkbox" disabled /></td>
                      <td style={{ color: '#94a3b8' }}>{index + 1}</td>
                      <td>
                        <SearchableSelect 
                          value={row.account} 
                          onChange={() => {}}
                          options={accountOptions.map(a => ({ value: a.account_name || a.name || a.id, label: a.account_name || a.name || a.id }))}
                          placeholder="Select Account"
                          isReadOnly={true}
                        />
                      </td>
                    </tr>
                  ))}
                  {accounts.length === 0 && (
                     <tr>
                      <td colSpan="3" style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>No accounts defined.</td>
                     </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}

