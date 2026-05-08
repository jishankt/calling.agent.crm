import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Magnet,
  ChevronLeft,
  Trash2,
  Clock,
  CheckCircle2,
  Activity,
  Share2,
  Paperclip,
  Tag,
  Edit3,
  X,
  Check,
  Zap,
  Target,
  BarChart3
} from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function SourceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sourceName, setSourceName] = useState(decodeURIComponent(id || ""));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(decodeURIComponent(id || ""));
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    fetchSourceDetails();
  }, [id]);

  const fetchSourceDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      // For sources, id in the URL is actually the name
      const res = await fetch(`${API_BASE_URL}/sources/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Acquisition channel record not found");
      const data = await res.json();
      setSourceName(data.name);
      setEditName(data.name);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!permissionsLoaded || !canWrite) return; // ← ADD THIS
    if (!editName.trim()) return;
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/sources/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editName.trim(),
          is_active: true
        }),
      });
      if (res.ok) {
        setSourceName(editName.trim());
        setIsEditing(false);
        navigate(`/sources/${encodeURIComponent(editName.trim())}`, { replace: true });
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!permissionsLoaded || !canDelete) return; // ← ADD THIS
    if (!window.confirm("Permanently decommission this acquisition channel?")) return;
    try {
      const token = localStorage.getItem("access_token");
      await axios.delete(`${API_BASE_URL}/sources/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate("/sources");
    } catch (err) { console.error(err); }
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
        const perm = data.permissions?.find(p => p.doctype === "Source");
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
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
      <div className="premium-loader-s"></div>
    </div>
  );

  if (error) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '40px', textAlign: 'center' }}>
      <div style={{ width: '80px', height: '80px', background: '#f0fdf4', color: '#10b981', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
        <Magnet size={40} />
      </div>
      <h2 style={{ fontFamily: 'Outfit', fontSize: '28px', fontWeight: 800, color: '#0f172a', margin: '0 0 12px 0' }}>Acquisition Data Unavailable</h2>
      <p style={{ color: '#64748b', fontSize: '16px', maxWidth: '400px', margin: '0 0 32px 0', lineHeight: 1.6 }}>{error}</p>
      <button className="btn-action-p btn-confirm-p" style={{ background: '#10b981' }} onClick={() => navigate('/sources')}>Return to Channels</button>
    </div>
  );

  return (
    <div className="source-detail-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .source-detail-root {
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
          display: flex;
        }

        .side-panel-p {
          width: 320px;
          background: white;
          border-right: 1px solid #e2e8f0;
          padding: 48px 28px;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }

        .channel-profile-p {
          text-align: center;
          margin-bottom: 48px;
        }

        .avatar-frame-p {
          width: 72px; height: 72px; background: #ecfdf5; color: #10b981;
          border-radius: 24px; display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px; border: 1.5px solid #d1fae5;
          box-shadow: 0 12px 20px -5px rgba(16, 185, 129, 0.15);
        }

        .channel-profile-p h2 {
          font-family: 'Outfit', sans-serif; font-size: 24px; font-weight: 800; color: #0f172a; margin: 0;
        }

        .channel-profile-p p {
          color: #10b981; font-size: 13px; margin-top: 8px; font-weight: 700;
          background: #f0fdf4; display: inline-block; padding: 6px 14px; border-radius: 10px;
        }

        .panel-nav-p { display: flex; flex-direction: column; gap: 6px; }

        .nav-item-p {
          height: 48px; padding: 0 16px; border-radius: 12px; display: flex; align-items: center;
          gap: 14px; color: #64748b; font-size: 14px; font-weight: 600; cursor: pointer;
          border: none; background: transparent; transition: 0.2s;
        }

        .nav-item-p:hover { background: #f8fafc; color: #1e293b; }
        .nav-item-p.active { background: #f0fdf4; color: #10b981; }

        .main-stage-p { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

        .stage-header-p {
          height: 80px; padding: 0 40px; background: white; border-bottom: 1px solid #e2e8f0;
          display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
        }

        .btn-action-p {
          height: 44px; padding: 0 20px; border-radius: 14px; font-size: 14px; font-weight: 700;
          display: flex; align-items: center; gap: 10px; cursor: pointer; transition: 0.2s;
          border: 2px solid #f1f5f9; background: white; color: #64748b;
        }

        .btn-action-p:hover { background: #f8fafc; border-color: #e2e8f0; color: #1e293b; }
        .btn-confirm-p { background: #10b981; color: white; border: none; }
        .btn-confirm-p:hover { background: #059669; transform: translateY(-2px); }
        .btn-danger-p:hover { background: #fff1f2; color: #e11d48; border-color: #fecdd3; }

        .stage-content-p { padding: 40px; overflow-y: auto; flex: 1; }

        .premium-card-p {
          background: white; border-radius: 32px; border: 1px solid #e2e8f0;
          padding: 32px; margin-bottom: 32px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
        }

        .card-label-p { display: flex; align-items: center; gap: 12px; margin-bottom: 32px; }
        .card-label-p h3 { font-family: 'Outfit', sans-serif; font-size: 18px; font-weight: 700; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: 0.05em; }

        .input-group-p { margin-bottom: 32px; }
        .input-group-p label {
          display: block; font-size: 12px; font-weight: 800; color: #94a3b8;
          text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px;
        }

        .data-box-p {
          height: 60px; padding: 0 20px; background: #f8fafc; border: 2px solid #f1f5f9;
          border-radius: 16px; font-size: 16px; font-weight: 600; color: #1e293b;
          display: flex; align-items: center; justify-content: space-between;
        }

        .edit-input-p {
          width: 100%; height: 60px; padding: 0 20px; background: white;
          border: 2px solid #10b981; border-radius: 16px; font-size: 16px;
          font-weight: 600; outline: none; box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.1);
        }

        .timeline-p { position: relative; padding-left: 32px; border-left: 3px solid #f1f5f9; }
        .timeline-event-p { position: relative; padding-bottom: 32px; }
        .timeline-marker-p {
          position: absolute; left: -43px; top: 4px; width: 20px; height: 20px;
          background: white; border: 3px solid #e2e8f0; border-radius: 50%;
        }
        .timeline-marker-p.active { border-color: #10b981; background: #ecfdf5; }
      `}</style>

      <aside className="side-panel-p">
        <div className="channel-profile-p">
          <div className="avatar-frame-p"><Magnet size={32} /></div>
          <h2>{sourceName}</h2>
          <p>Channel Active</p>
        </div>

        <nav className="panel-nav-p">
          <button className="nav-item-p active"><Target size={18} />Attribution</button>
          <button className="nav-item-p"><BarChart3 size={18} />Analytics</button>
          <button className="nav-item-p"><Activity size={18} />Usage</button>
          <button className="nav-item-p"><Paperclip size={18} />Materials</button>
          <button className="nav-item-p"><Share2 size={18} />Connectivity</button>
        </nav>
      </aside>

      <main className="main-stage-p">
        <header className="stage-header-p">
          <button className="btn-action-p" onClick={() => navigate('/sources')}>
            <ChevronLeft size={20} />Back to Repository
          </button>
          <div style={{ display: 'flex', gap: '12px' }}>
            {!isEditing ? (
              <>
                {permissionsLoaded && canDelete && (
                  <button className="btn-action-p btn-danger-p" onClick={handleDelete}>
                    <Trash2 size={18} />Decommission
                  </button>
                )}
                {permissionsLoaded && canWrite && (
                  <button className="btn-action-p" onClick={() => setIsEditing(true)}>
                    <Edit3 size={18} />Edit Name
                  </button>
                )}
              </>
            ) : (
              <>
                <button className="btn-action-p" onClick={() => { setIsEditing(false); setEditName(sourceName); }}>
                  <X size={18} />Abort
                </button>
                <button className="btn-action-p btn-confirm-p" onClick={handleUpdate} disabled={saving}>
                  {saving ? "Updating..." : <><Check size={18} />Apply Sync</>}
                </button>
              </>
            )}
          </div>
        </header>

        <section className="stage-content-p">
          <div className="premium-card-p">
            <div className="card-label-p">
              <Zap size={22} color="#10b981" />
              <h3>Channel Identity</h3>
            </div>

            <div className="input-group-p">
              <label>Official Origin Name</label>
              {isEditing ? (
                <input className="edit-input-p" value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus />
              ) : (
                <div
                  className="data-box-p"
                  onClick={() => permissionsLoaded && canWrite && setIsEditing(true)}
                  style={{ cursor: (permissionsLoaded && canWrite) ? 'pointer' : 'default' }}
                >
                  {sourceName}
                  {permissionsLoaded && canWrite && <Edit3 size={16} color="#94a3b8" />}
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
              <div className="input-group-p">
                <label>Operational Mode</label>
                <div className="data-box-p">
                  <CheckCircle2 size={18} color="#15803d" />
                  <span style={{ color: '#15803d', fontWeight: 800 }}>FUNCTIONAL</span>
                </div>
              </div>
              <div className="input-group-p">
                <label>Integration Level</label>
                <div className="data-box-p">
                  <Activity size={18} color="#10b981" />
                  FULL-STACK
                </div>
              </div>
            </div>
          </div>

          <div className="premium-card-p">
            <div className="card-label-p">
              <Clock size={22} color="#10b981" />
              <h3>Decommissioning Log</h3>
            </div>

            <div className="timeline-p">
              <div className="timeline-event-p">
                <div className="timeline-marker-p active" />
                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '24px', border: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 800, fontSize: '14px', color: '#0f172a' }}>Channel Established</span>
                    <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Active Mode</span>
                  </div>
                  <p style={{ fontSize: '14px', color: '#64748b', margin: 0, lineHeight: 1.6 }}>
                    Origin point initialized for tracking lead flow and marketing attribution.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}