import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  MapPin, 
  ChevronLeft, 
  Trash2, 
  Globe, 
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
  ShieldCheck
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function StateDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [stateData, setStateData] = useState(null);
  const [countryName, setCountryName] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    fetchStateDetails();
  }, [id]);

  const fetchStateDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const stateRes = await fetch(`${API_BASE_URL}/api/states/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!stateRes.ok) throw new Error("Jurisdiction not found");
      const data = await stateRes.json();
      setStateData(data);
      setEditName(data.state_name);

      if (data.country_id) {
        const countryRes = await fetch(`${API_BASE_URL}/api/countries`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (countryRes.ok) {
          const countries = await countryRes.json();
          const country = countries.find((c) => c.id === data.country_id);
          setCountryName(country ? country.country_name : "Unknown Global Region");
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/states/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          state_name: editName.trim(),
          country_id: stateData.country_id
        }),
      });
      if (res.ok) {
        setStateData({ ...stateData, state_name: editName.trim() });
        setIsEditing(false);
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this jurisdiction permanently?")) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/states/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) navigate("/states");
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyCenter: 'center', background: '#f8fafc' }}>
      <div className="spinner-premium"></div>
    </div>
  );

  return (
    <div className="state-detail-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .state-detail-root {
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

        .profile-card-p {
          text-align: center;
          margin-bottom: 40px;
        }

        .avatar-box-p {
          width: 64px; height: 64px; background: #eef2ff; color: #4361ee;
          border-radius: 18px; display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px; border: 1px solid #e0e7ff;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.1);
        }

        .profile-card-p h2 {
          font-family: 'Outfit', sans-serif; font-size: 20px; font-weight: 800; color: #0f172a; margin: 0;
        }

        .profile-card-p p {
          color: #64748b; font-size: 12px; margin-top: 6px; font-weight: 600;
          background: #f1f5f9; display: inline-block; padding: 4px 12px; border-radius: 8px;
        }

        .sidebar-nav-p { display: flex; flex-direction: column; gap: 4px; }

        .nav-pill-p {
          height: 40px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center;
          gap: 12px; color: #64748b; font-size: 13px; font-weight: 600; cursor: pointer;
          border: none; background: transparent; transition: 0.2s;
        }

        .nav-pill-p:hover { background: #f8fafc; color: #1e293b; }
        .nav-pill-p.active { background: #f0f3ff; color: #4361ee; }

        .detail-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

        .topbar-p {
          height: 72px; padding: 0 32px; background: white; border-bottom: 1px solid #e2e8f0;
          display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
        }

        .btn-p {
          height: 40px; padding: 0 16px; border-radius: 10px; font-size: 14px; font-weight: 700;
          display: flex; align-items: center; gap: 8px; cursor: pointer; transition: 0.2s;
          border: 1.5px solid #e2e8f0; background: white; color: #64748b;
        }

        .btn-p:hover { background: #f8fafc; border-color: #cbd5e1; color: #1e293b; }
        .btn-save-p { background: #4361ee; color: white; border: none; }
        .btn-save-p:hover { background: #3651d1; transform: translateY(-1px); }
        .btn-delete-p:hover { background: #fff1f2; color: #e11d48; border-color: #fecdd3; }

        .content-area-p { padding: 32px; overflow-y: auto; flex: 1; }

        .glass-card-p {
          background: white; border-radius: 24px; border: 1px solid #e2e8f0;
          padding: 28px; margin-bottom: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
        }

        .card-header-p { display: flex; align-items: center; gap: 10px; margin-bottom: 24px; }
        .card-header-p h3 { font-family: 'Outfit', sans-serif; font-size: 17px; font-weight: 700; color: #0f172a; margin: 0; }

        .field-group-p { margin-bottom: 24px; }
        .field-group-p label {
          display: block; font-size: 11px; font-weight: 800; color: #94a3b8;
          text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;
        }

        .field-box-p {
          height: 52px; padding: 0 16px; background: #f8fafc; border: 1.5px solid #e2e8f0;
          border-radius: 12px; font-size: 15px; font-weight: 600; color: #1e293b;
          display: flex; align-items: center; justify-content: space-between;
        }

        .field-input-p {
          width: 100%; height: 52px; padding: 0 16px; background: white;
          border: 1.5px solid #4361ee; border-radius: 12px; font-size: 15px;
          font-weight: 600; outline: none; box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .activity-timeline-p { position: relative; padding-left: 24px; border-left: 2px solid #f1f5f9; }
        .activity-item-p { position: relative; padding-bottom: 24px; }
        .activity-dot-p {
          position: absolute; left: -33px; top: 4px; width: 16px; height: 16px;
          background: white; border: 2px solid #e2e8f0; border-radius: 50%;
        }
        .activity-dot-p.active { border-color: #4361ee; background: #eef2ff; }

        .spinner-premium {
          width: 40px; height: 40px; border: 4px solid #f1f5f9; border-top-color: #4361ee;
          border-radius: 50%; animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="detail-sidebar">
        <div className="profile-card-p">
          <div className="avatar-box-p"><MapPin size={28} /></div>
          <h2>{stateData?.state_name}</h2>
          <p>Region ID: #{stateData?.id}</p>
        </div>

        <div className="sidebar-nav-p">
          <button className="nav-pill-p active"><MapPin size={16} />Overview</button>
          <button className="nav-pill-p"><Globe size={16} />Geography</button>
          <button className="nav-pill-p"><Activity size={16} />Analytics</button>
          <button className="nav-pill-p"><Paperclip size={16} />Resources</button>
          <button className="nav-pill-p"><Share2 size={16} />Distribution</button>
        </div>
      </div>

      <div className="detail-main">
        <div className="topbar-p">
          <button className="btn-p" onClick={() => navigate('/states')}>
            <ChevronLeft size={18} />Back to List
          </button>
          <div style={{ display: 'flex', gap: '12px' }}>
            {!isEditing ? (
              <>
                <button className="btn-p btn-delete-p" onClick={handleDelete}><Trash2 size={16} />Delete</button>
                <button className="btn-p" onClick={() => setIsEditing(true)}><Edit3 size={16} />Modify</button>
              </>
            ) : (
              <>
                <button className="btn-p" onClick={() => { setIsEditing(false); setEditName(stateData.state_name); }}><X size={16} />Abort</button>
                <button className="btn-p btn-save-p" onClick={handleUpdate} disabled={saving}>
                  {saving ? "Syncing..." : <><Check size={16} />Apply Changes</>}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="content-area-p">
          <div className="glass-card-p">
            <div className="card-header-p">
              <ShieldCheck size={20} color="#4361ee" />
              <h3>Jurisdiction Identity</h3>
            </div>

            <div className="field-group-p">
              <label>Official Jurisdiction Name</label>
              {isEditing ? (
                <input className="field-input-p" value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus />
              ) : (
                <div className="field-box-p" onClick={() => setIsEditing(true)} style={{ cursor: 'pointer' }}>
                  {stateData?.state_name}
                  <Edit3 size={14} color="#94a3b8" />
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="field-group-p">
                <label>Sovereign State</label>
                <div className="field-box-p"><Globe size={16} color="#4361ee" />{countryName}</div>
              </div>
              <div className="field-group-p">
                <label>Status</label>
                <div className="field-box-p"><CheckCircle2 size={16} color="#16a34a" />OPERATIONAL</div>
              </div>
            </div>
          </div>

          <div className="glass-card-p">
            <div className="card-header-p">
              <Clock size={20} color="#4361ee" />
              <h3>Administrative Log</h3>
            </div>

            <div className="activity-timeline-p">
              <div className="activity-item-p">
                <div className="activity-dot-p active" />
                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 700, fontSize: '13px' }}>System Admin</span>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>Session Active</span>
                  </div>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
                    Jurisdiction modernizeation protocol initiated. Identity mapping verified and synchronized.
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