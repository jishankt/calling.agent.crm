import React from 'react';
import { X } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect'; // adjust path if needed

export default function GetItemsModal({
    isOpen,
    onClose,
    onUpdate,
    getItemsData,
    setGetItemsData,
    warehouses,
    itemsList,
    navigate,
    saveStateBeforeNavigation
}) {
    if (!isOpen) return null;

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.4)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <style>
                {`
                .gi-modal-bg { background: #ffffff; }
                .gi-modal-header { border-bottom: 1px solid #e2e8f0; }
                .gi-modal-title { color: #0f172a; }
                .gi-modal-label { color: #0f172a; }
                .gi-modal-footer { border-top: 1px solid #e2e8f0; }
                .gi-modal-btn { background: #0f172a; color: #ffffff; border: 1px solid #000000; }
                .gi-modal-btn:hover { background: #1e293b; }
                
                html[data-theme="dark"] .gi-modal-bg, [data-theme="dark"] .gi-modal-bg { background: #111A24 !important; border: 1px solid #263445; }
                html[data-theme="dark"] .gi-modal-header, [data-theme="dark"] .gi-modal-header { border-bottom-color: #1E293B !important; }
                html[data-theme="dark"] .gi-modal-title, [data-theme="dark"] .gi-modal-title { color: #F1F5F9 !important; }
                html[data-theme="dark"] .gi-modal-label, [data-theme="dark"] .gi-modal-label { color: #F1F5F9 !important; }
                html[data-theme="dark"] .gi-modal-footer, [data-theme="dark"] .gi-modal-footer { border-top-color: #1E293B !important; }
                html[data-theme="dark"] .gi-modal-btn, [data-theme="dark"] .gi-modal-btn { background: #00A878 !important; border-color: #00A878 !important; }
                html[data-theme="dark"] .gi-modal-btn:hover, [data-theme="dark"] .gi-modal-btn:hover { background: #008f66 !important; border-color: #008f66 !important; }
                `}
            </style>
            <div className="gi-modal-bg" style={{ width: '480px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                <div className="gi-modal-header" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 className="gi-modal-title" style={{ margin: 0, fontSize: '15px', fontWeight: 'bold' }}>Get Items</h3>
                    <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                        <X size={20} />
                    </button>
                </div>
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="so-fg" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', fontSize: '13px' }}>Warehouse <span className="so-star" style={{ color: '#ef4444' }}>*</span></label>
                        <SearchableSelect
                            options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name || w.id }))}
                            value={getItemsData.warehouse}
                            onChange={(val) => setGetItemsData(prev => ({ ...prev, warehouse: val }))}
                            placeholder=""
                            entityName="Warehouse"
                            onCreateNew={() => {
                                saveStateBeforeNavigation();
                                navigate("/warehouses/new");
                            }}
                        />
                    </div>
                    <div className="so-fg" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', fontSize: '13px' }}>Item Code</label>
                        <SearchableSelect
                            options={itemsList.map(i => ({ value: i.item_code, label: i.item_name ? `${i.item_code} - ${i.item_name}` : i.item_code }))}
                            value={getItemsData.item_code}
                            onChange={(val) => setGetItemsData(prev => ({ ...prev, item_code: val }))}
                            placeholder=""
                            entityName="Item"
                            onCreateNew={() => {
                                saveStateBeforeNavigation();
                                navigate("/items/new");
                            }}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                        <input type="checkbox" id="ignore_empty" checked={getItemsData.ignore_empty} onChange={(e) => setGetItemsData(prev => ({ ...prev, ignore_empty: e.target.checked }))} style={{ cursor: 'pointer', width: '16px', height: '16px', accentColor: '#2563eb' }} />
                        <label htmlFor="ignore_empty" className="gi-modal-label" style={{ cursor: 'pointer', fontSize: '13px' }}>Ignore Empty Stock</label>
                    </div>
                </div>
                <div className="gi-modal-footer" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="button" className="gi-modal-btn" onClick={onUpdate} style={{ borderRadius: '4px', padding: '0 16px', height: '32px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', transition: 'background 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
                        Update
                    </button>
                </div>
            </div>
        </div>
    );
}
