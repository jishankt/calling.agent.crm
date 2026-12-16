import "../../styles/clp-theme.css";
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, MoreVertical, Settings } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
import LeadToggleSwitch from '../common/LeadToggleSwitch';
import CustomizeFormModal from '../CustomizeFormModal';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import { discoverFormLayoutFromDOM } from '../../utils/globalLayoutDiscovery';
import { API_BASE_URL } from '../../config';
import { useDoctypes } from '../doctypes/Doctypes';
import './DashboardChart.css';

const SWATCHES = [
  '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#ec4899', '#22c55e',
  '#6366f1', '#f97316', '#38bdf8', '#34d399', '#a3e635'
];

function hsvToRgb(h, s, v) {
  let r, g, b;
  let i = Math.floor(h * 6);
  let f = h * 6 - i;
  let p = v * (1 - s);
  let q = v * (1 - f * s);
  let t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
    default: r = v; g = t; b = p; break;
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function rgbToHex(r, g, b) {
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase();
}

function hexToRgb(hex) {
  let shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
  let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : { r: 0, g: 0, b: 0 };
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  let max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, v = max;
  let d = max - min;
  s = max === 0 ? 0 : d / max;
  if (max === min) h = 0;
  else {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: h = 0; break;
    }
    h /= 6;
  }
  return [h, s, v];
}

const NumberCard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);

  const { doctypes } = useDoctypes();
  const [currencies, setCurrencies] = useState([]);
  const [reports, setReports] = useState([]);
  const [reportFields, setReportFields] = useState([]);
  const [saving, setSaving] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const numberCardCustom = useDocTypeCustomization("Number Card");

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    fetch(`${API_BASE_URL}/currencies`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setCurrencies(data.map((c) => ({
          value: c.currency_name || c.name || c,
          label: c.currency_name || c.name || c
        })));
      })
      .catch((err) => console.error("Error fetching currencies:", err));

    fetch(`${API_BASE_URL}/reports/`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setReports(data.map((r) => ({
          value: r.report_name || r.name,
          label: r.report_name || r.name
        })));
      })
      .catch((err) => console.error("Error fetching reports:", err));

    return () => {
      active = false;
    };
  }, []);

  const [formData, setFormData] = useState({
    isStandard: false,
    label: '',
    type: 'Document Type',
    function: 'Count',
    documentType: '',
    isPublic: false,
    currency: '',
    showFullNumber: false,
    showPercentageStats: true,
    statsTimeInterval: 'Daily',
    color: '',
    backgroundColor: '',
    reportName: '',
    field: ''
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  useEffect(() => {
    let active = true;
    if (formData.type === 'Report' && formData.reportName) {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      fetch(`${API_BASE_URL}/reports/execute/${formData.reportName}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data?.columns) return;
          setReportFields(data.columns.map((c) => ({
            label: c.label || c.fieldname,
            value: c.fieldname
          })));
        })
        .catch((err) => console.error("Error fetching report fields:", err));
    } else {
      Promise.resolve().then(() => {
        if (active) setReportFields([]);
      });
    }
    return () => {
      active = false;
    };
  }, [formData.type, formData.reportName]);

  // --- Color Picker State ---
  const [activePicker, setActivePicker] = useState(null);
  const [hsv, setHsv] = useState([0, 1, 1]);
  const [rgb, setRgb] = useState({ r: 0, g: 0, b: 0 });

  const mapRef = useRef(null);
  const hueRef = useRef(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setActivePicker(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openColorPicker = (pickerKey) => {
    if (activePicker === pickerKey) {
      setActivePicker(null);
      return;
    }
    const c = hexToRgb(formData[pickerKey] || '#000000');
    setRgb(c);
    setHsv(rgbToHsv(c.r, c.g, c.b));
    setActivePicker(pickerKey);
  };

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const formEl = document.querySelector(".nc-main") || document.body;
      const discovered = discoverFormLayoutFromDOM(formEl, "Number Card");
      if (discovered?.sections?.length) {
        setDiscoveredSections(discovered.sections);
      }
    } catch {
      // ignore DOM discovery fallback errors
    }
    setShowCustomizeModal(true);
  };

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.label) {
      window.alert("Please enter a Label Name.", "NumberCard");
      return;
    }
    if (formData.type === 'Document Type' && !formData.documentType) {
      window.alert("Please select a Document Type.", "NumberCard");
      return;
    }
    if (formData.type === 'Report') {
      if (!formData.reportName) {
        window.alert("Please enter a Report Name.", "NumberCard");
        return;
      }
      if (!formData.field) {
        window.alert("Please enter a Field.", "NumberCard");
        return;
      }
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/number-cards/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const savedCard = await response.json();
        window.alert("Number Card Created Successfully!", "NumberCard");
        if (location.state?.returnUrl) {
          navigate(location.state.returnUrl, { state: { ...location.state, createdCard: savedCard } });
        } else {
          navigate('/number-cards');
        }
      } else {
        const errorData = await response.json();
        console.error("Save error:", errorData);
        window.alert(errorData.detail || "Failed to save Number Card.", "NumberCard");
      }
    } catch (error) {
      console.error("Network error:", error);
      window.alert("Network error occurred while saving Number Card.", "NumberCard");
    } finally {
      setSaving(false);
    }
  };

  const handleColorSelect = (hex) => {
    setFormData(prev => ({ ...prev, [activePicker]: hex }));
  };

  const updateColor = (h, s, v) => {
    setHsv([h, s, v]);
    const [r, g, b] = hsvToRgb(h, s, v);
    setRgb({ r, g, b });
    handleColorSelect(rgbToHex(r, g, b));
  };

  const handleMapMove = (e) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;
    x = Math.max(0, Math.min(x, rect.width));
    y = Math.max(0, Math.min(y, rect.height));
    const s = x / rect.width;
    const v = 1 - (y / rect.height);
    updateColor(hsv[0], s, v);
  };

  const handleHueMove = (e) => {
    if (!hueRef.current) return;
    const rect = hueRef.current.getBoundingClientRect();
    let x = e.clientX - rect.left;
    x = Math.max(0, Math.min(x, rect.width));
    const h = x / rect.width;
    updateColor(h, hsv[1], hsv[2]);
  };

  const onPointerDown = (moveHandler) => (e) => {
    moveHandler(e);
    const onMove = (moveEvent) => moveHandler(moveEvent);
    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const handleRgbChange = (channel, value) => {
    let val = parseInt(value, 10);
    if (isNaN(val)) val = 0;
    val = Math.max(0, Math.min(255, val));
    const newRgb = { ...rgb, [channel]: val };
    setRgb(newRgb);
    const hex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    setHsv(rgbToHsv(newRgb.r, newRgb.g, newRgb.b));
    handleColorSelect(hex);
  };

  const hueBaseColor = rgbToHex(...hsvToRgb(hsv[0], 1, 1));

  const css = `
    .nc-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }

    .nc-shell .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
    }
    .nc-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .nc-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }

    .nc-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .nc-main::-webkit-scrollbar { width: 6px; }
    .nc-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }

    .nc-section-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-shadow);
      overflow: visible;
    }
    .nc-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .nc-section-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .nc-section-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      margin: 0;
    }
    .nc-section-body {
      padding: 18px 20px;
    }

    .nc-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px 22px;
    }
    .nc-col {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .nc-fg {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .nc-checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .nc-checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--clp-text-primary);
      cursor: pointer;
    }
    .nc-checkbox-input {
      width: 16px;
      height: 16px;
      accent-color: var(--clp-primary);
      cursor: pointer;
    }
    .nc-help-text {
      font-size: 12px;
      color: var(--clp-text-muted);
      margin: 0;
    }

    .nc-shell .clp-label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary) !important;
      letter-spacing: 0.01em !important;
      text-transform: none !important;
    }
    .nc-shell .clp-input,
    .nc-shell .searchable-input,
    .nc-shell select.clp-input {
      height: 38px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      font-size: 13px !important;
      border: 1px solid var(--clp-input-border) !important;
      background: var(--clp-input-bg) !important;
      color: var(--clp-text-primary) !important;
      box-sizing: border-box;
      width: 100%;
    }
    .nc-shell .clp-input.dc-input-color {
      padding-left: 38px !important;
    }
    .nc-shell .clp-input:hover:not(:disabled),
    .nc-shell .searchable-input:hover:not(:disabled) {
      border-color: var(--clp-input-hover) !important;
    }
    .nc-shell .clp-input:focus,
    .nc-shell .searchable-input:focus {
      outline: none;
      border-color: var(--clp-primary) !important;
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
    }

    @media (max-width: 1023px) {
      .nc-shell .clp-header { padding: 0 16px !important; gap: 12px; }
      .nc-main { padding: 14px 16px 24px; }
    }
    @media (max-width: 767px) {
      .nc-shell .clp-header {
        height: auto !important;
        min-height: 52px !important;
        padding: 10px 14px !important;
        flex-wrap: wrap;
        gap: 10px;
      }
      .nc-shell .clp-header-left {
        width: 100%;
        justify-content: space-between;
        gap: 10px;
      }
      .nc-shell .clp-header-actions {
        width: 100%;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
      }
      .nc-main { padding: 12px; }
      .nc-section-body { padding: 14px; }
      .nc-two-col { grid-template-columns: 1fr; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail nc-shell" data-native-customize-form="true" data-doctype="NumberCard">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/number-cards')}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div className="clp-title-row">
                <h1 className="clp-title">New Number Card</h1>
                <span className="clp-status-pill clp-status-rect">
                  <span className="clp-status-dot" />
                  Draft / Not Saved
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                title="More Options"
                aria-label="More options"
              >
                <MoreVertical size={14} />
              </button>
              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={handleOpenCustomize}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate('/number-cards')}
            >
              Discard
            </button>

            <button
              type="submit"
              form="cardForm"
              className="primary-btn-3d clp-save-btn-compact"
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    {saving ? (
                      <>Saving...</>
                    ) : (
                      <>
                        <Check size={13} strokeWidth={2.5} />
                        Save Number Card
                      </>
                    )}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        <form id="cardForm" onSubmit={handleSave} className="nc-main">
          {/* 01 Card Details */}
          <div className="nc-section-card">
            <div className="nc-section-header">
              <div className="nc-section-header-left">
                <span className="clp-section-number-badge">01</span>
                <h3 className="nc-section-title">Card Details</h3>
              </div>
            </div>

            <div className="nc-section-body">
              <div className="nc-two-col">
                <div className="nc-col">
                  <div className="nc-fg">
                    <label className="clp-label">Is Standard</label>
                    <LeadToggleSwitch
                      id="nc-create-isStandard"
                      name="isStandard"
                      checked={Boolean(formData.isStandard)}
                      onChange={(checked) =>
                        handleChange({ target: { name: 'isStandard', type: 'checkbox', checked } })
                      }
                    />
                  </div>

                  <div className="nc-fg">
                    <label className="clp-label">
                      Label <span className="clp-required-star">*</span>
                    </label>
                    <input
                      type="text"
                      className="clp-input"
                      name="label"
                      value={formData.label}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="nc-fg">
                    <label className="clp-label">Type</label>
                    <select
                      className="clp-input"
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                    >
                      <option>Document Type</option>
                      <option>Report</option>
                      <option>Custom</option>
                    </select>
                  </div>

                  {formData.type === 'Report' && (
                    <div className="nc-fg">
                      <label className="clp-label">
                        Report Name <span className="clp-required-star">*</span>
                      </label>
                      <SearchableSelect
                        options={reports}
                        value={formData.reportName || ''}
                        onChange={(val) => handleChange({ target: { name: 'reportName', value: val } })}
                        placeholder="Select Report"
                        className="clp-input"
                        required={true}
                      />
                    </div>
                  )}

                  {formData.type !== 'Report' && (
                    <div className="nc-fg">
                      <label className="clp-label">
                        Function <span className="clp-required-star">*</span>
                      </label>
                      <select
                        className="clp-input"
                        name="function"
                        value={formData.function}
                        onChange={handleChange}
                      >
                        <option value="Count">Count</option>
                        <option value="Sum">Sum</option>
                        <option value="Average">Average</option>
                        <option value="Minimum">Minimum</option>
                        <option value="Maximum">Maximum</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="nc-col">
                  {formData.type === 'Report' && (
                    <>
                      <div className="nc-fg">
                        <label className="clp-label">
                          Field <span className="clp-required-star">*</span>
                        </label>
                        <SearchableSelect
                          options={reportFields}
                          value={formData.field || ''}
                          onChange={(val) => handleChange({ target: { name: 'field', value: val } })}
                          placeholder="Select Field"
                          className="clp-input"
                          required={true}
                        />
                      </div>
                      <div className="nc-fg">
                        <label className="clp-label">
                          Function <span className="clp-required-star">*</span>
                        </label>
                        <select
                          className="clp-input"
                          name="function"
                          value={formData.function}
                          onChange={handleChange}
                        >
                          <option value="Sum">Sum</option>
                          <option value="Average">Average</option>
                          <option value="Minimum">Minimum</option>
                          <option value="Maximum">Maximum</option>
                        </select>
                      </div>
                    </>
                  )}

                  {formData.type !== 'Report' && (
                    <div className="nc-fg">
                      <label className="clp-label">
                        Document Type <span className="clp-required-star">*</span>
                      </label>
                      <SearchableSelect
                        options={doctypes}
                        value={formData.documentType || ''}
                        onChange={(val) => handleChange({ target: { name: 'documentType', value: val } })}
                        placeholder="Select DocType"
                        className="clp-input"
                        required={true}
                      />
                    </div>
                  )}

                  <div className="nc-fg">
                    <label className="clp-label">Is Public</label>
                    <LeadToggleSwitch
                      id="nc-create-isPublic"
                      name="isPublic"
                      checked={Boolean(formData.isPublic)}
                      onChange={(checked) =>
                        handleChange({ target: { name: 'isPublic', type: 'checkbox', checked } })
                      }
                    />
                    <p className="nc-help-text">This card will be available to all Users if this is set</p>
                  </div>

                  <div className="nc-fg">
                    <label className="clp-label">Currency</label>
                    <SearchableSelect
                      options={currencies}
                      value={formData.currency || ''}
                      onChange={(val) => handleChange({ target: { name: 'currency', value: val } })}
                      placeholder="Select Currency"
                      className="clp-input"
                    />
                  </div>

                  <div className="nc-fg">
                    <label className="clp-label">Show Full Number</label>
                    <LeadToggleSwitch
                      id="nc-create-showFullNumber"
                      name="showFullNumber"
                      checked={Boolean(formData.showFullNumber)}
                      onChange={(checked) =>
                        handleChange({ target: { name: 'showFullNumber', type: 'checkbox', checked } })
                      }
                    />
                    <p className="nc-help-text">Check to display the full numeric value (e.g., 1,234,567 instead of 1.2M).</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 02 Stats */}
          {formData.type !== 'Report' && (
            <div className="nc-section-card">
              <div className="nc-section-header">
                <div className="nc-section-header-left">
                  <span className="clp-section-number-badge">02</span>
                  <h3 className="nc-section-title">Stats</h3>
                </div>
              </div>

              <div className="nc-section-body">
                <div className="nc-fg">
                  <label className="clp-label">Show Percentage Stats</label>
                  <LeadToggleSwitch
                    id="nc-create-showPercentageStats"
                    name="showPercentageStats"
                    checked={Boolean(formData.showPercentageStats)}
                    onChange={(checked) =>
                      handleChange({ target: { name: 'showPercentageStats', type: 'checkbox', checked } })
                    }
                  />
                </div>

                {formData.showPercentageStats && (
                  <div className="nc-two-col" style={{ marginTop: '14px' }}>
                    <div className="nc-fg">
                      <label className="clp-label">Stats Time Interval</label>
                      <select
                        className="clp-input"
                        name="statsTimeInterval"
                        value={formData.statsTimeInterval}
                        onChange={handleChange}
                      >
                        <option>Daily</option>
                        <option>Weekly</option>
                        <option>Monthly</option>
                        <option>Yearly</option>
                      </select>
                      <p className="nc-help-text">Show percentage difference according to this time interval</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Colors */}
          <div className="nc-section-card">
            <div className="nc-section-header">
              <div className="nc-section-header-left">
                <span className="clp-section-number-badge">{formData.type !== 'Report' ? '03' : '02'}</span>
                <h3 className="nc-section-title">Colors</h3>
              </div>
            </div>

            <div className="nc-section-body">
              <div className="nc-two-col">
                <div className="nc-fg">
                  <label className="clp-label">Color</label>
                  <div className="dc-color-picker-wrapper">
                    <span className="dc-color-icon">
                      {formData.color ? (
                        <div className="dc-selected-color-circle" style={{ backgroundColor: formData.color }}></div>
                      ) : (
                        <div className="dc-color-wheel-icon">
                          <div className="dc-color-wheel-inner"></div>
                        </div>
                      )}
                    </span>
                    <input
                      type="text"
                      className="clp-input dc-input-color"
                      placeholder="Choose a color"
                      name="color"
                      value={formData.color}
                      onChange={handleChange}
                      onClick={() => openColorPicker('color')}
                    />

                    {activePicker === 'color' && (
                      <div className="ccp-popover" ref={popoverRef}>
                        <div className="ccp-section">
                          <span className="ccp-label">SWATCHES</span>
                          <div className="ccp-swatches">
                            {SWATCHES.map((swatch, idx) => (
                              <button
                                key={idx}
                                type="button"
                                className="ccp-swatch"
                                style={{ backgroundColor: swatch }}
                                onClick={() => { setFormData(p => ({ ...p, color: swatch })); setActivePicker(null); }}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="ccp-section ccp-picker-section">
                          <span className="ccp-label">COLOR PICKER</span>
                          <div className="ccp-map" ref={mapRef} onPointerDown={onPointerDown(handleMapMove)} style={{ backgroundColor: hueBaseColor }}>
                            <div className="ccp-map-white"></div>
                            <div className="ccp-map-black"></div>
                            <div className="ccp-pointer" style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%` }}></div>
                          </div>
                          <div className="ccp-hue" ref={hueRef} onPointerDown={onPointerDown(handleHueMove)}>
                            <div className="ccp-hue-pointer" style={{ left: `${hsv[0] * 100}%` }}></div>
                          </div>
                          <div className="ccp-rgb-inputs">
                            <div className="ccp-input-group">
                              <input type="number" min="0" max="255" value={rgb.r} onChange={e => handleRgbChange('r', e.target.value)} />
                              <label>R</label>
                            </div>
                            <div className="ccp-input-group">
                              <input type="number" min="0" max="255" value={rgb.g} onChange={e => handleRgbChange('g', e.target.value)} />
                              <label>G</label>
                            </div>
                            <div className="ccp-input-group">
                              <input type="number" min="0" max="255" value={rgb.b} onChange={e => handleRgbChange('b', e.target.value)} />
                              <label>B</label>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="nc-fg">
                  <label className="clp-label">Background Color</label>
                  <div className="dc-color-picker-wrapper">
                    <span className="dc-color-icon">
                      {formData.backgroundColor ? (
                        <div className="dc-selected-color-circle" style={{ backgroundColor: formData.backgroundColor }}></div>
                      ) : (
                        <div className="dc-color-wheel-icon">
                          <div className="dc-color-wheel-inner"></div>
                        </div>
                      )}
                    </span>
                    <input
                      type="text"
                      className="clp-input dc-input-color"
                      placeholder="Choose a color"
                      name="backgroundColor"
                      value={formData.backgroundColor}
                      onChange={handleChange}
                      onClick={() => openColorPicker('backgroundColor')}
                    />

                    {activePicker === 'backgroundColor' && (
                      <div className="ccp-popover" ref={popoverRef}>
                        <div className="ccp-section">
                          <span className="ccp-label">SWATCHES</span>
                          <div className="ccp-swatches">
                            {SWATCHES.map((swatch, idx) => (
                              <button
                                key={idx}
                                type="button"
                                className="ccp-swatch"
                                style={{ backgroundColor: swatch }}
                                onClick={() => { setFormData(p => ({ ...p, backgroundColor: swatch })); setActivePicker(null); }}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="ccp-section ccp-picker-section">
                          <span className="ccp-label">COLOR PICKER</span>
                          <div className="ccp-map" ref={mapRef} onPointerDown={onPointerDown(handleMapMove)} style={{ backgroundColor: hueBaseColor }}>
                            <div className="ccp-map-white"></div>
                            <div className="ccp-map-black"></div>
                            <div className="ccp-pointer" style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%` }}></div>
                          </div>
                          <div className="ccp-hue" ref={hueRef} onPointerDown={onPointerDown(handleHueMove)}>
                            <div className="ccp-hue-pointer" style={{ left: `${hsv[0] * 100}%` }}></div>
                          </div>
                          <div className="ccp-rgb-inputs">
                            <div className="ccp-input-group">
                              <input type="number" min="0" max="255" value={rgb.r} onChange={e => handleRgbChange('r', e.target.value)} />
                              <label>R</label>
                            </div>
                            <div className="ccp-input-group">
                              <input type="number" min="0" max="255" value={rgb.g} onChange={e => handleRgbChange('g', e.target.value)} />
                              <label>G</label>
                            </div>
                            <div className="ccp-input-group">
                              <input type="number" min="0" max="255" value={rgb.b} onChange={e => handleRgbChange('b', e.target.value)} />
                              <label>B</label>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Number Card"
          docType="Number Card"
          discoveredSections={discoveredSections}
          onSave={() => numberCardCustom?.refresh?.()}
          onSaveCustomization={() => numberCardCustom?.refresh?.()}
        />
      )}
    </>
  );
};

export default NumberCard;
