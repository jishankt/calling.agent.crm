import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

const SO_FIELDS = [
    { label: 'ID', value: 'id' },
    { label: 'Name', value: 'series' },
    { label: 'Customer', value: 'customer' },
    { label: 'Delivery Date', value: 'delivery_date' },
    { label: 'Order Date', value: 'current_date' },
    { label: 'Status', value: 'doc_status' },
    { label: 'Order Type', value: 'order_type' },
    { label: 'Currency', value: 'currency' },
    { label: 'Price List', value: 'price_list' },
    { label: 'Company', value: 'company' },
    { label: 'Project', value: 'project' },
    { label: 'Cost Center', value: 'cost_center' },
    { label: 'Campaign', value: 'campaign' },
    { label: 'Source', value: 'source' },
    { label: 'Tags', value: 'tags' },
    { label: 'Sales Partner', value: 'sales_partner' },
    { label: 'Assigned To', value: 'assigned_to' },
    { label: 'Mode of Payment', value: 'mode_of_payment' },
    { label: 'Tax Category', value: 'tax_category' },
    { label: 'Payment Terms', value: 'payment_terms' },
    { label: 'Delivery Terms', value: 'delivery_terms' },
    { label: 'Customer GSTIN', value: 'customer_gstin' },
    { label: 'Grand Total', value: 'grand_total' },
    { label: 'Net Total', value: 'net_total' },
    { label: 'Subtotal', value: 'subtotal' },
    { label: 'Total Taxes', value: 'total_taxes' },
    { label: 'Commission Rate', value: 'commission_rate' },
    { label: 'Coupon Code', value: 'coupon_code' },
    { label: 'Letter Head', value: 'letter_head' },
    { label: 'Amended From', value: 'amended_from' },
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

// Custom dropdown component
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

// Operator dropdown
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

const SelectSalesOrderModal = ({ onClose, onSelect }) => {
    const navigate = useNavigate();
    const [salesOrders, setSalesOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [staticFilters, setStaticFilters] = useState({ name: '', customer: '', delivery_date: '' });
    const [filterRows, setFilterRows] = useState([]);
    const [selectedSoIds, setSelectedSoIds] = useState(new Set());

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/sales-orders/`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setSalesOrders(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error("Error fetching Sales Orders:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const handleCheckboxChange = (soId) => {
        setSelectedSoIds(prev => {
            const next = new Set(prev);
            if (next.has(soId)) next.delete(soId);
            else next.add(soId);
            return next;
        });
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
        setStaticFilters({ name: '', customer: '', delivery_date: '' });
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
        const matchName = staticFilters.name
            ? (so.series || String(so.id) || '').toLowerCase().includes(staticFilters.name.toLowerCase()) : true;
        const matchCustomer = staticFilters.customer
            ? (so.customer || '').toLowerCase().includes(staticFilters.customer.toLowerCase()) : true;
        const matchDate = staticFilters.delivery_date
            ? (so.delivery_date || '').includes(staticFilters.delivery_date) : true;
        const matchDynamic = filterRows.every(row => applyDynamicFilter(so, row));
        return matchName && matchCustomer && matchDate && matchDynamic;
    });

    const handleGetItems = async () => {
        if (selectedSoIds.size === 0) return alert("Please select a Sales Order first.");
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        let allItems = [];
        let selectedSo = null;
        try {
            for (const soId of selectedSoIds) {
                const res = await fetch(`${API_BASE_URL}/sales-orders/${soId}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) {
                    const soData = await res.json();
                    if (!selectedSo) selectedSo = soData;
                    if (soData.items && Array.isArray(soData.items)) {
                        const mappedItems = soData.items.map(item => ({
                            item_code: item.item_code,
                            required_by: soData.delivery_date || soData.closing_date || '',
                            quantity: item.qty || item.quantity || 1,
                            source_warehouse: soData.set_warehouse || '',
                            target_warehouse: '',
                            uom: item.uom || item.stock_uom || "Nos",
                            customer: soData.customer || '',
                            sales_order: soData.series || soData.id,
                            sales_order_item: item.id
                        }));
                        allItems = [...allItems, ...mappedItems];
                    }
                }
            }
            if (allItems.length === 0) { alert("No items found in the selected Sales Order(s)."); return; }
            onSelect({ items: allItems, sourceData: selectedSo });
        } catch (err) {
            console.error(err);
            alert("Failed to fetch Sales Order details.");
        }
    };

    return (
        <div className="som-overlay">
            <div className="som-modal">

                {/* Header */}
                <div className="som-header">
                    <h2>Select Sales Order</h2>
                    <button onClick={onClose} className="som-close-btn"><X size={18} /></button>
                </div>

                {/* Filters */}
                <div className="som-filters">

                    {/* Static: Name | Customer | Delivery Date */}
                    <div className="som-static-filters">
                        <div>
                            <label>Name</label>
                            <input type="text" className="som-input" value={staticFilters.name} onChange={e => setStaticFilters(f => ({ ...f, name: e.target.value }))} />
                        </div>
                        <div>
                            <label>Customer</label>
                            <input type="text" className="som-input" value={staticFilters.customer} onChange={e => setStaticFilters(f => ({ ...f, customer: e.target.value }))} />
                        </div>
                        <div>
                            <label>Delivery Date</label>
                            <input type="date" className="som-input" value={staticFilters.delivery_date} onChange={e => setStaticFilters(f => ({ ...f, delivery_date: e.target.value }))} />
                        </div>
                    </div>

                    {/* Dynamic rows */}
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
                                    <button onClick={() => removeFilterRow(index)} className="som-remove-btn">
                                        <X size={15} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Add / Clear */}
                    <div className={`som-filter-actions ${filterRows.length > 0 ? 'has-dynamic' : ''}`}>
                        <button onClick={addFilterRow} className="som-add-filter-btn">
                            + Add a Filter
                        </button>
                        <button onClick={clearFilters} className="som-clear-btn">
                            Clear Filters
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="som-table-container">
                    {loading ? (
                        <div className="som-loading">Loading...</div>
                    ) : (
                        <table className="som-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '40px' }}>
                                        <input type="checkbox" onChange={(e) => {
                                            if (e.target.checked) setSelectedSoIds(new Set(filteredOrders.map(so => so.id)));
                                            else setSelectedSoIds(new Set());
                                        }} />
                                    </th>
                                    <th>Name</th>
                                    <th>Customer</th>
                                    <th>Delivery Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.length === 0 ? (
                                    <tr><td colSpan="4" className="som-empty-table">No Sales Orders found.</td></tr>
                                ) : filteredOrders.map(so => (
                                    <tr key={so.id} onClick={() => handleCheckboxChange(so.id)}>
                                        <td onClick={e => e.stopPropagation()}>
                                            <input type="checkbox" checked={selectedSoIds.has(so.id)} onChange={() => handleCheckboxChange(so.id)} />
                                        </td>
                                        <td className="som-cell-name">{so.series || so.id}</td>
                                        <td className="som-cell-light">{so.customer || so.company || '-'}</td>
                                        <td className="som-cell-light">{so.delivery_date || so.closing_date || so.current_date || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Footer */}
                <div className="som-footer">
                    <div className="som-footer-actions">
                        <button className="som-btn-make-so" onClick={() => navigate('/sales-orders/new')}>
                            Make Sales Order
                        </button>
                        <button className="som-btn-get-items" onClick={handleGetItems}>
                            Get Items
                        </button>
                    </div>
                </div>
            </div>

            {/* Styles */}
            <style>{`
        .som-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(0,0,0,0.5); z-index: 1000; display: flex; justify-content: center; align-items: center; }
        .som-modal { background: #fff; border-radius: 10px; width: 840px; max-width: 96%; max-height: 90vh; display: flex; flex-direction: column; box-shadow: 0 8px 30px rgba(0,0,0,0.18); font-family: 'DM Sans', sans-serif; }
        .som-header { padding: 16px 22px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
        .som-header h2 { margin: 0; font-size: 17px; font-weight: 600; color: #0f172a; }
        .som-close-btn { background: none; border: none; cursor: pointer; color: #64748b; display: flex; align-items: center; padding: 4px; border-radius: 4px; transition: background 0.15s; }
        .som-close-btn:hover { background: #f1f5f9; color: #1e293b; }
        .som-filters { padding: 16px 22px; border-bottom: 1px solid #e2e8f0; }
        .som-static-filters { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; margin-bottom: 12px; }
        .som-static-filters label { display: block; font-size: 12px; color: #64748b; margin-bottom: 5px; font-weight: 500; }
        .som-input { width: 100%; height: 36px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13px; background: #fff; color: #334155; outline: none; box-sizing: border-box; transition: border-color 0.15s; }
        .som-input:focus { border-color: #3b82f6; }
        .som-dynamic-filters { border-top: 1px solid #f1f5f9; padding-top: 12px; margin-bottom: 10px; display: flex; flex-direction: column; gap: 10px; }
        .som-dynamic-row { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 10px; align-items: center; }
        .som-remove-btn { background: none; border: none; cursor: pointer; color: #94a3b8; display: flex; align-items: center; padding: 4px; border-radius: 4px; transition: background 0.15s; }
        .som-remove-btn:hover { background: #f1f5f9; color: #ef4444; }
        .som-filter-actions { display: flex; justify-content: space-between; align-items: center; }
        .som-filter-actions.has-dynamic { border-top: 1px solid #f1f5f9; padding-top: 10px; }
        .som-add-filter-btn { background: none; border: none; color: #3b82f6; font-size: 13px; font-weight: 500; cursor: pointer; padding: 0; }
        .som-clear-btn { background: #f1f5f9; border: none; padding: 6px 14px; border-radius: 6px; color: #475569; font-size: 13px; font-weight: 500; cursor: pointer; transition: background 0.15s; }
        .som-clear-btn:hover { background: #e2e8f0; }
        
        .som-table-container { flex: 1; overflow-y: auto; padding: 0 22px; }
        .som-loading { padding: 40px; text-align: center; color: #64748b; font-size: 13px; }
        .som-table { width: 100%; border-collapse: collapse; margin-top: 14px; }
        .som-table th { padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: left; font-size: 13px; color: #64748b; font-weight: 500; }
        .som-empty-table { padding: 20px; text-align: center; color: #64748b; font-size: 13px; }
        .som-table tr { border-bottom: 1px solid #f1f5f9; cursor: pointer; transition: background 0.1s; }
        .som-table tr:hover { background: #f8fafc; }
        .som-table td { padding: 10px; }
        .som-cell-name { font-size: 13px; color: #334155; }
        .som-cell-light { font-size: 13px; color: #64748b; }
        
        .som-footer { padding: 14px 22px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; align-items: center; background: #f8fafc; border-bottom-left-radius: 10px; border-bottom-right-radius: 10px; }
        .som-footer-actions { display: flex; gap: 10px; }
        .som-btn-make-so { background: #3b82f6; border: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; color: #ffffff; cursor: pointer; transition: background-color 0.2s; }
        .som-btn-make-so:hover { background: #2563eb; }
        .som-btn-get-items { background: #0f172a; border: none; padding: 8px 24px; border-radius: 6px; font-size: 13px; font-weight: 600; color: #ffffff; cursor: pointer; transition: background-color 0.2s; }
        .som-btn-get-items:hover { background: #334155; }
        
        .so-dropdown-wrap { position: relative; width: 100%; }
        .so-dropdown-trigger { width: 100%; height: 36px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13px; background: #fff; display: flex; align-items: center; justify-content: space-between; cursor: pointer; box-sizing: border-box; transition: border-color 0.15s, background 0.15s; }
        .so-dropdown-trigger.open { background: #eff6ff; border: 1.5px solid #93c5fd; }
        .selected-text { color: #334155; font-size: 13px; }
        .placeholder-text { color: #94a3b8; font-size: 13px; }
        .dropdown-icon { color: #94a3b8; flex-shrink: 0; }
        .so-dropdown-menu { position: absolute; top: 100%; left: 0; right: 0; z-index: 9999; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.12); margin-top: 4px; overflow: hidden; }
        .so-dropdown-search-wrap { padding: 8px; }
        .so-dropdown-search { width: 100%; height: 30px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; background: #f8fafc; outline: none; box-sizing: border-box; }
        .so-dropdown-search:focus { border-color: #3b82f6; }
        .so-dropdown-list { max-height: 200px; overflow-y: auto; }
        .so-dropdown-item { padding: 9px 14px; font-size: 13px; cursor: pointer; color: #334155; background: transparent; transition: background 0.15s; }
        .so-dropdown-item.selected { background: #e2e8f0; }
        .so-dropdown-item:hover { background: #f1f5f9; }
        .so-dropdown-item.selected:hover { background: #cbd5e1; }
        .so-dropdown-empty { padding: 10px 14px; font-size: 13px; color: #94a3b8; }
        
        /* ── DARK THEME ── */
        html[data-theme="dark"] .som-overlay, [data-theme="dark"] .som-overlay { background-color: rgba(0,0,0,0.6); }
        html[data-theme="dark"] .som-modal, [data-theme="dark"] .som-modal { background: #111A24; box-shadow: 0 4px 32px rgba(0,0,0,0.5); }
        html[data-theme="dark"] .som-header, [data-theme="dark"] .som-header { border-bottom-color: #263445; background: #0D141D; border-top-left-radius: 10px; border-top-right-radius: 10px; }
        html[data-theme="dark"] .som-header h2, [data-theme="dark"] .som-header h2 { color: #F1F5F9; }
        html[data-theme="dark"] .som-close-btn, [data-theme="dark"] .som-close-btn { color: #94A3B8; }
        html[data-theme="dark"] .som-close-btn:hover, [data-theme="dark"] .som-close-btn:hover { background: #182330; color: #F1F5F9; }
        html[data-theme="dark"] .som-filters, [data-theme="dark"] .som-filters { border-bottom-color: #263445; }
        html[data-theme="dark"] .som-static-filters label, [data-theme="dark"] .som-static-filters label { color: #94A3B8; }
        html[data-theme="dark"] .som-input, [data-theme="dark"] .som-input { background: #182330; border-color: #263445; color: #F1F5F9; }
        html[data-theme="dark"] .som-input:focus, [data-theme="dark"] .som-input:focus { border-color: #3b82f6; }
        html[data-theme="dark"] .som-input::-webkit-calendar-picker-indicator { filter: invert(0.8); cursor: pointer; }
        html[data-theme="dark"] .som-dynamic-filters, [data-theme="dark"] .som-dynamic-filters { border-top-color: #263445; }
        html[data-theme="dark"] .som-remove-btn:hover, [data-theme="dark"] .som-remove-btn:hover { background: #182330; color: #f87171; }
        html[data-theme="dark"] .som-filter-actions.has-dynamic, [data-theme="dark"] .som-filter-actions.has-dynamic { border-top-color: #263445; }
        html[data-theme="dark"] .som-clear-btn, [data-theme="dark"] .som-clear-btn { background: #182330; color: #CBD5E1; }
        html[data-theme="dark"] .som-clear-btn:hover, [data-theme="dark"] .som-clear-btn:hover { background: #223042; }
        
        html[data-theme="dark"] .som-table th, [data-theme="dark"] .som-table th { color: #94A3B8; border-bottom-color: #263445; }
        html[data-theme="dark"] .som-table tr, [data-theme="dark"] .som-table tr { border-bottom-color: #1E293B; }
        html[data-theme="dark"] .som-table tr:hover, [data-theme="dark"] .som-table tr:hover { background: #182330; }
        html[data-theme="dark"] .som-cell-name, [data-theme="dark"] .som-cell-name { color: #F1F5F9; }
        html[data-theme="dark"] .som-cell-light, [data-theme="dark"] .som-cell-light { color: #94A3B8; }
        html[data-theme="dark"] .som-empty-table, [data-theme="dark"] .som-empty-table { color: #64748B; }
        html[data-theme="dark"] .som-loading, [data-theme="dark"] .som-loading { color: #64748B; }
        
        html[data-theme="dark"] .som-footer, [data-theme="dark"] .som-footer { background: #0D141D; border-top-color: #263445; }
        html[data-theme="dark"] .som-btn-make-so, [data-theme="dark"] .som-btn-make-so { background: #099268; }
        html[data-theme="dark"] .som-btn-make-so:hover, [data-theme="dark"] .som-btn-make-so:hover { background: #087f5b; }
        html[data-theme="dark"] .som-btn-get-items, [data-theme="dark"] .som-btn-get-items { background: #1e293b; color: #f1f5f9; }
        html[data-theme="dark"] .som-btn-get-items:hover, [data-theme="dark"] .som-btn-get-items:hover { background: #334155; }
        html[data-theme="dark"] .som-add-filter-btn, [data-theme="dark"] .som-add-filter-btn { color: #099268; }
        html[data-theme="dark"] .som-add-filter-btn:hover, [data-theme="dark"] .som-add-filter-btn:hover { color: #087f5b; }
        
        html[data-theme="dark"] .so-dropdown-trigger, [data-theme="dark"] .so-dropdown-trigger { background: #182330; border-color: #263445; }
        html[data-theme="dark"] .so-dropdown-trigger.open, [data-theme="dark"] .so-dropdown-trigger.open { background: #1E293B; border-color: #099268; }
        html[data-theme="dark"] .selected-text, [data-theme="dark"] .selected-text { color: #F1F5F9; }
        html[data-theme="dark"] .so-dropdown-menu, [data-theme="dark"] .so-dropdown-menu { background: #182330; border-color: #263445; box-shadow: 0 4px 16px rgba(0,0,0,0.5); }
        html[data-theme="dark"] .so-dropdown-search, [data-theme="dark"] .so-dropdown-search { background: #111A24; border-color: #263445; color: #F1F5F9; }
        html[data-theme="dark"] .so-dropdown-search:focus, [data-theme="dark"] .so-dropdown-search:focus { border-color: #099268; }
        html[data-theme="dark"] .so-dropdown-item, [data-theme="dark"] .so-dropdown-item { color: #CBD5E1; }
        html[data-theme="dark"] .so-dropdown-item:hover, [data-theme="dark"] .so-dropdown-item:hover { background: #223042; color: #F1F5F9; }
        html[data-theme="dark"] .so-dropdown-item.selected, [data-theme="dark"] .so-dropdown-item.selected { background: #263445; color: #F1F5F9; }
        html[data-theme="dark"] .so-dropdown-item.selected:hover, [data-theme="dark"] .so-dropdown-item.selected:hover { background: #334155; }
      `}</style>
        </div>
    );
};

export default SelectSalesOrderModal;
