import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Settings, Edit2, MoreVertical, Check, Plus, Trash2 } from "lucide-react";
import "./DashboardChart.css";
import { API_BASE_URL } from "../../config";
import { useDoctypes } from "../doctypes/Doctypes";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import CustomizeFormModal from "../CustomizeFormModal";
import TableColumnSettingsModal, { useTableColumnSettings } from "../common/TableColumnSettingsModal";

const pageCss = `
  .clp-dc-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-dc-page .clp-save-btn-compact,
  .clp-dc-page .clp-save-btn-compact .button-outer,
  .clp-dc-page .clp-save-btn-compact .button-inner,
  .clp-dc-page .clp-btn,
  .clp-dc-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
  .clp-dc-page .dc-selected-color-circle,
  .clp-dc-page .dc-color-wheel-icon,
  .clp-dc-page .ccp-swatch {
    border-radius: 4px !important;
  }
  .dc-child-table-wrap {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
    background: var(--clp-card-bg, #ffffff);
  }
  .dc-child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .dc-child-table th {
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #64748b);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    text-align: left;
  }
  .dc-child-table td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .dc-child-table tbody tr:last-child td {
    border-bottom: none;
  }
  .dc-add-row-btn {
    margin-top: 12px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .dc-add-row-btn:hover {
    background: var(--clp-card-bg, #ffffff);
    border-color: #94a3b8;
  }
  .dc-row-action-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--clp-text-secondary, #64748b);
    padding: 5px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .dc-row-action-btn:hover {
    color: #2563eb;
    background: rgba(37, 99, 235, 0.08);
  }
  .dc-row-action-btn.danger:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
`;

const SWATCHES = [
  "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#ec4899", "#22c55e",
  "#6366f1", "#f97316", "#38bdf8", "#34d399", "#a3e635",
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
    default: r = 0; g = 0; b = 0;
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function rgbToHex(r, g, b) {
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase();
}

function hexToRgb(hex) {
  let shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
  let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16),
    }
    : { r: 0, g: 0, b: 0 };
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
      default: h = 0;
    }
    h /= 6;
  }
  return [h, s, v];
}

const renderToggleRow = (id, name, checked, onChange) => (
  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
    <span
      style={{
        fontSize: "13px",
        fontWeight: checked ? 600 : 500,
        color: checked ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)",
      }}
    >
      Active
    </span>
    <ToggleSwitch id={id} name={name} checked={checked} onChange={onChange} />
    <span
      style={{
        fontSize: "13px",
        fontWeight: !checked ? 600 : 500,
        color: !checked ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)",
      }}
    >
      Inactive
    </span>
  </div>
);

const FILTER_TABLE_COLUMNS = [
  { key: "filter", label: "Filter", required: true },
  { key: "condition", label: "Condition" },
  { key: "value", label: "Value" },
];

const ROLE_TABLE_COLUMNS = [
  { key: "role", label: "Role", required: true },
];

const DashboardChart = () => {
  const [showFilterColumnSettings, setShowFilterColumnSettings] = useState(false);
  const [showRoleColumnSettings, setShowRoleColumnSettings] = useState(false);
  const filterCols = useTableColumnSettings("dashboardChartFiltersVisibleColumns", FILTER_TABLE_COLUMNS, ["filter", "condition", "value"]);
  const roleCols = useTableColumnSettings("dashboardChartRolesVisibleColumns", ROLE_TABLE_COLUMNS, ["role"]);
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || location.state?.returnUrl || "/dashboard-charts";
  const { doctypes } = useDoctypes();
  const moreMenuRef = useRef(null);

  const [formData, setFormData] = useState({
    isStandard: false,
    isPublic: false,
    chartName: "",
    timespan: "Last Year",
    chartType: "Count",
    timeInterval: "Yearly",
    documentType: "",
    isTimeSeries: true,
    timeSeriesBasedOn: "",
    type: "Line",
    showValuesOverChart: false,
    color: "",
    valueBasedOn: "",
    groupByType: "Count",
    groupByBasedOn: "",
    numberOfGroups: "",
    chartSource: "",
    reportName: "",
    currency: "",
  });
  const [filters, setFilters] = useState([]);
  const [roles, setRoles] = useState([]);
  const [customOptions, setCustomOptions] = useState("");
  const [expandCustomOptions, setExpandCustomOptions] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [dateFields, setDateFields] = useState([]);
  const [numericFields, setNumericFields] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [saving, setSaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const [hsv, setHsv] = useState([0, 1, 1]);
  const [rgb, setRgb] = useState({ r: 0, g: 0, b: 0 });
  const [customChartSources, setCustomChartSources] = useState([]);
  const [reportSources, setReportSources] = useState([]);

  const mapRef = useRef(null);
  const hueRef = useRef(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/currencies`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const formattedCurrencies = data.map((c) => ({
            value: c.currency_name || c.name || c,
            label: c.currency_name || c.name || c,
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
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch(`${API_BASE_URL}/system/schema/${formData.documentType}`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (data && data.fields) {
            const dFields = data.fields.filter(
              (f) => f.fieldtype === "Date" || f.fieldtype === "Datetime"
            );
            setDateFields(dFields);

            const nFields = data.fields.filter(
              (f) => f.fieldtype === "Int" || f.fieldtype === "Float" || f.fieldtype === "Currency"
            );
            setNumericFields(nFields);

            if (formData.timeSeriesBasedOn && !dFields.find((f) => f.fieldname === formData.timeSeriesBasedOn)) {
              setFormData((prev) => ({ ...prev, timeSeriesBasedOn: "" }));
            }

            if (formData.valueBasedOn && !nFields.find((f) => f.fieldname === formData.valueBasedOn)) {
              setFormData((prev) => ({ ...prev, valueBasedOn: "" }));
            }
          }
        }
      } catch (e) {
        console.error("Error fetching schema:", e);
      }
    };
    fetchSchemaFields();
  }, [formData.documentType]);

  useEffect(() => {
    const fetchChartSources = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch(`${API_BASE_URL}/custom-dashboards/sources`, { headers });
        if (res.ok) {
          const data = await res.json();
          setCustomChartSources(data);
        }

        const reportsRes = await fetch(`${API_BASE_URL}/reports/`, { headers });
        if (reportsRes.ok) {
          const reportsData = await reportsRes.json();
          setReportSources(reportsData.map((r) => r.report_name));
        }
      } catch (e) {
        console.error("Error fetching chart sources:", e);
      }
    };
    fetchChartSources();
  }, []);

  useEffect(() => {
    if (!showColorPicker) return;
    const c = hexToRgb(formData.color || "#000000");
    setRgb(c);
    setHsv(rgbToHsv(c.r, c.g, c.b));
  }, [formData.color, showColorPicker]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setShowColorPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleGoBack = () => {
    if (location.state?.returnUrl || location.state?.returnTo) {
      navigate(returnTo, { state: location.state });
    } else {
      navigate("/dashboard-charts");
    }
  };

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.chartName) {
      alert("Please enter a Chart Name.");
      return;
    }

    if (formData.chartType === "Report") {
      if (!formData.reportName) {
        alert("Please enter a Report Name.");
        return;
      }
    } else if (formData.chartType === "Custom") {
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

    if ((formData.chartType === "Sum" || formData.chartType === "Average") && !formData.valueBasedOn) {
      alert("Please enter a Value Based On field.");
      return;
    }

    if (formData.chartType === "Group By" && !formData.groupByBasedOn) {
      alert("Please enter a Group By Based On field.");
      return;
    }

    setSaving(true);
    try {
      const payload = { ...formData };
      if (payload.numberOfGroups === "") {
        payload.numberOfGroups = null;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/dashboard-charts/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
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
    } finally {
      setSaving(false);
    }
  };

  const handleColorSelect = (colorCode) => {
    setFormData((prev) => ({ ...prev, color: colorCode }));
  };

  const updateColor = (h, s, v) => {
    setHsv([h, s, v]);
    const [r, g, b] = hsvToRgb(h, s, v);
    setRgb({ r, g, b });
    handleColorSelect(rgbToHex(r, g, b));
  };

  const handleMapMove = useCallback(
    (e) => {
      if (!mapRef.current) return;
      const rect = mapRef.current.getBoundingClientRect();
      let x = e.clientX - rect.left;
      let y = e.clientY - rect.top;
      x = Math.max(0, Math.min(x, rect.width));
      y = Math.max(0, Math.min(y, rect.height));
      const s = x / rect.width;
      const v = 1 - y / rect.height;
      updateColor(hsv[0], s, v);
    },
    [hsv]
  );

  const handleHueMove = useCallback(
    (e) => {
      if (!hueRef.current) return;
      const rect = hueRef.current.getBoundingClientRect();
      let x = e.clientX - rect.left;
      x = Math.max(0, Math.min(x, rect.width));
      const h = x / rect.width;
      updateColor(h, hsv[1], hsv[2]);
    },
    [hsv]
  );

  const onMapPointerDown = (e) => {
    handleMapMove(e);
    const onMove = (moveEvent) => handleMapMove(moveEvent);
    const onUp = () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  };

  const onHuePointerDown = (e) => {
    handleHueMove(e);
    const onMove = (moveEvent) => handleHueMove(moveEvent);
    const onUp = () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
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
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddRoleRow = () => {
    setRoles((prev) => [...prev, { id: Date.now(), role: "" }]);
  };

  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page clp-dc-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={handleGoBack}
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

            <div className="clp-title-row">
              <h1 className="clp-title">New Dashboard Chart</h1>
              <span className="clp-status-pill">
                <span className="clp-status-dot" />
                Not Saved
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {menuOpen && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={() => {
                      setMenuOpen(false);
                      setShowCustomizeModal(true);
                    }}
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
              onClick={handleGoBack}
            >
              Discard
            </button>

            <button
              type="submit"
              form="chartForm"
              className="primary-btn-3d clp-save-btn-compact"
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <Check size={14} strokeWidth={2.5} />
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        <main className="clp-workspace">
          <div className="clp-container">
            <form id="chartForm" onSubmit={handleSave} className="clp-form-column">
              {/* Section 01: Chart Details */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Chart Details</h2>
                      <p className="clp-section-desc">Configure data source, chart type, and time series settings</p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="clp-grid-2">
                    <div className="clp-form-group">
                      <label className="clp-label">Is Standard</label>
                      {renderToggleRow("dc-is-standard", "isStandard", formData.isStandard, handleChange)}
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Is Public</label>
                      {renderToggleRow("dc-is-public", "isPublic", formData.isPublic, handleChange)}
                      <p style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)", marginTop: "4px" }}>
                        This chart will be available to all Users if this is set
                      </p>
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">
                        Chart Name <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <input
                        type="text"
                        className="clp-input"
                        name="chartName"
                        value={formData.chartName}
                        onChange={handleChange}
                        placeholder="Enter Chart Name"
                        required
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Timespan</label>
                      <select
                        className="clp-input"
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

                    <div className="clp-form-group">
                      <label className="clp-label">Chart Type</label>
                      <select
                        className="clp-input"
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

                    <div className="clp-form-group">
                      <label className="clp-label">Time Interval</label>
                      <select
                        className="clp-input"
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

                    {(formData.chartType === "Sum" || formData.chartType === "Average") && (
                      <div className="clp-form-group">
                        <label className="clp-label">
                          Value Based On <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <select
                          className="clp-input"
                          name="valueBasedOn"
                          value={formData.valueBasedOn || ""}
                          onChange={handleChange}
                          required
                        >
                          <option value=""></option>
                          {numericFields.map((f) => (
                            <option key={f.fieldname} value={f.fieldname}>{f.label}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {formData.chartType === "Report" ? (
                      <div className="clp-form-group">
                        <label className="clp-label">
                          Report Name <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <SearchableSelect
                          options={reportSources.length > 0 ? reportSources : []}
                          value={formData.reportName || ""}
                          onChange={(val) => handleChange({ target: { name: "reportName", value: val } })}
                          placeholder="Select Report Name"
                          className="clp-input"
                        />
                      </div>
                    ) : formData.chartType === "Custom" ? (
                      <div className="clp-form-group">
                        <label className="clp-label">Chart Source</label>
                        <SearchableSelect
                          options={customChartSources.length > 0 ? customChartSources : []}
                          value={formData.chartSource || ""}
                          onChange={(val) => handleChange({ target: { name: "chartSource", value: val } })}
                          placeholder="Select Chart Source"
                          className="clp-input"
                        />
                      </div>
                    ) : (
                      <div className="clp-form-group">
                        <label className="clp-label">
                          Document Type <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <SearchableSelect
                          options={doctypes}
                          value={formData.documentType || ""}
                          onChange={(val) => handleChange({ target: { name: "documentType", value: val } })}
                          placeholder="Select DocType"
                          className="clp-input"
                          required={true}
                        />
                      </div>
                    )}

                    <div className="clp-form-group">
                      <label className="clp-label">Type</label>
                      <select
                        className="clp-input"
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

                    {formData.chartType === "Group By" && (
                      <>
                        <div className="clp-form-group">
                          <label className="clp-label">Group By Type</label>
                          <select
                            className="clp-input"
                            name="groupByType"
                            value={formData.groupByType || "Count"}
                            onChange={handleChange}
                          >
                            <option value="Count">Count</option>
                            <option value="Sum">Sum</option>
                            <option value="Average">Average</option>
                            <option value="Minimum">Minimum</option>
                            <option value="Maximum">Maximum</option>
                          </select>
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">
                            Group By Based On <span style={{ color: "#ef4444" }}>*</span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            name="groupByBasedOn"
                            value={formData.groupByBasedOn || ""}
                            onChange={handleChange}
                            placeholder="e.g. status"
                            required={formData.chartType === "Group By"}
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">Number of Groups</label>
                          <input
                            type="number"
                            className="clp-input"
                            name="numberOfGroups"
                            value={formData.numberOfGroups || ""}
                            onChange={handleChange}
                            placeholder="e.g. 5"
                          />
                        </div>
                      </>
                    )}

                    <div className="clp-form-group">
                      <label className="clp-label">Time Series Based On</label>
                      <select
                        className="clp-input"
                        name="timeSeriesBasedOn"
                        value={formData.timeSeriesBasedOn}
                        onChange={handleChange}
                      >
                        <option value=""></option>
                        <option value="created_at">Created On</option>
                        <option value="updated_at">Last Modified On</option>
                        {dateFields
                          .filter((f) => f.fieldname !== "created_at" && f.fieldname !== "updated_at")
                          .map((f) => (
                            <option key={f.fieldname} value={f.fieldname}>{f.label}</option>
                          ))}
                      </select>
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Currency</label>
                      <SearchableSelect
                        options={currencies}
                        value={formData.currency || ""}
                        onChange={(val) => setFormData((prev) => ({ ...prev, currency: val }))}
                        placeholder="Select Currency"
                        className="clp-input"
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Time Series</label>
                      {renderToggleRow("dc-is-time-series", "isTimeSeries", formData.isTimeSeries, handleChange)}
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Show Values over Chart</label>
                      {renderToggleRow(
                        "dc-show-values",
                        "showValuesOverChart",
                        formData.showValuesOverChart,
                        handleChange
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 02: Filters */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">02</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Filters</h2>
                      <p className="clp-section-desc">Configure filter rules for chart data</p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="dc-child-table-wrap">
                    <table className="dc-child-table">
                      <thead>
                        <tr>
                          {filterCols.visibleColumns.includes("filter") && <th>Filter</th>}
                          {filterCols.visibleColumns.includes("condition") && <th>Condition</th>}
                          {filterCols.visibleColumns.includes("value") && <th>Value</th>}
                          <th style={{ width: "60px", textAlign: "center" }}>
                            <button
                              type="button"
                              className="dc-row-action-btn"
                              title="Configure Table Columns"
                              onClick={() => setShowFilterColumnSettings(true)}
                            >
                              <Settings size={14} />
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filters.length > 0 ? (
                          filters.map((filter, idx) => (
                            <tr key={idx}>
                              {filterCols.visibleColumns.includes("filter") && (
                                <td>
                                  <input
                                    type="text"
                                    className="clp-input"
                                    value={filter.filter || ""}
                                    onChange={(e) =>
                                      setFilters((prev) =>
                                        prev.map((f, i) => (i === idx ? { ...f, filter: e.target.value } : f))
                                      )
                                    }
                                  />
                                </td>
                              )}
                              {filterCols.visibleColumns.includes("condition") && (
                                <td>
                                  <input
                                    type="text"
                                    className="clp-input"
                                    value={filter.condition || ""}
                                    onChange={(e) =>
                                      setFilters((prev) =>
                                        prev.map((f, i) => (i === idx ? { ...f, condition: e.target.value } : f))
                                      )
                                    }
                                  />
                                </td>
                              )}
                              {filterCols.visibleColumns.includes("value") && (
                                <td>
                                  <input
                                    type="text"
                                    className="clp-input"
                                    value={filter.value || ""}
                                    onChange={(e) =>
                                      setFilters((prev) =>
                                        prev.map((f, i) => (i === idx ? { ...f, value: e.target.value } : f))
                                      )
                                    }
                                  />
                                </td>
                              )}
                              <td style={{ textAlign: "center" }}>
                                <button
                                  type="button"
                                  className="dc-row-action-btn danger"
                                  title="Remove Row"
                                  onClick={() => setFilters((prev) => prev.filter((_, i) => i !== idx))}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={filterCols.visibleColumns.length + 1}
                              style={{ padding: "24px", textAlign: "center", cursor: "pointer", color: "#2563eb", fontWeight: 600 }}
                              onClick={() => setFilters([{ filter: "", condition: "", value: "" }])}
                            >
                              Click to Set Filters
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              {/* Section 03: Chart Options */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">03</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Chart Options</h2>
                      <p className="clp-section-desc">Customize chart colors and JSON options</p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="clp-grid-2">
                    <div className="clp-form-group">
                      <label className="clp-label">Custom Options</label>
                      <textarea
                        className="clp-input"
                        rows={expandCustomOptions ? 10 : 5}
                        value={customOptions}
                        onChange={(e) => setCustomOptions(e.target.value)}
                        style={{
                          height: "auto",
                          padding: "10px 12px",
                          resize: "vertical",
                          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                        }}
                      />
                      <p style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)", marginTop: "6px" }}>
                        Ex: "colors": ["#d1d8dd", "#ff5858"]
                      </p>
                      <button
                        type="button"
                        className="dc-add-row-btn"
                        onClick={() => setExpandCustomOptions((prev) => !prev)}
                      >
                        {expandCustomOptions ? "Collapse" : "Expand"}
                      </button>
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Color</label>
                      <div className="dc-color-picker-wrapper">
                        <span className="dc-color-icon">
                          {formData.color ? (
                            <div className="dc-selected-color-circle" style={{ backgroundColor: formData.color }} />
                          ) : (
                            <div className="dc-color-wheel-icon">
                              <div className="dc-color-wheel-inner" />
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
                                    onClick={() => {
                                      handleColorSelect(swatch);
                                      setShowColorPicker(false);
                                    }}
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
                                <div className="ccp-map-white" />
                                <div className="ccp-map-black" />
                                <div
                                  className="ccp-pointer"
                                  style={{ left: `${pointerLeft}%`, top: `${pointerTop}%` }}
                                />
                              </div>

                              <div className="ccp-hue" ref={hueRef} onPointerDown={onHuePointerDown}>
                                <div className="ccp-hue-pointer" style={{ left: `${hueLeft}%` }} />
                              </div>

                              <div className="ccp-rgb-inputs">
                                <div className="ccp-input-group">
                                  <input type="number" min="0" max="255" value={rgb.r} onChange={(e) => handleRgbChange("r", e.target.value)} />
                                  <label>R</label>
                                </div>
                                <div className="ccp-input-group">
                                  <input type="number" min="0" max="255" value={rgb.g} onChange={(e) => handleRgbChange("g", e.target.value)} />
                                  <label>G</label>
                                </div>
                                <div className="ccp-input-group">
                                  <input type="number" min="0" max="255" value={rgb.b} onChange={(e) => handleRgbChange("b", e.target.value)} />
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
              </section>

              {/* Section 04: Roles */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">04</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Roles</h2>
                      <p className="clp-section-desc">
                        If set, only users with these roles can access this chart. If not set, DocType or Report permissions will be used.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="dc-child-table-wrap">
                    <table className="dc-child-table">
                      <thead>
                        <tr>
                          <th style={{ width: "40px" }}><input type="checkbox" style={{ width: "15px", height: "15px" }} /></th>
                          <th style={{ width: "60px" }}>No.</th>
                          {roleCols.visibleColumns.includes("role") && <th>Role <span style={{ color: "#ef4444" }}>*</span></th>}
                          <th style={{ width: "80px", textAlign: "center" }}>
                            <button
                              type="button"
                              className="dc-row-action-btn"
                              title="Configure Table Columns"
                              onClick={() => setShowRoleColumnSettings(true)}
                            >
                              <Settings size={14} />
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {roles.length > 0 ? (
                          roles.map((role, index) => (
                            <tr key={role.id}>
                              <td><input type="checkbox" style={{ width: "15px", height: "15px" }} /></td>
                              <td>{index + 1}</td>
                              {roleCols.visibleColumns.includes("role") && (
                                <td>
                                  <input
                                    type="text"
                                    className="clp-input"
                                    value={role.role}
                                    onChange={(e) =>
                                      setRoles((prev) =>
                                        prev.map((r) => (r.id === role.id ? { ...r, role: e.target.value } : r))
                                      )
                                    }
                                  />
                                </td>
                              )}
                              <td style={{ textAlign: "center" }}>
                                <div style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                  <button type="button" className="dc-row-action-btn"><Edit2 size={14} /></button>
                                  <button
                                    type="button"
                                    className="dc-row-action-btn danger"
                                    onClick={() => setRoles((prev) => prev.filter((r) => r.id !== role.id))}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={4} style={{ padding: "28px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                              No Data
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <button type="button" className="dc-add-row-btn" onClick={handleAddRoleRow}>
                    <Plus size={14} /> Add Row
                  </button>
                </div>
              </section>
            </form>
          </div>
        </main>

        {showCustomizeModal && (
          <CustomizeFormModal
            doctype="Dashboard Chart"
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            discoveredSections={[
              {
                key: "main",
                label: "Chart Details",
                order: 1,
                columns: 2,
                fields: [
                  { fieldname: "chartName", label: "Chart Name", fieldtype: "Data", reqd: 1, order: 1 },
                  { fieldname: "chartType", label: "Chart Type", fieldtype: "Select", order: 2 },
                  { fieldname: "documentType", label: "Document Type", fieldtype: "Link", order: 3 },
                  { fieldname: "timespan", label: "Timespan", fieldtype: "Select", order: 4 },
                  { fieldname: "timeInterval", label: "Time Interval", fieldtype: "Select", order: 5 },
                  { fieldname: "type", label: "Type", fieldtype: "Select", order: 6 },
                  { fieldname: "currency", label: "Currency", fieldtype: "Link", order: 7 },
                  { fieldname: "isStandard", label: "Is Standard", fieldtype: "Check", order: 8 },
                  { fieldname: "isPublic", label: "Is Public", fieldtype: "Check", order: 9 },
                ],
              },
              {
                key: "filters",
                label: "Filters",
                order: 2,
                columns: 2,
                fields: [{ fieldname: "filters", label: "Filters", fieldtype: "Table", order: 1 }],
              },
              {
                key: "chart_options",
                label: "Chart Options",
                order: 3,
                columns: 2,
                fields: [{ fieldname: "color", label: "Color", fieldtype: "Data", order: 1 }],
              },
              {
                key: "roles",
                label: "Roles",
                order: 4,
                columns: 2,
                fields: [{ fieldname: "roles", label: "Roles", fieldtype: "Table", order: 1 }],
              },
            ]}
          />
        )}

        <TableColumnSettingsModal
          isOpen={showFilterColumnSettings}
          onClose={() => setShowFilterColumnSettings(false)}
          title="Configure Filters Table Columns"
          columns={FILTER_TABLE_COLUMNS}
          visibleColumns={filterCols.visibleColumns}
          onToggleColumn={filterCols.toggleColumn}
          onResetToDefault={filterCols.resetToDefault}
        />

        <TableColumnSettingsModal
          isOpen={showRoleColumnSettings}
          onClose={() => setShowRoleColumnSettings(false)}
          title="Configure Roles Table Columns"
          columns={ROLE_TABLE_COLUMNS}
          visibleColumns={roleCols.visibleColumns}
          onToggleColumn={roleCols.toggleColumn}
          onResetToDefault={roleCols.resetToDefault}
        />
      </div>
    </>
  );
};

export default DashboardChart;
