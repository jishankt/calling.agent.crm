import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Plus, 
  Trash2, 
  X, 
  MapPin, 
  CheckCircle2, 
  ShieldCheck,
  Globe,
  Layers,
  BarChart3,
  ChevronLeft,
  Zap
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function NewTerritoryPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [territoryName, setTerritoryName] = useState("");
  const [parentTerritory, setParentTerritory] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [manager, setManager] = useState("");
  const [targets, setTargets] = useState([]);
  const [allTerritories, setAllTerritories] = useState([]);

  useEffect(() => {
    fetchTerritories();
  }, []);

  const fetchTerritories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) setAllTerritories(await response.json());
    } catch (err) { console.error(err); }
  };

  const addTarget = () => {
    setTargets([...targets, { item_group: "", fiscal_year: new Date().getFullYear().toString(), target_qty: 0, target_amount: 0 }]);
  };

  const removeTarget = (index) => {
    setTargets(targets.filter((_, i) => i !== index));
  };

  const handleTargetChange = (index, field, value) => {
    const newTargets = [...targets];
    newTargets[index][field] = value;
    setTargets(newTargets);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!territoryName.trim()) {
      setError("Territory identifier is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/territories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          territory_name: territoryName,
          parent_territory: parentTerritory || null,
          is_group: isGroup,
          territory_manager: manager || null,
          targets: targets
        }),
      });

      if (response.ok) navigate("/territories");
      else {
        const errData = await response.json();
        throw new Error(errData.detail || "Database collision");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-overlay-p">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .registration-overlay-p {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: #f8fafc;
          padding: 60px 40px;
          font-family: 'Inter', sans-serif;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          z-index: 2000;
          overflow-y: auto;
        }

        .form-max-container-p { width: 100%; max-width: 800px; }

        .back-nav-p {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #64748b;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 32px;
          transition: 0.2s;
          width: fit-content;
        }

        .back-nav-p:hover { color: #e11d48; transform: translateX(-4px); }

        .form-header-p { margin-bottom: 40px; }
        .form-header-p h1 { font-family: 'Outfit', sans-serif; font-size: 32px; font-weight: 800; color: #0f172a; margin: 0; }
        .form-header-p p { color: #64748b; font-size: 16px; margin-top: 8px; font-weight: 500; }

        .glass-card-p {
          background: white;
          border-radius: 32px;
          border: 1px solid #e2e8f0;
          padding: 48px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
          margin-bottom: 32px;
        }

        .section-header-p {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 32px;
          font-family: 'Outfit', sans-serif;
          font-size: 15px;
          font-weight: 700;
          color: #1e293b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .input-grid-p {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          margin-bottom: 32px;
        }

        .input-group-p { display: flex; flex-direction: column; gap: 10px; }
        .input-group-p label { font-size: 13px; font-weight: 800; color: #64748b; text-transform: uppercase; }

        .premium-input-p {
          height: 56px;
          padding: 0 20px;
          border-radius: 16px;
          border: 2px solid #f1f5f9;
          font-size: 15px;
          font-weight: 600;
          color: #1e293b;
          outline: none;
          transition: 0.2s;
          background: #f8fafc;
        }

        .premium-input-p:focus { border-color: #4361ee; background: white; box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1); }

        .toggle-box-p {
          padding: 24px;
          border-radius: 20px;
          background: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          transition: 0.2s;
        }

        .toggle-box-p.active { background: #eef2ff; border: 1.5px solid #4361ee; }

        .target-row-p {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr auto;
          gap: 16px;
          margin-bottom: 16px;
          align-items: center;
          padding: 20px;
          background: #f8fafc;
          border-radius: 20px;
          border: 1px solid #f1f5f9;
        }

        .btn-action-p {
          height: 56px; padding: 0 32px; border-radius: 18px; font-size: 15px; font-weight: 700;
          display: flex; align-items: center; gap: 10px; cursor: pointer; transition: 0.3s;
          border: none;
        }

        .btn-confirm-p { background: #4361ee; color: white; flex: 1; box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3); }
        .btn-confirm-p:hover:not(:disabled) { background: #3651d1; transform: translateY(-2px); }
        .btn-cancel-p { background: white; color: #64748b; border: 1.5px solid #e2e8f0; flex: 1; }
        .btn-cancel-p:hover { background: #f8fafc; color: #1e293b; }

        .error-banner-p {
          background: #fff1f2; color: #e11d48; padding: 16px; border-radius: 16px;
          font-size: 14px; font-weight: 700; margin-bottom: 24px; display: flex; align-items: center; gap: 12px;
          border: 1px solid #fecdd3;
        }

        .spinner-s { width: 20px; height: 20px; border: 3px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="form-max-container-p">
        <div className="back-nav-p" onClick={() => navigate('/territories')}>
          <X size={20} />
          <span>Discard Creation</span>
        </div>

        <div className="form-header-p">
          <h1>Establish New Territory</h1>
          <p>Define geographic segments and operational sales boundaries</p>
        </div>

        <form onSubmit={handleSave}>
          {error && <div className="error-banner-p"><ShieldCheck size={20} />{error}</div>}

          <div className="glass-card-p">
            <div className="section-header-p"><MapPin size={18} color="#4361ee" />Primary Specifications</div>
            
            <div className="input-grid-p">
              <div className="input-group-p">
                <label>Territory Identifier *</label>
                <input 
                  className="premium-input-p" 
                  value={territoryName} 
                  onChange={(e) => setTerritoryName(e.target.value)}
                  placeholder="e.g. North America, Western Europe"
                  autoFocus
                  required
                />
              </div>
              <div className="input-group-p">
                <label>Parent Hierarchy</label>
                <select className="premium-input-p" value={parentTerritory} onChange={(e) => setParentTerritory(e.target.value)}>
                  <option value="">Top Level (Global)</option>
                  {allTerritories.map(t => <option key={t.id} value={t.territory_name}>{t.territory_name}</option>)}
                </select>
              </div>
            </div>

            <div className="input-grid-p">
              <div className="input-group-p">
                <label>Territory Manager</label>
                <input 
                  className="premium-input-p" 
                  value={manager} 
                  onChange={(e) => setManager(e.target.value)}
                  placeholder="Employee Name / Email"
                />
              </div>
              <div className="input-group-p">
                <label>Classification</label>
                <div className={`toggle-box-p ${isGroup ? 'active' : ''}`} onClick={() => setIsGroup(!isGroup)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Layers size={20} color={isGroup ? "#4361ee" : "#64748b"} />
                    <span style={{ fontWeight: 700, fontSize: '14px' }}>{isGroup ? "Sector Group (Internal)" : "Operational Unit"}</span>
                  </div>
                  {isGroup && <CheckCircle2 size={18} color="#4361ee" />}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card-p">
            <div className="section-header-p" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <BarChart3 size={18} color="#4361ee" />
                Performance Targets
              </div>
              <button type="button" className="btn-action-p" style={{ height: '36px', padding: '0 16px', borderRadius: '10px' }} onClick={addTarget}>
                <Plus size={16} />Add Target Row
              </button>
            </div>

            {targets.length > 0 ? (
              targets.map((target, idx) => (
                <div key={idx} className="target-row-p">
                  <div className="input-group-p">
                    <label>Item Group</label>
                    <input className="premium-input-p" value={target.item_group} onChange={(e) => handleTargetChange(idx, 'item_group', e.target.value)} placeholder="e.g. Software" />
                  </div>
                  <div className="input-group-p">
                    <label>Fiscal Year</label>
                    <input className="premium-input-p" value={target.fiscal_year} onChange={(e) => handleTargetChange(idx, 'fiscal_year', e.target.value)} />
                  </div>
                  <div className="input-group-p">
                    <label>Qty Target</label>
                    <input className="premium-input-p" type="number" value={target.target_qty} onChange={(e) => handleTargetChange(idx, 'target_qty', e.target.value)} />
                  </div>
                  <div className="input-group-p">
                    <label>Amount (Val)</label>
                    <input className="premium-input-p" type="number" value={target.target_amount} onChange={(e) => handleTargetChange(idx, 'target_amount', e.target.value)} />
                  </div>
                  <button type="button" className="icon-btn-p" style={{ marginTop: '22px', color: '#e11d48' }} onClick={() => removeTarget(idx)}><Trash2 size={20} /></button>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '24px', border: '1.5px dashed #e2e8f0' }}>
                <Zap size={32} color="#94a3b8" style={{ marginBottom: '12px' }} />
                <p style={{ color: '#64748b', fontWeight: 600 }}>No performance targets established for this territory.</p>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '20px' }}>
            <button type="button" className="btn-action-p btn-cancel-p" onClick={() => navigate('/territories')}>Cancel</button>
            <button type="submit" className="btn-action-p btn-confirm-p" disabled={loading}>
              {loading ? <><div className="spinner-s"></div>Establishing...</> : <><CheckCircle2 size={18} />Confirm & Establish</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}