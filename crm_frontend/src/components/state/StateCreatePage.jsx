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

export default function StateCreatePage({ isOpen, onClose, onSuccess, isEditing, initialData }) {
  const navigate = useNavigate();
  const [stateName, setStateName] = useState(initialData?.state_name || "");
  const [countryId, setCountryId] = useState(initialData?.country_id || "");
  const [countries, setCountries] = useState([]);
  const [saving, setSaving] = useState(false);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setStateName(initialData?.state_name || "");
      setCountryId(initialData?.country_id || "");
      setError("");
      fetchCountries();
    }
  }, [isOpen, initialData]);

  const fetchCountries = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) setCountries(await response.json());
    } catch (err) { console.error(err); }
    finally { setCountriesLoading(false); }
  };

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
      const url = isEditing ? `${API_BASE_URL}/states/${initialData.id}` : `${API_BASE_URL}/states`;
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

      // AFTER
      if (response.ok) {
        const saved = await response.json();
        if (onSuccess) onSuccess(saved.state_name || stateName);
        else navigate("/states");
        onClose();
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

  const handleClose = () => {
    setStateName("");
    setCountryId("");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .state-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .state-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: stateSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes stateSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .state-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .state-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .state-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .state-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .state-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .state-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .state-close {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f5f4fb;
          border: 1px solid #e4e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 20px;
          color: #7a788e;
          transition: all 0.15s;
        }

        .state-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* Body */
        .state-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 32px;
          scroll-behavior: smooth;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .state-body::-webkit-scrollbar {
          width: 6px;
        }
        .state-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .state-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Container */
        .state-container {
          max-width: 700px;
          width: 100%;
          margin: 40px auto;
        }

        /* Cards */
        .state-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .state-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .state-card-number {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .state-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .state-card-body {
          padding: 28px;
        }

        /* Form elements */
        .state-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 24px;
        }

        .state-label {
          font-size: 12px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .state-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .state-input,
        .state-select {
          height: 48px;
          padding: 0 16px;
          border: 1.5px solid #e4e2f0;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .state-input:focus,
        .state-select:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .state-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 38px;
          cursor: pointer;
        }

        .state-hint {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 4px;
        }

        /* Error banner */
        .state-error {
          background: #fdecea;
          border-left: 4px solid #e74c3c;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .state-error-icon {
          color: #e74c3c;
          flex-shrink: 0;
        }

        .state-error-text {
          font-size: 13px;
          color: #b02020;
          font-weight: 500;
        }

        /* Info card */
        .state-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .state-info-body {
          padding: 24px 28px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: linear-gradient(135deg, #faf9fd 0%, #fff 100%);
        }

        .state-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .state-info-text {
          font-size: 14px;
          color: #6b6884;
          line-height: 1.6;
        }

        .state-info-text strong {
          color: #1c1b2e;
          font-weight: 600;
        }

        /* Footer */
        .state-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .state-btn {
          height: 48px;
          padding: 0 32px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .state-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .state-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .state-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .state-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .state-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .state-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .state-header {
            padding: 0 20px;
          }
          .state-body {
            padding: 0 20px;
          }
          .state-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .state-btn {
            width: 100%;
            justify-content: center;
          }
          .state-container {
            margin: 20px auto;
          }
          .state-card-body {
            padding: 24px 20px;
          }
          .state-info-body {
            padding: 20px;
          }
        }
      `}</style>

      <div className="state-overlay" onClick={handleClose}>
        <div className="state-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="state-header">
            <div className="state-header-left">
              <div className="state-header-icon">
                <MapPin size={18} />
              </div>
              <h2 className="state-title">
                {isEditing ? "Modify Jurisdiction" : "Establish New State"}
                <span className="state-subtitle">· Define geographic boundaries</span>
              </h2>
            </div>
            <button className="state-close" onClick={handleClose}>×</button>
          </div>

          {/* Body */}
          <div className="state-body">
            <div className="state-container">
              {/* Error Banner */}
              {error && (
                <div className="state-error">
                  <div className="state-error-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="state-error-text">{error}</div>
                </div>
              )}

              {/* Card 1: Administrative Specifications */}
              <div className="state-card">
                <div className="state-card-header">
                  <div className="state-card-number">1</div>
                  <div className="state-card-title">Administrative Specifications</div>
                </div>
                <div className="state-card-body">
                  <div className="state-group">
                    <label className="state-label state-label-required">Sovereign Country</label>
                    <select
                      className="state-select"
                      value={countryId}
                      onChange={(e) => setCountryId(e.target.value)}
                      required
                    >
                      <option value="">{countriesLoading ? "Loading countries..." : "Select Country..."}</option>
                      {countries.map(c => <option key={c.id} value={c.id}>{c.country_name}</option>)}
                    </select>
                    <div className="state-hint">Select the parent country for this jurisdiction</div>
                  </div>

                  <div className="state-group">
                    <label className="state-label state-label-required">Jurisdiction Name</label>
                    <input
                      type="text"
                      className="state-input"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="e.g., California, Karnataka, Bavaria"
                      autoFocus
                    />
                    <div className="state-hint">State, province, or regional division name</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Information */}
              <div className="state-info-card">
                <div className="state-info-body">
                  <div className="state-info-icon">
                    <Zap size={20} />
                  </div>
                  <div className="state-info-text">
                    <strong>System Tip</strong><br />
                    Accurate geographic data ensures precise territory management and regional sales performance tracking. These jurisdictions will be available for address selection across all modules.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="state-footer">
            <button
              type="button"
              className="state-btn state-btn-secondary"
              onClick={handleClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="state-btn state-btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="state-spinner"></div>
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  {isEditing ? "Update State" : "Create State"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}