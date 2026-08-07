import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import '../item/ItemTable.css'; // Re-use the existing CSS for table styling

const ConsumedItemsTable = ({ items = [], setItems, sectionNumber = 1, hideHeader = false }) => {
  const [selectedRows, setSelectedRows] = useState([]);
  const [isOpen, setIsOpen] = useState(true);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRows(items.map((_, i) => i));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (index) => {
    setSelectedRows(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleAddRow = () => {
    const newItem = {
      item_code: '',
      raw_material_item_code: '',
      available_qty: 0,
      qty_to_be_consumed: 0,
      current_stock: 0,
    };
    if (setItems) {
      setItems([...items, newItem]);
    }
  };

  const handleRemoveRow = (index) => {
    if (setItems) {
      const newItems = [...items];
      newItems.splice(index, 1);
      setItems(newItems);
    }
  };

  const updateItem = (index, field, value) => {
    if (setItems) {
      const newItems = [...items];
      newItems[index] = { ...newItems[index], [field]: value };
      setItems(newItems);
    }
  };

  return (
    <div className="so-card">
      {!hideHeader && (
        <div 
          className="so-card-header" 
          style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: isOpen ? "1px solid #f1f5f9" : "none", paddingBottom: isOpen ? "14px" : "0", marginBottom: isOpen ? "22px" : "0" }} 
          onClick={() => setIsOpen(!isOpen)}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div className="so-section-badge">{sectionNumber}</div>
            <div className="so-card-title">Raw Materials Consumed</div>
          </div>
          {isOpen ? <ChevronUp size={18} color="#94a3b8" /> : <ChevronDown size={18} color="#94a3b8" />}
        </div>
      )}

      {(!hideHeader ? isOpen : true) && (
        <>
          <div style={{ padding: '0 0 16px', fontSize: '13px', color: '#475569', fontWeight: '500' }}>
            Consumed Items
          </div>

          <div className="so-table-wrap">
            <table className="so-table">
          <thead>
            <tr>
              <th style={{ width: '40px', textAlign: 'center' }}>
                <input 
                  type="checkbox" 
                  checked={items.length > 0 && selectedRows.length === items.length}
                  onChange={handleSelectAll}
                  style={{ cursor: 'pointer' }}
                />
              </th>
              <th style={{ width: '50px', textAlign: 'center' }}>No.</th>
              <th>Item Code</th>
              <th>Raw Material Item Code</th>
              <th style={{ textAlign: 'right' }}>Available Qty For Consump...</th>
              <th style={{ textAlign: 'right' }}>Qty to Be Consumed <span className="so-star">*</span></th>
              <th style={{ textAlign: 'right' }}>Current Stock</th>
              <th style={{ width: '40px', textAlign: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" style={{ cursor: 'pointer' }}>
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                </svg>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '40px 0' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#94a3b8' }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '10px' }}>
                      <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
                      <line x1="8" y1="10" x2="16" y2="10"></line>
                      <line x1="8" y1="14" x2="16" y2="14"></line>
                    </svg>
                    <span style={{ fontSize: '13px', fontWeight: '500' }}>No Data</span>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr key={index}>
                  <td style={{ textAlign: 'center' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedRows.includes(index)}
                      onChange={() => handleSelectRow(index)}
                      style={{ cursor: 'pointer' }}
                    />
                  </td>
                  <td style={{ textAlign: 'center', color: '#64748b', fontSize: '12px' }}>{index + 1}</td>
                  <td>
                    <input
                      type="text"
                      className="so-ti"
                      placeholder="Item Code"
                      value={item.item_code || ''}
                      onChange={(e) => updateItem(index, 'item_code', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="so-ti"
                      placeholder="Raw Material"
                      value={item.raw_material_item_code || ''}
                      onChange={(e) => updateItem(index, 'raw_material_item_code', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="so-ti num"
                      value={item.available_qty || ''}
                      onChange={(e) => updateItem(index, 'available_qty', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="so-ti num"
                      style={{ borderColor: item.qty_to_be_consumed ? undefined : '#fca5a5' }}
                      value={item.qty_to_be_consumed || ''}
                      onChange={(e) => updateItem(index, 'qty_to_be_consumed', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="so-ti num"
                      value={item.current_stock || ''}
                      onChange={(e) => updateItem(index, 'current_stock', e.target.value)}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button className="del-btn" onClick={() => handleRemoveRow(index)}>×</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="so-table-actions" style={{ marginTop: '16px' }}>
        <div>
          <button className="so-btn-ghost" onClick={handleAddRow} style={{ marginRight: '8px' }}>
            Add Row
          </button>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default ConsumedItemsTable;
