import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

/* --------------------------- STYLES --------------------------- */
const css = `

  .sl-root {
    display: flex;
    height: calc(100vh - 64px);
    background: #f4f5fa;
    font-family: 'Inter', sans-serif;
    overflow: hidden;
    line-height: 1.5;
  }

  /* -- TOPBAR SELECT -- */
  .sl-topbar-select {
    padding: 6px 12px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    color: #475569;
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    outline: none;
    cursor: pointer;
    height: 32px;
    min-width: 120px;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    padding-right: 28px;
  }
  .sl-topbar-select:focus { border-color: #099268; }

  /* -- MAIN area -- */
  .sl-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* -- TOP BAR -- */
  .sl-topbar {
    background: #fff;
    border-bottom: 1px solid #e2e8f0;
    padding: 10px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    gap: 10px;
  }
  .sl-topbar-left { display: flex; align-items: center; gap: 10px; flex: 1; }
  .sl-topbar-right { display: flex; align-items: center; gap: 8px; }

  .sl-search-wrap {
    position: relative;
    flex: 1;
    max-width: 320px;
  }
  .sl-search-wrap svg {
    position: absolute;
    left: 9px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
  }
  .sl-search-input {
    width: 100%;
    padding: 7px 10px 7px 32px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    outline: none;
    background: #f8fafc;
    color: #334155;
  }
  .sl-search-input::placeholder { color: #94a3b8; }
  .sl-search-input:focus { border-color: #099268; background: #fff; }

  .sl-btn-icon {
    display: flex; align-items: center; gap: 5px;
    padding: 6px 12px;
    font-size: 14px;
    font-weight: 500;
    color: #475569;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    background: #fff;
    cursor: pointer;
    transition: background 0.12s;
  }
  .sl-btn-icon:hover { background: #f8fafc; }

  .sl-btn-add {
    display: flex; align-items: center; gap: 6px;
    padding: 7px 14px;
    font-size: 14px;
    font-weight: 600;
    color: #fff;
    background: #1e293b;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s;
  }
  .sl-btn-add:hover { background: #0f172a; }

  /* -- TABLE area -- */
  .sl-table-wrap {
    flex: 1;
    overflow-y: auto;
    padding: 14px 18px;
  }
  .sl-table-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    overflow: hidden;
  }

  .sl-table-info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-bottom: 1px solid #f1f5f9;
  }
  .sl-table-count {
    font-size: 12px;
    color: #64748b;
    font-weight: 500;
  }
  .sl-sort-btn {
    display: flex; align-items: center; gap: 5px;
    font-size: 12px;
    color: #64748b;
    font-weight: 500;
    background: none;
    border: 1px solid #e2e8f0;
    border-radius: 5px;
    padding: 4px 10px;
    cursor: pointer;
  }
  .sl-sort-btn:hover { background: #f8fafc; }

  table.sl-table { width: 100%; border-collapse: collapse; }
  table.sl-table thead tr { background: #f8fafc; }
  table.sl-table th {
    padding: 10px 12px;
    font-size: 14px;
    font-weight: 600;
    color: #475569;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
    white-space: nowrap;
    user-select: none;
  }
  table.sl-table th.sortable { cursor: pointer; }
  table.sl-table th.sortable:hover { color: #099268; }
  table.sl-table td {
    padding: 10px 12px;
    font-size: 13px;
    color: #334155;
    border-bottom: 1px solid #f1f5f9;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  table.sl-table tr:last-child td { border-bottom: none; }
  table.sl-table tbody tr:hover { background: #f8fafc; cursor: pointer; }

  .sl-checkbox { width: 15px; height: 15px; accent-color: #099268; cursor: pointer; }

  /* Status pill */
  .pill-enabled {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
    background: #d1fae5;
    color: #065f46;
  }
  .pill-disabled {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
    background: #f1f5f9;
    color: #64748b;
  }

  .sl-name-link {
    font-weight: 500;
    color: #1e293b;
  }
  .sl-name-link:hover { color: #099268; text-decoration: underline; }

  /* Empty state */
  .sl-empty {
    padding: 60px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    color: #94a3b8;
    font-size: 13px;
  }

  .sl-loading {
    padding: 40px;
    text-align: center;
    color: #94a3b8;
    font-size: 13px;
  }

  .sl-btn-delete {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .sl-btn-delete:hover {
    background: #fee2e2;
  }
`;

/* ----------------------- COMPONENT --------------------------- */
const FiscalYearList = () => {
    const navigate = useNavigate();
    const [fiscalYears, setFiscalYears] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterEnabled, setFilterEnabled] = useState("all");
    const [sortField, setSortField] = useState("year_name");
    const [sortDir, setSortDir] = useState("desc");
    const [selected, setSelected] = useState([]);

    useEffect(() => {
        axios
            .get(`${API_BASE_URL}/fiscal-years/`, { params: { limit: 200 } })
            .then(res => setFiscalYears(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    /* -- Filtering + Sorting -- */
    const filtered = fiscalYears
        .filter(fy => {
            if (filterEnabled === "enabled" && fy.disabled) return false;
            if (filterEnabled === "disabled" && !fy.disabled) return false;
            if (search && !(fy.year_name || "").toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        })
        .sort((a, b) => {
            const av = (a[sortField] ?? "").toString().toLowerCase();
            const bv = (b[sortField] ?? "").toString().toLowerCase();
            return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
        });

    const toggleSort = field => {
        if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
        else { setSortField(field); setSortDir("asc"); }
    };

    const toggleSelect = id =>
        setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
    const toggleAll = () =>
        setSelected(selected.length === filtered.length ? [] : filtered.map(p => p.id));

    const SortIcon = ({ field }) => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

        if (sortField !== field) return <span style={{ color: "#cbd5e1", fontSize: 10 }}> ?</span>;
        return <span style={{ color: "#099268", fontSize: 10 }}>{sortDir === "asc" ? " ?" : " ?"}</span>;
    };

    const handleDelete = (id, e) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this fiscal year?")) {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            axios.delete(`${API_BASE_URL}/fiscal-years/${id}`, config)
                .then(() => setFiscalYears(prev => prev.filter(fy => fy.id !== id)))
                .catch(err => {
                    console.error("Error deleting fiscal year:", err);
                    alert("Failed to delete fiscal year. Please try again.");
                });
        }
    };

    const handleDeleteSelected = async () => {
        if (window.confirm(`Are you sure you want to delete ${selected.length} selected fiscal years?`)) {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            try {
                const deletePromises = selected.map(id => axios.delete(`${API_BASE_URL}/fiscal-years/${id}`, config));
                await Promise.all(deletePromises);
                setFiscalYears(prev => prev.filter(p => !selected.includes(p.id)));
                setSelected([]);
            } catch (err) {
                console.error("Error deleting fiscal years:", err);
                alert("Failed to delete some fiscal years. Please try again.");
            }
        }
    };

    // Helper to format date
    const formatDate = (dateString) => {
        if (!dateString) return "—";
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    return (
    <>
            <style>{css}</style>
            <div className="sl-root">
                
                {/* -- Main area -- */}
                <div className="sl-main">
                    {/* Top Bar */}
                    <div className="sl-topbar">
                        <div className="sl-topbar-left">
                            <div className="sl-search-wrap">
                                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                                <input
                                    className="sl-search-input"
                                    placeholder="ID"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                            </div>

                            <button className="sl-btn-icon" style={{ padding: "6px 12px" }}>
                                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                                </svg>
                                Filter
                            </button>

                            {(filterEnabled !== "all" || search) && (
                                <button
                                    className="sl-btn-icon"
                                    onClick={() => { setFilterEnabled("all"); setSearch(""); }}
                                    style={{ color: "#ef4444", borderColor: "#fecaca" }}
                                >
                                    ? Clear
                                </button>
                            )}
                        </div>

                        <div className="sl-topbar-right" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <button className="sl-btn-icon">
                                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-3.48" />
                                </svg>
                            </button>
                            <button className="sl-btn-icon" title="More options" style={{ padding: "6px 10px" }}>———</button>
                            {selected.length > 0 && (
                                <button className="sl-btn-add" style={{ background: '#ef4444' }} onClick={handleDeleteSelected}>
                                    Delete Selected ({selected.length})
                                </button>
                            )}
                            <button className="sl-btn-add" onClick={() => {
                                navigate("/fiscal-year/new");
                            }}>
                                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                </svg>
                                Add Fiscal Year
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="sl-table-wrap">
                        <div className="sl-table-card">
                            <div className="sl-table-info-row">
                                <span className="sl-table-count">
                                    {loading ? "Loading..." : `${filtered.length} of ${fiscalYears.length} records`}
                                    {selected.length > 0 && <span style={{ color: "#099268", marginLeft: 8 }}>({selected.length} selected)</span>}
                                </span>
                                <button className="sl-sort-btn" onClick={() => toggleSort(sortField)}>
                                    <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 5 5 12" />
                                    </svg>
                                    Last Updated On
                                </button>
                            </div>

                            {loading ? (
                                <div className="sl-loading">Loading fiscal years...</div>
                            ) : filtered.length === 0 ? (
                                <div className="sl-empty">
                                    <svg width="40" height="40" fill="none" stroke="#cbd5e1" strokeWidth="1.5" viewBox="0 0 24 24">
                                        <rect x="3" y="3" width="18" height="18" rx="2" />
                                        <line x1="3" y1="9" x2="21" y2="9" />
                                        <line x1="3" y1="15" x2="21" y2="15" />
                                        <line x1="9" y1="21" x2="9" y2="9" />
                                    </svg>
                                    <span>No Fiscal Years found</span>
                                    <button
                                        style={{ marginTop: 6, padding: "6px 16px", background: "#099268", color: "#fff", border: "none", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                                        onClick={() => {
                                            navigate("/fiscal-year/new");
                                        }}
                                    >
                                        + Add First Fiscal Year
                                    </button>
                                </div>
                            ) : (
                                <>
<table className="sl-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 36 }}>
                                                <input
                                                    type="checkbox"
                                                    className="sl-checkbox"
                                                    checked={selected.length === filtered.length && filtered.length > 0}
                                                    onChange={toggleAll}
                                                />
                                            </th>
                                            <th className="sortable" onClick={() => toggleSort("year_name")}>
                                                ID <SortIcon field="year_name" />
                                            </th>
                                            <th className="sortable" onClick={() => toggleSort("disabled")}>
                                                Status <SortIcon field="disabled" />
                                            </th>
                                            <th className="sortable" onClick={() => toggleSort("year_name")}>
                                                Year Name <SortIcon field="year_name" />
                                            </th>
                                            <th className="sortable" onClick={() => toggleSort("year_start_date")}>
                                                Year Start Date <SortIcon field="year_start_date" />
                                            </th>
                                            <th className="sortable" onClick={() => toggleSort("year_end_date")}>
                                                Year End Date <SortIcon field="year_end_date" />
                                            </th>
                                            <th style={{ width: 60, textAlign: "center" }}>✕</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginateItems(filtered, __pgPage, __pgSize).map(fy => (
                                            <tr key={fy.id} onClick={() => navigate(`/fiscal-year/${fy.id}`)}>
                                                <td onClick={e => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        className="sl-checkbox"
                                                        checked={selected.includes(fy.id)}
                                                        onChange={() => toggleSelect(fy.id)}
                                                    />
                                                </td>
                                                <td style={{ color: "#1e293b", fontWeight: "600" }}>
                                                    {fy.year_name}
                                                </td>
                                                <td>
                                                    <span className={!fy.disabled ? "pill-enabled" : "pill-disabled"}>
                                                        {!fy.disabled ? "Enabled" : "Disabled"}
                                                    </span>
                                                </td>
                                                <td style={{ color: "#64748b" }}>
                                                    {fy.year_name}
                                                </td>
                                                <td style={{ color: "#64748b" }}>
                                                    {formatDate(fy.year_start_date)}
                                                </td>
                                                <td style={{ color: "#64748b" }}>
                                                    {formatDate(fy.year_end_date)}
                                                </td>
                                                <td onClick={e => e.stopPropagation()} style={{ textAlign: "center" }}>
                                                    <button 
                                                        className="sl-btn-delete"
                                                        onClick={(e) => handleDelete(fy.id, e)}
                                                        title="Delete"
                                                        style={{ color: "#ef4444" }}
                                                    >
                                                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                                            <path d="M3 6h18" />
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                            <line x1="10" y1="11" x2="10" y2="17" />
                                                            <line x1="14" y1="11" x2="14" y2="17" />
                                                        </svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
      <PaginationBar
        totalItems={(filtered || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default FiscalYearList;



