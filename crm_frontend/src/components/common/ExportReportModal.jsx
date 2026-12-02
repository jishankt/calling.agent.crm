import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { X, Download, FileSpreadsheet } from 'lucide-react';

/**
 * Global ExportReportModal component
 * @param {boolean} isOpen - Whether modal is visible
 * @param {function} onClose - Callback to close modal
 * @param {string} doctype - Name of doctype (e.g., 'Lead', 'Sales Order')
 * @param {Array} data - Array of data rows currently in the list/report
 * @param {Array} columns - Optional array of column definitions [{ key: 'id', label: 'ID' }, ...]
 * @param {number} totalCount - Total number of rows available
 * @param {function} onExportAll - Optional async function to fetch all rows if user selects 'Export all rows'
 */
export default function ExportReportModal({
  isOpen,
  onClose,
  doctype = 'Report',
  data = [],
  columns = [],
  totalCount,
  onExportAll
}) {
  const [fileFormat, setFileFormat] = useState('Excel');
  const [exportInBackground, setExportInBackground] = useState(false);
  const [exportAllRows, setExportAllRows] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showColumnPicker, setShowColumnPicker] = useState(false);
  const [selectedColumnKeys, setSelectedColumnKeys] = useState([]);

  // Auto-discover all available columns from either columns prop OR sample data keys
  const availableColumns = React.useMemo(() => {
    const colMap = new Map();
    // 1. Add explicitly passed columns
    if (Array.isArray(columns)) {
      columns.forEach(col => {
        if (col && col.key) {
          colMap.set(col.key, {
            key: col.key,
            label: col.label || col.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
          });
        }
      });
    }

    // 2. Discover additional keys from sample data
    if (Array.isArray(data) && data.length > 0) {
      // Check first few rows in case of sparse objects
      data.slice(0, 5).forEach(row => {
        if (row && typeof row === 'object') {
          Object.keys(row).forEach(k => {
            if (
              !colMap.has(k) &&
              !['_id', '__v', 'raw', 'companySchema', 'password', 'tokens', 'refresh_token'].includes(k) &&
              typeof row[k] !== 'function'
            ) {
              colMap.set(k, {
                key: k,
                label: k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
              });
            }
          });
        }
      });
    }

    return Array.from(colMap.values());
  }, [columns, data]);

  // Track modal open state to only initialize selections when the modal opens
  const prevIsOpenRef = React.useRef(false);

  React.useEffect(() => {
    // When modal opens (transitions from closed to open)
    if (isOpen && !prevIsOpenRef.current) {
      if (availableColumns.length > 0) {
        setSelectedColumnKeys(availableColumns.map(c => c.key));
      }
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, availableColumns]);

  if (!isOpen) return null;

  const countToDisplay = totalCount || data.length;

  const handleToggleColumn = (key) => {
    setSelectedColumnKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleSelectAllColumns = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSelectedColumnKeys(availableColumns.map(c => c.key));
  };

  const handleDeselectAllColumns = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSelectedColumnKeys([]);
  };

  // Convert row data to CSV string
  const generateCSV = (rows, cols) => {
    const headers = cols.map(c => `"${(c.label || c.key || '').replace(/"/g, '""')}"`).join(',');
    const csvRows = rows.map(row => {
      return cols.map(col => {
        let val = row[col.key];
        if (val === undefined || val === null) val = '';
        if (typeof val === 'object') val = JSON.stringify(val);
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(',');
    });
    return '\uFEFF' + [headers, ...csvRows].join('\r\n');
  };

  const handleDownload = async () => {
    try {
      setIsExporting(true);

      const activeCols = availableColumns.filter(c => selectedColumnKeys.includes(c.key));
      if (activeCols.length === 0) {
        alert('Please select at least one column to export.');
        setIsExporting(false);
        return;
      }

      let exportData = data;
      if (exportAllRows && onExportAll) {
        const fetchedAll = await onExportAll();
        if (Array.isArray(fetchedAll) && fetchedAll.length > 0) {
          exportData = fetchedAll;
        }
      }

      const filename = `${doctype.toLowerCase().replace(/\s+/g, '_')}_export_${new Date().toISOString().slice(0, 10)}`;

      if (fileFormat === 'Excel') {
        const header = activeCols.map(c => c.label);
        const aoa = [
          header,
          ...exportData.map(row => activeCols.map(c => (row[c.key] === null || row[c.key] === undefined ? '' : row[c.key]))),
        ];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, (doctype || 'Export').slice(0, 31));
        XLSX.writeFile(wb, `${filename}.xlsx`);
      } else if (fileFormat === 'CSV') {
        const csvContent = generateCSV(exportData, activeCols);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else if (fileFormat === 'JSON') {
        // Only include chosen columns in JSON
        const filteredJson = exportData.map(row => {
          const item = {};
          activeCols.forEach(col => {
            item[col.key] = row[col.key];
          });
          return item;
        });

        const jsonContent = JSON.stringify(filteredJson, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      onClose();
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export data: ' + (err.message || 'Unknown error'));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(3px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '520px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #e2e8f0',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 24px',
            borderBottom: '1px solid #f1f5f9'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: '#f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#334155'
            }}>
              <FileSpreadsheet size={18} />
            </div>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
              Export Report: {doctype}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#94a3b8',
              padding: '4px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.15s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#0f172a')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* File Format Select */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>
              File Format <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              value={fileFormat}
              onChange={(e) => setFileFormat(e.target.value)}
              style={{
                width: '100%',
                height: '42px',
                padding: '0 14px',
                background: '#f0f7ff',
                border: '1.5px solid #93c5fd',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 500,
                color: '#1e3a8a',
                outline: 'none',
                cursor: 'pointer',
                boxSizing: 'border-box'
              }}
            >
              <option value="Excel">Excel</option>
              <option value="CSV">CSV</option>
            </select>
          </div>

          {/* Column Selection Section */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Columns to Export</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  background: '#e0e7ff',
                  color: '#4338ca',
                  padding: '2px 7px',
                  borderRadius: '12px'
                }}>
                  {selectedColumnKeys.length} of {availableColumns.length} selected
                </span>
              </label>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleSelectAllColumns}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '2px 4px',
                    textDecoration: 'underline'
                  }}
                >
                  Select All
                </button>
                <span style={{ color: '#cbd5e1', fontSize: '12px' }}>|</span>
                <button
                  type="button"
                  onClick={handleDeselectAllColumns}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '2px 4px',
                    textDecoration: 'underline'
                  }}
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Scrollable Columns Box */}
            <div
              style={{
                border: '1.5px solid #e2e8f0',
                borderRadius: '8px',
                padding: '10px 12px',
                background: '#f8fafc',
                maxHeight: '160px',
                overflowY: 'auto',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: '8px'
              }}
            >
              {availableColumns.length === 0 ? (
                <div style={{ fontSize: '12.5px', color: '#94a3b8', fontStyle: 'italic', gridColumn: '1 / -1', padding: '8px 0' }}>
                  No columns found in data.
                </div>
              ) : (
                availableColumns.map(col => {
                  const isChecked = selectedColumnKeys.includes(col.key);
                  return (
                    <label
                      key={col.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '12.5px',
                        fontWeight: isChecked ? 600 : 500,
                        color: isChecked ? '#1e293b' : '#64748b',
                        background: isChecked ? '#ffffff' : 'transparent',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        border: isChecked ? '1px solid #cbd5e1' : '1px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        userSelect: 'none'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleColumn(col.key)}
                        style={{
                          width: '15px',
                          height: '15px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          accentColor: '#2563eb'
                        }}
                      />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={col.label || col.key}>
                        {col.label || col.key}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
            {selectedColumnKeys.length === 0 && (
              <p style={{ margin: '5px 0 0', fontSize: '11.5px', color: '#ef4444' }}>
                * At least one column must be selected to export.
              </p>
            )}
          </div>

          {/* Checkboxes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13.5px', color: '#334155', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={exportInBackground}
                onChange={(e) => setExportInBackground(e.target.checked)}
                style={{ width: '16px', height: '16px', borderRadius: '4px', cursor: 'pointer', accentColor: '#2563eb' }}
              />
              <span>Export in Background</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13.5px', color: '#334155', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={exportAllRows}
                onChange={(e) => setExportAllRows(e.target.checked)}
                style={{ width: '16px', height: '16px', borderRadius: '4px', cursor: 'pointer', accentColor: '#2563eb' }}
              />
              <span>
                Export all <strong>{countToDisplay}</strong> rows?
              </span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            background: '#fafbfc'
          }}
        >
          <button
            onClick={onClose}
            disabled={isExporting}
            style={{
              padding: '8px 18px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#475569',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleDownload}
            disabled={isExporting}
            style={{
              padding: '8px 22px',
              fontSize: '13px',
              fontWeight: 700,
              color: '#ffffff',
              background: '#0f172a',
              border: 'none',
              borderRadius: '8px',
              cursor: isExporting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'background 0.15s'
            }}
            onMouseEnter={(e) => { if (!isExporting) e.currentTarget.style.background = '#1e293b'; }}
            onMouseLeave={(e) => { if (!isExporting) e.currentTarget.style.background = '#0f172a'; }}
          >
            <Download size={14} />
            {isExporting ? 'Exporting...' : 'Download'}
          </button>
        </div>
      </div>
    </div>
  );
}