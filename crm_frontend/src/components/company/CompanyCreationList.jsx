import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Building2,
  MapPin,
  Globe,
  Trash2,
  MoreVertical,
  Filter,
  CheckCircle2,
  XCircle,
  Eye
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "./CompanyCreateModal";

export default function CompanyCreationList() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [canCreate, setCanCreate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const navigate = useNavigate();

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCompanies(data);
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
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
        const perm = data.permissions?.find(p => p.doctype === "Company");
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

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleDelete = async (id, name) => {
    if (!canDelete) return; // ? ADD THIS
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/companies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchCompanies();
      } else {
        alert("Failed to delete company");
      }
    } catch (error) {
      console.error("Error deleting:", error);
    }
  };

  const filteredCompanies = companies.filter(c =>
    c.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.abbr?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="company-list-page">
      <style>{`
        .company-list-page {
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
        .modern-table tbody tr {
          cursor: pointer;
        }
        .modern-table tbody tr:hover {
          background: #f8fafc;
        }
        .company-identity {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .company-icon {
          width: 36px;
          height: 36px;
          background: #f1f5f9;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4361ee;
        }
        .company-name {
          font-weight: 700;
          color: #1e293b;
          cursor: pointer;
        }
        .company-name:hover { color: #4361ee; }
        .abbr-tag {
          font-size: 11px;
          background: #f1f5f9;
          padding: 2px 8px;
          border-radius: 6px;
          color: #64748b;
          font-weight: 600;
        }
        .group-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }
        .group-yes { background: #ecfdf5; color: #10b981; }
        .group-no { background: #f1f5f9; color: #94a3b8; }
        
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
          <h1>Companies</h1>
          <p>Manage your organizational units and group structure</p>
        </div>
        <div className="header-actions">
          <div className="search-wrapper">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {permissionsLoaded && canCreate && (
            <button className="create-btn" onClick={() => setIsModalOpen(true)}>
              <Plus size={20} /> New Company
            </button>
          )}
        </div>
      </div>

      <div className="table-card">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Currency</th>
              <th>Country</th>
              <th>Group Structure</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">
                  <div className="loading-wrap">
                    <div className="spinner" />
                    <p>Loading companies...</p>
                  </div>
                </td>
              </tr>
            ) : filteredCompanies.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                  <Building2 size={40} strokeWidth={1} style={{ marginBottom: '12px' }} />
                  <p>No companies found matching your search.</p>
                </td>
              </tr>
            ) : (
              filteredCompanies.map(company => (
                <tr key={company.id} onClick={() => navigate(`/company/${company.id}`)}>
                  <td>
                    <div className="company-identity">
                      <div className="company-icon"><Building2 size={18} /></div>
                      <div>
                        <div className="company-name">
                          {company.company_name}
                        </div>
                        <span className="abbr-tag">{company.abbr}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                      <Globe size={14} />
                      {company.default_currency}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                      <MapPin size={14} />
                      {company.country}
                    </div>
                  </td>
                  <td>
                    <span className={`group-badge ${company.is_group ? 'group-yes' : 'group-no'}`}>
                      {company.is_group ? <><CheckCircle2 size={12} /> Group</> : <><XCircle size={12} /> Unit</>}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="icon-action" title="View Details" onClick={(e) => { e.stopPropagation(); navigate(`/company/${company.id}`); }}>
                        <Eye size={18} />
                      </button>
                      <button className="icon-action" title="Options" onClick={(e) => e.stopPropagation()}>
                        <MoreVertical size={18} />
                      </button>
                      {permissionsLoaded && canDelete && (
                        <button className="icon-action delete" title="Delete" onClick={(e) => { e.stopPropagation(); handleDelete(company.id, company.company_name); }}>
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

      {isModalOpen && permissionsLoaded && canCreate && (
        <CompanyCreateModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={() => {
            setIsModalOpen(false);
            fetchCompanies();
          }}
          isEditing={false}
        />
      )}
    </div>
  );
}

