import React, { useState } from 'react';
import { Settings, FileText } from 'lucide-react';

const styles = `
.so-wrap {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
    color: #1e293b;
    margin-bottom: 20px;
}
.so-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: #475569;
    text-transform: capitalize;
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
    background: #f8fafc;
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
    border-radius: 4px;
    border: 1px solid #cbd5e1;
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
.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    color: #94a3b8;
}
.empty-state svg {
    width: 32px;
    height: 32px;
    margin-bottom: 8px;
    opacity: 0.5;
}
.so-btn-ghost {
    border: 1px solid #cbd5e1;
    background: #fff;
    color: #475569;
    font-size: 12.5px;
    padding: 6px 14px;
    border-radius: 4px;
    cursor: pointer;
    margin-top: 10px;
    font-weight: 500;
}
.so-btn-ghost:hover {
    background: #f8fafc;
    border-color: #94a3b8;
}
.so-gear {
    color: #94a3b8;
    width: 14px;
    height: 14px;
}
`;

const AdvanceTable = ({
    advances = [],
    setAdvances,
    onAddRow,
    onRemoveRow,
    onTableChange,
    readOnly = false
}) => {
    const [focusedCell, setFocusedCell] = useState(null);

    const getAmountValue = (row, field) => {
        const val = row[field];
        if (focusedCell?.id === row.id && focusedCell?.field === field) {
            return val === 0 || val === "0" || val === "0.00" ? "" : (val ?? "");
        }
        if (val === "" || val === null || val === undefined) return "";
        const num = Number(val);
        return Number.isFinite(num) ? num.toFixed(2) : val;
    };

    const renderAmountInput = (row, field) => (
        <input
            type="text"
            inputMode="decimal"
            className="so-ti num"
            placeholder="0.00"
            value={getAmountValue(row, field)}
            onFocus={() => {
                if (readOnly) return;
                setFocusedCell({ id: row.id, field });
                if (row[field] === 0 || row[field] === "0" || row[field] === "0.00") {
                    handleChange(row.id, field, "");
                }
            }}
            onChange={(e) => handleChange(row.id, field, e.target.value)}
            onBlur={() => {
                setFocusedCell(null);
                if (readOnly) return;
                const num = Number(row[field]);
                handleChange(row.id, field, row[field] !== "" && Number.isFinite(num) ? num.toFixed(2) : "0.00");
            }}
            readOnly={readOnly}
        />
    );

    const handleAddRow = () => {
        if (readOnly) return;
        if (onAddRow) {
            onAddRow();
        } else if (setAdvances) {
            setAdvances([
                ...advances,
                {
                    id: Date.now() + Math.random(),
                    selected: false,
                    reference_name: "",
                    remarks: "",
                    advance_amount: 0,
                    allocated_amount: 0,
                    difference_posting_date: ""
                }
            ]);
        }
    };

    const handleChange = (id, field, value) => {
        if (readOnly) return;
        if (onTableChange) {
            onTableChange(id, field, value);
        } else if (setAdvances) {
            setAdvances(advances.map(row => row.id === id ? { ...row, [field]: value } : row));
        }
    };

    const handleSelectAll = (e) => {
        if (readOnly) return;
        const checked = e.target.checked;
        if (setAdvances) {
            setAdvances(advances.map(row => ({ ...row, selected: checked })));
        }
    };

    const allSelected = advances.length > 0 && advances.every(row => row.selected);

    return (
        <div className="so-wrap">
            <style>{styles}</style>
            <div className="so-title">Advances</div>
            <div className="so-table-wrap">
                <table className="so-table">
                    <thead>
                        <tr>
                            <th style={{ width: '40px', textAlign: 'center' }}>
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={handleSelectAll}
                                    disabled={readOnly}
                                />
                            </th>
                            <th style={{ width: '50px', textAlign: 'center' }}>No.</th>
                            <th style={{ width: '20%' }}>Reference Name</th>
                            <th style={{ width: '20%' }}>Remarks</th>
                            <th style={{ width: '15%', textAlign: 'right' }}>Advance Amount</th>
                            <th style={{ width: '15%', textAlign: 'right' }}>Allocated Amount</th>
                            <th style={{ width: '15%' }}>Difference Posting Date</th>
                            <th style={{ width: '40px', textAlign: 'center' }}>
                                <Settings className="so-gear" />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {advances.length === 0 ? (
                            <tr>
                                <td colSpan="8">
                                    <div className="empty-state">
                                        <FileText />
                                        <span>No Data</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            advances.map((row, index) => (
                                <tr key={row.id}>
                                    <td style={{ textAlign: 'center' }}>
                                        <input
                                            type="checkbox"
                                            checked={row.selected || false}
                                            onChange={(e) => handleChange(row.id, 'selected', e.target.checked)}
                                            disabled={readOnly}
                                        />
                                    </td>
                                    <td style={{ textAlign: 'center', color: '#64748b' }}>{index + 1}</td>
                                    <td>
                                        <input
                                            type="text"
                                            className="so-ti"
                                            value={row.reference_name}
                                            onChange={(e) => handleChange(row.id, 'reference_name', e.target.value)}
                                            readOnly={readOnly}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="text"
                                            className="so-ti"
                                            value={row.remarks}
                                            onChange={(e) => handleChange(row.id, 'remarks', e.target.value)}
                                            readOnly={readOnly}
                                        />
                                    </td>
                                    <td>
                                        {renderAmountInput(row, 'advance_amount')}
                                    </td>
                                    <td>
                                        {renderAmountInput(row, 'allocated_amount')}
                                    </td>
                                    <td>
                                        <input
                                            type="date"
                                            className="so-ti"
                                            value={row.difference_posting_date}
                                            onChange={(e) => handleChange(row.id, 'difference_posting_date', e.target.value)}
                                            readOnly={readOnly}
                                        />
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <Settings className="so-gear" style={{ opacity: 0.5 }} />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {!readOnly && (
                <button type="button" className="so-btn-ghost" onClick={handleAddRow}>
                    Add Row
                </button>
            )}
        </div>
    );
};

export default AdvanceTable;

