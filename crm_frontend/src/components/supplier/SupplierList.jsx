import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { API_BASE_URL } from "../../config";
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Building2, Globe, Eye, Edit2, Trash2,
  Settings, RotateCcw, MoreVertical
} from 'lucide-react';
import "./SupplierList.css";
import CustomizeFormModal from '../CustomizeFormModal';
import { SUPPLIER_DEFAULT_SECTIONS } from './SupplierPage';
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

/**
 * FilterDropdown component matching the exact Pick List pattern
 */
function FilterDropdown({ value, options, onChange, minWidth = "140px", align = "left", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find(o => o.value === value) || options[0] || { label: value, value };

  return (
    <div ref={ref} className={`filter-dropdown-wrapper ${className}`} style={{ position: "relative", minWidth }}>
      <div
        onClick={() => setOpen(v => !v)}
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
      >
        <span className="status-dropdown-text">{selected.label}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {open && (
        <div
          className="status-dropdown-menu"
          style={align === "right" ? { right: 0, left: "auto" } : { left: 0, right: "auto" }}
        >
          {options.map(o => (
            <div
              key={o.value}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className={`status-dropdown-option ${o.value === value ? "selected" : ""}`}
            >
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SupplierList() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);
  const [viewMode, setViewMode] = useState("table");

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const [selectedSuppliers, setSelectedSuppliers] = useState([]);

  // Search & Filter States (ID & Supplier filter boxes matching Pick List pattern)
  const [idFilter, setIdFilter] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [recordsPerPage, setRecordsPerPage] = useGlobalPageSize();

  const fetchSuppliers = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('access_token');
      const skip = (currentPage - 1) * recordsPerPage;

      const response = await fetch(`${API_BASE_URL}/suppliers?skip=${skip}&limit=${recordsPerPage}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        setSuppliers(result.data || []);
        setTotalRecords(result.total_records || 0);
      } else {
        if (response.status === 401) {
          navigate('/login');
        } else {
          setError('Failed to fetch supplier master directory.');
        }
      }
    } catch (err) {
      setError('Network interface timeout. Verify backend connection parameters.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, [currentPage, recordsPerPage]);

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Are you absolutely sure you want to delete supplier record ${code}?`)) return;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        alert('Supplier record dropped successfully.');
        setSelectedSuppliers(prev => prev.filter(item => item !== id));
        fetchSuppliers();
      } else {
        alert('Action refused by database authorization constraints.');
      }
    } catch (err) {
      console.error('Deletion transmission channel error:', err);
    }
  };

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedSuppliers(filteredSuppliers.map((s) => s.id));
    } else {
      setSelectedSuppliers([]);
    }
  };

  const handleSelectRow = (id, e) => {
    e.stopPropagation();
    setSelectedSuppliers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = async () => {
    if (selectedSuppliers.length === 0) return;
    if (!window.confirm(`Are you absolutely sure you want to delete ${selectedSuppliers.length} selected supplier record(s)?`)) {
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      await Promise.all(
        selectedSuppliers.map(id =>
          fetch(`${API_BASE_URL}/suppliers/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          })
        )
      );
      alert(`Successfully deleted ${selectedSuppliers.length} supplier record(s).`);
      setSelectedSuppliers([]);
      fetchSuppliers();
    } catch (err) {
      console.error('Bulk deletion error:', err);
      alert('Error deleting selected supplier records.');
    }
  };

  const handleIdChange = (e) => {
    setIdFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleSupplierChange = (e) => {
    setSupplierFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleTypeChange = (val) => {
    setTypeFilter(val);
    setCurrentPage(1);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  // Type & Status Dropdown Options (matching Pick List filter dropdown structure)
  const typeOptions = [
    { label: "All Types", value: "All Types" },
    { label: "Company", value: "Company" },
    { label: "Individual", value: "Individual" },
  ];

  const statusOptions = [
    { label: "All Status", value: "All Status" },
    { label: "Draft", value: "Draft" },
    { label: "Active", value: "Active" },
    { label: "Pending Verification", value: "Pending Verification" },
    { label: "Pending Approval", value: "Pending Approval" },
    { label: "Frozen", value: "Frozen" },
  ];

  // Helper mapping status to CSS badge classes
  const getStatusBadgeClass = (status) => {
    if (!status) return 'status-draft';
    const s = status.toLowerCase();
    if (s.includes('active')) return 'status-active';
    if (s.includes('pending')) return 'status-pending';
    if (s.includes('frozen') || s.includes('cancel') || s.includes('blacklist')) return 'status-frozen';
    return 'status-draft';
  };

  // Filter client-side matching criteria helper for reactive instant-search
  const filteredSuppliers = suppliers.filter(s => {
    // 1. ID Filter
    if (idFilter.trim()) {
      const term = idFilter.trim().toLowerCase();
      const code = String(s.supplier_code || '').toLowerCase();
      if (!code.includes(term)) {
        return false;
      }
    }

    // 2. Supplier Filter (matches supplier name, legal name, primary contact, email)
    if (supplierFilter.trim()) {
      const term = supplierFilter.trim().toLowerCase();
      const name = String(s.supplier_name || '').toLowerCase();
      const legal = String(s.legal_name || '').toLowerCase();
      const contact = String(s.primary_contact || '').toLowerCase();
      const email = String(s.email || '').toLowerCase();
      if (!name.includes(term) && !legal.includes(term) && !contact.includes(term) && !email.includes(term)) {
        return false;
      }
    }

    // 3. Type Filter
    const matchesType = typeFilter === "All Types" ||
      (s.supplier_type && s.supplier_type.toLowerCase() === typeFilter.toLowerCase());

    // 4. Status Filter
    const matchesStatus = statusFilter === "All Status" ||
      (s.status && s.status.toLowerCase() === statusFilter.toLowerCase());

    return matchesType && matchesStatus;
  });

  // Group suppliers into columns for Kanban View
  const kanbanColumns = useMemo(() => {
    const cols = {
      'Active': [],
      'Draft': [],
      'Pending Verification': [],
      'Frozen': [],
    };
    filteredSuppliers.forEach(sup => {
      const st = sup.status || 'Draft';
      if (!cols[st]) cols[st] = [];
      cols[st].push(sup);
    });
    return cols;
  }, [filteredSuppliers]);

  const totalPages = Math.ceil(totalRecords / recordsPerPage) || 1;

  return (
    <div className="app-container supplier-list-page">
      <div className="main-content">

        {/* ==================== 1. PAGE ACTION HEADER ==================== */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">Suppliers</h1>
            <span className="page-subtitle">Supplier accounts & vendor profiles</span>
          </div>

          <div className="action-group">
            {/* Refresh Button */}
            <button
              type="button"
              className="icon-btn"
              onClick={fetchSuppliers}
              title="Refresh"
            >
              <RotateCcw size={14} />
            </button>

            {/* View Selector Dropdown */}
            <select
              className="view-dropdown"
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
              title="Select View"
            >
              <option value="table">List View</option>
              <option value="card">Card View</option>
              <option value="kanban">Kanban View</option>
              <option value="report">Report View</option>
            </select>

            {/* Bulk Delete Button (shows when items are selected) */}
            {selectedSuppliers.length > 0 && (
              <button
                type="button"
                title="Delete Selected"
                onClick={handleDeleteSelected}
                className="bulk-delete-btn"
              >
                Delete
              </button>
            )}

            {/* 3D Primary Button (Signature Pick List design pattern) */}
            <button
              type="button"
              className="primary-btn-3d"
              onClick={() => navigate('/create-supplier')}
              title={`New ${getDoctypeAlias('Supplier')}`}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={12} strokeWidth={3} />
                    New {getDoctypeAlias('Supplier')}
                  </span>
                </div>
              </div>
            </button>

            <div style={{ position: "relative" }} ref={moreMenuRef} data-has-customize-form="true">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {moreMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 4px)",
                    background: "var(--clp-card-bg, #ffffff)",
                    border: "1px solid var(--clp-border, #e2e8f0)",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
                    zIndex: 100,
                    minWidth: "160px",
                    padding: "4px 0"
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setShowCustomizeModal(true);
                    }}
                    style={{
                      width: "100%",
                      padding: "8px 14px",
                      background: "none",
                      border: "none",
                      textAlign: "left",
                      fontSize: "13px",
                      color: "var(--clp-text-primary, #1e293b)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    <Settings size={14} color="#64748b" />
                    Customize Form
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ==================== 2. FILTER BAR ==================== */}
        <div className="filter-bar">
          <div className="filter-group-left">
            {/* 1. ID Filter — searchable text input */}
            <input
              type="text"
              placeholder="ID..."
              value={idFilter}
              onChange={handleIdChange}
              className="filter-input id"
            />

            {/* 2. Supplier Filter — searchable text input */}
            <input
              type="text"
              placeholder="Supplier..."
              value={supplierFilter}
              onChange={handleSupplierChange}
              className="filter-input supplier"
            />

            {/* 3. Type Dropdown Filter */}
            <FilterDropdown
              value={typeFilter}
              options={typeOptions}
              onChange={handleTypeChange}
              minWidth="140px"
              align="left"
              className="type-dropdown"
            />
          </div>

          <div className="filter-group-right">
            {/* 4. Status Dropdown Filter */}
            <FilterDropdown
              value={statusFilter}
              options={statusOptions}
              onChange={handleStatusChange}
              minWidth="140px"
              align="right"
              className="status-dropdown"
            />
          </div>
        </div>

        {/* Error Alert Banner */}
        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button
              onClick={fetchSuppliers}
              style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', padding: '4px 10px', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
            >
              Retry
            </button>
          </div>
        )}

        {/* ==================== 3. TABLE CARD & DATA MATRIX ==================== */}
        <div className="table-wrapper">
          <div className="table-card">
            <div className="table-scroll-container">
              {loading ? (
                <div className="loading-container">
                  <div className="spinner" />
                </div>
              ) : filteredSuppliers.length === 0 ? (
                <div className="empty-state">
                  <Building2 className="empty-icon" size={48} />
                  <span className="empty-title">No suppliers found</span>
                  <span className="empty-subtitle">
                    {idFilter || supplierFilter || typeFilter !== 'All Types' || statusFilter !== 'All Status'
                      ? "No matching supplier records discovered for the current filters."
                      : 'Click "Create New Supplier" to onboard your first vendor profile.'}
                  </span>
                </div>
              ) : (
                <>
                  {/* 1. TABLE / LIST VIEW */}
                  {viewMode === "table" && (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th className="col-checkbox">
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              onChange={handleSelectAll}
                              checked={filteredSuppliers.length > 0 && filteredSuppliers.every((s) => selectedSuppliers.includes(s.id))}
                            />
                          </th>
                          <th style={{ width: '14%' }}>ID</th>
                          <th style={{ width: '24%' }}>Supplier Moniker Name</th>
                          <th style={{ width: '10%' }}>Type</th>
                          <th style={{ width: '14%' }}>Group Matrix</th>
                          <th style={{ width: '15%' }}>Assigned Territory</th>
                          <th style={{ width: '13%', minWidth: '120px' }}>Workflow Status</th>
                          <th style={{ width: '10%', minWidth: '70px', textAlign: 'center' }}>Actions Mapping</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSuppliers.map((supplier) => (
                          <tr
                            key={supplier.id}
                            className={supplier.is_frozen ? 'row-state-frozen' : ''}
                            onClick={() => navigate(`/supplier-details/${supplier.id}`)}
                          >
                            {/* Checkbox */}
                            <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={selectedSuppliers.includes(supplier.id)}
                                onChange={(e) => handleSelectRow(supplier.id, e)}
                              />
                            </td>

                            {/* 1. CODE */}
                            <td>
                              <span className="lead-id-code">{supplier.supplier_code}</span>
                            </td>

                            {/* 2. SUPPLIER MONIKER NAME */}
                            <td>
                              <div className="supplier-moniker-name">{supplier.supplier_name}</div>
                              {supplier.legal_name && (
                                <div className="supplier-legal-subtext">{supplier.legal_name}</div>
                              )}
                            </td>

                            {/* 3. TYPE */}
                            <td>
                              <span className={`type-badge ${supplier.supplier_type?.toLowerCase()}`}>
                                {supplier.supplier_type || 'Company'}
                              </span>
                            </td>

                            {/* 4. GROUP MATRIX */}
                            <td style={{ fontWeight: 500 }}>
                              {supplier.supplier_group || '—'}
                            </td>

                            {/* 5. ASSIGNED TERRITORY */}
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Globe size={13} style={{ flexShrink: 0, opacity: 0.7 }} />
                                <span>{supplier.territory_name || 'India Matrix'}</span>
                              </div>
                            </td>

                            {/* 6. WORKFLOW STATUS */}
                            <td>
                              <span className={`status-badge ${getStatusBadgeClass(supplier.status)}`}>
                                {supplier.status || 'Draft'}
                              </span>
                            </td>

                            {/* 7. ACTIONS MAPPING (TRASH ICON ONLY) */}
                            <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleDelete(supplier.id, supplier.supplier_code)}
                                className="trash-btn"
                                title="Delete supplier record"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {/* 2. CARD VIEW */}
                  {viewMode === "card" && (
                    <div className="card-view-grid">
                      {filteredSuppliers.map((supplier) => (
                        <div
                          key={supplier.id}
                          className="order-card"
                          onClick={() => navigate(`/supplier-details/${supplier.id}`)}
                        >
                          <div className="order-card-header">
                            <div>
                              <div className="order-card-id">{supplier.supplier_code}</div>
                              <div className="order-card-customer">{supplier.supplier_name}</div>
                              {supplier.legal_name && (
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>{supplier.legal_name}</div>
                              )}
                            </div>
                            <span className={`status-badge ${getStatusBadgeClass(supplier.status)}`}>
                              {supplier.status || 'Draft'}
                            </span>
                          </div>
                          <div className="order-card-detail">
                            <span>Type:</span>
                            <span style={{ fontWeight: 600 }}>{supplier.supplier_type || 'Company'}</span>
                          </div>
                          <div className="order-card-detail">
                            <span>Group:</span>
                            <span>{supplier.supplier_group || '—'}</span>
                          </div>
                          <div className="order-card-detail">
                            <span>Territory:</span>
                            <span>{supplier.territory_name || 'India Matrix'}</span>
                          </div>
                          <div className="order-card-detail">
                            <span>Contact:</span>
                            <span>{supplier.primary_contact || supplier.email || '—'}</span>
                          </div>
                          <div className="order-card-footer" onClick={(e) => e.stopPropagation()}>
                            <span className="order-card-total">{supplier.supplier_group || 'Vendor'}</span>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                type="button"
                                onClick={() => navigate(`/suppliers/edit/${supplier.id}`)}
                                className="action-icon-btn edit-btn"
                                title="Edit"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(supplier.id, supplier.supplier_code)}
                                className="trash-btn"
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 3. KANBAN VIEW */}
                  {viewMode === "kanban" && (
                    <div className="kanban-board">
                      {Object.entries(kanbanColumns).map(([status, list]) => (
                        <div key={status} className="kanban-column">
                          <div className="column-header">
                            <span>{status}</span>
                            <span className="column-count">{list.length}</span>
                          </div>
                          <div className="column-cards">
                            {list.length === 0 ? (
                              <div style={{ padding: '24px 12px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                                No {status.toLowerCase()} suppliers
                              </div>
                            ) : (
                              list.map((supplier) => (
                                <div
                                  key={supplier.id}
                                  className="kanban-card"
                                  onClick={() => navigate(`/suppliers/edit/${supplier.id}`)}
                                >
                                  <div className="kanban-card-header">
                                    <div className="kanban-card-content">
                                      <div className="order-card-id" style={{ marginBottom: '4px' }}>{supplier.supplier_code}</div>
                                      <div className="kanban-card-title">{supplier.supplier_name}</div>
                                      <div className="kanban-card-company">{supplier.supplier_group || supplier.supplier_type || '—'}</div>
                                      <div className="kanban-card-value">
                                        {supplier.primary_contact || supplier.email || 'No Contact'}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      className="trash-btn"
                                      title="Delete"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDelete(supplier.id, supplier.supplier_code);
                                      }}
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 4. REPORT VIEW */}
                  {viewMode === "report" && (
                    <div className="report-view-container">
                      <table className="report-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Supplier Name</th>
                            <th>Legal Name</th>
                            <th>Type</th>
                            <th>Group</th>
                            <th>Territory</th>
                            <th>Contact Person</th>
                            <th>Email</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredSuppliers.map((supplier) => (
                            <tr
                              key={supplier.id}
                              onClick={() => navigate(`/suppliers/edit/${supplier.id}`)}
                              style={{ cursor: 'pointer' }}
                            >
                              <td><span className="lead-id-code">{supplier.supplier_code}</span></td>
                              <td style={{ fontWeight: 600 }}>{supplier.supplier_name}</td>
                              <td>{supplier.legal_name || '—'}</td>
                              <td>{supplier.supplier_type || 'Company'}</td>
                              <td>{supplier.supplier_group || '—'}</td>
                              <td>{supplier.territory_name || 'India Matrix'}</td>
                              <td>{supplier.primary_contact || '—'}</td>
                              <td>{supplier.email || '—'}</td>
                              <td>
                                <span className={`status-badge ${getStatusBadgeClass(supplier.status)}`}>
                                  {supplier.status || 'Draft'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* ==================== 4. PAGINATION FOOTER ==================== */}
            {viewMode === "table" && (
              <div className="pagination">
                <PageSizeSelector value={recordsPerPage} onChange={setRecordsPerPage} onPageReset={() => setCurrentPage(1)} />
                <span>
                  Showing {totalRecords > 0 ? (currentPage - 1) * recordsPerPage + 1 : 0} -{" "}
                  {Math.min(currentPage * recordsPerPage, totalRecords)} of {totalRecords} entries (Page {currentPage} of {totalPages})
                </span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button
                    type="button"
                    disabled={currentPage === 1 || loading}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="page-btn"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentPage === totalPages || loading}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="page-btn"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Customize Form Modal */}
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Supplier"
          defaultSections={SUPPLIER_DEFAULT_SECTIONS}
          onSave={() => { }}
        />

      </div>
    </div>
  );
}
