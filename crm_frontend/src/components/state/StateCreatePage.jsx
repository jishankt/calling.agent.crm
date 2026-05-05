import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  MapPin, 
  X, 
  CheckCircle2, 
  Globe, 
  Info, 
  ShieldCheck,
  Zap,
  ChevronLeft
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function StateCreatePage({ onSuccess, onCancel, isEditing, initialData }) {
  const navigate = useNavigate();
  const [stateName, setStateName] = useState(initialData?.state_name || "");
  const [countryId, setCountryId] = useState(initialData?.country_id || "");
  const [countries, setCountries] = useState([]);
  const [saving, setSaving] = useState(false);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${API_BASE_URL}/api/countries`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) setCountries(await response.json());
      } catch (err) { console.error(err); }
      finally { setCountriesLoading(false); }
    };
    fetchCountries();
  }, []);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!stateName.trim() || !countryId) {
      setError("Incomplete jurisdiction details");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const url = isEditing ? `${API_BASE_URL}/api/states/${initialData.id}` : `${API_BASE_URL}/api/states`;
      const method = isEditing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          state_name: stateName.trim(),
          country_id: parseInt(countryId, 10),
        }),
      });

      if (response.ok) {
        if (onSuccess) onSuccess();
        else navigate(-1);
      } else {
        const errData = await response.json();
        throw new Error(errData.detail || "Database collision");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelAction = () => {
    if (onCancel) onCancel();
    else navigate(-1);
  };

  return (
    <div className="state-registration-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .state-registration-page {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: #f8fafc;
          padding: 48px 40px;
          font-family: 'Inter', sans-serif;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          z-index: 2000;
          overflow-y: auto;
        }

        .form-container-max {
          width: 100%;
          max-width: 600px;
        }

        .header-dismiss-link {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #64748b;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 32px;
          transition: all 0.2s;
          width: fit-content;
        }

        .header-dismiss-link:hover { color: #e11d48; transform: translateX(-4px); }

        .premium-form-header { margin-bottom: 40px; }

        .premium-form-header h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1px;
        }

        .premium-form-header p {
          color: #64748b;
          font-size: 16px;
          margin-top: 8px;
          font-weight: 500;
        }

        .registration-glass-card {
          background: white;
          border-radius: 28px;
          border: 1px solid #e2e8f0;
          padding: 40px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .registration-section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .input-form-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 32px;
        }

        .input-form-group label {
          font-size: 13px;
          font-weight: 700;
          color: #475569;
          letter-spacing: 0.02em;
        }

        .premium-form-input {
          height: 56px;
          padding: 0 20px;
          border-radius: 16px;
          border: 1.5px solid #e2e8f0;
          font-size: 15px;
          font-weight: 600;
          color: #1e293b;
          outline: none;
          transition: all 0.2s;
          background: #fcfcfd;
        }

        .premium-form-input:focus {
          border-color: #4361ee;
          background: white;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }

        .error-banner-p {
          background: #fff1f2;
          color: #e11d48;
          padding: 16px;
          border-radius: 16px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid #fecdd3;
        }

        .form-info-tip {
          display: flex;
          gap: 16px;
          padding: 20px;
          background: #f0f9ff;
          border-radius: 18px;
          border: 1px solid #e0f2fe;
          margin-bottom: 32px;
        }

        .tip-content h4 {
          margin: 0 0 4px 0;
          font-size: 14px;
          font-weight: 700;
          color: #0369a1;
        }

        .tip-content p {
          margin: 0;
          font-size: 13px;
          color: #0c4a6e;
          line-height: 1.5;
        }

        .form-footer-buttons {
          display: flex;
          gap: 16px;
        }

        .registration-btn-base {
          height: 56px;
          padding: 0 32px;
          border-radius: 18px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          flex: 1;
          border: none;
        }

        .registration-cancel-btn {
          background: white;
          border: 1.5px solid #e2e8f0;
          color: #64748b;
        }

        .registration-cancel-btn:hover { background: #f1f5f9; color: #1e293b; border-color: #cbd5e1; }

        .registration-save-btn {
          background: #4361ee;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .registration-save-btn:hover:not(:disabled) {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .registration-save-btn:disabled { background: #94a3b8; box-shadow: none; cursor: not-allowed; }

        .spinner-icon-small {
          width: 20px; height: 20px; border: 3px solid rgba(255,255,255,0.3); border-top-color: white;
          border-radius: 50%; animation: spin-reg 0.8s linear infinite;
        }
        @keyframes spin-reg { to { transform: rotate(360deg); } }
      `}</style>

      <div className="form-container-max">
        <div className="header-dismiss-link" onClick={handleCancelAction}>
          <X size={20} />
          <span>Discard Changes</span>
        </div>

        <div className="premium-form-header">
          <h1>{isEditing ? "Modify Jurisdiction" : "Establish New State"}</h1>
          <p>Define geographic and administrative boundaries for your CRM intelligence</p>
        </div>

        <div className="registration-glass-card">
          <div className="registration-section-title">
            <MapPin size={20} color="#4361ee" />
            <span>Administrative Specifications</span>
          </div>

          <form onSubmit={handleSave}>
            {error && (
              <div className="error-banner-p">
                <ShieldCheck size={20} />
                {error}
              </div>
            )}

            <div className="input-form-group">
              <label>Sovereign Country *</label>
              <select
                className="premium-form-input"
                value={countryId}
                onChange={(e) => setCountryId(e.target.value)}
                required
              >
                <option value="">{countriesLoading ? "Loading countries..." : "Select Country..."}</option>
                {countries.map(c => <option key={c.id} value={c.id}>{c.country_name}</option>)}
              </select>
            </div>

            <div className="input-form-group">
              <label>Jurisdiction Name (State/Province) *</label>
              <input
                type="text"
                className="premium-form-input"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g. California, Karnataka, Bavaria"
                autoFocus
                required
              />
            </div>

            <div className="form-info-tip">
              <Zap size={24} color="#0ea5e9" style={{ flexShrink: 0 }} />
              <div className="tip-content">
                <h4>System Tip</h4>
                <p>
                  Accurate geographic data ensures precise territory management and regional sales performance tracking.
                </p>
              </div>
            </div>

            <div className="form-footer-buttons">
              <button
                type="button"
                className="registration-btn-base registration-cancel-btn"
                onClick={handleCancelAction}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="registration-btn-base registration-save-btn" 
                disabled={saving}
              >
                {saving ? (
                  <>
                    <div className="spinner-icon-small"></div>
                    Establishing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={20} />
                    Confirm & Save
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}