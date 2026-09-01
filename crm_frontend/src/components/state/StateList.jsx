import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Map,
  Trash2,
  ChevronRight,
  MapPin,
  RefreshCw,
  Globe,
  Filter,
  Download,
  CheckCircle2,
  MoreHorizontal,
  SlidersHorizontal,
  FileSpreadsheet
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import StateCreatePage from "./StateCreatePage";

export default function StatesList() {
  const navigate = useNavigate();
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);

  useEffect(() => {
    fetchCountries();
    fetchAllStates();
  }, []);

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setCountries(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchAllStates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const countriesRes = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (countriesRes.ok) {
        const countriesList = await countriesRes.json();
        const allStates = [];
        for (const country of countriesList) {
          const statesRes = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(country.country_name)}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (statesRes.ok) {
            const data = await statesRes.json();
            allStates.push(...data.map(s => ({ ...s, country_name: country.country_name })));
          }
        }
        setStates(allStates);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this state?")) return;
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/states/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchAllStates();
    } catch (err) { console.error(err); }
  };

  const filteredStates = states.filter(state => {
    const matchesSearch =
      state.state_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      state.country_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = selectedCountry === "All" || state.country_name === selectedCountry;
    return matchesSearch && matchesCountry;
  });

  const totalPages = Math.ceil(filteredStates.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredStates.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="states-page-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .states-page-root {
          padding: 32px 40px;
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
        }

        .states-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .header-left h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1px;
        }

        .header-left p {
          color: #64748b;
          font-size: 16px;
          margin-top: 4px;
          font-weight: 500;
        }

        .states-actions {
          display: flex;
          gap: 12px;
        }

        .btn-premium {
          height: 48px;
          padding: 0 24px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
        }

        .btn-primary {
          background: #4361ee;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .btn-primary:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .btn-outline {
          background: white;
          color: #64748b;
          border: 1.5px solid #e2e8f0;
        }

        .btn-outline:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #1e293b;
        }

        .filter-bar-p {
          background: white;
          padding: 12px 24px;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 24px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          width: 100%;
          box-sizing: border-box;
        }

        .search-area-p {
          position: relative;
          width: 380px;
          flex-shrink: 0;
          display: block;
        }

        .search-icon-p {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          z-index: 5;
          pointer-events: none;
        }

        .search-input-p {
          display: block;
          width: 100%;
          height: 46px;
          padding: 0 16px 0 46px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .search-input-p:focus {
          background: white;
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .country-select-p {
          display: block;
          height: 46px;
          min-width: 220px;
          padding: 0 16px;
          border-radius: 14px;
          border: 1.5px solid #e2e8f0;
          background: #f8fafc;
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
          outline: none;
          cursor: pointer;
          transition: all 0.2s ease;
          box-sizing: border-box;
          flex-shrink: 0;
        }

        .country-select-p:hover {
          border-color: #cbd5e1;
        }

        .glass-table-container {
          background: white;
          border-radius: 24px;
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
          padding: 18px 24px;
          background: #f8fafc;
          font-family: 'Outfit', sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #e2e8f0;
        }

        .premium-table td {
          padding: 18px 24px;
          font-size: 14px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }

        .premium-table tr:hover { background: #f8fafc; cursor: pointer; }

        .state-identity {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .state-icon-box {
          width: 40px;
          height: 40px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e0e7ff;
        }

        .state-name { font-weight: 700; color: #0f172a; }

        .country-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          background: #f1f5f9;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
        }

        .action-cell-p {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }

        .btn-icon-p {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          transition: 0.2s;
          border: none;
          background: transparent;
        }

        .btn-icon-p:hover { background: #f1f5f9; color: #1e293b; }
        .btn-icon-delete-p:hover { background: #fff1f2; color: #e11d48; }

        .pagination-p {
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          border-top: 1px solid #e2e8f0;
        }

        .page-btn-p {
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          background: white;
          border: 1.5px solid #e2e8f0;
          cursor: pointer;
          transition: 0.2s;
        }

        .page-btn-p:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }
        .page-btn-p:disabled { opacity: 0.5; cursor: not-allowed; }

        .spinner-p {
          width: 40px; height: 40px; border: 4px solid #f1f5f9; border-top-color: #4361ee;
          border-radius: 50%; animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="states-header">
        <div className="header-left">
          <h1>Geographic States</h1>
          <p>Configure sub-national administrative divisions and jurisdictions</p>
        </div>
        <div className="states-actions">
          <button className="btn-premium btn-outline" onClick={fetchAllStates}>
            <RefreshCw size={18} />
            Refresh
          </button>
          <button className="btn-premium btn-primary" onClick={() => { setIsEditing(false); setEditData(null); setShowCreateModal(true); }}>
            <Plus size={18} />
            Add New State
          </button>
        </div>
      </div>

      <div className="filter-bar-p">
        <div className="search-area-p">
          <Search className="search-icon-p" size={18} />
          <input
            className="search-input-p"
            placeholder="Search jurisdiction..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <select
          className="country-select-p"
          value={selectedCountry}
          onChange={(e) => { setSelectedCountry(e.target.value); setCurrentPage(1); }}
        >
          <option value="All">Global Filter</option>
          {countries.map(c => <option key={c.id} value={c.country_name}>{c.country_name}</option>)}
        </select>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button className="btn-icon-p"><SlidersHorizontal size={18} /></button>
          <button className="btn-icon-p"><FileSpreadsheet size={18} /></button>
        </div>
      </div>

      <div className="glass-table-container">
        {loading ? (
          <div style={{ padding: '80px', textAlign: 'center' }}>
            <div className="spinner-p" style={{ margin: '0 auto 20px' }}></div>
            <p style={{ color: '#64748b', fontWeight: 600 }}>Syncing jurisdiction data...</p>
          </div>
        ) : (
          <>
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Jurisdiction</th>
                  <th>Sovereign State</th>
                  <th style={{ textAlign: 'right' }}>Management</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((state) => (
                  <tr key={state.id} onClick={() => navigate(`/states/${state.id}`)}>
                    <td>
                      <div className="state-identity">
                        <div className="state-icon-box"><MapPin size={18} /></div>
                        <div className="state-name">{state.state_name}</div>
                      </div>
                    </td>
                    <td>
                      <div className="country-chip"><Globe size={14} />{state.country_name}</div>
                    </td>
                    <td>
                      <div className="action-cell-p">
                        <button className="btn-icon-p" onClick={(e) => {
                          e.stopPropagation();
                          setEditData(state); setIsEditing(true); setShowCreateModal(true);
                        }}><MoreHorizontal size={18} /></button>
                        <button className="btn-icon-p" onClick={(e) => {
                          e.stopPropagation(); navigate(`/states/${state.id}`);
                        }}><ChevronRight size={18} /></button>
                        <button className="btn-icon-p btn-icon-delete-p" onClick={(e) => handleDelete(state.id, e)}><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {currentItems.length === 0 && (
                  <tr><td colSpan="3" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>No geographic data found.</td></tr>
                )}
              </tbody>
            </table>

            {filteredStates.length > itemsPerPage && (
              <div className="pagination-p">
                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>
                  Showing {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredStates.length)} of {filteredStates.length} records
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="page-btn-p" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
                  <button className="page-btn-p" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showCreateModal && (
        <StateCreatePage
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          isEditing={isEditing}
          initialData={editData}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchAllStates();
          }}
        />
      )}
    </div>
  );
}


