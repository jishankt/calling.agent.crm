import React, { useState, useEffect } from 'react';
import { Trash2, ChevronDown, ChevronUp, ArrowUp, ArrowDown } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
import { useNavigate } from 'react-router-dom';

const PickListCustomizeRowModal = ({
    isOpen,
    onClose,
    rowData,
    rowIndex,
    onSave,
    onAction, // (actionType, index) => {} for Insert Below, duplicate, delete, etc.
    onNavigate, // (newIndex) => {} for Ctrl+Up / Ctrl+Down
    totalRows,
    itemsList = [],
    warehouses = [],
    materialRequests = [],
    salesOrders = [],
    itemGroups = [],
    purpose = "",
    defaultWarehouse = "",
    isReadOnly = false
}) => {
    if (!isOpen || !rowData) return null;

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
    const navigate = useNavigate();
    const [localData, setLocalData] = useState({ ...rowData });
    const [showMore, setShowMore] = useState(false);
    const isMaterialTransfer = purpose === "Material Transfer";
    const isDelivery = purpose === "Delivery";
    const hasConversionFields = isMaterialTransfer || isDelivery;

    const [localSalesOrders, setLocalSalesOrders] = useState(salesOrders);
    const [localItemGroups, setLocalItemGroups] = useState(itemGroups);
    const [localMaterialRequests, setLocalMaterialRequests] = useState(materialRequests);
    const [localWarehouses, setLocalWarehouses] = useState(warehouses);
    const [localItemsList, setLocalItemsList] = useState(itemsList);

    useEffect(() => {
        setLocalData({ ...rowData });
    }, [rowData]);

    useEffect(() => {
        if (salesOrders && salesOrders.length > 0) setLocalSalesOrders(salesOrders);
    }, [salesOrders]);

    useEffect(() => {
        if (itemGroups && itemGroups.length > 0) setLocalItemGroups(itemGroups);
    }, [itemGroups]);

    useEffect(() => {
        if (materialRequests && materialRequests.length > 0) setLocalMaterialRequests(materialRequests);
    }, [materialRequests]);

    useEffect(() => {
        if (warehouses && warehouses.length > 0) setLocalWarehouses(warehouses);
    }, [warehouses]);

    useEffect(() => {
        if (itemsList && itemsList.length > 0) setLocalItemsList(itemsList);
    }, [itemsList]);

    useEffect(() => {
        if (!isOpen) return;
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) };

        if (!localSalesOrders || localSalesOrders.length === 0) {
            fetch(`${API_BASE_URL}/sales-orders/`, { headers })
                .then(r => r.ok ? r.json() : [])
                .then(d => setLocalSalesOrders(Array.isArray(d) ? d : (d.items || [])))
                .catch(() => {});
        }

        if (!localItemGroups || localItemGroups.length === 0) {
            fetch(`${API_BASE_URL}/items/groups/?limit=500`, { headers })
                .then(r => r.ok ? r.json() : [])
                .then(d => setLocalItemGroups(Array.isArray(d) ? d : (d.items || [])))
                .catch(() => {});
        }

        if (!localMaterialRequests || localMaterialRequests.length === 0) {
            fetch(`${API_BASE_URL}/material-requests/`, { headers })
                .then(r => r.ok ? r.json() : [])
                .then(d => setLocalMaterialRequests(Array.isArray(d) ? d : (d.items || [])))
                .catch(() => {});
        }
    }, [isOpen]);

    const handleChange = (field, value) => {
        const updated = { ...localData, [field]: value };
        setLocalData(updated);
        onSave(rowIndex, updated);
    };

    const handleItemCodeChange = (val) => {
        const currentItems = localItemsList.length > 0 ? localItemsList : itemsList;
        const selectedItem = currentItems.find(i => (i.item_code || i.name || i.id) === val);
        const uom = selectedItem ? (selectedItem.stock_uom_name || selectedItem.stock_uom_id || selectedItem.stock_uom || "Nos") : (localData.stock_uom || "Nos");
        const updated = {
            ...localData,
            item_code: val,
            item_name: selectedItem?.item_name || selectedItem?.name || localData.item_name || "",
            description: selectedItem?.description || localData.description || "",
            item_group: selectedItem?.item_group || selectedItem?.item_group_name || localData.item_group || "",
            stock_uom: uom,
            uom: localData.uom || uom || (isDelivery ? "Nos" : ""),
            uom_conversion_factor: localData.uom_conversion_factor ?? (isDelivery ? 1 : 1.0),
            warehouse: localData.warehouse || defaultWarehouse || ""
        };
        setLocalData(updated);
        onSave(rowIndex, updated);
    };

    const handleItemNameChange = (val) => {
        const currentItems = localItemsList.length > 0 ? localItemsList : itemsList;
        const selectedItem = currentItems.find(i => (i.item_name || i.name || i.item_code) === val);
        if (selectedItem) {
            const code = selectedItem.item_code || selectedItem.name || selectedItem.id;
            const uom = selectedItem.stock_uom_name || selectedItem.stock_uom_id || selectedItem.stock_uom || localData.stock_uom || "Nos";
            const updated = {
                ...localData,
                item_code: code || localData.item_code,
                item_name: selectedItem.item_name || selectedItem.name || val,
                description: selectedItem.description || localData.description || "",
                item_group: selectedItem.item_group || selectedItem.item_group_name || localData.item_group || "",
                stock_uom: uom,
                uom: localData.uom || uom || (isDelivery ? "Nos" : ""),
                uom_conversion_factor: localData.uom_conversion_factor ?? (isDelivery ? 1 : 1.0),
                warehouse: localData.warehouse || defaultWarehouse || ""
            };
            setLocalData(updated);
            onSave(rowIndex, updated);
        } else {
            handleChange('item_name', val);
        }
    };

    // Material Request options and selection logic
    const activeMRList = localMaterialRequests.length > 0 ? localMaterialRequests : materialRequests;
    const selectedMR = activeMRList.find(mr => String(mr.series || mr.id) === String(localData.material_request));

    const mrItemOptions = (selectedMR?.items && selectedMR.items.length > 0)
        ? selectedMR.items.map((it, idx) => {
            const itemVal = it.id || it.item_code || `row_${idx + 1}`;
            return {
                value: String(itemVal),
                label: `${it.item_code || 'Item'} (Qty: ${it.quantity ?? it.qty ?? 0} ${it.uom || ''})`,
                itemData: it,
                mrSeries: selectedMR.series || selectedMR.id
            };
        })
        : activeMRList.flatMap(mr => (mr.items || []).map((it, idx) => {
            const itemVal = it.id || it.item_code || `row_${idx + 1}`;
            const mrId = mr.series || mr.id;
            return {
                value: String(itemVal),
                label: `${it.item_code || 'Item'} [${mrId}] (Qty: ${it.quantity ?? it.qty ?? 0} ${it.uom || ''})`,
                itemData: it,
                mrSeries: mrId
            };
        }));

    const handleMaterialRequestItemChange = (val) => {
        const selectedOption = mrItemOptions.find(opt => String(opt.value) === String(val));
        const it = selectedOption?.itemData;
        const parentMR = selectedOption?.mrSeries || localData.material_request;

        const itemCode = it?.item_code || val;
        const currentItems = localItemsList.length > 0 ? localItemsList : itemsList;
        const foundItem = currentItems.find(i => (i.item_code || i.name || i.id) === itemCode);

        const updated = {
            ...localData,
            material_request_item: val,
            material_request: parentMR || localData.material_request || "",
            item_code: localData.item_code || itemCode,
            item_name: localData.item_name || foundItem?.item_name || foundItem?.name || "",
            description: localData.description || foundItem?.description || "",
            item_group: localData.item_group || foundItem?.item_group || foundItem?.item_group_name || "",
            stock_uom: localData.stock_uom || it?.uom || foundItem?.stock_uom || "Nos",
            uom: localData.uom || it?.uom || "Nos",
            qty: localData.qty || (it?.quantity != null ? String(it.quantity) : (it?.qty != null ? String(it.qty) : ""))
        };
        setLocalData(updated);
        onSave(rowIndex, updated);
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
    }, [rowIndex, totalRows, onNavigate]);

    return (
        <div className="cr-modal-overlay" onClick={handleClose}>
            <div className="cr-modal-content fade-in" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="cr-header">
                    <h2 className="cr-title">Editing Row #{rowIndex + 1}</h2>
                    <div className="cr-actions">
                        {!isReadOnly && (
                            <div className="cr-action-buttons">
                                <button
                                    type="button"
                                    className="cr-btn-icon cr-btn-danger"
                                    onClick={() => onAction('delete', rowIndex)}
                                    title="Delete Row"
                                >
                                    <Trash2 size={16} />
                                </button>
                                <button type="button" className="cr-btn" onClick={() => onAction('insertBelow', rowIndex)}>
                                    Insert Below
                                </button>
                                <button type="button" className="cr-btn" onClick={() => onAction('insertAbove', rowIndex)}>
                                    Insert Above
                                </button>
                                <button type="button" className="cr-btn" onClick={() => onAction('duplicate', rowIndex)}>
                                    Duplicate
                                </button>
                                <div style={{ position: 'relative' }}>
                                    <button type="button" className="cr-btn" onClick={() => setShowMore(!showMore)}>
                                        Move <ChevronDown size={14} style={{ marginLeft: 4 }} />
                                    </button>
                                    {showMore && (
                                        <div className="cr-more-dropdown fade-in">
                                            <button
                                                type="button"
                                                className="cr-more-item"
                                                disabled={rowIndex === 0}
                                                onClick={() => {
                                                    setShowMore(false);
                                                    if (rowIndex > 0) onNavigate(rowIndex - 1);
                                                }}
                                            >
                                                Move Up
                                            </button>
                                            <button
                                                type="button"
                                                className="cr-more-item"
                                                disabled={rowIndex === totalRows - 1}
                                                onClick={() => {
                                                    setShowMore(false);
                                                    if (rowIndex < totalRows - 1) onNavigate(rowIndex + 1);
                                                }}
                                            >
                                                Move Down
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        <button type="button" className="cr-btn-close" onClick={handleClose} title="Close">
                            <ChevronDown size={20} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="cr-body">
                    {/* Item Details */}
                    <div className="cr-grid">
                        <div className="cr-fg">
                            <label className="cr-label">Item <span className="cr-star">*</span></label>
                            <SearchableSelect
                                value={localData.item_code || ''}
                                onChange={handleItemCodeChange}
                                options={(localItemsList.length > 0 ? localItemsList : itemsList)
                                    .filter(it => it && (it.item_code || it.name || it.id))
                                    .map(it => {
                                        const code = it.item_code || it.name || it.id || "";
                                        const name = it.item_name || "";
                                        const uom = it.stock_uom_name || it.stock_uom_id || it.stock_uom || "";
                                        return {
                                            value: code,
                                            label: `${code}${name && name !== code ? ` - ${name}` : ''}${uom ? ` (${uom})` : ''}`
                                        };
                                    })}
                                placeholder=""
                                isReadOnly={isReadOnly}
                                onCreateNew={() => navigate('/items/new')}
                                createNewText="+ Create New Item"
                                menuPlacement="bottom"
                            />
                        </div>

                        <div className="cr-fg">
                            <label className="cr-label">Description</label>
                            <input
                                type="text"
                                className="cr-input"
                                value={localData.description || ''}
                                onChange={e => handleChange('description', e.target.value)}
                                disabled={isReadOnly}
                            />
                        </div>

                        <div className="cr-fg">
                            <label className="cr-label">Item Name</label>
                            <SearchableSelect
                                value={localData.item_name || ''}
                                onChange={handleItemNameChange}
                                options={(localItemsList.length > 0 ? localItemsList : itemsList)
                                    .filter(it => it && (it.item_name || it.item_code || it.name))
                                    .map(it => {
                                        const name = it.item_name || it.name || it.item_code || "";
                                        const code = it.item_code || it.name || it.id || "";
                                        return {
                                            value: name,
                                            label: name !== code ? `${name} (${code})` : name
                                        };
                                    })}
                                placeholder=""
                                isReadOnly={isReadOnly}
                                onCreateNew={() => navigate('/items/new')}
                                createNewText="+ Create New Item"
                                menuPlacement="bottom"
                            />
                        </div>

                        <div className="cr-fg">
                            <label className="cr-label">Item Group</label>
                            <SearchableSelect
                                value={localData.item_group || ''}
                                onChange={val => handleChange('item_group', val)}
                                options={(localItemGroups.length > 0 ? localItemGroups : itemGroups)
                                    .filter(g => g && (g.name || g.id))
                                    .map(g => ({
                                        value: g.name || g.id,
                                        label: g.name || g.id
                                    }))}
                                placeholder=""
                                isReadOnly={isReadOnly}
                                onCreateNew={() => navigate('/items/groups/new')}
                                createNewText="+ Create New Item Group"
                                menuPlacement="bottom"
                            />
                        </div>
                    </div>

                    <div style={{ marginTop: '16px' }}>
                        <div className="cr-fg" style={{ width: '100%' }}>
                            <label className="cr-label">Warehouse</label>
                            <SearchableSelect
                                value={localData.warehouse || ''}
                                onChange={val => handleChange('warehouse', val)}
                                options={(localWarehouses.length > 0 ? localWarehouses : warehouses).map(w => ({
                                    value: w.warehouse_name || w.id,
                                    label: w.warehouse_name || w.id
                                }))}
                                placeholder=""
                                isReadOnly={isReadOnly}
                                onCreateNew={() => {
                                    sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                    navigate('/warehouses');
                                }}
                                createNewText="+ Create New Warehouse"
                                menuPlacement="bottom"
                            />
                        </div>
                    </div>

                    {/* Section: Quantity */}
                    <div className="cr-section-divider" />
                    <div className="cr-section-title">Quantity</div>

                    <div className="cr-grid">
                        {/* Row 1 */}
                        <div className="cr-fg">
                            <label className="cr-label">Qty <span className="cr-star">*</span></label>
                            <input
                                type="number"
                                step="any"
                                min="0.001"
                                className="cr-input"
                                value={localData.qty ?? ''}
                                onChange={e => {
                                    const val = e.target.value;
                                    const factor = parseFloat(localData.uom_conversion_factor) || 1.0;
                                    const numVal = parseFloat(val);
                                    const qtyInStock = !isNaN(numVal) ? (numVal * factor) : val;
                                    const updated = {
                                        ...localData,
                                        qty: val,
                                        qty_in_stock_uom: hasConversionFields ? (localData.qty_in_stock_uom && localData.qty_in_stock_uom !== localData.qty ? localData.qty_in_stock_uom : qtyInStock) : val
                                    };
                                    setLocalData(updated);
                                    onSave(rowIndex, updated);
                                }}
                                disabled={isReadOnly}
                            />
                        </div>

                        <div className="cr-fg">
                            <label className="cr-label">UOM</label>
                            <input
                                type="text"
                                className="cr-input"
                                placeholder={isDelivery ? "Nos" : ""}
                                value={localData.uom || (isDelivery ? (localData.stock_uom || "Nos") : '')}
                                onChange={e => handleChange('uom', e.target.value)}
                                disabled={isReadOnly}
                            />
                        </div>

                        {/* Conversion fields: Qty in Stock UOM & UOM Conversion Factor */}
                        {hasConversionFields && (
                            <>
                                <div className="cr-fg">
                                    <label className="cr-label">Qty (in Stock UOM)</label>
                                    <input
                                        type="number"
                                        step="any"
                                        className="cr-input"
                                        placeholder={isDelivery ? "1" : "0.000"}
                                        value={localData.qty_in_stock_uom ?? ''}
                                        onChange={e => handleChange('qty_in_stock_uom', e.target.value)}
                                        disabled={isReadOnly}
                                    />
                                </div>

                                <div className="cr-fg">
                                    <label className="cr-label">UOM Conversion Factor</label>
                                    <input
                                        type="number"
                                        step="any"
                                        className="cr-input"
                                        placeholder={isDelivery ? "1" : "0.000"}
                                        value={localData.uom_conversion_factor ?? ''}
                                        onChange={e => {
                                            const val = e.target.value;
                                            const factor = parseFloat(val) || 1.0;
                                            const numQty = parseFloat(localData.qty);
                                            const qtyInStock = !isNaN(numQty) ? (numQty * factor) : localData.qty_in_stock_uom;
                                            const updated = {
                                                ...localData,
                                                uom_conversion_factor: val,
                                                qty_in_stock_uom: qtyInStock
                                            };
                                            setLocalData(updated);
                                            onSave(rowIndex, updated);
                                        }}
                                        disabled={isReadOnly}
                                    />
                                </div>
                            </>
                        )}

                        {/* Picked Qty and Stock UOM */}
                        <div className="cr-fg">
                            <label className="cr-label">Picked Qty (in Stock UOM)</label>
                            <input
                                type="number"
                                step="any"
                                min="0"
                                className="cr-input"
                                placeholder={isMaterialTransfer ? "0.000" : ""}
                                value={localData.picked_qty_in_stock_uom ?? ''}
                                onChange={e => handleChange('picked_qty_in_stock_uom', e.target.value)}
                                disabled={isReadOnly}
                            />
                        </div>

                        <div className="cr-fg">
                            <label className="cr-label">Stock UOM</label>
                            <input
                                type="text"
                                className="cr-input"
                                value={localData.stock_uom || 'Nos'}
                                onChange={e => handleChange('stock_uom', e.target.value)}
                                disabled={isReadOnly}
                            />
                        </div>

                        {/* Stock Reserved Qty and Delivered Qty */}
                        <div className="cr-fg">
                            <label className="cr-label">Stock Reserved Qty (in Stock UOM)</label>
                            <input
                                type="number"
                                step="any"
                                className="cr-input"
                                placeholder={isMaterialTransfer ? "0.000" : "0"}
                                value={localData.stock_reserved_qty ?? ''}
                                onChange={e => handleChange('stock_reserved_qty', e.target.value)}
                                disabled={isReadOnly}
                            />
                        </div>

                        <div className="cr-fg">
                            <label className="cr-label">Delivered Qty (in Stock UOM)</label>
                            <input
                                type="number"
                                step="any"
                                className="cr-input"
                                placeholder={isMaterialTransfer ? "0.000" : "0"}
                                value={localData.delivered_qty ?? ''}
                                onChange={e => handleChange('delivered_qty', e.target.value)}
                                disabled={isReadOnly}
                            />
                        </div>
                    </div>

                    {/* Section: Available Qty (hidden for Delivery) */}
                    {!isDelivery && (
                        <>
                            <div className="cr-section-divider" />
                            <div className="cr-section-title">Available Qty</div>

                            <div className="cr-grid">
                                <div className="cr-fg">
                                    <label className="cr-label">Qty (Warehouse)</label>
                                    <input
                                        type="number"
                                        step="any"
                                        className="cr-input"
                                        placeholder="0.000"
                                        value={localData.qty_warehouse ?? ''}
                                        onChange={e => handleChange('qty_warehouse', e.target.value)}
                                        disabled={isReadOnly}
                                    />
                                </div>

                                <div className="cr-fg">
                                    <label className="cr-label">Qty (Company)</label>
                                    <input
                                        type="number"
                                        step="any"
                                        className="cr-input"
                                        placeholder="0.000"
                                        value={localData.qty_company ?? ''}
                                        onChange={e => handleChange('qty_company', e.target.value)}
                                        disabled={isReadOnly}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Section: Serial No and Batch */}
                    <div className="cr-section-divider" />
                    <div className="cr-section-title">Serial No and Batch</div>

                    {isDelivery && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '14px' }}>
                            <div>
                                <button
                                    type="button"
                                    className="cr-btn"
                                    style={{
                                        padding: '7px 14px',
                                        fontSize: '13px',
                                        background: '#ffffff',
                                        border: '1px solid #cbd5e1',
                                        borderRadius: '5px',
                                        cursor: 'pointer',
                                        color: '#334155',
                                        fontWeight: 500
                                    }}
                                    onClick={() => {
                                        handleChange('use_serial_batch_fields', true);
                                    }}
                                >
                                    Pick Serial / Batch No
                                </button>
                            </div>
                            <div className="cr-fg" style={{ width: '100%' }}>
                                <label className="cr-label">Serial and Batch Bundle</label>
                                <input
                                    type="text"
                                    className="cr-input"
                                    value={localData.serial_and_batch_bundle || ''}
                                    onChange={e => handleChange('serial_and_batch_bundle', e.target.value)}
                                    disabled={isReadOnly}
                                />
                            </div>
                        </div>
                    )}

                    <div style={{ margin: '8px 0 12px 0' }}>
                        <label className="cr-checkbox-label">
                            <input
                                type="checkbox"
                                className="cr-checkbox"
                                checked={Boolean(localData.use_serial_batch_fields)}
                                onChange={e => handleChange('use_serial_batch_fields', e.target.checked)}
                                disabled={isReadOnly}
                            />
                            <span>Use Serial No / Batch Fields</span>
                        </label>
                    </div>

                    {localData.use_serial_batch_fields && (
                        <div className="cr-grid" style={{ marginTop: '12px' }}>
                            <div className="cr-fg">
                                <label className="cr-label">Batch No</label>
                                <input
                                    type="text"
                                    className="cr-input"
                                    value={localData.batch_no || ''}
                                    onChange={e => handleChange('batch_no', e.target.value)}
                                    disabled={isReadOnly}
                                />
                            </div>
                            <div className="cr-fg">
                                <label className="cr-label">Serial No</label>
                                <textarea
                                    className="cr-input"
                                    style={{ height: '70px', padding: '8px 12px', resize: 'vertical' }}
                                    value={localData.serial_no || ''}
                                    onChange={e => handleChange('serial_no', e.target.value)}
                                    disabled={isReadOnly}
                                    placeholder="Enter serial numbers..."
                                />
                            </div>
                        </div>
                    )}

                    {/* Section: Reference (shown only for Material Transfer) */}
                    {isMaterialTransfer && (
                        <>
                            <div className="cr-section-divider" />
                            <div className="cr-section-title">Reference</div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div className="cr-fg">
                                    <label className="cr-label">Sales Order</label>
                                    <SearchableSelect
                                        value={localData.sales_order || ''}
                                        onChange={val => handleChange('sales_order', val)}
                                        options={(localSalesOrders.length > 0 ? localSalesOrders : salesOrders).map(so => {
                                            const soNum = so.series || so.id;
                                            const cust = so.customer || '';
                                            return {
                                                value: String(soNum),
                                                label: `${soNum}${cust ? ` - ${cust}` : ''}`
                                            };
                                        })}
                                        placeholder=""
                                        isReadOnly={isReadOnly}
                                        onCreateNew={() => navigate('/sales-orders/new')}
                                        createNewText="+ Create New Sales Order"
                                        menuPlacement="bottom"
                                    />
                                </div>

                                <div className="cr-fg">
                                    <label className="cr-label">Material Request</label>
                                    <SearchableSelect
                                        value={localData.material_request || ''}
                                        onChange={val => {
                                            const updated = {
                                                ...localData,
                                                material_request: val
                                            };
                                            setLocalData(updated);
                                            onSave(rowIndex, updated);
                                        }}
                                        options={(localMaterialRequests.length > 0 ? localMaterialRequests : materialRequests).map(mr => {
                                            const mrNum = mr.series || mr.id;
                                            const purp = mr.purpose ? ` (${mr.purpose})` : '';
                                            return {
                                                value: String(mrNum),
                                                label: `${mrNum}${purp}`
                                            };
                                        })}
                                        placeholder=""
                                        isReadOnly={isReadOnly}
                                        onCreateNew={() => navigate('/material-requests/new')}
                                        createNewText="+ Create New Material Request"
                                        menuPlacement="bottom"
                                    />
                                </div>

                                <div className="cr-fg">
                                    <label className="cr-label">Material Request Item</label>
                                    <SearchableSelect
                                        value={localData.material_request_item || ''}
                                        onChange={handleMaterialRequestItemChange}
                                        options={mrItemOptions}
                                        placeholder=""
                                        isReadOnly={isReadOnly}
                                        onCreateNew={() => navigate('/material-requests/new')}
                                        createNewText="+ Create New Material Request"
                                        menuPlacement="bottom"
                                    />
                                </div>
                            </div>
                        </>
                    )}


                </div>

                {/* Footer Navigation */}
                <div className="cr-footer">
                    <div className="cr-shortcuts">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.7 }}>
                            <rect x="2" y="4" width="20" height="16" rx="2" />
                            <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M7 16h10" />
                        </svg>
                        <span>Shortcuts:</span>
                        <kbd>Ctrl + Up</kbd>
                        <span>.</span>
                        <kbd>Ctrl + Down</kbd>
                        <span>.</span>
                        <kbd>ESC</kbd>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        {!isReadOnly && (
                            <button
                                type="button"
                                className="cr-btn cr-btn-primary"
                                onClick={() => onAction('insertBelow', rowIndex)}
                            >
                                Insert Below
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
        .cr-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.45);
          z-index: 1000;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 30px 16px 60px 16px;
          overflow-y: auto;
          backdrop-filter: blur(2px);
        }
        .cr-modal-content {
          background: #ffffff;
          width: 100%;
          max-width: 860px;
          border-radius: 8px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.05);
          display: flex;
          flex-direction: column;
          margin-bottom: 30px;
          border: 1px solid #e2e8f0;
        }
        .cr-header {
          padding: 14px 24px;
          border-bottom: 1px solid #eef2f6;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #ffffff;
          border-radius: 8px 8px 0 0;
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .cr-title {
          font-size: 16px;
          font-weight: 600;
          color: #1e293b;
          margin: 0;
          font-family: 'Inter', sans-serif;
        }
        .cr-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          justify-content: flex-end;
        }
        .cr-action-buttons {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
          justify-content: flex-end;
        }
        .cr-btn {
          padding: 5px 12px;
          font-size: 12.5px;
          font-weight: 500;
          color: #334155;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 5px;
          cursor: pointer;
          transition: all 0.15s ease;
          display: inline-flex;
          align-items: center;
        }
        .cr-btn:hover:not(:disabled) {
          background: #f1f5f9;
          border-color: #94a3b8;
          color: #0f172a;
        }
        .cr-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .cr-btn-primary {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #1e293b;
          font-weight: 500;
        }
        .cr-btn-primary:hover {
          background: #f1f5f9;
        }
        .cr-btn-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 5px;
          border: none;
          cursor: pointer;
          transition: 0.15s;
        }
        .cr-btn-danger {
          background: #dc2626;
          color: #ffffff;
        }
        .cr-btn-danger:hover {
          background: #b91c1c;
        }
        .cr-btn-close {
          width: 30px;
          height: 30px;
          background: transparent;
          border: none;
          color: #64748b;
          cursor: pointer;
          margin-left: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
        }
        .cr-btn-close:hover {
          color: #0f172a;
          background: #f1f5f9;
        }
        .cr-body {
          padding: 24px 32px 32px 32px;
        }
        .cr-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px 24px;
        }
        .cr-fg {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .cr-label {
          font-size: 12.5px;
          color: #475569;
          font-weight: 500;
        }
        .cr-star {
          color: #ef4444;
          font-weight: bold;
        }
        .cr-input {
          height: 36px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          padding: 0 12px;
          font-size: 13px;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
          width: 100%;
          box-sizing: border-box;
          background: #ffffff;
          color: #1e293b;
        }
        .cr-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
        }
        .cr-input:disabled {
          background: #f8fafc;
          color: #94a3b8;
          cursor: not-allowed;
        }
        .cr-section-divider {
          height: 1px;
          background: #eef2f6;
          margin: 24px 0 18px 0;
        }
        .cr-section-title {
          font-size: 14.5px;
          font-weight: 600;
          color: #0f172a;
          margin-bottom: 14px;
          font-family: 'DM Sans', sans-serif;
        }
        .cr-checkbox-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #334155;
          cursor: pointer;
          user-select: none;
        }
        .cr-checkbox {
          width: 15px;
          height: 15px;
          accent-color: #2563eb;
          cursor: pointer;
          border-radius: 3px;
          margin: 0;
        }
        .cr-footer {
          padding: 12px 24px;
          border-top: 1px solid #eef2f6;
          background: #fafbfc;
          border-radius: 0 0 8px 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .cr-shortcuts {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }
        .cr-shortcuts kbd {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          padding: 2px 6px;
          font-size: 11px;
          font-weight: 500;
          color: #475569;
          box-shadow: 0 1px 1px rgba(0,0,0,0.05);
        }
        .fade-in {
          animation: fadeIn 0.15s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .cr-more-dropdown {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 4px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          width: 130px;
          padding: 4px;
          z-index: 50;
          display: flex;
          flex-direction: column;
        }
        .cr-more-item {
          padding: 7px 12px;
          border: none;
          background: transparent;
          text-align: left;
          font-size: 12px;
          font-weight: 500;
          color: #475569;
          border-radius: 4px;
          cursor: pointer;
          transition: background 0.15s;
        }
        .cr-more-item:hover:not(:disabled) {
          background: #f1f5f9;
          color: #0f172a;
        }
        .cr-more-item:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .cr-title { font-size: 15px; }
          .cr-header { flex-direction: column; align-items: flex-start; gap: 12px; position: relative; padding-right: 48px; }
          .cr-actions { flex-wrap: wrap; justify-content: flex-start; width: 100%; }
          .cr-btn-close { position: absolute; right: 16px; top: 14px; margin-left: 0; }
          .cr-grid { grid-template-columns: 1fr; gap: 14px; }
          .cr-body { padding: 18px 20px; }
          .cr-footer { padding: 12px 18px; flex-direction: column; align-items: stretch; gap: 12px; }
          .cr-shortcuts { flex-wrap: wrap; justify-content: center; }
        }

        /* ── DARK MODE ── */
        html[data-theme="dark"] .cr-modal-overlay, [data-theme="dark"] .cr-modal-overlay {
          background: rgba(0, 0, 0, 0.7);
        }
        html[data-theme="dark"] .cr-modal-content, [data-theme="dark"] .cr-modal-content {
          background: #111A24;
          border-color: #263445;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        }
        html[data-theme="dark"] .cr-header, [data-theme="dark"] .cr-header {
          background: #0D141D;
          border-color: #263445;
        }
        html[data-theme="dark"] .cr-title, [data-theme="dark"] .cr-title {
          color: #F1F5F9;
        }
        html[data-theme="dark"] .cr-btn, [data-theme="dark"] .cr-btn {
          background: #182330;
          color: #CBD5E1;
          border-color: #263445;
        }
        html[data-theme="dark"] .cr-btn:hover:not(:disabled), [data-theme="dark"] .cr-btn:hover:not(:disabled) {
          background: #223042;
          color: #F1F5F9;
          border-color: #3b82f6;
        }
        html[data-theme="dark"] .cr-btn-close, [data-theme="dark"] .cr-btn-close {
          color: #94A3B8;
        }
        html[data-theme="dark"] .cr-btn-close:hover, [data-theme="dark"] .cr-btn-close:hover {
          color: #F1F5F9;
          background: #182330;
        }
        html[data-theme="dark"] .cr-body, [data-theme="dark"] .cr-body {
          background: #111A24;
        }
        html[data-theme="dark"] .cr-label, [data-theme="dark"] .cr-label {
          color: #94A3B8;
        }
        html[data-theme="dark"] .cr-input, [data-theme="dark"] .cr-input {
          background: #182330;
          border-color: #263445;
          color: #F1F5F9;
        }
        html[data-theme="dark"] .cr-input:focus, [data-theme="dark"] .cr-input:focus {
          border-color: #2563eb;
        }
        html[data-theme="dark"] .cr-input:disabled, [data-theme="dark"] .cr-input:disabled {
          background: #151F2B;
          color: #64748b;
        }
        html[data-theme="dark"] .cr-section-divider, [data-theme="dark"] .cr-section-divider {
          background: #1E293B;
        }
        html[data-theme="dark"] .cr-section-title, [data-theme="dark"] .cr-section-title {
          color: #F1F5F9;
        }
        html[data-theme="dark"] .cr-checkbox-label, [data-theme="dark"] .cr-checkbox-label {
          color: #CBD5E1;
        }
        html[data-theme="dark"] .cr-footer, [data-theme="dark"] .cr-footer {
          background: #0D141D;
          border-color: #263445;
        }
        html[data-theme="dark"] .cr-shortcuts, [data-theme="dark"] .cr-shortcuts {
          color: #64748b;
        }
        html[data-theme="dark"] .cr-shortcuts kbd, [data-theme="dark"] .cr-shortcuts kbd {
          background: #182330;
          border-color: #263445;
          color: #94A3B8;
        }
        html[data-theme="dark"] .cr-more-dropdown, [data-theme="dark"] .cr-more-dropdown {
          background: #182330;
          border-color: #263445;
        }
        html[data-theme="dark"] .cr-more-item, [data-theme="dark"] .cr-more-item {
          color: #CBD5E1;
        }
        html[data-theme="dark"] .cr-more-item:hover:not(:disabled), [data-theme="dark"] .cr-more-item:hover:not(:disabled) {
          background: #223042;
          color: #F1F5F9;
        }
      `}</style>
        </div>
    );
};

export default PickListCustomizeRowModal;
