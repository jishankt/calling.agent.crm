import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
  Zap,
  Info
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
        className="territory-input"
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
                style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '14px', borderBottom: '1px solid #f0eef8' }}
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

export default function NewTerritoryPage({ isOpen, onClose, onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo;
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [territoryName, setTerritoryName] = useState("");
  const [parentTerritory, setParentTerritory] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [manager, setManager] = useState("");
  const [country, setCountry] = useState("");
  const [targets, setTargets] = useState([{ item_group: "", fiscal_year: new Date().getFullYear().toString(), target_qty: 0, target_amount: 0 }]);
  const [allTerritories, setAllTerritories] = useState([]);
  
  const [countryOptions, setCountryOptions] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchTerritories();
      fetchCountries();
    }
  }, [isOpen]);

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

  const fetchTerritories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, {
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
    if (!country) {
      setError("Country is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          territory_name: territoryName,
          parent_territory: parentTerritory || null,
          country: country || null,
          is_group: isGroup,
          territory_manager: manager || null,
          targets: targets
        }),
      });

      if (response.ok) {
        const saved = await response.json();
        if (onSuccess) {
          onSuccess(saved.territory_name || territoryName);
        }
        alert("Territory Created Successfully!");
        if (onClose) {
          onClose();
        } else {
          sessionStorage.setItem('newlyCreatedTerritoryId', saved.id || '');
          sessionStorage.setItem('newlyCreatedTerritoryName', saved.territory_name || territoryName);
          navigate(returnTo || '/territories');
        }
      } else {
        const errData = await response.json();
        throw new Error(errData.detail || "Database collision");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTerritoryName("");
    setParentTerritory("");
    setCountry("");
    setIsGroup(false);
    setManager("");
    setTargets([{ item_group: "", fiscal_year: new Date().getFullYear().toString(), target_qty: 0, target_amount: 0 }]);
    setError("");
    if (onClose) {
      onClose();
    } else {
      navigate(returnTo || -1);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .territory-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .territory-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: territorySlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes territorySlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .territory-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .territory-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .territory-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .territory-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .territory-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .territory-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .territory-close {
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

        .territory-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body */
        .territory-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .territory-body::-webkit-scrollbar {
          width: 6px;
        }
        .territory-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .territory-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Container */
        .territory-container {
          max-width: 100%;
          margin: 0 auto;
        }

        /* Cards */
        .territory-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .territory-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .territory-card-number {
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

        .territory-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .territory-card-body {
          padding: 28px;
        }

        /* Form elements */
        .territory-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .territory-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .territory-group-full {
          grid-column: span 2;
        }

        .territory-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .territory-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .territory-input,
        .territory-select {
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

        .territory-input:focus,
        .territory-select:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .territory-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 38px;
          cursor: pointer;
        }

        /* Toggle */
        .territory-toggle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          padding: 14px 20px;
          border-radius: 12px;
          border: 1.5px solid #e4e2f0;
          background: #faf9fd;
          transition: all 0.15s;
        }

        .territory-toggle:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .territory-toggle.active {
          background: #e8f5f0;
          border-color: #0e8a66;
        }

        .territory-toggle-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .territory-toggle-text {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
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

        /* Error banner */
        .territory-error {
          background: #fdecea;
          border-left: 4px solid #e74c3c;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        /* Footer */
        .territory-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .territory-btn {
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

        .territory-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .territory-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .territory-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .territory-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .territory-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .territory-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Responsive */
        @media (max-width: 768px) {
          .territory-header {
            padding: 0 20px;
          }
          .territory-body {
            padding: 20px;
          }
          .territory-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .territory-btn {
            width: 100%;
            justify-content: center;
          }
          .territory-grid {
            grid-template-columns: 1fr;
          }
          .territory-group-full {
            grid-column: span 1;
          }
          .territory-target-row {
            grid-template-columns: 1fr;
            gap: 10px;
          }
          .territory-remove-btn {
            justify-self: flex-end;
          }
        }
      `}</style>

      <div className="territory-overlay" onClick={handleClose}>
        <div className="territory-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="territory-header">
            <div className="territory-header-left">
              <div className="territory-header-icon">
                <MapPin size={18} />
              </div>
              <h2 className="territory-title">
                Establish New Territory
                <span className="territory-subtitle">— Define geographic segments</span>
              </h2>
            </div>
            <button className="territory-close" onClick={handleClose}>—</button>
          </div>

          {/* body */}
          <div className="territory-body">
            <div className="territory-container">
              {/* Error Banner */}
              {error && (
                <div className="territory-error">
                  <ShieldCheck size={18} color="#e74c3c" />
                  <span style={{ fontSize: '13px', color: '#b02020', fontWeight: 500 }}>{error}</span>
                </div>
              )}

              {/* Card 1: Primary Specifications */}
              <div className="territory-card">
                <div className="territory-card-header">
                  <div className="territory-card-number">1</div>
                  <div className="territory-card-title">Primary Specifications</div>
                </div>
                <div className="territory-card-body">
                  <div className="territory-grid">
                    <div className="territory-group">
                      <label className="territory-label territory-label-required">Territory Identifier</label>
                      <input
                        type="text"
                        className="territory-input"
                        value={territoryName}
                        onChange={(e) => setTerritoryName(e.target.value)}
                        placeholder="e.g., North America, Western Europe"
                        autoFocus
                      />
                    </div>
                    <div className="territory-group">
                      <label className="territory-label territory-label-required">Country</label>
                      <SearchableDropdown
                        options={countryOptions}
                        value={country}
                        onChange={(val) => setCountry(val)}
                        placeholder="Select Country..."
                        loading={countriesLoading}
                      />
                    </div>
                    <div className="territory-group">
                      <label className="territory-label">Territory Manager</label>
                      <input
                        type="text"
                        className="territory-input"
                        value={manager}
                        onChange={(e) => setManager(e.target.value)}
                        placeholder="Employee Name / Email"
                      />
                    </div>
                    <div className="territory-group">
                      <label className="territory-label">Parent Hierarchy</label>
                      <select className="territory-select" value={parentTerritory} onChange={(e) => setParentTerritory(e.target.value)}>
                        <option value="">Top Level (Global)</option>
                        {(country ? allTerritories.filter(t => t.country === country) : allTerritories).map(t => <option key={t.id} value={t.territory_name}>{t.territory_name}</option>)}
                      </select>
                    </div>
                  

                  </div>
                </div>
              </div>

              {/* Card 2: Territory Targets */}
              <div className="territory-card">
                <div className="territory-card-header">
                  <div className="territory-card-number">2</div>
                  <div className="territory-card-title">Territory Targets</div>
                </div>
                <div className="territory-card-body">
                  <div className="territory-targets-header">
                    <div className="territory-hint" style={{ fontSize: '11px', color: '#9b98b8' }}>Define sales targets for this territory</div>
                    <button type="button" className="territory-add-btn" onClick={addTarget}>
                      <Plus size={14} /> Add Target Row
                    </button>
                  </div>

                  {targets.length > 0 ? (
                    targets.map((target, idx) => (
                      <div key={idx} className="territory-target-row">
                        <div>
                          <label className="territory-label" style={{ fontSize: '10px' }}>Item Group</label>
                          <input
                            className="territory-target-input"
                            value={target.item_group}
                            onChange={(e) => handleTargetChange(idx, 'item_group', e.target.value)}
                            placeholder="e.g., Software"
                          />
                        </div>
                        <div>
                          <label className="territory-label" style={{ fontSize: '10px' }}>Fiscal Year</label>
                          <input
                            className="territory-target-input"
                            value={target.fiscal_year}
                            onChange={(e) => handleTargetChange(idx, 'fiscal_year', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="territory-label" style={{ fontSize: '10px' }}>Qty Target</label>
                          <input
                            type="number"
                            className="territory-target-input"
                            value={target.target_qty}
                            onChange={(e) => handleTargetChange(idx, 'target_qty', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="territory-label" style={{ fontSize: '10px' }}>Amount (Val)</label>
                          <input
                            type="number"
                            className="territory-target-input"
                            value={target.target_amount}
                            onChange={(e) => handleTargetChange(idx, 'target_amount', e.target.value)}
                          />
                        </div>
                        <button type="button" className="territory-remove-btn" onClick={() => removeTarget(idx)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="territory-empty-targets">
                      <Zap size={32} color="#c0bde0" style={{ marginBottom: '12px' }} />
                      <p style={{ color: '#9b98b8', fontSize: '13px', fontWeight: 500 }}>No performance targets established for this territory.</p>
                      <p style={{ color: '#b5b3c8', fontSize: '11px', marginTop: '8px' }}>Click "Add Target Row" to set goals</p>
                    </div>
                  )}
                </div>
              </div>


            </div>
          </div>

          {/* Footer */}
          <div className="territory-footer">
            <button type="button" className="territory-btn territory-btn-secondary" onClick={handleClose}>
              Cancel
            </button>
            <button type="button" className="territory-btn territory-btn-primary" onClick={handleSave} disabled={loading}>
              {loading ? (
                <>
                  <div className="territory-spinner"></div>
                  Establishing...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Confirm & Establish
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}


