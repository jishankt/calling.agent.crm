import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Layers, CreditCard, ChevronLeft, ChevronRight, Search, SlidersHorizontal, Loader2, AlertCircle, Plus, LayoutGrid
} from 'lucide-react';
import { API_BASE_URL } from "../../config";
import "./SupplierGroupList.css";

function SupplierGroupList() {
    const navigate = useNavigate();

    const [supplierGroups, setSupplierGroups] = useState([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Search and pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [skip, setSkip] = useState(0);
    const [limit, setLimit] = useState(10); // Standard page limit size

    // Fetch records from your FastAPI endpoint
    useEffect(() => {
        const fetchSupplierGroups = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = localStorage.getItem('access_token') || localStorage.getItem('token'); 
                
                const response = await fetch(`${API_BASE_URL}/supplier-groups?skip=${skip}&limit=${limit}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    if (response.status === 403) throw new Error("Access Denied: Read privileges refused.");
                    throw new Error("Failed to fetch supplier group registry records.");
                }

                const result = await response.json();
                setSupplierGroups(result.data || []);
                setTotalRecords(result.total_records || 0);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchSupplierGroups();
    }, [skip, limit]);

    // Client-side filtering logic
    const filteredSupplierGroups = supplierGroups.filter(group => 
        group.supplier_group_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.parent_supplier_group?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.default_payment_terms?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Pagination helper math handlers
    const currentPage = Math.floor(skip / limit) + 1;
    const totalPages = Math.ceil(totalRecords / limit) || 1;

    const handleNext = () => {
        if (currentPage < totalPages) setSkip(skip + limit);
    };

    const handlePrev = () => {
        if (skip > 0) setSkip(skip - limit);
    };

    return (
        <div className="supplier-list-viewport-wrapper">
          
          {/* TOP ACTION BAR PANEL */}
          <div className="supplier-list-header-row">
            <div>
              <div className="supplier-breadcrumb">Modules / Procurement Dashboard / Setup Settings</div>
              <h1 className="supplier-main-title">Supplier Group Directory</h1>
            </div>
            <button 
              type="button" 
              className="supplier-btn-create-primary"
              onClick={() => navigate('/create-supplier-group')}
            >
              <Plus size={18} /> Create New {getDoctypeAlias('Supplier Group')}
            </button>
          </div>

          {/* SEARCH FILTERS SUB-CONTROL MATRIX ROW */}
          <div className="supplier-filter-controls-card">
            <div className="supplier-search-input-wrapper">
              <Search className="search-icon-hint" size={18} />
              <input 
                type="text" 
                placeholder="Search by supplier group name, parent cluster, or default terms..."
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
            ) : filteredSupplierGroups.length === 0 ? (
              <div className="supplier-empty-grid-notice">
                <LayoutGrid size={44} color="#94a3b8" />
                <p>No supplier group profiles discovered in the active schema database instance.</p>
              </div>
            ) : (
              <div className="supplier-responsive-table-scroll">
                <table className="supplier-master-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '120px' }}>Database ID</th>
                      <th>Group Identification Name</th>
                      <th>Node Class Type</th>
                      <th>Parent Anchor Node</th>
                      <th>Fallback Terms Mapping</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSupplierGroups.map((group) => (
                      <tr key={group.id}>
                        <td className="monospace-code-badge">#{group.id}</td>
                        <td>
                          <div 
                            className="group-name-clickable"
                            onClick={() => navigate(`/supplier-group-list/${group.id}`)}
                          >
                            {group.supplier_group_name}
                          </div>
                        </td>
                        <td>
                          {group.is_group ? (
                            <span className="badge-group">
                              <Layers size={13} style={{ marginRight: '4px' }} /> Tree Root / Folder
                            </span>
                          ) : (
                            <span className="badge-leaf">
                              Leaf Node / Ledger
                            </span>
                          )}
                        </td>
                        <td>
                          {group.parent_supplier_group ? (
                            <span className="field-parent">{group.parent_supplier_group}</span>
                          ) : (
                            <span className="parent-none">None (Top Level)</span>
                          )}
                        </td>
                        <td>
                          {group.default_payment_terms ? (
                            <div className="terms-wrapper">
                              <CreditCard size={13} color="#94a3b8" style={{ marginRight: '4px' }} />
                              {group.default_payment_terms}
                            </div>
                          ) : (
                            <span className="terms-unconfigured">Unconfigured</span>
                          )}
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
                Showing <strong>{Math.min(totalRecords, skip + 1)}</strong> to <strong>{Math.min(totalRecords, skip + limit)}</strong> of <strong>{totalRecords}</strong> group configurations
              </div>
              <div className="pagination-button-group-deck">
                <button 
                  disabled={skip === 0 || loading} 
                  onClick={handlePrev}
                  className="pagination-arrow-btn"
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <div className="pagination-active-pages-counter">
                  Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                </div>
                <button 
                  disabled={currentPage >= totalPages || loading} 
                  onClick={handleNext}
                  className="pagination-arrow-btn"
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>

          </div>

        </div>
    );
}

export default SupplierGroupList;
