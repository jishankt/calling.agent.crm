import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LandedCostVoucherRowEditor = ({
    isOpen,
    onClose,
    rowIndex,
    rowData,
    tableType,
    onSave,
    onRemove,
    onInsertBelow,
    onInsertAbove,
    onMove,
    availablePurchaseReceipts = [],
    availablePurchaseInvoices = [],
    availableCostCenters = [],
    availableAccounts = [],
    availableItems = []
}) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({});
    const [showMoveDropdown, setShowMoveDropdown] = useState(false);
    const [activeDropdownId, setActiveDropdownId] = useState(null);

    useEffect(() => {
        if (rowData && isOpen) {
            setFormData({ ...rowData });
        }
    }, [rowData, isOpen, rowIndex]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return;
            if (e.key === "Escape") {
                onSave(rowIndex, formData, tableType);
                onClose();
            }
            if (e.ctrlKey && e.key === "ArrowUp") {
                e.preventDefault();
                onMove(rowIndex, "up");
            }
            if (e.ctrlKey && e.key === "ArrowDown") {
                e.preventDefault();
                onMove(rowIndex, "down");
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, rowIndex, onMove, onClose, formData, onSave, tableType]);

    if (!isOpen) return null;

    const handleChange = (field, value) => {
        setFormData(prev => {
            const updated = { ...prev, [field]: value };
            
            if (field === "receipt_document_type") {
                updated.receipt_document = "";
                updated.supplier = "";
                updated.grand_total = 0;
            }
            
            if (field === "receipt_document") {
                if (updated.receipt_document_type === "Purchase Receipt") {
                    const selectedPR = availablePurchaseReceipts.find(pr => pr.series === value || pr.id === value);
                    if (selectedPR) {
                        updated.supplier = selectedPR.supplier || "";
                        updated.grand_total = selectedPR.grand_total || 0;
                    }
                } else if (updated.receipt_document_type === "Purchase Invoice") {
                    const selectedPI = availablePurchaseInvoices.find(pi => pi.series === value || pi.id === value);
                    if (selectedPI) {
                        updated.supplier = selectedPI.supplier || "";
                        updated.grand_total = selectedPI.grand_total || 0;
                    }
                }
            }

            if (field === "item_code") {
                const selectedItem = availableItems.find(i => (i.item_code === value || i.item_name === value));
                if (selectedItem) {
                    updated.description = selectedItem.description || selectedItem.item_name || selectedItem.item_code;
                    const rate = parseFloat(selectedItem.standard_rate || selectedItem.valuation_rate || 0);
                    if (rate && (!updated.rate || updated.rate == 0)) {
                        updated.rate = rate;
                        updated.amount = (parseFloat(updated.qty) || 1) * rate;
                    }
                }
            }

            if (field === "qty" || field === "rate") {
                const q = parseFloat(field === "qty" ? value : updated.qty) || 0;
                const r = parseFloat(field === "rate" ? value : updated.rate) || 0;
                updated.amount = q * r;
            }
            return updated;
        });
    };

    const handleSaveAndClose = () => {
        onSave(rowIndex, formData, tableType);
        onClose();
    };

    // ── Field sets per table type ──────────────────────────────────────
    const renderFields = () => {
        switch (tableType) {
            case "Purchase Receipts":
                return (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="so-fg">
                            <label className="so-label">Receipt Document Type <span className="so-star">*</span></label>
                            <select className="so-input" value={formData.receipt_document_type || ''} onChange={(e) => handleChange('receipt_document_type', e.target.value)}>
                                <option value="">Select Type</option>
                                <option value="Purchase Receipt">Purchase Receipt</option>
                                <option value="Purchase Invoice">Purchase Invoice</option>
                            </select>
                        </div>
                        <div className="so-fg" style={{ position: "relative" }}>
                            <label className="so-label">Receipt Document <span className="so-star">*</span></label>
                            {(formData.receipt_document_type === "Purchase Receipt" || formData.receipt_document_type === "Purchase Invoice") ? (
                                <>
                                    <input 
                                        type="text" 
                                        className="so-input" 
                                        placeholder="Select Document" 
                                        value={formData.receipt_document || ''} 
                                        onChange={e => handleChange('receipt_document', e.target.value)}
                                        onFocus={() => setActiveDropdownId('receipt_document')}
                                        onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                                        style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                                    />
                                    {activeDropdownId === 'receipt_document' && (
                                        <div className="frappe-dropdown">
                                            {(formData.receipt_document_type === "Purchase Receipt" ? availablePurchaseReceipts : availablePurchaseInvoices)
                                                .filter(doc => (doc.series || doc.id).toLowerCase().includes((formData.receipt_document || "").toLowerCase()))
                                                .map(doc => (
                                                    <div key={doc.id} className="frappe-dropdown-item" onMouseDown={(e) => {
                                                        e.preventDefault();
                                                        handleChange("receipt_document", doc.series || doc.id);
                                                        setActiveDropdownId(null);
                                                    }}>
                                                        {doc.series || doc.id}
                                                    </div>
                                                ))}
                                            {(formData.receipt_document_type === "Purchase Receipt" ? availablePurchaseReceipts : availablePurchaseInvoices)
                                                .filter(doc => (doc.series || doc.id).toLowerCase().includes((formData.receipt_document || "").toLowerCase())).length === 0 && (
                                                    <div className="frappe-dropdown-item" style={{ color: "#94a3b8", cursor: "default", fontStyle: "italic" }}>No items found</div>
                                            )}
                                            <div className="frappe-dropdown-action" onMouseDown={(e) => {
                                                e.preventDefault();
                                                if (formData.receipt_document_type === "Purchase Receipt") navigate("/purchase-receipts/new");
                                                else navigate("/purchase-invoices/new");
                                            }}>
                                                + Create New {formData.receipt_document_type}
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <input type="text" className="so-input" placeholder="Select Type First" value={formData.receipt_document || ''} onChange={e => handleChange("receipt_document", e.target.value)} disabled style={{ backgroundColor: "var(--bg-disabled, #f8fafc)", cursor: "not-allowed" }} />
                            )}
                        </div>
                        <div className="so-fg">
                            <label className="so-label">Supplier</label>
                            <input
                                type="text"
                                className="so-input"
                                value={formData.supplier || ''}
                                onChange={(e) => handleChange('supplier', e.target.value)}
                                disabled={formData.receipt_document_type === "Purchase Receipt" || formData.receipt_document_type === "Purchase Invoice"}
                                style={{ backgroundColor: (formData.receipt_document_type === "Purchase Receipt" || formData.receipt_document_type === "Purchase Invoice") ? "var(--bg-disabled, #f8fafc)" : "" }}
                            />
                        </div>
                        <div className="so-fg">
                            <label className="so-label">Grand Total</label>
                            <input
                                type="number"
                                className="so-input"
                                style={{ textAlign: 'right', backgroundColor: (formData.receipt_document_type === "Purchase Receipt" || formData.receipt_document_type === "Purchase Invoice") ? "var(--bg-disabled, #f8fafc)" : "" }}
                                value={formData.grand_total || ''}
                                onChange={(e) => handleChange('grand_total', e.target.value)}
                                disabled={formData.receipt_document_type === "Purchase Receipt" || formData.receipt_document_type === "Purchase Invoice"}
                            />
                        </div>
                    </div>
                );

            case "Taxes & Charges":
                return (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        {/* Left Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div className="so-fg">
                                <label className="so-label">Expense Account <span className="so-star">*</span></label>
                                <select 
                                    className="so-input" 
                                    value={formData.expense_account || ''} 
                                    onChange={(e) => {
                                        if (e.target.value === "__CREATE_NEW__") {
                                            navigate('/accounting/accounts/new');
                                        } else {
                                            handleChange('expense_account', e.target.value);
                                        }
                                    }}
                                >
                                    <option value="">Select Account</option>
                                    {availableAccounts.map(acc => (
                                        <option key={acc.id} value={acc.account_name}>{acc.account_name}</option>
                                    ))}
                                    <option value="__CREATE_NEW__" style={{ fontWeight: 'bold', color: '#3b82f6' }}>+ Create New</option>
                                </select>
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Account Currency</label>
                                <input type="text" className="so-input" value={formData.account_currency || 'AED'} onChange={(e) => handleChange('account_currency', e.target.value)} />
                            </div>
                            <div className="so-fg" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                <label className="so-label">Description <span className="so-star">*</span></label>
                                <textarea className="so-input" style={{ flexGrow: 1, minHeight: '120px', resize: 'vertical' }} value={formData.description || ''} onChange={(e) => handleChange('description', e.target.value)} />
                            </div>
                        </div>

                        {/* Right Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div className="so-fg">
                                <label className="so-label">Amount <span className="so-star">*</span></label>
                                <input type="number" className="so-input" value={formData.amount || ''} onChange={(e) => handleChange('amount', e.target.value)} />
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Amount (Company Currency)</label>
                                <input type="text" className="so-input" style={{ background: "var(--bg-disabled, #f8fafc)", color: "var(--text-muted, #64748b)" }} value={`AED ${parseFloat(formData.amount || 0).toFixed(2)}`} disabled />
                            </div>
                            <div className="so-fg" style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '4px' }}>
                                <input type="checkbox" id={`lcv-hcc-${rowIndex}`} style={{ width: '14px', height: '14px', accentColor: '#2563eb', cursor: 'pointer' }} checked={formData.has_corrective_cost || false} onChange={(e) => handleChange('has_corrective_cost', e.target.checked)} />
                                <label htmlFor={`lcv-hcc-${rowIndex}`} className="so-label" style={{ cursor: 'pointer', userSelect: 'none', marginBottom: 0 }}>Has Corrective Cost</label>
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Supplier</label>
                                <input type="text" className="so-input" value={formData.supplier || ''} onChange={(e) => handleChange('supplier', e.target.value)} />
                            </div>
                        </div>
                    </div>
                );

            case "Purchase Receipt Items":
                return (
                    <>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div className="so-fg" style={{ position: "relative" }}>
                                <label className="so-label">Item Code <span className="so-star">*</span></label>
                                <input 
                                    type="text" 
                                    className="so-input" 
                                    placeholder="Select Item"
                                    value={formData.item_code || ''} 
                                    onChange={(e) => handleChange('item_code', e.target.value)}
                                    onFocus={() => setActiveDropdownId('item_code')}
                                    onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                                    style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                                />
                                {activeDropdownId === 'item_code' && (
                                    <div className="frappe-dropdown" style={{ maxHeight: '220px', overflowY: 'auto' }}>
                                        {availableItems
                                            .filter(item => {
                                                const q = (formData.item_code || "").toLowerCase();
                                                return !q || 
                                                    (item.item_code && item.item_code.toLowerCase().includes(q)) || 
                                                    (item.item_name && item.item_name.toLowerCase().includes(q));
                                            })
                                            .map(item => (
                                                <div key={item.id || item.item_code} className="frappe-dropdown-item" onMouseDown={(e) => {
                                                    e.preventDefault();
                                                    const rate = parseFloat(item.standard_rate || item.valuation_rate || 0);
                                                    const desc = item.description || item.item_name || item.item_code;
                                                    const qty = parseFloat(formData.qty) || 1;
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        item_code: item.item_code,
                                                        description: desc,
                                                        rate: rate,
                                                        qty: qty,
                                                        amount: qty * rate
                                                    }));
                                                    setActiveDropdownId(null);
                                                }}>
                                                    <div style={{ fontWeight: 500 }}>{item.item_code}</div>
                                                    {item.item_name && item.item_name !== item.item_code && (
                                                        <div style={{ fontSize: "11px", color: "var(--text-muted, #64748b)" }}>{item.item_name}</div>
                                                    )}
                                                </div>
                                            ))}
                                        {availableItems.filter(item => {
                                            const q = (formData.item_code || "").toLowerCase();
                                            return !q || 
                                                (item.item_code && item.item_code.toLowerCase().includes(q)) || 
                                                (item.item_name && item.item_name.toLowerCase().includes(q));
                                        }).length === 0 && (
                                            <div className="frappe-dropdown-item" style={{ color: "#94a3b8", cursor: "default", fontStyle: "italic" }}>No items found</div>
                                        )}
                                        <div className="frappe-dropdown-action" onMouseDown={(e) => {
                                            e.preventDefault();
                                            navigate("/items/new");
                                        }}>
                                            + Create New Item
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Qty</label>
                                <input type="number" className="so-input" style={{ textAlign: 'right' }} value={formData.qty || ''} onChange={(e) => handleChange('qty', e.target.value)} />
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Description <span className="so-star">*</span></label>
                                <input type="text" className="so-input" value={formData.description || ''} onChange={(e) => handleChange('description', e.target.value)} />
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Rate</label>
                                <input type="number" className="so-input" style={{ textAlign: 'right' }} value={formData.rate || ''} onChange={(e) => handleChange('rate', e.target.value)} />
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Receipt Document Type</label>
                                <input type="text" className="so-input" value={formData.receipt_document_type || ''} onChange={(e) => handleChange('receipt_document_type', e.target.value)} />
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Amount <span className="so-star">*</span></label>
                                <input type="number" className="so-input" style={{ textAlign: 'right' }} value={formData.amount || ''} onChange={(e) => handleChange('amount', e.target.value)} />
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Receipt Document</label>
                                <input type="text" className="so-input" value={formData.receipt_document || ''} onChange={(e) => handleChange('receipt_document', e.target.value)} />
                            </div>
                            <div className="so-fg">
                                <label className="so-label">Applicable Charges</label>
                                <input type="number" className="so-input" style={{ textAlign: 'right', background: "var(--bg-disabled, #f8fafc)" }} value={formData.applicable_charges || ''} disabled />
                            </div>
                        </div>

                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "20px", marginTop: "10px" }}>
                            <h3 style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "var(--text-main, #0f172a)" }}>Accounting Dimensions</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div className="so-fg" style={{ position: "relative" }}>
                                    <label className="so-label">Cost Center</label>
                                    <input 
                                        type="text" 
                                        className="so-input" 
                                        placeholder="" 
                                        value={formData.cost_center || ''} 
                                        onChange={e => handleChange('cost_center', e.target.value)}
                                        onFocus={() => setActiveDropdownId('cost_center')}
                                        onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                                        style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                                    />
                                    {activeDropdownId === 'cost_center' && (
                                        <div className="frappe-dropdown">
                                            {availableCostCenters
                                                .filter(cc => (cc.cost_center_name || cc.id || "").toLowerCase().includes((formData.cost_center || "").toLowerCase()))
                                                .map(cc => (
                                                    <div key={cc.id} className="frappe-dropdown-item" onMouseDown={(e) => {
                                                        e.preventDefault();
                                                        handleChange("cost_center", cc.cost_center_name || cc.id);
                                                        setActiveDropdownId(null);
                                                    }}>
                                                        {cc.cost_center_name || cc.id}
                                                    </div>
                                                ))}
                                            {availableCostCenters
                                                .filter(cc => (cc.cost_center_name || cc.id || "").toLowerCase().includes((formData.cost_center || "").toLowerCase())).length === 0 && (
                                                    <div className="frappe-dropdown-item" style={{ color: "#94a3b8", cursor: "default", fontStyle: "italic" }}>No items found</div>
                                            )}
                                            <div className="frappe-dropdown-action" onMouseDown={(e) => {
                                                e.preventDefault();
                                                navigate("/cost-centers/new");
                                            }}>
                                                + Create New Cost Center
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                );

            default: return null;
        }
    };

    return (
        <div
            onClick={handleSaveAndClose}
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                padding: '5vh 20px',
                background: 'rgba(15, 23, 42, 0.45)',
                backdropFilter: 'blur(2px)'
            }}
        >
        <div onClick={e => e.stopPropagation()} style={{
            width: '900px',
            maxWidth: '95vw',
            maxHeight: '90vh',
            overflowY: 'auto',
            border: '1px solid #dde3ea',
            borderRadius: '10px',
            background: 'var(--bg-surface, #fff)',
            boxShadow: '0 20px 40px -8px rgba(0,0,0,0.18), 0 8px 16px -4px rgba(0,0,0,0.1)'
        }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 16px',
                borderBottom: '1px solid #e2e8f0',
                background: 'var(--bg-surface, #fff)',
                borderRadius: '6px 6px 0 0'
            }}>
                <h2 className="modal-title-text" style={{ fontSize: '15px', fontWeight: '700', margin: 0, color: 'var(--text-main, #0f172a)' }}>
                    Editing Row #{rowIndex + 1}
                </h2>

                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {/* Delete */}
                    <button type="button" onClick={() => { onRemove(rowIndex); onClose(); }}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '30px', height: '30px', borderRadius: '6px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', cursor: 'pointer' }}>
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                    {/* Insert Below */}
                    <button type="button" className="so-btn-ghost" onClick={() => { onInsertBelow(rowIndex); handleSaveAndClose(); }}>Insert Below</button>
                    {/* Insert Above */}
                    <button type="button" className="so-btn-ghost" onClick={() => { onInsertAbove(rowIndex); handleSaveAndClose(); }}>Insert Above</button>
                    {/* Duplicate */}
                    <button type="button" className="so-btn-ghost" onClick={() => { onDuplicate(rowIndex, formData); handleSaveAndClose(); }}
                        style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        Duplicate
                    </button>
                    {/* Move */}
                    <div style={{ position: 'relative' }}>
                        <button type="button" className="so-btn-ghost" onClick={() => setShowMoveDropdown(!showMoveDropdown)}
                            style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            Move
                            <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </button>
                        {showMoveDropdown && (
                            <div className="modal-dropdown-bg" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '4px', borderRadius: '6px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', padding: '4px', zIndex: 200, width: '120px', border: '1px solid #e2e8f0', background: '#fff' }}>
                                <button type="button" onClick={() => { onMove(rowIndex, 'up'); setShowMoveDropdown(false); }}
                                    style={{ width: '100%', textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', fontSize: '13px', cursor: 'pointer', borderRadius: '4px' }}>Move Up</button>
                                <button type="button" onClick={() => { onMove(rowIndex, 'down'); setShowMoveDropdown(false); }}
                                    style={{ width: '100%', textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', fontSize: '13px', cursor: 'pointer', borderRadius: '4px' }}>Move Down</button>
                            </div>
                        )}
                    </div>
                    {/* Close */}
                    <button type="button" onClick={handleSaveAndClose}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '30px', height: '30px', borderRadius: '50%', background: '#e2e8f0', color: '#374151', border: 'none', cursor: 'pointer' }}>
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
            </div>

            {/* Body */}
            <div style={{ padding: '20px 20px 16px' }}>
                {renderFields()}
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderTop: '1px solid #e2e8f0', background: 'var(--bg-surface, #f9fafb)', borderRadius: '0 0 6px 6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '12px' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '14px', height: '14px' }}><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="6" y1="8" x2="6" y2="8"></line><line x1="10" y1="8" x2="10" y2="8"></line><line x1="6" y1="12" x2="6" y2="12"></line><line x1="18" y1="16" x2="6" y2="16"></line></svg>
                    <span>Shortcuts:</span>
                    <kbd style={{ padding: '1px 5px', borderRadius: '3px', fontSize: '11px', fontWeight: '600', background: '#f1f5f9', border: '1px solid #cbd5e1' }}>Ctrl + Up</kbd>
                    <kbd style={{ padding: '1px 5px', borderRadius: '3px', fontSize: '11px', fontWeight: '600', background: '#f1f5f9', border: '1px solid #cbd5e1' }}>Ctrl + Down</kbd>
                    <kbd style={{ padding: '1px 5px', borderRadius: '3px', fontSize: '11px', fontWeight: '600', background: '#f1f5f9', border: '1px solid #cbd5e1' }}>ESC</kbd>
                </div>
                <button type="button" onClick={handleSaveAndClose}
                    style={{ padding: '5px 14px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', color: '#374151' }}>
                    Insert Below
                </button>
            </div>
        </div>
        </div>
    );
};

export default LandedCostVoucherRowEditor;