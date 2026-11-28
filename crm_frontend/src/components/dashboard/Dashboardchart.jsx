import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Settings, Edit2 } from 'lucide-react';
import './DashboardChart.css';
import { API_BASE_URL } from '../../config';
import { useDoctypes } from '../doctypes/Doctypes';
import SearchableSelect from '../common/SearchableSelect';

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
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  let max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, v = max;
  let d = max - min;
  s = max === 0 ? 0 : d / max;
  if (max === min) {
    h = 0;
  } else {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [h, s, v];
}

const DashboardChart = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || location.state?.returnUrl || '/dashboard-charts';
  const { doctypes } = useDoctypes();
  const [formData, setFormData] = useState({
    isStandard: false,
    isPublic: false,
    chartName: '',
    timespan: 'Last Year',
    chartType: 'Count',
    timeInterval: 'Yearly',
    documentType: '',
    isTimeSeries: true,
    timeSeriesBasedOn: '',
    type: 'Line',
    showValuesOverChart: false,
    color: '',
    valueBasedOn: '',
    groupByType: 'Count',
    groupByBasedOn: '',
    numberOfGroups: '',
    chartSource: '',
    reportName: '',
    currency: ''
  });
  const [filters, setFilters] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [dateFields, setDateFields] = useState([]);
  const [numericFields, setNumericFields] = useState([]);
  const [currencies, setCurrencies] = useState([]);

  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/currencies`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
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
    fetchCurrencies();
  }, []);

  useEffect(() => {
    const fetchSchemaFields = async () => {
      if (!formData.documentType) {
        setDateFields([]);
        setNumericFields([]);
        return;
      }
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = token ? { "Authorization": `Bearer ${token}` } : {};
        const res = await fetch(`${API_BASE_URL}/system/schema/${formData.documentType}`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (data && data.fields) {
            const dFields = data.fields.filter(
              f => f.fieldtype === 'Date' || f.fieldtype === 'Datetime'
            );
            setDateFields(dFields);
            
            const nFields = data.fields.filter(
              f => f.fieldtype === 'Int' || f.fieldtype === 'Float' || f.fieldtype === 'Currency'
            );
            setNumericFields(nFields);
            
            // If currently selected timeSeriesBasedOn is not in the new list, clear it
            if (formData.timeSeriesBasedOn && !dFields.find(f => f.fieldname === formData.timeSeriesBasedOn)) {
              setFormData(prev => ({ ...prev, timeSeriesBasedOn: '' }));
            }
            
            // If currently selected valueBasedOn is not in the new list, clear it
            if (formData.valueBasedOn && !nFields.find(f => f.fieldname === formData.valueBasedOn)) {
              setFormData(prev => ({ ...prev, valueBasedOn: '' }));
            }
          }
        }
      } catch (e) {
        console.error("Error fetching schema:", e);
      }
    };
    fetchSchemaFields();
  }, [formData.documentType]);

  // Color picker state
  const [hsv, setHsv] = useState([0, 1, 1]);
  const [rgb, setRgb] = useState({ r: 0, g: 0, b: 0 });
  const [customChartSources, setCustomChartSources] = useState([]);
  const [reportSources, setReportSources] = useState([]);

  useEffect(() => {
    const fetchChartSources = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = token ? { "Authorization": `Bearer ${token}` } : {};
        const res = await fetch(`${API_BASE_URL}/custom-dashboards/sources`, { headers });
        if (res.ok) {
          const data = await res.json();
          setCustomChartSources(data);
        }

        const reportsRes = await fetch(`${API_BASE_URL}/reports/`, { headers });
        if (reportsRes.ok) {
          const reportsData = await reportsRes.json();
          setReportSources(reportsData.map(r => r.report_name));
        }
      } catch (e) {
        console.error("Error fetching chart sources:", e);
      }
    };
    fetchChartSources();
  }, []);

  const mapRef = useRef(null);
  const hueRef = useRef(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!showColorPicker) return;
    const c = hexToRgb(formData.color || '#000000');
    setRgb(c);
    setHsv(rgbToHsv(c.r, c.g, c.b));
  }, [formData.color, showColorPicker]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setShowColorPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.chartName) {
      alert("Please enter a Chart Name.");
      return;
    }
    
    if (formData.chartType === 'Report') {
      if (!formData.reportName) {
        alert("Please enter a Report Name.");
        return;
      }
    } else if (formData.chartType === 'Custom') {
      // chartSource is optional or required depending on user preference, but we'll enforce it if it's the only source
      if (!formData.chartSource) {
        alert("Please enter a Chart Source.");
        return;
      }
    } else {
      if (!formData.documentType) {
        alert("Please select a Document Type.");
        return;
      }
    }

    if ((formData.chartType === 'Sum' || formData.chartType === 'Average') && !formData.valueBasedOn) {
      alert("Please enter a Value Based On field.");
      return;
    }

    if (formData.chartType === 'Group By' && !formData.groupByBasedOn) {
      alert("Please enter a Group By Based On field.");
      return;
    }

    try {
      const payload = { ...formData };
      if (payload.numberOfGroups === '') {
        payload.numberOfGroups = null;
      }
      
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/dashboard-charts/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const savedChart = await response.json();
        alert("Dashboard Chart saved successfully!");
        navigate(returnTo, { state: { ...location.state, refresh: true, createdChart: savedChart } });
      } else {
        const errorData = await response.json();
        console.error("Save error:", errorData);
        alert(errorData.detail || "Failed to save Dashboard Chart.");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Network error occurred while saving.");
    }
  };

  const updateColor = (h, s, v) => {
    setHsv([h, s, v]);
    const [r, g, b] = hsvToRgb(h, s, v);
    setRgb({ r, g, b });
    handleColorSelect(rgbToHex(r, g, b));
  };

  const handleMapMove = useCallback((e) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;
    x = Math.max(0, Math.min(x, rect.width));
    y = Math.max(0, Math.min(y, rect.height));
    const s = x / rect.width;
    const v = 1 - (y / rect.height);
    updateColor(hsv[0], s, v);
  }, [hsv]);

  const handleHueMove = useCallback((e) => {
    if (!hueRef.current) return;
    const rect = hueRef.current.getBoundingClientRect();
    let x = e.clientX - rect.left;
    x = Math.max(0, Math.min(x, rect.width));
    const h = x / rect.width;
    updateColor(h, hsv[1], hsv[2]);
  }, [hsv]);

  const onMapPointerDown = (e) => {
    handleMapMove(e);
    const onMove = (moveEvent) => handleMapMove(moveEvent);
    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const onHuePointerDown = (e) => {
    handleHueMove(e);
    const onMove = (moveEvent) => handleHueMove(moveEvent);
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

  const pointerLeft = hsv[1] * 100;
  const pointerTop = (1 - hsv[2]) * 100;
  const hueLeft = hsv[0] * 100;
  const hueBaseColor = rgbToHex(...hsvToRgb(hsv[0], 1, 1));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleAddRoleRow = () => {
    setRoles([...roles, { id: roles.length + 1, role: '' }]);
  };

  const handleColorSelect = (colorCode) => {
    setFormData({ ...formData, color: colorCode });
  };

  return (
    <div className="dc-container">
      {/* Header */}
      <div className="dc-header">
        <div className="dc-header-left">
          <h2 className="dc-title">New Dashboard Chart</h2>
          <span className="dc-badge">Not Saved</span>
        </div>
        <div className="dc-header-right">
          <button type="submit" form="chartForm" className="dc-btn dc-btn-primary">Save</button>
        </div>
      </div>

      {/* Main Content Card */}
      <form id="chartForm" onSubmit={handleSave} className="dc-main-card">
        {/* Top Grid Section */}
        <div className="dc-section">
          <div className="dc-section-header">
            <span className="dc-section-badge">01</span>
            <h3 className="dc-section-title">Chart Details</h3>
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
              <label className="dc-label">Chart Name <span className="text-danger">*</span></label>
              <input
                type="text"
                className="dc-input"
                name="chartName"
                value={formData.chartName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="dc-form-group">
              <label className="dc-label">Chart Type</label>
              <select
                className="dc-input"
                name="chartType"
                value={formData.chartType}
                onChange={handleChange}
              >
                <option value="Count">Count</option>
                <option value="Sum">Sum</option>
                <option value="Average">Average</option>
                <option value="Minimum">Minimum</option>
                <option value="Maximum">Maximum</option>
                <option value="Group By">Group By</option>
                <option value="Custom">Custom</option>
                <option value="Report">Report</option>
              </select>
            </div>

            {(formData.chartType === 'Sum' || formData.chartType === 'Average') && (
              <div className="dc-form-group">
                <label className="dc-label">Value Based On <span className="text-danger">*</span></label>
                <select
                  className="dc-input"
                  name="valueBasedOn"
                  value={formData.valueBasedOn || ''}
                  onChange={handleChange}
                  required
                >
                  <option value=""></option>
                  {numericFields.map(f => (
                    <option key={f.fieldname} value={f.fieldname}>{f.label}</option>
                  ))}
                </select>
              </div>
            )}

            {formData.chartType === 'Report' ? (
              <div className="dc-form-group">
                <label className="dc-label">Report Name <span className="text-danger">*</span></label>
                <SearchableSelect
                  options={reportSources.length > 0 ? reportSources : []}
                  value={formData.reportName || ''}
                  onChange={(val) => handleChange({ target: { name: 'reportName', value: val } })}
                  placeholder="Select Report Name"
                  className="dc-input"
                />
              </div>
            ) : formData.chartType === 'Custom' ? (
              <div className="dc-form-group">
                <label className="dc-label">Chart Source</label>
                <SearchableSelect
                  options={customChartSources.length > 0 ? customChartSources : []}
                  value={formData.chartSource || ''}
                  onChange={(val) => handleChange({ target: { name: 'chartSource', value: val } })}
                  placeholder="Select Chart Source"
                  className="dc-input"
                />
              </div>
            ) : (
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

            {formData.chartType === 'Group By' && (
              <>
                <div className="dc-form-group">
                  <label className="dc-label">Group By Type</label>
                  <select
                    className="dc-input"
                    name="groupByType"
                    value={formData.groupByType || 'Count'}
                    onChange={handleChange}
                  >
                    <option value="Count">Count</option>
                    <option value="Sum">Sum</option>
                    <option value="Average">Average</option>
                    <option value="Minimum">Minimum</option>
                    <option value="Maximum">Maximum</option>
                  </select>
                </div>

                <div className="dc-form-group">
                  <label className="dc-label">Group By Based On <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    className="dc-input"
                    name="groupByBasedOn"
                    value={formData.groupByBasedOn || ''}
                    onChange={handleChange}
                    placeholder="e.g. status"
                    required={formData.chartType === 'Group By'}
                  />
                </div>

                <div className="dc-form-group">
                  <label className="dc-label">Number of Groups</label>
                  <input
                    type="number"
                    className="dc-input"
                    name="numberOfGroups"
                    value={formData.numberOfGroups || ''}
                    onChange={handleChange}
                    placeholder="e.g. 5"
                  />
                </div>
              </>
            )}

            <div className="dc-form-group">
              <label className="dc-label">Time Series Based On</label>
              <select
                className="dc-input"
                name="timeSeriesBasedOn"
                value={formData.timeSeriesBasedOn}
                onChange={handleChange}
              >
                <option value=""></option>
                <option value="created_at">Created On</option>
                <option value="updated_at">Last Modified On</option>
                {dateFields.filter(f => f.fieldname !== 'created_at' && f.fieldname !== 'updated_at').map(f => (
                  <option key={f.fieldname} value={f.fieldname}>{f.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Right Column */}
          <div className="dc-col">
            <div className="dc-checkbox-group">
              <label className="dc-checkbox-label">
                <input
                  type="checkbox"
                  name="isPublic"
                  checked={formData.isPublic}
                  onChange={handleChange}
                />
                Is Public
              </label>
              <p className="dc-help-text-inline">This chart will be available to all Users if this is set</p>
            </div>

            <div className="dc-form-group">
              <label className="dc-label">Timespan</label>
              <select
                className="dc-input"
                name="timespan"
                value={formData.timespan}
                onChange={handleChange}
              >
                <option>Last Year</option>
                <option>Last Quarter</option>
                <option>Last Month</option>
                <option>Last Week</option>
                <option>Select Date Range</option>
              </select>
            </div>

            <div className="dc-form-group">
              <label className="dc-label">Time Interval</label>
              <select
                className="dc-input"
                name="timeInterval"
                value={formData.timeInterval}
                onChange={handleChange}
              >
                <option>Yearly</option>
                <option>Quarterly</option>
                <option>Monthly</option>
                <option>Weekly</option>
                <option>Daily</option>
              </select>
            </div>

            <div className="dc-checkbox-group dc-mt-md">
              <label className="dc-checkbox-label">
                <input
                  type="checkbox"
                  name="isTimeSeries"
                  checked={formData.isTimeSeries}
                  onChange={handleChange}
                />
                Time Series
              </label>
            </div>

            <div className="dc-form-group">
              <label className="dc-label">Type</label>
              <select
                className="dc-input"
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option>Line</option>
                <option>Bar</option>
                <option>Percentage</option>
                <option>Pie</option>
                <option>Donut</option>
              </select>
            </div>

            <div className="dc-checkbox-group dc-mt-md">
              <label className="dc-checkbox-label">
                <input
                  type="checkbox"
                  name="showValuesOverChart"
                  checked={formData.showValuesOverChart}
                  onChange={handleChange}
                />
                Show Values over Chart
              </label>
            </div>

            <div className="dc-form-group">
              <label className="dc-label">Currency</label>
              <SearchableSelect
                options={currencies}
                value={formData.currency || ''}
                onChange={(val) => setFormData({ ...formData, currency: val })}
                placeholder="Select Currency"
                className="dc-input"
              />
            </div>
          </div>
        </div>
        </div>

        {/* Filters Section */}
        <div className="dc-section dc-border-top">
          <div className="dc-section-header">
            <span className="dc-section-badge">02</span>
            <h3 className="dc-section-title">Filters</h3>
          </div>
          <div className="dc-table-container">
            <table className="dc-table">
              <thead>
                <tr>
                  <th>Filter</th>
                  <th>Condition</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {filters.length > 0 ? (
                  filters.map((filter, idx) => (
                    <tr key={idx}>
                      <td><input type="text" className="dc-table-input" /></td>
                      <td><input type="text" className="dc-table-input" /></td>
                      <td><input type="text" className="dc-table-input" /></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center dc-click-to-edit" onClick={() => setFilters([{ filter: '', condition: '', value: '' }])}>
                      Click to Set Filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Chart Options Section */}
        <div className="dc-section dc-border-top">
          <div className="dc-section-header">
            <span className="dc-section-badge">03</span>
            <h3 className="dc-section-title">Chart Options</h3>
          </div>
          <div className="dc-grid-2-col">
            <div className="dc-col">
              <div className="dc-form-group">
                <label className="dc-label">Custom Options</label>
                <textarea 
                  className="dc-input" 
                  rows={5}
                  style={{resize: 'none', backgroundColor: '#f8f9fa', fontFamily: 'monospace'}}
                ></textarea>
                <p className="dc-help-text-inline" style={{marginTop: '4px'}}>Ex: "colors": ["#d1d8dd", "#ff5858"]</p>
                <button className="dc-btn" style={{marginTop: '8px'}}>Expand</button>
              </div>
            </div>
            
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
                    onClick={() => setShowColorPicker(!showColorPicker)}
                  />

                  {showColorPicker && (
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
                              onClick={() => { handleColorSelect(swatch); setShowColorPicker(false); }}
                            />
                          ))}
                        </div>
                      </div>
                      
                      <div className="ccp-section ccp-picker-section">
                        <span className="ccp-label">COLOR PICKER</span>
                        
                        <div 
                          className="ccp-map" 
                          ref={mapRef} 
                          onPointerDown={onMapPointerDown}
                          style={{ backgroundColor: hueBaseColor }}
                        >
                          <div className="ccp-map-white"></div>
                          <div className="ccp-map-black"></div>
                          <div 
                            className="ccp-pointer"
                            style={{ left: `${pointerLeft}%`, top: `${pointerTop}%` }}
                          ></div>
                        </div>

                        <div className="ccp-hue" ref={hueRef} onPointerDown={onHuePointerDown}>
                          <div 
                            className="ccp-hue-pointer"
                            style={{ left: `${hueLeft}%` }}
                          ></div>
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

        {/* Roles Section */}
        <div className="dc-section dc-border-top">
          <div className="dc-section-header">
            <span className="dc-section-badge">04</span>
            <h3 className="dc-section-title">Roles</h3>
          </div>
          <p className="dc-help-text-inline dc-mb-sm">If set, only user with these roles can access this chart. If not set, DocType or Report permissions will be used.</p>
          <div className="dc-table-container">
            <table className="dc-table">
              <thead>
                <tr>
                  <th width="40"><input type="checkbox" /></th>
                  <th width="60">No.</th>
                  <th>Role</th>
                  <th width="50" className="text-center"><Settings size={14} /></th>
                </tr>
              </thead>
              <tbody>
                {roles.length > 0 ? (
                  roles.map((role, index) => (
                    <tr key={role.id}>
                      <td><input type="checkbox" /></td>
                      <td>{index + 1}</td>
                      <td>
                        <input type="text" className="dc-table-input" value={role.role} onChange={() => { }} />
                      </td>
                      <td className="text-center">
                        <button type="button" className="dc-icon-btn"><Edit2 size={14} /></button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="dc-empty-state">
                      <div className="dc-empty-content">
                        <div className="dc-empty-icon">📄</div>
                        <p>No Data</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <button type="button" className="dc-add-row-btn" onClick={handleAddRoleRow}>Add Row</button>
        </div>
      </form>
    </div>
  );
};

      export default DashboardChart;
