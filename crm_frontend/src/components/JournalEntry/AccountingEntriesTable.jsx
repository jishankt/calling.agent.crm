import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Settings, Edit3, Trash2 } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
import LeadToggleSwitch from '../common/LeadToggleSwitch';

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
      overflow-x: auto;
      overflow-y: visible;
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
      justify-content: space-between;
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
                    usePortal={true}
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
                    className={clpMode ? "clp-select clp-je-table-input" : "so-ti txt"}
                    disabled={isLocked}
                    usePortal={true}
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
                      usePortal={true}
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
                      usePortal={true}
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
                    className={clpMode ? "clp-input clp-je-table-input num" : "so-ti num"}
                    value={row.debit}
                    placeholder="0"
                    onFocus={() => {
                      if (row.debit === 0 || row.debit === "0") {
                        handleChange(idx, 'debit', '');
                      }
                    }}
                    onBlur={() => {
                      if (row.debit === '' || row.debit === null || row.debit === undefined) {
                        handleChange(idx, 'debit', 0);
                      }
                    }}
                    onChange={(e) => handleChange(idx, 'debit', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className={clpMode ? "clp-input clp-je-table-input num" : "so-ti num"}
                    value={row.credit}
                    placeholder="0"
                    onFocus={() => {
                      if (row.credit === 0 || row.credit === "0") {
                        handleChange(idx, 'credit', '');
                      }
                    }}
                    onBlur={() => {
                      if (row.credit === '' || row.credit === null || row.credit === undefined) {
                        handleChange(idx, 'credit', 0);
                      }
                    }}
                    onChange={(e) => handleChange(idx, 'credit', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <button type="button" className="del-btn" style={{ color: '#64748b' }} disabled={isLocked}><Edit3 size={15} /></button>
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
        <div className={clpMode ? "clp-je-totals-row" : "so-totals-row"} style={clpMode ? undefined : { display: 'flex', justifyContent: 'space-between', gap: '40px', alignItems: 'flex-start', borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '16px' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', alignItems: 'flex-start' }}>
            {!hideFooterRefs && (
              <>
                <div className={clpMode ? "clp-form-group" : "so-fg"} style={{ width: '100%' }}>
                  <label className={clpMode ? "clp-label" : "so-label"}>Reference Number</label>
                  <input type="text" name="reference_number" value={formData?.reference_number || ''} onChange={handleFormChange} className={clpMode ? "clp-input" : "so-input"} disabled={isLocked} />
                </div>
                <div className={clpMode ? "clp-form-group" : "so-fg"} style={{ width: '100%' }}>
                  <label className={clpMode ? "clp-label" : "so-label"}>Reference Date</label>
                  <input type="date" name="reference_date" value={formData?.reference_date || ''} onChange={handleFormChange} className={clpMode ? "clp-input" : "so-input"} disabled={isLocked} />
                </div>
                <div className={clpMode ? "clp-form-group" : "so-fg"} style={{ width: '100%' }}>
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
              </>
            )}

            <div className={clpMode ? "clp-form-group" : "so-fg"}>
              <label htmlFor="multi_currency" className={clpMode ? "clp-label" : "so-label"}>Multi Currency</label>
              <LeadToggleSwitch
                id="multi_currency"
                name="multi_currency"
                checked={Boolean(formData?.multi_currency)}
                onChange={(checked) =>
                  handleFormChange?.({ target: { name: "multi_currency", type: "checkbox", checked } })
                }
                disabled={isLocked}
              />
            </div>
          </div>

          <div className={clpMode ? "clp-je-totals-panel" : "so-totals-panel"} style={clpMode ? undefined : { width: '400px' }}>
            <div className="clp-je-total-line" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', gap: '12px' }}>
              <span className={clpMode ? "clp-label" : "so-sum-label"}>Total Debit</span>
              <div style={{ position: 'relative', width: '160px' }}>
                <input type="text" className={clpMode ? "clp-input clp-je-sum-input" : "so-sum-input bold"} value={totalDebit.toFixed(2)} readOnly />
              </div>
            </div>
            <div className="clp-je-total-line" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: totalDebit !== totalCredit ? '12px' : '0', gap: '12px' }}>
              <span className={clpMode ? "clp-label" : "so-sum-label"}>Total Credit</span>
              <div style={{ position: 'relative', width: '160px' }}>
                <input type="text" className={clpMode ? "clp-input clp-je-sum-input" : "so-sum-input bold"} value={totalCredit.toFixed(2)} readOnly />
              </div>
            </div>
            {totalDebit !== totalCredit && (
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#ef4444', fontWeight: 600 }}>
                Unbalanced Entry: Difference of {Math.abs(totalDebit - totalCredit).toFixed(2)}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );

  if (clpMode) {
    return (
      <>
        <style>{clpTableCss}</style>
        <div className="clp-je-entries-wrap">{tableContent}</div>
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
    </div>
  );
}


