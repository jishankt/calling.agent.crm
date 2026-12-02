import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { List, RefreshCw, MoreHorizontal, Filter, ArrowDownUp, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const CustomDashboardList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [dashboards, setDashboards] = useState([]);
  const [selectedDashboards, setSelectedDashboards] = useState([]);
  const navigate = useNavigate();

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedDashboards(dashboards.map((d) => d.id));
    } else {
      setSelectedDashboards([]);
    }
  };

  const handleSelectDashboard = (id, e) => {
    e.stopPropagation();
    setSelectedDashboards((prev) =>
      prev.includes(id) ? prev.filter((prevId) => prevId !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    fetchDashboards();
  }, []);

  const fetchDashboards = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/custom-dashboards/`, {
        headers: {
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        }
      });
      if (response.ok) {
        const data = await response.json();
        setDashboards(data);
      } else {
        console.error("Failed to fetch custom dashboards");
      }
    } catch (error) {
      console.error("Error fetching custom dashboards:", error);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this dashboard?')) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/custom-dashboards/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        }
      });
      if (res.ok) {
        setDashboards(prev => prev.filter(d => d.id !== id));
      } else {
        alert('Failed to delete dashboard.');
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const listCss = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
    
    .nc-list-container {
      background-color: #f3f4f6;
      min-height: 100vh;
      font-family: 'Inter', sans-serif;
      padding: 24px;
    }

    .nc-header-bar {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
    }

    .nc-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.2s;
    }

    .nc-btn-secondary {
      background-color: #ffffff;
      color: #374151;
      border-color: #d1d5db;
    }

    .nc-btn-secondary:hover {
      background-color: #f9fafb;
    }

    .nc-btn-primary {
      background-color: #111827;
      color: #ffffff;
    }

    .nc-btn-primary:hover {
      background-color: #000000;
    }

    .nc-btn-blue {
      background-color: #3b82f6;
      color: white;
    }

    .nc-btn-icon-only {
      padding: 6px 8px;
    }

    .nc-main-card {
      background-color: #ffffff;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      padding: 20px;
    }

    .nc-filter-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .nc-filter-left {
      display: flex;
      gap: 12px;
    }

    .nc-filter-input {
      padding: 6px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 13px;
      color: #374151;
      width: 150px;
    }

    .nc-filter-input:focus {
      outline: none;
      border-color: #3b82f6;
    }

    .nc-filter-right {
      display: flex;
      gap: 12px;
    }

    .nc-filter-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      background-color: #f9fafb;
      font-size: 13px;
      color: #374151;
      cursor: pointer;
    }

    .nc-filter-btn:hover {
      background-color: #f3f4f6;
    }

    .nc-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .nc-table th {
      background-color: #f3f4f6;
      color: #374151;
      font-weight: 600;
      text-align: left;
      padding: 10px 12px;
      border-bottom: 1px solid #e5e7eb;
    }

    .nc-table th:first-child {
      border-top-left-radius: 6px;
      border-bottom-left-radius: 6px;
      width: 40px;
    }

    .nc-table th:last-child {
      border-top-right-radius: 6px;
      border-bottom-right-radius: 6px;
    }

    .nc-table td {
      padding: 12px;
      border-bottom: 1px solid #f3f4f6;
      color: #4b5563;
      vertical-align: middle;
    }

    .nc-table tr:hover td {
      background-color: #f9fafb;
      cursor: pointer;
    }

    .nc-label-text {
      font-weight: 500;
      color: #111827;
    }

    .nc-meta-icons {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      color: #6b7280;
    }
  `;

  return (
    <>
      <style>{listCss}</style>
      <div className="nc-list-container">
        <div className="nc-header-bar">
          <button className="nc-btn nc-btn-blue">
            <List size={14} /> List View
          </button>
          <button className="nc-btn nc-btn-secondary nc-btn-icon-only" onClick={fetchDashboards} title="Refresh">
            <RefreshCw size={14} />
          </button>
          <button className="nc-btn nc-btn-secondary nc-btn-icon-only">
            <MoreHorizontal size={14} />
          </button>
          <button className="nc-btn nc-btn-primary" onClick={() => navigate('/custom-dashboards/new')}>
            + Add Dashboard
          </button>
        </div>

        <div className="nc-main-card">
          <div className="nc-filter-bar">
            <div className="nc-filter-left">
              <input type="text" className="nc-filter-input" placeholder="ID" />
              <input type="text" className="nc-filter-input" placeholder="Dashboard Name" />
            </div>
            <div className="nc-filter-right">
              <button className="nc-filter-btn">
                <Filter size={14} /> Filter <span>✕</span>
              </button>
              <button className="nc-filter-btn">
                <ArrowDownUp size={14} /> Last Updated On
              </button>
            </div>
          </div>

          <table className="nc-table">
            <thead>
              <tr>
                <th>
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll}
                    checked={selectedDashboards.length === dashboards.length && dashboards.length > 0}
                  />
                </th>
                <th>Dashboard Name</th>
                <th>Is Standard</th>
                <th>ID</th>
                <th style={{ width: '40px' }}></th>
              </tr>
            </thead>
            <tbody>
              {paginateItems(dashboards, __pgPage, __pgSize).map((dashboard) => (
                <tr key={dashboard.id} onClick={() => navigate(`/custom-dashboards/${dashboard.id}`)}>
                  <td onClick={(e) => e.stopPropagation()}>
                    <input 
                      type="checkbox" 
                      checked={selectedDashboards.includes(dashboard.id)}
                      onChange={(e) => handleSelectDashboard(dashboard.id, e)}
                    />
                  </td>
                  <td className="nc-label-text">{dashboard.dashboardName || "Unnamed Dashboard"}</td>
                  <td>{dashboard.isStandard ? "Yes" : "No"}</td>
                  <td>{dashboard.id}</td>
                  <td onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
                    <button
                      onClick={(e) => handleDelete(dashboard.id, e)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '4px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center' }}
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      <PaginationBar
        totalItems={(dashboards || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
      </div>
    </>
  );
};

export default CustomDashboardList;