import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const ListPurchaseTaxesTemplate = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEntries, setSelectedEntries] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await axios.get(`${API_BASE_URL}/purchase-taxes-templates`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setTemplates(response.data || []);
    } catch (err) {
      console.error("Error fetching purchase tax templates:", err);
      setError("Failed to fetch purchase taxes templates from server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedEntries(filteredTemplates.map((o) => o.id));
    } else {
      setSelectedEntries([]);
    }
  };

  const handleSelectEntry = (entryId, e) => {
    e.stopPropagation();
    setSelectedEntries((prev) =>
      prev.includes(entryId)
        ? prev.filter((id) => id !== entryId)
        : [...prev, entryId]
    );
  };

  const deleteEntry = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this template?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await axios.delete(`${API_BASE_URL}/purchase-taxes-templates/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (response.status === 200 || response.status === 204) {
        setTemplates(templates.filter(t => t.id !== id));
        setSelectedEntries(selectedEntries.filter(itemId => itemId !== id));
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete the template. Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedEntries.length} selected templates?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const deletePromises = selectedEntries.map(id =>
        axios.delete(`${API_BASE_URL}/purchase-taxes-templates/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
      );

      await Promise.all(deletePromises);
      setTemplates(templates.filter(t => !selectedEntries.includes(t.id)));
      setSelectedEntries([]);
    } catch (err) {
      console.error(err);
      alert("Network error while deleting selected templates.");
    }
  };

  const filteredTemplates = templates.filter(t => {
    const search = searchTerm.toLowerCase();
    const titleMatch = (t.title || "").toLowerCase().includes(search);
    const companyMatch = (t.company || "").toLowerCase().includes(search);
    const categoryMatch = (t.tax_category || "").toLowerCase().includes(search);
    return titleMatch || companyMatch || categoryMatch;
  });

  const listCss = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    .list-container {
      font-family: 'DM Sans', sans-serif;
      padding: 32px 40px;
      min-height: 100%;
      background: #f8fafc;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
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
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }
    .btn-primary:hover { background: #087f5b; transform: translateY(-1px); }

    .search-input {
      height: 40px;
      padding: 0 16px;
      border: 1px solid #dde3ea;
      border-radius: 6px;
      font-size: 14px;
      font-family: inherit;
      width: 280px;
      outline: none;
      transition: all 0.2s;
    }
    .search-input:focus {
      border-color: #099268;
      box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
    }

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
      accent-color: #099268;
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
    .status-submitted { background: #dcfce7; color: #166534; }
    .status-cancelled { background: #fee2e2; color: #991b1b; }

    .empty-state {
      padding: 60px 20px;
      text-align: center;
      color: #64748b;
    }
  `;

  return (
    <>
      <style>{listCss}</style>
      <div className="list-container">
        {/* Header Section */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Purchase Taxes and Charges Templates</h1>
            <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
              Manage and view all your purchase taxes and charges templates.
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Search by title, company..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {selectedEntries.length > 0 && (
              <button
                className="btn-primary"
                style={{ background: "#ef4444" }}
                onClick={handleDeleteSelected}
              >
                Delete Selected ({selectedEntries.length})
              </button>
            )}
            <button
              className="btn-primary"
              onClick={() => navigate("/purchase-taxes-templates/new")}
            >
              + Create New Template
            </button>
          </div>
        </div>

        {/* Table Section */}
        <div className="table-card">
          {loading ? (
            <div className="empty-state">Loading purchase tax templates...</div>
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
                        checked={
                          filteredTemplates.length > 0 &&
                          selectedEntries.length === filteredTemplates.length
                        }
                      />
                    </th>
                    <th>Title</th>
                    <th>Company</th>
                    <th>Tax Category</th>
                    <th>Default</th>
                    <th>Status</th>
                    <th>Inter State</th>
                    <th style={{ textAlign: "center" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTemplates.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                        {searchTerm
                          ? "No matching purchase taxes templates found."
                          : "No purchase taxes templates found. Create one to get started!"}
                      </td>
                    </tr>
                  ) : (
                    filteredTemplates.map((t) => (
                      <tr
                        key={t.id}
                        onClick={() => navigate(`/purchase-taxes-templates/${t.id}`)}
                        style={{ cursor: "pointer" }}
                      >
                        <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedEntries.includes(t.id)}
                            onChange={(e) => handleSelectEntry(t.id, e)}
                          />
                        </td>
                        <td style={{ fontWeight: 600, color: "#1e293b" }}>{t.title || `PTT-${t.id}`}</td>
                        <td>{t.company || "N/A"}</td>
                        <td>{t.tax_category || "N/A"}</td>
                        <td>
                          {t.is_default ? (
                            <span className="status-badge status-submitted">Yes</span>
                          ) : (
                            <span className="status-badge status-draft">No</span>
                          )}
                        </td>
                        <td>
                          {t.disabled ? (
                            <span className="status-badge status-cancelled">Disabled</span>
                          ) : (
                            <span className="status-badge status-submitted">Active</span>
                          )}
                        </td>
                        <td>
                          {t.is_inter_state ? (
                            <span className="status-badge status-submitted">Yes</span>
                          ) : (
                            <span className="status-badge status-draft">No</span>
                          )}
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <button
                            onClick={(e) => deleteEntry(e, t.id)}
                            style={{
                              background: "#ff4d4f",
                              color: "white",
                              border: "none",
                              padding: "5px 10px",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontSize: "12px",
                              fontWeight: 600
                            }}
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
    </>
  );
};

export default ListPurchaseTaxesTemplate;