import React, { useState, useRef, useEffect } from 'react';
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
import ToggleSwitch from '../common/ToggleSwitch';
import { useNavigate, useLocation } from 'react-router-dom';

const CustomizeRowModal = ({
    isOpen,
    onClose,
    rowData,
    rowIndex,
    onSave,
    onAction, // (actionType, index) => {} for Insert Below, etc.
    onNavigate, // (newIndex) => {} for Ctrl+Up / Ctrl+Down
    totalRows,
    availableItems,
    warehouses,
    uoms = [],
    projects = [],
    costCenters = [],
    accounts = [],
    isReadOnly,
    onBeforeNavigate
}) => {
    if (!isOpen || !rowData) return null;

    const navigate = useNavigate();
    const location = useLocation();
    const [localData, setLocalData] = useState({ ...rowData });
    const [showMore, setShowMore] = useState(false);
    const [isRateFocused, setIsRateFocused] = useState(false);
    const [expandedSections, setExpandedSections] = useState(() => {
        const targetField = sessionStorage.getItem('mrCustomizeRowTargetField');
        return {
            description: true,
            quantity: true,
            manufacture: false,
            accountingDimensions: targetField === 'project' || targetField === 'cost_center'
        };
    });

    const navigateToCreate = (path, targetField) => {
        try {
            sessionStorage.setItem('mrCustomizeRowReturnIndex', String(rowIndex));
            sessionStorage.setItem('mrCustomizeRowTargetField', targetField);
            sessionStorage.setItem('mrCustomizeRowDraft', JSON.stringify(localData));
        } catch (e) { }
        if (onBeforeNavigate) onBeforeNavigate();
        const returnPath = `${location.pathname}${location.search || ''}`;
        if (path === '/items/new') {
            sessionStorage.setItem('itemTableReturnUrl', returnPath);
            navigate('/items/new');
        } else {
            navigate(path, { state: { returnTo: returnPath, returnUrl: returnPath } });
        }
    };

    const editorRef = useRef(null);

    useEffect(() => {
        setLocalData({ ...rowData });
        if (editorRef.current) {
            editorRef.current.innerHTML = rowData.description || '';
        }
    }, [rowData]);

    const handleChange = (field, value) => {
        const updated = { ...localData, [field]: value };
        setLocalData(updated);
        onSave(rowIndex, updated);
    };

    const toggleSection = (section) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleEditorChange = () => {
        if (editorRef.current) {
            handleChange('description', editorRef.current.innerHTML);
        }
    };

    const execCommand = (cmd, value = null) => {
        document.execCommand(cmd, false, value);
        editorRef.current?.focus();
        handleEditorChange();
    };

    const handleClose = () => {
        onClose();
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                handleClose();
            } else if (e.ctrlKey && e.key === 'ArrowUp') {
                e.preventDefault();
                if (rowIndex > 0) onNavigate(rowIndex - 1);
            } else if (e.ctrlKey && e.key === 'ArrowDown') {
                e.preventDefault();
                if (rowIndex < totalRows - 1) onNavigate(rowIndex + 1);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleClose, rowIndex, totalRows, onNavigate]);

    return (
        <div className="cr-modal-overlay">
            <div className="cr-modal-content fade-in">
                <div className="cr-header">
                    <h2 className="cr-title">Editing Row #{rowIndex + 1}</h2>
                    <div className="cr-actions">
                        {!isReadOnly && (
                            <div className="cr-action-buttons">
                                <button type="button" className="cr-btn-icon cr-btn-danger" onClick={() => onAction('delete', rowIndex)} title="Delete">
                                    <Trash2 size={16} />
                                </button>
                                <button type="button" className="cr-btn" onClick={() => onAction('insertBelow', rowIndex)}>Insert Below</button>
                                <button type="button" className="cr-btn" onClick={() => onAction('insertAbove', rowIndex)}>Insert Above</button>
                                <button type="button" className="cr-btn" onClick={() => onAction('duplicate', rowIndex)}>Duplicate</button>
                                <div style={{ position: 'relative' }}>
                                    <button type="button" className="cr-btn" onClick={() => setShowMore(!showMore)}>
                                        More <ChevronDown size={14} style={{ marginLeft: 4 }} />
                                    </button>
                                    {showMore && (
                                        <div className="cr-more-dropdown fade-in">
                                            <button type="button" className="cr-more-item" onClick={() => setShowMore(false)}>Move</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        <button type="button" className="cr-btn-close" onClick={handleClose}>✕</button>
                    </div>
                </div>

                <div className="cr-body">
                    {/* Main Info */}
                    <div className="cr-grid">
                        <div className="cr-fg">
                            <label className="cr-label">Item Code <span className="cr-star">*</span></label>
                            <SearchableSelect
                                value={localData.item_code || ''}
                                onChange={val => {
                                    const selectedItem = (availableItems || []).find(i => i.item_code === val);
                                    const updated = { ...localData, item_code: val };
                                    if (selectedItem) {
                                        if (selectedItem.item_name) updated.item_name = selectedItem.item_name;
                                        const uomVal = selectedItem.stock_uom_name || selectedItem.stock_uom_id || selectedItem.stock_uom || selectedItem.uom || '';
                                        if (uomVal) {
                                            updated.uom = updated.uom || uomVal;
                                            updated.stock_uom = updated.stock_uom || uomVal;
                                        }
                                        if (selectedItem.standard_rate !== undefined && selectedItem.standard_rate !== null && !updated.rate) {
                                            updated.rate = selectedItem.standard_rate;
                                        }
                                    }
                                    setLocalData(updated);
                                    onSave(rowIndex, updated);
                                }}
                                options={availableItems.map(i => ({ value: i.item_code, label: `${i.item_code}${i.item_name ? ` - ${i.item_name}` : ''}` }))}
                                placeholder=""
                                isReadOnly={isReadOnly}
                                onCreateNew={() => navigateToCreate('/items/new', 'item_code')}
                                createNewText="+ Create New Item"
                                menuPlacement="top"
                            />
                        </div>
                        <div className="cr-fg">
                            <label className="cr-label">Required By <span className="cr-star">*</span></label>
                            <input type="date" className="cr-input" value={localData.required_by || ''} onChange={e => handleChange('required_by', e.target.value)} onClick={(e) => { if (!isReadOnly) try { e.target.showPicker(); } catch (_) { } }} disabled={isReadOnly} />
                        </div>
                        <div className="cr-fg">
                            <label className="cr-label">Item Name</label>
                            <input type="text" className="cr-input" value={localData.item_name || ''} onChange={e => handleChange('item_name', e.target.value)} disabled={isReadOnly} />
                        </div>
                    </div>

                    <div className="cr-divider" />

                    {/* Description */}
                    <div className="cr-section">
                        <div className="cr-section-header" onClick={() => toggleSection('description')}>
                            <span className="cr-section-title">Description</span>
                            {expandedSections.description ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                        {expandedSections.description && (
                            <div className="cr-section-content">
                                <div className="cr-fg">
                                    <label className="cr-label">Description</label>
                                    <div className="cr-editor-wrapper">
                                        <div className="cr-editor-toolbar">
                                            <select onChange={e => execCommand("formatBlock", e.target.value)} defaultValue="p" disabled={isReadOnly}>
                                                <option value="p">Normal</option>
                                                <option value="h1">Heading 1</option>
                                                <option value="h2">Heading 2</option>
                                                <option value="h3">Heading 3</option>
                                            </select>
                                            <div className="cr-toolbar-divider" />
                                            <button type="button" onMouseDown={e => { e.preventDefault(); execCommand('bold'); }} disabled={isReadOnly}>B</button>
                                            <button type="button" onMouseDown={e => { e.preventDefault(); execCommand('italic'); }} disabled={isReadOnly}>I</button>
                                            <button type="button" onMouseDown={e => { e.preventDefault(); execCommand('underline'); }} disabled={isReadOnly}>U</button>
                                            <button type="button" onMouseDown={e => { e.preventDefault(); execCommand('strikeThrough'); }} disabled={isReadOnly} style={{ textDecoration: 'line-through' }}>S</button>
                                            <div className="cr-toolbar-divider" />
                                            <button type="button" onMouseDown={e => { e.preventDefault(); execCommand('insertUnorderedList'); }} disabled={isReadOnly}>≡</button>
                                            <button type="button" onMouseDown={e => { e.preventDefault(); execCommand('insertOrderedList'); }} disabled={isReadOnly}>1.</button>
                                        </div>
                                        <div
                                            ref={editorRef}
                                            className="cr-editor-content"
                                            contentEditable={!isReadOnly}
                                            onBlur={handleEditorChange}
                                            suppressContentEditableWarning
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="cr-divider" />

                    {/* Quantity and Warehouse */}
                    <div className="cr-section">
                        <div className="cr-section-header" style={{ cursor: 'default' }}>
                            <span className="cr-section-title">Quantity and Warehouse</span>
                        </div>
                        <div className="cr-section-content">
                            <div className="cr-grid">
                                <div className="cr-fg">
                                    <label className="cr-label">Quantity <span className="cr-star">*</span></label>
                                    <input type="number" className="cr-input" value={localData.quantity || ''} onChange={e => handleChange('quantity', e.target.value)} disabled={isReadOnly} />
                                </div>
                                <div className="cr-fg">
                                    <label className="cr-label">UOM <span className="cr-star">*</span></label>
                                    <SearchableSelect
                                        value={localData.uom || ''}
                                        onChange={val => handleChange('uom', val)}
                                        options={uoms.map(u => ({ value: u.uom_name, label: u.uom_name }))}
                                        placeholder=""
                                        isReadOnly={isReadOnly}
                                        onCreateNew={() => navigateToCreate('/uom/new', 'uom')}
                                        createNewText="+ Create New UOM"
                                        menuPlacement="top"
                                    />
                                </div>
                                <div className="cr-fg">
                                    <label className="cr-label">Stock UOM <span className="cr-star">*</span></label>
                                    <SearchableSelect
                                        value={localData.stock_uom || ''}
                                        onChange={val => handleChange('stock_uom', val)}
                                        options={uoms.map(u => ({ value: u.uom_name, label: u.uom_name }))}
                                        placeholder=""
                                        isReadOnly={isReadOnly}
                                        onCreateNew={() => navigateToCreate('/uom/new', 'stock_uom')}
                                        createNewText="+ Create New UOM"
                                        menuPlacement="top"
                                    />
                                </div>
                                <div className="cr-fg">
                                    <label className="cr-label">UOM Conversion Factor <span className="cr-star">*</span></label>
                                    <input type="number" className="cr-input" value={localData.uom_conversion_factor || ''} onChange={e => handleChange('uom_conversion_factor', e.target.value)} disabled={isReadOnly} />
                                </div>
                                <div className="cr-fg">
                                    <label className="cr-label">Target Warehouse</label>
                                    <SearchableSelect
                                        value={localData.target_warehouse || ''}
                                        onChange={val => handleChange('target_warehouse', val)}
                                        options={warehouses.map(w => ({ value: w.warehouse_name, label: w.warehouse_name }))}
                                        placeholder=""
                                        isReadOnly={isReadOnly}
                                        onCreateNew={() => navigateToCreate('/warehouses/new', 'target_warehouse')}
                                        createNewText="+ Create New Warehouse"
                                        menuPlacement="top"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="cr-divider" />

                    {/* Rate */}
                    <div className="cr-section">
                        <div className="cr-section-content">
                            <div className="cr-fg">
                                <label className="cr-label">Rate</label>
                                <input
                                    type={isRateFocused ? "number" : "text"}
                                    step="0.01"
                                    className="cr-input"
                                    value={isRateFocused ? (localData.rate ?? '') : Number(localData.rate || 0).toFixed(2)}
                                    onFocus={() => setIsRateFocused(true)}
                                    onBlur={() => setIsRateFocused(false)}
                                    onChange={e => handleChange('rate', e.target.value)}
                                    disabled={isReadOnly}
                                    style={{ maxWidth: '48%', textAlign: 'right' }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="cr-divider" />

                    {/* Accounting Details */}
                    <div className="cr-section">
                        <div className="cr-section-header" style={{ cursor: 'default' }}>
                            <span className="cr-section-title">Accounting Details</span>
                        </div>
                        <div className="cr-section-content">
                            <div className="cr-grid">
                                <div className="cr-fg">
                                    <label className="cr-label">Expense Account</label>
                                    <SearchableSelect
                                        value={localData.expense_account || ''}
                                        onChange={val => handleChange('expense_account', val)}
                                        options={accounts.map(a => ({ value: a.account_name, label: a.account_name }))}
                                        placeholder=""
                                        isReadOnly={isReadOnly}
                                        onCreateNew={() => navigateToCreate('/accounts/new', 'expense_account')}
                                        createNewText="+ Create New Account"
                                        menuPlacement="top"
                                    />
                                </div>
                                <div className="cr-fg">
                                    <label className="cr-label">WIP Composite Asset</label>
                                    <SearchableSelect
                                        value={localData.wip_composite_asset || ''}
                                        onChange={val => handleChange('wip_composite_asset', val)}
                                        options={accounts.map(a => ({ value: a.account_name, label: a.account_name }))}
                                        placeholder=""
                                        isReadOnly={isReadOnly}
                                        onCreateNew={() => navigateToCreate('/accounts/new', 'wip_composite_asset')}
                                        createNewText="+ Create New Account"
                                        menuPlacement="top"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="cr-divider" />

                    {/* Manufacture */}
                    <div className="cr-section">
                        <div className="cr-section-header" onClick={() => toggleSection('manufacture')}>
                            <span className="cr-section-title">Manufacture</span>
                            {expandedSections.manufacture ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                        {expandedSections.manufacture && (
                            <div className="cr-section-content">
                                <div className="cr-grid">
                                    <div className="cr-fg">
                                        <label className="cr-label">Manufacturer</label>
                                        <input type="text" className="cr-input" value={localData.manufacturer || ''} onChange={e => handleChange('manufacturer', e.target.value)} disabled={isReadOnly} />
                                    </div>
                                    <div className="cr-fg">
                                        <label className="cr-label">BOM No</label>
                                        <input type="text" className="cr-input" value={localData.bom_no || ''} onChange={e => handleChange('bom_no', e.target.value)} disabled={isReadOnly} />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="cr-divider" />

                    {/* Accounting Dimensions */}
                    <div className="cr-section">
                        <div className="cr-section-header" onClick={() => toggleSection('accountingDimensions')}>
                            <span className="cr-section-title">Accounting Dimensions</span>
                            {expandedSections.accountingDimensions ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                        {expandedSections.accountingDimensions && (
                            <div className="cr-section-content">
                                <div className="cr-grid">
                                    <div className="cr-fg">
                                        <label className="cr-label">Project</label>
                                        <SearchableSelect
                                            value={localData.project || ''}
                                            onChange={val => handleChange('project', val)}
                                            options={projects.map(p => ({ value: p.project_name || p.projectName, label: p.project_name || p.projectName }))}
                                            placeholder=""
                                            isReadOnly={isReadOnly}
                                            onCreateNew={() => navigateToCreate('/create-project', 'project')}
                                            createNewText="+ Create New Project"
                                            menuPlacement="top"
                                        />
                                    </div>
                                    <div className="cr-fg">
                                        <label className="cr-label">Cost Center</label>
                                        <SearchableSelect
                                            value={localData.cost_center || ''}
                                            onChange={val => handleChange('cost_center', val)}
                                            options={costCenters.map(c => ({ value: c.cost_center_name, label: c.cost_center_name }))}
                                            placeholder=""
                                            isReadOnly={isReadOnly}
                                            onCreateNew={() => navigateToCreate('/cost-centers/new', 'cost_center')}
                                            createNewText="+ Create New Cost Center"
                                            menuPlacement="top"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="cr-divider" style={{ margin: '30px 0' }} />

                    <div className="cr-fg-checkbox">
                        <ToggleSwitch
                            id="pageBreak"
                            checked={localData.page_break || false}
                            onChange={e => handleChange('page_break', e.target.checked)}
                            disabled={isReadOnly}
                            label="Page Break"
                            labelClassName="cr-label"
                            labelStyle={{ marginBottom: 0, textTransform: 'none' }}
                        />
                    </div>

                </div>

                <div className="cr-footer">
                    <div className="cr-shortcuts">
                        <span style={{ marginRight: '8px', color: '#64748b', display: 'flex', alignItems: 'center' }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '16px', height: '16px', marginRight: '6px' }}><rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect><line x1="6" y1="8" x2="6" y2="8"></line><line x1="10" y1="8" x2="10" y2="8"></line><line x1="14" y1="8" x2="14" y2="8"></line><line x1="18" y1="8" x2="18" y2="8"></line><line x1="6" y1="12" x2="6" y2="12"></line><line x1="10" y1="12" x2="10" y2="12"></line><line x1="14" y1="12" x2="14" y2="12"></line><line x1="18" y1="12" x2="18" y2="12"></line><line x1="7" y1="16" x2="17" y2="16"></line></svg>
                            Shortcuts:
                        </span>
                        <kbd>Ctrl + Up</kbd> . <kbd>Ctrl + Down</kbd> . <kbd>ESC</kbd>
                    </div>
                    {!isReadOnly && (
                        <button type="button" className="cr-btn cr-btn-primary" onClick={() => onAction('insertBelow', rowIndex)}>Insert Below</button>
                    )}
                </div>
            </div>

            <style>{`
        .cr-modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.4); z-index: 1000; display: flex; align-items: flex-start; justify-content: center; padding-top: 40px; overflow-y: auto; }
        .cr-modal-content { background: #ffffff; width: 100%; max-width: 900px; min-height: 500px; border-radius: 8px; box-shadow: 0 4px 24px rgba(0,0,0,0.15); display: flex; flex-direction: column; margin-bottom: 40px; }
        .cr-header { padding: 16px 24px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: #fff; border-radius: 8px 8px 0 0; z-index: 10; }
        .cr-title { font-size: 18px; font-weight: 600; color: #1e293b; margin: 0; }
        .cr-actions { display: flex; align-items: center; gap: 8px; flex: 1; justify-content: flex-end; }
        .cr-action-buttons { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; justify-content: flex-end; }
        .cr-btn { padding: 6px 12px; font-size: 13px; font-weight: 500; color: #475569; background: #f1f5f9; border: 1px solid transparent; border-radius: 4px; cursor: pointer; transition: 0.15s; display: flex; align-items: center; }
        .cr-btn:hover { background: #e2e8f0; }
        .cr-btn-primary { background: #f1f5f9; color: #0f172a; }
        .cr-btn-primary:hover { background: #e2e8f0; }
        .cr-btn-icon { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 4px; border: none; cursor: pointer; transition: 0.15s; }
        .cr-btn-danger { background: #fee2e2; color: #ef4444; }
        .cr-btn-danger:hover { background: #fecaca; }
        .cr-btn-close { width: 32px; height: 32px; background: transparent; border: none; font-size: 20px; color: #64748b; cursor: pointer; margin-left: 12px; }
        .cr-dropdown { position: relative; }
        .cr-body { padding: 24px 32px; }
        .cr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .cr-fg { display: flex; flex-direction: column; gap: 6px; }
        .cr-fg-checkbox { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
        .cr-label { font-size: 13px; color: #475569; font-weight: 500; }
        .cr-star { color: #ef4444; }
        .cr-input { height: 36px; border: 1px solid #cbd5e1; border-radius: 6px; padding: 0 12px; font-size: 13.5px; outline: none; transition: border-color 0.15s; width: 100%; box-sizing: border-box; }
        .cr-input:focus { border-color: #3b82f6; }
        .cr-input:disabled { background: #f8fafc; color: #94a3b8; }
        .cr-divider { height: 1px; background: #f1f5f9; margin: 24px 0; }
        .cr-section { margin-bottom: 16px; }
        .cr-section-header { display: flex; align-items: center; gap: 8px; cursor: pointer; color: #1e293b; user-select: none; margin-bottom: 12px; }
        .cr-section-title { font-size: 15px; font-weight: 600; }
        .cr-section-content { padding-top: 8px; }
        .cr-editor-wrapper { border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden; }
        .cr-editor-toolbar { padding: 8px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; display: flex; gap: 4px; align-items: center; }
        .cr-editor-toolbar select { height: 26px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 12px; outline: none; padding: 0 8px; }
        .cr-editor-toolbar button { width: 28px; height: 28px; border: none; background: transparent; border-radius: 4px; cursor: pointer; font-size: 13px; font-family: serif; display: flex; align-items: center; justify-content: center; }
        .cr-editor-toolbar button:hover:not(:disabled) { background: #e2e8f0; }
        .cr-toolbar-divider { width: 1px; height: 16px; background: #cbd5e1; margin: 0 4px; }
        .cr-editor-content { min-height: 200px; padding: 12px; font-size: 14px; outline: none; line-height: 1.6; background: #fff; }
        .cr-footer { padding: 16px 24px; border-top: 1px solid #e2e8f0; background: #fff; border-radius: 0 0 8px 8px; display: flex; justify-content: space-between; align-items: center; }
        .cr-shortcuts { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #64748b; }
        .cr-shortcuts kbd { background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 4px; padding: 2px 6px; font-family: 'DM Sans', sans-serif; font-size: 11.5px; font-weight: 500; color: #475569; }
        .fade-in { animation: fadeIn 0.2s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .cr-more-dropdown { position: absolute; top: 100%; right: 0; margin-top: 4px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); width: 140px; padding: 4px; z-index: 50; display: flex; flex-direction: column; }
        .cr-more-item { padding: 8px 12px; border: none; background: transparent; text-align: left; font-size: 13px; font-weight: 500; color: #475569; border-radius: 4px; cursor: pointer; transition: background 0.15s; }
        .cr-more-item:hover { background: #f1f5f9; color: #0f172a; }

        @media (max-width: 768px) {
          .cr-desktop-actions { display: none !important; }
          .cr-mobile-actions { display: flex !important; }
          .cr-title { font-size: 16px; margin-bottom: 4px; }
          .cr-header { flex-direction: column; align-items: flex-start; gap: 12px; position: relative; padding-right: 48px; }
          .cr-actions { flex-wrap: wrap; justify-content: flex-start; width: 100%; }
          .cr-btn-close { position: absolute; right: 16px; top: 16px; margin-left: 0; }
          .cr-grid { grid-template-columns: 1fr; gap: 16px; }
          .cr-body { padding: 16px; }
          .cr-footer { padding: 16px; flex-direction: column; align-items: stretch; gap: 16px; }
          .cr-footer > button { width: 100%; justify-content: center; }
          .cr-shortcuts { flex-wrap: wrap; justify-content: center; }
        }

        /* ── DARK THEME ── */
        html[data-theme="dark"] .cr-modal-overlay, [data-theme="dark"] .cr-modal-overlay { background: rgba(0,0,0,0.6); }
        html[data-theme="dark"] .cr-modal-content, [data-theme="dark"] .cr-modal-content { background: #111A24; box-shadow: 0 4px 32px rgba(0,0,0,0.5); }
        html[data-theme="dark"] .cr-header, [data-theme="dark"] .cr-header { background: #0D141D; border-color: #263445; }
        html[data-theme="dark"] .cr-title, [data-theme="dark"] .cr-title { color: #F1F5F9; }
        html[data-theme="dark"] .cr-btn, [data-theme="dark"] .cr-btn { background: #182330; color: #CBD5E1; border-color: #263445; }
        html[data-theme="dark"] .cr-btn:hover, [data-theme="dark"] .cr-btn:hover { background: #223042; color: #F1F5F9; }
        html[data-theme="dark"] .cr-btn-primary, [data-theme="dark"] .cr-btn-primary { background: #182330; color: #F1F5F9; }
        html[data-theme="dark"] .cr-btn-primary:hover, [data-theme="dark"] .cr-btn-primary:hover { background: #223042; }
        html[data-theme="dark"] .cr-btn-danger, [data-theme="dark"] .cr-btn-danger { background: rgba(220,38,38,0.12); color: #f87171; }
        html[data-theme="dark"] .cr-btn-danger:hover, [data-theme="dark"] .cr-btn-danger:hover { background: rgba(220,38,38,0.2); }
        html[data-theme="dark"] .cr-btn-close, [data-theme="dark"] .cr-btn-close { color: #94A3B8; }
        html[data-theme="dark"] .cr-btn-close:hover, [data-theme="dark"] .cr-btn-close:hover { color: #F1F5F9; }
        html[data-theme="dark"] .cr-body, [data-theme="dark"] .cr-body { background: #111A24; }
        html[data-theme="dark"] .cr-label, [data-theme="dark"] .cr-label { color: #94A3B8; }
        html[data-theme="dark"] .cr-input, [data-theme="dark"] .cr-input { background: #182330; border-color: #263445; color: #F1F5F9; }
        html[data-theme="dark"] .cr-input:focus, [data-theme="dark"] .cr-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.12); }
        html[data-theme="dark"] .cr-input:disabled, [data-theme="dark"] .cr-input:disabled { background: #151F2B; color: #64748b; }
        html[data-theme="dark"] .cr-divider, [data-theme="dark"] .cr-divider { background: #1E293B; }
        html[data-theme="dark"] .cr-section-header, [data-theme="dark"] .cr-section-header { color: #F1F5F9; }
        html[data-theme="dark"] .cr-section-title, [data-theme="dark"] .cr-section-title { color: #F1F5F9; }
        html[data-theme="dark"] .cr-editor-wrapper, [data-theme="dark"] .cr-editor-wrapper { border-color: #263445; }
        html[data-theme="dark"] .cr-editor-toolbar, [data-theme="dark"] .cr-editor-toolbar { background: #151F2B; border-color: #263445; }
        html[data-theme="dark"] .cr-editor-toolbar select, [data-theme="dark"] .cr-editor-toolbar select { background: #182330; border-color: #263445; color: #CBD5E1; }
        html[data-theme="dark"] .cr-editor-toolbar button, [data-theme="dark"] .cr-editor-toolbar button { color: #94A3B8; }
        html[data-theme="dark"] .cr-editor-toolbar button:hover:not(:disabled), [data-theme="dark"] .cr-editor-toolbar button:hover:not(:disabled) { background: #263445; }
        html[data-theme="dark"] .cr-toolbar-divider, [data-theme="dark"] .cr-toolbar-divider { background: #263445; }
        html[data-theme="dark"] .cr-editor-content, [data-theme="dark"] .cr-editor-content { background: #0B1118; color: #E2E8F0; }
        html[data-theme="dark"] .cr-footer, [data-theme="dark"] .cr-footer { background: #0D141D; border-color: #263445; }
        html[data-theme="dark"] .cr-shortcuts, [data-theme="dark"] .cr-shortcuts { color: #64748b; }
        html[data-theme="dark"] .cr-shortcuts kbd, [data-theme="dark"] .cr-shortcuts kbd { background: #182330; border-color: #263445; color: #94A3B8; }
        html[data-theme="dark"] .cr-more-dropdown, [data-theme="dark"] .cr-more-dropdown { background: #182330; border-color: #263445; }
        html[data-theme="dark"] .cr-more-item, [data-theme="dark"] .cr-more-item { color: #CBD5E1; }
        html[data-theme="dark"] .cr-more-item:hover, [data-theme="dark"] .cr-more-item:hover { background: #223042; color: #F1F5F9; }
      `}</style>
        </div>
    );
};

export default CustomizeRowModal;

