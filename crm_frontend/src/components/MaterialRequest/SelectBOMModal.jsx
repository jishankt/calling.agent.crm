import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getBOMs, getBOM } from '../../services/bomService';

const SelectBOMModal = ({ onClose, onSelect }) => {
    const navigate = useNavigate();
    const [boms, setBoms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchingItems, setFetchingItems] = useState(false);
    const [filters, setFilters] = useState({ id: '', item: '', status: '' });
    const [selectedBomIds, setSelectedBomIds] = useState(new Set());

    useEffect(() => {
        const fetchBoms = async () => {
            try {
                const data = await getBOMs({ limit: 500 });
                const list = Array.isArray(data) ? data : (data?.items || data?.boms || data?.data || []);
                setBoms(list);
            } catch (err) {
                console.error('Error fetching BOMs:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchBoms();
    }, []);

    const handleCheckboxChange = (bomId) => {
        setSelectedBomIds(prev => {
            const next = new Set(prev);
            if (next.has(bomId)) next.delete(bomId);
            else next.add(bomId);
            return next;
        });
    };

    const clearFilters = () => {
        setFilters({ id: '', item: '', status: '' });
    };

    const filteredBoms = boms.filter(bom => {
        const matchId = filters.id
            ? String(bom.id || '').toLowerCase().includes(filters.id.toLowerCase())
            : true;
        const matchItem = filters.item
            ? `${bom.item || ''} ${bom.item_name || ''}`.toLowerCase().includes(filters.item.toLowerCase())
            : true;
        const matchStatus = filters.status
            ? String(bom.status || '').toLowerCase() === filters.status.toLowerCase()
            : true;
        return matchId && matchItem && matchStatus;
    });

    const handleGetItems = async () => {
        if (selectedBomIds.size === 0) {
            alert('Please select a Bill of Material first.');
            return;
        }
        setFetchingItems(true);
        let allItems = [];
        let firstBom = null;
        try {
            for (const bomId of selectedBomIds) {
                const bomData = await getBOM(bomId);
                if (!firstBom) firstBom = bomData;
                if (bomData?.items && Array.isArray(bomData.items)) {
                    const mappedItems = bomData.items.map(item => ({
                        item_code: item.item_code || '',
                        item_name: item.item_name || '',
                        description: item.description || item.item_name || '',
                        required_by: '',
                        quantity: item.quantity ?? 1,
                        source_warehouse: '',
                        target_warehouse: '',
                        uom: item.uom || item.stock_uom || 'Nos',
                        stock_uom: item.stock_uom || item.uom || 'Nos',
                        rate: item.rate ?? 0,
                        customer: '',
                        bom_no: bomData.id
                    }));
                    allItems = [...allItems, ...mappedItems];
                }
            }
            if (allItems.length === 0) {
                alert('No items found in the selected Bill of Material(s).');
                return;
            }
            onSelect({ items: allItems, sourceData: firstBom });
        } catch (err) {
            console.error(err);
            alert('Failed to fetch Bill of Material details.');
        } finally {
            setFetchingItems(false);
        }
    };

    return (
        <div className="som-overlay">
            <div className="som-modal">
                {/* Header */}
                <div className="som-header">
                    <h2>Select Bill of Material</h2>
                    <button type="button" onClick={onClose} className="som-close-btn">
                        <X size={18} />
                    </button>
                </div>

                {/* Filters */}
                <div className="som-filters">
                    <div className="som-static-filters">
                        <div>
                            <label>BOM ID</label>
                            <input
                                type="text"
                                className="som-input"
                                placeholder="Search BOM ID..."
                                value={filters.id}
                                onChange={e => setFilters(f => ({ ...f, id: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label>Item</label>
                            <input
                                type="text"
                                className="som-input"
                                placeholder="Search item..."
                                value={filters.item}
                                onChange={e => setFilters(f => ({ ...f, item: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label>Status</label>
                            <select
                                className="som-input"
                                value={filters.status}
                                onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
                            >
                                <option value="">All Statuses</option>
                                <option value="Submitted">Submitted</option>
                                <option value="Draft">Draft</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                    <div className="som-filter-actions" style={{ justifyContent: 'flex-end' }}>
                        <button type="button" onClick={clearFilters} className="som-clear-btn">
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
                                        <input
                                            type="checkbox"
                                            checked={filteredBoms.length > 0 && filteredBoms.every(b => selectedBomIds.has(b.id))}
                                            onChange={(e) => {
                                                if (e.target.checked) setSelectedBomIds(new Set(filteredBoms.map(b => b.id)));
                                                else setSelectedBomIds(new Set());
                                            }}
                                        />
                                    </th>
                                    <th>BOM ID</th>
                                    <th>Item</th>
                                    <th>Qty</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBoms.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="som-empty-table">No Bill of Materials found.</td>
                                    </tr>
                                ) : filteredBoms.map(bom => (
                                    <tr key={bom.id} onClick={() => handleCheckboxChange(bom.id)}>
                                        <td onClick={e => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                checked={selectedBomIds.has(bom.id)}
                                                onChange={() => handleCheckboxChange(bom.id)}
                                            />
                                        </td>
                                        <td className="som-cell-name">{bom.id}</td>
                                        <td className="som-cell-light">
                                            {bom.item}{bom.item_name ? ` - ${bom.item_name}` : ''}
                                        </td>
                                        <td className="som-cell-light">{bom.quantity ?? 1}</td>
                                        <td className="som-cell-light">{bom.status || 'Draft'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Footer */}
                <div className="som-footer">
                    <div className="som-footer-actions">
                        <button type="button" className="som-btn-make-so" onClick={() => navigate('/bom/new')}>
                            Create BOM
                        </button>
                        <button
                            type="button"
                            className="som-btn-get-items"
                            onClick={handleGetItems}
                            disabled={fetchingItems}
                        >
                            {fetchingItems ? 'Fetching...' : 'Get Items'}
                        </button>
                    </div>
                </div>
            </div>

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
        .som-filter-actions { display: flex; justify-content: space-between; align-items: center; }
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
        .som-cell-name { font-size: 13px; color: #334155; font-weight: 500; }
        .som-cell-light { font-size: 13px; color: #64748b; }
        .som-footer { padding: 14px 22px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; align-items: center; background: #f8fafc; border-bottom-left-radius: 10px; border-bottom-right-radius: 10px; }
        .som-footer-actions { display: flex; gap: 10px; }
        .som-btn-make-so { background: #3b82f6; border: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; color: #ffffff; cursor: pointer; transition: background-color 0.2s; }
        .som-btn-make-so:hover { background: #2563eb; }
        .som-btn-get-items { background: #0f172a; border: none; padding: 8px 24px; border-radius: 6px; font-size: 13px; font-weight: 600; color: #ffffff; cursor: pointer; transition: background-color 0.2s; }
        .som-btn-get-items:hover { background: #334155; }
        .som-btn-get-items:disabled { opacity: 0.6; cursor: not-allowed; }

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
            `}</style>
        </div>
    );
};

export default SelectBOMModal;
