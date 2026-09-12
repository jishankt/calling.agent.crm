import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MoreHorizontal, Filter, ArrowLeft, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import {
  BarChart, Bar, AreaChart, Area, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const SWATCHES = [
  '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#ec4899', '#22c55e',
  '#6366f1', '#f97316', '#38bdf8', '#34d399', '#a3e635'
];

function fmt(val) {
  if (val >= 1000000) return `${(val/1000000).toFixed(1)}M`;
  if (val >= 1000) return `${(val/1000).toFixed(0)}K`;
  return val;
}

function RenderChart({ chart }) {
  const t = (chart.type || 'Bar').toLowerCase();
  const color = chart.color || '#ec4899';
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEval = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/custom-dashboards/evaluate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
             documentType: chart.documentType,
             function: chart.chartType || "Count",
             aggregateFunctionBasedOn: chart.valueBasedOn,
             isTimeSeries: chart.isTimeSeries,
             basedOn: chart.timeSeriesBasedOn,
             type: t,
             timespan: chart.timespan,
             timeInterval: chart.timeInterval,
             groupByType: chart.groupByType,
             groupByBasedOn: chart.groupByBasedOn,
             numberOfGroups: chart.numberOfGroups ? parseInt(chart.numberOfGroups) : null,
             chartSource: chart.chartSource,
             reportName: chart.reportName
          })
        });
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    if (chart.documentType || chart.chartType === 'Custom' || chart.chartType === 'Report') fetchEval();
    else setLoading(false);
  }, [chart, t]);

  if (loading) return <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", fontSize: "13px" }}>Loading data...</div>;

  if (t === 'area') {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top:10, right:20, left:10, bottom:5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
          <XAxis dataKey="name" tick={{ fontSize:11 }}/>
          <YAxis tickFormatter={fmt} tick={{ fontSize:11 }}/>
          <Tooltip formatter={v => fmt(v)}/>
          <Area type="monotone" dataKey="value" stroke={color} fill={color} fillOpacity={0.2} strokeWidth={2} name={chart.chartName || 'Value'}/>
        </AreaChart>
      </ResponsiveContainer>
    );
  }
  if (t === 'line') {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top:10, right:20, left:10, bottom:5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
          <XAxis dataKey="name" tick={{ fontSize:11 }}/>
          <YAxis tickFormatter={fmt} tick={{ fontSize:11 }}/>
          <Tooltip formatter={v => fmt(v)}/>
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} name={chart.chartName || 'Value'}/>
        </LineChart>
      </ResponsiveContainer>
    );
  }
  if (t === 'donut' || t === 'pie') {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={t === 'donut' ? 60 : 0} outerRadius={90} dataKey="value" nameKey="name" label>
            {data.map((_, i) => <Cell key={i} fill={SWATCHES[i % SWATCHES.length]}/>)}
          </Pie>
          <Tooltip/>
          <Legend/>
        </PieChart>
      </ResponsiveContainer>
    );
  }
  // Default: Bar
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top:10, right:20, left:10, bottom:5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
        <XAxis dataKey="name" tick={{ fontSize:11 }}/>
        <YAxis tickFormatter={fmt} tick={{ fontSize:11 }}/>
        <Tooltip formatter={v => fmt(v)}/>
        <Bar dataKey="value" fill={color} radius={[4,4,0,0]} name={chart.chartName || 'Value'}/>
      </BarChart>
    </ResponsiveContainer>
  );
}

function ChartCard({ chart }) {
  return (
    <div className="dv-chart-card" style={{ gridColumn: chart.width === 'Full' ? 'span 2' : 'span 1' }}>
      <div className="dv-chart-header">
        <span className="dv-chart-title">{chart.chartName || 'Chart'}</span>
        <div className="dv-chart-actions">
          <button className="dv-icon-btn"><Filter size={13}/></button>
          <button className="dv-icon-btn"><MoreHorizontal size={13}/></button>
        </div>
      </div>
      <RenderChart chart={chart}/>
    </div>
  );
}

function NumberCardWidget({ card }) {
  const [data, setData] = useState({ value: 0, change: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEval = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/custom-dashboards/evaluate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
             documentType: card.documentType,
             function: card.function,
             aggregateFunctionBasedOn: card.aggregateFunctionBasedOn,
             basedOn: card.basedOn,
             timespan: card.statsTimeInterval || "All Time"
          })
        });
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    if (card.documentType) fetchEval();
    else setLoading(false);
  }, [card]);

  if (loading) return <div className="dv-number-card" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", fontSize: "13px" }}>Loading...</div>;

  const value = data.value || 0;
  const change = (data.change || 0).toFixed(1);
  const isUp = parseFloat(change) >= 0;

  return (
    <div className="dv-number-card" style={{ borderTop: `3px solid ${card.color || '#3b82f6'}` }}>
      <div className="dv-nc-label">{card.label || 'Number Card'}</div>
      <div className="dv-nc-value">{value.toLocaleString()}</div>
      <div className={`dv-nc-change ${isUp ? 'dv-up' : 'dv-down'}`}>
        {isUp ? '▲' : '▼'} {Math.abs(change)}% vs last period
      </div>
      <div className="dv-nc-type">{card.documentType || ''}</div>
    </div>
  );
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  .dv-container { background:#f3f4f6; min-height:100vh; font-family:'Inter',sans-serif; padding:24px; }
  .dv-topbar { display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; }
  .dv-topbar-left { display:flex; align-items:center; gap:12px; }
  .dv-back-btn { display:flex; align-items:center; gap:6px; background:white; border:1px solid #d1d5db; border-radius:6px; padding:6px 12px; font-size:13px; cursor:pointer; color:#374151; font-weight:500; transition:background 0.2s; }
  .dv-back-btn:hover { background:#f9fafb; }
  .dv-title { font-size:18px; font-weight:700; color:#111827; margin:0; }
  .dv-topbar-right { display:flex; gap:10px; align-items:center; }
  .dv-icon-action { display:flex; align-items:center; justify-content:center; background:white; border:1px solid #d1d5db; border-radius:6px; width:32px; height:32px; cursor:pointer; color:#6b7280; transition:background 0.2s; }
  .dv-icon-action:hover { background:#f9fafb; }
  .dv-nc-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:16px; margin-bottom:20px; }
  .dv-number-card { background:white; border-radius:8px; padding:16px; box-shadow:0 1px 3px rgba(0,0,0,0.06); }
  .dv-nc-label { font-size:11px; color:#6b7280; margin-bottom:6px; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; }
  .dv-nc-value { font-size:28px; font-weight:700; color:#111827; margin-bottom:4px; }
  .dv-nc-change { font-size:12px; font-weight:500; margin-bottom:4px; }
  .dv-up { color:#10b981; }
  .dv-down { color:#ef4444; }
  .dv-nc-type { font-size:11px; color:#9ca3af; }
  .dv-charts-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  .dv-chart-card { background:white; border-radius:10px; padding:16px 20px 12px; box-shadow:0 1px 3px rgba(0,0,0,0.06); }
  .dv-chart-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
  .dv-chart-title { font-size:13px; font-weight:600; color:#111827; }
  .dv-chart-actions { display:flex; gap:4px; }
  .dv-icon-btn { background:none; border:none; color:#9ca3af; cursor:pointer; padding:4px; border-radius:4px; display:flex; align-items:center; }
  .dv-icon-btn:hover { color:#4b5563; }
  .dv-empty-state { text-align:center; padding:60px 20px; color:#9ca3af; font-size:14px; }
  .dv-empty-state h3 { color:#6b7280; margin-bottom:8px; }
  @media(max-width:768px){ .dv-charts-grid{grid-template-columns:1fr;} .dv-chart-card{grid-column:span 1 !important;} }
`;

const DashboardViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [charts, setCharts] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = token ? { "Authorization": `Bearer ${token}` } : {};

      const [dashRes, chartsRes, cardsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/custom-dashboards/${id}`, { headers }),
        fetch(`${API_BASE_URL}/dashboard-charts/`, { headers }),
        fetch(`${API_BASE_URL}/number-cards/`, { headers })
      ]);
      const dash = await dashRes.json();
      const allCharts = await chartsRes.json();
      const allCards = await cardsRes.json();

      setDashboard(dash);

      const configChartNames = (dash.charts || []).map(c => String(c.chart)).filter(Boolean);
      const configCardNames = (dash.cards || []).map(c => String(c.card)).filter(Boolean);

      const filteredCharts = (Array.isArray(allCharts) ? allCharts : []).filter(c => configChartNames.includes(String(c.chartName)));
      const filteredCards = (Array.isArray(allCards) ? allCards : []).filter(c => configCardNames.includes(String(c.label)));

      setCharts(filteredCharts);
      setCards(filteredCards);
    } catch(e) {
      console.error('Error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  return (
    <>
      <style>{css}</style>
      <div className="dv-container">
        <div className="dv-topbar">
          <div className="dv-topbar-left">
            <button className="dv-back-btn" onClick={() => navigate(`/custom-dashboards/${id}`)}>
              <ArrowLeft size={14}/> Back
            </button>
            <h1 className="dv-title">{loading ? 'Loading...' : (dashboard?.dashboardName || 'Dashboard')}</h1>
          </div>
          <div className="dv-topbar-right">
            <button className="dv-icon-action" onClick={fetchData} title="Refresh"><RefreshCw size={14}/></button>
            <button className="dv-icon-action" title="More"><MoreHorizontal size={14}/></button>
          </div>
        </div>

        {loading ? (
          <div className="dv-empty-state"><h3>Loading Dashboard...</h3><p>Fetching your charts</p></div>
        ) : (
          <>
            {cards.length > 0 && (
              <div className="dv-nc-grid">
                {cards.map(card => <NumberCardWidget key={card.id} card={card}/>)}
              </div>
            )}
            {charts.length > 0 ? (
              <div className="dv-charts-grid">
                {charts.map(chart => <ChartCard key={chart.id} chart={chart}/>)}
              </div>
            ) : (
              <div className="dv-empty-state">
                <h3>No charts configured</h3>
                <p>Go back and add charts to your dashboard to see them here.</p>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default DashboardViewer;
