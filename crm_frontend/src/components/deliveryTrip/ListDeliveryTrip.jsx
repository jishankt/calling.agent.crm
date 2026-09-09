import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import { Search, Filter, Eye, Trash2 } from "lucide-react";

const ListDeliveryTrip = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const [trips, setTrips] = useState([]);
  const [selectedTrips, setSelectedTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) {
        throw new Error("Failed to fetch delivery trips");
      }
      const data = await response.json();
      setTrips(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedTrips(trips.map((t) => t.id));
    } else {
      setSelectedTrips([]);
    }
  };

  const handleSelectTrip = (e, id) => {
    e.stopPropagation();
    setSelectedTrips((prev) =>
      prev.includes(id) ? prev.filter((tId) => tId !== id) : [...prev, id]
    );
  };

  const deleteTrip = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this trip?")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to delete");
      setTrips(trips.filter((t) => t.id !== id));
      setSelectedTrips(selectedTrips.filter((tId) => tId !== id));
    } catch (error) {
      console.error("Error deleting trip:", error);
      alert("Failed to delete trip");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedTrips.length} selected items?`)) return;

    try {
      await Promise.all(
        selectedTrips.map((id) =>
          fetch(`${API_BASE_URL}/delivery-trips/${id}`, { method: "DELETE" })
        )
      );
      setTrips(trips.filter((t) => !selectedTrips.includes(t.id)));
      setSelectedTrips([]);
    } catch (error) {
      console.error("Error deleting trips:", error);
      alert("Failed to delete some trips");
    }
  };

  const filteredTrips = trips.filter((trip) =>
    trip.series.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.driver.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ---------- Styles (Copied from Sales Order) ----------
  const listCss = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .app-container {
      display: flex;
      height: 100vh;
      overflow: hidden;
      background: #f4f5fa;
    }

    .main-content {
      flex: 1;
      overflow-y: auto;
    }

    .list-container {
      font-family: 'DM Sans', sans-serif;
      padding: 32px 40px;
      min-height: 100%;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .page-title {
      font-family: 'Sora', sans-serif;
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
    }

    .btn-primary {
      background: #099268;
      color: #ffffff;
      height: 40px;
      padding: 0 20px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }
    .btn-primary:hover { background: #087f5b; transform: translateY(-1px); }

    .table-card {
      background: #ffffff;
      border: 1px solid #e9ecf2;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(15, 14, 30, 0.02);
      overflow: hidden;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    .data-table th {
      background: #f8fafc;
      padding: 16px 24px;
      font-size: 12px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid #e2e8f0;
    }

    .data-table td {
      padding: 16px 20px;
      font-size: 14px;
      color: #334155;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }
    
    .checkbox-cell {
      width: 40px;
      text-align: center;
    }
    
    .checkbox-cell input {
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    .data-table tr:hover { background: #f8fafc; }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      background: #e0f2fe;
      color: #0284c7;
    }
    .status-draft { background: #f1f5f9; color: #475569; }
    .status-completed { background: #dcfce7; color: #166534; }
    .status-pending { background: #fef9c3; color: #854d0e; }
    .status-cancelled { background: #fee2e2; color: #991b1b; }
    .status-scheduled { background: #dbeafe; color: #1e40af; }

    .empty-state {
      padding: 60px 20px;
      text-align: center;
      color: #64748b;
    }
    
    .search-input {
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      font-size: 0.875rem;
      outline: none;
    }
  `;

  return (
    <>
      <style>{listCss}</style>
      <div className="app-container">
        <div className="main-content">
          <div className="list-container">
            {/* Header Section */}
            <div className="page-header">
              <div>
                <h1 className="page-title">{pluralize(getDoctypeAlias('Delivery Trip'))}</h1>
                <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                  Manage and view all your {pluralize(getDoctypeAlias('Delivery Trip'))}.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  type="text"
                  placeholder="Search trips..."
                  className="search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '250px' }}
                />
                {selectedTrips.length > 0 && (
                  <button
                    className="btn-primary"
                    style={{ background: '#ef4444' }}
                    onClick={handleDeleteSelected}
                  >
                    Delete Selected ({selectedTrips.length})
                  </button>
                )}
                <button
                  className="btn-primary"
                  onClick={() => navigate("/delivery-trips/new")}
                >
                  + Create New {getDoctypeAlias('Trip')}
                </button>
              </div>
            </div>

            {/* Table Section */}
            <div className="table-card">
              {loading ? (
                <div className="empty-state">Loading trips...</div>
              ) : error ? (
                <div className="empty-state" style={{ color: "#ef4444" }}>
                  {error}
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th className="checkbox-cell">
                          <input
                            type="checkbox"
                            onChange={handleSelectAll}
                            checked={filteredTrips.length > 0 && selectedTrips.length === filteredTrips.length}
                          />
                        </th>
                        <th>Trip ID</th>
                        <th>Company</th>
                        <th>Driver</th>
                        <th>Vehicle</th>
                        <th>Departure Time</th>
                        <th>Status</th>
                        <th style={{ textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTrips.length === 0 ? (
                        <tr>
                          <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No delivery trips found. Create one to get started!
                          </td>
                        </tr>
                      ) : (
                        filteredTrips.map((trip) => (
                          <tr key={trip.id} onClick={() => navigate(`/delivery-trips/${trip.id}`)} style={{ cursor: "pointer" }}>
                            <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedTrips.includes(trip.id)}
                                onChange={(e) => handleSelectTrip(e, trip.id)}
                              />
                            </td>
                            <td style={{ fontWeight: 600, color: "#1e293b" }}>{trip.series}</td>
                            <td>{trip.company}</td>
                            <td>{trip.driver}</td>
                            <td>{trip.vehicle}</td>
                            <td>{new Date(trip.departure_time).toLocaleString()}</td>
                            <td>
                              <span className={`status-badge status-${(trip.status || 'Draft').toLowerCase().replace(' ', '-')}`}>
                                {trip.status || 'Draft'}
                              </span>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <button
                                onClick={(e) => deleteTrip(e, trip.id)}
                                style={{ background: '#ff4d4f', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ListDeliveryTrip;
