import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

const SO_FIELDS = [
    { label: 'ID', value: 'id' },
    { label: 'Name', value: 'series' },
    { label: 'Customer', value: 'customer' },
    { label: 'Company', value: 'company' },
    { label: 'Delivery Date', value: 'delivery_date' },
    { label: 'Order Date', value: 'current_date' },
    { label: 'Status', value: 'doc_status' },
    { label: 'Order Type', value: 'order_type' },
    { label: 'Grand Total', value: 'grand_total' },
];

const OPERATORS = [
    { label: 'Equals', value: 'equals' },
    { label: 'Not Equals', value: 'not_equals' },
    { label: 'Like', value: 'like' },
    { label: 'Not Like', value: 'not_like' },
    { label: 'In', value: 'in' },
    { label: 'Not In', value: 'not_in' },
    { label: 'Is', value: 'is' },
];

function CustomDropdown({ options, value, onChange, placeholder }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const filtered = options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()));
    const selected = options.find(o => o.value === value);

    return (
        <div ref={ref} className="so-dropdown-wrap">
            <div onClick={() => { setOpen(v => !v); setSearch(''); }} className={`so-dropdown-trigger ${open ? 'open' : ''}`}>
                <span className={selected ? 'selected-text' : 'placeholder-text'}>
                    {selected ? selected.label : placeholder || 'Select...'}
                </span>
                <ChevronDown size={14} className="dropdown-icon" />
            </div>

            {open && (
                <div className="so-dropdown-menu">
                    <div className="so-dropdown-search-wrap">
                        <input
                            autoFocus
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search..."
                            className="so-dropdown-search"
                            onClick={e => e.stopPropagation()}
                        />
                    </div>
                    <div className="so-dropdown-list">
                        {filtered.map(o => (
                            <div
                                key={o.value}
                                onClick={() => { onChange(o.value); setOpen(false); }}
                                className={`so-dropdown-item ${o.value === value ? 'selected' : ''}`}
                            >
                                {o.label}
                            </div>
                        ))}
                        {filtered.length === 0 && <div className="so-dropdown-empty">No results</div>}
                    </div>
                </div>
            )}
        </div>
    );
}

function OperatorDropdown({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const selected = OPERATORS.find(o => o.value === value);

    return (
        <div ref={ref} className="so-dropdown-wrap">
            <div onClick={() => setOpen(v => !v)} className={`so-dropdown-trigger ${open ? 'open' : ''}`}>
                <span className="selected-text">{selected?.label || 'Equals'}</span>
                <ChevronDown size={14} className="dropdown-icon" />
            </div>

            {open && (
                <div className="so-dropdown-menu">
                    {OPERATORS.map(o => (
                        <div
                            key={o.value}
                            onClick={() => { onChange(o.value); setOpen(false); }}
                            className={`so-dropdown-item ${o.value === value ? 'selected' : ''}`}
                        >
                            {o.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const SelectSalesOrderModal = ({ onClose, onSelect, defaultCompany = "" }) => {
    const navigate = useNavigate();
    const [salesOrders, setSalesOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [staticFilters, setStaticFilters] = useState({ name: '', company: '', customer: '' });
    const [filterRows, setFilterRows] = useState([]);
    const [selectedSoId, setSelectedSoId] = useState(null);
    const [fetchingItems, setFetchingItems] = useState(false);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/sales-orders/`, {
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { "Authorization": `Bearer ${token}` } : {})
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    const list = Array.isArray(data) ? data : (data.items || data.data || []);
                    setSalesOrders(list);
                    if (list.length > 0) {
                        // Pre-select first order by default like screenshot
                        setSelectedSoId(list[0].id);
                    }
                }
            } catch (err) {
                console.error("Error fetching Sales Orders:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const handleRowClick = (soId) => {
        setSelectedSoId(soId);
    };

    const handleCheckboxClick = (e, soId) => {
        e.stopPropagation();
        if (selectedSoId === soId) {
            setSelectedSoId(null);
        } else {
            setSelectedSoId(soId);
        }
    };

    const addFilterRow = () => {
        setFilterRows(prev => [...prev, { field: 'series', operator: 'equals', value: '' }]);
    };

    const updateFilterRow = (index, key, val) => {
        setFilterRows(prev => prev.map((row, i) => i === index ? { ...row, [key]: val } : row));
    };

    const removeFilterRow = (index) => {
        setFilterRows(prev => prev.filter((_, i) => i !== index));
    };

    const clearFilters = () => {
        setStaticFilters({ name: '', company: '', customer: '' });
        setFilterRows([]);
    };

    const applyDynamicFilter = (so, row) => {
        const rawVal = so[row.field];
        const fieldVal = String(rawVal ?? '').toLowerCase();
        const filterVal = row.value.toLowerCase().trim();
        if (!filterVal && row.operator !== 'is') return true;
        switch (row.operator) {
            case 'equals': return fieldVal === filterVal;
            case 'not_equals': return fieldVal !== filterVal;
            case 'like': return fieldVal.includes(filterVal);
            case 'not_like': return !fieldVal.includes(filterVal);
            case 'in': return filterVal.split(',').map(v => v.trim()).includes(fieldVal);
            case 'not_in': return !filterVal.split(',').map(v => v.trim()).includes(fieldVal);
            case 'is': return filterVal === 'set' ? !!rawVal : !rawVal;
            default: return fieldVal.includes(filterVal);
        }
    };

    const filteredOrders = salesOrders.filter(so => {
        const soName = (so.series || String(so.id) || '').toLowerCase();
        const soCompany = (so.company || defaultCompany || '').toLowerCase();
        const soCustomer = (so.customer || '').toLowerCase();

        const matchName = staticFilters.name
            ? soName.includes(staticFilters.name.toLowerCase().trim())
            : true;
        const matchCompany = staticFilters.company
            ? soCompany.includes(staticFilters.company.toLowerCase().trim())
            : true;
        const matchCustomer = staticFilters.customer
            ? soCustomer.includes(staticFilters.customer.toLowerCase().trim())
            : true;

        const matchDynamic = filterRows.every(row => applyDynamicFilter(so, row));
        return matchName && matchCompany && matchCustomer && matchDynamic;
    });

    const hasActiveFilters = Boolean(
        staticFilters.name || staticFilters.company || staticFilters.customer || filterRows.length > 0
    );

    const handleGetItems = async () => {
        if (!selectedSoId) {
            alert("Please select a Sales Order first.");
            return;
        }

        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        setFetchingItems(true);
        try {
            const res = await fetch(`${API_BASE_URL}/sales-orders/${selectedSoId}`, {
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                }
            });

            if (!res.ok) {
                throw new Error("Failed to fetch Sales Order details");
            }

            const soData = await res.json();
            const items = Array.isArray(soData.items) ? soData.items : [];

            if (items.length === 0) {
                alert("No items found in the selected Sales Order.");
                setFetchingItems(false);
                return;
            }

            onSelect({
                salesOrder: soData,
                items: items
            });
            onClose();
        } catch (err) {
            console.error(err);
            alert(err.message || "Failed to fetch items from Sales Order.");
        } finally {
            setFetchingItems(false);
        }
    };

    return (
        <div className="som-overlay" onClick={onClose}>
            <div className="som-modal" onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div className="som-header">
                    <h2>Select Sales Order</h2>
                    <button onClick={onClose} className="som-close-btn" type="button" aria-label="Close">
                        <X size={18} />
                    </button>
                </div>

                {/* Filters Section */}
                <div className="som-filters">
                    {/* Top 3 Filters: Name | Company | Customer */}
                    <div className="som-static-filters">
                        <div>
                            <label>Name</label>
                            <input
                                type="text"
                                className="som-input"
                                value={staticFilters.name}
                                onChange={e => setStaticFilters(f => ({ ...f, name: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label>Company</label>
                            <input
                                type="text"
                                className="som-input"
                                value={staticFilters.company}
                                onChange={e => setStaticFilters(f => ({ ...f, company: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label>Customer</label>
                            <input
                                type="text"
                                className="som-input"
                                value={staticFilters.customer}
                                onChange={e => setStaticFilters(f => ({ ...f, customer: e.target.value }))}
                            />
                        </div>
                    </div>

                    {/* Filter status banner */}
                    <div className="som-filter-status">
                        {hasActiveFilters ? (
                            <span>Active filters applied ({filteredOrders.length} matching)</span>
                        ) : (
                            <span>No filters selected</span>
                        )}
                    </div>

                    {/* Dynamic filter rows */}
                    {filterRows.length > 0 && (
                        <div className="som-dynamic-filters">
                            {filterRows.map((row, index) => (
                                <div key={index} className="som-dynamic-row">
                                    <CustomDropdown
                                        options={SO_FIELDS}
                                        value={row.field}
                                        onChange={val => updateFilterRow(index, 'field', val)}
                                        placeholder="Select Field"
                                    />
                                    <OperatorDropdown
                                        value={row.operator}
                                        onChange={val => updateFilterRow(index, 'operator', val)}
                                    />
                                    <input
                                        type="text"
                                        placeholder={row.operator === 'is' ? '"set" or "not set"' : row.operator === 'in' || row.operator === 'not_in' ? 'a, b, c' : ''}
                                        value={row.value}
                                        onChange={e => updateFilterRow(index, 'value', e.target.value)}
                                        className="som-input"
                                    />
                                    <button onClick={() => removeFilterRow(index)} className="som-remove-btn" type="button">
                                        <X size={15} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Action buttons: + Add a Filter | Clear Filters */}
                    <div className="som-filter-actions">
                        <button onClick={addFilterRow} className="som-add-filter-btn" type="button">
                            + Add a Filter
                        </button>
                        <button onClick={clearFilters} className="som-clear-btn" type="button">
                            Clear Filters
                        </button>
                    </div>
                </div>

                {/* Table Section */}
                <div className="som-table-container">
                    {loading ? (
                        <div className="som-loading">Loading Sales Orders...</div>
                    ) : (
                        <table className="som-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '42px', textAlign: 'center' }}>
                                        <input
                                            type="checkbox"
                                            className="som-checkbox"
                                            checked={filteredOrders.length > 0 && selectedSoId === filteredOrders[0]?.id}
                                            onChange={() => {
                                                if (selectedSoId) setSelectedSoId(null);
                                                else if (filteredOrders.length > 0) setSelectedSoId(filteredOrders[0].id);
                                            }}
                                        />
                                    </th>
                                    <th>Name</th>
                                    <th>Company</th>
                                    <th>Customer</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="som-empty-table">
                                            No Sales Orders found matching filters.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOrders.map(so => {
                                        const isSelected = selectedSoId === so.id;
                                        const displayName = so.series || so.id;
                                        const displayCompany = so.company || defaultCompany || "-";
                                        const displayCustomer = so.customer || "-";

                                        return (
                                            <tr
                                                key={so.id}
                                                className={isSelected ? "selected-row" : ""}
                                                onClick={() => handleRowClick(so.id)}
                                            >
                                                <td style={{ textAlign: 'center' }} onClick={e => handleCheckboxClick(e, so.id)}>
                                                    <input
                                                        type="checkbox"
                                                        className="som-checkbox"
                                                        checked={isSelected}
                                                        onChange={(e) => handleCheckboxClick(e, so.id)}
                                                    />
                                                </td>
                                                <td className="som-cell-name">{displayName}</td>
                                                <td className="som-cell-company">{displayCompany}</td>
                                                <td className="som-cell-customer">{displayCustomer}</td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="som-footer">
                    <div className="som-footer-actions">
                        <button
                            type="button"
                            className="som-btn-make-so"
                            onClick={() => navigate('/sales-orders/new', { state: { returnUrl: '/pick-lists/new' } })}
                        >
                            Make Sales Order
                        </button>
                        <button
                            type="button"
                            className="som-btn-get-items"
                            onClick={handleGetItems}
                            disabled={fetchingItems || !selectedSoId}
                        >
                            {fetchingItems ? "Fetching..." : "Get Items"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Embedded styles exactly matching the reference screenshot & CRM theme */}
            <style>{`
                .som-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: rgba(15, 23, 42, 0.5);
                    z-index: 10000;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    backdrop-filter: blur(1.5px);
                }
                .som-modal {
                    background: #ffffff;
                    border-radius: 12px;
                    width: 780px;
                    max-width: 95vw;
                    height: 590px;
                    max-height: 92vh;
                    display: flex;
                    flex-direction: column;
                    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2), 0 1px 3px rgba(0, 0, 0, 0.08);
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                    border: 1px solid #e2e8f0;
                    overflow: hidden;
                }
                .som-header {
                    padding: 18px 24px 16px 24px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: #ffffff;
                }
                .som-header h2 {
                    margin: 0;
                    font-size: 16px;
                    font-weight: 600;
                    color: #1e293b;
                    letter-spacing: -0.01em;
                }
                .som-close-btn {
                    background: none;
                    border: none;
                    cursor: pointer;
                    color: #64748b;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 4px;
                    border-radius: 6px;
                    transition: all 0.15s ease;
                }
                .som-close-btn:hover {
                    background: #f1f5f9;
                    color: #0f172a;
                }
                .som-filters {
                    padding: 4px 24px 14px 24px;
                    background: #ffffff;
                }
                .som-static-filters {
                    display: grid;
                    grid-template-columns: 1fr 1fr 1fr;
                    gap: 16px;
                    margin-bottom: 22px;
                }
                .som-static-filters label {
                    display: block;
                    font-size: 12.5px;
                    color: #475569;
                    margin-bottom: 6px;
                    font-weight: 500;
                }
                .som-input {
                    width: 100%;
                    height: 38px;
                    padding: 0 14px;
                    border: 1px solid #cbd5e1;
                    border-radius: 9px;
                    font-size: 13px;
                    background: #ffffff;
                    color: #1e293b;
                    outline: none;
                    box-sizing: border-box;
                    transition: border-color 0.15s ease, box-shadow 0.15s ease;
                }
                .som-input:focus {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
                }
                .som-filter-status {
                    text-align: center;
                    padding: 14px 0;
                    border-top: 1px solid #f1f5f9;
                    border-bottom: 1px solid #f1f5f9;
                    color: #94a3b8;
                    font-size: 13px;
                    margin-bottom: 12px;
                }
                .som-filter-actions {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-top: 2px;
                }
                .som-add-filter-btn {
                    background: none;
                    border: none;
                    color: #475569;
                    font-size: 13px;
                    font-weight: 500;
                    cursor: pointer;
                    padding: 4px 2px;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    transition: color 0.15s;
                }
                .som-add-filter-btn:hover {
                    color: #2563eb;
                }
                .som-clear-btn {
                    background: #f1f5f9;
                    border: 1px solid #e2e8f0;
                    padding: 6px 14px;
                    border-radius: 6px;
                    color: #475569;
                    font-size: 12.5px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }
                .som-clear-btn:hover {
                    background: #e2e8f0;
                    color: #1e293b;
                }
                .som-dynamic-filters {
                    padding: 10px 0;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .som-dynamic-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr 1fr auto;
                    gap: 10px;
                    align-items: center;
                }
                .som-remove-btn {
                    background: none;
                    border: none;
                    cursor: pointer;
                    color: #94a3b8;
                    padding: 4px;
                    border-radius: 4px;
                }
                .som-remove-btn:hover {
                    color: #ef4444;
                    background: #fee2e2;
                }
                .som-table-container {
                    flex: 1 1 auto;
                    overflow-y: auto;
                    padding: 6px 24px;
                }
                .som-loading {
                    padding: 48px;
                    text-align: center;
                    color: #64748b;
                    font-size: 13.5px;
                }
                .som-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 13px;
                }
                .som-table thead tr {
                    border-top: 1px solid #e2e8f0;
                    border-bottom: 1px solid #e2e8f0;
                }
                .som-table th {
                    padding: 10px 14px;
                    text-align: left;
                    font-size: 12.5px;
                    font-weight: 500;
                    color: #64748b;
                }
                .som-table tbody tr {
                    border-bottom: 1px solid #f1f5f9;
                    cursor: pointer;
                    transition: background-color 0.12s ease;
                }
                .som-table tbody tr:hover {
                    background-color: #f8fafc;
                }
                .som-table tbody tr.selected-row {
                    background-color: #f1f5f9;
                }
                .som-table td {
                    padding: 12px 14px;
                    color: #334155;
                }
                .som-cell-name {
                    font-weight: 500;
                    color: #1e293b;
                }
                .som-cell-company {
                    color: #475569;
                }
                .som-cell-customer {
                    color: #475569;
                }
                .som-checkbox {
                    width: 15px;
                    height: 15px;
                    cursor: pointer;
                    accent-color: #2563eb;
                    border-radius: 4px;
                }
                .som-empty-table {
                    padding: 36px;
                    text-align: center;
                    color: #94a3b8;
                    font-size: 13px;
                }
                .som-footer {
                    padding: 14px 24px;
                    display: flex;
                    justify-content: flex-end;
                    align-items: center;
                    background: #ffffff;
                    border-top: 1px solid #f1f5f9;
                }
                .som-footer-actions {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .som-btn-make-so {
                    background: #3b82f6;
                    color: #ffffff;
                    border: none;
                    border-radius: 6px;
                    padding: 8px 18px;
                    font-size: 13px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: background-color 0.15s ease;
                }
                .som-btn-make-so:hover {
                    background: #2563eb;
                }
                .som-btn-get-items {
                    background: #2563eb;
                    color: #ffffff;
                    border: none;
                    border-radius: 6px;
                    padding: 8px 22px;
                    font-size: 13px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: background-color 0.15s ease;
                }
                .som-btn-get-items:hover:not(:disabled) {
                    background: #1d4ed8;
                }
                .som-btn-get-items:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .so-dropdown-wrap {
                    position: relative;
                    width: 100%;
                }
                .so-dropdown-trigger {
                    width: 100%;
                    height: 36px;
                    padding: 0 12px;
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                    font-size: 13px;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    cursor: pointer;
                    box-sizing: border-box;
                }
                .so-dropdown-trigger.open {
                    border-color: #3b82f6;
                }
                .so-dropdown-menu {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    z-index: 10001;
                    background: #fff;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    box-shadow: 0 4px 16px rgba(0,0,0,0.12);
                    margin-top: 4px;
                    overflow: hidden;
                }
                .so-dropdown-search-wrap {
                    padding: 8px;
                }
                .so-dropdown-search {
                    width: 100%;
                    height: 30px;
                    padding: 0 10px;
                    border: 1px solid #cbd5e1;
                    border-radius: 6px;
                    font-size: 12px;
                    outline: none;
                    box-sizing: border-box;
                }
                .so-dropdown-list {
                    max-height: 180px;
                    overflow-y: auto;
                }
                .so-dropdown-item {
                    padding: 8px 12px;
                    font-size: 12.5px;
                    cursor: pointer;
                    color: #334155;
                }
                .so-dropdown-item:hover {
                    background: #f1f5f9;
                }
                .so-dropdown-item.selected {
                    background: #e2e8f0;
                }

                /* ─── DARK THEME OVERRIDES ─── */
                html[data-theme="dark"] .som-modal,
                [data-theme="dark"] .som-modal {
                    background: #111A24;
                    border-color: #263445;
                    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
                }
                html[data-theme="dark"] .som-header,
                [data-theme="dark"] .som-header {
                    background: #0D141D;
                    border-bottom: 1px solid #263445;
                }
                html[data-theme="dark"] .som-header h2,
                [data-theme="dark"] .som-header h2 {
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .som-close-btn,
                [data-theme="dark"] .som-close-btn {
                    color: #94A3B8;
                }
                html[data-theme="dark"] .som-close-btn:hover,
                [data-theme="dark"] .som-close-btn:hover {
                    background: #182330;
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .som-filters,
                [data-theme="dark"] .som-filters {
                    background: #111A24;
                }
                html[data-theme="dark"] .som-static-filters label,
                [data-theme="dark"] .som-static-filters label {
                    color: #94A3B8;
                }
                html[data-theme="dark"] .som-input,
                [data-theme="dark"] .som-input {
                    background: #182330;
                    border-color: #263445;
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .som-input:focus,
                [data-theme="dark"] .som-input:focus {
                    border-color: #00A878;
                    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.18);
                }
                html[data-theme="dark"] .som-filter-status,
                [data-theme="dark"] .som-filter-status {
                    border-top-color: #1E293B;
                    border-bottom-color: #1E293B;
                    color: #64748B;
                }
                html[data-theme="dark"] .som-add-filter-btn,
                [data-theme="dark"] .som-add-filter-btn {
                    color: #00A878;
                }
                html[data-theme="dark"] .som-clear-btn,
                [data-theme="dark"] .som-clear-btn {
                    background: #182330;
                    border-color: #263445;
                    color: #CBD5E1;
                }
                html[data-theme="dark"] .som-clear-btn:hover,
                [data-theme="dark"] .som-clear-btn:hover {
                    background: #223042;
                }
                html[data-theme="dark"] .som-table thead tr,
                [data-theme="dark"] .som-table thead tr {
                    border-top-color: #263445;
                    border-bottom-color: #263445;
                }
                html[data-theme="dark"] .som-table th,
                [data-theme="dark"] .som-table th {
                    color: #94A3B8;
                }
                html[data-theme="dark"] .som-table tbody tr,
                [data-theme="dark"] .som-table tbody tr {
                    border-bottom-color: #1A2433;
                }
                html[data-theme="dark"] .som-table tbody tr:hover,
                [data-theme="dark"] .som-table tbody tr:hover {
                    background-color: #182330;
                }
                html[data-theme="dark"] .som-checkbox,
                [data-theme="dark"] .som-checkbox {
                    accent-color: #00A878 !important;
                }
                html[data-theme="dark"] .som-table tbody tr.selected-row,
                [data-theme="dark"] .som-table tbody tr.selected-row {
                    background-color: rgba(0, 168, 120, 0.14) !important;
                }
                html[data-theme="dark"] .so-dropdown-trigger,
                [data-theme="dark"] .so-dropdown-trigger {
                    background: #182330 !important;
                    border-color: #263445 !important;
                    color: #F1F5F9 !important;
                }
                html[data-theme="dark"] .so-dropdown-trigger:hover,
                [data-theme="dark"] .so-dropdown-trigger:hover {
                    border-color: #00A878 !important;
                }
                html[data-theme="dark"] .so-dropdown-trigger.open,
                [data-theme="dark"] .so-dropdown-trigger.open {
                    border-color: #00A878 !important;
                    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.18) !important;
                }
                html[data-theme="dark"] .so-dropdown-trigger .selected-text,
                [data-theme="dark"] .so-dropdown-trigger .selected-text {
                    color: #F1F5F9 !important;
                }
                html[data-theme="dark"] .so-dropdown-trigger .placeholder-text,
                [data-theme="dark"] .so-dropdown-trigger .placeholder-text {
                    color: #64748B !important;
                }
                html[data-theme="dark"] .so-dropdown-trigger .dropdown-icon,
                [data-theme="dark"] .so-dropdown-trigger .dropdown-icon {
                    color: #94A3B8 !important;
                }
                html[data-theme="dark"] .so-dropdown-menu,
                [data-theme="dark"] .so-dropdown-menu {
                    background: #111A24 !important;
                    border-color: #263445 !important;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
                }
                html[data-theme="dark"] .so-dropdown-search-wrap,
                [data-theme="dark"] .so-dropdown-search-wrap {
                    border-bottom: 1px solid #263445 !important;
                }
                html[data-theme="dark"] .so-dropdown-search,
                [data-theme="dark"] .so-dropdown-search {
                    background: #182330 !important;
                    border-color: #263445 !important;
                    color: #F1F5F9 !important;
                }
                html[data-theme="dark"] .so-dropdown-search:focus,
                [data-theme="dark"] .so-dropdown-search:focus {
                    border-color: #00A878 !important;
                    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.18) !important;
                }
                html[data-theme="dark"] .so-dropdown-item,
                [data-theme="dark"] .so-dropdown-item {
                    color: #CBD5E1 !important;
                }
                html[data-theme="dark"] .so-dropdown-item:hover,
                [data-theme="dark"] .so-dropdown-item:hover {
                    background: #182330 !important;
                    color: #00A878 !important;
                }
                html[data-theme="dark"] .so-dropdown-item.selected,
                [data-theme="dark"] .so-dropdown-item.selected {
                    background: rgba(0, 168, 120, 0.15) !important;
                    color: #34D399 !important;
                    font-weight: 600;
                }
                html[data-theme="dark"] .so-dropdown-empty,
                [data-theme="dark"] .so-dropdown-empty {
                    color: #64748B !important;
                }
                html[data-theme="dark"] .som-remove-btn,
                [data-theme="dark"] .som-remove-btn {
                    color: #64748B !important;
                }
                html[data-theme="dark"] .som-remove-btn:hover,
                [data-theme="dark"] .som-remove-btn:hover {
                    color: #EF4444 !important;
                    background: #182330 !important;
                }
                html[data-theme="dark"] .som-cell-name,
                [data-theme="dark"] .som-cell-name {
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .som-cell-company,
                [data-theme="dark"] .som-cell-company,
                html[data-theme="dark"] .som-cell-customer,
                [data-theme="dark"] .som-cell-customer {
                    color: #CBD5E1;
                }
                html[data-theme="dark"] .som-footer,
                [data-theme="dark"] .som-footer {
                    background: #0D141D;
                    border-top-color: #263445;
                }
                html[data-theme="dark"] .som-btn-make-so,
                [data-theme="dark"] .som-btn-make-so {
                    background: #00A878;
                }
                html[data-theme="dark"] .som-btn-make-so:hover,
                [data-theme="dark"] .som-btn-make-so:hover {
                    background: #009368;
                }
                html[data-theme="dark"] .som-btn-get-items,
                [data-theme="dark"] .som-btn-get-items {
                    background: #00A878;
                    color: #ffffff;
                    border: none;
                }
                html[data-theme="dark"] .som-btn-get-items:hover:not(:disabled),
                [data-theme="dark"] .som-btn-get-items:hover:not(:disabled) {
                    background: #009368;
                }
            `}</style>
        </div>
    );
};

export default SelectSalesOrderModal;
