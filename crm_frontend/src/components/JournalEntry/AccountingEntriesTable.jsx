import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Settings, Edit3, Trash2 } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
import { API_BASE_URL } from '../../config';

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
  isLocked = false,
  clpMode = false,
  hideFooterRefs = false
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [editingRowIdx, setEditingRowIdx] = React.useState(null);
  const [costCenters, setCostCenters] = React.useState([]);
  const [projects, setProjects] = React.useState([]);

  React.useEffect(() => {
    if (editingRowIdx === null) return;
    const token = localStorage.getItem('token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    if (costCenters.length === 0) {
      fetch(`${API_BASE_URL}/cost-centers/`, { headers })
        .then((r) => (r.ok ? r.json() : []))
        .then((d) => setCostCenters(Array.isArray(d) ? d : d?.data || []))
        .catch(() => { });
    }
    if (projects.length === 0) {
      fetch(`${API_BASE_URL}/projects/`, { headers })
        .then((r) => (r.ok ? r.json() : []))
        .then((d) => setProjects(Array.isArray(d) ? d : d?.data || []))
        .catch(() => { });
    }
  }, [editingRowIdx]);

  const clpTableCss = `
    .clp-je-entries-wrap {
      display: flex;
      flex-direction: column;
      gap: 14px;
      width: 100%;
      min-width: 0;
      font-family: var(--clp-font-family, 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
    }

    .clp-je-table-wrap {
      width: 100%;
      overflow: visible;
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 8px;
      background: var(--clp-card-bg, #ffffff);
      -webkit-overflow-scrolling: touch;
    }

    .clp-je-table {
      width: 100%;
      min-width: 760px;
      border-collapse: collapse;
      text-align: left;
      font-family: inherit;
    }

    .clp-je-table th {
      background: var(--clp-card-subtle, #f8fafc);
      padding: 10px 12px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--clp-text-secondary, #475569);
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      white-space: nowrap;
      vertical-align: middle;
    }

    .clp-je-table td {
      padding: 8px 10px;
      border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
      vertical-align: middle;
      color: var(--clp-text-primary, #0f172a);
      font-size: 13px;
    }

    .clp-je-table tbody tr:last-child td {
      border-bottom: none;
    }

    .clp-je-entries-wrap .clp-je-table-input,
    .clp-je-entries-wrap .clp-je-table .searchable-input {
      height: 36px !important;
      min-height: 36px !important;
      font-size: 13px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      border: 1px solid var(--clp-input-border, #e2e8f0) !important;
      background: var(--clp-input-bg, #ffffff) !important;
      color: var(--clp-text-primary, #0f172a) !important;
      font-family: inherit !important;
      box-sizing: border-box !important;
    }

    .clp-je-entries-wrap .clp-je-table-input:disabled,
    .clp-je-entries-wrap .clp-je-table .searchable-input:disabled {
      background-color: var(--clp-bg-subtle, #f1f5f9) !important;
      color: var(--clp-text-muted, #64748b) !important;
      opacity: 0.85 !important;
      cursor: not-allowed !important;
    }

    [data-theme="dark"] .clp-je-entries-wrap .clp-je-table-input:disabled,
    [data-theme="dark"] .clp-je-entries-wrap .clp-je-table .searchable-input:disabled {
      background-color: #1e293b !important;
      color: #94a3b8 !important;
    }

    .clp-je-entries-wrap .clp-je-table-input.num {
      text-align: right;
    }

    .clp-je-table-actions {
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }

    .clp-je-totals-row {
      display: flex;
      justify-content: flex-end;
      align-items: flex-start;
      gap: 24px;
      border-top: 1px solid var(--clp-border-subtle, #f1f5f9);
      padding-top: 16px;
    }

    .clp-je-totals-panel {
      width: 340px;
      max-width: 100%;
      background: var(--clp-card-subtle, #f8fafc);
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 9px;
      padding: 14px 16px;
      box-sizing: border-box;
    }

    .clp-je-totals-panel .clp-label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary, #475569) !important;
      letter-spacing: 0.01em !important;
      text-transform: none !important;
    }

    .clp-je-entries-wrap .clp-je-sum-input {
      height: 36px !important;
      min-height: 36px !important;
      text-align: right;
      font-size: 13px !important;
      font-weight: 600 !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      border: 1px solid var(--clp-input-border, #e2e8f0) !important;
      background: var(--clp-card-bg, #ffffff) !important;
      color: var(--clp-text-primary, #0f172a) !important;
    }

    .clp-je-entries-wrap .del-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      color: var(--clp-text-muted, #64748b);
      padding: 5px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
    }

    .clp-je-entries-wrap .del-btn:hover:not(:disabled) {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.12);
    }

    @media (max-width: 767px) {
      .clp-je-totals-row {
        flex-direction: column;
        gap: 14px;
      }
      .clp-je-totals-panel {
        width: 100%;
      }
    }
  `;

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

  const tableContent = (
    <>
      <div className={clpMode ? "clp-je-table-wrap" : "so-table-wrap"}>
        <table className={clpMode ? "clp-je-table" : "so-table"}>
          <thead>
            <tr>
              <th style={{ width: '40px', textAlign: 'center' }}>
                <input
                  type="checkbox"
                  onChange={(e) => setAccounts(accounts.map(a => ({ ...a, selected: e.target.checked })))}
                  checked={accounts.length > 0 && accounts.every(a => a.selected)}
                  disabled={isLocked}
                />
              </th>
              <th style={{ width: '50px', textAlign: 'center' }}>No.</th>
              <th>Account <span className={clpMode ? "clp-required-star" : "so-star"}>*</span></th>
              <th>Party Type</th>
              <th>Party</th>
              <th style={{ textAlign: 'right', width: '130px' }}>Debit</th>
              <th style={{ textAlign: 'right', width: '130px' }}>Credit</th>
              <th style={{ width: '68px', textAlign: 'center' }}>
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
                    disabled={isLocked}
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
                    className={clpMode ? "clp-select clp-je-table-input" : "so-ti txt"}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <SearchableSelect
                    value={row.party_type}
                    onChange={(val) => handleChange(idx, 'party_type', val)}
                    options={[
                      { value: 'Customer', label: 'Customer' },
                      { value: 'Employee', label: 'Employee' },
                      { value: 'Shareholder', label: 'Shareholder' },
                      { value: 'Supplier', label: 'Supplier' },
                    ]}
                    placeholder="Select Party Type"
                    onCreateNew={() => window.open('/app/admin/settings', '_blank')}
                    createNewText="+ Create a new DocType"
                    className={clpMode ? "clp-select clp-je-table-input" : "so-ti txt"}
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
                      className={clpMode ? "clp-select clp-je-table-input" : "so-ti txt"}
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
                      className={clpMode ? "clp-select clp-je-table-input" : "so-ti txt"}
                      disabled={isLocked}
                    />
                  ) : (
                    <input
                      type="text"
                      className={clpMode ? "clp-input clp-je-table-input" : "so-ti txt"}
                      value={row.party}
                      onChange={(e) => handleChange(idx, 'party', e.target.value)}
                      placeholder="Party"
                      disabled={isLocked}
                    />
                  )}
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    className={clpMode ? "clp-input clp-je-table-input num" : "so-ti num"}
                    value={row.debit}
                    onFocus={(e) => { if (Number(e.target.value) === 0) handleChange(idx, 'debit', ''); }}
                    onBlur={(e) => { const v = e.target.value; handleChange(idx, 'debit', v === '' ? '0.00' : Number(v).toFixed(2)); }}
                    onChange={(e) => handleChange(idx, 'debit', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    className={clpMode ? "clp-input clp-je-table-input num" : "so-ti num"}
                    value={row.credit}
                    onFocus={(e) => { if (Number(e.target.value) === 0) handleChange(idx, 'credit', ''); }}
                    onBlur={(e) => { const v = e.target.value; handleChange(idx, 'credit', v === '' ? '0.00' : Number(v).toFixed(2)); }}
                    onChange={(e) => handleChange(idx, 'credit', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <button type="button" className="del-btn" style={{ color: '#64748b' }} onClick={() => setEditingRowIdx(idx)} disabled={isLocked}><Edit3 size={15} /></button>
                    <button type="button" className="del-btn" onClick={() => {
                      const newAccounts = [...accounts];
                      newAccounts.splice(idx, 1);
                      setAccounts(newAccounts);
                    }} disabled={isLocked}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={clpMode ? "clp-je-table-actions" : "so-table-actions"}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {!isLocked && (
            <>
              <button type="button" className={clpMode ? "clp-btn clp-btn-ghost" : "so-btn-ghost"} onClick={handleAddRow}>
                Add Row
              </button>
              <button type="button" className={clpMode ? "clp-btn clp-btn-ghost" : "so-btn-ghost"} onClick={handleAddMultiple}>
                Add Multiple
              </button>
              {accounts.some(a => a.selected) && (
                <button type="button" className={clpMode ? "clp-btn clp-btn-ghost" : "so-btn-ghost"} style={{ color: '#ef4444', borderColor: '#fca5a5' }} onClick={handleDeleteSelected}>
                  Delete Selected
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {accounts.length > 0 && (
        <div className={clpMode ? "clp-je-totals-row" : "so-totals-row"} style={clpMode ? undefined : { display: 'flex', gap: '40px', alignItems: 'flex-start', borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '16px' }}>
          {!hideFooterRefs && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
              <div className={clpMode ? "clp-form-group" : "so-fg"}>
                <label className={clpMode ? "clp-label" : "so-label"}>Reference Number</label>
                <input type="text" name="reference_number" value={formData?.reference_number || ''} onChange={handleFormChange} className={clpMode ? "clp-input" : "so-input"} disabled={isLocked} />
              </div>
              <div className={clpMode ? "clp-form-group" : "so-fg"}>
                <label className={clpMode ? "clp-label" : "so-label"}>Reference Date</label>
                <input type="date" name="reference_date" value={formData?.reference_date || ''} onChange={handleFormChange} className={clpMode ? "clp-input" : "so-input"} disabled={isLocked} />
              </div>
              <div className={clpMode ? "clp-form-group" : "so-fg"}>
                <label className={clpMode ? "clp-label" : "so-label"}>User Remark</label>
                <textarea
                  name="user_remark"
                  value={formData?.user_remark || ''}
                  onChange={handleFormChange}
                  className={clpMode ? "clp-input clp-textarea" : "so-input"}
                  style={{ height: 'auto', minHeight: '80px', paddingTop: '8px' }}
                  disabled={isLocked}
                />
              </div>
            </div>
          )}

          <div className={clpMode ? "clp-je-totals-panel" : "so-totals-panel"} style={clpMode ? undefined : { width: '400px' }}>
            <div className="clp-je-total-line" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', gap: '12px' }}>
              <span className={clpMode ? "clp-label" : "so-sum-label"}>Total Debit</span>
              <div style={{ position: 'relative', width: '160px' }}>
                <input type="text" className={clpMode ? "clp-input clp-je-sum-input" : "so-sum-input bold"} value={totalDebit.toFixed(2)} readOnly />
              </div>
            </div>
            <div className="clp-je-total-line" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', gap: '12px' }}>
              <span className={clpMode ? "clp-label" : "so-sum-label"}>Total Credit</span>
              <div style={{ position: 'relative', width: '160px' }}>
                <input type="text" className={clpMode ? "clp-input clp-je-sum-input" : "so-sum-input bold"} value={totalCredit.toFixed(2)} readOnly />
              </div>
            </div>
            {totalDebit !== totalCredit && (
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#ef4444', fontWeight: 600, marginBottom: '12px' }}>
                Unbalanced Entry: Difference of {Math.abs(totalDebit - totalCredit).toFixed(2)}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              <input
                type="checkbox"
                name="multi_currency"
                id="multi_currency"
                checked={formData?.multi_currency || false}
                onChange={handleFormChange}
                disabled={isLocked}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <label htmlFor="multi_currency" className={clpMode ? "clp-label" : "so-label"} style={{ cursor: 'pointer', margin: 0 }}>Multi Currency</label>
            </div>
          </div>
        </div>
      )}
    </>
  );

  const editingRow = editingRowIdx !== null ? accounts[editingRowIdx] : null;
  const modalInputStyle = {
    width: '100%',
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    fontSize: 13,
    color: '#0f172a',
    background: isLocked ? '#f8fafc' : '#fff',
    boxSizing: 'border-box',
    outline: 'none'
  };
  const modalLabelStyle = {
    display: 'block',
    fontSize: 12,
    fontWeight: 600,
    color: '#475569',
    marginBottom: 6
  };
  const editModal = editingRow ? (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setEditingRowIdx(null)}>
      <div style={{ background: '#fff', borderRadius: 12, width: '100%', maxWidth: 820, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.2)', padding: '20px 24px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: 12, marginBottom: 18 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Editing Row #{editingRowIdx + 1}</h3>
          <button type="button" onClick={() => setEditingRowIdx(null)} style={{ background: 'none', border: 'none', fontSize: 20, lineHeight: 1, color: '#64748b', cursor: 'pointer', padding: '4px 8px' }} title="Close">×</button>
        </div>

        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 10 }}>Account & Party</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={modalLabelStyle}>Account <span style={{ color: '#ef4444' }}>*</span></label>
              <SearchableSelect
                value={editingRow.account || ''}
                onChange={(val) => handleChange(editingRowIdx, 'account', val)}
                options={accountOptions.map((a) => ({ value: a.account_name || a.name || a.id, label: a.account_name || a.name || a.id }))}
                placeholder="Select Account"
                isReadOnly={isLocked}
                onCreateNew={() => navigate('/chart-of-accounts')}
                createNewText="+ Create a new Account"
              />
            </div>
            <div>
              <label style={modalLabelStyle}>Party Type</label>
              <select style={modalInputStyle} value={editingRow.party_type || ''} onChange={(e) => handleChange(editingRowIdx, 'party_type', e.target.value)} disabled={isLocked}>
                <option value="">Select Party Type</option>
                <option value="Customer">Customer</option>
                <option value="Employee">Employee</option>
                <option value="Shareholder">Shareholder</option>
                <option value="Supplier">Supplier</option>
              </select>
            </div>
            <div>
              <label style={modalLabelStyle}>Party</label>
              {editingRow.party_type === 'Customer' || editingRow.party_type === 'Supplier' ? (
                <SearchableSelect
                  value={editingRow.party || ''}
                  onChange={(val) => handleChange(editingRowIdx, 'party', val)}
                  options={(editingRow.party_type === 'Customer' ? customerOptions : supplierOptions).map((p) => ({
                    value: p.customer_name || p.supplier_name || p.name || p.id,
                    label: p.customer_name || p.supplier_name || p.name || p.id,
                  }))}
                  placeholder={`Select ${editingRow.party_type}`}
                  isReadOnly={isLocked}
                  onCreateNew={() => navigate(editingRow.party_type === 'Customer' ? '/customers/create' : '/suppliers/create')}
                  createNewText={`+ Create a new ${editingRow.party_type}`}
                />
              ) : (
                <input style={modalInputStyle} value={editingRow.party || ''} onChange={(e) => handleChange(editingRowIdx, 'party', e.target.value)} disabled={isLocked} placeholder="Party" />
              )}
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 14, marginBottom: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 10 }}>Accounting Dimensions</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={modalLabelStyle}>Cost Center</label>
              <SearchableSelect
                value={editingRow.cost_center || ''}
                onChange={(val) => handleChange(editingRowIdx, 'cost_center', val)}
                options={costCenters.map((c) => ({ value: c.cost_center_name || c.name || c.id, label: c.cost_center_name || c.name || c.id }))}
                placeholder="Select Cost Center"
                isReadOnly={isLocked}
                onCreateNew={() => navigate('/cost-centers/create')}
                createNewText="+ Create a new Cost Center"
              />
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>If Income or Expense</div>
            </div>
            <div>
              <label style={modalLabelStyle}>Project</label>
              <SearchableSelect
                value={editingRow.project || ''}
                onChange={(val) => handleChange(editingRowIdx, 'project', val)}
                options={projects.map((p) => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name || p.id }))}
                placeholder="Select Project"
                isReadOnly={isLocked}
                onCreateNew={() => navigate('/projects/create')}
                createNewText="+ Create a new Project"
              />
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 14, marginBottom: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 10 }}>Amount</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={modalLabelStyle}>Debit</label>
              <input type="number" style={modalInputStyle} value={editingRow.debit ?? 0} onChange={(e) => handleChange(editingRowIdx, 'debit', e.target.value)} disabled={isLocked} />
            </div>
            <div>
              <label style={modalLabelStyle}>Credit</label>
              <input type="number" style={modalInputStyle} value={editingRow.credit ?? 0} onChange={(e) => handleChange(editingRowIdx, 'credit', e.target.value)} disabled={isLocked} />
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 10 }}>Reference</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={modalLabelStyle}>Reference Type</label>
              <select style={modalInputStyle} value={editingRow.reference_type || ''} onChange={(e) => handleChange(editingRowIdx, 'reference_type', e.target.value)} disabled={isLocked}>
                <option value="">Select Reference Type</option>
                {['Sales Invoice', 'Purchase Invoice', 'Journal Entry', 'Sales Order', 'Purchase Order', 'Expense Claim', 'Asset', 'Loan', 'Payroll Entry', 'Employee Advance', 'Exchange Rate Revaluation', 'Invoice Discounting', 'Fees', 'Full and Final Statement', 'Payment Entry'].map((rt) => (
                  <option key={rt} value={rt}>{rt}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={modalLabelStyle}>Is Advance</label>
              <select style={modalInputStyle} value={editingRow.is_advance || 'No'} onChange={(e) => handleChange(editingRowIdx, 'is_advance', e.target.value)} disabled={isLocked}>
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            <div>
              <label style={modalLabelStyle}>Reference Name</label>
              <input style={modalInputStyle} value={editingRow.reference_name || ''} onChange={(e) => handleChange(editingRowIdx, 'reference_name', e.target.value)} disabled={isLocked} placeholder="Reference Name" />
              <label style={{ ...modalLabelStyle, marginTop: 12 }}>Advance Voucher Type</label>
              <input style={modalInputStyle} value={editingRow.advance_voucher_type || ''} onChange={(e) => handleChange(editingRowIdx, 'advance_voucher_type', e.target.value)} disabled={isLocked} placeholder="Advance Voucher Type" />
              <label style={{ ...modalLabelStyle, marginTop: 12 }}>Advance Voucher No</label>
              <input style={modalInputStyle} value={editingRow.advance_voucher_no || ''} onChange={(e) => handleChange(editingRowIdx, 'advance_voucher_no', e.target.value)} disabled={isLocked} placeholder="Advance Voucher No" />
            </div>
            <div>
              <label style={modalLabelStyle}>User Remark</label>
              <textarea style={{ ...modalInputStyle, resize: 'vertical', minHeight: 158 }} value={editingRow.user_remark || ''} onChange={(e) => handleChange(editingRowIdx, 'user_remark', e.target.value)} disabled={isLocked} placeholder="User Remark" />
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, fontSize: 12, fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
            <input type="checkbox" checked={Boolean(editingRow.is_tax_withholding_account)} onChange={(e) => handleChange(editingRowIdx, 'is_tax_withholding_account', e.target.checked)} disabled={isLocked} />
            Is Tax Withholding Account
          </label>
        </div>
      </div>
    </div>
  ) : null;

  if (clpMode) {
    return (
      <>
        <style>{clpTableCss}</style>
        <div className="clp-je-entries-wrap">{tableContent}</div>
        {editModal}
      </>
    );
  }

  return (
    <div className="so-card">
      <div className="so-card-header">
        <div className="so-section-badge">2</div>
        <span className="so-card-title">Accounting Entries</span>
      </div>
      {tableContent}
      {editModal}
    </div>
  );
}
