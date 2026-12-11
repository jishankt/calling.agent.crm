import React, { useState, useEffect } from 'react';
import AccountModal from '../accounts/AccountModal';
import SearchableSelect from '../common/SearchableSelect';

const styles = `
.tx-wrap {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
    color: var(--clp-text-primary, #1e293b);
}
.tx-table-wrap {
    overflow: visible;
    border: 1px solid var(--clp-border, #dde3ea);
    border-radius: 6px;
    background: var(--clp-card-bg, #ffffff);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
}
.tx-table {
    width: 100%;
    border-collapse: collapse;
    background: var(--clp-card-bg, #fff);
}
.tx-table thead th {
    background: var(--clp-card-header-bg, #f8fafc);
    color: var(--clp-text-secondary, #64748b);
    font-weight: 600;
    font-size: 12px;
    text-align: left;
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #dde3ea);
    border-right: 1px solid var(--clp-border-subtle, #eef1f5);
    white-space: nowrap;
}
.tx-table thead th:last-child {
    border-right: none;
    text-align: center;
}
.tx-star {
    color: #e03131;
}
.tx-table tbody td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--clp-border-subtle, #eef1f5);
    border-right: 1px solid var(--clp-border-subtle, #eef1f5);
    vertical-align: middle;
    height: 42px;
}
.tx-table tbody td:last-child {
    border-right: none;
    text-align: center;
}
.tx-table tbody tr:last-child td {
    border-bottom: none;
}
.tx-table input[type="checkbox"] {
    width: 14px;
    height: 14px;
    accent-color: #099268;
    cursor: pointer;
}
.tx-ti {
    width: 100%;
    border: 1px solid transparent;
    border-radius: 4px;
    outline: none;
    background: transparent;
    font-size: 13px;
    color: var(--clp-text-primary, #1e293b);
    padding: 6px 8px;
    box-sizing: border-box;
    transition: all 0.15s;
}
.tx-ti::placeholder {
    color: var(--clp-text-muted, #94a3b8);
}
.tx-ti:hover, .tx-ti:focus {
    background: var(--clp-input-bg, #ffffff);
    border-color: var(--clp-input-border, #cbd5e1);
}
.tx-ti.num {
    text-align: right;
    background: var(--clp-card-subtle, #fafbfc);
    border: 1px solid var(--clp-border, #e2e8f0);
}
select.tx-ti {
    appearance: auto;
    cursor: pointer;
    color: var(--clp-text-primary, #334155);
}
select.tx-ti:disabled, input.tx-ti:disabled {
    background: var(--clp-input-disabled-bg, #f8fafc);
    color: var(--clp-text-muted, #94a3b8);
    cursor: not-allowed;
    border-color: transparent;
}
.tx-btn-ghost {
    background: var(--clp-card-subtle, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    color: var(--clp-text-primary, #334155);
    padding: 6px 14px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    margin-top: 12px;
    transition: all 0.15s;
    display: inline-flex;
    align-items: center;
    gap: 6px;
}
.tx-btn-ghost:hover {
    background: var(--clp-btn-ghost-hover, #f8fafc);
    border-color: var(--clp-input-hover, #94a3b8);
}
.del-btn {
    background: none;
    border: none;
    color: var(--clp-text-muted, #cbd5e1);
    font-size: 15px;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
}
.del-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
}
.tx-empty-state {
    padding: 40px 20px;
    text-align: center;
    color: var(--clp-text-secondary, #64748b);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
}
.tx-empty-icon {
    width: 40px;
    height: 40px;
    color: var(--clp-text-muted, #cbd5e1);
}
`;

const TaxTableComponent = ({
    taxes: propTaxes,
    accounts: propAccounts = [],
    onTableChange,
    onAddRow,
    onRemoveRow,
    isReadOnly = false,
    title = ""
}) => {
    const [showAccountModal, setShowAccountModal] = useState(false);
    const [editingRowId, setEditingRowId] = useState(null);
    const [localAccounts, setLocalAccounts] = useState([]);

    // Fallback internal states when used standalone on a separate page (without props passed from parent)
    const [internalTaxes, setInternalTaxes] = useState([]);
    const [fetchedAccounts, setFetchedAccounts] = useState([]);

    // Determine if the component is controlled by a parent form or running standalone
    const isControlled = typeof onAddRow === 'function';
    const activeTaxes = isControlled ? (propTaxes || []) : internalTaxes;

    // Auto-fetch accounts if running standalone or if accounts prop is empty
    useEffect(() => {
        if (!propAccounts || propAccounts.length === 0) {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { ...(token && { "Authorization": `Bearer ${token}` }) };
            fetch("/api/accounts", { headers })
                .then(res => res.ok ? res.json() : [])
                .then(data => {
                    if (Array.isArray(data)) setFetchedAccounts(data);
                    else if (data && Array.isArray(data.data)) setFetchedAccounts(data.data);
                })
                .catch(err => console.error("Error fetching accounts in TaxTableComponent:", err));
        }
    }, [propAccounts]);

    const normalizeNumericInput = (val) => {
        if (val === "" || val === null || val === undefined) return "";
        return String(val).replace(/^(-?)0+(?=\d)/, "$1");
    };

    const handleFieldChange = (id, field, value) => {
        if (isControlled && onTableChange) {
            onTableChange(id, field, value);
        } else {
            setInternalTaxes(prev => prev.map(row => {
                if (row.id !== id) return row;
                const updated = { ...row, [field]: value };
                if (field === "amount" || field === "tax_rate") {
                    updated.total = (Number(updated.amount || 0) * Number(updated.tax_rate || 0)) / 100;
                }
                return updated;
            }));
        }
    };

    const handleAdd = () => {
        if (isControlled && onAddRow) {
            onAddRow();
        } else {
            setInternalTaxes(prev => [
                ...prev,
                { id: Date.now() + Math.random(), type: "Actual", account_head: "", tax_rate: 0, amount: 0, total: 0 }
            ]);
        }
    };

    const handleRemove = (id) => {
        if (isControlled && onRemoveRow) {
            onRemoveRow(id);
        } else {
            setInternalTaxes(prev => prev.filter(row => row.id !== id));
        }
    };

    const allAccounts = [...(propAccounts && propAccounts.length > 0 ? propAccounts : fetchedAccounts), ...localAccounts];

    return (
        <div className="tx-wrap" style={{ padding: isControlled ? 0 : '32px 40px', maxWidth: isControlled ? '100%' : '1100px', margin: '0 auto' }}>
            <style>{styles}</style>

            {title && (
                <label style={{ display: 'block', fontSize: isControlled ? '13px' : '18px', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                    {title}
                </label>
            )}

            <div className="tx-table-wrap">
                <table className="tx-table">
                    <thead>
                        <tr>
                            <th style={{ width: 40, textAlign: 'center' }}>
                                <input type="checkbox" disabled={isReadOnly} />
                            </th>
                            <th style={{ width: 50 }}>No.</th>
                            <th>Type <span className="tx-star">*</span></th>
                            <th>Account Head <span className="tx-star">*</span></th>
                            <th style={{ textAlign: 'right', width: 120 }}>Tax Rate</th>
                            <th style={{ textAlign: 'right', width: 140 }}>Amount</th>
                            <th style={{ textAlign: 'right', width: 140 }}>Total</th>
                            <th style={{ width: 45 }}>✕</th>
                        </tr>
                    </thead>
                    <tbody>
                        {activeTaxes.length === 0 ? (
                            <tr>
                                <td colSpan="8">
                                    <div className="tx-empty-state">
                                        <svg className="tx-empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <span style={{ fontSize: '13px', fontWeight: 500, color: '#64748b' }}>No Data</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            activeTaxes.map((row, idx) => (
                                <tr key={row.id || idx}>
                                    <td style={{ textAlign: 'center' }}>
                                        <input type="checkbox" disabled={isReadOnly} />
                                    </td>
                                    <td style={{ paddingLeft: 12, color: '#64748b' }}>{idx + 1}</td>
                                    <td>
                                        <select
                                            className="tx-ti"
                                            value={row.type || ""}
                                            onChange={(e) => handleFieldChange(row.id, 'type', e.target.value)}
                                            disabled={isReadOnly}
                                        >
                                            <option value="" disabled>Select Type</option>
                                            <option value="Actual">Actual</option>
                                            <option value="On Net Total">On Net Total</option>
                                            <option value="On Previous Row Amount">On Previous Row Amount</option>
                                            <option value="On Previous Row Total">On Previous Row Total</option>
                                            <option value="On Item Quantity">On Item Quantity</option>
                                        </select>
                                    </td>
                                    <td>
                                        <SearchableSelect
                                            value={row.account_head || ""}
                                            options={allAccounts.map((acc) => {
                                                const accLabel = acc.account_name || acc.accountName || acc.name || acc.id;
                                                return { value: accLabel, label: accLabel };
                                            })}
                                            onChange={(selectedName) => {
                                                handleFieldChange(row.id, 'account_head', selectedName);
                                                const selectedAcc = allAccounts.find(a => (a.account_name || a.accountName || a.name || a.id) === selectedName);
                                                if (selectedAcc && selectedAcc.tax_rate != null) {
                                                    handleFieldChange(row.id, 'tax_rate', selectedAcc.tax_rate);
                                                }
                                            }}
                                            placeholder="Select Account..."
                                            createLabel="Account"
                                            onCreateNew={() => {
                                                setEditingRowId(row.id);
                                                setShowAccountModal(true);
                                            }}
                                            isReadOnly={isReadOnly}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            className="tx-ti num"
                                            type="number"
                                            step="any"
                                            value={row.tax_rate === 0 || row.tax_rate === "0" ? "" : (row.tax_rate ?? "")}
                                            onChange={(e) => handleFieldChange(row.id, 'tax_rate', normalizeNumericInput(e.target.value))}
                                            disabled={isReadOnly}
                                            placeholder="0"
                                        />
                                    </td>
                                    <td>
                                        <input
                                            className="tx-ti num"
                                            type="number"
                                            step="any"
                                            value={row.amount === 0 || row.amount === "0" ? "" : (row.amount ?? "")}
                                            onChange={(e) => handleFieldChange(row.id, 'amount', normalizeNumericInput(e.target.value))}
                                            onBlur={() => {
                                                if (row.amount !== "" && row.amount !== null && row.amount !== undefined && !isNaN(Number(row.amount))) {
                                                    handleFieldChange(row.id, 'amount', Number(row.amount).toFixed(2));
                                                }
                                            }}
                                            disabled={isReadOnly}
                                            placeholder="0.00"
                                        />
                                    </td>
                                    <td>
                                        <input
                                            className="tx-ti num"
                                            type="number"
                                            step="any"
                                            value={row.total === 0 || row.total === "0" ? "" : (row.total ?? "")}
                                            onChange={(e) => handleFieldChange(row.id, 'total', normalizeNumericInput(e.target.value))}
                                            onBlur={() => {
                                                if (row.total !== "" && row.total !== null && row.total !== undefined && !isNaN(Number(row.total))) {
                                                    handleFieldChange(row.id, 'total', Number(row.total).toFixed(2));
                                                }
                                            }}
                                            disabled={isReadOnly}
                                            placeholder="0.00"
                                        />
                                    </td>
                                    <td>
                                        {!isReadOnly && (
                                            <button
                                                type="button"
                                                className="del-btn"
                                                onClick={() => handleRemove(row.id)}
                                                title="Remove row"
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <polyline points="3 6 5 6 21 6"></polyline>
                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                    <line x1="10" y1="11" x2="10" y2="17"></line>
                                                    <line x1="14" y1="11" x2="14" y2="17"></line>
                                                </svg>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {!isReadOnly && (
                <div>
                    <button type="button" className="tx-btn-ghost" onClick={handleAdd}>
                        <span>Add Row</span>
                    </button>
                </div>
            )}

            {showAccountModal && (
                <AccountModal
                    isOpen={showAccountModal}
                    onClose={() => {
                        setShowAccountModal(false);
                        setEditingRowId(null);
                    }}
                    onSuccess={(newAccount) => {
                        const accName = newAccount.account_name || newAccount.accountName || newAccount.name || newAccount.id;
                        if (accName) {
                            setLocalAccounts(prev => [...prev, newAccount]);
                            handleFieldChange(editingRowId, 'account_head', accName);
                            if (newAccount.tax_rate != null) {
                                handleFieldChange(editingRowId, 'tax_rate', newAccount.tax_rate);
                            }
                        }
                        setShowAccountModal(false);
                        setEditingRowId(null);
                    }}
                />
            )}
        </div>
    );
};

export default TaxTableComponent;
