import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  TrendingUp, 
  ChevronLeft, 
  Trash2, 
  Clock, 
  CheckCircle2, 
  Activity, 
  Edit3,
  X,
  Check,
  Zap,
  ShieldCheck,
  Calendar
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function SalesStageDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [stageData, setStageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    fetchSalesStageDetails();
  }, [id]);

  const fetchSalesStageDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/sales-stages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Sales stage not found");
      const data = await response.json();
      setStageData(data);
      setEditName(data.name);
      setEditDescription(data.description || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

const handleUpdate = async () => {
  if (!editName.trim()) return;
  setSaving(true);
  setError("");
  
  try {
    const token = localStorage.getItem("access_token");
    
    // Prepare the update data - explicitly handle description
    const updateData = {
      name: editName.trim(),
      description: editDescription.trim() === "" ? null : editDescription.trim(),
      is_active: true
    };
    
    console.log("Sending update:", updateData); // Debug log
    
    const res = await fetch(`${API_BASE_URL}/sales-stages/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updateData),
    });
    
    if (res.ok) {
      const updatedData = await res.json();
      console.log("Received response:", updatedData); // Debug log
      
      // Update all state with the response data
      setStageData(updatedData);
      setEditName(updatedData.name);
      setEditDescription(updatedData.description || "");
      setIsEditing(false);
    } else {
      const errorData = await res.json();
      setError(errorData.detail || "Failed to update");
    }
  } catch (err) { 
    console.error(err); 
    setError("Network error occurred");
  } finally { 
    setSaving(false); 
  }
};

  const handleDelete = async () => {
    if (!window.confirm("Delete this sales stage permanently? This may affect existing opportunities.")) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/sales-stages/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) navigate("/sales-stages");
    } catch (err) { 
      console.error(err); 
    }
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
      <div className="spinner-premium"></div>
    </div>
  );

  if (error) return (
    <div style={{ padding: '40px', textAlign: 'center', background: '#f8fafc', minHeight: 'calc(100vh - 72px)' }}>
      <div style={{ background: 'white', borderRadius: '16px', padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
        <ShieldCheck size={48} color="#ef4444" style={{ marginBottom: '16px' }} />
        <h2 style={{ color: '#0f172a', marginBottom: '8px' }}>Error Loading Stage</h2>
        <p style={{ color: '#64748b', marginBottom: '24px' }}>{error}</p>
        <button onClick={() => navigate('/sales-stages')} style={{ padding: '10px 24px', background: '#4361ee', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Back to List</button>
      </div>
    </div>
  );

  return (
    <div className="sales-stage-detail-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .sales-stage-detail-root {
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
          display: flex;
        }

        .detail-sidebar {
          width: 300px;
          background: white;
          border-right: 1px solid #e2e8f0;
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }

        .profile-card {
          text-align: center;
          margin-bottom: 40px;
        }

        .avatar-box {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #eef2ff, #e0e7ff);
          color: #4361ee;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          border: 1px solid #e0e7ff;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.1);
        }

        .profile-card h2 {
          font-family: 'Outfit', sans-serif;
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          word-break: break-word;
        }

        .profile-card p {
          color: #64748b;
          font-size: 12px;
          margin-top: 8px;
          font-weight: 600;
          background: #f1f5f9;
          display: inline-block;
          padding: 4px 12px;
          border-radius: 8px;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .nav-pill {
          height: 40px;
          padding: 0 12px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #64748b;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: none;
          background: transparent;
          transition: 0.2s;
          width: 100%;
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

        .topbar {
          height: 72px;
          padding: 0 32px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .btn {
          height: 40px;
          padding: 0 16px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: 0.2s;
          border: 1.5px solid #e2e8f0;
          background: white;
          color: #64748b;
        }

        .btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #1e293b;
        }

        .btn-save {
          background: #4361ee;
          color: white;
          border: none;
        }

        .btn-save:hover {
          background: #3651d1;
          transform: translateY(-1px);
        }

        .btn-delete:hover {
          background: #fff1f2;
          color: #e11d48;
          border-color: #fecdd3;
        }

        .content-area {
          padding: 32px;
          overflow-y: auto;
          flex: 1;
        }

        .glass-card {
          background: white;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          padding: 28px;
          margin-bottom: 24px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 2px solid #f1f5f9;
        }

        .card-header h3 {
          font-family: 'Outfit', sans-serif;
          font-size: 17px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }

        .field-group {
          margin-bottom: 24px;
        }

        .field-group label {
          display: block;
          font-size: 11px;
          font-weight: 800;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 8px;
        }

        .field-box {
          min-height: 52px;
          padding: 0 16px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          color: #1e293b;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          word-break: break-word;
        }

        .field-box-description {
          min-height: 100px;
          padding: 16px;
          align-items: flex-start;
        }

        .field-input {
          width: 100%;
          height: 52px;
          padding: 0 16px;
          background: white;
          border: 1.5px solid #4361ee;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          outline: none;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .field-textarea {
          width: 100%;
          padding: 14px 16px;
          background: white;
          border: 1.5px solid #4361ee;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          outline: none;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
          resize: vertical;
          min-height: 120px;
          font-family: 'Inter', sans-serif;
        }

        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: #f0fdf4;
          color: #16a34a;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .spinner-premium {
          width: 40px;
          height: 40px;
          border: 4px solid #f1f5f9;
          border-top-color: #4361ee;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .sales-stage-detail-root {
            flex-direction: column;
          }
          .detail-sidebar {
            width: 100%;
            padding: 24px;
          }
          .info-grid {
            grid-template-columns: 1fr;
          }
          .topbar {
            padding: 0 20px;
          }
          .content-area {
            padding: 20px;
          }
        }
      `}</style>

      <div className="detail-sidebar">
        <div className="profile-card">
          <div className="avatar-box">
            <TrendingUp size={40} />
          </div>
          <h2>{stageData?.name}</h2>
          <p>Stage ID: #{stageData?.id}</p>
        </div>

        <div className="sidebar-nav">
          <button className="nav-pill active"><TrendingUp size={16} />Overview</button>
          <button className="nav-pill"><Activity size={16} />Analytics</button>
        </div>
      </div>

      <div className="detail-main">
        <div className="topbar">
          <button className="btn" onClick={() => navigate('/sales-stages')}>
            <ChevronLeft size={18} />Back to List
          </button>
          <div style={{ display: 'flex', gap: '12px' }}>
            {!isEditing ? (
              <>
                <button className="btn btn-delete" onClick={handleDelete}>
                  <Trash2 size={16} />Delete
                </button>
                <button className="btn" onClick={() => setIsEditing(true)}>
                  <Edit3 size={16} />Modify
                </button>
              </>
            ) : (
              <>
                <button className="btn" onClick={() => { 
                  setIsEditing(false); 
                  setEditName(stageData.name); 
                  setEditDescription(stageData.description || ""); 
                  setError("");
                }}>
                  <X size={16} />Abort
                </button>
                <button className="btn btn-save" onClick={handleUpdate} disabled={saving}>
                  {saving ? "Syncing..." : <><Check size={16} />Apply Changes</>}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="content-area">
          {error && (
            <div style={{ background: '#fef2f2', color: '#dc2626', padding: '12px 16px', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{error}</span>
              <button onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>—</button>
            </div>
          )}

          {/* Identity Card */}
          <div className="glass-card">
            <div className="card-header">
              <ShieldCheck size={20} color="#4361ee" />
              <h3>Stage Identity</h3>
            </div>

            <div className="field-group">
              <label>Stage Name</label>
              {isEditing ? (
                <input 
                  className="field-input" 
                  value={editName} 
                  onChange={(e) => setEditName(e.target.value)} 
                  autoFocus 
                />
              ) : (
                <div className="field-box" onClick={() => setIsEditing(true)}>
                  {stageData?.name}
                  <Edit3 size={14} color="#94a3b8" />
                </div>
              )}
            </div>

            <div className="field-group">
              <label>Description</label>
              {isEditing ? (
                <textarea 
                  className="field-textarea" 
                  value={editDescription} 
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Add a description for this sales stage..."
                  rows={4}
                />
              ) : (
                <div className="field-box field-box-description" onClick={() => setIsEditing(true)}>
                  {stageData?.description || <span style={{ color: '#94a3b8' }}>No description provided. Click to add.</span>}
                  <Edit3 size={14} color="#94a3b8" style={{ flexShrink: 0, marginLeft: '12px' }} />
                </div>
              )}
            </div>

            <div className="info-grid">
              <div className="field-group">
                <label>Status</label>
                <div className="field-box">
                  <span className="status-badge">
                    <CheckCircle2 size={14} />
                    ACTIVE
                  </span>
                </div>
              </div>

            </div>
          </div>


        </div>
      </div>
    </div>
  );
}



