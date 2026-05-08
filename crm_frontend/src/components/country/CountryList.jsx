import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Globe,
  MapPin,
  Clock,
  Calendar as CalendarIcon,
  Trash2,
  MoreVertical,
  Eye,
  Hash
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CountryCreateForm from "./CountryCreateForm";

export default function CountryList() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [canCreate, setCanCreate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setCountries(await response.json());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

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
        const perm = data.permissions?.find(p => p.doctype === "Country");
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

  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (!canDelete) return; // ← ADD THIS
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/countries/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchCountries();
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to delete country");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while deleting.");
    }
  };

  const filteredCountries = countries.filter(c =>
    c.country_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="country-list-page">
      <style>{`
        .country-list-page {
          padding: 32px 40px;
          background: #f8f9fc;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
        }
        .header-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }
        .title-group h1 {
          font-size: 28px;
          font-weight: 800;
          color: #1e293b;
          margin: 0;
          letter-spacing: -0.02em;
        }
        .title-group p {
          color: #64748b;
          font-size: 14px;
          margin: 4px 0 0 0;
        }
        .header-actions {
          display: flex;
          gap: 12px;
        }
        .search-wrapper {
          position: relative;
          width: 320px;
        }
        .search-wrapper input {
          width: 100%;
          padding: 10px 16px 10px 40px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: white;
          font-size: 14px;
          outline: none;
          transition: all 0.2s;
        }
        .search-wrapper input:focus {
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }
        .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }
        .create-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 24px;
          background: #4361ee;
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
        }
        .create-btn:hover {
          background: #3a56d4;
          transform: translateY(-1px);
        }
        .table-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        .modern-table {
          width: 100%;
          border-collapse: collapse;
        }
        .modern-table th {
          background: #fcfcfd;
          padding: 16px 24px;
          text-align: left;
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #f1f5f9;
        }
        .modern-table td {
          padding: 18px 24px;
          font-size: 14px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
        }
        .modern-table tr:hover {
          background: #f8fafc;
        }
        .country-identity {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .country-icon {
          width: 36px;
          height: 36px;
          background: #f1f5f9;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4361ee;
        }
        .country-name {
          font-weight: 700;
          color: #1e293b;
          cursor: pointer;
        }
        .country-name:hover { color: #4361ee; }
        .code-tag {
          font-size: 11px;
          background: #f1f5f9;
          padding: 2px 8px;
          border-radius: 6px;
          color: #64748b;
          font-weight: 600;
          text-transform: uppercase;
        }
        .tz-badge {
          background: #f1f5f9;
          padding: 2px 8px;
          border-radius: 6px;
          font-size: 12px;
          color: #64748b;
          display: inline-block;
          margin-right: 4px;
          margin-bottom: 4px;
        }
        .action-btns {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }
        .icon-action {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          border: none;
          background: none;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.2s;
        }
        .icon-action:hover {
          background: #f1f5f9;
          color: #4361ee;
        }
        .icon-action.delete:hover {
          background: #fef2f2;
          color: #ef4444;
        }
        .loading-wrap {
          padding: 100px;
          text-align: center;
          color: #94a3b8;
        }
        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f1f5f9;
          border-top-color: #4361ee;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 16px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="header-section">
        <div className="title-group">
          <h1>Countries</h1>
          <p>Manage international regional settings and localizations</p>
        </div>
        <div className="header-actions">
          <div className="search-wrapper">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {permissionsLoaded && canCreate && (
  <button className="create-btn" onClick={() => setShowCreateModal(true)}>
    <Plus size={20} /> Add Country
  </button>
          )}
        </div>
      </div>

      <div className="table-card">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Country Name</th>
              <th>Phone Code</th>
              <th>Date Format</th>
              <th>Time Format</th>
              <th>Time Zones</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">
                  <div className="loading-wrap">
                    <div className="spinner" />
                    <p>Loading countries...</p>
                  </div>
                </td>
              </tr>
            ) : filteredCountries.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                  <Globe size={40} strokeWidth={1} style={{ marginBottom: '12px' }} />
                  <p>No countries found matching your search.</p>
                </td>
              </tr>
            ) : (
              filteredCountries.map(country => (
                <tr key={country.id} onClick={() => navigate(`/countries/${country.id}`)} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="country-identity">
                      <div className="country-icon"><Globe size={18} /></div>
                      <div>
                        <div className="country-name">{country.country_name}</div>
                        <span className="code-tag">{country.code || '??'}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                      <Hash size={14} />
                      {country.phone_code || '-'}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                      <CalendarIcon size={14} />
                      {country.date_format}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                      <Clock size={14} />
                      {country.time_format}
                    </div>
                  </td>
                  <td>
                    {country.time_zones ? (
                      <div style={{ maxWidth: '200px' }}>
                        {country.time_zones.split('\n').slice(0, 2).map((tz, i) => tz.trim() && <span key={i} className="tz-badge">{tz}</span>)}
                        {country.time_zones.split('\n').length > 2 && <span className="tz-badge">+{country.time_zones.split('\n').length - 2} more</span>}
                      </div>
                    ) : '-'}
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="icon-action" title="View Details" onClick={(e) => { e.stopPropagation(); navigate(`/countries/${country.id}`); }}>
                        <Eye size={18} />
                      </button>
                      {permissionsLoaded && canDelete && (
                        <button className="icon-action delete" title="Delete" onClick={(e) => handleDelete(e, country.id, country.country_name)}>
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
       <CountryCreateForm 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          fetchCountries(); // Refresh the list
        }}
      />
    </div>
    
  );
}