import React, { useState } from 'react';
import AccountModal from '../accounts/AccountModal';
import { Bold } from 'lucide-react';
import { API_BASE_URL } from '../../config';

export const fetchAndApplyTaxTemplate = async (templateName, templateList, setTaxesCallback) => {
    if (!templateName || templateName === "CREATE_NEW") return;
    const tpl = templateList.find(t => (t.title || t.name || t.id) === templateName);
    if (!tpl || !tpl.id) return;
    try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`${API_BASE_URL}/purchase-taxes-templates/${tpl.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            if (data && data.taxes) {
                let accountsList = [];
                try {
                    const accRes = await fetch(`${API_BASE_URL}/accounts`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (accRes.ok) {
                        const accData = await accRes.json();
                        if (Array.isArray(accData)) {
                            accountsList = accData;
                        } else if (accData && Array.isArray(accData.data)) {
                            accountsList = accData.data;
                        }
                    }
                } catch (e) {
                    console.error("Error fetching accounts for tax rates:", e);
                }

                setTaxesCallback(data.taxes.map(tax => {
                    let rate = Number(tax.tax_rate) || 0;

                    if (rate === 0 && tax.account_head && accountsList.length > 0) {
                        const acc = accountsList.find(a => (a.account_name || a.accountName || a.name || a.id) === tax.account_head);
                        if (acc && acc.tax_rate != null) {
                            rate = Number(acc.tax_rate);
                        }
                    }

                    return {
                        id: Date.now() + Math.random(),
                        type: tax.type || "On Net Total",
                        account_head: tax.account_head || "",
                        tax_rate: rate,
                        amount: 0,
                        total: 0
                    };
                }));
            }
        }
    } catch (err) {
        console.error("Error fetching tax template:", err);
    }
};

const styles = `
.so-wrap {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
    color: #1e293b;
}
.so-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: #475569;
    text-transform: uppercase;
    margin-bottom: 8px;
}
.so-table-wrap {
    overflow-x: auto;
    border: 1px solid #dde3ea;
    border-radius: 4px;
}
.so-table {
    width: 100%;
    border-collapse: collapse;
    background: #fff;
}
.so-table thead th {
    background: transparent;
    color: #64748b;
    font-weight: 500;
    font-size: 12.5px;
    text-align: left;
    padding: 8px 10px;
    border-bottom: 1px solid #dde3ea;
    border-right: 1px solid #eef1f5;
    white-space: nowrap;
}
.so-table thead th:last-child {
    border-right: none;
    text-align: center;
}
.so-star {
    color: #e03131;
}
.so-table tbody td {
    padding: 4px 8px;
    border-bottom: 1px solid #eef1f5;
    border-right: 1px solid #eef1f5;
    vertical-align: middle;
    height: 38px;
}
.so-table tbody td:last-child {
    border-right: none;
    text-align: center;
}
.so-table tbody tr:last-child td {
    border-bottom: none;
}
.so-table input[type="checkbox"] {
    width: 14px;
    height: 14px;
    accent-color: #099268;
    cursor: pointer;
}
.so-ti {
    width: 100%;
    border: none;
    outline: none;
    background: transparent;
    font-size: 13px;
    color: #1e293b;
    padding: 6px 4px;
    box-sizing: border-box;
}
.so-ti::placeholder {
    color: #94a3b8;
}
.so-ti:focus {
    background: #f1f5fb;
    border-radius: 3px;
}
.so-ti.num {
    text-align: right;
    border-radius: 3px;
}
select.so-ti {
    appearance: none;
    -webkit-appearance: none;
    cursor: pointer;
    color: #64748b;
    padding-right: 20px;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>");
    background-repeat: no-repeat;
    background-position: right 4px center;
    background-size: 12px;
}
select.so-ti:has(option:checked[value=""]) {
    color: #94a3b8;
}
select.so-ti option {
    background: #ffffff;
    color: #1e293b;
}
.so-type-field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 1px solid transparent;
    border-radius: 3px;
}
.so-type-field:focus-within {
    background: #f1f5fb;
}
.so-type-spin {
    display: flex;
    flex-direction: column;
    color: #94a3b8;
    flex-shrink: 0;
    margin-right: 6px;
}
.so-type-spin svg {
    width: 12px;
    height: 12px;
}
.del-btn {
    border: none;
    background: transparent;
    color: #94a3b8;
    cursor: pointer;
    font-size: 14px;
    line-height: 1;
    padding: 4px;
    border-radius: 3px;
}
.del-btn:hover {
    color: #e03131;
    background: #fef2f2;
}
.so-btn-ghost {
    border: 1px dashed #cbd5e1;
    background: #fff;
    color: #475569;
    font-size: 12.5px;
    padding: 6px 14px;
    border-radius: 4px;
    cursor: pointer;
    margin-top: 10px;
}
.so-btn-ghost:hover {
    background: #f8fafc;
    border-color: #94a3b8;
}
.so-totals-panel {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
    margin-top: 10px;
    min-width: 240px;
}
.so-sum-label {
    font-size: 12.5px;
    color: #475569;
}
.so-sum-input {
    width: 100%;
    text-align: right;
    padding: 6px 10px;
    border: 1px solid #dde3ea;
    border-radius: 3px;
    background: #f8fafc;
    color: #1e293b;
    font-size: 13px;
    box-sizing: border-box;
}
.so-gear {
    color: #94a3b8;
}
`;

const PurchaseTaxTable = ({
    taxes = [],
    setTaxes,
    accounts = [],
    navigate,
    handleTableChange,
    handleAddRow,
    handleRemoveRow,
    onTableChange,
    onAddRow,
    onRemoveRow,
    emptyTax,
    totalTaxes = 0,
    isReadOnly = false,
    subtotal = 0,
    totalQuantity = 0
}) => {
    const [showAccountModal, setShowAccountModal] = useState(false);
    const [editingRowId, setEditingRowId] = useState(null);
    const [localAccounts, setLocalAccounts] = useState([]);
    const [focusedCell, setFocusedCell] = useState(null);

    React.useEffect(() => {
        if (accounts.length === 0 && localAccounts.length === 0) {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            if (!token) return;
            fetch(`${API_BASE_URL}/accounts`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.ok ? res.json() : [])
                .then(data => {
                    if (Array.isArray(data)) {
                        setLocalAccounts(data);
                    } else if (data && Array.isArray(data.data)) {
                        setLocalAccounts(data.data);
                    }
                })
                .catch(err => console.error("Error fetching accounts:", err));
        }
    }, [accounts.length]);

    React.useEffect(() => {
        if (isReadOnly) return;

        let needsUpdate = false;
        let runningTotal = Number(subtotal || 0);
        const computedRows = [];

        const updatedTaxes = taxes.map((tax, index) => {
            if (!tax.type) {
                const roundedAmt = 0;
                const roundedTotal = Number(runningTotal.toFixed(2));
                if (Number(tax.amount || 0) !== roundedAmt || Number(tax.total || 0) !== roundedTotal) {
                    needsUpdate = true;
                    const nextRow = { ...tax, amount: roundedAmt, total: roundedTotal };
                    computedRows.push(nextRow);
                    return nextRow;
                }
                computedRows.push(tax);
                return tax;
            }

            let amt = 0;
            const rate = Number(tax.tax_rate || 0);
            const prevRow = index > 0 ? computedRows[index - 1] : null;

            if (tax.type === 'On Net Total') {
                amt = (Number(subtotal || 0) * rate) / 100;
            } else if (tax.type === 'Actual') {
                amt = Number(tax.amount || 0);
            } else if (tax.type === 'On Previous Row Amount') {
                const prevAmount = prevRow ? Number(prevRow.amount || 0) : 0;
                amt = (prevAmount * rate) / 100;
            } else if (tax.type === 'On Previous Row Total') {
                const prevTotal = prevRow ? Number(prevRow.total || 0) : 0;
                amt = (prevTotal * rate) / 100;
            } else if (tax.type === 'On Item Quantity') {
                amt = Number(totalQuantity || 0) * rate;
            } else {
                amt = Number(tax.amount || 0);
            }

            runningTotal += amt;

            const roundedAmt = Number(amt.toFixed(2));
            const roundedTotal = Number(runningTotal.toFixed(2));

            if (Number(tax.amount || 0) !== roundedAmt || Number(tax.total || 0) !== roundedTotal) {
                needsUpdate = true;
                const nextRow = { ...tax, amount: roundedAmt, total: roundedTotal };
                computedRows.push(nextRow);
                return nextRow;
            }
            computedRows.push(tax);
            return tax;
        });

        if (needsUpdate) {
            if (setTaxes) {
                setTaxes(updatedTaxes);
            } else if (handleTableChange) {
                updatedTaxes.forEach(tax => {
                    const originalTax = taxes.find(t => t.id === tax.id);
                    if (originalTax && (originalTax.amount !== tax.amount || originalTax.total !== tax.total)) {
                        handleTableChange(setTaxes, tax.id, 'amount', tax.amount);
                        handleTableChange(setTaxes, tax.id, 'total', tax.total);
                    }
                });
            } else if (onTableChange) {
                updatedTaxes.forEach(tax => {
                    const originalTax = taxes.find(t => t.id === tax.id);
                    if (originalTax && (originalTax.amount !== tax.amount || originalTax.total !== tax.total)) {
                        onTableChange(tax.id, 'amount', tax.amount);
                        onTableChange(tax.id, 'total', tax.total);
                    }
                });
            }
        }
    }, [taxes, subtotal, totalQuantity, isReadOnly]);

    const _onTableChange = (id, field, value) => {
        let actualValue = value;
        // The useEffect will handle cascading recalculations automatically when taxes array is updated.
        // So we just need to pass the raw value change to the parent.
        if (setTaxes) {
            if (handleTableChange) {
                handleTableChange(setTaxes, id, field, actualValue);
            } else {
                setTaxes(prev => prev.map(row => (row.id === id ? { ...row, [field]: actualValue } : row)));
            }
        } else if (onTableChange) {
            onTableChange(id, field, actualValue);
        }
    };

    const _onAddRow = () => {
        if (setTaxes) {
            const lastRow = taxes.length > 0 ? taxes[taxes.length - 1] : emptyTax || { type: 'Actual', account_head: '', tax_rate: 0 };
            const newRow = {
                ...(emptyTax || {}),
                id: Date.now() + Math.random(),
                type: '',
                account_head: lastRow.account_head || '',
                tax_rate: lastRow.tax_rate || 0,
                amount: 0,
                total: 0
            };
            if (handleAddRow) {
                handleAddRow(setTaxes, newRow);
            } else {
                setTaxes(prev => [...prev, newRow]);
            }
        } else if (onAddRow) {
            onAddRow();
        }
    };

    const _onRemoveRow = (id) => {
        if (setTaxes) {
            if (handleRemoveRow) {
                handleRemoveRow(setTaxes, id);
            } else {
                setTaxes(prev => prev.filter(t => t.id !== id));
            }
        } else if (onRemoveRow) {
            onRemoveRow(id);
        }
    };

    return (
        <div className="so-wrap" style={{ margin: 0, padding: 0 }}>
            <style>{styles}</style>

            <div className="so-table-wrap">
                <table className="so-table">
                    <thead>
                        <tr>
                            <th style={{ width: 40, textAlign: 'center' }}>
                                <input type="checkbox" disabled={isReadOnly} />
                            </th>
                            <th style={{ width: 50 }}>No.</th>
                            <th>Type <span className="so-star">*</span></th>
                            <th>Account Head <span className="so-star">*</span></th>
                            <th style={{ textAlign: 'right' }}>Tax Rate</th>
                            <th style={{ textAlign: 'right' }}>Amount</th>
                            <th style={{ textAlign: 'right' }}>Total</th>
                            <th style={{ width: 40 }}>
                                <span className="so-gear">⚙️</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {taxes.map((row, idx) => (
                            <tr key={row.id}>
                                <td style={{ textAlign: 'center' }}>
                                    <input type="checkbox" disabled={isReadOnly} />
                                </td>
                                <td style={{ paddingLeft: 12 }}>{idx + 1}</td>
                                <td>
                                    <select
                                        className="so-ti"
                                        value={row.type || ""}
                                        onChange={(e) => _onTableChange(row.id, 'type', e.target.value)}
                                        disabled={isReadOnly}
                                        style={{ appearance: "auto" }}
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
                                    <select
                                        className="so-ti"
                                        value={row.account_head || ""}
                                        onChange={(e) => {
                                            if (e.target.value === "CREATE_NEW") {
                                                setEditingRowId(row.id);
                                                setShowAccountModal(true);
                                            } else {
                                                const selectedName = e.target.value;
                                                _onTableChange(row.id, 'account_head', selectedName);
                                                const allAccounts = [...accounts, ...localAccounts];
                                                const selectedAcc = allAccounts.find(a => (a.account_name || a.accountName || a.name || a.id) === selectedName);
                                                if (selectedAcc && selectedAcc.tax_rate != null) {
                                                    _onTableChange(row.id, 'tax_rate', selectedAcc.tax_rate);
                                                }
                                            }
                                        }}
                                        disabled={isReadOnly}
                                    >
                                        <option value="" disabled>Select Account</option>
                                        {[...accounts, ...localAccounts].map((acc, aIdx) => (
                                            <option key={acc.id || aIdx} value={acc.account_name || acc.accountName || acc.name || acc.id}>
                                                {acc.account_name || acc.accountName || acc.name || acc.id}
                                            </option>
                                        ))}
                                        {!isReadOnly && (
                                            <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>
                                                + Create a new Account
                                            </option>
                                        )}
                                    </select>
                                </td>
                                <td>
                                    <input
                                        className="so-ti num"
                                        type="number"
                                        value={row.tax_rate}
                                        placeholder="0"
                                        onFocus={() => {
                                            if (row.tax_rate === 0 || row.tax_rate === "0") {
                                                _onTableChange(row.id, 'tax_rate', '');
                                            }
                                        }}
                                        onBlur={() => {
                                            if (row.tax_rate === '' || row.tax_rate === null || row.tax_rate === undefined) {
                                                _onTableChange(row.id, 'tax_rate', 0);
                                            }
                                        }}
                                        onChange={(e) => _onTableChange(row.id, 'tax_rate', e.target.value)}
                                        disabled={isReadOnly}
                                    />
                                </td>
                                <td>
                                    <input
                                        className="so-ti num"
                                        type={focusedCell?.id === row.id && focusedCell?.field === 'amount' ? "number" : "text"}
                                        step="0.01"
                                        value={
                                            focusedCell?.id === row.id && focusedCell?.field === 'amount'
                                                ? (row.amount ?? '')
                                                : Number(row.amount || 0).toFixed(2)
                                        }
                                        placeholder="0.00"
                                        readOnly={isReadOnly || row.type !== 'Actual'}
                                        onFocus={() => {
                                            if (isReadOnly || row.type !== 'Actual') return;
                                            setFocusedCell({ id: row.id, field: 'amount' });
                                            if (Number(row.amount || 0) === 0) {
                                                _onTableChange(row.id, 'amount', '');
                                            }
                                        }}
                                        onBlur={() => {
                                            setFocusedCell(null);
                                            const num = parseFloat(row.amount);
                                            _onTableChange(row.id, 'amount', Number.isFinite(num) ? Number(num.toFixed(2)) : 0);
                                        }}
                                        onChange={(e) => _onTableChange(row.id, 'amount', e.target.value)}
                                        disabled={isReadOnly}
                                        style={row.type !== 'Actual' ? { color: '#64748b', cursor: 'default' } : undefined}
                                    />
                                </td>
                                <td>
                                    <input
                                        className="so-ti num"
                                        type="text"
                                        value={Number(row.total || 0).toFixed(2)}
                                        placeholder="0.00"
                                        readOnly
                                        tabIndex={-1}
                                        disabled={isReadOnly}
                                        style={{ color: '#0f172a', fontWeight: 500, cursor: 'default' }}
                                    />
                                </td>
                                <td>
                                    {!isReadOnly && (
                                        <button type="button" className="del-btn" onClick={() => _onRemoveRow(row.id)}>✕</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                {!isReadOnly ? (
                    <button type="button" className="so-btn-ghost" onClick={() => _onAddRow()}>Add Row</button>
                ) : <div />}
            </div>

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
                            _onTableChange(editingRowId, 'account_head', accName);
                            if (newAccount.tax_rate != null) {
                                _onTableChange(editingRowId, 'tax_rate', newAccount.tax_rate);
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

export default PurchaseTaxTable;


