import "../../styles/clp-theme.css";
import { fetchAndCacheCurrencies } from "../../utils/currencyUtils";
import SearchableSelect from "../common/SearchableSelect";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Coins,
  TrendingUp,
  Layout,
  AlertCircle,
  ChevronRight,
  CheckCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";

export default function CurrencyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [formData, setFormData] = useState(null);
  const [originalData, setOriginalData] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoCacheBust, setLogoCacheBust] = useState(Date.now());
  const [countries, setCountries] = useState([]);
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    fetch(`${API_BASE_URL}/countries`, { headers })
      .then(r => (r.ok ? r.json() : []))
      .then(data => {
        const list = Array.isArray(data) ? data : data.countries || data.data || [];
        setCountries(list.map(c => c.country_name || c.name).filter(Boolean));
      })
      .catch(() => { });
    fetch(`${API_BASE_URL}/accounts/?disabled=false&limit=500`, { headers })
      .then(r => (r.ok ? r.json() : []))
      .then(data => {
        const list = Array.isArray(data) ? data : data.accounts || data.data || [];
        setAccounts(list.map(a => a.account_name || a.name).filter(Boolean));
      })
      .catch(() => { });
  }, []);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.type !== "image/png" || !file.name.toLowerCase().endsWith(".png")) {
      setError("Only PNG (.png) files are allowed for Currency Symbol Logo.");
      return;
    }
    if (file.size > 500 * 1024) {
      setError("PNG logo must be 500 KB or smaller.");
      return;
    }
    setLogoUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${API_BASE_URL}/currencies/${id}/symbol-logo`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (res.ok) {
        const updated = await res.json();
        setFormData(updated);
        setOriginalData(updated);
        setLogoCacheBust(Date.now());
        fetchAndCacheCurrencies(token);
        setSuccessMsg("Currency symbol logo uploaded");
        setTimeout(() => setSuccessMsg(""), 3000);
      } else {
        const err = await res.json().catch(() => ({}));
        setError(err.detail || "Failed to upload PNG logo");
      }
    } catch {
      setError("Network error while uploading PNG logo");
    } finally {
      setLogoUploading(false);
    }
  };

  const handleLogoRemove = async () => {
    setLogoUploading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/currencies/${id}/symbol-logo`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const updated = await res.json();
        setFormData(updated);
        setOriginalData(updated);
        fetchAndCacheCurrencies(token);
      }
    } catch {
      setError("Failed to remove PNG logo");
    } finally {
      setLogoUploading(false);
    }
  };
  const [forexStatus, setForexStatus] = useState({ loading: false, connected: null, message: "" });

  const fetchLiveRate = async () => {
    const trimmed = (formData.currency_name || "").trim().toUpperCase();
    if (!trimmed) return;
    setForexStatus({ loading: true, connected: null, message: "Fetching live Forex rate..." });
    try {
      const res = await fetch(`${API_BASE_URL}/forex/rate?currency=${encodeURIComponent(trimmed)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        if (data.api_connected && data.rate != null) {
          setFormData(prev => ({
            ...prev,
            exchange_rate: data.rate,
            rate_source: "Forex API",
            last_rate_sync: data.last_sync || new Date().toISOString()
          }));
          setIsDirty(true);
          setForexStatus({ loading: false, connected: true, message: `Live rate synced (${data.base_currency} base)` });
        } else {
          setForexStatus({ loading: false, connected: false, message: "Forex API disconnected — enter conversion rate manually." });
        }
      } else {
        setForexStatus({ loading: false, connected: false, message: "Forex API unavailable — enter conversion rate manually." });
      }
    } catch {
      setForexStatus({ loading: false, connected: false, message: "Forex API unavailable — enter conversion rate manually." });
    }
  };
  const [canWrite, setCanWrite] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const [expandedSections, setExpandedSections] = useState({
    core: false,
    fraction: false,
    formatting: false
  });

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    fetchCurrencyDetails();
  }, [id]);

  useEffect(() => {
    const checkPermissions = async () => {
      if (!token) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "Currency");
        setCanWrite(perm?.can_write || false);
      } catch (err) {
        console.error("Permission check failed:", err);
      } finally {
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, [token]);

  const handleGoBack = () => {
    if (sessionStorage.getItem('navigatingFromCompanyModal') === 'true') {
      navigate(-1);
    } else {
      navigate('/currencies');
    }
  };

  const fetchCurrencyDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const currencies = await response.json();
        const currentData = currencies.find(c => c.id.toString() === id);
        if (currentData) {
          setFormData(currentData);
          setOriginalData(currentData);
          setIsDirty(false);
        } else {
          navigate('/currencies');
        }
      } else {
        setError("Failed to fetch currency details");
      }
    } catch (err) {
      console.error(err);
      setError("Error loading currency details");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => {
      const next = { ...prev, [field]: value };
      setIsDirty(JSON.stringify(next) !== JSON.stringify(originalData));
      return next;
    });
    if (error) setError("");
  };

  const handleUpdate = async () => {
    if (!canWrite) return;
    if (!formData.currency_name?.trim()) {
      setError("Currency Name is required");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = {
        ...formData,
        currency_name: formData.currency_name.trim(),
        fraction_units: formData.fraction_units !== "" && formData.fraction_units !== null ? parseInt(formData.fraction_units, 10) : null,
        smallest_fraction_value: formData.smallest_fraction_value !== "" && formData.smallest_fraction_value !== null ? parseFloat(formData.smallest_fraction_value) : null,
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
        const updated = await response.json().catch(() => payload);
        setFormData(updated);
        setOriginalData(updated);
        setIsDirty(false);
        fetchAndCacheCurrencies(token);
        setSuccessMsg("Currency updated successfully");
        setTimeout(() => setSuccessMsg(""), 3000);
      } else {
        const err = await response.json().catch(() => ({}));
        setError(err.detail || "Failed to update currency");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while saving");
    } finally {
      setSaving(false);
    }
  };

  const toggleSummarySection = (key) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (loading || !formData) {
    return (
      <div className="pl-form-shell" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ width: 32, height: 32, border: "3px solid #cbd5e1", borderTopColor: "#2563eb", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="pl-form-shell">
      <style>{`
        .pl-form-shell {
          --pl-bg: #f4f6f9;
          --pl-header-bg: #ffffff;
          --pl-header-border: #e2e8f0;
          --pl-card-bg: #ffffff;
          --pl-card-border: #e2e8f0;
          --pl-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
          --pl-card-title-color: #0f172a;
          --pl-text: #1e293b;
          --pl-text-muted: #64748b;
          --pl-field-label: #475569;
          --pl-input-bg: #ffffff;
          --pl-input-border: #cbd5e1;
          --pl-input-text: #0f172a;
          --pl-row-hover: #f8fafc;
          min-height: 100vh;
          background: var(--pl-bg);
          color: var(--pl-text);
          display: flex;
          flex-direction: column;
          font-family: 'Inter', sans-serif;
        }
        [data-theme="dark"] .pl-form-shell {
          --pl-bg: #0b0e17;
          --pl-header-bg: #111622;
          --pl-header-border: #1e2638;
          --pl-card-bg: #151b2b;
          --pl-card-border: #222d42;
          --pl-card-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
          --pl-card-title-color: #f8fafc;
          --pl-text: #e2e8f0;
          --pl-text-muted: #94a3b8;
          --pl-field-label: #94a3b8;
          --pl-input-bg: #0f1422;
          --pl-input-border: #263044;
          --pl-input-text: #f8fafc;
          --pl-row-hover: rgba(255, 255, 255, 0.03);
        }

        .pl-header {
          height: 52px;
          min-height: 52px;
          position: sticky;
          top: 0;
          z-index: 100;
          background: var(--pl-header-bg);
          border-bottom: 1px solid var(--pl-header-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          gap: 12px;
        }
        .pl-header-left { display: flex; align-items: center; gap: 14px; min-width: 0; flex: 1 1 auto; }
        .pl-title { font-size: 14.5px; font-weight: 700; color: var(--pl-card-title-color); margin: 0; padding-right: 4px; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pl-form-shell .clp-status-pill { flex-shrink: 0; }
        .pl-form-shell .clp-status-dot { background: #10b981; }
        .pl-form-shell .clp-status-dot.not-saved { background: #f59e0b; }
        .pl-header-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

        .pl-body { flex: 1; padding: 16px 20px 32px; width: 100%; }
        .pl-layout { display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 18px; align-items: start; }
        .clp-section-stack { display: flex; flex-direction: column; gap: 14px; }
        .pl-form-shell .clp-section-card { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 10px; box-shadow: var(--pl-card-shadow); overflow: visible; }
        .pl-form-shell .clp-section-header { padding: 12px 18px; border-bottom: 1px solid var(--pl-card-border); display: flex; align-items: center; }
        .pl-form-shell .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
        .pl-form-shell .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 6px; background: rgba(37, 99, 235, 0.1); color: #2563eb; font-size: 11px; font-weight: 700; font-family: 'JetBrains Mono', monospace; }
        .pl-section-title { font-size: 13.5px; font-weight: 700; color: var(--pl-card-title-color); margin: 0; }
        .pl-form-shell .clp-section-body { padding: 18px; }
        .data-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 24px; }
        .data-item { display: flex; flex-direction: column; gap: 5px; }
        .item-label { font-size: 12px; font-weight: 600; color: var(--pl-field-label); }
        .pl-input { width: 100%; padding: 7px 10px; border: 1px solid var(--pl-input-border); border-radius: 6px; font-size: 13px; color: var(--pl-input-text); background: var(--pl-input-bg); outline: none; font-family: inherit; height: 34px; box-sizing: border-box; }
        .pl-input:focus { border-color: #2563eb; }
        .pl-input:disabled { opacity: 0.7; cursor: not-allowed; }

        .pl-summary-column { position: sticky; top: 64px; }
        .ls-panel { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 10px; box-shadow: var(--pl-card-shadow); overflow: hidden; }
        .ls-panel-head { padding: 12px 14px; border-bottom: 1px solid var(--pl-card-border); display: flex; align-items: center; justify-content: space-between; }
        .ls-panel-title-wrap { display: flex; align-items: center; gap: 8px; }
        .ls-panel-icon { width: 24px; height: 24px; border-radius: 6px; background: rgba(37, 99, 235, 0.1); color: #2563eb; display: flex; align-items: center; justify-content: center; }
        .ls-panel-heading { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--pl-card-title-color); }
        .ls-body-inner { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
        .ls-row { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 7px; border: 1px solid var(--pl-card-border); cursor: pointer; background: var(--pl-input-bg); font-size: 12px; }
        .ls-row:hover { background: var(--pl-row-hover); }
        .ls-row-left { display: flex; align-items: center; gap: 7px; font-weight: 600; color: var(--pl-card-title-color); }
        .ls-row-icon { color: #2563eb; display: flex; align-items: center; }
        .ls-row-right { display: flex; align-items: center; gap: 6px; }
        .ls-row-preview { font-size: 11.5px; color: var(--pl-text-muted); max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ls-chevron { color: var(--pl-text-muted); transition: transform 0.15s ease; }
        .ls-chevron.open { transform: rotate(90deg); }
        .ls-row-content { padding: 8px 12px; border: 1px solid var(--pl-card-border); border-top: none; border-radius: 0 0 7px 7px; margin-top: -6px; background: var(--pl-row-hover); display: flex; flex-direction: column; gap: 6px; }
        .ls-kv-line { display: flex; justify-content: space-between; gap: 8px; font-size: 11.5px; }
        .ls-k { color: var(--pl-text-muted); }
        .ls-v { color: var(--pl-text); font-weight: 600; text-align: right; }

        .ls-record-card { margin-top: 14px; background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 10px; padding: 14px; box-shadow: var(--pl-card-shadow); }
        .ls-record-heading { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--pl-card-title-color); margin-bottom: 10px; }
        .ls-delete-btn { width: 100%; height: 34px; border-radius: 7px; border: 1px solid rgba(239, 68, 68, 0.35); background: rgba(239, 68, 68, 0.08); color: #dc2626; font-size: 12.5px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .ls-delete-btn:hover { background: rgba(239, 68, 68, 0.15); }

        @media (max-width: 1024px) {
          .pl-layout { grid-template-columns: 1fr; }
          .pl-summary-column { position: static; }
        }
        @media (max-width: 640px) {
          .data-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* Sticky Header */}
      <div className="pl-header">
        <div className="pl-header-left">
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={handleGoBack}
            title="Go Back"
          >
            <div className="green-box">
              <svg className="back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="btn-label">Go Back</span>
          </button>

          <h1 className="pl-title">{formData.currency_name || "Currency Details"}</h1>
          <div className="clp-status-pill">
            <div className={`clp-status-dot ${isDirty ? "not-saved" : ""}`} />
            {isDirty ? "Not Saved" : "Saved"}
          </div>
        </div>

        <div className="pl-header-actions">
          {permissionsLoaded && canWrite && (
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleUpdate}
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Main Body */}
      <div className="pl-body">
        {error && (
          <div style={{ marginBottom: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#dc2626", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {successMsg && (
          <div style={{ marginBottom: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", color: "#059669", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <CheckCircle size={16} /> {successMsg}
          </div>
        )}

        <div className="pl-layout">
          {/* Left: Form Sections */}
          <div className="clp-section-stack">
            {/* 01: Core Identification */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <h3 className="pl-section-title">Regional Standards</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="data-grid">
                  <div className="data-item">
                    <label className="item-label">Currency Name <span style={{ color: "#ef4444" }}>*</span></label>
                    <input
                      type="text"
                      className="pl-input"
                      value={formData.currency_name || ""}
                      onChange={(e) => handleChange("currency_name", e.target.value)}
                      disabled={!canWrite}
                    />
                  </div>

                  <div className="data-item">
                    <label className="item-label">Status</label>
                    <div style={{ height: 34, display: "flex", alignItems: "center" }}>
                      <ToggleSwitch
                        id="currency-detail-enabled"
                        checked={!!formData.enabled}
                        onChange={(e) => handleChange("enabled", e.target.checked)}
                        disabled={!canWrite}
                        label={formData.enabled ? "Active" : "Inactive"}
                      />
                    </div>
                  </div>

                  <div className="data-item">
                    <label className="item-label">ISO Numeric Code</label>
                    <input
                      type="text"
                      maxLength={3}
                      className="pl-input"
                      placeholder="e.g. 784, 356, 840"
                      value={formData.iso_numeric_code || ""}
                      onChange={(e) => handleChange("iso_numeric_code", e.target.value.replace(/\D/g, "").slice(0, 3))}
                      disabled={!canWrite}
                    />
                  </div>

                  <div className="data-item">
                    <label className="item-label">Country</label>
                    <SearchableSelect
                      options={countries}
                      value={formData.country || ""}
                      onChange={(val) => handleChange("country", val)}
                      placeholder="Select country..."
                      entityName="Country"
                      isReadOnly={!canWrite}
                      disabled={!canWrite}
                      className="pl-input"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 02: Fractional Logic */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">02</div>
                  <h3 className="pl-section-title">Fractional Logic</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="data-grid">
                  <div className="data-item">
                    <label className="item-label">Fraction Denomination</label>
                    <input
                      type="text"
                      className="pl-input"
                      value={formData.fraction || ""}
                      onChange={(e) => handleChange("fraction", e.target.value)}
                      disabled={!canWrite}
                    />
                  </div>

                  <div className="data-item">
                    <label className="item-label">Units per Base</label>
                    <input
                      type="number"
                      className="pl-input"
                      value={formData.fraction_units ?? ""}
                      onChange={(e) => handleChange("fraction_units", e.target.value)}
                      disabled={!canWrite}
                    />
                  </div>

                  <div className="data-item">
                    <label className="item-label">Smallest Coin</label>
                    <input
                      type="number"
                      step="0.01"
                      className="pl-input"
                      value={formData.smallest_fraction_value ?? ""}
                      onChange={(e) => handleChange("smallest_fraction_value", e.target.value)}
                      disabled={!canWrite}
                    />
                  </div>

                  <div className="data-item">
                    <label className="item-label">Decimal Places</label>
                    <input
                      type="number"
                      min={0}
                      max={6}
                      className="pl-input"
                      placeholder="e.g. 2"
                      value={formData.decimal_places ?? ""}
                      onChange={(e) => handleChange("decimal_places", e.target.value === "" ? null : parseInt(e.target.value, 10))}
                      disabled={!canWrite}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 03: Visual Presentation */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">03</div>
                  <h3 className="pl-section-title">Visual Presentation</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="data-grid">
                  <div className="data-item">
                    <label className="item-label">Symbol</label>
                    <input
                      type="text"
                      className="pl-input"
                      value={formData.symbol || ""}
                      onChange={(e) => handleChange("symbol", e.target.value)}
                      disabled={!canWrite}
                    />
                  </div>

                  <div className="data-item">
                    <label className="item-label">Number Format</label>
                    <select
                      className="pl-input"
                      value={formData.number_format || "#,###.##"}
                      onChange={(e) => handleChange("number_format", e.target.value)}
                      disabled={!canWrite}
                    >
                      <option value="#,###.##">#,###.##</option>
                      <option value="#,##,###.##">#,##,###.##</option>
                      <option value="#.###,##">#.###,##</option>
                      <option value="# ###.##"># ###.##</option>
                    </select>
                  </div>

                  <div className="data-item">
                    <label className="item-label">Symbol Logo (PNG only)</label>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {formData.symbol_logo ? (
                        <img
                          src={`${API_BASE_URL.replace(/\/api\/?$/, "")}${formData.symbol_logo}?v=${logoCacheBust}`}
                          alt={formData.currency_name}
                          style={{ height: 24, width: "auto", maxWidth: 48, objectFit: "contain", border: "1px solid #e2e8f0", borderRadius: 4, padding: 2, background: "#fff" }}
                        />
                      ) : (
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>No PNG</span>
                      )}
                      {canWrite && (
                        <>
                          <label style={{
                            height: 32, padding: "0 12px", borderRadius: 8,
                            border: "1px solid #cbd5e1", background: "#f8fafc",
                            color: "#0f172a", fontSize: 12, fontWeight: 600,
                            display: "inline-flex", alignItems: "center", cursor: "pointer"
                          }}>
                            {logoUploading ? "Uploading..." : (formData.symbol_logo ? "Replace Logo" : "Upload Logo")}
                            <input type="file" accept="image/png,.png" style={{ display: "none" }} onChange={handleLogoUpload} disabled={logoUploading} />
                          </label>
                          {formData.symbol_logo && (
                            <button type="button" onClick={handleLogoRemove} disabled={logoUploading} style={{
                              height: 32, padding: "0 10px", borderRadius: 8,
                              border: "1px solid #fecaca", background: "#fef2f2",
                              color: "#dc2626", fontSize: 12, fontWeight: 600, cursor: "pointer"
                            }}>
                              Remove
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="data-item">
                    <label className="item-label">Symbol Alignment</label>
                    <div style={{ height: 34, display: "flex", alignItems: "center" }}>
                      <ToggleSwitch
                        id="currency-detail-symbol-right"
                        checked={!!formData.symbol_on_right}
                        onChange={(e) => handleChange("symbol_on_right", e.target.checked)}
                        disabled={!canWrite}
                        label="Right Aligned"
                      />
                    </div>
                  </div>

                  <div className="data-item">
                    <label className="item-label">Conversion Rate (to Base)</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        type="number"
                        step="0.000001"
                        className="pl-input"
                        style={{ textAlign: "right", flex: 1 }}
                        value={formData.exchange_rate ?? ""}
                        onChange={(e) => {
                          handleChange("exchange_rate", e.target.value ? parseFloat(e.target.value) : null);
                          handleChange("rate_source", "Manual");
                        }}
                        disabled={!canWrite}
                        placeholder="e.g. 3.6725"
                      />
                      {canWrite && (
                        <button
                          type="button"
                          onClick={fetchLiveRate}
                          disabled={forexStatus.loading}
                          style={{
                            height: 36,
                            padding: "0 14px",
                            borderRadius: 8,
                            border: "1px solid #cbd5e1",
                            background: "#f8fafc",
                            color: "#0f172a",
                            fontSize: 12.5,
                            fontWeight: 600,
                            cursor: forexStatus.loading ? "not-allowed" : "pointer",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {forexStatus.loading ? "Syncing..." : "Fetch Live"}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="data-item">
                    <label className="item-label">Rate Source &amp; Last Sync</label>
                    <div style={{ fontSize: 12, color: forexStatus.connected === false ? "#d97706" : "#64748b", paddingTop: 6 }}>
                      <strong>{formData.rate_source || "Manual"}</strong>
                      {formData.last_rate_sync ? ` • ${new Date(formData.last_rate_sync).toLocaleString()}` : ""}
                      {forexStatus.message ? ` — ${forexStatus.message}` : ""}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 04: Banking & Payment */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">04</div>
                  <h3 className="pl-section-title">Banking &amp; Payment</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="data-grid">
                  <div className="data-item" style={{ gridColumn: "1 / -1" }}>
                    <label className="item-label">Supported Payment Methods</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 4 }}>
                      {["SWIFT", "UAE WPS", "Card Gateway", "Local Transfer"].map((method) => {
                        const selected = (formData.supported_payment_methods || "").split(",").map(s => s.trim()).filter(Boolean);
                        const isChecked = selected.includes(method);
                        return (
                          <div key={method}>
                            <ToggleSwitch
                              id={`currency-detail-pm-${method.toLowerCase().replace(/\s+/g, "-")}`}
                              checked={isChecked}
                              disabled={!canWrite}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? [...selected, method]
                                  : selected.filter(m => m !== method);
                                handleChange("supported_payment_methods", next.join(", "));
                              }}
                              label={method}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="data-item">
                    <label className="item-label">Rounding Rule</label>
                    <select
                      className="pl-input"
                      value={formData.rounding_rule || "Half Up"}
                      onChange={(e) => handleChange("rounding_rule", e.target.value)}
                      disabled={!canWrite}
                    >
                      <option value="Half Up">Half Up</option>
                      <option value="Banker's Rounding">Banker's Rounding</option>
                      <option value="Truncate">Truncate</option>
                    </select>
                  </div>

                  <div className="data-item">
                    <label className="item-label">FX Settlement Buffer (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="pl-input"
                      placeholder="e.g. 1.50"
                      value={formData.fx_settlement_buffer ?? ""}
                      onChange={(e) => handleChange("fx_settlement_buffer", e.target.value === "" ? null : parseFloat(e.target.value))}
                      disabled={!canWrite}
                    />
                  </div>

                  <div className="data-item">
                    <label className="item-label">Default Clearing Account</label>
                    <SearchableSelect
                      options={accounts}
                      value={formData.default_clearing_account || ""}
                      onChange={(val) => handleChange("default_clearing_account", val)}
                      placeholder="Select clearing account..."
                      entityName="Account"
                      onCreateNew={() => navigate("/accounts/new", { state: { returnTo: window.location.pathname } })}
                      isReadOnly={!canWrite}
                      disabled={!canWrite}
                      className="pl-input"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Summary + Record Actions */}
          <aside className="pl-summary-column">
            <div className="ls-panel">
              <div className="ls-panel-head">
                <div className="ls-panel-title-wrap">
                  <div className="ls-panel-icon"><Coins size={13} /></div>
                  <span className="ls-panel-heading">Live Summary</span>
                </div>
              </div>
              <div className="ls-body-inner">
                {/* Identity */}
                <div className="ls-row" onClick={() => toggleSummarySection("core")}>
                  <div className="ls-row-left">
                    <span className="ls-row-icon"><Coins size={13} /></span>
                    <span>Identity</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.currency_name || "-"}</span>
                    <ChevronRight size={13} className={`ls-chevron ${expandedSections.core ? "open" : ""}`} />
                  </div>
                </div>
                {expandedSections.core && (
                  <div className="ls-row-content">
                    <div className="ls-kv-line">
                      <span className="ls-k">Name</span>
                      <span className="ls-v">{formData.currency_name || "-"}</span>
                    </div>
                    <div className="ls-kv-line">
                      <span className="ls-k">Status</span>
                      <span className="ls-v">{formData.enabled ? "Active" : "Inactive"}</span>
                    </div>
                    <div className="ls-kv-line">
                      <span className="ls-k">Record ID</span>
                      <span className="ls-v">{formData.id}</span>
                    </div>
                  </div>
                )}

                {/* Fraction */}
                <div className="ls-row" onClick={() => toggleSummarySection("fraction")}>
                  <div className="ls-row-left">
                    <span className="ls-row-icon"><TrendingUp size={13} /></span>
                    <span>Fractions</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.fraction || "-"}</span>
                    <ChevronRight size={13} className={`ls-chevron ${expandedSections.fraction ? "open" : ""}`} />
                  </div>
                </div>
                {expandedSections.fraction && (
                  <div className="ls-row-content">
                    <div className="ls-kv-line">
                      <span className="ls-k">Denomination</span>
                      <span className="ls-v">{formData.fraction || "-"}</span>
                    </div>
                    <div className="ls-kv-line">
                      <span className="ls-k">Units / Base</span>
                      <span className="ls-v">{formData.fraction_units ?? "-"}</span>
                    </div>
                    <div className="ls-kv-line">
                      <span className="ls-k">Smallest Coin</span>
                      <span className="ls-v">{formData.smallest_fraction_value ?? "-"}</span>
                    </div>
                  </div>
                )}

                {/* Formatting */}
                <div className="ls-row" onClick={() => toggleSummarySection("formatting")}>
                  <div className="ls-row-left">
                    <span className="ls-row-icon"><Layout size={13} /></span>
                    <span>Formatting</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.symbol || formData.number_format || "-"}</span>
                    <ChevronRight size={13} className={`ls-chevron ${expandedSections.formatting ? "open" : ""}`} />
                  </div>
                </div>
                {expandedSections.formatting && (
                  <div className="ls-row-content">
                    <div className="ls-kv-line">
                      <span className="ls-k">Symbol</span>
                      <span className="ls-v">{formData.symbol || "-"}</span>
                    </div>
                    <div className="ls-kv-line">
                      <span className="ls-k">Alignment</span>
                      <span className="ls-v">{formData.symbol_on_right ? "Right" : "Left"}</span>
                    </div>
                    <div className="ls-kv-line">
                      <span className="ls-k">Number Format</span>
                      <span className="ls-v">{formData.number_format || "#,###.##"}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}