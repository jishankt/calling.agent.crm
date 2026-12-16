import "../../styles/clp-theme.css";
import PageSizeSelector from "../common/PageSizeSelector";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import CustomizeFormModal from "../CustomizeFormModal";
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import {
    Plus,
    RefreshCw,
    MoreHorizontal,
    Filter,
    ArrowDownUp,
    Trash2,
    PanelRight,
    Settings,
} from "lucide-react";

const brandListCss = `
  .brand-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .brand-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .brand-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .brand-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .brand-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 26px !important;
    font-weight: 800 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .brand-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .brand-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .brand-rect-control {
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 8px !important;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-primary, #334155);
    cursor: pointer;
    outline: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  .brand-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .brand-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .brand-list-container .primary-btn-3d,
  .brand-list-container .primary-btn-3d .button-outer,
  .brand-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .brand-filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    padding: 10px 14px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .brand-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .brand-filter-input {
    height: 32px;
    width: 190px;
    padding: 0 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
  }
  .brand-filter-input:focus {
    background: var(--clp-input-bg, #ffffff);
    border-color: var(--clp-border-focus, #2563eb);
  }
  .brand-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03);
    overflow: hidden;
    min-height: 0;
  }
  .brand-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .brand-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .brand-list-table th {
    padding: 12px 16px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clp-text-secondary, #64748b);
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    position: sticky;
    top: 0;
    z-index: 2;
  }
  .brand-list-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
  }
  .brand-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .brand-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .brand-avatar-badge {
    width: 30px;
    height: 30px;
    border-radius: 6px;
    background: #fce7f3;
    color: #db2777;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    text-transform: uppercase;
  }
  .brand-count-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 84px;
    padding: 4px 12px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #cbd5e1);
    color: var(--clp-text-primary, #334155);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .brand-id-badge {
    display: inline-block;
    padding: 4px 14px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .brand-list-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    flex-shrink: 0;
  }
  .brand-list-delete-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .brand-list-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
`;

const BrandList = () => {
    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [viewMode, setViewMode] = useState("table");
    const [idFilter, setIdFilter] = useState("");
    const [nameFilter, setNameFilter] = useState("");
    const [descFilter, setDescFilter] = useState("");
    const [sortBy, setSortBy] = useState("updated_desc");
    const [showFilters, setShowFilters] = useState(true);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);

    const [pageSize, setPageSize] = useGlobalPageSize(15);
    const [currentPage, setCurrentPage] = useState(1);

    const getAuthConfig = () => {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    const fetchBrands = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await axios.get(`${API_BASE_URL}/brands/`, getAuthConfig());
            setBrands(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to load brands");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBrands();
    }, [fetchBrands]);

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const filteredBrands = useMemo(() => {
        let list = [...brands];
        if (idFilter.trim()) {
            list = list.filter((b) => String(b.id).includes(idFilter.trim()));
        }
        if (nameFilter.trim()) {
            const q = nameFilter.trim().toLowerCase();
            list = list.filter((b) => (b.brand_name || "").toLowerCase().includes(q));
        }
        if (descFilter.trim()) {
            const q = descFilter.trim().toLowerCase();
            list = list.filter((b) => (b.description || "").toLowerCase().includes(q));
        }
        if (sortBy === "name_asc") {
            list.sort((a, b) => (a.brand_name || "").localeCompare(b.brand_name || ""));
        } else if (sortBy === "updated_desc") {
            list.sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0));
        }
        return list;
    }, [brands, idFilter, nameFilter, descFilter, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filteredBrands.length / pageSize));
    const paginatedBrands = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredBrands.slice(start, start + pageSize);
    }, [filteredBrands, currentPage, pageSize]);

    const handleDelete = async (e, id, name) => {
        e.stopPropagation();
        if (!window.confirm(`Delete Brand "${name}"?`)) return;
        try {
            await axios.delete(`${API_BASE_URL}/brands/${id}`, getAuthConfig());
            setBrands((prev) => prev.filter((b) => b.id !== id));
            setSelectedIds((prev) => prev.filter((sid) => sid !== id));
        } catch (err) {
            alert(err.response?.data?.detail || "Failed to delete brand");
        }
    };

    const allChecked =
        paginatedBrands.length > 0 &&
        paginatedBrands.every((b) => selectedIds.includes(b.id));

    return (
        <>
            <style>{brandListCss}</style>
            <div className="brand-list-container">
                <div className="brand-list-main">
                    {/* Top Action Bar (Matching Journal Entries) */}
                    <div className="brand-action-bar">
                        <div className="brand-header-titles">
                            <h1 className="brand-page-title">Brands</h1>
                            <span className="brand-page-subtitle">Manage and track your brands</span>
                        </div>

                        <div className="brand-action-group">
                            <select
                                className="brand-rect-control"
                                value={viewMode}
                                onChange={(e) => setViewMode(e.target.value)}
                            >
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                            </select>

                            <button
                                type="button"
                                className="brand-rect-control brand-icon-btn"
                                onClick={fetchBrands}
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="brand-rect-control brand-icon-btn"
                                    onClick={() => setShowMoreMenu((prev) => !prev)}
                                    title="More Options"
                                >
                                    <MoreHorizontal size={15} />
                                </button>
                                {showMoreMenu && (
                                    <div
                                        style={{
                                            position: "absolute",
                                            top: "100%",
                                            right: 0,
                                            marginTop: "6px",
                                            background: "var(--clp-card-bg, #ffffff)",
                                            border: "1px solid var(--clp-border, #e2e8f0)",
                                            borderRadius: "8px",
                                            boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                                            minWidth: "160px",
                                            zIndex: 40,
                                            padding: "4px",
                                        }}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowMoreMenu(false);
                                                setShowCustomizeModal(true);
                                            }}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                                width: "100%",
                                                padding: "8px 12px",
                                                background: "none",
                                                border: "none",
                                                borderRadius: "6px",
                                                fontSize: "13px",
                                                fontWeight: 500,
                                                color: "var(--clp-text-primary, #0f172a)",
                                                cursor: "pointer",
                                                textAlign: "left",
                                            }}
                                        >
                                            <Settings size={14} />
                                            Customize Form
                                        </button>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                className="primary-btn-3d"
                                onClick={() => navigate("/brands/new")}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                            <Plus size={14} strokeWidth={2.5} />
                                            Add Brand
                                        </span>
                                    </div>
                                </div>
                            </button>

                            <button
                                type="button"
                                className="brand-rect-control brand-icon-btn"
                                onClick={() => setShowFilters((prev) => !prev)}
                                title="Toggle Filters"
                            >
                                <PanelRight size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Filter Bar (Matching Journal Entries) */}
                    {showFilters && (
                        <div className="brand-filter-bar">
                            <div className="brand-filter-inputs">
                                <input
                                    type="text"
                                    className="brand-filter-input"
                                    value={idFilter}
                                    onChange={(e) => {
                                        setIdFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="ID"
                                />
                                <input
                                    type="text"
                                    className="brand-filter-input"
                                    value={nameFilter}
                                    onChange={(e) => {
                                        setNameFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="Brand Name"
                                />
                                <input
                                    type="text"
                                    className="brand-filter-input"
                                    value={descFilter}
                                    onChange={(e) => {
                                        setDescFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="Description"
                                />
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="brand-rect-control"
                                    onClick={() => {
                                        setIdFilter("");
                                        setNameFilter("");
                                        setDescFilter("");
                                    }}
                                >
                                    <Filter size={14} />
                                    Filter
                                </button>

                                <button
                                    type="button"
                                    className="brand-rect-control"
                                    onClick={() => setSortBy((prev) => (prev === "updated_desc" ? "name_asc" : "updated_desc"))}
                                    title="Toggle Sort Order"
                                >
                                    <ArrowDownUp size={14} />
                                    {sortBy === "updated_desc" ? "Last Updated On" : "Brand Name (A-Z)"}
                                </button>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div style={{ padding: "12px 16px", borderRadius: "6px", background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", fontSize: "13px" }}>
                            {error}
                        </div>
                    )}

                    {/* Table Card */}
                    <div className="brand-table-card">
                        <div className="brand-table-scroll">
                            {viewMode === "card" ? (
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "14px", padding: "16px" }}>
                                    {paginatedBrands.map((brand) => (
                                        <div
                                            key={brand.id}
                                            onClick={() => navigate(`/brands/${brand.id}`)}
                                            style={{
                                                padding: "16px",
                                                borderRadius: "8px",
                                                border: "1px solid var(--clp-border, #e2e8f0)",
                                                background: "var(--clp-card-subtle, #f8fafc)",
                                                cursor: "pointer",
                                            }}
                                        >
                                            <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>
                                                {brand.brand_name}
                                            </div>
                                            <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary)", marginBottom: "10px" }}>
                                                {brand.description || "No description"}
                                            </div>
                                            <span className="brand-count-badge">
                                                {(brand.brand_defaults || []).length} defaults
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <table className="brand-list-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "44px" }}>
                                                <input
                                                    type="checkbox"
                                                    checked={allChecked}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedIds(paginatedBrands.map((b) => b.id));
                                                        } else {
                                                            setSelectedIds([]);
                                                        }
                                                    }}
                                                    style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                />
                                            </th>
                                            <th>Brand Name</th>
                                            <th>Description</th>
                                            <th>Defaults</th>
                                            <th>ID</th>
                                            <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan={6} style={{ padding: "36px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                    Loading brands...
                                                </td>
                                            </tr>
                                        ) : paginatedBrands.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                    No Brands found. Click <strong>+ Add Brand</strong> to create one.
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedBrands.map((brand) => {
                                                const words = (brand.brand_name || "BR").trim().split(/\s+/);
                                                const initials = words.length > 1
                                                    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                                                    : (brand.brand_name || "BR").slice(0, 2).toUpperCase();
                                                return (
                                                    <tr key={brand.id} onClick={() => navigate(`/brands/${brand.id}`)}>
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedIds.includes(brand.id)}
                                                                onChange={(e) => {
                                                                    if (e.target.checked) {
                                                                        setSelectedIds((prev) => [...prev, brand.id]);
                                                                    } else {
                                                                        setSelectedIds((prev) => prev.filter((sid) => sid !== brand.id));
                                                                    }
                                                                }}
                                                                style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                            />
                                                        </td>
                                                        <td>
                                                            <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                                                                <span className="brand-avatar-badge">{initials}</span>
                                                                <span>{brand.brand_name}</span>
                                                            </div>
                                                        </td>
                                                        <td style={{ color: "var(--clp-text-secondary)", maxWidth: "380px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                            {brand.description || "—"}
                                                        </td>
                                                        <td>
                                                            <span className="brand-count-badge">
                                                                {(brand.brand_defaults || []).length}{" "}
                                                                {(brand.brand_defaults || []).length === 1 ? "ROW" : "ROWS"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="brand-id-badge">BRD-{brand.id}</span>
                                                        </td>
                                                        <td style={{ textAlign: "right" }}>
                                                            <button
                                                                type="button"
                                                                title="Delete Brand"
                                                                onClick={(e) => handleDelete(e, brand.id, brand.brand_name)}
                                                                className="brand-list-delete-btn"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Footer with Rows per page */}
                        <div className="brand-list-footer">
                            <div>
                                Showing {paginatedBrands.length} of {filteredBrands.length} brands
                                {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
                            </div>
                            <PageSizeSelector
                                value={pageSize}
                                onChange={(val) => {
                                    setPageSize(val);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {showCustomizeModal && (
                <CustomizeFormModal
                    doctype="Brand"
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    discoveredSections={[
                        {
                            key: "main",
                            label: "Brand Details",
                            order: 1,
                            columns: 1,
                            fields: [
                                { fieldname: "brand_name", label: "Brand Name", fieldtype: "Data", reqd: 1, order: 1 },
                                { fieldname: "description", label: "Description", fieldtype: "Text", reqd: 0, order: 2 },
                            ],
                        },
                        {
                            key: "defaults",
                            label: "Defaults",
                            order: 2,
                            columns: 1,
                            fields: [
                                { fieldname: "brand_defaults", label: "Brand Defaults", fieldtype: "Table", options: "Brand Default", order: 1 },
                            ],
                        },
                    ]}
                />
            )}
        </>
    );
};

export default BrandList;
