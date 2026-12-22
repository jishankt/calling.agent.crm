import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, RefreshCw, Search, X, Layers } from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../common/PaginationBar";
import "../../styles/clp-theme.css";

const listCss = `
  .mod-list-page {
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - 72px);
    height: 100%;
    width: 100%;
    background: #0b0e17;
    color: #f8fafc;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 20px 28px;
    box-sizing: border-box;
    gap: 16px;
  }
  [data-theme="light"] .mod-list-page,
  html[data-theme="light"] .mod-list-page {
    background: #f8fafc;
    color: #0f172a;
  }

  .mod-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
  }
  .mod-title {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #f8fafc;
  }
  [data-theme="light"] .mod-title,
  html[data-theme="light"] .mod-title {
    color: #0f172a;
  }
  .mod-subtitle {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: #94a3b8;
  }
  [data-theme="light"] .mod-subtitle,
  html[data-theme="light"] .mod-subtitle {
    color: #64748b;
  }

  .mod-action-group {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .mod-icon-btn {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    border: 1px solid #1e293b;
    background: #131827;
    color: #94a3b8;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s;
  }
  .mod-icon-btn:hover {
    background: #1e2638;
    color: #f8fafc;
    border-color: #334155;
  }
  [data-theme="light"] .mod-icon-btn,
  html[data-theme="light"] .mod-icon-btn {
    background: #ffffff;
    border-color: #e2e8f0;
    color: #475569;
  }
  [data-theme="light"] .mod-icon-btn:hover,
  html[data-theme="light"] .mod-icon-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
  }

  .mod-filter-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    background: #131827;
    border: 1px solid #1e2638;
    padding: 10px 14px;
    border-radius: 10px;
  }
  [data-theme="light"] .mod-filter-bar,
  html[data-theme="light"] .mod-filter-bar {
    background: #ffffff;
    border-color: #e2e8f0;
  }

  .mod-search-wrap {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 220px;
    max-width: 340px;
  }
  .mod-search-icon {
    position: absolute;
    left: 10px;
    color: #64748b;
    pointer-events: none;
  }
  .mod-search-input {
    width: 100%;
    height: 32px;
    padding: 0 28px 0 32px;
    border-radius: 7px;
    border: 1px solid #263044;
    background: #0f1422;
    color: #f8fafc;
    font-size: 12.5px;
    outline: none;
  }
  .mod-search-input:focus {
    border-color: #3b82f6;
  }
  [data-theme="light"] .mod-search-input,
  html[data-theme="light"] .mod-search-input {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;
  }
  .mod-search-clear {
    position: absolute;
    right: 8px;
    background: transparent;
    border: none;
    color: #64748b;
    cursor: pointer;
    padding: 2px;
    display: flex;
    align-items: center;
  }

  .mod-select {
    height: 32px;
    padding: 0 10px;
    border-radius: 7px;
    border: 1px solid #263044;
    background: #0f1422;
    color: #f8fafc;
    font-size: 12.5px;
    font-weight: 500;
    outline: none;
    cursor: pointer;
  }
  [data-theme="light"] .mod-select,
  html[data-theme="light"] .mod-select {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;
  }

  .mod-table-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
  }
  [data-theme="light"] .mod-table-card,
  html[data-theme="light"] .mod-table-card {
    background: #ffffff;
    border-color: #e2e8f0;
  }

  .mod-table-scroll {
    overflow-x: auto;
    flex: 1;
  }
  .mod-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .mod-table th {
    padding: 12px 18px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #94a3b8;
    background: #0f1422;
    border-bottom: 1px solid #1e2638;
  }
  [data-theme="light"] .mod-table th,
  html[data-theme="light"] .mod-table th {
    background: #f8fafc;
    color: #64748b;
    border-bottom-color: #e2e8f0;
  }
  .mod-table td {
    padding: 13px 18px;
    font-size: 13px;
    color: #e2e8f0;
    border-bottom: 1px solid #1e2638;
  }
  [data-theme="light"] .mod-table td,
  html[data-theme="light"] .mod-table td {
    color: #1e293b;
    border-bottom-color: #f1f5f9;
  }
  .mod-table tbody tr {
    cursor: pointer;
    transition: background 0.15s;
  }
  .mod-table tbody tr:hover td {
    background: rgba(59, 130, 246, 0.06);
  }
  [data-theme="light"] .mod-table tbody tr:hover td,
  html[data-theme="light"] .mod-table tbody tr:hover td {
    background: #f8fafc;
  }

  .mod-badge {
    display: inline-flex;
    align-items: center;
    padding: 3px 9px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
  }
  .mod-badge-system {
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
    border: 1px solid rgba(59, 130, 246, 0.3);
  }
  [data-theme="light"] .mod-badge-system,
  html[data-theme="light"] .mod-badge-system {
    background: #eff6ff;
    color: #2563eb;
    border-color: #bfdbfe;
  }
  .mod-badge-custom {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.3);
  }
  [data-theme="light"] .mod-badge-custom,
  html[data-theme="light"] .mod-badge-custom {
    background: #ecfdf5;
    color: #059669;
    border-color: #a7f3d0;
  }

  .mod-delete-btn {
    padding: 6px;
    border: none;
    background: transparent;
    cursor: pointer;
    color: #94a3b8;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }
  .mod-delete-btn:hover {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
  }
  [data-theme="light"] .mod-delete-btn:hover,
  html[data-theme="light"] .mod-delete-btn:hover {
    background: #fee2e2;
    color: #dc2626;
  }

  .mod-empty {
    padding: 64px 20px;
    text-align: center;
    color: #94a3b8;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
`;

const ListModules = () => {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const fetchModules = async () => {
    setLoading(true);
    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const res = await fetch(`${API_BASE_URL}/modules/`, { headers });
      if (res.ok) {
        const data = await res.json();
        setModules(data || []);
      } else {
        console.error("Failed to fetch modules");
      }
    } catch (err) {
      console.error("Error fetching modules", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModules();
  }, []);

  const filteredModules = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return modules.filter((mod) => {
      const matchesSearch =
        !q ||
        String(mod.label || "").toLowerCase().includes(q) ||
        String(mod.name || "").toLowerCase().includes(q);
      const matchesType =
        typeFilter === "All" ||
        (typeFilter === "System" && mod.is_system) ||
        (typeFilter === "Custom" && !mod.is_system);
      return matchesSearch && matchesType;
    });
  }, [modules, searchTerm, typeFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this module?")) return;

    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      const res = await fetch(`${API_BASE_URL}/modules/${id}`, {
        method: "DELETE",
        headers,
      });

      if (res.ok) {
        setModules((prev) => prev.filter((mod) => mod.id !== id));
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.detail || "Failed to delete module");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting module");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="mod-list-page">
        <div className="mod-action-bar">
          <div>
            <h1 className="mod-title">{pluralize(getDoctypeAlias("Module"))}</h1>
            <p className="mod-subtitle">Manage system modules and their settings.</p>
          </div>

          <div className="mod-action-group">
            <button
              type="button"
              className="mod-icon-btn"
              title="Refresh Modules"
              onClick={fetchModules}
            >
              <RefreshCw size={14} />
            </button>

            <PermissionGuard doctype="ModuleDef" action="create">
              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => navigate("/create-module")}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={14} strokeWidth={2.5} />
                      Add {getDoctypeAlias("Module")}
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </div>

        <div className="mod-filter-bar">
          <div className="mod-search-wrap">
            <Search size={14} className="mod-search-icon" />
            <input
              type="text"
              className="mod-search-input"
              placeholder="Search module label or name..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                __setPgPage(1);
              }}
            />
            {searchTerm && (
              <button
                type="button"
                className="mod-search-clear"
                onClick={() => {
                  setSearchTerm("");
                  __setPgPage(1);
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="mod-select"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              __setPgPage(1);
            }}
          >
            <option value="All">All Types</option>
            <option value="System">System</option>
            <option value="Custom">Custom</option>
          </select>
        </div>

        <div className="mod-table-card">
          {loading ? (
            <div className="mod-empty">
              <RefreshCw size={22} style={{ animation: "spin 1s linear infinite" }} />
              <span>Loading modules...</span>
            </div>
          ) : (
            <>
              <div className="mod-table-scroll">
                <table className="mod-table">
                  <thead>
                    <tr>
                      <th>Label</th>
                      <th>Name</th>
                      <th>Doctypes</th>
                      <th>Type</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredModules.length === 0 ? (
                      <tr>
                        <td colSpan="5">
                          <div className="mod-empty">
                            <Layers size={30} strokeWidth={1.5} style={{ opacity: 0.5 }} />
                            <span>No modules found.</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginateItems(filteredModules, __pgPage, __pgSize).map((mod) => (
                        <tr key={mod.id} onClick={() => navigate(`/modules/${mod.id}`)}>
                          <td style={{ fontWeight: 600 }}>{mod.label}</td>
                          <td style={{ color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", fontSize: "12px" }}>
                            {mod.name}
                          </td>
                          <td>
                            <span style={{ fontWeight: 600 }}>
                              {mod.doctypes ? mod.doctypes.length : 0}{" "}
                              {mod.doctypes && mod.doctypes.length === 1 ? "doctype" : "doctypes"}
                            </span>
                          </td>
                          <td>
                            {mod.is_system ? (
                              <span className="mod-badge mod-badge-system">System</span>
                            ) : (
                              <span className="mod-badge mod-badge-custom">Custom</span>
                            )}
                          </td>
                          <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                            {!mod.is_system && (
                              <button
                                type="button"
                                onClick={() => handleDelete(mod.id)}
                                className="mod-delete-btn"
                                title="Delete Custom Module"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                totalItems={filteredModules.length}
                currentPage={__pgPage}
                pageSize={__pgSize}
                onPageChange={__setPgPage}
                onPageSizeChange={__setPgSize}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ListModules;
