import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Trash2,
  ChevronRight,
  Map,
  RefreshCw,
  ShieldCheck,
  MoreHorizontal,
  SlidersHorizontal,
  Layers,
  Globe,
  MapPin,
  CheckCircle2
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import NewTerritoryPage from "./NewTerritoryPage";

export default function TerritoryListPage() {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [territories, setTerritories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [canCreate, setCanCreate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const itemsPerPage = 12;

  useEffect(() => {
    fetchTerritories();
  }, []);

  const fetchTerritories = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setTerritories(data);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!canDelete) return; // ← ADD THIS
    if (!window.confirm("Permanently dissolve this administrative territory?")) return;
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/territories/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchTerritories();
    } catch (err) { console.error(err); }
  };

  const filteredTerritories = territories.filter(t =>
    t.territory_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredTerritories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredTerritories.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "Territory");
        setCanCreate(perm?.can_create || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

  return (
    <div className="territory-list-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .territory-list-root {
          padding: 40px;
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
        }

        .premium-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
        }

        .header-title-box h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1.5px;
        }

        .header-title-box p {
          color: #64748b;
          font-size: 16px;
          margin-top: 6px;
          font-weight: 500;
        }

        .header-actions-p {
          display: flex;
          gap: 14px;
        }

        .btn-p {
          height: 52px;
          padding: 0 24px;
          border-radius: 16px;
          font-size: 15px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
        }

        .btn-p-primary {
          background: #4361ee;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .btn-p-primary:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .btn-p-outline {
          background: white;
          color: #64748b;
          border: 1.5px solid #e2e8f0;
        }

        .btn-p-outline:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #1e293b;
        }

        .filter-ribbon-p {
          background: white;
          padding: 14px;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          margin-bottom: 40px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }

        .search-container-p {
          width: 400px;
          position: relative;
          flex-shrink: 0;
        }

        .search-icon-p {
          position: absolute;
          left: 18px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }

        .search-input-p {
          width: 100%;
          height: 48px;
          padding: 0 20px 0 52px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 16px;
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s;
        }

        .search-input-p:focus {
          background: white;
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .glass-table-box {
          background: white;
          border-radius: 32px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .premium-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .premium-table th {
          padding: 22px 32px;
          background: #f8fafc;
          font-family: 'Outfit', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-bottom: 1px solid #e2e8f0;
        }

        .premium-table td {
          padding: 22px 32px;
          font-size: 15px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }

        .premium-table tr:hover { background: #f8fafc; cursor: pointer; }

        .territory-cell {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .territory-icon-box {
          width: 44px;
          height: 44px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e0e7ff;
        }

        .territory-name { font-weight: 700; color: #0f172a; font-size: 16px; }

        .badge-p {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          background: #f1f5f9;
          color: #475569;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .badge-group-p { background: #e0f2fe; color: #0369a1; }

        .action-flex-p {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }

        .icon-btn-p {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          transition: 0.2s;
          border: none;
          background: transparent;
        }

        .icon-btn-p:hover { background: #f1f5f9; color: #1e293b; }
        .icon-btn-delete-p:hover { background: #fff1f2; color: #e11d48; }

        .pagination-container-p {
          padding: 20px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          border-top: 1px solid #e2e8f0;
        }

        .pagination-btn-p {
          padding: 8px 18px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 700;
          background: white;
          border: 1.5px solid #e2e8f0;
          cursor: pointer;
          transition: 0.2s;
          color: #64748b;
        }

        .pagination-btn-p:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; color: #1e293b; }
        .pagination-btn-p:disabled { opacity: 0.5; cursor: not-allowed; }

        .spinner-container-p {
          padding: 100px;
          text-align: center;
        }

        .loader-premium-p {
          width: 48px; height: 48px; border: 5px solid #f1f5f9; border-top-color: #4361ee;
          border-radius: 50%; animation: spin 0.8s linear infinite;
          margin: 0 auto 24px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="premium-header">
        <div className="header-title-box">
          <h1>Territory Registry</h1>
          <p>Hierarchical management of geographic and administrative sales sectors</p>
        </div>
        <div className="header-actions-p">
          <button className="btn-p btn-p-outline" onClick={fetchTerritories}>
            <RefreshCw size={18} />
            Sync Repository
          </button>
          {permissionsLoaded && canCreate && (
            <button className="btn-p btn-p-primary" onClick={() => setShowCreateModal(true)}>
              <Plus size={18} />
              Establish Territory
            </button>
          )}
        </div>
      </div>

      <div className="filter-ribbon-p">
        <div className="search-container-p">
          <Search className="search-icon-p" size={20} />
          <input
            className="search-input-p"
            placeholder="Search sector identifiers..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
          <button className="icon-btn-p"><SlidersHorizontal size={20} /></button>
          <button className="icon-btn-p" title="Global Coverage"><Globe size={20} /></button>
        </div>
      </div>

      <div className="glass-table-box">
        {loading ? (
          <div className="spinner-container-p">
            <div className="loader-premium-p"></div>
            <p style={{ color: '#64748b', fontWeight: 700, fontSize: '15px' }}>Retrieving administrative data...</p>
          </div>
        ) : (
          <>
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Territory Identifier</th>
                  <th>Manager / Lead</th>
                  <th>Classification</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((t) => (
                  <tr key={t.id} onClick={() => navigate(`/territories/${t.id}`)}>
                    <td>
                      <div className="territory-cell">
                        <div className="territory-icon-box">
                          {t.is_group ? <Layers size={20} /> : <MapPin size={20} />}
                        </div>
                        <div className="territory-name">{t.territory_name}</div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: '#475569' }}>{t.territory_manager || "Unassigned"}</span>
                    </td>
                    <td>
                      <span className={`badge-p ${t.is_group ? 'badge-group-p' : ''}`}>
                        {t.is_group ? "Sector Group" : "Unit Territory"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 700, fontSize: '13px' }}>
                        <CheckCircle2 size={14} />
                        OPERATIONAL
                      </div>
                    </td>
                    <td>
                      <div className="action-flex-p">
                        <button className="icon-btn-p" onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/territories/${t.id}`);
                        }}><MoreHorizontal size={20} /></button>
                        <button className="icon-btn-p" onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/territories/${t.id}`);
                        }}><ChevronRight size={20} /></button>
                        {permissionsLoaded && canDelete && (
                          <button className="icon-btn-p icon-btn-delete-p" onClick={(e) => handleDelete(t.id, e)}>
                            <Trash2 size={20} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {currentItems.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: '#94a3b8' }}>
                      <Map size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
                      <p style={{ fontSize: '16px', fontWeight: 600 }}>No administrative territories indexed.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {filteredTerritories.length > itemsPerPage && (
              <div className="pagination-container-p">
                <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 700 }}>
                  Displaying {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredTerritories.length)} of {filteredTerritories.length} sectors
                </span>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="pagination-btn-p" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
                  <button className="pagination-btn-p" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <NewTerritoryPage
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => fetchTerritories()}
      />
    </div>
  );
}
