import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Settings, MoreHorizontal, Menu } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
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
    case 0: r = v, g = t, b = p; break;
    case 1: r = q, g = v, b = p; break;
    case 2: r = p, g = v, b = t; break;
    case 3: r = p, g = q, b = v; break;
    case 4: r = t, g = p, b = v; break;
    case 5: r = v, g = p, b = q; break;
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
    }
    h /= 6;
  }
  return [h, s, v];
}

const NumberCard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { doctypes } = useDoctypes();
  const [currencies, setCurrencies] = useState([]);
  const [reports, setReports] = useState([]);
  const [reportFields, setReportFields] = useState([]);

  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/currencies`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          // Ensure we extract the currency_name properly from the object
          // or handle if it's already a string.
          const formattedCurrencies = data.map(c => ({
            value: c.currency_name || c.name || c,
            label: c.currency_name || c.name || c
          }));
          setCurrencies(formattedCurrencies);
        }
      } catch (err) {
        console.error("Error fetching currencies:", err);
      }
    };
    const fetchReports = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/reports/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const formattedReports = data.map(r => ({
            value: r.report_name || r.name,
            label: r.report_name || r.name
          }));
          setReports(formattedReports);
        }
      } catch (err) {
        console.error("Error fetching reports:", err);
      }
    };
    fetchCurrencies();
    fetchReports();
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
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  useEffect(() => {
    if (formData.type === 'Report' && formData.reportName) {
      const fetchReportFields = async () => {
        try {
          const token = localStorage.getItem("access_token") || localStorage.getItem("token");
          const res = await fetch(`${API_BASE_URL}/reports/execute/${formData.reportName}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            if (data.columns) {
              const fields = data.columns.map(c => ({
                label: c.label || c.fieldname,
                value: c.fieldname
              }));
              setReportFields(fields);
            }
          }
        } catch (err) {
          console.error("Error fetching report fields:", err);
        }
      };
      fetchReportFields();
    } else {
      setReportFields([]);
    }
  }, [formData.type, formData.reportName]);

  // --- Color Picker State ---
  const [activePicker, setActivePicker] = useState(null); // 'color' or 'backgroundColor'
  const [hsv, setHsv] = useState([0, 1, 1]);
  const [rgb, setRgb] = useState({ r: 0, g: 0, b: 0 });

  const mapRef = useRef(null);
  const hueRef = useRef(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!activePicker) return;
    const c = hexToRgb(formData[activePicker] || '#000000');
    setRgb(c);
    setHsv(rgbToHsv(c.r, c.g, c.b));
  }, [activePicker, formData]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setActivePicker(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.label) {
      alert("Please enter a Label Name.");
      return;
    }
    if (formData.type === 'Document Type' && !formData.documentType) {
      alert("Please select a Document Type.");
      return;
    }
    if (formData.type === 'Report') {
      if (!formData.reportName) {
        alert("Please enter a Report Name.");
        return;
      }
      if (!formData.field) {
        alert("Please enter a Field.");
        return;
      }
    }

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
        alert("Number Card saved successfully!");
        if (location.state?.returnUrl) {
          navigate(location.state.returnUrl, { state: { ...location.state, createdCard: savedCard } });
        } else {
          navigate('/number-cards');
        }
      } else {
        const errorData = await response.json();
        console.error("Save error:", errorData);
        alert(errorData.detail || "Failed to save Number Card.");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Network error occurred while saving.");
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

  return (
    <div className="dc-container">
      {/* Header */}
      <div className="dc-header">
        <div className="dc-header-left">
          <h2 className="dc-title">New Number Card</h2>
          <span className="dc-badge">Not Saved</span>
        </div>
        <div className="dc-header-right">
          <button type="submit" form="cardForm" className="dc-btn dc-btn-primary">Save</button>
        </div>
      </div>

      {/* Main Content Card */}
      <form id="cardForm" onSubmit={handleSave} className="dc-main-card">
        {/* Top Grid Section */}
        <div className="dc-section">
          <div className="dc-section-header">
            <span className="dc-section-badge">01</span>
            <h3 className="dc-section-title">Card Details</h3>
          </div>
          <div className="dc-grid-2-col">
            {/* Left Column */}
            <div className="dc-col">
              <div className="dc-checkbox-group">
                <label className="dc-checkbox-label">
                  <input
                    type="checkbox"
                    name="isStandard"
                    checked={formData.isStandard}
                    onChange={handleChange}
                  />
                  Is Standard
                </label>
              </div>

              <div className="dc-form-group">
                <label className="dc-label">Label <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className="dc-input"
                  name="label"
                  value={formData.label}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="dc-form-group">
                <label className="dc-label">Type</label>
                <select
                  className="dc-input"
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
                <div className="dc-form-group">
                  <label className="dc-label">Report Name <span className="text-danger">*</span></label>
                  <SearchableSelect
                    options={reports}
                    value={formData.reportName || ''}
                    onChange={(val) => handleChange({ target: { name: 'reportName', value: val } })}
                    placeholder="Select Report"
                    className="dc-input"
                    required={true}
                  />
                </div>
              )}

              {formData.type !== 'Report' && (
                <div className="dc-form-group">
                  <label className="dc-label">Function <span className="text-danger">*</span></label>
                  <select
                    className="dc-input"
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

            {/* Right Column */}
            <div className="dc-col">
              {formData.type === 'Report' && (
                <>
                  <div className="dc-form-group">
                    <label className="dc-label">Field <span className="text-danger">*</span></label>
                    <SearchableSelect
                      options={reportFields}
                      value={formData.field || ''}
                      onChange={(val) => handleChange({ target: { name: 'field', value: val } })}
                      placeholder="Select Field"
                      className="dc-input"
                      required={true}
                    />
                  </div>
                  <div className="dc-form-group dc-mt-md">
                    <label className="dc-label">Function <span className="text-danger">*</span></label>
                    <select
                      className="dc-input"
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
                <div className="dc-form-group">
                  <label className="dc-label">Document Type <span className="text-danger">*</span></label>
                  <SearchableSelect
                    options={doctypes}
                    value={formData.documentType || ''}
                    onChange={(val) => handleChange({ target: { name: 'documentType', value: val } })}
                    placeholder="Select DocType"
                    className="dc-input"
                    required={true}
                  />
                </div>
              )}

              <div className="dc-checkbox-group dc-mt-md">
                <label className="dc-checkbox-label">
                  <input
                    type="checkbox"
                    name="isPublic"
                    checked={formData.isPublic}
                    onChange={handleChange}
                  />
                  Is Public
                </label>
                <p className="dc-help-text-inline">This card will be available to all Users if this is set</p>
              </div>

              <div className="dc-form-group dc-mt-md">
                <label className="dc-label">Currency</label>
                <SearchableSelect
                  options={currencies}
                  value={formData.currency || ''}
                  onChange={(val) => handleChange({ target: { name: 'currency', value: val } })}
                  placeholder="Select Currency"
                  className="dc-input"
                />
              </div>

              <div className="dc-checkbox-group dc-mt-md">
                <label className="dc-checkbox-label">
                  <input
                    type="checkbox"
                    name="showFullNumber"
                    checked={formData.showFullNumber}
                    onChange={handleChange}
                  />
                  Show Full Number
                </label>
                <p className="dc-help-text-inline">Check to display the full numeric value (e.g., 1,234,567 instead of 1.2M).</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        {formData.type !== 'Report' && (
          <div className="dc-section dc-border-top">
            <div className="dc-section-header">
              <span className="dc-section-badge">02</span>
              <h3 className="dc-section-title">Stats</h3>
            </div>

            <div className="dc-checkbox-group">
              <label className="dc-checkbox-label">
                <input
                  type="checkbox"
                  name="showPercentageStats"
                  checked={formData.showPercentageStats}
                  onChange={handleChange}
                />
                Show Percentage Stats
              </label>
            </div>

            {formData.showPercentageStats && (
              <div className="dc-form-group dc-mt-md" style={{ maxWidth: '50%' }}>
                <label className="dc-label">Stats Time Interval</label>
                <select
                  className="dc-input"
                  name="statsTimeInterval"
                  value={formData.statsTimeInterval}
                  onChange={handleChange}
                >
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                  <option>Yearly</option>
                </select>
                <p className="dc-help-text-inline">Show percentage difference according to this time interval</p>
              </div>
            )}
          </div>
        )}

        {/* Colors Section */}
        <div className="dc-section dc-border-top">
          <div className="dc-section-header">
            <span className="dc-section-badge">{formData.type !== 'Report' ? '03' : '02'}</span>
            <h3 className="dc-section-title">Colors</h3>
          </div>
          <div className="dc-grid-2-col">
            <div className="dc-col">
              <div className="dc-form-group">
                <label className="dc-label">Color</label>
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
                    className="dc-input dc-input-color"
                    placeholder="Choose a color"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    onClick={() => setActivePicker(activePicker === 'color' ? null : 'color')}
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
            </div>

            <div className="dc-col">
              <div className="dc-form-group">
                <label className="dc-label">Background Color</label>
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
                    className="dc-input dc-input-color"
                    placeholder="Choose a color"
                    name="backgroundColor"
                    value={formData.backgroundColor}
                    onChange={handleChange}
                    onClick={() => setActivePicker(activePicker === 'backgroundColor' ? null : 'backgroundColor')}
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
  );
};

export default NumberCard;