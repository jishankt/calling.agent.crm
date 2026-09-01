import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Layers,
  Trash2,
  MoreVertical,
  Filter,
  Download,
  LayoutGrid,
  List as ListIcon,
  ChevronRight,
  Target,
  ArrowUpDown,
  RefreshCw,
  MoreHorizontal,
  CheckCircle2,
  FileSpreadsheet,
  SlidersHorizontal
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import NewMarketSegmentPage from "./NewMarketSegmentPage";

export default function MarketSegmentListPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSegments, setSelectedSegments] = useState([]);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [canCreate, setCanCreate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    fetchSegments();
  }, []);

  const fetchSegments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/market-segments/details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setSegments(data);
      } else {
        throw new Error('Failed to fetch market segments');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!canDelete) return; // ? ADD THIS
    if (!window.confirm("Are you sure you want to delete this segment?")) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/market-segments/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setSegments(prev => prev.filter(s => s.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredSegments = segments.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        const perm = data.permissions?.find(p => p.doctype === "MarketSegment");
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
    <div className="segments-page-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .segments-page-root {
          padding: 32px 40px;
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
        }

        .segments-header {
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

        .segments-actions {
          display: flex;
          gap: 12px;
        }

        .btn-premium {
          height: 48px;
          padding: 0 24px;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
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

        .segments-filter-bar {
          background: white;
          padding: 12px;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
        }

        .search-area-premium {
          flex: 1;
          max-width: 500px;
          position: relative;
          padding: 4px; /* Space for focus ring */
        }

        .search-icon-p {
          position: absolute;
          left: 20px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          z-index: 10;
        }

        .search-input-p {
          width: 100%;
          height: 48px;
          padding: 0 20px 0 52px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .search-input-p:focus {
          background: white;
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .filter-actions-p {
          display: flex;
          gap: 12px;
          padding-right: 8px;
        }

        .btn-filter-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          border: 1.5px solid #e2e8f0;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-filter-icon:hover {
          background: #f1f5f9;
          color: #1e293b;
          border-color: #cbd5e1;
        }

        .glass-table-container {
          background: white;
          border-radius: 28px;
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
          padding: 20px 24px;
          background: #f8fafc;
          font-family: 'Outfit', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #e2e8f0;
        }

        .premium-table td {
          padding: 20px 24px;
          font-size: 15px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }

        .premium-table tr {
          transition: all 0.2s;
        }

        .premium-table tr:hover {
          background: #f8fafc;
          cursor: pointer;
        }

        .segment-identity {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .segment-icon-box {
          width: 44px;
          height: 44px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e0e7ff;
        }

        .segment-name {
          font-weight: 700;
          color: #0f172a;
        }

        .status-badge-p {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 700;
          background: #f0fdf4;
          color: #16a34a;
          border: 1px solid #dcfce7;
        }

        .id-badge-p {
          font-family: 'Outfit', sans-serif;
          font-weight: 700;
          color: #94a3b8;
          background: #f1f5f9;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 13px;
        }

        .action-cell-p {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }

        .btn-icon-p {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          transition: all 0.2s;
          border: none;
          background: transparent;
          cursor: pointer;
        }

        .btn-icon-p:hover {
          background: #f1f5f9;
          color: #1e293b;
        }

        .btn-icon-delete-p:hover {
          background: #fff1f2;
          color: #e11d48;
        }

        .loading-state-p {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px;
          gap: 20px;
        }

        .spinner-p {
          width: 42px;
          height: 42px;
          border: 4px solid #f1f5f9;
          border-top-color: #4361ee;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="segments-header">
        <div className="header-left">
          <h1>Market Segments</h1>
          <p>Define and manage audience classifications for targeted outreach</p>
        </div>
        <div className="segments-actions">
          <button className="btn-premium btn-outline" onClick={fetchSegments}>
            <RefreshCw size={18} />
            Sync
          </button>
          {permissionsLoaded && canCreate && (
  <button className="btn-premium btn-primary" onClick={() => setShowCreateModal(true)}>
    <Plus size={18} />
    New Segment
  </button>
          )}
        </div>
      </div>

      <div className="segments-filter-bar">
        <div className="search-area-premium">
          <Search className="search-icon-p" size={20} />
          <input
            type="text"
            className="search-input-p"
            placeholder="Search segments by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-actions-p">
          <button className="btn-filter-icon" title="Filter View">
            <SlidersHorizontal size={20} />
          </button>
          <button className="btn-filter-icon" title="Export Spreadsheet">
            <FileSpreadsheet size={20} />
          </button>
        </div>
      </div>

      <div className="glass-table-container">
        {loading ? (
          <div className="loading-state-p">
            <div className="spinner-p"></div>
            <p style={{ color: '#64748b', fontWeight: 600 }}>Syncing audience data...</p>
          </div>
        ) : (
          <table className="premium-table">
            <thead>
              <tr>
                <th width="80">ID</th>
                <th>Segment Identity</th>
                <th>Status</th>
                <th width="120" style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSegments.map((segment) => (
                <tr key={segment.id} onClick={() => navigate(`/market-segments/${segment.id}`)}>
                  <td><span className="id-badge-p">#{segment.id}</span></td>
                  <td>
                    <div className="segment-identity">
                      <div className="segment-icon-box">
                        <Target size={20} />
                      </div>
                      <div className="segment-name">{segment.name}</div>
                    </div>
                  </td>
                  <td>
                    <div className="status-badge-p">
                      <CheckCircle2 size={14} />
                      ACTIVE
                    </div>
                  </td>
                  <td>
                    <div className="action-cell-p">
                      <button className="btn-icon-p" onClick={(e) => { e.stopPropagation(); navigate(`/market-segments/${segment.id}`); }}>
                        <ChevronRight size={18} />
                      </button>
                      {permissionsLoaded && canDelete && (
                        <button className="btn-icon-p btn-icon-delete-p" onClick={(e) => handleDelete(segment.id, e)}>
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSegments.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8', fontWeight: 500 }}>
                    No segments found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
            <NewMarketSegmentPage 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          fetchSegments(); // Refresh the list
        }}
      />
    </div>
  );
}


