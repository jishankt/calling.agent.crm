import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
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

// Import your Country sub-form modal
import CountryCreateForm from "../country/CountryCreateForm";

// -- Searchable Dropdown Sub-Component --
function AdvancedSearchableDropdown({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAdvancedSearch,
  loading = false,
}) {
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

  const displayValue = searchTerm || value || "";

  const filteredOptions = !searchTerm.trim()
    ? options.slice(0, 20)
    : options.filter(opt => opt.toLowerCase().includes(searchTerm.toLowerCase())).slice(0, 20);

  return (
    <div className="searchable-wrapper" ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      <input
        ref={inputRef}
        type="text"
        className="state-input"
        value={displayValue}
        onClick={() => !loading && setIsOpen(true)}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setIsOpen(true);
          if (e.target.value === "") onChange("");
        }}
        placeholder={loading ? `Loading ${entityName}...` : placeholder}
        disabled={loading}
      />
      {isOpen && !loading && (
        // Inside AdvancedSearchableDropdown component
        <div className="dropdown-list" style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: '#fff',
          border: '1.5px solid #dee2e6',
          borderRadius: '12px',
          marginTop: '4px',
          maxHeight: '250px',
          overflowY: 'auto',
          zIndex: 9999,
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.2)', // Larger shadow to stand out
        }}>
          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, idx) => (
                <div
                  key={idx}
                  className="dropdown-item"
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                  style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f3f5", fontSize: "14px" }}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div style={{ padding: "10px 16px", color: "#868e96", fontStyle: "italic" }}>No results found</div>
            )}
          </div>
          <div style={{ height: "1px", background: "#e9ecef", margin: "8px 0" }} />
          <div
            className="dropdown-item"
            style={{ color: "#0e8a66", fontWeight: 600, cursor: "pointer", padding: "10px 16px", fontSize: "14px" }}
            onClick={() => {
              if (onCreateNew) onCreateNew();
              setIsOpen(false);
              setSearchTerm("");
            }}
          >
            + Create {getDoctypeAlias('New')} {entityName}
          </div>
          <div
            className="dropdown-item"
            style={{ color: "#6b7280", fontWeight: 500, borderTop: "1px solid #e9ecef", cursor: "pointer", padding: "10px 16px", fontSize: "14px" }}
            onClick={() => {
              if (onAdvancedSearch) onAdvancedSearch();
              setIsOpen(false);
              setSearchTerm("");
            }}
          >
            🔍 Advanced Search
          </div>
        </div>
      )}
    </div>
  );
}

// -- Advanced Search Modal Sub-Component --
function AdvancedSearchModal({ title, options, onSelect, onClose }) {
  const [pattern, setPattern] = useState("");

  const filtered = (options || []).filter(opt => {
    if (!pattern.trim()) return true;
    const p = pattern.toLowerCase();
    const clean = p.replace(/%/g, "");
    const isStart = p.startsWith("%");
    const isEnd = p.endsWith("%");
    const s = opt.toString().toLowerCase();
    if (isStart && isEnd) return s.includes(clean);
    if (isStart) return s.endsWith(clean);
    if (isEnd) return s.startsWith(clean);
    return s.includes(clean);
  });

  return (
    <div className="state-overlay" style={{ zIndex: 1200 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white", borderRadius: "20px", width: "500px", maxWidth: "90vw",
        maxHeight: "80vh", overflow: "hidden", display: "flex", flexDirection: "column",
        boxShadow: "0 25px 50px rgba(0,0,0,0.25)", fontFamily: "'DM Sans', sans-serif"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #e2e8f0" }}>
          <h4 style={{ margin: 0, fontFamily: "Sora, sans-serif", fontSize: "16px", fontWeight: 600 }}>Advanced Search — {title}</h4>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer", color: "#64748b" }}>—</button>
        </div>
        <div style={{ padding: "24px", flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ marginBottom: "16px" }}>
            <input
              autoFocus
              type="text"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Use % for wildcards (e.g. United%, %Island)"
              style={{ width: "100%", height: "42px", padding: "0 14px", border: "1.5px solid #e2e8f0", borderRadius: "10px", outline: "none" }}
            />
          </div>
          <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "10px", marginBottom: "16px" }}>
            {filtered.length > 0 ? (
              filtered.map(opt => (
                <div
                  key={opt}
                  onClick={() => { onSelect(opt); onClose(); }}
                  style={{ padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9", fontSize: "14px" }}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div style={{ padding: "40px", textAlign: "center", color: "#9ca3af" }}>No results found</div>
            )}
          </div>
          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
            <button onClick={onClose} className="state-btn state-btn-secondary" style={{ height: "38px", padding: "0 16px" }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// -- Main Component --
export default function StateCreatePage({ isOpen, onClose, onSuccess, isEditing, initialData, defaultCountry }) {
  const navigate = useNavigate();
  const [stateName, setStateName] = useState(initialData?.state_name || "");
  const [selectedCountryName, setSelectedCountryName] = useState("");
  const [countriesRaw, setCountriesRaw] = useState([]);
  const [saving, setSaving] = useState(false);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [error, setError] = useState("");

  // Sub-modal visibility states
  const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStateName(initialData?.state_name || "");
      setError("");
      fetchCountries();
    }
  }, [isOpen, initialData]);

  // Sync initial data mapping once raw database items are resolved
  useEffect(() => {
    if (countriesRaw.length > 0) {
      if (initialData?.country_id) {
        const found = countriesRaw.find(c => c.id === initialData.country_id);
        if (found) setSelectedCountryName(found.country_name);
      } else if (defaultCountry) {
        setSelectedCountryName(defaultCountry);
      } else {
        setSelectedCountryName("");
      }
    }
  }, [countriesRaw, initialData, defaultCountry]);

  const fetchCountries = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCountriesRaw(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCountriesLoading(false);
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();

    // Map your human-readable country name string back to the numeric ID payload requirement
    const targetCountry = countriesRaw.find(c => c.country_name === selectedCountryName);

    if (!stateName.trim() || !targetCountry) {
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
          country_id: parseInt(targetCountry.id, 10),
        }),
      });

      if (response.ok) {
        const saved = await response.json();
        if (onSuccess) onSuccess(saved.state_name || stateName);
        else navigate("/states");
        handleClose();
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
    setSelectedCountryName("");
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

        /* body */
.state-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 32px;
  display: flex;
  align-items: flex-start; 
  justify-content: center;
  min-height: 500px;       
}

.state-container {
  max-width: 700px;
  width: 100%;
  margin: 40px auto;
  padding-bottom: 200px; 
}

        /* Cards */
.state-card {
  background: #fff;
  border: 1px solid #e4e2f0;
  border-radius: 20px;
  /* overflow: hidden; */ /* ? REMOVE THIS LINE */
  overflow: visible;      /* ? ADD THIS LINE */
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  position: relative;     /* Ensures z-index context */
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
  overflow: visible;     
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

        .state-input {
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

        .state-input:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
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

        .state-spinner {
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
                <span className="state-subtitle">— Define geographic boundaries</span>
              </h2>
            </div>
            <button className="state-close" onClick={handleClose}>—</button>
          </div>

          {/* body */}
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

                    {/* Integrated custom searchable wrapper dropdown */}
                    <AdvancedSearchableDropdown
                      options={countriesRaw.map(c => c.country_name)}
                      value={selectedCountryName}
                      onChange={(val) => setSelectedCountryName(val)}
                      placeholder="Search or choose a country..."
                      entityName="Country"
                      loading={countriesLoading}
                      onCreateNew={() => setShowCreateCountryModal(true)}
                      onAdvancedSearch={() => setShowAdvancedSearch(true)}
                    />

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

      {/* -- Country Inline Form Submodal -- */}
      {showCreateCountryModal && (
        <CountryCreateForm
          isOpen={showCreateCountryModal}
          onClose={() => setShowCreateCountryModal(false)}
          onSuccess={async (newCountry) => {
            await fetchCountries();
            const name = typeof newCountry === "string" ? newCountry : newCountry?.country_name;
            if (name) setSelectedCountryName(name);
            setShowCreateCountryModal(false);
          }}
        />
      )}

      {/* -- Country Pattern-Matching Advanced Search Modal -- */}
      {showAdvancedSearch && (
        <AdvancedSearchModal
          title="Country"
          options={countriesRaw.map(c => c.country_name)}
          onSelect={(val) => setSelectedCountryName(val)}
          onClose={() => setShowAdvancedSearch(false)}
        />
      )}
    </>
  );
}


