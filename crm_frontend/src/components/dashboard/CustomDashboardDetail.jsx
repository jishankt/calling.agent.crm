import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Settings, Edit2, MoreVertical, Check, Plus, Trash2 } from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import TableColumnSettingsModal, { useTableColumnSettings } from "../common/TableColumnSettingsModal";

const pageCss = `
  .clp-cd-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-cd-page .clp-save-btn-compact,
  .clp-cd-page .clp-save-btn-compact .button-outer,
  .clp-cd-page .clp-save-btn-compact .button-inner,
  .clp-cd-page .clp-btn,
  .clp-cd-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
  .cd-child-table-wrap {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: visible;
    background: var(--clp-card-bg, #ffffff);
  }
  .cd-child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .cd-child-table th {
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
  .cd-child-table td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .cd-child-table tbody tr:last-child td {
    border-bottom: none;
  }
  .cd-child-select {
    width: 100%;
    height: 36px;
    padding: 0 10px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px;
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
  }
  .cd-child-select:focus {
    border-color: #2563eb;
  }
  .cd-row-action-btn {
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
  .cd-row-action-btn:hover {
    color: #2563eb;
    background: rgba(37, 99, 235, 0.08);
  }
  .cd-row-action-btn.danger:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .cd-add-row-btn {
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
  .cd-add-row-btn:hover {
    background: var(--clp-card-bg, #ffffff);
    border-color: #94a3b8;
  }
  .cd-code-editor {
    display: flex;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px;
    background: var(--clp-card-subtle, #f8fafc);
    overflow: hidden;
  }
  .cd-code-lines {
    padding: 10px 12px;
    background: var(--clp-card-bg, #ffffff);
    border-right: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-muted, #94a3b8);
    font-size: 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    user-select: none;
    text-align: right;
  }
  .cd-code-textarea {
    flex: 1;
    border: none;
    background: transparent;
    padding: 10px 12px;
    font-size: 13px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: var(--clp-text-primary, #0f172a);
    outline: none;
    resize: vertical;
  }
`;

const CHART_TABLE_COLUMNS = [
  { key: "chart", label: "Chart", required: true },
  { key: "width", label: "Width" },
];

const CARD_TABLE_COLUMNS = [
  { key: "card", label: "Card", required: true },
];

const CustomDashboardDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);

  const [showChartColumnSettings, setShowChartColumnSettings] = useState(false);
  const [showCardColumnSettings, setShowCardColumnSettings] = useState(false);
  const chartCols = useTableColumnSettings("customDashboardChartsVisibleColumns", CHART_TABLE_COLUMNS, ["chart", "width"]);
  const cardCols = useTableColumnSettings("customDashboardCardsVisibleColumns", CARD_TABLE_COLUMNS, ["card"]);

  const [dashboardName, setDashboardName] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [isStandard, setIsStandard] = useState(false);
  const [chartOptions, setChartOptions] = useState("");
  const [expandChartOptions, setExpandChartOptions] = useState(false);

  const [charts, setCharts] = useState([{ id: 1, chart: "", width: "Half" }]);
  const [cards, setCards] = useState([]);

  const [availableCharts, setAvailableCharts] = useState([]);
  const [availableChartObjects, setAvailableChartObjects] = useState([]);
  const [availableCards, setAvailableCards] = useState([]);
  const [availableCardObjects, setAvailableCardObjects] = useState([]);

  const [saving, setSaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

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
    if (id) {
      if (location.state?.preservedState) {
        setDashboardName(location.state.preservedState.dashboardName);
        setIsDefault(location.state.preservedState.isDefault);
        setIsStandard(location.state.preservedState.isStandard);
        setChartOptions(location.state.preservedState.chartOptions);
        setCharts(location.state.preservedState.charts);
        setCards(location.state.preservedState.cards);
      } else {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        fetch(`${API_BASE_URL}/custom-dashboards/${id}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        })
          .then((res) => res.json())
          .then((data) => {
            setDashboardName(data.dashboardName || "");
            setIsDefault(data.isDefault || false);
            setIsStandard(data.isStandard || false);
            setCharts(
              data.charts && data.charts.length > 0
                ? data.charts
                : [{ id: 1, chart: "", width: "Half" }]
            );
            setCards(data.cards || []);
            setChartOptions(data.chartOptions || "");
          })
          .catch((err) => console.error("Error fetching dashboard details:", err));
      }
    }
  }, [id, location.state?.preservedState]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    fetch(`${API_BASE_URL}/dashboard-charts/`, { headers })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAvailableChartObjects(data);
          setAvailableCharts(data.map((c) => c.chartName || "Unnamed Chart"));
        }
      })
      .catch((err) => console.error("Error fetching charts:", err));

    fetch(`${API_BASE_URL}/number-cards/`, { headers })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAvailableCardObjects(data);
          setAvailableCards(data.map((c) => c.label || "Unnamed Card"));
        }
      })
      .catch((err) => console.error("Error fetching cards:", err));
  }, []);

  useEffect(() => {
    if (location.state?.createdChart && location.state?.fromChartId) {
      handleChartChange(location.state.fromChartId, "chart", location.state.createdChart.chartName);
      if (!availableCharts.includes(location.state.createdChart.chartName)) {
        setAvailableCharts((prev) => [...prev, location.state.createdChart.chartName]);
      }
      navigate(location.pathname, { replace: true, state: {} });
    }

    if (location.state?.createdCard && location.state?.fromCardId) {
      handleCardChange(location.state.fromCardId, "card", location.state.createdCard.label);
      if (!availableCards.includes(location.state.createdCard.label)) {
        setAvailableCards((prev) => [...prev, location.state.createdCard.label]);
      }
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location]);

  const handleAddChartRow = () => {
    setCharts((prev) => [...prev, { id: Date.now(), chart: "", width: "Half" }]);
  };

  const handleChartChange = (chartId, field, value) => {
    setCharts((prev) => prev.map((c) => (c.id === chartId ? { ...c, [field]: value } : c)));
  };

  const handleRemoveChartRow = (chartId) => {
    setCharts((prev) => prev.filter((c) => c.id !== chartId));
  };

  const handleAddCardRow = () => {
    setCards((prev) => [...prev, { id: Date.now(), card: "" }]);
  };

  const handleCardChange = (cardId, field, value) => {
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, [field]: value } : c)));
  };

  const handleRemoveCardRow = (cardId) => {
    setCards((prev) => prev.filter((c) => c.id !== cardId));
  };

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!dashboardName) {
      alert("Please enter a Dashboard Name.");
      return;
    }

    setSaving(true);
    const payload = {
      dashboardName,
      isDefault,
      isStandard,
      charts: charts.filter((c) => c.chart),
      cards: cards.filter((c) => c.card),
    };

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/custom-dashboards/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("Dashboard saved successfully!");
        navigate("/custom-dashboards");
      } else {
        const errorData = await response.json();
        console.error("Save error:", errorData);
        alert(errorData.detail || "Failed to save Dashboard.");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Network error occurred while saving.");
    } finally {
      setSaving(false);
    }
  };

  const preservedState = { dashboardName, isDefault, isStandard, chartOptions, charts, cards };

  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page clp-cd-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/custom-dashboards")}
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
              <h1 className="clp-title">{dashboardName || "Edit Dashboard"}</h1>
              <span
                className="clp-status-pill"
                style={{ background: "rgba(16, 185, 129, 0.12)", color: "#059669", borderColor: "rgba(16, 185, 129, 0.35)" }}
              >
                <span className="clp-status-dot" style={{ background: "#059669" }} />
                Saved
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate(`/custom-dashboards/${id}/view`)}
            >
              Show Dashboard
            </button>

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
              onClick={() => navigate("/custom-dashboards")}
            >
              Discard
            </button>

            <button
              type="submit"
              form="customDashboardForm"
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
            <form id="customDashboardForm" onSubmit={handleSave} className="clp-form-column">
              {/* Section 01: Dashboard Details */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Dashboard Details</h2>
                      <p className="clp-section-desc">Update dashboard name and visibility options</p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="clp-grid-2">
                    <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                      <label className="clp-label">
                        Dashboard Name <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <input
                        type="text"
                        className="clp-input"
                        value={dashboardName}
                        onChange={(e) => setDashboardName(e.target.value)}
                        placeholder="Enter Dashboard Name"
                        required
                      />
                    </div>
                  </div>

                  <div className="clp-grid-2" style={{ marginTop: "16px" }}>
                    <div className="clp-form-group">
                      <label className="clp-label">Is Default</label>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: isDefault ? 600 : 500,
                            color: isDefault ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)",
                          }}
                        >
                          Active
                        </span>
                        <ToggleSwitch
                          id="cd-detail-is-default"
                          name="isDefault"
                          checked={isDefault}
                          onChange={(e) => setIsDefault(e.target.checked)}
                        />
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: !isDefault ? 600 : 500,
                            color: !isDefault ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)",
                          }}
                        >
                          Inactive
                        </span>
                      </div>
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Is Standard</label>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: isStandard ? 600 : 500,
                            color: isStandard ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)",
                          }}
                        >
                          Active
                        </span>
                        <ToggleSwitch
                          id="cd-detail-is-standard"
                          name="isStandard"
                          checked={isStandard}
                          onChange={(e) => setIsStandard(e.target.checked)}
                        />
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: !isStandard ? 600 : 500,
                            color: !isStandard ? "var(--clp-text-primary, #0f172a)" : "var(--clp-text-muted, #94a3b8)",
                          }}
                        >
                          Inactive
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 02: Charts */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">02</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Charts</h2>
                      <p className="clp-section-desc">Add and arrange charts for this dashboard</p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="cd-child-table-wrap">
                    <table className="cd-child-table">
                      <thead>
                        <tr>
                          <th style={{ width: "40px" }}><input type="checkbox" style={{ width: "15px", height: "15px" }} /></th>
                          <th style={{ width: "60px" }}>No.</th>
                          {chartCols.visibleColumns.includes("chart") && <th>Chart <span style={{ color: "#ef4444" }}>*</span></th>}
                          {chartCols.visibleColumns.includes("width") && <th style={{ width: "160px" }}>Width</th>}
                          <th style={{ width: "80px", textAlign: "center" }}>
                            <button
                              type="button"
                              className="cd-row-action-btn"
                              title="Configure Table Columns"
                              onClick={() => setShowChartColumnSettings(true)}
                            >
                              <Settings size={14} />
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {charts.map((chart, index) => (
                          <tr key={chart.id}>
                            <td><input type="checkbox" style={{ width: "15px", height: "15px" }} /></td>
                            <td>{index + 1}</td>
                            {chartCols.visibleColumns.includes("chart") && (
                              <td>
                                <SearchableSelect
                                  value={chart.chart}
                                  onChange={(val) => handleChartChange(chart.id, "chart", val)}
                                  options={availableCharts}
                                  placeholder="Select Chart..."
                                  onCreateNew={() =>
                                    navigate("/dashboard-charts/new", {
                                      state: { returnUrl: location.pathname, fromChartId: chart.id, preservedState },
                                    })
                                  }
                                  createNewText="+ Create a new Dashboard Chart"
                                  className="cd-table-input"
                                />
                              </td>
                            )}
                            {chartCols.visibleColumns.includes("width") && (
                              <td>
                                <select
                                  className="cd-child-select"
                                  value={chart.width}
                                  onChange={(e) => handleChartChange(chart.id, "width", e.target.value)}
                                >
                                  <option>Half</option>
                                  <option>Full</option>
                                </select>
                              </td>
                            )}
                            <td style={{ textAlign: "center" }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                <button
                                  type="button"
                                  className="cd-row-action-btn"
                                  title="Edit Chart"
                                  onClick={() => {
                                    if (chart.chart) {
                                      const foundChart = availableChartObjects.find((c) => c.chartName === chart.chart);
                                      if (foundChart && foundChart.id) {
                                        navigate(`/dashboard-charts/${foundChart.id}`, {
                                          state: { returnUrl: location.pathname, preservedState },
                                        });
                                      } else {
                                        alert("Cannot edit this chart, please save first or select a valid chart.");
                                      }
                                    }
                                  }}
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="cd-row-action-btn danger"
                                  title="Remove Row"
                                  onClick={() => handleRemoveChartRow(chart.id)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button type="button" className="cd-add-row-btn" onClick={handleAddChartRow}>
                    <Plus size={14} /> Add Row
                  </button>
                </div>
              </section>

              {/* Section 03: Chart Options */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">03</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Chart Options</h2>
                      <p className="clp-section-desc">Set default JSON options for all charts on this dashboard</p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="cd-code-editor">
                    <div className="cd-code-lines">
                      <span>1</span>
                    </div>
                    <textarea
                      className="cd-code-textarea"
                      rows={expandChartOptions ? 12 : 5}
                      value={chartOptions}
                      onChange={(e) => setChartOptions(e.target.value)}
                      placeholder='{"colors": ["#2563eb", "#10b981"]}'
                    />
                  </div>
                  <p style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)", marginTop: "8px" }}>
                    Set Default Options for all charts on this Dashboard (Ex: "colors": ["#d1d8dd", "#ff5858"])
                  </p>
                  <button
                    type="button"
                    className="cd-add-row-btn"
                    onClick={() => setExpandChartOptions((prev) => !prev)}
                  >
                    {expandChartOptions ? "Collapse" : "Expand"}
                  </button>
                </div>
              </section>

              {/* Section 04: Cards */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">04</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Cards</h2>
                      <p className="clp-section-desc">Add number cards to display key metrics</p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="cd-child-table-wrap">
                    <table className="cd-child-table">
                      <thead>
                        <tr>
                          <th style={{ width: "40px" }}><input type="checkbox" style={{ width: "15px", height: "15px" }} /></th>
                          <th style={{ width: "60px" }}>No.</th>
                          {cardCols.visibleColumns.includes("card") && <th>Card <span style={{ color: "#ef4444" }}>*</span></th>}
                          <th style={{ width: "80px", textAlign: "center" }}>
                            <button
                              type="button"
                              className="cd-row-action-btn"
                              title="Configure Table Columns"
                              onClick={() => setShowCardColumnSettings(true)}
                            >
                              <Settings size={14} />
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {cards.length > 0 ? (
                          cards.map((card, index) => (
                            <tr key={card.id}>
                              <td><input type="checkbox" style={{ width: "15px", height: "15px" }} /></td>
                              <td>{index + 1}</td>
                              {cardCols.visibleColumns.includes("card") && (
                                <td>
                                  <SearchableSelect
                                    value={card.card}
                                    onChange={(val) => handleCardChange(card.id, "card", val)}
                                    options={availableCards}
                                    placeholder="Select Card..."
                                    onCreateNew={() =>
                                      navigate("/number-cards/new", {
                                        state: { returnUrl: location.pathname, fromCardId: card.id, preservedState },
                                      })
                                    }
                                    createNewText="+ Create a new Number Card"
                                    className="cd-table-input"
                                  />
                                </td>
                              )}
                              <td style={{ textAlign: "center" }}>
                                <div style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                  <button
                                    className="cd-row-action-btn"
                                    type="button"
                                    title="Edit Card"
                                    onClick={() => {
                                      if (card.card) {
                                        const foundCard = availableCardObjects.find((c) => c.label === card.card);
                                        if (foundCard && foundCard.id) {
                                          navigate(`/number-cards/${foundCard.id}`, {
                                            state: { returnUrl: location.pathname, preservedState },
                                          });
                                        } else {
                                          alert("Cannot edit this card, please save first or select a valid card.");
                                        }
                                      }
                                    }}
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className="cd-row-action-btn danger"
                                    title="Remove Row"
                                    onClick={() => handleRemoveCardRow(card.id)}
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
                  <button type="button" className="cd-add-row-btn" onClick={handleAddCardRow}>
                    <Plus size={14} /> Add Row
                  </button>
                </div>
              </section>
            </form>
          </div>
        </main>

        {showCustomizeModal && (
          <CustomizeFormModal
            doctype="Custom Dashboard"
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            discoveredSections={[
              {
                key: "main",
                label: "Dashboard Details",
                order: 1,
                columns: 2,
                fields: [
                  { fieldname: "dashboardName", label: "Dashboard Name", fieldtype: "Data", reqd: 1, order: 1 },
                  { fieldname: "isDefault", label: "Is Default", fieldtype: "Check", reqd: 0, order: 2 },
                  { fieldname: "isStandard", label: "Is Standard", fieldtype: "Check", reqd: 0, order: 3 },
                ],
              },
              {
                key: "charts",
                label: "Charts",
                order: 2,
                columns: 2,
                fields: [
                  { fieldname: "charts", label: "Charts", fieldtype: "Table", order: 1 },
                ],
              },
              {
                key: "chart_options",
                label: "Chart Options",
                order: 3,
                columns: 2,
                fields: [
                  { fieldname: "chartOptions", label: "Chart Options", fieldtype: "Text", order: 1 },
                ],
              },
              {
                key: "cards",
                label: "Cards",
                order: 4,
                columns: 2,
                fields: [
                  { fieldname: "cards", label: "Cards", fieldtype: "Table", order: 1 },
                ],
              },
            ]}
          />
        )}

        <TableColumnSettingsModal
          isOpen={showChartColumnSettings}
          onClose={() => setShowChartColumnSettings(false)}
          title="Configure Charts Table Columns"
          columns={CHART_TABLE_COLUMNS}
          visibleColumns={chartCols.visibleColumns}
          onToggleColumn={chartCols.toggleColumn}
          onResetToDefault={chartCols.resetToDefault}
        />

        <TableColumnSettingsModal
          isOpen={showCardColumnSettings}
          onClose={() => setShowCardColumnSettings(false)}
          title="Configure Cards Table Columns"
          columns={CARD_TABLE_COLUMNS}
          visibleColumns={cardCols.visibleColumns}
          onToggleColumn={cardCols.toggleColumn}
          onResetToDefault={cardCols.resetToDefault}
        />
      </div>
    </>
  );
};

export default CustomDashboardDetail;
