import "../../styles/clp-theme.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";
import SearchableSelect from "../common/SearchableSelect";

const INITIAL_FORM = {
  currency_name: "",
  enabled: true,
  fraction: "",
  fraction_units: "",
  smallest_fraction_value: "",
  symbol: "",
  symbol_on_right: false,
  number_format: "#,###.##",
  exchange_rate: "",
  rate_source: "Manual",
  last_rate_sync: null,
  iso_numeric_code: "",
  country: "",
  decimal_places: 2,
  supported_payment_methods: "",
  rounding_rule: "Half Up",
  fx_settlement_buffer: "",
  default_clearing_account: ""
};

export default function CurrencyCreateForm({ isOpen, onClose, close, onSuccess }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [forexStatus, setForexStatus] = useState({ loading: false, connected: null, message: "" });
  const [pendingLogoFile, setPendingLogoFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
  const [countries, setCountries] = useState([]);
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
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

  const handleLogoSelect = (e) => {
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
    setPendingLogoFile(file);
    setLogoPreviewUrl(URL.createObjectURL(file));
    setError("");
  };

  const handleLogoRemove = () => {
    setPendingLogoFile(null);
    setLogoPreviewUrl("");
  };

  const fetchLiveRate = async (code) => {
    const trimmed = (code || formData.currency_name || "").trim().toUpperCase();
    if (!trimmed || trimmed.length < 3) return;
    setForexStatus({ loading: true, connected: null, message: "Fetching live Forex rate..." });
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/forex/rate?currency=${encodeURIComponent(trimmed)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        if (data.api_connected && data.rate != null) {
          setFormData(prev => ({
            ...prev,
            exchange_rate: String(data.rate),
            rate_source: "Forex API",
            last_rate_sync: data.last_sync || new Date().toISOString()
          }));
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

  const handleClose = () => {
    setFormData(INITIAL_FORM);
    setError("");
    if (onClose) {
      onClose();
    } else if (close) {
      close();
    } else {
      navigate("/currencies");
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!formData.currency_name.trim()) {
      setError("Currency Name is required");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const payload = {
        ...formData,
        currency_name: formData.currency_name.trim(),
        fraction_units: formData.fraction_units !== "" ? parseInt(formData.fraction_units, 10) : null,
        smallest_fraction_value: formData.smallest_fraction_value !== "" ? parseFloat(formData.smallest_fraction_value) : null,
      };

      const response = await fetch(`${API_BASE_URL}/currencies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        let data = await response.json();
        if (pendingLogoFile && data?.id) {
          try {
            const fd = new FormData();
            fd.append("file", pendingLogoFile);
            const logoRes = await fetch(`${API_BASE_URL}/currencies/${data.id}/symbol-logo`, {
              method: "POST",
              headers: { 'Authorization': `Bearer ${token}` },
              body: fd
            });
            if (logoRes.ok) {
              data = await logoRes.json();
            }
          } catch (logoErr) {
            console.error("Failed to upload currency logo:", logoErr);
          }
        }
        setFormData(INITIAL_FORM);
        if (onSuccess) {
          onSuccess(data);
        }
        if (onClose) {
          onClose();
        } else if (close) {
          close();
        } else {
          navigate('/currencies');
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.detail || "Failed to create currency");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while creating currency");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="pl-form-shell">
      <style>{`
        .pl-form-shell {
          position: fixed;
          top: 64px;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 900;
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
          background: var(--pl-bg);
          color: var(--pl-text);
          display: flex;
          flex-direction: column;
          overflow-y: auto;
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
        .pl-form-shell .clp-status-dot.not-saved { background: #f59e0b; }
        .pl-header-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

        .pl-body { flex: 1; padding: 16px 20px 32px; width: 100%; }
        .pl-layout { display: block; width: 100%; }
        .clp-section-stack { display: flex; flex-direction: column; gap: 14px; }
        .pl-form-shell .clp-section-card { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 10px; box-shadow: var(--pl-card-shadow); overflow: visible; }
        .pl-form-shell .clp-section-header { padding: 12px 18px; border-bottom: 1px solid var(--pl-card-border); display: flex; align-items: center; }
        .pl-form-shell .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
        .pl-form-shell .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 6px; background: rgba(37, 99, 235, 0.1); color: #2563eb; font-size: 11px; font-weight: 700; font-family: 'JetBrains Mono', monospace; }
        .pl-section-title { font-size: 13.5px; font-weight: 700; color: var(--pl-card-title-color); margin: 0; }
        .pl-form-shell .clp-section-body { padding: 18px; }
        .pt-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; }
        .pt-field-group { display: flex; flex-direction: column; gap: 5px; }
        .pt-field-label { font-size: 12px; font-weight: 600; color: var(--pl-field-label); }
        .pl-input { width: 100%; padding: 7px 10px; border: 1px solid var(--pl-input-border); border-radius: 6px; font-size: 13px; color: var(--pl-input-text); background: var(--pl-input-bg); outline: none; font-family: inherit; height: 34px; box-sizing: border-box; }
        .pl-input:focus { border-color: #2563eb; }
        .pt-help { font-size: 11.5px; color: var(--pl-text-muted); margin-top: 2px; }

        @media (max-width: 900px) {
          .pt-grid-2 { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="pl-header">
        <div className="pl-header-left">
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={handleClose}
            title="Go Back"
          >
            <div className="green-box">
              <svg className="back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="btn-label">Go Back</span>
          </button>

          <h1 className="pl-title">{formData.currency_name || "New Currency"}</h1>
          <div className="clp-status-pill">
            <div className="clp-status-dot not-saved" />
            Not Saved
          </div>
        </div>

        <div className="pl-header-actions">
          <button
            type="button"
            className="primary-btn-3d clp-save-btn-compact"
            onClick={handleSubmit}
            disabled={loading}
          >
            <div className="button-outer">
              <div className="button-inner">
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {loading ? "Saving..." : "Save"}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="pl-body">
        {error && (
          <div style={{ marginBottom: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#dc2626", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="pl-layout">
          <div className="clp-section-stack">
            {/* 01 Core Identification */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <h3 className="pl-section-title">Core Identification</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pt-grid-2">
                  <div className="pt-field-group">
                    <label className="pt-field-label">Currency Name <span style={{ color: "#ef4444" }}>*</span></label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="e.g. UNITED STATES DOLLAR"
                      value={formData.currency_name}
                      onChange={e => handleChange("currency_name", e.target.value.toUpperCase())}
                      required
                    />
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">ISO Numeric Code</label>
                    <input
                      type="text"
                      maxLength={3}
                      className="pl-input"
                      placeholder="e.g. 784, 356, 840"
                      value={formData.iso_numeric_code}
                      onChange={e => handleChange("iso_numeric_code", e.target.value.replace(/\D/g, "").slice(0, 3))}
                    />
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Country</label>
                    <SearchableSelect
                      options={countries}
                      value={formData.country || ""}
                      onChange={(val) => handleChange("country", val)}
                      placeholder="Select country..."
                      entityName="Country"
                      className="pl-input"
                    />
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Status</label>
                    <div style={{ height: 34, display: "flex", alignItems: "center" }}>
                      <ToggleSwitch
                        id="currency-create-enabled"
                        checked={formData.enabled}
                        onChange={e => handleChange("enabled", e.target.checked)}
                        label={formData.enabled ? "Active & Enabled" : "Inactive"}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 02 Fractional Configuration */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">02</div>
                  <h3 className="pl-section-title">Fractional Configuration</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pt-grid-2">
                  <div className="pt-field-group">
                    <label className="pt-field-label">Fraction Name</label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="e.g. Cent"
                      value={formData.fraction}
                      onChange={e => handleChange("fraction", e.target.value)}
                    />
                    <span className="pt-help">Sub-currency denomination</span>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Fraction Units</label>
                    <input
                      type="number"
                      className="pl-input"
                      placeholder="e.g. 100"
                      value={formData.fraction_units}
                      onChange={e => handleChange("fraction_units", e.target.value)}
                    />
                    <span className="pt-help">1 Currency = [?] Fractions</span>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Smallest Circulating Fraction</label>
                    <input
                      type="number"
                      step="0.01"
                      className="pl-input"
                      placeholder="e.g. 0.01"
                      value={formData.smallest_fraction_value}
                      onChange={e => handleChange("smallest_fraction_value", e.target.value)}
                    />
                    <span className="pt-help">The lowest coin/unit value (e.g. 0.01 for USD)</span>
                  </div>
                  <div className="pt-field-group">
                    <label className="pt-field-label">Decimal Places</label>
                    <input
                      type="number"
                      min={0}
                      max={6}
                      className="pl-input"
                      placeholder="e.g. 2"
                      value={formData.decimal_places}
                      onChange={e => handleChange("decimal_places", e.target.value === "" ? "" : parseInt(e.target.value, 10))}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 03 Formatting */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">03</div>
                  <h3 className="pl-section-title">Formatting</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pt-grid-2">
                  <div className="pt-field-group">
                    <label className="pt-field-label">Currency Symbol</label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="e.g. $"
                      value={formData.symbol}
                      onChange={e => handleChange("symbol", e.target.value)}
                    />
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Number Format</label>
                    <select
                      className="pl-input"
                      value={formData.number_format}
                      onChange={e => handleChange("number_format", e.target.value)}
                    >
                      <option value="#,###.##">#,###.## (Standard)</option>
                      <option value="#,##,###.##">#,##,###.## (Indian)</option>
                      <option value="#.###,##">#.###,## (European)</option>
                      <option value="# ###.##"># ###.## (Space)</option>
                    </select>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Symbol Logo (PNG only)</label>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {logoPreviewUrl ? (
                        <img
                          src={logoPreviewUrl}
                          alt="Symbol preview"
                          style={{ height: 24, width: "auto", maxWidth: 48, objectFit: "contain", border: "1px solid #e2e8f0", borderRadius: 4, padding: 2, background: "#fff" }}
                        />
                      ) : (
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>No PNG</span>
                      )}
                      <label style={{
                        height: 32, padding: "0 12px", borderRadius: 8,
                        border: "1px solid #cbd5e1", background: "#f8fafc",
                        color: "#0f172a", fontSize: 12, fontWeight: 600,
                        display: "inline-flex", alignItems: "center", cursor: "pointer"
                      }}>
                        {logoPreviewUrl ? "Replace Logo" : "Upload Logo"}
                        <input type="file" accept="image/png,.png" style={{ display: "none" }} onChange={handleLogoSelect} />
                      </label>
                      {logoPreviewUrl && (
                        <button type="button" onClick={handleLogoRemove} style={{
                          height: 32, padding: "0 10px", borderRadius: 8,
                          border: "1px solid #fecaca", background: "#fef2f2",
                          color: "#dc2626", fontSize: 12, fontWeight: 600, cursor: "pointer"
                        }}>
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Symbol Alignment</label>
                    <div style={{ height: 34, display: "flex", alignItems: "center" }}>
                      <ToggleSwitch
                        id="currency-create-symbol-right"
                        checked={formData.symbol_on_right}
                        onChange={e => handleChange("symbol_on_right", e.target.checked)}
                        label="Symbol on Right"
                      />
                    </div>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Conversion Rate (to Base)</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        type="number"
                        step="0.000001"
                        className="pl-input"
                        style={{ textAlign: "right", flex: 1 }}
                        placeholder="e.g. 3.6725"
                        value={formData.exchange_rate}
                        onChange={e => {
                          handleChange("exchange_rate", e.target.value);
                          handleChange("rate_source", "Manual");
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => fetchLiveRate()}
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
                    </div>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Rate Source &amp; Sync</label>
                    <div style={{ fontSize: 12, color: forexStatus.connected === false ? "#d97706" : "#64748b", paddingTop: 6 }}>
                      <strong>{formData.rate_source || "Manual"}</strong>
                      {formData.last_rate_sync ? ` • Synced ${new Date(formData.last_rate_sync).toLocaleString()}` : ""}
                      {forexStatus.message ? ` — ${forexStatus.message}` : ""}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 04 Banking & Payment */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">04</div>
                  <h3 className="pl-section-title">Banking &amp; Payment</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pt-grid-2">
                  <div className="pt-field-group" style={{ gridColumn: "1 / -1" }}>
                    <label className="pt-field-label">Supported Payment Methods</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 4 }}>
                      {["SWIFT", "UAE WPS", "Card Gateway", "Local Transfer"].map((method) => {
                        const selected = (formData.supported_payment_methods || "").split(",").map(s => s.trim()).filter(Boolean);
                        const isChecked = selected.includes(method);
                        return (
                          <div key={method}>
                            <ToggleSwitch
                              id={`currency-create-pm-${method.toLowerCase().replace(/\s+/g, "-")}`}
                              checked={isChecked}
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

                  <div className="pt-field-group">
                    <label className="pt-field-label">Rounding Rule</label>
                    <select
                      className="pl-input"
                      value={formData.rounding_rule || "Half Up"}
                      onChange={e => handleChange("rounding_rule", e.target.value)}
                    >
                      <option value="Half Up">Half Up</option>
                      <option value="Banker's Rounding">Banker's Rounding</option>
                      <option value="Truncate">Truncate</option>
                    </select>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">FX Settlement Buffer (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="pl-input"
                      placeholder="e.g. 1.50"
                      value={formData.fx_settlement_buffer}
                      onChange={e => handleChange("fx_settlement_buffer", e.target.value)}
                    />
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Default Clearing Account</label>
                    <SearchableSelect
                      options={accounts}
                      value={formData.default_clearing_account || ""}
                      onChange={(val) => handleChange("default_clearing_account", val)}
                      placeholder="Select clearing account..."
                      entityName="Account"
                      onCreateNew={() => navigate("/accounts/new", { state: { returnTo: window.location.pathname } })}
                      className="pl-input"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}