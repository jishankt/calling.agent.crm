import { API_BASE_URL } from "../../config";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, Search, Building2, Globe, FileText, 
  ChevronLeft, ChevronRight, Eye, Edit2, Trash2, SlidersHorizontal, Settings
} from 'lucide-react';
import "./SupplierList.css";
import CustomizeFormModal from '../CustomizeFormModal';
import { SUPPLIER_DEFAULT_SECTIONS } from './SupplierDefaults';
import Sidebar from '../Sidebar';

export default function SupplierList() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  
  // Search & Pagination States
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const recordsPerPage = 10;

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
  }, [currentPage]);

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
        fetchSuppliers();
      } else {
        alert('Action refused by database authorization constraints.');
      }
    } catch (err) {
      console.error('Deletion transmission channel error:', err);
    }
  };

  // Filter clientside matching criteria helper for reactive instant-search
  const filteredSuppliers = suppliers.filter(s =>
    s.supplier_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.supplier_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.primary_contact?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(totalRecords / recordsPerPage) || 1;

  return (
    <div className="app-container" style={{ display: 'flex', height: 'calc(100vh - 72px)', overflow: 'hidden' }}>
      <Sidebar currentModule="Buying" navigate={navigate} />
      <div className="main-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: '#f8f9fa' }}>
        <div className="supplier-list-viewport-wrapper" style={{ overflow: 'auto', flex: 1 }}>
      
      {/* 🌿 TOP ACTION BAR PANEL WITH THE "+ CREATE" ACTION TRIGGER BUTTON */}
      <div className="supplier-list-header-row">
        <div>
          <div className="supplier-breadcrumb">Modules / Procurement Dashboard / Administration</div>
          <h1 className="supplier-main-title">Supplier Master Directory</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            type="button" 
            onClick={() => setShowCustomizeModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '8px 16px', border: '1px solid #d1d5db',
              borderRadius: '8px', background: 'white', color: '#374151',
              fontWeight: 600, fontSize: '14px', cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
          >
            <Settings size={18} /> Customize Form
          </button>
          <button 
            type="button" 
            className="supplier-btn-create-primary"
            onClick={() => navigate('/create-supplier')}
          >
            <Plus size={18} /> Create New Supplier
          </button>
        </div>
      </div>

      {/* SEARCH FILTERS SUB-CONTROL MATRIX ROW */}
      <div className="supplier-filter-controls-card">
        <div className="supplier-search-input-wrapper">
          <Search className="search-icon-hint" size={18} />
          <input 
            type="text" 
            placeholder="Search by supplier name, manual code index, or primary stakeholder..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="supplier-search-box-input"
          />
        </div>
        <button type="button" className="supplier-btn-filter-toggle">
          <SlidersHorizontal size={16} /> Filters
        </button>
      </div>

      {error && <div className="supplier-error-alert-banner">{error}</div>}

      {/* CORE MATRIX LIST DATATABLE CONTAINER CARD */}
      <div className="supplier-table-card">
        {loading ? (
          <div className="supplier-loading-skeleton-wrapper">
            <div className="skeleton-line-row header"></div>
            <div className="skeleton-line-row"></div>
            <div className="skeleton-line-row"></div>
            <div className="skeleton-line-row"></div>
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="supplier-empty-grid-notice">
            <Building2 size={44} color="#94a3b8" />
            <p>No supplier profile mapping records discovered in the active schema database instance.</p>
          </div>
        ) : (
          <div className="supplier-responsive-table-scroll">
            <table className="supplier-master-data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Supplier Moniker Name</th>
                  <th>Type</th>
                  <th>Group matrix</th>
                  <th>Assigned Territory</th>
                  <th>Contact Person</th>
                  <th>Workflow Status</th>
                  <th style={{ width: '120px', textAlign: 'center' }}>Actions Mapping</th>
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} className={supplier.is_frozen ? 'row-state-frozen' : ''}>
                    <td className="monospace-code-badge">{supplier.supplier_code}</td>
                    <td style={{ cursor: 'pointer' }} onClick={() => navigate(`/suppliers/edit/${supplier.id}`)}>
                      <div style={{ fontWeight: '600', color: '#175cd3' }}>{supplier.supplier_name}</div>
                      <div style={{ fontSize: '12px', color: '#667085', marginTop: '2px' }}>{supplier.legal_name}</div>
                    </td>
                    <td>
                      <span className={`type-tag ${supplier.supplier_type?.toLowerCase()}`}>
                        {supplier.supplier_type}
                      </span>
                    </td>
                    <td>{supplier.supplier_group}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Globe size={13} color="#98a2b3" />
                        {supplier.territory_name || 'India Matrix'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '500' }}>{supplier.primary_contact}</div>
                      <div style={{ fontSize: '12px', color: '#667085' }}>{supplier.email}</div>
                    </td>
                    <td>
                      <span className={`status-badge-pill ${supplier.status?.toLowerCase().replace(' ', '-')}`}>
                        {supplier.status}
                      </span>
                    </td>
                    <td>
                      <div className="supplier-table-row-actions">
                        <button onClick={() => navigate(`/suppliers/edit/${supplier.id}`)} className="action-row-btn blue-view" title="View Profile master card"><Eye size={14} /></button>
                        <button onClick={() => navigate(`/suppliers/edit/${supplier.id}`)} className="action-row-btn green-edit" title="Modify column sets"><Edit2 size={14} /></button>
                        <button onClick={() => handleDelete(supplier.id, supplier.supplier_code)} className="action-row-btn red-drop" title="Purge entry row data"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* COMPACT FOOTER PAGINATION CONTEXT LAYOUT METRICS CONTROL PANEL */}
        <div className="supplier-pagination-footer-panel">
          <div className="pagination-record-index-text">
            Showing <strong>{Math.min(totalRecords, (currentPage - 1) * recordsPerPage + 1)}</strong> to <strong>{Math.min(totalRecords, currentPage * recordsPerPage)}</strong> of <strong>{totalRecords}</strong> vendor listings maps
          </div>
          <div className="pagination-button-group-deck">
            <button 
              disabled={currentPage === 1 || loading} 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="pagination-arrow-btn"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <div className="pagination-active-pages-counter">
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
            </div>
            <button 
              disabled={currentPage === totalPages || loading} 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="pagination-arrow-btn"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>

      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Supplier"
        defaultSections={SUPPLIER_DEFAULT_SECTIONS}
        onSave={() => {}}
      />
        </div>
      </div>
    </div>
  );
}
