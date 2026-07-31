import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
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
  BarChart3,
  ShieldCheck,
  Globe,
  Layers,
  Zap,
  Target
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function TerritoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [territoryData, setTerritoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editManager, setEditManager] = useState("");
  const [allTerritories, setAllTerritories] = useState([]);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    fetchTerritoryDetails();
    fetchTerritoriesList();
  }, [id]);

  const fetchTerritoryDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/territories/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Administrative record not found");
      const data = await res.json();
      setTerritoryData(data);
      setEditName(data.territory_name);
      setEditManager(data.territory_manager || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTerritoriesList = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) setAllTerritories(await response.json());
    } catch (err) { console.error(err); }
  };

  const handleUpdate = async () => {
    if (!permissionsLoaded || !canWrite) return; // ← ADD THIS
    if (!editName.trim()) return;
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/territories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          territory_name: editName.trim(),
          territory_manager: editManager.trim() || null,
          is_group: territoryData.is_group,
          parent_territory: territoryData.parent_territory
        }),
      });
      if (res.ok) {
        setTerritoryData({ ...territoryData, territory_name: editName.trim(), territory_manager: editManager.trim() });
        setIsEditing(false);
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!permissionsLoaded || !canDelete) return; // ← ADD THIS
    if (!window.confirm("Permanently dissolve this administrative territory?")) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/territories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) navigate("/territories");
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
        const perm = data.permissions?.find(p => p.doctype === "Territory");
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
      <div style={{ width: '80px', height: '80px', background: '#fff1f2', color: '#e11d48', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
        <ShieldCheck size={40} />
      </div>
      <h2 style={{ fontFamily: 'Outfit', fontSize: '28px', fontWeight: 800, color: '#0f172a', margin: '0 0 12px 0' }}>Sovereignty Fetch Failed</h2>
      <p style={{ color: '#64748b', fontSize: '16px', maxWidth: '400px', margin: '0 0 32px 0', lineHeight: 1.6 }}>{error}</p>
      <button className="btn-action-p btn-confirm-p" onClick={() => navigate('/territories')}>Return to Registry</button>
    </div>
  );

  return (
    <div className="territory-detail-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .territory-detail-root {
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
          display: flex;
        }

        .side-panel-p {
          width: 320px; background: white; border-right: 1px solid #e2e8f0;
          padding: 48px 28px; display: flex; flex-direction: column; flex-shrink: 0;
        }

        .sector-profile-p { text-align: center; margin-bottom: 48px; }

        .avatar-frame-p {
          width: 72px; height: 72px; background: #eef2ff; color: #4361ee;
          border-radius: 24px; display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px; border: 1.5px solid #e0e7ff;
          box-shadow: 0 12px 20px -5px rgba(67, 97, 238, 0.15);
        }

        .sector-profile-p h2 { font-family: 'Outfit', sans-serif; font-size: 22px; font-weight: 800; color: #0f172a; margin: 0; }
        .sector-profile-p p {
          color: #64748b; font-size: 13px; margin-top: 8px; font-weight: 700;
          background: #f1f5f9; display: inline-block; padding: 6px 14px; border-radius: 10px;
        }

        .panel-nav-p { display: flex; flex-direction: column; gap: 6px; }

        .nav-item-p {
          height: 48px; padding: 0 16px; border-radius: 12px; display: flex; align-items: center;
          gap: 14px; color: #64748b; font-size: 14px; font-weight: 600; cursor: pointer;
          border: none; background: transparent; transition: 0.2s;
        }

        .nav-item-p:hover { background: #f8fafc; color: #1e293b; }
        .nav-item-p.active { background: #f0f3ff; color: #4361ee; }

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
        .btn-confirm-p { background: #4361ee; color: white; border: none; }
        .btn-confirm-p:hover { background: #3651d1; transform: translateY(-2px); }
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
          border: 2px solid #4361ee; border-radius: 16px; font-size: 16px;
          font-weight: 600; outline: none; box-shadow: 0 0 0 5px rgba(67, 97, 238, 0.1);
        }

        .target-summary-row-p {
          display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 16px;
          padding: 16px; background: #f8fafc; border-radius: 16px; margin-bottom: 12px;
          font-size: 14px; font-weight: 600; color: #475569;
        }

        .premium-loader-s {
          width: 56px; height: 56px; border: 5px solid #f1f5f9; border-top-color: #4361ee;
          border-radius: 50%; animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <aside className="side-panel-p">
        <div className="sector-profile-p">
          <div className="avatar-frame-p">{territoryData?.is_group ? <Layers size={32} /> : <MapPin size={32} />}</div>
          <h2>{territoryData?.territory_name}</h2>
          <p>{territoryData?.is_group ? "Sector Group" : "Unit Territory"}</p>
        </div>

        <nav className="panel-nav-p">
          <button className="nav-item-p active"><Target size={18} />Specifications</button>
          <button className="nav-item-p"><BarChart3 size={18} />Performance</button>
          <button className="nav-item-p"><Globe size={18} />Coverage Area</button>
          <button className="nav-item-p"><Paperclip size={18} />Governance</button>
          <button className="nav-item-p"><Activity size={18} />Activity Stream</button>
        </nav>
      </aside>

      <main className="main-stage-p">
        <header className="stage-header-p">
          <button className="btn-action-p" onClick={() => navigate('/territories')}>
            <ChevronLeft size={20} />Back to Registry
          </button>
          <div style={{ display: 'flex', gap: '12px' }}>
            {!isEditing ? (
              <>
                {permissionsLoaded && canDelete && (
                  <button className="btn-action-p btn-danger-p" onClick={handleDelete}>
                    <Trash2 size={18} />Dissolve
                  </button>
                )}
                {permissionsLoaded && canWrite && (
                  <button className="btn-action-p" onClick={() => setIsEditing(true)}>
                    <Edit3 size={18} />Modify Sector
                  </button>
                )}
              </>
            ) : (
              <>
                <button className="btn-action-p" onClick={() => { setIsEditing(false); setEditName(territoryData.territory_name); setEditManager(territoryData.territory_manager || ""); }}>
                  <X size={18} />Abort
                </button>
                <button className="btn-action-p btn-confirm-p" onClick={handleUpdate} disabled={saving}>
                  {saving ? "Syncing..." : <><Check size={18} />Confirm Update</>}
                </button>
              </>
            )}
          </div>
        </header>

        <section className="stage-content-p">
          <div className="premium-card-p">
            <div className="card-label-p">
              <Zap size={22} color="#4361ee" />
              <h3>Administrative Details</h3>
            </div>

            <div className="input-grid-p" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
              <div className="input-group-p">
                <label>Territory Identifier</label>
                {isEditing ? (
                  <input className="edit-input-p" value={editName} onChange={(e) => setEditName(e.target.value)} />
                ) : (
                  <div className="data-box-p">
                    {territoryData?.territory_name}
                    {permissionsLoaded && canWrite && <Edit3 size={16} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setIsEditing(true)} />}
                  </div>
                )}
              </div>
              <div className="input-group-p">
                <label>Assigned Manager</label>
                {isEditing ? (
                  <input className="edit-input-p" value={editManager} onChange={(e) => setEditManager(e.target.value)} />
                ) : (
                  <div className="data-box-p">{territoryData?.territory_manager || "Unassigned"}</div>
                )}
              </div>
            </div>

            <div className="input-grid-p" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
              <div className="input-group-p">
                <label>Hierarchy Level</label>
                <div className="data-box-p">{territoryData?.parent_territory || "Global / Root"}</div>
              </div>
              <div className="input-group-p">
                <label>Operational Status</label>
                <div className="data-box-p">
                  <CheckCircle2 size={18} color="#16a34a" />
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>ACTIVE</span>
                </div>
              </div>
            </div>
          </div>

          <div className="premium-card-p">
            <div className="card-label-p">
              <BarChart3 size={22} color="#4361ee" />
              <h3>Quota & Targets</h3>
            </div>

            {territoryData?.targets?.length > 0 ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '0 16px 12px', fontSize: '12px', fontWeight: 800, color: '#94a3b8' }}>
                  <span>ITEM GROUP</span>
                  <span>FISCAL</span>
                  <span>TARGET QTY</span>
                  <span>TARGET VAL</span>
                </div>
                {territoryData.targets.map((target, idx) => (
                  <div key={idx} className="target-summary-row-p">
                    <span style={{ color: '#0f172a' }}>{target.item_group}</span>
                    <span>{target.fiscal_year}</span>
                    <span>{target.target_qty} Units</span>
                    <span style={{ color: '#16a34a' }}>₹{target.target_amount}</span>
                  </div>
                ))}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '48px', background: '#f8fafc', borderRadius: '24px', border: '1.5px dashed #e2e8f0' }}>
                <Zap size={32} color="#94a3b8" style={{ marginBottom: '12px' }} />
                <p style={{ color: '#64748b', fontWeight: 600 }}>No performance quotas indexed for this sector.</p>
              </div>
            )}
          </div>

          <div className="premium-card-p">
            <div className="card-label-p">
              <Clock size={22} color="#4361ee" />
              <h3>Audit Trail</h3>
            </div>
            <div style={{ padding: '24px', background: '#f8fafc', borderRadius: '24px', border: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontWeight: 800, fontSize: '14px', color: '#0f172a' }}>Territory Established</span>
                <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>System Log</span>
              </div>
              <p style={{ fontSize: '14px', color: '#64748b', margin: 0, lineHeight: 1.6 }}>
                Administrative sector successfully synchronized with the global geographic database.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
