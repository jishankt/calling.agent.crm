import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    Trash2,
    ChevronRight,
    RefreshCw,
    MoreHorizontal,
    SlidersHorizontal,
    Layers,
    Globe,
    Building2,
    CheckCircle2,
    XCircle,
    Briefcase
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

export default function CostCenterList() {
    const navigate = useNavigate();
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    const [costCenters, setCostCenters] = useState([]);
    const [companiesData, setCompaniesData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
    const [statusFilter, setStatusFilter] = useState("All Status");
    const [companyFilter, setCompanyFilter] = useState("All Companies");

    const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();

    const fetchCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = Array.isArray(data) ? data : data.data || [];
                setCompaniesData(dataArray);
            }
        } catch (e) {
            console.error("Failed to fetch companies:", e);
        }
    };

    const fetchCostCenters = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/cost-centers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCostCenters(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Failed to fetch cost centers:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
        fetchCostCenters();
    }, []);

    const handleDelete = async (id, name, e) => {
        if (e) e.stopPropagation();
        if (!window.confirm(`Permanently dissolve cost center "${name}"?`)) return;
        try {
            const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                fetchCostCenters();
            } else {
                alert("Failed to delete cost center.");
            }
        } catch (err) {
            console.error("Delete cost center error:", err);
        }
    };

    // Filter Logic
    const filteredCostCenters = costCenters.filter((cc) => {
        const term = searchTerm.toLowerCase();
        const nameMatch = cc.cost_center_name?.toLowerCase().includes(term);
        const idMatch = (cc.cost_center_number || cc.id)?.toString().toLowerCase().includes(term);
        const resolvedCompany = companiesData.find((c) => c.id === cc.company_id)?.company_name || "";
        const companySearchMatch = resolvedCompany.toLowerCase().includes(term);

        const matchesSearch = !searchTerm || nameMatch || idMatch || companySearchMatch;

        let matchesStatus = true;
        if (statusFilter === "Active") matchesStatus = !cc.disabled;
        else if (statusFilter === "Disabled") matchesStatus = cc.disabled;
        else if (statusFilter === "Group") matchesStatus = cc.is_group;
        else if (statusFilter === "Leaf") matchesStatus = !cc.is_group;

        let matchesCompany = true;
        if (companyFilter !== "All Companies") {
            matchesCompany = cc.company_id === companyFilter;
        }

        return matchesSearch && matchesStatus && matchesCompany;
    });

    const totalPages = Math.ceil(filteredCostCenters.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentItems = filteredCostCenters.slice(startIndex, startIndex + itemsPerPage);

    const getCompanyDisplayName = (cc) => {
        const comp = companiesData.find((c) => c.id === cc.company_id);
        return comp?.company_name || cc.parent_cost_center || "Unassigned";
    };

    return (
        <div className="cost-center-list-root">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .cost-center-list-root {
          padding: 40px;
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
        }

        .premium-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
        }

        .header-title-box h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1.5px;
        }

        .header-title-box p {
          color: #64748b;
          font-size: 16px;
          margin-top: 6px;
          font-weight: 500;
        }

        .header-actions-p {
          display: flex;
          gap: 14px;
        }

        .btn-p {
          height: 52px;
          padding: 0 24px;
          border-radius: 16px;
          font-size: 15px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
        }

        .btn-p-primary {
          background: #4361ee;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .btn-p-primary:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .btn-p-outline {
          background: white;
          color: #64748b;
          border: 1.5px solid #e2e8f0;
        }

        .btn-p-outline:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #1e293b;
        }

        .filter-ribbon-p {
          background: white;
          padding: 14px 20px;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }

        .search-container-p {
          width: 420px;
          position: relative;
          flex-shrink: 0;
        }

        .search-icon-p {
          position: absolute;
          left: 18px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }

        .search-input-p {
          width: 100%;
          height: 48px;
          padding: 0 20px 0 52px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 16px;
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s;
        }

        .search-input-p:focus {
          background: white;
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .advanced-filters-panel {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: 16px 24px;
          margin-bottom: 30px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          animation: slideDown 0.2s ease-out;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .filter-select-p {
          height: 42px;
          padding: 0 16px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          color: #334155;
          outline: none;
          cursor: pointer;
        }

        .filter-select-p:focus {
          border-color: #4361ee;
        }

        .glass-table-box {
          background: white;
          border-radius: 32px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .premium-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .premium-table th {
          padding: 22px 32px;
          background: #f8fafc;
          font-family: 'Outfit', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-bottom: 1px solid #e2e8f0;
        }

        .premium-table td {
          padding: 22px 32px;
          font-size: 15px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }

        .premium-table tr:hover { 
          background: #f8fafc; 
          cursor: pointer; 
        }

        .cc-cell {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .cc-icon-box {
          width: 44px;
          height: 44px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e0e7ff;
          flex-shrink: 0;
        }

        .cc-name-container {
          display: flex;
          flex-direction: column;
        }

        .cc-name { 
          font-weight: 700; 
          color: #0f172a; 
          font-size: 16px; 
        }

        .cc-number-sub {
          font-size: 12px;
          color: #94a3b8;
          font-family: monospace;
          margin-top: 2px;
        }

        .badge-p {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          background: #f1f5f9;
          color: #475569;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .badge-group-p { 
          background: #e0f2fe; 
          color: #0369a1; 
        }

        .action-flex-p {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }

        .icon-btn-p {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          transition: 0.2s;
          border: none;
          background: transparent;
          cursor: pointer;
        }

        .icon-btn-p:hover { 
          background: #f1f5f9; 
          color: #1e293b; 
        }

        .icon-btn-delete-p:hover { 
          background: #fff1f2; 
          color: #e11d48; 
        }

        .pagination-container-p {
          padding: 20px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          border-top: 1px solid #e2e8f0;
        }

        .pagination-btn-p {
          padding: 8px 18px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 700;
          background: white;
          border: 1.5px solid #e2e8f0;
          cursor: pointer;
          transition: 0.2s;
          color: #64748b;
        }

        .pagination-btn-p:hover:not(:disabled) { 
          background: #f8fafc; 
          border-color: #cbd5e1; 
          color: #1e293b; 
        }

        .pagination-btn-p:disabled { 
          opacity: 0.5; 
          cursor: not-allowed; 
        }

        .spinner-container-p {
          padding: 100px;
          text-align: center;
        }

        .loader-premium-p {
          width: 48px; 
          height: 48px; 
          border: 5px solid #f1f5f9; 
          border-top-color: #4361ee;
          border-radius: 50%; 
          animation: spin 0.8s linear infinite;
          margin: 0 auto 24px;
        }
        @keyframes spin { 
          to { transform: rotate(360deg); } 
        }
      `}</style>

            {/* Header section matching Territory Registry */}
            <div className="premium-header">
                <div className="header-title-box">
                    <h1>Cost Center Registry</h1>
                    <p>Hierarchical management of operational and financial cost sectors</p>
                </div>
                <div className="header-actions-p">
                    <button className="btn-p btn-p-outline" onClick={fetchCostCenters} title="Refresh records">
                        <RefreshCw size={18} />
                        Sync Repository
                    </button>
                    <button className="btn-p btn-p-primary" onClick={() => navigate("/cost-centers/new")}>
                        <Plus size={18} />
                        Establish Cost Center
                    </button>
                </div>
            </div>

            {/* Filter Ribbon with Search and Options */}
            <div className="filter-ribbon-p">
                <div className="search-container-p">
                    <Search className="search-icon-p" size={20} />
                    <input
                        className="search-input-p"
                        placeholder="Search sector identifiers..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>
                <div style={{ marginLeft: "auto", display: "flex", gap: "10px" }}>
                    <button
                        className={`icon-btn-p ${showAdvancedFilters ? "active" : ""}`}
                        style={showAdvancedFilters ? { background: "#eef2ff", color: "#4361ee" } : {}}
                        onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                        title="Toggle Filter Options"
                    >
                        <SlidersHorizontal size={20} />
                    </button>
                    <button className="icon-btn-p" title="Global Cost Registry">
                        <Globe size={20} />
                    </button>
                </div>
            </div>

            {/* Optional Advanced Filter Panel */}
            {showAdvancedFilters && (
                <div className="advanced-filters-panel">
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "13px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                            Filter By Status:
                        </span>
                        <select
                            className="filter-select-p"
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="All Status">All Status</option>
                            <option value="Active">Operational (Active)</option>
                            <option value="Disabled">Decommissioned (Disabled)</option>
                            <option value="Group">Sector Groups Only</option>
                            <option value="Leaf">Unit Centers Only</option>
                        </select>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "13px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                            Company:
                        </span>
                        <select
                            className="filter-select-p"
                            value={companyFilter}
                            onChange={(e) => {
                                setCompanyFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="All Companies">All Companies</option>
                            {companiesData.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.company_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {(statusFilter !== "All Status" || companyFilter !== "All Companies") && (
                        <button
                            style={{
                                marginLeft: "auto",
                                background: "transparent",
                                border: "none",
                                color: "#4361ee",
                                fontSize: "13px",
                                fontWeight: 700,
                                cursor: "pointer"
                            }}
                            onClick={() => {
                                setStatusFilter("All Status");
                                setCompanyFilter("All Companies");
                            }}
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            )}

            {/* Table Box matching Territory Registry */}
            <div className="glass-table-box">
                {loading ? (
                    <div className="spinner-container-p">
                        <div className="loader-premium-p"></div>
                        <p style={{ color: "#64748b", fontWeight: 700, fontSize: "15px" }}>
                            Retrieving financial sector data...
                        </p>
                    </div>
                ) : (
                    <>
                        <table className="premium-table">
                            <thead>
                                <tr>
                                    <th>Cost Center Identifier</th>
                                    <th>Company / Sector</th>
                                    <th>Classification</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentItems.map((cc) => (
                                    <tr key={cc.id} onClick={() => navigate(`/cost-centers/${cc.id}`)}>
                                        <td>
                                            <div className="cc-cell">
                                                <div className="cc-icon-box">
                                                    {cc.is_group ? <Layers size={20} /> : <Briefcase size={20} />}
                                                </div>
                                                <div className="cc-name-container">
                                                    <span className="cc-name">{cc.cost_center_name}</span>
                                                    {cc.cost_center_number && (
                                                        <span className="cc-number-sub">{cc.cost_center_number}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span style={{ fontWeight: 600, color: "#475569" }}>
                                                {getCompanyDisplayName(cc)}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge-p ${cc.is_group ? "badge-group-p" : ""}`}>
                                                {cc.is_group ? "Sector Group" : "Unit Center"}
                                            </span>
                                        </td>
                                        <td>
                                            {!cc.disabled ? (
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "8px",
                                                        color: "#16a34a",
                                                        fontWeight: 700,
                                                        fontSize: "13px"
                                                    }}
                                                >
                                                    <CheckCircle2 size={14} />
                                                    OPERATIONAL
                                                </div>
                                            ) : (
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "8px",
                                                        color: "#94a3b8",
                                                        fontWeight: 700,
                                                        fontSize: "13px"
                                                    }}
                                                >
                                                    <XCircle size={14} />
                                                    DECOMMISSIONED
                                                </div>
                                            )}
                                        </td>
                                        <td>
                                            <div className="action-flex-p">
                                                <button
                                                    className="icon-btn-p"
                                                    title="Options"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate(`/cost-centers/${cc.id}`);
                                                    }}
                                                >
                                                    <MoreHorizontal size={20} />
                                                </button>
                                                <button
                                                    className="icon-btn-p"
                                                    title="View Details"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate(`/cost-centers/${cc.id}`);
                                                    }}
                                                >
                                                    <ChevronRight size={20} />
                                                </button>
                                                <button
                                                    className="icon-btn-p icon-btn-delete-p"
                                                    title="Delete Cost Center"
                                                    onClick={(e) => handleDelete(cc.id, cc.cost_center_name, e)}
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {currentItems.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: "center", padding: "100px", color: "#94a3b8" }}>
                                            <Building2 size={40} style={{ margin: "0 auto 12px", display: "block", opacity: 0.3 }} />
                                            <p style={{ fontWeight: 700, fontSize: "16px", color: "#64748b", margin: "0 0 4px" }}>
                                                No sector identifiers found
                                            </p>
                                            <p style={{ fontSize: "14px", color: "#94a3b8", margin: 0 }}>
                                                No cost centers match the search criteria.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        {/* Pagination footer matching Territory Registry */}
                        {filteredCostCenters.length > 0 && (
                            <div className="pagination-container-p">
                                <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                                <span style={{ fontSize: "14px", color: "#64748b", fontWeight: 600 }}>
                                    Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredCostCenters.length)} of{" "}
                                    {filteredCostCenters.length} entries
                                </span>
                                {totalPages > 1 && (
                                <div style={{ display: "flex", gap: "10px" }}>
                                    <button
                                        className="pagination-btn-p"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        className="pagination-btn-p"
                                        disabled={currentPage === totalPages}
                                        onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                    >
                                        Next
                                    </button>
                                </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}