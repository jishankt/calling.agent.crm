import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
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
  Target,
  UserPlus,
  Plus
} from "lucide-react";
import { API_BASE_URL } from "../../config";

function SearchableDropdown({ options = [], value, onChange, placeholder, loading = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt =>
    (opt || "").toString().toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  return (
    <div style={{ position: 'relative', width: '100%' }} ref={dropdownRef}>
      <input
        ref={inputRef}
        type="text"
        className="edit-input-p"
        style={{ height: '60px', width: '100%', fontSize: '16px', padding: '0 20px', border: '2px solid #4361ee', borderRadius: '16px' }}
        value={isOpen ? searchTerm : (value || "")}
        onClick={() => !loading && setIsOpen(true)}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          if (!isOpen) setIsOpen(true);
        }}
        placeholder={loading ? "Loading..." : placeholder}
        disabled={loading}
      />
      {isOpen && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0,
          background: '#fff', border: '1.5px solid #e4e2f0',
          borderRadius: '12px', margin: '4px 0 0 0', zIndex: 10,
          maxHeight: '200px', overflowY: 'auto',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        }}>
          {filteredOptions.length > 0 ? (
            filteredOptions.slice(0, 50).map(opt => (
              <div
                key={opt}
                style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '14px', borderBottom: '1px solid #f0eef8', color: '#1e293b', fontWeight: 500 }}
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                  setSearchTerm("");
                }}
                onMouseOver={(e) => e.target.style.background = '#f5f4fb'}
                onMouseOut={(e) => e.target.style.background = '#fff'}
              >
                {opt}
              </div>
            ))
          ) : (
            <div style={{ padding: '10px 16px', color: '#9b98b8', fontSize: '13px' }}>No results found</div>
          )}
        </div>
      )}
    </div>
  );
}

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
  const [editCountry, setEditCountry] = useState("");
  const [editParent, setEditParent] = useState("");
  const [editTargets, setEditTargets] = useState([]);
  const [allTerritories, setAllTerritories] = useState([]);
  const [countryOptions, setCountryOptions] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const addTarget = () => {
    setEditTargets([...editTargets, { item_group: "", fiscal_year: new Date().getFullYear().toString(), target_qty: 0, target_amount: 0 }]);
  };

  const removeTarget = (index) => {
    setEditTargets(editTargets.filter((_, i) => i !== index));
  };

  const handleTargetChange = (index, field, value) => {
    const newTargets = [...editTargets];
    newTargets[index][field] = value;
    setEditTargets(newTargets);
  };

  useEffect(() => {
    fetchTerritoryDetails();
    fetchTerritoriesList();
    fetchCountries();
  }, [id]);

  const fetchCountries = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCountryOptions(data.map(c => c.country_name));
      }
    } catch (err) { console.error(err); }
    finally { setCountriesLoading(false); }
  };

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
      setEditCountry(data.country || "");
      setEditParent(data.parent_territory || "");
      setEditTargets(data.targets || []);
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
          country: editCountry || null,
          is_group: territoryData.is_group,
          parent_territory: editParent || null,
          targets: editTargets
        }),
      });
      if (res.ok) {
        setTerritoryData({ ...territoryData, territory_name: editName.trim(), territory_manager: editManager.trim(), country: editCountry, parent_territory: editParent, targets: editTargets });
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

        .left-panel {
          width: 260px; background: #ffffff; border-right: 1px solid #e2e8f0;
          display: flex; flex-direction: column; flex-shrink: 0; overflow-y: auto;
        }

        .avatar-box { padding: 32px 24px 24px; display: flex; flex-direction: column; align-items: center; gap: 16px; border-bottom: 1px solid #e2e8f0; }
        .avatar-circle { 
          width: 140px; height: 140px; background: linear-gradient(135deg, #eef2ff, #e0e7ff); border-radius: 24px; 
          display: flex; align-items: center; justify-content: center; flex-direction: column; 
          color: #4361ee; box-shadow: 0 8px 16px rgba(67, 97, 238, 0.12); border: 2px solid #ffffff;
        }

        .sidebar-tabs { display: flex; flex-direction: column; padding: 24px 16px; gap: 8px; border-bottom: 1px solid #e2e8f0; }
        
        .sidebar-tab-button {
          background: transparent; border: none; padding: 12px 16px; font-size: 14px; font-weight: 500;
          color: #64748b; cursor: pointer; font-family: 'Inter', sans-serif; text-align: left;
          border-radius: 8px; transition: all 0.2s ease; display: flex; align-items: center; gap: 12px;
        }
        
        .sidebar-tab-button:hover { background: #f8fafc; color: #0f172a; }
        .sidebar-tab-button.active { background: #ecfdf5; color: #099268; font-weight: 600; }

        .meta-items { flex: 1; display: flex; flex-direction: column; padding: 16px 0; }
        .meta-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; cursor: pointer; transition: all 0.2s; color: #1e293b; font-size: 14px; font-weight: 500; }
        .meta-row:hover { background: #f8fafc; }
        .meta-row-left { display: flex; align-items: center; gap: 12px; }
        .meta-add { background: #f1f5f9; border: none; cursor: pointer; color: #64748b; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 8px; transition: all 0.2s; }
        .meta-add:hover { background: #099268; color: white; }
        
        .meta-footer { padding: 20px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; margin-top: auto; }
        .follow-btn { width: 100%; padding: 10px; background: white; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 13px; font-weight: 700; color: #1e293b; cursor: pointer; transition: all 0.2s; }
        .follow-btn:hover { border-color: #099268; color: #099268; }

        .main-stage-p { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #f4f5fa; }

        .stage-header-p {
          height: 64px; padding: 0 40px; background: white; border-bottom: 1px solid #e2e8f0;
          display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
        }

        .btn-action-p {
          height: 40px; padding: 0 20px; border-radius: 8px; font-size: 14px; font-weight: 600;
          display: flex; align-items: center; gap: 10px; cursor: pointer; transition: 0.2s;
          border: 1px solid #cbd5e1; background: white; color: #475569;
        }

        .btn-action-p:hover { background: #f8fafc; color: #0f172a; }
        .btn-confirm-p { background: #099268; color: white; border: none; box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2); }
        .btn-confirm-p:hover { background: #087f5b; transform: translateY(-1px); color: white; }
        .btn-danger-p:hover { background: #fff1f2; color: #e11d48; border-color: #fecdd3; }

        .stage-content-p { padding: 32px 40px; overflow-y: auto; flex: 1; }

        .premium-card-p {
          background: white; border-radius: 16px; border: 1px solid #e9ecf2;
          padding: 28px; margin-bottom: 24px; box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
        }

        .card-label-p { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #f1f5f9; }
        .card-label-p h3 { font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 600; color: #0f172a; margin: 0; letter-spacing: -0.3px; }

        .input-group-p { margin-bottom: 24px; }
        .input-group-p label {
          display: block; font-size: 14px; font-weight: 500; color: #334155;
          margin-bottom: 8px; font-family: 'Inter', sans-serif;
        }

        .data-box-p {
          height: 44px; padding: 0 16px; background: #f8fafc; border: 1px solid #cbd5e1;
          border-radius: 8px; font-size: 14px; font-weight: 500; color: #1e293b;
          display: flex; align-items: center; justify-content: space-between;
        }

        /* Targets Section */
        .territory-targets-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .territory-add-btn {
          padding: 8px 16px;
          background: #faf9fd;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 600;
          color: #0e8a66;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s;
        }

        .territory-add-btn:hover {
          background: #f5f4fb;
          border-color: #0e8a66;
        }

        .territory-target-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr auto;
          gap: 12px;
          align-items: center;
          padding: 16px;
          background: #faf9fd;
          border-radius: 12px;
          margin-bottom: 12px;
          border: 1px solid #e4e2f0;
        }

        .territory-target-input {
          height: 40px;
          padding: 0 12px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          width: 100%;
        }

        .territory-target-input:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .territory-remove-btn {
          background: none;
          border: none;
          color: #c0bde0;
          cursor: pointer;
          padding: 8px;
          border-radius: 6px;
          transition: all 0.15s;
        }

        .territory-remove-btn:hover {
          color: #e74c3c;
          background: #fdecea;
        }

        .territory-empty-targets {
          text-align: center;
          padding: 48px;
          background: #faf9fd;
          border-radius: 12px;
          border: 1.5px dashed #e4e2f0;
        }
        
        .territory-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .edit-input-p {
          width: 100%; height: 44px; padding: 0 16px; background: white;
          border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px;
          font-weight: 400; outline: none; transition: 0.2s;
        }
        .edit-input-p:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15); }

        .target-summary-row-p {
          display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 16px;
          padding: 12px 16px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 8px;
          font-size: 14px; font-weight: 500; color: #1e293b;
        }

        .premium-loader-s {
          width: 56px; height: 56px; border: 5px solid #f1f5f9; border-top-color: #099268;
          border-radius: 50%; animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <aside className="left-panel">
        <div className="avatar-box">
          <div className="avatar-circle">
            <div style={{ marginBottom: '8px' }}>
              {territoryData?.is_group ? <Layers size={48} strokeWidth={1.5} /> : <MapPin size={48} strokeWidth={1.5} />}
            </div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', textAlign: 'center', lineHeight: 1.2, padding: '0 10px' }}>
              {territoryData?.territory_name}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', marginTop: '6px' }}>
              {territoryData?.is_group ? "Sector Group" : "Unit Territory"}
            </div>
          </div>
        </div>

     

        <div className="meta-items">
          <div className="meta-row">
            <div className="meta-row-left">
              <UserPlus size={18} color="#64748b" />
              <span>Assigned To</span>
            </div>
            <button className="meta-add"><Plus size={16} /></button>
          </div>
          <div className="meta-row">
            <div className="meta-row-left">
              <Paperclip size={18} color="#64748b" />
              <span>Attachments</span>
            </div>
            <button className="meta-add"><Plus size={16} /></button>
          </div>
          <div className="meta-row">
            <div className="meta-row-left">
              <Tag size={18} color="#64748b" />
              <span>Tags</span>
            </div>
            <button className="meta-add"><Plus size={16} /></button>
          </div>
          <div className="meta-row">
            <div className="meta-row-left">
              <Share2 size={18} color="#64748b" />
              <span>Share</span>
            </div>
            <button className="meta-add"><Plus size={16} /></button>
          </div>
        </div>

        <div className="meta-footer">
          <button className="follow-btn">Follow Territory</button>
        </div>
      </aside>

      <main className="main-stage-p">
        <header className="stage-header-p">
          <button className="btn-action-p" onClick={() => navigate('/territories')} style={{ border: 'none', background: 'transparent' }}>
            <ChevronLeft size={20} /> Registry
          </button>
          <div style={{ display: 'flex', gap: '12px' }}>
            {!isEditing ? (
              <>
                {permissionsLoaded && canDelete && (
                  <button className="btn-action-p btn-danger-p" onClick={handleDelete}>
                    <Trash2 size={18} /> Dissolve
                  </button>
                )}
                {permissionsLoaded && canWrite && (
                  <button className="btn-action-p" onClick={() => setIsEditing(true)}>
                    <Edit3 size={18} /> Modify
                  </button>
                )}
              </>
            ) : (
              <>
                <button className="btn-action-p" onClick={() => { setIsEditing(false); setEditName(territoryData.territory_name); setEditManager(territoryData.territory_manager || ""); setEditCountry(territoryData.country || ""); }}>
                  <X size={18} /> Abort
                </button>
                <button className="btn-action-p btn-confirm-p" onClick={handleUpdate} disabled={saving}>
                  {saving ? "Syncing..." : <><Check size={18} /> Confirm</>}
                </button>
              </>
            )}
          </div>
        </header>

        <section className="stage-content-p">
          <div className="premium-card-p">
            <div className="card-label-p">
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={18} color="#099268" />
              </div>
              <h3> {getDoctypeAlias('Administrative')} Details </h3>
            </div>

            <div className="input-grid-p" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="input-group-p">
                <label>Territory Identifier</label>
                {isEditing ? (
                  <input className="edit-input-p" value={editName} onChange={(e) => setEditName(e.target.value)} />
                ) : (
                  <div className="data-box-p">
                    {territoryData?.territory_name}
                    {permissionsLoaded && canWrite && <Edit3 size={14} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setIsEditing(true)} />}
                  </div>
                )}
              </div>
              <div className="input-group-p">
                <label>Country</label>
                {isEditing ? (
                  <SearchableDropdown
                    options={countryOptions}
                    value={editCountry}
                    onChange={(val) => setEditCountry(val)}
                    placeholder="Select Country..."
                    loading={countriesLoading}
                  />
                ) : (
                  <div className="data-box-p">{territoryData?.country || "Unassigned"}</div>
                )}
              </div>
            </div>

            <div className="input-grid-p" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="input-group-p">
                <label>Assigned Manager</label>
                {isEditing ? (
                  <input className="edit-input-p" value={editManager} onChange={(e) => setEditManager(e.target.value)} />
                ) : (
                  <div className="data-box-p">{territoryData?.territory_manager || "Unassigned"}</div>
                )}
              </div>
              <div className="input-group-p">
                <label>Hierarchy Level</label>
                {isEditing ? (
                  <select 
                    className="territory-select" 
                    value={editParent} 
                    onChange={(e) => setEditParent(e.target.value)}
                    style={{ height: '48px', borderRadius: '12px', border: '1.5px solid #e4e2f0', padding: '0 16px', background: '#fff' }}
                  >
                    <option value="">Top Level (Global)</option>
                    {(editCountry ? allTerritories.filter(t => t.country === editCountry) : allTerritories).map(t => (
                      <option key={t.id} value={t.territory_name}>{t.territory_name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="data-box-p">{territoryData?.parent_territory || "Global / Root"}</div>
                )}
              </div>
            </div>

           
          </div>

          <div className="premium-card-p">
            <div className="card-label-p">
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Target size={18} color="#3b82f6" />
              </div>
              <h3>Territory Targets</h3>
            </div>
            
            <div className="territory-card-body" style={{ padding: '0 24px 24px 24px' }}>
              <div className="territory-targets-header">
                <div className="territory-hint" style={{ fontSize: '11px', color: '#9b98b8' }}>Define sales targets for this territory</div>
                {isEditing && (
                  <button type="button" className="territory-add-btn" onClick={addTarget}>
                    <Plus size={14} /> Add Target Row
                  </button>
                )}
              </div>

              {(!isEditing ? territoryData?.targets : editTargets)?.length > 0 ? (
                (!isEditing ? territoryData.targets : editTargets).map((target, idx) => (
                  <div key={idx} className="territory-target-row">
                    <div>
                      <label className="territory-label" style={{ fontSize: '10px' }}>Item Group</label>
                      {isEditing ? (
                        <input
                          className="territory-target-input"
                          value={target.item_group}
                          onChange={(e) => handleTargetChange(idx, 'item_group', e.target.value)}
                          placeholder="e.g., Software"
                        />
                      ) : (
                        <div className="data-box-p" style={{ height: '40px', fontSize: '13px' }}>{target.item_group || "-"}</div>
                      )}
                    </div>
                    <div>
                      <label className="territory-label" style={{ fontSize: '10px' }}>Fiscal Year</label>
                      {isEditing ? (
                        <input
                          className="territory-target-input"
                          value={target.fiscal_year}
                          onChange={(e) => handleTargetChange(idx, 'fiscal_year', e.target.value)}
                        />
                      ) : (
                        <div className="data-box-p" style={{ height: '40px', fontSize: '13px' }}>{target.fiscal_year || "-"}</div>
                      )}
                    </div>
                    <div>
                      <label className="territory-label" style={{ fontSize: '10px' }}>Qty Target</label>
                      {isEditing ? (
                        <input
                          type="number"
                          className="territory-target-input"
                          value={target.target_qty}
                          onChange={(e) => handleTargetChange(idx, 'target_qty', e.target.value)}
                        />
                      ) : (
                        <div className="data-box-p" style={{ height: '40px', fontSize: '13px' }}>{target.target_qty}</div>
                      )}
                    </div>
                    <div>
                      <label className="territory-label" style={{ fontSize: '10px' }}>Amount (Val)</label>
                      {isEditing ? (
                        <input
                          type="number"
                          className="territory-target-input"
                          value={target.target_amount}
                          onChange={(e) => handleTargetChange(idx, 'target_amount', e.target.value)}
                        />
                      ) : (
                        <div className="data-box-p" style={{ height: '40px', fontSize: '13px', color: '#059669', fontWeight: 600 }}>₹{target.target_amount}</div>
                      )}
                    </div>
                    {isEditing ? (
                      <button type="button" className="territory-remove-btn" onClick={() => removeTarget(idx)}>
                        <Trash2 size={16} />
                      </button>
                    ) : (
                      <div style={{ width: '32px' }}></div>
                    )}
                  </div>
                ))
              ) : (
                <div className="territory-empty-targets">
                  <Zap size={32} color="#c0bde0" style={{ marginBottom: '12px' }} />
                  <p style={{ color: '#9b98b8', fontSize: '13px', fontWeight: 500 }}>No performance targets established for this territory.</p>
                  {isEditing && <p style={{ color: '#b5b3c8', fontSize: '11px', marginTop: '8px' }}>Click "Add Target Row" to set goals</p>}
                </div>
              )}
            </div>
          </div>

          
        </section>
      </main>
    </div>
  );
}
