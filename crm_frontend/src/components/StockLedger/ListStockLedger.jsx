import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import SearchableSelect from '../common/SearchableSelect';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap');
  
  .stock-ledger-container {
    font-family: 'Inter', sans-serif;
  }
  
  .stock-ledger-container .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px !important;
    font-weight: 800 !important;
    letter-spacing: -0.02em;
  }
  
  .stock-ledger-container .page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
  }
  
  .stock-ledger-container .action-group {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  
  .stock-ledger-container .data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
  }
  
  .stock-ledger-container .data-table th {
    font-size: 11px !important;
    font-weight: 800 !important;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    padding: 12px 16px;
    border-bottom: 1px solid #e2e8f0;
    color: #475569;
  }
  
  .stock-ledger-container .data-table td {
    font-size: 13px !important;
    padding: 12px 16px;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
  }
  
  .stock-ledger-container .row-checkbox {
    appearance: none;
    -webkit-appearance: none;
    width: 16px;
    height: 16px;
    border: 1.5px solid #cbd5e1;
    border-radius: 4px;
    cursor: pointer;
    vertical-align: middle;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transition: all 0.15s ease;
    margin: 0;
  }
  .stock-ledger-container .row-checkbox:checked {
    background-color: #099268;
    border-color: #099268;
  }
  .stock-ledger-container .row-checkbox:checked::after {
    content: '';
    display: block;
    width: 4px;
    height: 8px;
    border: solid #ffffff;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
    position: absolute;
    top: 1px;
    left: 4.5px;
  }
`;

const ListStockLedger = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);

    const [filters, setFilters] = useState({
        id: '',
        item_code: searchParams.get('item_code') || '',
        warehouse: searchParams.get('warehouse') || '',
        voucher_no: ''
    });

    useEffect(() => {
        fetchLedger();
    }, []);

    useEffect(() => {
        const itemCodeParam = searchParams.get('item_code');
        const warehouseParam = searchParams.get('warehouse');
        
        setFilters(prev => {
            const newFilters = { ...prev };
            let changed = false;
            if (itemCodeParam !== null && itemCodeParam !== prev.item_code) {
                newFilters.item_code = itemCodeParam;
                changed = true;
            }
            if (warehouseParam !== null && warehouseParam !== prev.warehouse) {
                newFilters.warehouse = warehouseParam;
                changed = true;
            }
            return changed ? newFilters : prev;
        });
    }, [searchParams]);

    const fetchLedger = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE_URL}/stock-ledger/ledger`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setEntries(res.data);
        } catch (error) {
            console.error("Error fetching ledger entries:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleClearFilters = () => {
        setFilters({ id: '', item_code: '', warehouse: '', voucher_no: '' });
        navigate(window.location.pathname, { replace: true });
    };

    const filteredEntries = entries.filter(entry => {
        const matchId = !filters.id || (entry.id && entry.id.toLowerCase().includes(filters.id.toLowerCase()));
        const matchItem = !filters.item_code || (entry.item_code && entry.item_code.toLowerCase().includes(filters.item_code.toLowerCase()));
        const matchWarehouse = !filters.warehouse || (entry.warehouse && entry.warehouse.toLowerCase().includes(filters.warehouse.toLowerCase()));
        const matchVoucher = !filters.voucher_no || (entry.voucher_no && entry.voucher_no.toLowerCase().includes(filters.voucher_no.toLowerCase()));
        return matchId && matchItem && matchWarehouse && matchVoucher;
    });

    const getDisplayId = (id) => {
        if (!id) return '';
        return id;
    };

    const itemOptions = Array.from(new Set(entries.map(e => e.item_code).filter(Boolean))).map(item => ({ value: item, label: item }));
    const warehouseOptions = Array.from(new Set(entries.map(e => e.warehouse).filter(Boolean))).map(wh => ({ value: wh, label: wh }));

    return (
        <div className="app-container stock-ledger-container">
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="main-content">
                {/* Page Action Bar */}
                <div className="page-action-bar">
                    <div className="header-titles">
                        <h1 className="page-title">Stock Ledger Entry</h1>
                    </div>

                    <div className="action-group">
                        <button style={{ 
                            background: "linear-gradient(to bottom, #ffffff, #f1f5f9)", 
                            border: "1px solid #cbd5e1", 
                            color: "#334155", 
                            padding: "6px 12px", 
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "600",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            cursor: "pointer",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                        }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                            List View
                        </button>
                        <button className="icon-btn" onClick={fetchLedger} title="Refresh" style={{
                            background: "#ffffff", border: "1px solid #cbd5e1", color: "#64748b", padding: "6px", borderRadius: "6px", cursor: "pointer", display: "flex", alignItems: "center"
                        }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>
                        </button>
                        <button className="icon-btn" style={{
                            background: "#ffffff", border: "1px solid #cbd5e1", color: "#64748b", padding: "6px", borderRadius: "6px", cursor: "pointer", display: "flex", alignItems: "center"
                        }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
                        </button>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="filter-bar" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div className="search-group" style={{ flex: 1, minWidth: '120px', maxWidth: '200px' }}>
                        <input
                            type="text"
                            name="id"
                            placeholder="ID"
                            value={filters.id}
                            onChange={handleFilterChange}
                            className="search-input"
                        />
                    </div>
                    <div className="search-group" style={{ flex: 1, minWidth: '160px', maxWidth: '220px' }}>
                        <SearchableSelect
                            value={filters.item_code}
                            onChange={(val) => handleFilterChange({ target: { name: 'item_code', value: val } })}
                            options={itemOptions}
                            placeholder="Select Item Code..."
                            className="search-input"
                        />
                    </div>
                    <div className="search-group" style={{ flex: 1, minWidth: '160px', maxWidth: '220px' }}>
                        <SearchableSelect
                            value={filters.warehouse}
                            onChange={(val) => handleFilterChange({ target: { name: 'warehouse', value: val } })}
                            options={warehouseOptions}
                            placeholder="Select Warehouse..."
                            className="search-input"
                        />
                    </div>
                    <div className="search-group" style={{ flex: 1, minWidth: '120px', maxWidth: '200px' }}>
                        <input
                            type="text"
                            name="voucher_no"
                            placeholder="Voucher No"
                            value={filters.voucher_no}
                            onChange={handleFilterChange}
                            className="search-input"
                        />
                    </div>
                    
                    <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
                        <button 
                            className="icon-btn" 
                            onClick={(filters.id || filters.item_code || filters.warehouse || filters.voucher_no) ? handleClearFilters : undefined}
                            style={{ 
                                display: "flex", gap: "6px", alignItems: "center", fontSize: "12px", width: "auto", padding: "6px 12px",
                                ...( (filters.id || filters.item_code || filters.warehouse || filters.voucher_no) 
                                     ? { color: "#ef4444", borderColor: "#fca5a5", background: "#fef2f2" } 
                                     : {} )
                            }}
                        >
                            {(filters.id || filters.item_code || filters.warehouse || filters.voucher_no) ? (
                                <>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                    Clear Filters
                                </>
                            ) : (
                                <>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                                    Filter
                                </>
                            )}
                        </button>
                        <button className="icon-btn" style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "12px", width: "auto", padding: "6px 12px" }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
                            Last Updated On
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="table-card">
                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '40px', textAlign: 'center' }}>
                                        <input type="checkbox" className="row-checkbox" />
                                    </th>
                                    <th>ID</th>
                                    <th>Item Code</th>
                                    <th>Warehouse</th>
                                    <th>Posting Date</th>
                                    <th>Voucher No</th>
                                    <th style={{ textAlign: 'right', paddingRight: '16px' }}>Qty Change</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="7" className="empty-state">Loading...</td></tr>
                                ) : filteredEntries.length === 0 ? (
                                    <tr><td colSpan="7" className="empty-state">No entries found</td></tr>
                                ) : (
                                    paginateItems(filteredEntries, __pgPage, __pgSize).map(entry => (
                                        <tr key={entry.id} onClick={() => navigate(`/app/stock-ledger/${entry.id}`)} style={{ cursor: 'pointer' }}>
                                            <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                                                <input type="checkbox" className="row-checkbox" />
                                            </td>
                                            <td style={{ fontWeight: '600' }}>{getDisplayId(entry.id)}</td>
                                            <td>{entry.item_code}</td>
                                            <td>{entry.warehouse}</td>
                                            <td>{entry.posting_date}</td>
                                            <td>{entry.voucher_no}</td>
                                            <td style={{ textAlign: 'right', paddingRight: '16px', fontWeight: '600', color: entry.actual_qty >= 0 ? '#099268' : '#ef4444' }}>
                                                {entry.actual_qty > 0 ? '+' : ''}{entry.actual_qty}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
      <PaginationBar
        totalItems={(filteredEntries || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
                </div>
            </div>
        </div>
    );
};

export default ListStockLedger;
