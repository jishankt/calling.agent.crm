import { useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom';
import {
  Target,
  ChevronLeft,
  Save,
  Trash2,
  Calendar,
  User,
  Activity,
  Mail,
  Paperclip,
  Tag,
  Share2,
  Clock,
  CheckCircle2,
  AlertCircle,
  MoreHorizontal,
  Edit3,
  X,
  Check
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function MarketSegmentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [segment, setSegment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Edit States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => { fetchSegmentDetails(); }, [id]);

  const fetchSegmentDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/market-segments/details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const segments = await res.json();
        const foundSegment = segments.find(s => s.id === parseInt(id));
        if (foundSegment) {
          setSegment(foundSegment);
          setEditName(foundSegment.name);
        } else {
          setError("Market segment not found");
        }
      } else {
        throw new Error('Failed to fetch market segment details');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!permissionsLoaded || !canWrite) return; // ? ADD THIS
    if (!editName.trim()) return alert("Name cannot be empty");

    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/market-segments/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ name: editName.trim() }),
      });

      if (response.ok) {
        setSegment({ ...segment, name: editName.trim() });
        setIsEditing(false);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update segment");
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!permissionsLoaded || !canDelete) return; // ? ADD THIS
    if (!window.confirm(`Delete "${segment?.name}"?`)) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/market-segments/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/market-segments');
      } else {
        throw new Error('Failed to delete');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleteLoading(false);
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
        const perm = data.permissions?.find(p => p.doctype === "MarketSegment");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

  if (loading) return (
    <div className="loading-container-full">
      <div className="spinner-premium"></div>
    </div>
  );

  const userEmail = localStorage.getItem("user_email") || "admin@example.com";

  return (
    <div className="segment-detail-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .segment-detail-root {
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
          display: flex;
        }

        .detail-sidebar {
          width: 320px;
          background: white;
          border-right: 1px solid #e2e8f0;
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }

        .segment-profile-card {
          text-align: center;
          margin-bottom: 40px;
        }

        .segment-avatar-large {
          width: 72px;
          height: 72px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.1);
          border: 1px solid #e0e7ff;
        }

        .segment-profile-card h2 {
          font-family: 'Outfit', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          word-break: break-word;
        }

        .segment-profile-card p {
          color: #64748b;
          font-size: 13px;
          margin-top: 6px;
          font-weight: 600;
          background: #f1f5f9;
          display: inline-block;
          padding: 4px 12px;
          border-radius: 8px;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .nav-pill {
          height: 44px;
          padding: 0 14px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #64748b;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s;
          cursor: pointer;
          border: none;
          background: transparent;
          width: 100%;
          text-align: left;
        }

        .nav-pill:hover {
          background: #f8fafc;
          color: #1e293b;
        }

        .nav-pill.active {
          background: #f0f3ff;
          color: #4361ee;
        }

        .detail-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .detail-topbar {
          height: 72px;
          padding: 0 32px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .btn-topbar-p {
          height: 40px;
          padding: 0 16px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.2s;
          border: 1.5px solid #e2e8f0;
          background: white;
          color: #64748b;
        }

        .btn-topbar-p:hover {
          background: #f8fafc;
          color: #1e293b;
          border-color: #cbd5e1;
        }

        .btn-save-p {
          background: #4361ee;
          color: white;
          border: none;
        }

        .btn-save-p:hover {
          background: #3651d1;
          transform: translateY(-1px);
        }

        .btn-delete-p:hover {
          background: #fff1f2;
          color: #e11d48;
          border-color: #fecdd3;
        }

        .detail-content-area {
          padding: 32px;
          overflow-y: auto;
          flex: 1;
        }

        .glass-card-p {
          background: white;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          padding: 28px;
          margin-bottom: 24px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .card-header-p {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .card-header-p h3 {
          font-family: 'Outfit', sans-serif;
          font-size: 17px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .field-group-p {
          margin-bottom: 24px;
        }

        .field-group-p label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: #94a3b8;
          margin-bottom: 10px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding-left: 2px;
        }

        .field-box-p {
          min-height: 52px;
          padding: 12px 16px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          color: #1e293b;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .field-input-p {
          width: 100%;
          height: 52px;
          padding: 0 16px;
          background: white;
          border: 1.5px solid #4361ee;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }

        .activity-timeline-p {
          position: relative;
          padding-left: 28px;
        }

        .activity-timeline-p::before {
          content: '';
          position: absolute;
          left: 9px;
          top: 0;
          bottom: 0;
          width: 2px;
          background: #f1f5f9;
        }

        .timeline-item-p {
          position: relative;
          padding-bottom: 24px;
        }

        .timeline-marker-p {
          position: absolute;
          left: -28px;
          top: 4px;
          width: 20px;
          height: 20px;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 50%;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .timeline-marker-p.active {
          border-color: #4361ee;
          background: #eef2ff;
        }

        .timeline-content-p {
          background: #f8fafc;
          padding: 14px 18px;
          border-radius: 14px;
          border: 1px solid #f1f5f9;
        }

        .timeline-header-p {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
        }

        .timeline-user-p {
          font-weight: 700;
          font-size: 13px;
          color: #1e293b;
        }

        .timeline-time-p {
          font-size: 11px;
          color: #94a3b8;
          font-weight: 600;
        }

        .timeline-text-p {
          font-size: 13px;
          color: #64748b;
          line-height: 1.5;
        }

        .loading-container-full {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8fafc;
        }

        .spinner-premium {
          width: 42px;
          height: 42px;
          border: 4px solid #e2e8f0;
          border-top-color: #4361ee;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="detail-sidebar">
        <div className="segment-profile-card">
          <div className="segment-avatar-large">
            <Target size={32} />
          </div>
          <h2>{segment?.name}</h2>
          <p>ID: #{segment?.id}</p>
        </div>

        <div className="sidebar-nav">
          <button className="nav-pill active">
            <Target size={18} />
            Overview
          </button>
          <button className="nav-pill">
            <Activity size={18} />
            Analytics
          </button>
          <button className="nav-pill">
            <Tag size={18} />
            Classifications
          </button>
          <button className="nav-pill">
            <Paperclip size={18} />
            Resources
          </button>
          <button className="nav-pill">
            <Share2 size={18} />
            Distribution
          </button>
        </div>
      </div>

      <div className="detail-main">
        <div className="detail-topbar">
          <div className="topbar-left">
            <button className="btn-topbar-p" onClick={() => navigate('/market-segments')}>
              <ChevronLeft size={18} />
              Segments
            </button>
          </div>
          <div className="topbar-right">
            {!isEditing ? (
              <>
                {permissionsLoaded && canDelete && (
                  <button className="btn-topbar-p btn-delete-p" onClick={handleDelete} disabled={deleteLoading}>
                    <Trash2 size={16} />
                    Remove
                  </button>
                )}
                {permissionsLoaded && canWrite && (
                  <button className="btn-topbar-p" onClick={() => setIsEditing(true)}>
                    <Edit3 size={16} />
                    Modify Entity
                  </button>
                )}
              </>
            ) : (
              <>
                <button className="btn-topbar-p" onClick={() => { setIsEditing(false); setEditName(segment?.name); }}>
                  <X size={16} />
                  Abort
                </button>
                <button className="btn-topbar-p btn-save-p" onClick={handleUpdate} disabled={saving}>
                  {saving ? "Processing..." : <><Check size={16} />Save Modifications</>}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="detail-content-area">
          <div className="glass-card-p">
            <div className="card-header-p">
              <h3><Target size={18} color="#4361ee" /> Segment Definitions</h3>
              {isEditing && (
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#4361ee', background: '#f0f3ff', padding: '4px 10px', borderRadius: '6px' }}>
                  EDIT MODE
                </span>
              )}
            </div>

            <div className="field-group-p">
              <label>Official Segment Designation</label>
              {isEditing ? (
                <input
                  className="field-input-p"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  autoFocus
                />
              ) : (
                <div
                  className="field-box-p"
                  onClick={() => permissionsLoaded && canWrite && setIsEditing(true)}
                  style={{ cursor: (permissionsLoaded && canWrite) ? 'pointer' : 'default' }}
                >
                  {segment?.name}
                  {permissionsLoaded && canWrite && <Edit3 size={14} color="#94a3b8" />}
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="field-group-p">
                <label>Operational Status</label>
                <div className="field-box-p">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a' }}>
                    <CheckCircle2 size={14} />
                    FUNCTIONAL
                  </span>
                </div>
              </div>
              <div className="field-group-p">
                <label>Taxonomy Type</label>
                <div className="field-box-p">MARKET_SEGMENT_V1</div>
              </div>
            </div>
          </div>

          <div className="glass-card-p">
            <div className="card-header-p">
              <h3><Clock size={18} color="#4361ee" /> Historical Audit</h3>
            </div>

            <div className="activity-timeline-p">
              <div className="timeline-item-p">
                <div className="timeline-marker-p active">
                  <Edit3 size={10} color="#4361ee" />
                </div>
                <div className="timeline-content-p">
                  <div className="timeline-header-p">
                    <span className="timeline-user-p">{userEmail}</span>
                    <span className="timeline-time-p">Active Session</span>
                  </div>
                  <p className="timeline-text-p">
                    System modernizations applied. Entity taxonomy re-aligned to premium glassmorphic standards.
                  </p>
                </div>
              </div>

              <div className="timeline-item-p">
                <div className="timeline-marker-p">
                  <CheckCircle2 size={10} color="#94a3b8" />
                </div>
                <div className="timeline-content-p">
                  <div className="timeline-header-p">
                    <span className="timeline-user-p">ROOT_SYNC</span>
                    <span className="timeline-time-p">System Initialization</span>
                  </div>
                  <p className="timeline-text-p">
                    Original record successfully instantiated in the PostgreSQL repository.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



