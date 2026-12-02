import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from "../../config";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Trash2
} from 'lucide-react';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListExchangeRate = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [exchangeRates, setExchangeRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  // Filter states
  const [searchId, setSearchId] = useState('');
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [showViewDropdown, setShowViewDropdown] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.view-dropdown-container')) {
        setShowViewDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchExchangeRates();
  }, []);

  const fetchExchangeRates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/exchange-rates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setExchangeRates(Array.isArray(response.data) ? response.data : (response.data.data || []));
    } catch (err) {
      console.error("Failed to fetch exchange rates:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredRates.map(r => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (e, id) => {
    e.stopPropagation();
    if (e.target.checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} exchange rate(s)?`)) {
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      // Use sequential or Promise.all deletion
      await Promise.all(selectedIds.map(id => 
        axios.delete(`${API_BASE_URL}/exchange-rates/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ));
      setSelectedIds([]);
      fetchExchangeRates();
    } catch (err) {
      console.error("Failed to delete exchange rates:", err);
      alert("Failed to delete selected exchange rates.");
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Prevent navigating to detail page
    if (!window.confirm("Are you sure you want to delete this exchange rate?")) {
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      await axios.delete(`${API_BASE_URL}/exchange-rates/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchExchangeRates();
    } catch (err) {
      console.error("Failed to delete exchange rate:", err);
      alert("Failed to delete exchange rate.");
    }
  };

  const filteredRates = exchangeRates.filter(rate => {
    const matchId = !searchId || rate.id.toString().includes(searchId);
    const matchFrom = !searchFrom || (rate.from_currency || '').toLowerCase().includes(searchFrom.toLowerCase());
    const matchTo = !searchTo || (rate.to_currency || '').toLowerCase().includes(searchTo.toLowerCase());
    return matchId && matchFrom && matchTo;
  });

  return (
    <div className="fullscreen-container">
      <style>{`
        .fullscreen-container {
          display: flex;
          flex-direction: column;
          height: calc(100vh - 64px);
          background-color: #f3f4f6;
          display: flex;
          flex-direction: column;
          font-family: 'Inter', sans-serif;
        }

        .page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          background: white;
          border-bottom: 1px solid #e5e7eb;
          box-shadow: 0 1px 2px rgba(0,0,0,0.03);
          flex-shrink: 0;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .header-title {
          font-size: 20px;
          font-weight: 600;
          color: #111827;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .title-black {
          color: #111827;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .btn {
          padding: 8px 14px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          border: 1px solid transparent;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s;
        }

        .btn-green {
          background: #099268;
          color: white;
        }
        
        .btn-green:hover {
          background: #087f5b;
        }

        .view-dropdown-container {
          position: relative;
        }

        .view-dropdown-menu {
          position: absolute;
          top: 100%;
          left: 0;
          margin-top: 4px;
          background: white;
          border: 1px solid #111827;
          border-radius: 0;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          z-index: 50;
          min-width: 140px;
          overflow: hidden;
        }

        .view-dropdown-item {
          padding: 8px 12px;
          font-size: 13px;
          color: #111827;
          cursor: pointer;
          background: white;
        }

        .view-dropdown-item:hover, .view-dropdown-item.active {
          background: #2563eb;
          color: white;
        }

        .btn-dark {
          background: #111827;
          color: white;
        }

        .btn-dark:hover {
          background: #1f2937;
        }

        .icon-btn {
          width: 34px;
          height: 34px;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #4b5563;
        }

        .icon-btn:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .page-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
        }

        .list-container {
          background: white;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          border: 1px solid #e5e7eb;
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .filter-bar {
          padding: 16px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .filter-input {
          height: 36px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 13px;
          outline: none;
          color: #111827;
          flex: 1;
          max-width: 200px;
        }
        
        .filter-input::placeholder {
          color: #9ca3af;
        }

        .filter-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 1px #3b82f6;
        }

        .table-container {
          flex: 1;
          overflow: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 13px;
        }

        th {
          background: #f3f4f6;
          padding: 12px 16px;
          font-weight: 600;
          color: #374151;
          border-bottom: 1px solid #e5e7eb;
          position: sticky;
          top: 0;
          z-index: 10;
        }

        td {
          padding: 12px 16px;
          border-bottom: 1px solid #e5e7eb;
          color: #111827;
        }

        tr:hover td {
          background-color: #f9fafb;
        }

        .row-clickable {
          cursor: pointer;
        }

        .checkbox-cell {
          width: 40px;
          text-align: center;
          padding-left: 16px;
        }

        .checkbox-cell input {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          border: 1px solid #d1d5db;
          cursor: pointer;
        }
      `}</style>

      {/* Header */}
      <div className="page-header">
        <div className="header-left">
          <div className="header-title title-black">
            Currency Exchange
          </div>
        </div>

        <div className="header-right">
          {selectedIds.length > 0 && (
            <button 
              className="btn" 
              style={{ background: 'white', color: '#ef4444', border: '1px solid #ef4444' }}
              onClick={handleBulkDelete}
            >
              <Trash2 size={16} style={{ marginRight: '4px' }} />
              Delete Selected ({selectedIds.length})
            </button>
          )}

          <div className="view-dropdown-container">
            <button 
              className="btn" 
              style={{ background: 'white', color: '#111827', border: '1px solid #d1d5db', borderRadius: '6px' }}
              onClick={() => setShowViewDropdown(!showViewDropdown)}
            >
              List View
            </button>
            {showViewDropdown && (
              <div className="view-dropdown-menu">
                <div className="view-dropdown-item">List View</div>
                <div className="view-dropdown-item">Card View</div>
                <div className="view-dropdown-item active">Kanban View</div>
              </div>
            )}
          </div>

          <button className="icon-btn" onClick={fetchExchangeRates}>
            <RefreshCw size={16} />
          </button>

          <button className="icon-btn">
            <MoreHorizontal size={16} />
          </button>

          <button className="btn btn-green" onClick={() => navigate('/create-exchange-rate')}>
            <Plus size={16} />
            Add Currency Exchange
          </button>
        </div>
      </div>

      {/* body */}
      <div className="page-body">
        <div className="list-container">

          {/* Filters */}
          <div className="filter-bar">
            <input
              type="text"
              className="filter-input"
              placeholder="ID"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
            <input
              type="text"
              className="filter-input"
              placeholder="From Currency"
              value={searchFrom}
              onChange={(e) => setSearchFrom(e.target.value)}
            />
            <input
              type="text"
              className="filter-input"
              placeholder="To Currency"
              value={searchTo}
              onChange={(e) => setSearchTo(e.target.value)}
            />
          </div>

          {/* Table */}
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="checkbox-cell">
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={selectedIds.length > 0 && selectedIds.length === filteredRates.length}
                    />
                  </th>
                  <th>ID</th>
                  <th>Date</th>
                  <th>From Currency</th>
                  <th>To Currency</th>
                  <th>Exchange Rate</th>
                  <th style={{ width: '50px' }}>✕</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>
                      Loading exchange rates...
                    </td>
                  </tr>
                ) : filteredRates.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>
                      No currency exchanges found.
                    </td>
                  </tr>
                ) : (
                  paginateItems(filteredRates, __pgPage, __pgSize).map(rate => (
                    <tr
                      key={rate.id}
                      className="row-clickable"
                      onClick={() => navigate(`/exchange-rates/${rate.id}`)}
                    >
                      <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          checked={selectedIds.includes(rate.id)}
                          onChange={(e) => handleSelectRow(e, rate.id)}
                        />
                      </td>
                      <td style={{ fontWeight: 600 }}>{rate.id}</td>
                      <td>{rate.rate_date}</td>
                      <td>{rate.from_currency}</td>
                      <td>{rate.to_currency}</td>
                      <td>{rate.rate !== undefined && rate.rate !== null ? Number(rate.rate).toFixed(8) : '-'}</td>
                      <td>
                        <button 
                          className="icon-btn" 
                          style={{ color: '#ef4444', border: 'none', background: 'transparent' }}
                          onClick={(e) => handleDelete(e, rate.id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
      <PaginationBar
        totalItems={(filteredRates || []).length}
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

export default ListExchangeRate;


