import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Coins,
  ChevronLeft,
  Save,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Activity,
  ArrowLeft,
  MoreVertical,
  Layers,
  Settings,
  CreditCard,
  Hash,
  Layout,
  Globe,
  TrendingUp,
  XCircle,
  Share2
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function CurrencyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(null);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    fetchCurrencyDetails();
  }, [id]);

  const fetchCurrencyDetails = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const currencies = await response.json();
        const currentData = currencies.find(c => c.id.toString() === id);
        if (currentData) {
          setFormData(currentData);
        } else {
          navigate('/currencies');
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        ...formData,
        fraction_units: formData.fraction_units ? parseInt(formData.fraction_units) : null,
        smallest_fraction_value: formData.smallest_fraction_value ? parseFloat(formData.smallest_fraction_value) : null,
      };

      const response = await fetch(`${API_BASE_URL}/currencies/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Saved successfully!");
        fetchCurrencyDetails();
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to update");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!canDelete) return; // ? ADD THIS
    if (!window.confirm("Are you sure you want to delete this currency?")) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/currencies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        navigate('/currencies');
      } else {
        alert("Failed to delete");
      }
    } catch (error) {
      console.error(error);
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
        const perm = data.permissions?.find(p => p.doctype === "Currency");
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

  if (loading || !formData) {
    return (
      <div className="loading-container-premium">
        <style>{`
          .loading-container-premium {
            height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: #f8fafc;
            gap: 20px;
          }
          .premium-loader-spinner {
            width: 56px;
            height: 56px;
            border: 4px solid #f1f5f9;
            border-top: 4px solid #4361ee;
            border-radius: 50%;
            animation: spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
        <div className="premium-loader-spinner"></div>
        <p style={{ color: '#64748b', fontWeight: 600, fontFamily: 'Inter' }}>Synchronizing monetary data...</p>
      </div>
    );
  }

  return (
    <div className="currency-details-layout">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .currency-details-layout {
          display: flex;
          height: 100vh;
          background: #f8fafc;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }

        .side-profile-panel {
          width: 320px;
          background: white;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          z-index: 20;
          box-shadow: 10px 0 30px -15px rgba(0,0,0,0.03);
        }

        .profile-hero {
          padding: 48px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          border-bottom: 1px solid #f1f5f9;
          background: linear-gradient(to bottom, #ffffff 0%, #f8fafc 100%);
        }

        .currency-avatar-badge {
          width: 110px;
          height: 110px;
          background: linear-gradient(135deg, #4361ee 0%, #4cc9f0 100%);
          border-radius: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 20px 40px -10px rgba(67, 97, 238, 0.4);
          margin-bottom: 24px;
          font-size: 40px;
          font-weight: 800;
          font-family: 'Outfit', sans-serif;
        }

        .entity-title {
          font-family: 'Outfit', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -0.5px;
          line-height: 1.2;
        }

        .status-tag-premium {
          font-size: 13px;
          color: #16a34a;
          font-weight: 700;
          background: #f0fdf4;
          padding: 6px 16px;
          border-radius: 12px;
          margin-top: 16px;
          display: flex;
          align-items: center;
          gap: 6px;
          border: 1px solid #dcfce7;
        }

        .status-tag-premium.disabled {
          background: #f8fafc;
          color: #94a3b8;
          border-color: #f1f5f9;
        }

        .nav-vertical {
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }

        .nav-link-premium {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 12px;
          color: #64748b;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .nav-link-premium:hover {
          background: #f1f5f9;
          color: #1e293b;
        }

        .nav-link-premium.active {
          background: #f0f3ff;
          color: #4361ee;
        }

        .main-viewer-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          position: relative;
        }

        .viewer-topbar {
          height: 80px;
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          flex-shrink: 0;
          z-index: 10;
        }

        .topbar-actions-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .icon-utility-btn {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          border: 1.5px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .icon-utility-btn:hover {
          border-color: #4361ee;
          color: #4361ee;
          background: #f0f3ff;
          transform: translateY(-2px);
        }

        .btn-danger-premium {
          border-color: #fee2e2;
          color: #ef4444;
        }

        .btn-danger-premium:hover {
          border-color: #ef4444;
          background: #fef2f2;
          color: #ef4444;
        }

        .primary-save-btn {
          height: 44px;
          padding: 0 24px;
          background: #4361ee;
          color: white;
          border: none;
          border-radius: 14px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .primary-save-btn:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .content-scrollable {
          flex: 1;
          overflow-y: auto;
          padding: 40px;
          background: #f8fafc;
        }

        .details-grid-wrapper {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 32px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .info-glass-panel {
          background: white;
          border-radius: 28px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
          transition: all 0.3s;
        }

        .info-glass-panel:hover {
          box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.05);
          transform: translateY(-2px);
        }

        .panel-heading-premium {
          padding: 24px 32px;
          background: #fcfcfd;
          border-bottom: 1px solid #f1f5f9;
          font-family: 'Outfit', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .panel-body-premium {
          padding: 32px;
        }

        .data-point-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        .data-entry-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .entry-label {
          font-size: 11px;
          font-weight: 800;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .premium-input-field {
          height: 48px;
          padding: 0 16px;
          border-radius: 12px;
          border: 1.5px solid #e2e8f0;
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
          outline: none;
          transition: all 0.2s;
          background: #f8fafc;
        }

        .premium-input-field:focus {
          border-color: #4361ee;
          background: white;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }

        .switch-control {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          background: #f1f5f9;
          padding: 12px 16px;
          border-radius: 12px;
          transition: all 0.2s;
          width: fit-content;
        }

        .switch-control input {
          width: 18px;
          height: 18px;
          accent-color: #4361ee;
          cursor: pointer;
        }

        .switch-control span {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
        }
      `}</style>

      <div className="side-profile-panel">
        <div className="profile-hero">
          <div className="currency-avatar-badge">
            {formData.symbol || <Coins size={48} />}
          </div>
          <h2 className="entity-title">{formData.currency_name}</h2>
          <div className={`status-tag-premium ${!formData.enabled ? 'disabled' : ''}`}>
            {formData.enabled ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            {formData.enabled ? 'Enabled Standard' : 'Inactive Asset'}
          </div>
        </div>

        <div className="nav-vertical">
          <div className="nav-link-premium active"><Layers size={18} /> Configuration</div>
          <div className="nav-link-premium"><Activity size={18} /> Usage History</div>
          <div className="nav-link-premium"><Settings size={18} /> Global Defaults</div>
        </div>

        <div style={{ padding: '32px', marginTop: 'auto' }}>
          <button
            className="icon-utility-btn"
            style={{ width: '100%', gap: '10px' }}
            onClick={() => navigate('/currencies')}
          >
            <ArrowLeft size={18} /> Back to List
          </button>
        </div>
      </div>

      <div className="main-viewer-panel">
        <div className="viewer-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button className="icon-utility-btn" onClick={() => navigate('/currencies')}>
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, fontFamily: 'Outfit' }}>Profile Management</h3>
          </div>

          <div className="topbar-actions-group">
            <button className="icon-utility-btn" title="Share Config"><Share2 size={20} /></button>

            {permissionsLoaded && canDelete && (
              <button className="icon-utility-btn btn-danger-premium" onClick={handleDelete} title="Delete Asset">
                <Trash2 size={20} />
              </button>
            )}

            <div style={{ width: '1px', height: '24px', background: '#e2e8f0', margin: '0 8px' }}></div>

            {permissionsLoaded && canWrite && (
              <button className="primary-save-btn" onClick={handleUpdate} disabled={saving}>
                <Save size={18} />
                {saving ? "Saving Changes..." : "Update Currency"}
              </button>
            )}
          </div>
        </div>

        <div className="content-scrollable">
          <div className="details-grid-wrapper">
            <div className="info-glass-panel" style={{ gridColumn: 'span 2' }}>
              <div className="panel-heading-premium">
                <Globe size={20} color="#4361ee" />
                Regional Standards
              </div>
              <div className="panel-body-premium">
                <div className="data-point-grid">
                  <div className="data-entry-block">
                    <span className="entry-label">Currency Name</span>
                    <input
                      className="premium-input-field"
                      value={formData.currency_name}
                      onChange={e => handleChange("currency_name", e.target.value)}
                      disabled={!canWrite} // ? ADD THIS
                      style={{ background: !canWrite ? '#f8fafc' : 'white', cursor: !canWrite ? 'not-allowed' : 'text' }}
                    />
                  </div>
                  <div className="data-entry-block">
                    <span className="entry-label">Operation Mode</span>
                    <label className="switch-control">
                      <input
                        type="checkbox"
                        checked={formData.enabled}
                        onChange={e => handleChange("enabled", e.target.checked)}
                        disabled={!canWrite} // ? ADD THIS
                      />
                      <span>Active Status</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="info-glass-panel">
              <div className="panel-heading-premium">
                <TrendingUp size={20} color="#10b981" />
                Fractional Logic
              </div>
              <div className="panel-body-premium">
                <div className="data-entry-block" style={{ marginBottom: '24px' }}>
                  <span className="entry-label">Fraction Denomination</span>
                  <input
                    className="premium-input-field"
                    value={formData.fraction || ""}
                    onChange={e => handleChange("fraction", e.target.value)}
                    disabled={!canWrite} // ? ADD THIS
                  />
                </div>
                <div className="data-point-grid">
                  <div className="data-entry-block">
                    <span className="entry-label">Units per Base</span>
                    <input
                      type="number"
                      className="premium-input-field"
                      value={formData.fraction_units || ""}
                      onChange={e => handleChange("fraction_units", e.target.value)}
                    />
                  </div>
                  <div className="data-entry-block">
                    <span className="entry-label">Smallest Coin</span>
                    <input
                      type="number"
                      step="0.01"
                      className="premium-input-field"
                      value={formData.smallest_fraction_value || ""}
                      onChange={e => handleChange("smallest_fraction_value", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="info-glass-panel">
              <div className="panel-heading-premium">
                <Layout size={20} color="#f59e0b" />
                Visual Presentation
              </div>
              <div className="panel-body-premium">
                <div className="data-point-grid" style={{ marginBottom: '24px' }}>
                  <div className="data-entry-block">
                    <span className="entry-label">Symbol</span>
                    <input
                      className="premium-input-field"
                      value={formData.symbol || ""}
                      onChange={e => handleChange("symbol", e.target.value)}
                    />
                  </div>
                  <div className="data-entry-block">
                    <span className="entry-label">Symbol Alignment</span>
                    <label className="switch-control">
                      <input
                        type="checkbox"
                        checked={formData.symbol_on_right}
                        onChange={e => handleChange("symbol_on_right", e.target.checked)}
                        disabled={!canWrite} // ? ADD THIS
                      />
                      <span>Right Aligned</span>
                    </label>
                  </div>
                </div>
                <div className="data-entry-block">
                  <span className="entry-label">Number Format</span>
                  <select
                    className="premium-input-field"
                    value={formData.number_format || "#,###.##"}
                    onChange={e => handleChange("number_format", e.target.value)}
                    disabled={!canWrite} // ? ADD THIS
                  >
                    <option value="#,###.##">#,###.##</option>
                    <option value="#,##,###.##">#,##,###.##</option>
                    <option value="#.###,##">#.###,##</option>
                    <option value="# ###.##"># ###.##</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="info-glass-panel" style={{ gridColumn: 'span 2' }}>
              <div className="panel-heading-premium">
                <Settings size={20} color="#64748b" />
                System Integration
              </div>
              <div className="panel-body-premium">
                <div className="data-point-grid">
                  <div className="data-entry-block">
                    <span className="entry-label">Internal Identifier</span>
                    <div style={{ fontFamily: 'monospace', padding: '12px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px' }}>
                      {formData.id}
                    </div>
                  </div>
                  <div className="data-entry-block">
                    <span className="entry-label">Asset Lifecycle</span>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '8px', height: '48px' }}>
                      <Clock size={16} /> Modified: {new Date().toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


