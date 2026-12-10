import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    Plus,
    Trash2,
    RefreshCw,
    Warehouse,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import WarehouseTypeModal from "./WarehouseTypeModal";
import PageSizeSelector from "../../components/common/PageSizeSelector";

export default function WarehouseTypeList() {
    const navigate = useNavigate();
    const location = useLocation();
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    const [warehouseTypes, setWarehouseTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(12);
    const [viewMode, setViewMode] = useState("table");
    const [selectedIds, setSelectedIds] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const shouldOpenModal = sessionStorage.getItem("warehouseTypeModalIsOpen") === "true";
        const navigatingBack = sessionStorage.getItem("navigatingFromWarehouseTypeModal") === "true";
        if (shouldOpenModal && navigatingBack) {
            setShowCreateModal(true);
            sessionStorage.removeItem("warehouseTypeModalIsOpen");
        }
    }, [location.pathname]);

    useEffect(() => {
        fetchWarehouseTypes();
    }, []);

    const fetchWarehouseTypes = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/warehouse-types`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                const sorted = (Array.isArray(data) ? data : []).sort((a, b) =>
                    (a.warehouse_type_name || "").localeCompare(b.warehouse_type_name || "")
                );
                setWarehouseTypes(sorted);
            } else {
                setError("Failed to fetch warehouse types");
            }
        } catch (err) {
            console.error(err);
            setError("Error connecting to server");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name, e) => {
        if (e) e.stopPropagation();
        if (!window.confirm(`Are you sure you want to delete "${name}"? This may affect warehouses using this type.`)) return;

        try {
            const response = await fetch(`${API_BASE_URL}/warehouse-types/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                setSelectedIds((prev) => prev.filter((item) => item !== id));
                fetchWarehouseTypes();
            } else {
                const errorData = await response.json();
                setError(errorData.detail || "Failed to delete");
            }
        } catch (err) {
            console.error(err);
            setError("Error deleting warehouse type");
        }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return;
        if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected warehouse type(s)?`)) return;
        try {
            await Promise.all(
                selectedIds.map((id) =>
                    fetch(`${API_BASE_URL}/warehouse-types/${id}`, {
                        method: "DELETE",
                        headers: { Authorization: `Bearer ${token}` },
                    })
                )
            );
            setSelectedIds([]);
            fetchWarehouseTypes();
        } catch (err) {
            console.error(err);
            setError("Error deleting warehouse types");
        }
    };

    const filteredWarehouseTypes = warehouseTypes.filter((wt) => {
        const q = searchTerm.toLowerCase();
        return (
            (wt.warehouse_type_name || "").toLowerCase().includes(q) ||
            (wt.description || "").toLowerCase().includes(q)
        );
    });

    const totalPages = Math.max(1, Math.ceil(filteredWarehouseTypes.length / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentItems = filteredWarehouseTypes.slice(startIndex, startIndex + itemsPerPage);

    const toggleSelectAll = () => {
        const pageIds = currentItems.map((wt) => wt.id);
        if (pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))) {
            setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
        } else {
            setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
        }
    };

    const toggleSelectRow = (id, e) => {
        e.stopPropagation();
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleRowClick = (id) => {
        navigate(`/warehouse-types/${id}`);
    };

    const handleModalClose = () => {
        setShowCreateModal(false);
        sessionStorage.removeItem("warehouseTypeModalIsOpen");
        sessionStorage.removeItem("warehouseTypeModalFormData");
        sessionStorage.removeItem("navigatingFromWarehouseTypeModal");
    };

    const titleLabel = pluralize(getDoctypeAlias("Warehouse Type"));

    return (
        <div className="app-container">
            <style>{`
        .app-container {
          display: flex;
          height: calc(100vh - 72px);
          background: #0b0e17;
          color: #f8fafc;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #0b0e17;
          padding: 20px 24px;
          gap: 14px;
          min-width: 0;
          height: 100%;
          box-sizing: border-box;
        }
        [data-theme="light"] .app-container,
        html[data-theme="light"] .app-container,
        [data-theme="light"] .main-content,
        html[data-theme="light"] .main-content {
          background: #f4f5fa;
          color: #0f172a;
        }
        .page-action-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          min-height: 48px;
          flex-shrink: 0;
        }
        .header-titles { display: flex; flex-direction: column; gap: 2px; }
        .page-title { font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 800; margin: 0; letter-spacing: -0.02em; color: #f8fafc; }
        [data-theme="light"] .page-title, html[data-theme="light"] .page-title { color: #0f172a; }
        .page-subtitle { font-size: 12.5px; color: #94a3b8; font-weight: 500; }
        [data-theme="light"] .page-subtitle, html[data-theme="light"] .page-subtitle { color: #64748b; }
        .action-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .icon-btn {
          width: 32px; height: 32px; border-radius: 6px; border: 1px solid #263044;
          background: #131827; color: #94a3b8; display: inline-flex; align-items: center;
          justify-content: center; cursor: pointer; transition: all 0.2s;
        }
        .icon-btn:hover { background: #1e293b; color: #ffffff; border-color: #d946ef; }
        [data-theme="light"] .icon-btn, html[data-theme="light"] .icon-btn {
          background: #ffffff; border-color: #cbd5e1; color: #475569;
        }
        [data-theme="light"] .icon-btn:hover, html[data-theme="light"] .icon-btn:hover {
          background: #f8fafc; color: #0f172a; border-color: #d946ef;
        }
        .view-dropdown {
          height: 32px; padding: 0 10px; border-radius: 6px; border: 1px solid #263044;
          background: #131827; color: #f8fafc; font-size: 12.5px; font-weight: 600; cursor: pointer;
          outline: none;
        }
        .view-dropdown:focus, .view-dropdown:focus-visible {
          outline: none; border-color: #d946ef; box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.15);
        }
        [data-theme="light"] .view-dropdown, html[data-theme="light"] .view-dropdown {
          background: #ffffff; border-color: #cbd5e1; color: #0f172a;
        }
        .primary-btn-3d {
          all: unset; cursor: pointer; position: relative; border-radius: 6px;
          background-color: rgba(0, 0, 0, 0.5); display: inline-block; flex-shrink: 0; white-space: nowrap;
        }
        .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; }
        .primary-btn-3d .button-inner {
          padding: 0 13px; height: 30px; min-height: 30px; display: flex; align-items: center;
          justify-content: center; border-radius: inherit;
          background-image: linear-gradient(135deg, #1e293b, #0f172a);
          border: 1px solid rgba(255, 255, 255, 0.15); color: #ffffff; font-size: 12.5px; font-weight: 600;
        }
        .primary-btn-3d .button-inner span { display: inline-flex; align-items: center; gap: 6px; }
        .filter-bar {
          display: flex; justify-content: space-between; align-items: center; gap: 10px;
          flex-wrap: wrap; background: #131827; border: 1px solid #263044; border-radius: 10px;
          padding: 10px 14px; flex-shrink: 0;
        }
        [data-theme="light"] .filter-bar, html[data-theme="light"] .filter-bar {
          background: #ffffff; border-color: #e2e8f0;
        }
        .filter-group-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: 1; }
        .filter-input {
          height: 32px; padding: 0 12px; border-radius: 6px; border: 1px solid #263044;
          background: #0b0e17; color: #f8fafc; font-size: 12.5px; min-width: 220px; outline: none;
        }
        .filter-input:focus { border-color: #d946ef; }
        [data-theme="light"] .filter-input, html[data-theme="light"] .filter-input {
          background: #f8fafc; border-color: #cbd5e1; color: #0f172a;
        }
        .table-card {
          flex: 1; display: flex; flex-direction: column; background: #131827;
          border: 1px solid #263044; border-radius: 10px; overflow: hidden; min-height: 0;
        }
        [data-theme="light"] .table-card, html[data-theme="light"] .table-card {
          background: #ffffff; border-color: #e2e8f0;
        }
        .table-scroll-container { flex: 1; overflow: auto; }
        .data-table { width: 100%; border-collapse: collapse; text-align: left; }
        .data-table thead {
          position: sticky; top: 0; z-index: 10; background: #0f172a; border-bottom: 1px solid #263044;
        }
        [data-theme="light"] .data-table thead, html[data-theme="light"] .data-table thead {
          background: #f8fafc; border-bottom-color: #e2e8f0;
        }
        .data-table th {
          padding: 10px 14px; font-size: 11px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.05em; color: #94a3b8; white-space: nowrap;
        }
        .data-table td {
          padding: 10px 14px; border-bottom: 1px solid #1e293b; font-size: 12.5px; color: #e2e8f0; vertical-align: middle;
        }
        [data-theme="light"] .data-table td, html[data-theme="light"] .data-table td {
          border-bottom-color: #f1f5f9; color: #1e293b;
        }
        .data-table tbody tr { cursor: pointer; transition: background 0.15s; }
        .data-table tbody tr:hover { background: rgba(217, 70, 239, 0.06); }
        [data-theme="light"] .data-table tbody tr:hover, html[data-theme="light"] .data-table tbody tr:hover {
          background: #f8fafc;
        }
        .proj-cell { display: flex; align-items: center; gap: 10px; }
        .proj-icon-box {
          width: 32px; height: 32px; border-radius: 8px; background: rgba(37, 99, 235, 0.12);
          color: #3b82f6; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .proj-name { font-weight: 600; color: #f8fafc; }
        [data-theme="light"] .proj-name, html[data-theme="light"] .proj-name { color: #0f172a; }
        .proj-sub { font-size: 11.5px; color: #94a3b8; }
        .cc-row-checkbox {
          appearance: none; -webkit-appearance: none; width: 15px; height: 15px;
          border: 1px solid #cbd5e1; border-radius: 4px; background: transparent;
          cursor: pointer; position: relative; vertical-align: middle; transition: all 0.15s ease;
        }
        .cc-row-checkbox:checked { background: #2563eb; border-color: #2563eb; }
        .cc-row-checkbox:checked::after {
          content: ""; position: absolute; left: 4px; top: 1px; width: 4px; height: 8px;
          border: solid #ffffff; border-width: 0 1.5px 1.5px 0; transform: rotate(45deg);
        }
        .action-btn {
          padding: 6px; border: none; background: transparent; cursor: pointer;
          color: #94a3b8; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center;
        }
        .action-btn:hover { background: #1e293b; color: #ef4444; }
        [data-theme="light"] .action-btn:hover, html[data-theme="light"] .action-btn:hover {
          background: #fee2e2; color: #ef4444;
        }
        .pagination-footer {
          display: flex; justify-content: space-between; align-items: center; padding: 10px 16px;
          border-top: 1px solid #263044; background: #0f172a; flex-shrink: 0; gap: 12px; flex-wrap: wrap;
        }
        [data-theme="light"] .pagination-footer, html[data-theme="light"] .pagination-footer {
          background: #ffffff; border-top-color: #e2e8f0;
        }
        .page-btn {
          padding: 5px 12px; border: 1px solid #263044; background: #131827; border-radius: 6px;
          color: #94a3b8; cursor: pointer; font-size: 12px; font-weight: 600;
        }
        [data-theme="light"] .page-btn, html[data-theme="light"] .page-btn {
          background: #ffffff; border-color: #cbd5e1; color: #334155;
        }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .card-grid {
          flex: 1; align-content: start;
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 14px; padding: 16px; overflow-y: auto;
        }
        .proj-card {
          background: #0b0e17; border: 1px solid #263044; border-radius: 10px;
          padding: 16px; cursor: pointer; transition: all 0.15s;
        }
        .proj-card:hover { border-color: #d946ef; }
        [data-theme="light"] .proj-card, html[data-theme="light"] .proj-card {
          background: #f8fafc; border-color: #e2e8f0;
        }
        .error-banner {
          display: flex; justify-content: space-between; align-items: center; padding: 10px 14px;
          border-radius: 8px; background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444; font-size: 12.5px; flex-shrink: 0;
        }
        .error-banner button {
          background: none; border: none; color: inherit; font-size: 16px; cursor: pointer;
        }
      `}</style>

            <div className="main-content">
                <div className="page-action-bar">
                    <div className="header-titles">
                        <h1 className="page-title">{titleLabel}</h1>
                        <span className="page-subtitle">Manage, create and track warehouse types</span>
                    </div>

                    <div className="action-group">
                        <button type="button" className="icon-btn" onClick={fetchWarehouseTypes} title="Refresh">
                            <RefreshCw size={14} />
                        </button>

                        <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                            <option value="table">List View</option>
                            <option value="card">Card View</option>
                            <option value="report">Report View</option>
                        </select>

                        {selectedIds.length > 0 && (
                            <button
                                type="button"
                                onClick={handleBulkDelete}
                                style={{
                                    display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 12px",
                                    borderRadius: "6px", border: "none", background: "#ef4444", color: "#ffffff",
                                    fontSize: "12px", fontWeight: 600, cursor: "pointer"
                                }}
                            >
                                <Trash2 size={13} /> Delete ({selectedIds.length})
                            </button>
                        )}

                        <button
                            type="button"
                            className="primary-btn-3d"
                            onClick={() => {
                                setIsEditing(false);
                                setEditData(null);
                                setShowCreateModal(true);
                            }}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <Plus size={11} strokeWidth={3} />
                                        Add Warehouse Type
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </div>

                <div className="filter-bar">
                    <div className="filter-group-left">
                        <input
                            type="text"
                            className="filter-input"
                            placeholder="Search warehouse types..."
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        />
                    </div>
                </div>

                {error && (
                    <div className="error-banner">
                        <span>{error}</span>
                        <button type="button" onClick={() => setError("")}>×</button>
                    </div>
                )}

                <div className="table-card">
                    {loading ? (
                        <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8" }}>Loading warehouse types...</div>
                    ) : (
                        <>
                            {(viewMode === "table" || viewMode === "report") && (
                                <div className="table-scroll-container">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: 40, textAlign: "center" }}>
                                                    <input
                                                        type="checkbox"
                                                        className="cc-row-checkbox"
                                                        checked={currentItems.length > 0 && currentItems.every((wt) => selectedIds.includes(wt.id))}
                                                        onChange={toggleSelectAll}
                                                    />
                                                </th>
                                                <th>Warehouse Type Name</th>
                                                <th>Description</th>
                                                <th style={{ textAlign: "right" }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {currentItems.map((wt) => (
                                                <tr key={wt.id} onClick={() => handleRowClick(wt.id)}>
                                                    <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                                        <input
                                                            type="checkbox"
                                                            className="cc-row-checkbox"
                                                            checked={selectedIds.includes(wt.id)}
                                                            onChange={(e) => toggleSelectRow(wt.id, e)}
                                                        />
                                                    </td>
                                                    <td>
                                                        <div className="proj-cell">
                                                            <div className="proj-icon-box">
                                                                <Warehouse size={15} />
                                                            </div>
                                                            <div>
                                                                <div className="proj-name">{wt.warehouse_type_name}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>{wt.description || "—"}</td>
                                                    <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                                                        <button
                                                            type="button"
                                                            className="action-btn"
                                                            title="Delete Warehouse Type"
                                                            onClick={(e) => handleDelete(wt.id, wt.warehouse_type_name, e)}
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {currentItems.length === 0 && (
                                                <tr>
                                                    <td colSpan="4" style={{ textAlign: "center", padding: "60px", color: "#94a3b8" }}>
                                                        No warehouse types found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {viewMode === "card" && (
                                currentItems.length === 0 ? (
                                    <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8" }}>
                                        No warehouse types found.
                                    </div>
                                ) : (
                                    <div className="card-grid">
                                        {currentItems.map((wt) => (
                                            <div key={wt.id} className="proj-card" onClick={() => handleRowClick(wt.id)}>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
                                                    <div className="proj-cell">
                                                        <div className="proj-icon-box">
                                                            <Warehouse size={15} />
                                                        </div>
                                                        <div>
                                                            <div className="proj-name">{wt.warehouse_type_name}</div>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="action-btn"
                                                        title="Delete Warehouse Type"
                                                        onClick={(e) => handleDelete(wt.id, wt.warehouse_type_name, e)}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                                <div className="proj-sub">
                                                    {wt.description || "—"}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )
                            )}

                            {filteredWarehouseTypes.length > 0 && (
                                <div className="pagination-footer">
                                    <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                                    <span style={{ fontSize: "12.5px", color: "#94a3b8", fontWeight: 600 }}>
                                        Displaying {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredWarehouseTypes.length)} of {filteredWarehouseTypes.length} warehouse types
                                    </span>
                                    {filteredWarehouseTypes.length > itemsPerPage && (
                                        <div style={{ display: "flex", gap: "8px" }}>
                                            <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>Prev</button>
                                            <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>Next</button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {showCreateModal && (
                <WarehouseTypeModal
                    isOpen={showCreateModal}
                    onClose={handleModalClose}
                    onSubmit={() => {
                        setShowCreateModal(false);
                        fetchWarehouseTypes();
                    }}
                    initialData={editData}
                    isEditing={isEditing}
                />
            )}
        </div>
    );
}