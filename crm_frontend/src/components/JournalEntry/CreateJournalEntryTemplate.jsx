import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import SearchableSelect from '../common/SearchableSelect';
import AccountModal from '../accounts/AccountModal';

export default function CreateJournalEntryTemplate() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    template_title: '',
    company_id: '',
    entry_type: 'Journal Entry',
    is_opening: 'No',
    series: '',
    multi_currency: false,
  });

  const [accounts, setAccounts] = useState([
    { account: '', selected: false },
    { account: '', selected: false }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [companies, setCompanies] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [accountOptions, setAccountOptions] = useState([]);
  const [activeAccountRowIndex, setActiveAccountRowIndex] = useState(null);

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
    const fetchDropdownData = async () => {
      try {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        // Fetch Companies
        const companiesRes = await fetch(`${API_BASE_URL}/companies`, { method: "GET", headers });
        if (companiesRes.ok) {
          const companiesData = await companiesRes.json();
          setCompanies(companiesData);
          if (companiesData.length > 0) {
            setFormData(prev => ({ ...prev, company_id: companiesData[0].id }));
          }
        }

        // Fetch Naming Series
        const seriesRes = await fetch(`${API_BASE_URL}/naming-series-setup/Journal Entry?t=${new Date().getTime()}`, { method: "GET", headers });
        if (seriesRes.ok) {
          const seriesData = await seriesRes.json();
          if (seriesData && seriesData.series_list) {
            const seriesArray = seriesData.series_list.split('\n').map(s => s.trim()).filter(s => s);
            setSeriesOptions(seriesArray);
            setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
          }
        }

        fetchAccounts();
      } catch (err) {
        console.error("Error fetching dropdown data:", err);
      }
    };

    fetchDropdownData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleAccountChange = (index, val) => {
    const newAccounts = [...accounts];
    newAccounts[index].account = val;
    setAccounts(newAccounts);
  };

  const addAccountRow = () => {
    setAccounts([...accounts, { account: '', selected: false }]);
  };

  const removeAccountRow = (index) => {
    const newAccounts = [...accounts];
    newAccounts.splice(index, 1);
    setAccounts(newAccounts);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!formData.template_title.trim()) {
      setError('Template Title is required.');
      setLoading(false);
      return;
    }

    const validAccounts = accounts.filter(a => a.account.trim() !== '');
    if (validAccounts.length === 0) {
      setError('Please add at least one valid accounting entry.');
      setLoading(false);
      return;
    }

    const payload = {
      ...formData,
      accounts: validAccounts.map(a => ({ account: a.account }))
    };

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/journal-entry-templates/`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.status === 201 || response.status === 200) {
        setSuccess(true);
        setTimeout(() => {
          if (location.state?.returnTo) {
            navigate(location.state.returnTo, { state: { ...location.state, newTemplateTitle: response.data.template_title } });
          } else {
            navigate('/journal-entry-templates');
          }
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail ? JSON.stringify(err.response.data.detail) : 'An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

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

    .badge-not-saved {
      background: #f1f5f9;
      color: #64748b;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 20px;
      border: 1px solid #e2e8f0;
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

    .required-star {
      color: #ef4444;
      font-size: 12px;
      font-weight: 700;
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
      background: #ffffff;
      transition: all 0.2s ease;
      outline: none;
      width: 100%;
    }

    .form-group input:focus,
    .form-group select:focus {
      border-color: #3b82f6;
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
      cursor: pointer;
    }

    .checkbox-item label {
      font-size: 12px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      cursor: pointer;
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
      cursor: pointer;
    }

    .remove-btn {
      background: none;
      border: none;
      font-size: 20px;
      cursor: pointer;
      color: #94a3b8;
      transition: color 0.2s;
      padding: 0 6px;
    }

    .remove-btn:hover { color: #ef4444; }

    .add-row-btn {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 6px 16px;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .add-row-btn:hover {
      background: #f8fafc;
    }

    /* Footer */
    .page-footer {
      height: 70px;
      padding: 0 40px;
      border-top: 1px solid #e9ecf2;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      z-index: 10;
    }

    .footer-actions {
      display: flex;
      gap: 12px;
      margin-left: auto;
    }

    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      font-family: 'DM Sans', sans-serif;
      cursor: pointer;
      transition: all 0.2s;
      border: none;
    }

    .btn-secondary {
      background: #f1f5f9;
      color: #475569;
    }

    .btn-secondary:hover {
      background: #e2e8f0;
      color: #1e293b;
    }

    .btn-primary {
      background: #0f172a;
      color: #ffffff;
      box-shadow: 0 2px 4px rgba(15, 23, 42, 0.1);
    }

    .btn-primary:hover {
      background: #1e293b;
      transform: translateY(-1px);
      box-shadow: 0 4px 6px rgba(15, 23, 42, 0.15);
    }
    
    .btn-primary:disabled {
      background: #94a3b8;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }
  `;

  return (
    <>
      <style>{styles}</style>
      <div className="fullscreen-container">
        
        <div className="page-header">
          <div className="header-left">
            <h1 className="header-title">
              New Journal Entry Template
              <span className="badge-not-saved">Not Saved</span>
            </h1>
          </div>
          <div className="header-right">
             <button type="submit" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        <div className="form-body">
          {error && <div style={{ background: '#fef2f2', color: '#ef4444', padding: '12px 16px', borderRadius: '8px', marginBottom: '24px', fontSize: '13px', border: '1px solid #fecaca' }}>{error}</div>}
          {success && <div style={{ background: '#f0fdf4', color: '#16a34a', padding: '12px 16px', borderRadius: '8px', marginBottom: '24px', fontSize: '13px', border: '1px solid #bbf7d0' }}>Template saved successfully!</div>}

          <div className="form-section-card">
            <div className="two-column-grid">
              
              <div className="form-group">
                <label>Template Title <span className="required-star">*</span></label>
                <input type="text" name="template_title" value={formData.template_title} onChange={handleChange} />
              </div>
              
              <div className="form-group">
                <label>Company <span className="required-star">*</span></label>
                <select name="company_id" value={formData.company_id} onChange={handleChange}>
                  <option value="" disabled>Select Company</option>
                  {companies.map((c, i) => (
                    <option key={i} value={c.id}>{c.company_name || c.id}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Journal Entry Type <span className="required-star">*</span></label>
                <select name="entry_type" value={formData.entry_type} onChange={handleChange}>
                  <option value="Journal Entry">Journal Entry</option>
                  <option value="Payment Entry">Payment Entry</option>
                  <option value="Inter Company Journal Entry">Inter Company Journal Entry</option>
                  <option value="Bank Entry">Bank Entry</option>
                  <option value="Cash Entry">Cash Entry</option>
                  <option value="Credit Card Entry">Credit Card Entry</option>
                  <option value="Debit Note">Debit Note</option>
                  <option value="Credit Note">Credit Note</option>
                  <option value="Contra Entry">Contra Entry</option>
                  <option value="Excise Entry">Excise Entry</option>
                  <option value="Write Off">Write Off</option>
                  <option value="Opening Entry">Opening Entry</option>
                  <option value="Depreciation Entry">Depreciation Entry</option>
                  <option value="Exchange Rate Revaluation">Exchange Rate Revaluation</option>
                  <option value="Deferred Revenue">Deferred Revenue</option>
                  <option value="Deferred Expense">Deferred Expense</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Is Opening</label>
                <select name="is_opening" value={formData.is_opening} onChange={handleChange}>
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              <div className="form-group">
                <label>Series <span className="required-star">*</span></label>
                <select name="series" value={formData.series} onChange={handleChange}>
                  {seriesOptions.map((opt, i) => (
                    <option key={i} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              
              <div className="checkbox-group">
                <div className="checkbox-item">
                  <input type="checkbox" name="multi_currency" checked={formData.multi_currency} onChange={handleChange} id="multiCurCheck" />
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
                    <th>Account <span className="required-star">*</span></th>
                    <th style={{ width: 40 }}>✕</th>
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
                          onChange={(val) => handleAccountChange(index, val)}
                          options={accountOptions.map(a => ({ value: a.account_name || a.name || a.id, label: a.account_name || a.name || a.id }))}
                          placeholder="Select Account"
                          onCreateNew={() => setActiveAccountRowIndex(index)}
                          createNewText="+ Create a new Account"
                        />
                      </td>
                      <td>
                        <button className="remove-btn" onClick={() => removeAccountRow(index)}>—</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="add-row-btn" onClick={addAccountRow}>Add Row</button>
          </div>
        </div>

        <div className="page-footer" style={{ borderTop: 'none', height: 0, padding: 0 }}></div>
      </div>

      {activeAccountRowIndex !== null && (
        <AccountModal
          isOpen={true}
          onClose={() => setActiveAccountRowIndex(null)}
          onSuccess={() => {
            fetchAccounts();
            setActiveAccountRowIndex(null);
          }}
        />
      )}
    </>
  );
}



