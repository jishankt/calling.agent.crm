import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  MoreVertical,
  Trash2,
  Filter,
  Calendar,
  Briefcase,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { API_BASE_URL } from "../../config";

const CampaignList = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const [canCreate, setCanCreate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const fetchCampaigns = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCampaigns([...data].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)));
      }
    } catch (error) {
      console.error("Error fetching campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!canDelete) return; // ← ADD THIS
    if (window.confirm("Are you sure you want to delete this campaign?")) {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/campaigns/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          setCampaigns(campaigns.filter(c => c.id !== id));
        }
      } catch (error) {
        console.error("Error deleting campaign:", error);
      }
    }
  };

  const filteredCampaigns = campaigns.filter(c =>
    c.campaign_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || 'active';
    if (s === 'active') return <span className="badge badge-success">Active</span>;
    if (s === 'inactive') return <span className="badge badge-error">Inactive</span>;
    return <span className="badge badge-neutral">{status || 'Active'}</span>;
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
        const perm = data.permissions?.find(p => p.doctype === "Campaign");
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
    <div className="campaign-container">
      <style>{`
        .campaign-container {
          padding: 32px 40px;
          background: #f8f9fc;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
        }
        .list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }
        .header-left h2 {
          font-size: 28px;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 4px;
          letter-spacing: -0.02em;
        }
        .header-left p {
          color: #64748b;
          font-size: 14px;
        }
        .header-actions {
          display: flex;
          gap: 12px;
        }
        .search-box {
          position: relative;
          width: 300px;
        }
        .search-box input {
          width: 100%;
          padding: 10px 16px 10px 40px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: white;
          font-size: 14px;
          outline: none;
          transition: all 0.2s;
        }
        .search-box input:focus {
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
        .add-btn {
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
        .add-btn:hover {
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
          padding: 20px 24px;
          font-size: 14px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .modern-table tr:hover {
          background: #f8fafc;
        }
        .campaign-name {
          font-weight: 600;
          color: #4361ee;
          cursor: pointer;
          transition: color 0.2s;
        }
        .campaign-name:hover {
          color: #3a56d4;
          text-decoration: underline;
        }
        .badge {
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }
        .badge-success { background: #ecfdf5; color: #10b981; }
        .badge-error { background: #fef2f2; color: #ef4444; }
        .badge-neutral { background: #f1f5f9; color: #64748b; }
        
        .action-icon {
          padding: 8px;
          border-radius: 8px;
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.2s;
          background: none;
          border: none;
        }
        .action-icon:hover {
          background: #f1f5f9;
          color: #4361ee;
        }
        .delete-btn:hover {
          color: #ef4444;
          background: #fef2f2;
        }
        .loading-state {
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

      <div className="list-header">
        <div className="header-left">
          <h2>Campaigns</h2>
          <p>Manage and track your marketing campaigns</p>
        </div>
        <div className="header-actions">
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {permissionsLoaded && canCreate && (
            <button className="add-btn" onClick={() => navigate('/campaigns/new')}>
              <Plus size={18} /> Add Campaign
            </button>
          )}
        </div>
      </div>

      <div className="table-card">
        <table className="modern-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Campaign Name</th>
              <th>Schedules</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">
                  <div className="loading-state">
                    <div className="spinner" />
                    <p>Fetching campaigns...</p>
                  </div>
                </td>
              </tr>
            ) : filteredCampaigns.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                  <AlertCircle size={40} strokeWidth={1} style={{ marginBottom: '12px' }} />
                  <p>No campaigns found matching your search.</p>
                </td>
              </tr>
            ) : (
              filteredCampaigns.map((item, index) => (
                <tr key={item.id}>
                  <td style={{ color: '#94a3b8', fontVariantNumeric: 'tabular-nums' }}>
                    #{item.id}
                  </td>
                  <td>
                    <div className="campaign-name" onClick={() => navigate(`/campaigns/${item.id}`)}>
                      {item.campaign_name}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b' }}>
                      <Calendar size={14} />
                      {item.schedules?.length || 0} stages
                    </div>
                  </td>
                  <td>
                    {getStatusBadge(item.status)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}>
                      <button className="action-icon" onClick={() => navigate(`/campaigns/${item.id}`)}>
                        <MoreVertical size={18} />
                      </button>
                      {permissionsLoaded && canDelete && (
                        <button className="action-icon delete-btn" onClick={(e) => handleDelete(e, item.id)}>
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
    </div>
  );
};

export default CampaignList;
