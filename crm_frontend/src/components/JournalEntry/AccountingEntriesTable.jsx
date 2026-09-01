import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Settings, Edit3, Trash2 } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';

export default function AccountingEntriesTable({ 
  accounts, 
  setAccounts, 
  accountOptions = [], 
  setActiveAccountRowIndex,
  formData,
  handleFormChange,
  docTypeOptions = [],
  supplierOptions = [],
  customerOptions = [],
  isLocked = false
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigateAway = (path, idx) => {
    navigate(path, {
      state: {
        returnTo: location.pathname + location.search,
        returnUrl: location.pathname + location.search,
        preservedFormData: formData,
        preservedAccounts: accounts,
        activeAccountRowIndex: idx
      }
    });
  };

  const handleAddRow = () => {
    setAccounts([
      ...accounts,
      { account: '', party_type: '', party: '', debit: 0, credit: 0, selected: false }
    ]);
  };

  const handleAddMultiple = () => {
    const newRows = Array(5).fill({ account: '', party_type: '', party: '', debit: 0, credit: 0, selected: false });
    setAccounts([...accounts, ...newRows]);
  };

  const handleChange = (index, field, value) => {
    const newAccounts = [...accounts];
    newAccounts[index][field] = value;
    
    // Auto-populate Party Type based on Account Type
    if (field === 'account') {
      const selectedAccount = accountOptions.find(a => 
        (a.account_name || a.name || a.id) === value
      );
      
      if (selectedAccount && selectedAccount.account_type) {
        if (selectedAccount.account_type === 'Receivable') {
          newAccounts[index].party_type = 'Customer';
        } else if (selectedAccount.account_type === 'Payable') {
          newAccounts[index].party_type = 'Supplier';
        } else if (selectedAccount.account_type === 'Employee Advance') {
          newAccounts[index].party_type = 'Employee';
        }
      }
    }
    
    setAccounts(newAccounts);
  };

  const handleDeleteSelected = () => {
    setAccounts(accounts.filter(acc => !acc.selected));
  };

  const totalDebit = accounts.reduce((acc, curr) => acc + (parseFloat(curr.debit) || 0), 0);
  const totalCredit = accounts.reduce((acc, curr) => acc + (parseFloat(curr.credit) || 0), 0);

  return (
    <div className="so-card">
      <div className="so-card-header">
        <div className="so-section-badge">2</div>
        <span className="so-card-title">Accounting Entries</span>
      </div>
      
      <div className="so-table-wrap">
        <table className="so-table">
          <thead>
            <tr>
              <th style={{ width: '40px', textAlign: 'center' }}>
                <input 
                  type="checkbox" 
                  onChange={(e) => setAccounts(accounts.map(a => ({...a, selected: e.target.checked})))} 
                  checked={accounts.length > 0 && accounts.every(a => a.selected)}
                  disabled={isLocked}
                />
              </th>
              <th style={{ width: '50px', textAlign: 'center' }}>No.</th>
              <th>Account <span className="so-star">*</span></th>
              <th>Party Type</th>
              <th>Party</th>
              <th style={{ textAlign: 'right', width: '130px' }}>Debit</th>
              <th style={{ textAlign: 'right', width: '130px' }}>Credit</th>
              <th style={{ width: '60px', textAlign: 'center' }}>
                <Settings size={14} color="#64748b" />
              </th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((row, idx) => (
              <tr key={idx} style={{ position: 'relative', zIndex: 1000 - idx }}>
                <td style={{ textAlign: 'center' }}>
                  <input 
                    type="checkbox" 
                    checked={row.selected || false} 
                    onChange={(e) => handleChange(idx, 'selected', e.target.checked)}
                  />
                </td>
                <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                <td>
                  <SearchableSelect 
                    value={row.account} 
                    onChange={(val) => handleChange(idx, 'account', val)}
                    options={accountOptions.map(a => ({ value: a.account_name || a.name || a.id, label: a.account_name || a.name || a.id }))}
                    placeholder="Select Account"
                    onCreateNew={() => setActiveAccountRowIndex && setActiveAccountRowIndex(idx)}
                    createNewText="+ Create a new Account"
                    className="so-ti txt"
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <SearchableSelect 
                    value={row.party_type} 
                    onChange={(val) => handleChange(idx, 'party_type', val)}
                    options={docTypeOptions.map(d => ({ value: d.name, label: d.name }))}
                    placeholder="Select Party Type"
                    onCreateNew={() => window.open('/app/admin/settings', '_blank')}
                    createNewText="+ Create a new DocType"
                    className="so-ti txt"
                    disabled={isLocked}
                  />
                </td>
                <td>
                  {row.party_type === 'Supplier' ? (
                    <SearchableSelect 
                      value={row.party} 
                      onChange={(val) => handleChange(idx, 'party', val)}
                      options={supplierOptions.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name || s.id }))}
                      placeholder="Select Supplier"
                      onCreateNew={() => handleNavigateAway('/create-supplier', idx)}
                      createNewText="+ Create a new Supplier"
                      className="so-ti txt"
                      disabled={isLocked}
                    />
                  ) : row.party_type === 'Customer' ? (
                    <SearchableSelect 
                      value={row.party} 
                      onChange={(val) => handleChange(idx, 'party', val)}
                      options={customerOptions.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name || c.id }))}
                      placeholder="Select Customer"
                      onCreateNew={() => handleNavigateAway('/create-customer', idx)}
                      createNewText="+ Create a new Customer"
                      className="so-ti txt"
                      disabled={isLocked}
                    />
                  ) : (
                    <input 
                      type="text" 
                      className="so-ti txt" 
                      value={row.party} 
                      onChange={(e) => handleChange(idx, 'party', e.target.value)} 
                      disabled={isLocked}
                    />
                  )}
                </td>
                <td>
                  <input 
                    type="number" 
                    className="so-ti num" 
                    value={row.debit} 
                    onChange={(e) => handleChange(idx, 'debit', e.target.value)} 
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input 
                    type="number" 
                    className="so-ti num" 
                    value={row.credit} 
                    onChange={(e) => handleChange(idx, 'credit', e.target.value)} 
                    disabled={isLocked}
                  />
                </td>
                <td style={{ display: 'flex', justifyContent: 'center', gap: '8px', paddingTop: '6px' }}>
                  <button type="button" className="del-btn" style={{ color: '#64748b' }} disabled={isLocked}><Edit3 size={15} /></button>
                  <button type="button" className="del-btn" onClick={() => {
                    const newAccounts = [...accounts];
                    newAccounts.splice(idx, 1);
                    setAccounts(newAccounts);
                  }} disabled={isLocked}>
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="so-table-actions">
        <div style={{ display: 'flex', gap: '10px' }}>
          {!isLocked && (
            <>
              <button type="button" className="so-btn-ghost" onClick={handleAddRow}>
                Add Row
              </button>
              <button type="button" className="so-btn-ghost" onClick={handleAddMultiple}>
                Add Multiple
              </button>
              {accounts.some(a => a.selected) && (
                <button type="button" className="so-btn-ghost" style={{ color: '#ef4444', borderColor: '#fca5a5' }} onClick={handleDeleteSelected}>
                  Delete Selected
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {accounts.length > 0 && (
        <div className="so-totals-row" style={{ display: 'flex', gap: '40px', alignItems: 'flex-start', borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '16px' }}>
          
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="so-fg">
              <label className="so-label">Reference Number</label>
              <input type="text" name="reference_number" value={formData?.reference_number || ''} onChange={handleFormChange} className="so-input" disabled={isLocked} />
            </div>
            <div className="so-fg">
              <label className="so-label">Reference Date</label>
              <input type="date" name="reference_date" value={formData?.reference_date || ''} onChange={handleFormChange} className="so-input" disabled={isLocked} />
            </div>
            <div className="so-fg">
              <label className="so-label">User Remark</label>
              <textarea 
                name="user_remark" 
                value={formData?.user_remark || ''} 
                onChange={handleFormChange} 
                className="so-input" 
                style={{ height: 'auto', minHeight: '80px', paddingTop: '8px' }}
                disabled={isLocked}
              />
            </div>
          </div>

          <div className="so-totals-panel" style={{ width: '400px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span className="so-sum-label">Total Debit</span>
              <div style={{ position: 'relative', width: '160px' }}>
                <input type="text" className="so-sum-input bold" value={totalDebit.toFixed(2)} readOnly />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span className="so-sum-label">Total Credit</span>
              <div style={{ position: 'relative', width: '160px' }}>
                <input type="text" className="so-sum-input bold" value={totalCredit.toFixed(2)} readOnly />
              </div>
            </div>
            {totalDebit !== totalCredit && (
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#ef4444', fontWeight: 600, marginBottom: '16px' }}>
                Unbalanced Entry: Difference of {Math.abs(totalDebit - totalCredit).toFixed(2)}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px' }}>
              <input 
                type="checkbox" 
                name="multi_currency" 
                id="multi_currency"
                checked={formData?.multi_currency || false} 
                onChange={handleFormChange}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <label htmlFor="multi_currency" className="so-label" style={{ cursor: 'pointer', margin: 0 }}>Multi Currency</label>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}


