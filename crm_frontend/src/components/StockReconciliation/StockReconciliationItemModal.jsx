import React, { useState, useEffect } from "react";
import SearchableSelect from "../common/SearchableSelect";
import { X, Trash2 } from "lucide-react";
import ItemModal from "../item/ItemModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import ItemGroupCreate from "../item/ItemGroupCreate";
import { API_BASE_URL } from "../../config";

export default function StockReconciliationItemModal({
    isOpen,
    onClose,
    item,
    rowIndex,
    onSave,
    onRemove,
    onInsertAbove,
    onInsertBelow,
    onDuplicate,
    onMove,
    itemsList = [],
    warehouses = [],
    onNavigate
}) {
    const [formData, setFormData] = useState(item || {});
    const [showItemModal, setShowItemModal] = useState(false);
    const [showWarehouseModal, setShowWarehouseModal] = useState(false);
    const [showMoveDropdown, setShowMoveDropdown] = useState(false);
    const [localItems, setLocalItems] = useState([]);
    const [localWarehouses, setLocalWarehouses] = useState([]);
    const [itemGroups, setItemGroups] = useState([]);
    const [loading, setLoading] = useState(false);

    // Sync formData when item changes
    useEffect(() => {
        setFormData(item || {});
    }, [item]);

    // Keep local lists updated with parent props
    useEffect(() => {
        setLocalItems(itemsList);
    }, [itemsList]);

    useEffect(() => {
        setLocalWarehouses(warehouses);
    }, [warehouses]);

    // Fetch connected fields that aren't provided by parent
    useEffect(() => {
        const fetchItemGroups = async () => {
            try {
                const token = localStorage.getItem('token') || localStorage.getItem('access_token');
                if (!token) return;
                const res = await fetch(`${API_BASE_URL}/item-groups/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setItemGroups(Array.isArray(data) ? data : data.data || []);
                }
            } catch (err) {
                console.error("Error fetching item groups:", err);
            }
        };

        if (isOpen) {
            fetchItemGroups();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveAndClose = () => {
        onSave(rowIndex, formData);
        onClose();
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <style>
                {`
                .modal-bg { background: #ffffff; }
                .modal-header-border { border-bottom: 1px solid #f1f5f9; }
                .modal-title-text { color: #0f172a; }
                .modal-dropdown-bg { background: #ffffff; border: 1px solid #e2e8f0; }
                .modal-dropdown-btn { color: #334155; }
                .modal-dropdown-btn:hover { background: #f1f5f9 !important; }
                .modal-divider { border-color: #f1f5f9; }
                .modal-subtitle-text { color: #334155; }
                .modal-footer-border { border-top: 1px solid #f1f5f9; }
                .modal-kbd { background: #f1f5f9; border: 1px solid #e2e8f0; color: #475569; }
                
                html[data-theme="dark"] .modal-bg, [data-theme="dark"] .modal-bg { background: #111A24 !important; border: 1px solid #263445; }
                html[data-theme="dark"] .modal-header-border, [data-theme="dark"] .modal-header-border { border-bottom-color: #1E293B !important; }
                html[data-theme="dark"] .modal-title-text, [data-theme="dark"] .modal-title-text { color: #F1F5F9 !important; }
                html[data-theme="dark"] .modal-dropdown-bg, [data-theme="dark"] .modal-dropdown-bg { background: #111A24 !important; border-color: #263445 !important; }
                html[data-theme="dark"] .modal-dropdown-btn, [data-theme="dark"] .modal-dropdown-btn { color: #F1F5F9 !important; }
                html[data-theme="dark"] .modal-dropdown-btn:hover, [data-theme="dark"] .modal-dropdown-btn:hover { background: #1E293B !important; }
                html[data-theme="dark"] .modal-divider, [data-theme="dark"] .modal-divider { border-color: #1E293B !important; }
                html[data-theme="dark"] .modal-subtitle-text, [data-theme="dark"] .modal-subtitle-text { color: #F1F5F9 !important; }
                html[data-theme="dark"] .modal-footer-border, [data-theme="dark"] .modal-footer-border { border-top-color: #1E293B !important; }
                html[data-theme="dark"] .modal-kbd, [data-theme="dark"] .modal-kbd { background: #182330 !important; border-color: #334155 !important; color: #94A3B8 !important; }
                
                .item-modal-save-btn { background: #00A878 !important; color: #ffffff !important; transition: background 0.2s; }
                .item-modal-save-btn:hover { background: #008f66 !important; }

                /* Responsive Modal Styles */
                .modal-inner-container { padding: 32px; }
                .modal-header-container { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; padding-bottom: 16px; flex-wrap: nowrap; }
                .modal-action-btns { display: flex; align-items: center; gap: 8px; flex-wrap: nowrap; }
                
                @media (max-width: 767px) {
                    .modal-inner-container { padding: 16px; }
                    .modal-header-container { flex-direction: column; align-items: flex-start; gap: 16px; }
                    .modal-action-btns { flex-wrap: wrap; width: 100%; gap: 6px; }
                    .modal-action-btns > button, .modal-action-btns > div > button { font-size: 11.5px !important; padding: 4px 8px !important; height: 28px !important; }
                    .so-two-col { grid-template-columns: 1fr; gap: 16px !important; }
                }
                `}
            </style>
            <div className="modal-bg modal-inner-container" style={{ width: '900px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)', position: 'relative' }}>

                {/* Header */}
                <div className="modal-header-border modal-header-container">
                    <h2 className="modal-title-text" style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Editing Row #{rowIndex + 1}</h2>

                    <div className="modal-action-btns">
                        <button type="button" onClick={() => { onRemove(rowIndex); onClose(); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '6px', background: '#fef2f2', color: '#ef4444', border: 'none', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0 }}>
                            <Trash2 size={16} />
                        </button>
                        <button type="button" className="so-btn-ghost" onClick={() => { onInsertBelow(rowIndex); onClose(); }}>Insert Below</button>
                        <button type="button" className="so-btn-ghost" onClick={() => { onInsertAbove(rowIndex); onClose(); }}>Insert Above</button>
                        <button type="button" className="so-btn-ghost" onClick={() => { onDuplicate(rowIndex, formData); onClose(); }} style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                            Duplicate
                        </button>
                        <div style={{ position: 'relative' }}>
                            <button type="button" className="so-btn-ghost" onClick={() => setShowMoveDropdown(!showMoveDropdown)}>
                                Move
                                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="6 9 12 15 18 9"></polyline></svg>
                            </button>
                            {showMoveDropdown && (
                                <div className="modal-dropdown-bg" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '4px', borderRadius: '6px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', padding: '4px', zIndex: 1000, width: '120px' }}>
                                    <button type="button" className="modal-dropdown-btn" onClick={() => { onMove(rowIndex, 'up'); setShowMoveDropdown(false); onClose(); }} style={{ width: '100%', textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', fontSize: '13px', cursor: 'pointer', borderRadius: '4px' }}>
                                        Move Up
                                    </button>
                                    <button type="button" className="modal-dropdown-btn" onClick={() => { onMove(rowIndex, 'down'); setShowMoveDropdown(false); onClose(); }} style={{ width: '100%', textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', fontSize: '13px', cursor: 'pointer', borderRadius: '4px' }}>
                                        Move Down
                                    </button>
                                </div>
                            )}
                        </div>
                        <button type="button" onClick={handleSaveAndClose} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '6px', background: 'transparent', color: '#64748b', border: 'none', cursor: 'pointer', transition: 'background 0.2s', marginLeft: 'auto', flexShrink: 0 }}>
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Form Grid */}
                <div className="so-two-col" style={{ gap: '32px' }}>
                    {/* Column 1 */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div className="so-fg">
                            <label className="so-label">Barcode</label>
                            <input type="text" className="so-input" value={formData.barcode || ''} onChange={(e) => handleChange('barcode', e.target.value)} />
                        </div>
                        <div className="so-fg">
                            <label className="so-label">Item Code <span className="so-star">*</span></label>
                            <SearchableSelect
                                options={localItems.map(i => ({ value: i.item_code, label: i.item_name ? `${i.item_code} - ${i.item_name}` : i.item_code }))}
                                value={formData.item_code}
                                onChange={(val) => handleChange('item_code', val)}
                                placeholder="Select Item..."
                                entityName="Item"
                                onCreateNew={() => setShowItemModal(true)}
                            />
                        </div>
                        <div className="so-fg">
                            <label className="so-label">Item Group</label>
                            <SearchableSelect
                                options={itemGroups.map(ig => ({ value: ig.name || ig.id, label: ig.name || ig.id }))}
                                value={formData.item_group}
                                onChange={(val) => handleChange('item_group', val)}
                                placeholder="Select Item Group..."
                                entityName="Item Group"
                                onCreateNew={() => {
                                    if (onNavigate) {
                                        onNavigate('/items/groups/new', formData);
                                    }
                                }}
                            />
                        </div>
                    </div>

                    {/* Column 2 */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div className="so-fg">
                            <label className="so-label">Warehouse <span className="so-star">*</span></label>
                            <SearchableSelect
                                options={localWarehouses.map(w => ({ value: w.id, label: w.warehouse_name || w.id }))}
                                value={formData.warehouse}
                                onChange={(val) => handleChange('warehouse', val)}
                                placeholder="Select Warehouse..."
                                entityName="Warehouse"
                                onCreateNew={() => setShowWarehouseModal(true)}
                            />
                        </div>
                        <div className="so-fg">
                            <label className="so-label">Quantity</label>
                            <input type="number" step="any" className="so-input" value={formData.actual_qty || ''} onChange={(e) => handleChange('actual_qty', parseFloat(e.target.value))} />
                        </div>
                        <div className="so-fg">
                            <label className="so-label">Valuation Rate</label>
                            <input type="number" step="any" className="so-input" value={formData.valuation_rate || ''} onChange={(e) => handleChange('valuation_rate', parseFloat(e.target.value))} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-4px' }}>
                            <input type="checkbox" id="allow_zero" style={{ width: '14px', height: '14px', cursor: 'pointer', accentColor: '#2563eb' }} checked={formData.allow_zero_valuation_rate || false} onChange={(e) => handleChange('allow_zero_valuation_rate', e.target.checked)} />
                            <label htmlFor="allow_zero" className="so-label" style={{ fontSize: '13px', cursor: 'pointer', userSelect: 'none' }}>Allow Zero Valuation Rate</label>
                        </div>
                    </div>
                </div>

                <hr className="so-divider modal-divider" style={{ margin: '32px 0 24px', borderWidth: '1px', borderStyle: 'solid' }} />

                {/* Serial No and Batch */}
                <div style={{ marginBottom: '32px' }}>
                    <h3 className="modal-subtitle-text" style={{ fontSize: '15px', fontWeight: 'bold', marginBottom: '20px' }}>Serial No and Batch</h3>
                    <div className="so-two-col" style={{ gap: '32px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <button type="button" className="so-btn-ghost" style={{ width: 'fit-content' }}>
                                Add Serial / Batch No
                            </button>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                    <input type="checkbox" style={{ width: '14px', height: '14px', accentColor: '#2563eb' }} checked={formData.use_serial_batch_fields || false} onChange={(e) => handleChange('use_serial_batch_fields', e.target.checked)} />
                                    <span className="so-label" style={{ fontSize: '13px' }}>Use Serial No / Batch Fields</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                    <input type="checkbox" style={{ width: '14px', height: '14px', accentColor: '#2563eb' }} checked={formData.reconcile_all_serial_batches || false} onChange={(e) => handleChange('reconcile_all_serial_batches', e.target.checked)} />
                                    <span className="so-label" style={{ fontSize: '13px' }}>Reconcile All Serial Nos / Batches</span>
                                </label>
                            </div>
                        </div>
                        <div className="so-fg">
                            <label className="so-label">Serial / Batch Bundle</label>
                            <input type="text" className="so-input" value={formData.serial_and_batch_bundle || ''} onChange={(e) => handleChange('serial_and_batch_bundle', e.target.value)} />
                        </div>
                    </div>
                </div>

                {/* Before reconciliation */}
                <div style={{ marginBottom: '16px' }}>
                    <h3 className="modal-subtitle-text" style={{ fontSize: '15px', fontWeight: 'bold', marginBottom: '20px' }}>Before reconciliation</h3>
                    <div className="so-two-col" style={{ gap: '32px' }}>
                        <div className="so-fg">
                            <label className="so-label">Current Qty</label>
                            <input type="number" className="so-input ro" value={formData.system_qty || 0} readOnly />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="modal-footer-border" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '32px', paddingTop: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '12.5px' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}><rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect><line x1="6" y1="8" x2="6" y2="8"></line><line x1="10" y1="8" x2="10" y2="8"></line><line x1="14" y1="8" x2="14" y2="8"></line><line x1="18" y1="8" x2="18" y2="8"></line><line x1="6" y1="12" x2="6" y2="12"></line><line x1="10" y1="12" x2="10" y2="12"></line><line x1="14" y1="12" x2="14" y2="12"></line><line x1="18" y1="12" x2="18" y2="12"></line><line x1="6" y1="16" x2="18" y2="16"></line></svg>
                        <span>Shortcuts:</span>
                        <kbd className="modal-kbd" style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>Ctrl + Up</kbd>
                        <kbd className="modal-kbd" style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>Ctrl + Down</kbd>
                        <kbd className="modal-kbd" style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>ESC</kbd>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button type="button" className="so-btn-ghost" onClick={handleSaveAndClose} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <X size={15} />
                            Close
                        </button>
                        <button type="button" className="so-btn item-modal-save-btn" onClick={handleSaveAndClose} style={{ border: 'none' }}>
                            Save Row
                        </button>
                    </div>
                </div>

            </div>

            {/* Modals for Create New */}
            {showItemModal && (
                <ItemModal
                    isOpen={showItemModal}
                    onClose={() => setShowItemModal(false)}
                    onSubmit={(newItem) => {
                        const addedItem = { item_code: newItem.item_code || newItem.name, item_name: newItem.item_name };
                        setLocalItems(prev => [...prev, addedItem]);
                        handleChange('item_code', addedItem.item_code);
                        setShowItemModal(false);
                    }}
                />
            )}

            {showWarehouseModal && (
                <WarehouseModal
                    isOpen={showWarehouseModal}
                    onClose={() => setShowWarehouseModal(false)}
                    onSubmit={(newWh) => {
                        const addedWh = { id: newWh.name || newWh.id, warehouse_name: newWh.warehouse_name };
                        setLocalWarehouses(prev => [...prev, addedWh]);
                        handleChange('warehouse', addedWh.id);
                        setShowWarehouseModal(false);
                    }}
                />
            )}
        </div>
    );
}
