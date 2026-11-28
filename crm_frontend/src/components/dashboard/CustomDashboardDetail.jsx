import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Settings, Edit2, MoreHorizontal } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
import { API_BASE_URL } from '../../config';
import './CustomDashboard.css';

// Removed duplicate useParams import

const CustomDashboardDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [dashboardName, setDashboardName] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [isStandard, setIsStandard] = useState(false);
  const [chartOptions, setChartOptions] = useState('');
  
  const [charts, setCharts] = useState([
    { id: 1, chart: '', width: 'Half' }
  ]);
  
  const [cards, setCards] = useState([]);
  
  const [availableCharts, setAvailableCharts] = useState([]);
  const [availableChartObjects, setAvailableChartObjects] = useState([]);
  const [availableCards, setAvailableCards] = useState([]);
  const [availableCardObjects, setAvailableCardObjects] = useState([]);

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
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
          }
        })
          .then(res => res.json())
          .then(data => {
            setDashboardName(data.dashboardName || '');
            setIsDefault(data.isDefault || false);
            setIsStandard(data.isStandard || false);
            setCharts(data.charts && data.charts.length > 0 ? data.charts : [{ id: 1, chart: '', width: 'Half' }]);
            setCards(data.cards || []);
            setChartOptions(data.chartOptions || '');
          })
          .catch(err => console.error('Error fetching dashboard details:', err));
      }
    }
  }, [id, location.state?.preservedState]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = token ? { "Authorization": `Bearer ${token}` } : {};

    // Fetch available charts
    fetch(`${API_BASE_URL}/dashboard-charts/`, { headers })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setAvailableChartObjects(data);
          setAvailableCharts(data.map(c => c.chartName || 'Unnamed Chart'));
        }
      })
      .catch(err => console.error("Error fetching charts:", err));

    fetch(`${API_BASE_URL}/number-cards/`, { headers })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setAvailableCardObjects(data);
          setAvailableCards(data.map(c => c.label || 'Unnamed Card'));
        }
      })
      .catch(err => console.error("Error fetching cards:", err));
  }, []);

  useEffect(() => {
    if (location.state?.createdChart && location.state?.fromChartId) {
      handleChartChange(location.state.fromChartId, 'chart', location.state.createdChart.chartName);
      if (!availableCharts.includes(location.state.createdChart.chartName)) {
        setAvailableCharts(prev => [...prev, location.state.createdChart.chartName]);
      }
      navigate(location.pathname, { replace: true, state: {} });
    }
    
    if (location.state?.createdCard && location.state?.fromCardId) {
      handleCardChange(location.state.fromCardId, 'card', location.state.createdCard.label);
      if (!availableCards.includes(location.state.createdCard.label)) {
        setAvailableCards(prev => [...prev, location.state.createdCard.label]);
      }
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location]);

  const handleAddChartRow = () => {
    setCharts([...charts, { id: charts.length + 1, chart: '', width: 'Half' }]);
  };

  const handleChartChange = (id, field, value) => {
    setCharts(charts.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleAddCardRow = () => {
    setCards([...cards, { id: cards.length + 1, card: '' }]);
  };

  const handleCardChange = (id, field, value) => {
    setCards(cards.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!dashboardName) {
      alert("Please enter a Dashboard Name.");
      return;
    }

    const payload = {
      dashboardName,
      isDefault,
      isStandard,
      charts: charts.filter(c => c.chart), // Only send filled rows
      cards: cards.filter(c => c.card)
    };

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/custom-dashboards/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Dashboard saved successfully!");
        navigate('/custom-dashboards');
      } else {
        const errorData = await response.json();
        console.error("Save error:", errorData);
        alert(errorData.detail || "Failed to save Dashboard.");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Network error occurred while saving.");
    }
  };

  return (
    <div className="custom-dashboard-container">
      {/* Header */}
      <div className="cd-header">
        <div className="cd-header-left">
          <h2 className="cd-title">Edit Dashboard</h2>
          
        </div>
        <div className="cd-header-right">
          <button className="cd-btn cd-btn-secondary" onClick={() => navigate(`/custom-dashboards/${id}/view`)}>Show Dashboard</button>
          <button className="cd-btn cd-btn-icon"><MoreHorizontal size={16} /></button>
          <button type="submit" form="customDashboardForm" className="cd-btn cd-btn-primary">Save</button>
        </div>
      </div>

      {/* Main Content Card */}
      <form id="customDashboardForm" onSubmit={handleSave} className="cd-main-card">
        
        {/* Basic Info Section */}
        <div className="cd-section">
          <div className="cd-section-header">
            <span className="cd-section-badge">01</span>
            <h3 className="cd-section-title">Dashboard Details</h3>
          </div>
          <div className="cd-form-group">
            <label className="cd-label">Dashboard Name <span className="text-danger">*</span></label>
            <input 
              type="text" 
              className="cd-input" 
              value={dashboardName}
              onChange={(e) => setDashboardName(e.target.value)}
              required
            />
          </div>

          <div className="cd-checkbox-group">
            <label className="cd-checkbox-label">
              <input 
                type="checkbox" 
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
              />
              Is Default
            </label>
          </div>

          <div className="cd-checkbox-group">
            <label className="cd-checkbox-label">
              <input 
                type="checkbox" 
                checked={isStandard}
                onChange={(e) => setIsStandard(e.target.checked)}
              />
              Is Standard
            </label>
          </div>
        </div>

        {/* Charts Section */}
        <div className="cd-section">
          <div className="cd-section-header">
            <span className="cd-section-badge">02</span>
            <h3 className="cd-section-title">Charts</h3>
          </div>
          <div className="cd-table-container">
            <table className="cd-table">
              <thead>
                <tr>
                  <th width="40"><input type="checkbox" /></th>
                  <th width="60">No.</th>
                  <th>Chart</th>
                  <th width="150">Width</th>
                  <th width="50" className="text-center"><Settings size={14} /></th>
                </tr>
              </thead>
              <tbody>
                {charts.map((chart, index) => (
                  <tr key={chart.id}>
                    <td><input type="checkbox" /></td>
                    <td>{index + 1}</td>
                    <td>
                      <SearchableSelect 
                        value={chart.chart}
                        onChange={(val) => handleChartChange(chart.id, 'chart', val)}
                        options={availableCharts}
                        placeholder="Select Chart..."
                        onCreateNew={() => navigate('/dashboard-charts/new', { state: { returnUrl: location.pathname, fromChartId: chart.id, preservedState: { dashboardName, isDefault, isStandard, chartOptions, charts, cards } } })}
                        createNewText="+ Create a new Dashboard Chart"
                        className="cd-table-input"
                      />
                    </td>
                    <td>
                      <select className="cd-table-select" value={chart.width} onChange={(e) => handleChartChange(chart.id, 'width', e.target.value)}>
                        <option>Half</option>
                        <option>Full</option>
                      </select>
                    </td>
                    <td className="text-center">
                      <button 
                        type="button" 
                        className="cd-icon-btn"
                        onClick={() => {
                          if (chart.chart) {
                            const foundChart = availableChartObjects.find(c => c.chartName === chart.chart);
                            if (foundChart && foundChart.id) {
                              navigate(`/dashboard-charts/${foundChart.id}`);
                            } else {
                              alert("Cannot edit this chart, please save first or select a valid chart.");
                            }
                          }
                        }}
                      >
                        <Edit2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" className="cd-add-row-btn" onClick={handleAddChartRow}>Add Row</button>
        </div>

        {/* Chart Options Section */}
        <div className="cd-section">
          <div className="cd-section-header">
            <span className="cd-section-badge">03</span>
            <h3 className="cd-section-title">Chart Options</h3>
          </div>
          <div className="cd-code-editor">
            <div className="cd-code-lines">
              <span>1</span>
            </div>
            <textarea 
              className="cd-code-textarea" 
              value={chartOptions}
              onChange={(e) => setChartOptions(e.target.value)}
            />
          </div>
          <p className="cd-help-text">Set Default Options for all charts on this Dashboard (Ex: "colors": ["#d1d8dd", "#ff5858"])</p>
          <button type="button" className="cd-expand-btn">Expand</button>
        </div>

        {/* Cards Section */}
        <div className="cd-section">
          <div className="cd-section-header">
            <span className="cd-section-badge">04</span>
            <h3 className="cd-section-title">Cards</h3>
          </div>
          <div className="cd-table-container">
            <table className="cd-table">
              <thead>
                <tr>
                  <th width="40"><input type="checkbox" /></th>
                  <th width="60">No.</th>
                  <th>Card</th>
                  <th width="50" className="text-center"><Settings size={14} /></th>
                </tr>
              </thead>
              <tbody>
                {cards.length > 0 ? (
                  cards.map((card, index) => (
                    <tr key={card.id}>
                      <td><input type="checkbox" /></td>
                      <td>{index + 1}</td>
                      <td>
                        <SearchableSelect 
                          value={card.card}
                          onChange={(val) => handleCardChange(card.id, 'card', val)}
                          options={availableCards}
                          placeholder="Select Card..."
                          onCreateNew={() => navigate('/number-cards/new', { state: { returnUrl: location.pathname, fromCardId: card.id, preservedState: { dashboardName, isDefault, isStandard, chartOptions, charts, cards } } })}
                          createNewText="+ Create a new Number Card"
                          className="cd-table-input"
                        />
                      </td>
                      <td className="text-center">
                        <button 
                          className="cd-icon-btn"
                          type="button"
                          onClick={() => {
                            if (card.card) {
                              const foundCard = availableCardObjects.find(c => c.label === card.card);
                              if (foundCard && foundCard.id) {
                                navigate(`/number-cards/${foundCard.id}`);
                              } else {
                                alert("Cannot edit this card, please save first or select a valid card.");
                              }
                            }
                          }}
                        >
                          <Edit2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="cd-empty-state">
                      <div className="cd-empty-content">
                        <div className="cd-empty-icon">📄</div>
                        <p>No Data</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <button type="button" className='cd-add-row-btn' onClick={handleAddCardRow}>Add Row</button>
        </div>

      </form>
    </div>
  );
};

export default CustomDashboardDetail;
