import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ItemTableModal from './ItemTableModal';
import { API_BASE_URL } from '../../config';
import { Pencil } from 'lucide-react';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import "./ItemTable.css"

const defaultItem = {
  item_code: '',
  item_name: '',
  qty: 0.00,
  rate: 0.00,
  amount: 0.00,
  tax: 0.00,
  discount: 0.00,
  total: 0.00,
  batch_no: '',
  serial_no: '',
  manufacturing_date: '',
  expiry_date: '',
  auto_generate_serials: false,
};

const getParentDocTypeFromRoute = () => {
  if (typeof window === 'undefined') return "Quotation";
  const p = window.location.pathname.toLowerCase();
  if (p.includes('opportunity')) return "Opportunity";
  if (p.includes('sales-order') || p.includes('sales_order')) return "Sales Order";
  if (p.includes('sales-invoice') || p.includes('sales_invoice')) return "Sales Invoice";
  if (p.includes('delivery-note') || p.includes('delivery_note')) return "Delivery Note";
  if (p.includes('purchase-order') || p.includes('purchase_order')) return "Purchase Order";
  if (p.includes('purchase-invoice') || p.includes('purchase_invoice')) return "Purchase Invoice";
  if (p.includes('purchase-receipt') || p.includes('purchase_receipt')) return "Purchase Receipt";
  if (p.includes('supplier-quotation') || p.includes('supplier_quotation')) return "Supplier Quotation";
  if (p.includes('quotation')) return "Quotation";
  return "Quotation";
};

const ItemTable = ({ items, setItems, onTotalsChange, onCreateNewItem, sectionNumber, hideHeader = false, currency = "", companyCurrency = "", isReadOnly = false, parentDocType, hideQtyDecimal = false }) => {
  const resolvedParentDocType = parentDocType || getParentDocTypeFromRoute();
  const childTableDocType = `${resolvedParentDocType} Item`;
  const { getFieldProperty } = useDocTypeCustomization(childTableDocType);

  // Use internal state if props are not provided
  const [internalItems, setInternalItems] = useState(
    items || [{ ...defaultItem }]
  );

  const [displayCurrency, setDisplayCurrency] = useState(currency || companyCurrency || "");

  useEffect(() => {
    const activeCurr = currency || companyCurrency || "";
    setDisplayCurrency(activeCurr);
  }, [currency, companyCurrency]);

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);
  const [activeDropdownIndex, setActiveDropdownIndex] = useState(null);
  const [focusedRateIndex, setFocusedRateIndex] = useState(null);
  const [availableItems, setAvailableItems] = useState([]);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 300 });
  const inputRefs = useRef({});
  const navigate = useNavigate();


  const fetchAvailableItems = () => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/items/`, {
      method: "GET",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) setAvailableItems(data);
        else if (data && Array.isArray(data.data)) setAvailableItems(data.data);
        else setAvailableItems([]);
      })
      .catch(err => console.error("Error fetching items:", err));
  };

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetchAvailableItems();

    const syncCurrency = () => {
      if (currency) {
        setDisplayCurrency(currency);
        return true;
      }
      const labels = document.querySelectorAll('label');
      for (let i = 0; i < labels.length; i++) {
        const text = labels[i].textContent.replace(/\*/g, '').trim().toLowerCase();
        if (text === 'currency') {
          const input = labels[i].parentElement.querySelector('input');
          if (input && input.value) {
            setDisplayCurrency(input.value);
            return true;
          }
        }
      }
      return false;
    };

    const hasDomCurrency = syncCurrency();

    if (!hasDomCurrency && !currency) {
      fetch(`${API_BASE_URL}/companies`, {
        method: "GET",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          if (!active) return;
          const companies = Array.isArray(data) ? data : (data.data || []);
          const fallbackCurr = localStorage.getItem("company_currency") || "INR";
          if (companies.length > 0 && companies[0].default_currency) {
            setDisplayCurrency(companies[0].default_currency);
          } else {
            setDisplayCurrency(fallbackCurr);
          }
        })
        .catch(err => {
          if (!active) return;
          console.error("Error fetching company currency:", err);
          setDisplayCurrency(localStorage.getItem("company_currency") || "INR");
        });
    }

    if (!currency) {
      const handleEvent = () => {
        setTimeout(() => {
          if (active) syncCurrency();
        }, 150);
      };

      document.addEventListener('click', handleEvent, true);
      document.addEventListener('keyup', handleEvent, true);

      return () => {
        active = false;
        document.removeEventListener('click', handleEvent, true);
        document.removeEventListener('keyup', handleEvent, true);
      };
    }

    return () => { active = false; };
  }, [currency]);

  // Unified helper to synchronously update internal state and propagate to parent
  const prevItemsRef = useRef(items);
  const updateItems = (updaterOrNewItems) => {
    setInternalItems(prevItems => {
      const newItems = typeof updaterOrNewItems === 'function' ? updaterOrNewItems(prevItems) : updaterOrNewItems;
      prevItemsRef.current = newItems;
      if (setItems) {
        setItems(newItems);
      }
      return newItems;
    });
  };

  // Handle return from item creation globally across any page using ItemTable
  useEffect(() => {
    const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
    const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
    if (createdItemStr) {
      try {
        let parsedItem = JSON.parse(createdItemStr);
        let createdItem = parsedItem.data || parsedItem.item || parsedItem.result || parsedItem;
        if (Array.isArray(createdItem) && createdItem.length > 0) createdItem = createdItem[0];

        const itemCode = createdItem.item_code || createdItem.name || createdItem.id || '';
        const itemName = createdItem.item_name || createdItem.name || '';
        const desc = createdItem.description || createdItem.item_name || createdItem.name || '';
        const uom = createdItem.sales_uom_name || createdItem.sales_uom_id || createdItem.stock_uom_name || createdItem.stock_uom_id || createdItem.uom || 'Nos';
        const rate = parseFloat(createdItem.selling_price || createdItem.standard_rate || 0) || 0;
        const valuationRate = parseFloat(createdItem.valuation_rate || 0) || 0;

        updateItems(prevItems => {
          const newItems = Array.isArray(prevItems) && prevItems.length > 0 ? [...prevItems] : [{ ...defaultItem }];
          let targetIndex = rowIndexStr !== null ? parseInt(rowIndexStr, 10) : -1;

          // If targetIndex is invalid or negative, find first empty row or append
          if (isNaN(targetIndex) || targetIndex < 0) {
            targetIndex = newItems.findIndex(r => !r.item_code);
            if (targetIndex === -1) targetIndex = newItems.length;
          }

          if (targetIndex >= newItems.length) {
            // Append as new row
            newItems.push({
              ...defaultItem,
              item_code: itemCode,
              item_name: itemName,
              description: desc,
              uom: uom,
              rate: Number(rate || 0).toFixed(2),
              qty: 1,
              amount: rate.toFixed(2),
              valuation_rate: valuationRate,
              has_serial_no: Boolean(createdItem.has_serial_no),
              has_batch_no: Boolean(createdItem.has_batch_no),
              has_expiry_date: Boolean(createdItem.has_expiry_date),
            });
          } else {
            const currentQty = parseFloat(newItems[targetIndex]?.qty) || 1;
            newItems[targetIndex] = {
              ...newItems[targetIndex],
              item_code: itemCode,
              item_name: itemName,
              description: desc,
              uom: uom,
              rate: Number(rate || 0).toFixed(2),
              qty: currentQty,
              amount: (currentQty * rate).toFixed(2),
              valuation_rate: valuationRate,
              has_serial_no: Boolean(createdItem.has_serial_no),
              has_batch_no: Boolean(createdItem.has_batch_no),
              has_expiry_date: Boolean(createdItem.has_expiry_date),
            };
          }

          return newItems;
        });
      } catch (err) {
        console.error('Error auto-filling created item in ItemTable:', err);
      }
      sessionStorage.removeItem('itemTableCreatedItem');
      sessionStorage.removeItem('itemTableRowIndex');
    }
  }, [setItems]);

  // Sync internal state with props if they change externally
  useEffect(() => {
    if (items && JSON.stringify(items) !== JSON.stringify(prevItemsRef.current)) {
      prevItemsRef.current = items;
      setInternalItems(items);
    }
  }, [items]);

  // Keep dropdown anchored to input when user scrolls or resizes
  useEffect(() => {
    if (activeDropdownIndex === null) return;
    const updatePos = () => {
      const el = inputRefs.current[activeDropdownIndex];
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 70 || r.top > window.innerHeight) {
          setActiveDropdownIndex(null);
          return;
        }
        setDropdownPos({ top: r.bottom + 2, left: r.left, width: Math.max(r.width, 300) });
      }
    };
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [activeDropdownIndex]);

  const [totals, setTotals] = useState({
    total_quantity: 0,
    subtotal: 0,
  });
  const totalsRef = useRef(totals);

  // Calculate totals whenever items change
  useEffect(() => {
    let currentTotalQty = 0;
    let currentSubtotal = 0;

    internalItems.forEach((item) => {
      currentTotalQty += parseFloat(item.qty) || 0;
      currentSubtotal += parseFloat(item.amount) || 0;
    });

    const newTotals = {
      total_quantity: currentTotalQty,
      subtotal: currentSubtotal,
    };

    const totalsChanged = totalsRef.current.total_quantity !== newTotals.total_quantity || totalsRef.current.subtotal !== newTotals.subtotal;

    if (totalsChanged) {
      totalsRef.current = newTotals;
      setTotals(newTotals);
      if (onTotalsChange) {
        onTotalsChange(newTotals);
      }
    }

    // Update parent items state if setter is provided and state originated locally
    if (setItems && JSON.stringify(internalItems) !== JSON.stringify(prevItemsRef.current)) {
      prevItemsRef.current = internalItems;
      setItems(internalItems);
    }
  }, [internalItems, onTotalsChange, setItems]);

  const handleItemChange = (index, field, value) => {
    updateItems(prevItems => {
      const newItems = [...prevItems];
      const item = { ...newItems[index], [field]: value };

      // Auto-calculate fields if relevant numeric inputs change
      if (['qty', 'rate', 'tax', 'discount'].includes(field)) {
        const qty = parseFloat(item.qty) || 0;
        const rate = parseFloat(item.rate) || 0;
        const tax = parseFloat(item.tax) || 0;
        const discount = parseFloat(item.discount) || 0;

        const amount = qty * rate;
        const taxAmount = amount * (tax / 100);
        const total = amount + taxAmount - discount;

        item.amount = amount.toFixed(2);
        item.total = total.toFixed(2);
      }

      newItems[index] = item;
      return newItems;
    });
  };

  const addRow = () => {
    updateItems(prev => [...prev, { ...defaultItem }]);
  };

  const addMultipleRows = () => {
    updateItems(prev => [
      ...prev,
      { ...defaultItem },
      { ...defaultItem },
      { ...defaultItem },
    ]);
  };

  const removeRow = (index) => {
    updateItems(prev => prev.filter((_, i) => i !== index));
  };

  const openItemModal = (index) => {
    setSelectedItemIndex(index);
    setIsItemModalOpen(true);
  };

  const handleSaveItemDetails = (updatedItemData) => {
    updateItems(prevItems => {
      const newItems = [...prevItems];
      if (selectedItemIndex !== null && selectedItemIndex < newItems.length) {
        const currentItem = newItems[selectedItemIndex];
        const updated = {
          ...currentItem,
          ...updatedItemData,
          qty: updatedItemData.quantity !== undefined ? updatedItemData.quantity : (updatedItemData.qty !== undefined ? updatedItemData.qty : currentItem.qty)
        };

        const qty = parseFloat(updated.qty) || 0;
        const rate = parseFloat(updated.rate) || 0;
        const tax = parseFloat(updated.tax) || 0;
        const discount = parseFloat(updated.discount) || 0;

        const amount = qty * rate;
        const taxAmount = amount * (tax / 100);
        const total = amount + taxAmount - discount;

        updated.amount = amount.toFixed(2);
        updated.total = total.toFixed(2);

        newItems[selectedItemIndex] = updated;
      }
      return newItems;
    });
    setIsItemModalOpen(false);
    setSelectedItemIndex(null);
  };

  return (
    <div className="so-card">
      {/* Header */}
      {!hideHeader && (
        <div className="so-card-header">
          {sectionNumber !== undefined && (
            <div className="clp-section-number-badge">
              {typeof sectionNumber === 'number' ? String(sectionNumber).padStart(2, '0') : sectionNumber}
            </div>
          )}
          <span className="so-card-title"> {getDoctypeAlias('Item')} Details </span>
        </div>
      )}

      {/* Dynamic Table Section */}
      <div className="so-table-wrap">
        <table className="so-table">
          <thead>
            <tr>
              <th style={{ width: 36, textAlign: "center" }}><input type="checkbox" /></th>
              <th style={{ width: 44, textAlign: "center" }}>#</th>
              {!getFieldProperty("item_code").hidden && (
                <th style={{ minWidth: 150 }}>
                  {getFieldProperty("item_code").label || "Item Code"} {getFieldProperty("item_code", { required: true }).required && <span style={{ color: 'red' }}>*</span>}
                </th>
              )}
              {!getFieldProperty("description").hidden && (
                <th style={{ minWidth: 200 }}>{getFieldProperty("description").label || "Description"}</th>
              )}
              {!getFieldProperty("quantity").hidden && (
                <th style={{ minWidth: 100 }}>
                  {getFieldProperty("quantity").label || "Qty"} {getFieldProperty("quantity", { required: true }).required && <span style={{ color: 'red' }}>*</span>}
                </th>
              )}
              {!getFieldProperty("rate").hidden && (
                <th style={{ minWidth: 120 }}>
                  {getFieldProperty("rate").label || "Rate"}{displayCurrency ? ` (${displayCurrency})` : ''} {getFieldProperty("rate").required && <span style={{ color: 'red' }}>*</span>}
                </th>
              )}
              {!getFieldProperty("amount").hidden && (
                <th style={{ minWidth: 120 }}>{getFieldProperty("amount").label || "Amount"}{displayCurrency ? ` (${displayCurrency})` : ''}</th>
              )}
              <th style={{ width: 70, textAlign: "center" }}>✕</th>
            </tr>
          </thead>
          <tbody>
            {internalItems.map((item, index) => (
              <tr key={index}>
                <td style={{ textAlign: "center" }}>
                  <input type="checkbox" />
                </td>
                <td style={{ color: "#94a3b8", fontSize: 12, textAlign: "center" }}>{index + 1}</td>

                {/* Custom Item Code Dropdown */}
                {!getFieldProperty("item_code").hidden && (
                  <td style={{ position: 'relative' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <input
                        readOnly={isReadOnly || getFieldProperty("item_code").read_only}
                        ref={el => inputRefs.current[index] = el}
                        type="text"
                        className="so-ti"
                        style={{ paddingRight: item.item_code ? '32px' : '9px', background: (isReadOnly || getFieldProperty("item_code").read_only) ? 'transparent' : '' }}
                        placeholder="Search/Type Item..."
                        value={item.item_code || ""}
                        onFocus={() => {
                          if (isReadOnly || getFieldProperty("item_code").read_only) return;
                          fetchAvailableItems();
                          const el = inputRefs.current[index];
                          if (el) {
                            const r = el.getBoundingClientRect();
                            setDropdownPos({ top: r.bottom + 2, left: r.left, width: Math.max(r.width, 300) });
                          }
                          setActiveDropdownIndex(index);
                        }}
                        onBlur={() => setTimeout(() => setActiveDropdownIndex(null), 200)}
                        onChange={(e) => {
                          setActiveDropdownIndex(index);
                          handleItemChange(index, 'item_code', e.target.value);
                        }}
                      />
                      {item.item_code && (
                        <div
                          style={{ position: 'absolute', right: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', zIndex: 10, padding: '4px' }}
                          onMouseDown={() => navigate(`/items/${item.item_code}`)}
                          title="View {getDoctypeAlias('Item')} Details"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#099268" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <line x1="10" y1="14" x2="21" y2="3"></line>
                          </svg>
                        </div>
                      )}
                    </div>
                    {activeDropdownIndex === index && (
                      <div
                        className="item-table-dropdown"
                        style={{
                          position: 'fixed',
                          top: dropdownPos.top + 'px',
                          left: dropdownPos.left + 'px',
                          width: dropdownPos.width + 'px',
                          background: 'var(--clp-card-bg, #ffffff)',
                          border: '1.5px solid var(--clp-border, #e2e8f0)',
                          borderRadius: '10px',
                          boxShadow: 'var(--clp-shadow, 0 8px 24px rgba(15,14,30,0.13))',
                          zIndex: 9999,
                          maxHeight: '260px',
                          overflowY: 'auto',
                        }}
                      >
                        {availableItems
                          .filter(opt => !item.item_code ||
                            ((opt.item_code || opt.name || "").toLowerCase().includes(item.item_code.toLowerCase()) ||
                              (opt.item_name || "").toLowerCase().includes(item.item_code.toLowerCase()))
                          )
                          .map((opt, oIdx) => (
                            <div
                              key={opt.id || oIdx}
                              className="item-table-dropdown-item"
                              style={{ padding: '12px 16px', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid var(--clp-border-subtle, #f1f5f9)', textAlign: 'left', transition: 'background 0.12s' }}
                              onMouseDown={() => {
                                const val = opt.item_code || opt.name || opt.id;
                                const nameVal = opt.item_name || opt.name || "";
                                const rate = opt.selling_price || opt.standard_rate || 0;
                                updateItems(prevItems => {
                                  const newItems = [...prevItems];
                                  const currentItem = newItems[index] || {};
                                  const qty = parseFloat(currentItem.qty) || 0;
                                  const amount = (qty * rate).toFixed(2);
                                  newItems[index] = {
                                    ...currentItem,
                                    item_code: val,
                                    item_name: nameVal,
                                    description: nameVal,
                                    rate: Number(rate || 0).toFixed(2),
                                    amount: amount,
                                    uom: opt.sales_uom_name || opt.sales_uom_id || opt.stock_uom_name || opt.stock_uom_id || opt.uom || "",
                                    valuation_rate: opt.valuation_rate || 0,
                                    has_serial_no: Boolean(opt.has_serial_no),
                                    has_batch_no: Boolean(opt.has_batch_no),
                                    has_expiry_date: Boolean(opt.has_expiry_date),
                                  };
                                  return newItems;
                                });
                                setActiveDropdownIndex(null);
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--clp-card-hover, #f8fafc)'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <div style={{ fontWeight: 600, color: 'var(--clp-text-primary, #1e293b)', fontSize: '13.5px' }}>{opt.item_code || opt.name}</div>
                            </div>
                          ))}
                        <div
                          className="item-table-dropdown-action"
                          style={{ padding: '11px 16px', cursor: 'pointer', fontSize: '13px', color: 'var(--clp-primary, #099268)', fontWeight: '600', textAlign: 'left', borderTop: '1px solid var(--clp-border, #e2e8f0)', background: 'var(--clp-card-subtle, #f0fdf8)' }}
                          onMouseDown={() => {
                            if (onCreateNewItem) {
                              onCreateNewItem(index);
                            } else {
                              sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
                              sessionStorage.setItem('itemTableRowIndex', index);
                              navigate("/create-item");
                            }
                            setActiveDropdownIndex(null);
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--clp-card-hover, #dcfce7)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--clp-card-subtle, #f0fdf8)'}
                        >
                          + Create a new Item
                        </div>
                      </div>
                    )}
                  </td>
                )}

                {/* Description Input */}
                {!getFieldProperty("description").hidden && (
                  <td>
                    <input
                      readOnly={isReadOnly || getFieldProperty("description").read_only}
                      type="text"
                      placeholder="Description"
                      className="so-ti"
                      style={{ background: (isReadOnly || getFieldProperty("description").read_only) ? 'transparent' : '' }}
                      value={item.item_name || item.description || ""}
                      onChange={(e) => {
                        handleItemChange(index, 'item_name', e.target.value);
                        handleItemChange(index, 'description', e.target.value);
                      }}
                    />
                  </td>
                )}

                {/* Quantity Input */}
                {!getFieldProperty("quantity").hidden && (
                  <td>
                    <input
                      readOnly={isReadOnly || getFieldProperty("quantity").read_only}
                      type={(isReadOnly || getFieldProperty("quantity").read_only) ? "text" : "number"}
                      step="0.01"
                      className="so-ti num"
                      style={{ background: (isReadOnly || getFieldProperty("quantity").read_only) ? 'transparent' : '' }}
                      value={(isReadOnly || getFieldProperty("quantity").read_only)
                        ? (hideQtyDecimal ? (item.qty === '' || item.qty === null || item.qty === undefined ? '' : Number(item.qty)) : Number(item.qty || 0).toFixed(2))
                        : (item.qty ?? '')}
                      onChange={(e) => handleItemChange(index, 'qty', e.target.value.replace(/^(-?)0+(?=\d)/, '$1'))}
                      onFocus={(e) => { e.target.select(); }}
                      onBlur={(e) => {
                        if (e.target.value !== '') {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val)) {
                            handleItemChange(index, 'qty', val);
                          }
                        } else {
                          handleItemChange(index, 'qty', 0);
                        }
                      }}
                    />
                  </td>
                )}

                {/* Rate Input with Prefix */}
                {!getFieldProperty("rate").hidden && (
                  <td>
                    <div className="so-ti" style={{ display: 'flex', alignItems: 'center', padding: '0 8px', gap: '8px' }}>
                      <span style={{ color: '#94a3b8', fontSize: 11 }}>{displayCurrency || ''}</span>
                      <input
                        readOnly={isReadOnly || getFieldProperty("rate").read_only}
                        type="number"
                        step="0.01"
                        style={{ border: 'none', outline: 'none', background: 'transparent', flex: 1, textAlign: 'right', fontSize: 13, color: '#1e293b' }}
                        value={(isReadOnly || getFieldProperty("rate").read_only || focusedRateIndex !== index) ? Number(item.rate || 0).toFixed(2) : (item.rate ?? '')}
                        onChange={(e) => handleItemChange(index, 'rate', e.target.value.replace(/^(-?)0+(?=\d)/, '$1'))}
                        onFocus={(e) => { setFocusedRateIndex(index); e.target.select(); }}
                        onBlur={(e) => {
                          setFocusedRateIndex(null);
                          if (e.target.value !== '') {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) {
                              handleItemChange(index, 'rate', val.toFixed(2));
                            }
                          } else {
                            handleItemChange(index, 'rate', '0.00');
                          }
                        }}
                      />
                    </div>
                  </td>
                )}

                {/* Amount Read-only */}
                {!getFieldProperty("amount").hidden && (
                  <td>
                    <div className="ro-cell" style={{ justifyContent: "space-between" }}>
                      <span style={{ color: '#94a3b8', fontSize: 11 }}>{displayCurrency || ''}</span>
                      <span>{Number(item.amount || 0).toFixed(2)}</span>
                    </div>
                  </td>
                )}



                {/* Action Buttons */}
                <td>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <span role="button" onClick={() => openItemModal(index)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Pencil size={15} color="#475569" strokeWidth={2.5} />
                    </span>
                    {!isReadOnly && <button type="button" className="del-btn" onClick={() => removeRow(index)}>✕</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Table Actions */}
      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {!isReadOnly && (
            <>
              <button type="button" className="so-btn-ghost" onClick={addRow}>+ Add row</button>
              <button type="button" className="so-btn-ghost" onClick={addMultipleRows}>+ Add multiple</button>
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="so-btn-ghost">Download</button>
          <button type="button" className="so-btn-ghost">Upload</button>
        </div>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '24px 0' }} />

      {/* Footer Totals (Calculated) */}
      <div className="so-two-col">
        <div className="so-fg">
          <label className="so-label">Total Quantity</label>
          <input
            type="text"
            readOnly
            className="so-input"
            style={{ background: "#f8fafc", textAlign: 'right' }}
            value={Number(totals.total_quantity || 0).toFixed(2)}
          />
        </div>
        <div className="so-fg">
          <label className="so-label">Total{displayCurrency ? ` (${displayCurrency})` : ''}</label>
          <div className="so-input" style={{ display: 'flex', alignItems: 'center', background: "#f8fafc", padding: '0 14px' }}>
            <span style={{ color: '#94a3b8', fontSize: 12, marginRight: 8 }}>{displayCurrency || ''}</span>
            <input
              type="text"
              readOnly
              style={{ border: 'none', background: 'transparent', outline: 'none', flex: 1, color: '#1e293b', fontSize: 13, textAlign: 'right' }}
              value={totals.subtotal.toFixed(2)}
            />
          </div>
        </div>
      </div>

      {isItemModalOpen && selectedItemIndex !== null && (
        <ItemTableModal
          isOpen={isItemModalOpen}
          onClose={() => setIsItemModalOpen(false)}
          rowData={internalItems[selectedItemIndex]}
          rowIndex={selectedItemIndex}
          onSave={handleSaveItemDetails}
          parentDocType={resolvedParentDocType}
        />
      )}
    </div>
  );
};

export default ItemTable;

