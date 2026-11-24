import React, { useState } from 'react';
import AccountModal from '../accounts/AccountModal';
import { Bold } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';

export const fetchAndApplyTaxTemplate = async (templateName, templateList, setTaxesCallback) => {
    if (!templateName || templateName === "CREATE_NEW") return;
    const tpl = templateList.find(t => (t.title || t.name || t.id) === templateName);
    if (!tpl || !tpl.id) return;
    try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`${API_BASE_URL}/sales-taxes-templates/${tpl.id}`, {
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

const SalesTaxTable = ({
    taxes: taxesProp,
    sales_taxes,
    setTaxes: setTaxesProp,
    setSalesTaxes,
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
    totalQuantity = 0,
    companyCurrency = "",
    currency = "",
    isHidden = false
}) => {
    if (isHidden) {
        return null;
    }

    const taxes = taxesProp || sales_taxes || [];
    const setTaxes = setTaxesProp || setSalesTaxes;

    const { getFieldProperty } = useDocTypeCustomization("Sales Taxes and Charges");

    const [showAccountModal, setShowAccountModal] = useState(false);
    const [editingRowId, setEditingRowId] = useState(null);
    const [localAccounts, setLocalAccounts] = useState([]);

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
        if (isReadOnly || !subtotal) return;

        let needsUpdate = false;
        let runningTotal = Number(subtotal || 0);

        const updatedTaxes = taxes.map((tax, index) => {
            if (!tax.type) {
                const roundedAmt = 0;
                const roundedTotal = 0;
                if (Number(tax.amount) !== roundedAmt || Number(tax.total) !== roundedTotal) {
                    needsUpdate = true;
                    return { ...tax, amount: roundedAmt, total: roundedTotal };
                }
                return tax;
            }

            let amt = 0;
            const rate = Number(tax.tax_rate || 0);
            const prevRow = index > 0 ? taxes[index - 1] : null;

            if (tax.type === 'On Net Total') {
                amt = (Number(subtotal) * rate) / 100;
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

            if (Number(tax.amount) !== roundedAmt || Number(tax.total) !== roundedTotal) {
                needsUpdate = true;
                return { ...tax, amount: roundedAmt, total: roundedTotal };
            }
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
        if (handleTableChange && setTaxes) {
            handleTableChange(setTaxes, id, field, actualValue);
        } else if (onTableChange) {
            onTableChange(id, field, actualValue);
        } else if (setTaxes) {
            setTaxes(prev => (Array.isArray(prev) ? prev.map(t => t.id === id ? { ...t, [field]: actualValue } : t) : []));
        }
    };

    const _onAddRow = () => {
        if (handleAddRow && setTaxes) {
            const lastRow = taxes.length > 0 ? taxes[taxes.length - 1] : emptyTax || { type: 'Actual', account_head: '', tax_rate: 0 };
            handleAddRow(setTaxes, {
                ...(emptyTax || {}),
                id: Date.now() + Math.random(),
                type: '',
                account_head: lastRow.account_head || '',
                tax_rate: lastRow.tax_rate || 0,
                amount: 0,
                total: 0
            });
        } else if (onAddRow) {
            onAddRow();
        } else if (setTaxes) {
            setTaxes(prev => {
                const prevList = Array.isArray(prev) ? prev : [];
                const lastRow = prevList.length > 0 ? prevList[prevList.length - 1] : { type: "", account_head: "", tax_rate: 0 };
                return [
                    ...prevList,
                    {
                        id: Date.now() + Math.random(),
                        type: "Actual",
                        account_head: lastRow.account_head || "",
                        tax_rate: lastRow.tax_rate || 0,
                        amount: 0,
                        total: 0
                    }
                ];
            });
        }
    };

    const _onRemoveRow = (id) => {
        if (handleRemoveRow && setTaxes) {
            handleRemoveRow(setTaxes, id);
        } else if (onRemoveRow) {
            onRemoveRow(id);
        } else if (setTaxes) {
            setTaxes(prev => (Array.isArray(prev) ? prev.filter(t => t.id !== id) : []));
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
                            {!getFieldProperty("type").hidden && (
                                <th>
                                    {getFieldProperty("type").label || "Type"}{" "}
                                    {getFieldProperty("type", { required: true }).required && <span className="so-star">*</span>}
                                </th>
                            )}
                            {!getFieldProperty("account_head").hidden && (
                                <th>
                                    {getFieldProperty("account_head").label || "Account Head"}{" "}
                                    {getFieldProperty("account_head", { required: true }).required && <span className="so-star">*</span>}
                                </th>
                            )}
                            {!getFieldProperty("tax_rate").hidden && (
                                <th style={{ textAlign: 'right' }}>
                                    {getFieldProperty("tax_rate").label || "Tax Rate"}{" "}
                                    {getFieldProperty("tax_rate").required && <span className="so-star">*</span>}
                                </th>
                            )}
                            {!getFieldProperty("amount").hidden && (
                                <th style={{ textAlign: 'right' }}>
                                    {getFieldProperty("amount").label || "Amount"} ({currency || companyCurrency || ''}){" "}
                                    {getFieldProperty("amount").required && <span className="so-star">*</span>}
                                </th>
                            )}
                            {!getFieldProperty("total").hidden && (
                                <th style={{ textAlign: 'right' }}>
                                    {getFieldProperty("total").label || "Total"} ({currency || companyCurrency || ''}){" "}
                                    {getFieldProperty("total").required && <span className="so-star">*</span>}
                                </th>
                            )}
                            <th style={{ width: 40 }}>
                                <span className="so-gear">⚙️</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {taxes.map((row, idx) => (
                            <tr key={row.id || row._id || `tax-row-${idx}`}>
                                <td style={{ textAlign: 'center' }}>
                                    <input type="checkbox" disabled={isReadOnly} />
                                </td>
                                <td style={{ paddingLeft: 12 }}>{idx + 1}</td>
                                {!getFieldProperty("type").hidden && (
                                    <td>
                                        <select
                                            className="so-ti"
                                            value={row.type || ""}
                                            onChange={(e) => _onTableChange(row.id, 'type', e.target.value)}
                                            disabled={isReadOnly || getFieldProperty("type").read_only}
                                            style={{ appearance: "auto", opacity: (isReadOnly || getFieldProperty("type").read_only) ? 0.75 : 1 }}
                                        >
                                            <option value="" disabled>Select Type</option>
                                            <option value="Actual">Actual</option>
                                            <option value="On Net Total">On Net Total</option>
                                            <option value="On Previous Row Amount">On Previous Row Amount</option>
                                            <option value="On Previous Row Total">On Previous Row Total</option>
                                            <option value="On Item Quantity">On Item Quantity</option>
                                        </select>
                                    </td>
                                )}
                                {!getFieldProperty("account_head").hidden && (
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
                                            disabled={isReadOnly || getFieldProperty("account_head").read_only}
                                            style={{ opacity: (isReadOnly || getFieldProperty("account_head").read_only) ? 0.75 : 1 }}
                                        >
                                            <option value="" disabled>Select Account</option>
                                            {(() => {
                                                const allAccounts = [...accounts, ...localAccounts];
                                                const seen = new Set();
                                                return allAccounts.filter(acc => {
                                                    const name = acc.account_name || acc.accountName || acc.name || acc.id;
                                                    if (seen.has(name)) return false;
                                                    seen.add(name);
                                                    return true;
                                                }).map((acc, aIdx) => (
                                                    <option key={`${acc.id}-${aIdx}`} value={acc.account_name || acc.accountName || acc.name || acc.id}>
                                                        {acc.account_name || acc.accountName || acc.name || acc.id}
                                                    </option>
                                                ));
                                            })()}
                                            {!isReadOnly && !getFieldProperty("account_head").read_only && (
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>
                                                    + Create a new Account
                                                </option>
                                            )}
                                        </select>
                                    </td>
                                )}
                                {!getFieldProperty("tax_rate").hidden && (
                                    <td>
                                        <input
                                            className="so-ti num"
                                            type="number"
                                            value={row.tax_rate}
                                            onFocus={(e) => e.target.select()}
                                            onChange={(e) => _onTableChange(row.id, 'tax_rate', e.target.value.replace(/^(-?)0+(?=\d)/, '$1'))}
                                            disabled={isReadOnly || getFieldProperty("tax_rate").read_only}
                                            style={{ opacity: (isReadOnly || getFieldProperty("tax_rate").read_only) ? 0.75 : 1 }}
                                        />
                                    </td>
                                )}
                                {!getFieldProperty("amount").hidden && (
                                    <td>
                                        <input
                                            className="so-ti num"
                                            type="number"
                                            value={row.amount}
                                            onFocus={(e) => e.target.select()}
                                            onChange={(e) => _onTableChange(row.id, 'amount', e.target.value.replace(/^(-?)0+(?=\d)/, '$1'))}
                                            disabled={isReadOnly || getFieldProperty("amount").read_only}
                                            style={{ opacity: (isReadOnly || getFieldProperty("amount").read_only) ? 0.75 : 1 }}
                                        />
                                    </td>
                                )}
                                {!getFieldProperty("total").hidden && (
                                    <td>
                                        <input
                                            className="so-ti num"
                                            type="number"
                                            value={row.total}
                                            onFocus={(e) => e.target.select()}
                                            onChange={(e) => _onTableChange(row.id, 'total', e.target.value.replace(/^(-?)0+(?=\d)/, '$1'))}
                                            disabled={isReadOnly || getFieldProperty("total").read_only}
                                            style={{ opacity: (isReadOnly || getFieldProperty("total").read_only) ? 0.75 : 1 }}
                                        />
                                    </td>
                                )}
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

export default SalesTaxTable;


