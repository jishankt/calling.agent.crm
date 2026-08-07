import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ItemTableModal from './ItemTableModal';
import { API_BASE_URL } from '../../config';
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
};

const ItemTable = ({ items, setItems, onTotalsChange, onCreateNewItem, sectionNumber, hideHeader = false, currency = "" }) => {
  // Use internal state if props are not provided
  const [internalItems, setInternalItems] = useState(
    items || [{ ...defaultItem }]
  );

  const [displayCurrency, setDisplayCurrency] = useState(currency || "AED");

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);
  const [activeDropdownIndex, setActiveDropdownIndex] = useState(null);
  const [availableItems, setAvailableItems] = useState([]);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 300 });
  const inputRefs = useRef({});
  const navigate = useNavigate();

  useEffect(() => {
    if (onCreateNewItem) return;

    const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
    if (createdItemStr) {
      try {
        const createdItem = JSON.parse(createdItemStr);
        const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
        if (rowIndexStr !== null) {
          const rowIndex = parseInt(rowIndexStr, 10);
          const currentItems = items || internalItems;
          const newItems = [...currentItems];
          if (rowIndex >= 0 && rowIndex < newItems.length) {
            const rate = createdItem.selling_price || 0;
            const qty = newItems[rowIndex].qty || 0;
            const tax = newItems[rowIndex].tax || 0;
            const discount = newItems[rowIndex].discount || 0;
            const amount = qty * rate;
            const taxAmount = amount * (tax / 100);
            const total = amount + taxAmount - discount;

            newItems[rowIndex] = {
              ...newItems[rowIndex],
              item_code: createdItem.item_code || createdItem.id || "",
              item_name: createdItem.item_name || createdItem.name || "",
              description: createdItem.description || "",
              item_group: createdItem.item_group || "",
              uom: createdItem.stock_uom || "Nos",
              rate: rate,
              amount: amount.toFixed(2),
              total: total.toFixed(2)
            };
            // Use the exact same array reference for both local and parent state
            // to prevent the sync effect from clobbering subsequent user inputs.
            const finalItems = [...newItems];
            setInternalItems(finalItems);
            if (setItems) setItems(finalItems);
          }
        }
      } catch (err) {
        console.error("Error parsing itemTableCreatedItem:", err);
      }
      sessionStorage.removeItem('itemTableCreatedItem');
      sessionStorage.removeItem('itemTableReturnUrl');
      sessionStorage.removeItem('itemTableRowIndex');
    }
  }, [items, setItems]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/items`, {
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

    if (currency) {
      setDisplayCurrency(currency);
    } else {
      fetch(`${API_BASE_URL}/companies`, {
        method: "GET",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          const companies = Array.isArray(data) ? data : (data.data || []);
          if (companies.length > 0 && companies[0].default_currency) {
            setDisplayCurrency(companies[0].default_currency);
          } else {
            setDisplayCurrency("AED");
          }
        })
        .catch(err => {
          console.error("Error fetching company currency:", err);
          setDisplayCurrency("AED");
        });
    }
  }, [currency]);

  // Handle return from full page item creation has been moved to parent component (e.g. CreateSalesOrder)

  // Sync internal state with props if they change externally
  const prevItemsRef = useRef(items);
  useEffect(() => {
    if (items && items !== prevItemsRef.current) {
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

    setTotals(newTotals);

    // Pass totals to parent if callback is provided
    if (onTotalsChange) {
      onTotalsChange(newTotals);
    }
    // Update parent items state if setter is provided and state originated locally
    if (setItems && internalItems !== prevItemsRef.current) {
      setItems(internalItems);
    }
  }, [internalItems, onTotalsChange, setItems]);

  const handleItemChange = (index, field, value) => {
    setInternalItems(prevItems => {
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
    setInternalItems([...internalItems, { ...defaultItem }]);
  };

  const addMultipleRows = () => {
    setInternalItems([
      ...internalItems,
      { ...defaultItem },
      { ...defaultItem },
      { ...defaultItem },
    ]);
  };

  const removeRow = (index) => {
    const newItems = internalItems.filter((_, i) => i !== index);
    setInternalItems(newItems);
  };

  const openItemModal = (index) => {
    setSelectedItemIndex(index);
    setIsItemModalOpen(true);
  };

  const handleSaveItemDetails = (updatedItemData) => {
    const newItems = [...internalItems];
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
      setInternalItems(newItems);
    }
    setIsItemModalOpen(false);
    setSelectedItemIndex(null);
  };

  return (
    <div className="so-card">
      {/* Header */}
      {!hideHeader && (
        <div className="so-card-header">
          {sectionNumber !== undefined && <div className="so-section-badge">{sectionNumber}</div>}
          <span className="so-card-title">Item Details</span>
        </div>
      )}

      {/* Dynamic Table Section */}
      <div className="so-table-wrap">
        <table className="so-table">
          <thead>
            <tr>
              <th style={{ width: 36, textAlign: "center" }}><input type="checkbox" /></th>
              <th style={{ width: 44, textAlign: "center" }}>#</th>
              <th style={{ minWidth: 150 }}>Item Code <span style={{ color: 'red' }}>*</span></th>
              <th style={{ minWidth: 200 }}>Description</th>
              <th style={{ minWidth: 100 }}>Qty <span style={{ color: 'red' }}>*</span></th>
              <th style={{ minWidth: 120 }}>Rate ({displayCurrency || 'AED'})</th>
              <th style={{ minWidth: 120 }}>Amount ({displayCurrency || 'AED'})</th>
              <th style={{ width: 70, textAlign: "center" }}>⚙️</th>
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
                <td style={{ position: 'relative' }}>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      ref={el => inputRefs.current[index] = el}
                      type="text"
                      className="so-ti"
                      style={{ paddingRight: item.item_code ? '32px' : '9px' }}
                      placeholder="Search/Type Item..."
                      value={item.item_code || ""}
                      onFocus={() => {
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
                        title="View Item Details"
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
                    <div style={{
                      position: 'fixed',
                      top: dropdownPos.top + 'px',
                      left: dropdownPos.left + 'px',
                      width: dropdownPos.width + 'px',
                      background: '#ffffff',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '10px',
                      boxShadow: '0 8px 24px rgba(15,14,30,0.13)',
                      zIndex: 9999,
                      maxHeight: '260px',
                      overflowY: 'auto',
                    }}>
                      {availableItems
                        .filter(opt => !item.item_code ||
                          ((opt.item_code || opt.name || "").toLowerCase().includes(item.item_code.toLowerCase()) ||
                            (opt.item_name || "").toLowerCase().includes(item.item_code.toLowerCase()))
                        )
                        .map((opt, oIdx) => (
                          <div
                            key={opt.id || oIdx}
                            style={{ padding: '12px 16px', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid #f1f5f9', textAlign: 'left', transition: 'background 0.12s' }}
                            onMouseDown={() => {
                              const val = opt.item_code || opt.name || opt.id;
                              handleItemChange(index, 'item_code', val);
                              const nameVal = opt.item_name || opt.name || "";
                              handleItemChange(index, 'item_name', nameVal);
                              handleItemChange(index, 'description', nameVal);
                              const rate = opt.selling_price || opt.standard_rate || 0;
                              handleItemChange(index, 'rate', rate);
                              handleItemChange(index, 'uom', opt.sales_uom_name || opt.sales_uom_id || opt.stock_uom_name || opt.stock_uom_id || opt.uom || "");
                              handleItemChange(index, 'valuation_rate', opt.valuation_rate || 0);
                              setActiveDropdownIndex(null);
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          >
                            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '13.5px' }}>{opt.item_code || opt.name}</div>
                          </div>
                        ))}
                      <div
                        style={{ padding: '11px 16px', cursor: 'pointer', fontSize: '13px', color: '#099268', fontWeight: '600', textAlign: 'left', borderTop: '1px solid #e2e8f0', background: '#f0fdf8' }}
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
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dcfce7'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0fdf8'}
                      >
                        + Create a new Item
                      </div>
                    </div>
                  )}
                </td>

                {/* Description Input */}
                <td>
                  <input
                    type="text"
                    placeholder="Description"
                    className="so-ti"
                    value={item.item_name || item.description || ""}
                    onChange={(e) => {
                      handleItemChange(index, 'item_name', e.target.value);
                      handleItemChange(index, 'description', e.target.value);
                    }}
                  />
                </td>

                {/* Quantity Input */}
                <td>
                  <input
                    type="number"
                    min="0"
                    className="so-ti num"
                    value={item.qty}
                    onChange={(e) => handleItemChange(index, 'qty', e.target.value)}
                    onFocus={(e) => { if (e.target.value == 0) handleItemChange(index, 'qty', '') }}
                  />
                </td>

                {/* Rate Input with Prefix */}
                <td>
                  <div className="so-ti" style={{ display: 'flex', alignItems: 'center', padding: '0 8px', gap: '8px' }}>
                    <span style={{ color: '#94a3b8', fontSize: 11 }}>{displayCurrency || 'AED'}</span>
                    <input
                      type="number"
                      min="0"
                      style={{ border: 'none', outline: 'none', background: 'transparent', flex: 1, textAlign: 'right', fontSize: 13, color: '#1e293b' }}
                      value={item.rate}
                      onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                      onFocus={(e) => { if (e.target.value == 0) handleItemChange(index, 'rate', '') }}
                    />
                  </div>
                </td>

                {/* Amount Read-only */}
                <td>
                  <div className="ro-cell" style={{ justifyContent: "space-between" }}>
                    <span style={{ color: '#94a3b8', fontSize: 11 }}>{displayCurrency || 'AED'}</span>
                    <span>{item.amount || '0.00'}</span>
                  </div>
                </td>



                {/* Action Buttons */}
                <td>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button type="button" onClick={() => openItemModal(index)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 14 }}>✏️</button>
                    <button type="button" className="del-btn" onClick={() => removeRow(index)}>✕</button>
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
          <button type="button" className="so-btn-ghost" onClick={addRow}>+ Add row</button>
          <button type="button" className="so-btn-ghost" onClick={addMultipleRows}>+ Add multiple</button>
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
            style={{ background: "#f8fafc" }}
            value={totals.total_quantity}
          />
        </div>
        <div className="so-fg">
          <label className="so-label">Total ({displayCurrency || 'AED'})</label>
          <div className="so-input" style={{ display: 'flex', alignItems: 'center', background: "#f8fafc", padding: '0 14px' }}>
            <span style={{ color: '#94a3b8', fontSize: 12, marginRight: 8 }}>{displayCurrency || 'AED'}</span>
            <input
              type="text"
              readOnly
              style={{ border: 'none', background: 'transparent', outline: 'none', flex: 1, color: '#1e293b', fontSize: 13 }}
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
        />
      )}
    </div>
  );
};

export default ItemTable;
