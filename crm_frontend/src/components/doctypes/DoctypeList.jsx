import "../../styles/clp-theme.css";
import PageSizeSelector from "../common/PageSizeSelector";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import CustomizeFormModal from "../CustomizeFormModal";
import React, { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    RefreshCw,
    MoreHorizontal,
    Filter,
    ArrowDownUp,
    PanelRight,
    Settings,
    Trash2,
    ExternalLink,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { useDoctypes } from "./Doctypes";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";

const doctypeListCss = `
  .dt-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .dt-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .dt-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .dt-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .dt-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .dt-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .dt-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .dt-rect-control {
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px !important;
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
  .dt-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .dt-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .dt-list-container .primary-btn-3d,
  .dt-list-container .primary-btn-3d .button-outer,
  .dt-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .dt-filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    padding: 10px 14px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .dt-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .dt-filter-input {
    height: 32px;
    width: 240px;
    padding: 0 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
  }
  .dt-filter-input:focus {
    background: var(--clp-input-bg, #ffffff);
    border-color: var(--clp-border-focus, #2563eb);
  }
  .dt-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03);
    overflow: hidden;
    min-height: 0;
  }
  .dt-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .dt-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .dt-list-table th {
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
  .dt-list-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
  }
  .dt-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .dt-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .dt-avatar-badge {
    width: 30px;
    height: 30px;
    border-radius: 6px !important;
    background: rgba(37, 99, 235, 0.12);
    color: #2563eb;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    text-transform: uppercase;
  }
  .dt-rect-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #cbd5e1);
    color: var(--clp-text-primary, #334155);
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  }
  .dt-rect-badge.green {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(16, 185, 129, 0.3);
    color: #059669;
  }
  .dt-id-badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .dt-list-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    flex-shrink: 0;
    gap: 12px;
    flex-wrap: wrap;
  }
  .dt-pagination-controls {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .dt-rect-control:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .dt-kanban-board {
    display: grid;
    grid-template-columns: repeat(2, minmax(280px, 1fr));
    gap: 16px;
    padding: 16px;
    align-items: start;
  }
  @media (max-width: 900px) {
    .dt-kanban-board {
      grid-template-columns: 1fr;
    }
  }
  .dt-kanban-column {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    overflow: hidden;
  }
  .dt-kanban-header {
    padding: 12px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 700;
  }
  .dt-list-delete-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px !important;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .dt-list-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
`;

const DOCTYPE_ROUTE_MAP = {
    Lead: "/leadlist",
    Opportunity: "/opportunity",
    Customer: "/customers",
    Contact: "/contact-list",
    "Contact Model": "/contact-list",
    ContactModel: "/contact-list",
    Quotation: "/quotations",
    "Sales Order": "/sales-orders",
    SalesOrder: "/sales-orders",
    "Delivery Note": "/delivery-notes",
    DeliveryNote: "/delivery-notes",
    "Sales Return": "/delivery-notes",
    SalesReturn: "/delivery-notes",
    "Sales Invoice": "/sales-invoices",
    SalesInvoice: "/sales-invoices",
    Supplier: "/supplier-list",
    "Purchase Order": "/purchase-orders",
    PurchaseOrder: "/purchase-orders",
    "Purchase Receipt": "/purchase-receipts",
    PurchaseReceipt: "/purchase-receipts",
    "Purchase Invoice": "/purchase-invoices",
    PurchaseInvoice: "/purchase-invoices",
    "Material Request": "/material-requests",
    MaterialRequest: "/material-requests",
    "Stock Entry": "/stock-entries",
    StockEntry: "/stock-entries",
    "Stock Entry Type": "/stock-entry-types",
    StockEntryType: "/stock-entry-types",
    "Work Order": "/work-orders",
    WorkOrder: "/work-orders",
    "Subcontracting Order": "/subcontracting-orders",
    SubcontractingOrder: "/subcontracting-orders",
    Salutation: "/salutations",
    Gender: "/genders",
    UOM: "/uom",
    "Terms And Conditions": "/terms",
    "Terms and Conditions": "/terms",
    TermsAndConditions: "/terms",
    Item: "/items",
    Warehouse: "/warehouses",
    Batch: "/batches",
    "Supplier Quotation": "/supplier-quotations",
    SupplierQuotation: "/supplier-quotations",
    Brand: "/brands",
    Company: "/companies",
    User: "/users",
    Role: "/roles",
    "User Permission": "/user-permissions",
    UserPermission: "/user-permissions",
    "Employee Footprint": "/employee-footprints",
    EmployeeFootprint: "/employee-footprints",
    "Dashboard Chart": "/dashboard-charts",
    DashboardChart: "/dashboard-charts",
    "Custom Dashboard": "/custom-dashboards",
    CustomDashboard: "/custom-dashboards",
    Vehicle: "/vehicles",
    Driver: "/drivers",
    Employee: "/employee-list",
    Department: "/departments",
    Territory: "/territories",
    Region: "/regions",
    Country: "/countries",
    "Country Master": "/countries",
    Currency: "/currencies",
    "Currency Master": "/currencies",
    "Country Administrative Division": "/administrative-divisions",
    CountryAdministrativeDivision: "/administrative-divisions",
    "Administrative Division": "/administrative-divisions",
    "Warehouse Type": "/warehouse-types",
    WarehouseType: "/warehouse-types",
    "Market Segment": "/market-segments",
    MarketSegment: "/market-segments",
    Campaign: "/campaigns",
    "Sales Stage": "/sales-stages",
    SalesStage: "/sales-stages",
    "Tax Category": "/tax-categories",
    TaxCategory: "/tax-categories",
    Address: "/addresses",
    Project: "/projects",
    "Project Template": "/project-templates",
    ProjectTemplate: "/project-templates",
    Task: "/tasks",
    "Stock Ledger": "/stock-ledger",
    "Stock Ledger Entry": "/stock-ledger",
    StockLedgerEntry: "/stock-ledger",
    "Cost Center": "/cost-centers",
    CostCenter: "/cost-centers",
    "Price List": "/price-lists",
    PriceList: "/price-lists",
    BOM: "/bom",
    "Journal Entry": "/journal-entries",
    JournalEntry: "/journal-entries",
    "Journal Entry Template": "/journal-entry-templates",
    JournalEntryTemplate: "/journal-entry-templates",
    "Data Import": "/data-import",
    DataImport: "/data-import",
    "Delivery Trip": "/delivery-trips",
    DeliveryTrip: "/delivery-trips",
    "Document Naming Setup": "/naming-series",
    DocumentNamingSetup: "/naming-series",
    "Email Account": "/email-accounts",
    EmailAccount: "/email-accounts",
    "Email Domain": "/email-domain",
    EmailDomain: "/email-domain",
    Estimation: "/estimations",
    "Estimation Based On": "/estimation-based-on",
    EstimationBasedOn: "/estimation-based-on",
    "Exchange Rate": "/exchange-rates",
    ExchangeRate: "/exchange-rates",
    Integration: "/integrations",
    "Number Card": "/number-cards",
    NumberCard: "/number-cards",
    "PDC Entry": "/pdc",
    PDCEntry: "/pdc",
    "Print Format": "/print-format-list",
    PrintFormat: "/print-format-list",
    Report: "/reports",
    "User Group": "/user-groups",
    UserGroup: "/user-groups",
    "Tax Template": "/tax-templates/new",
    TaxTemplate: "/tax-templates/new",
    "Payment Entry": "/payment-entries",
    PaymentEntry: "/payment-entries",
    Account: "/accounts",
    Bank: "/banks",
    "Bank Account": "/bank-accounts",
    BankAccount: "/bank-accounts",
};

function getDoctypeRoute(dt) {
    if (!dt) return "/doctypes";
    if (DOCTYPE_ROUTE_MAP[dt]) return DOCTYPE_ROUTE_MAP[dt];
    const compact = dt.replace(/\s+/g, "");
    if (DOCTYPE_ROUTE_MAP[compact]) return DOCTYPE_ROUTE_MAP[compact];
    return `/app/Dynamic/${compact.toLowerCase()}`;
}

const DOCTYPE_LIST_STATE_KEY = "doctypeListState";

const loadSavedListState = () => {
    try {
        const raw = sessionStorage.getItem(DOCTYPE_LIST_STATE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
};

const DoctypeList = () => {
    const navigate = useNavigate();
    const moreMenuRef = useRef(null);
    const tableScrollRef = useRef(null);
    const initialState = useMemo(() => loadSavedListState(), []);
    const { doctypes, loading, error, refetch } = useDoctypes({ excludeChild: true });
    const [searchTerm, setSearchTerm] = useState(initialState.searchTerm || "");
    const [renamableOnly, setRenamableOnly] = useState(Boolean(initialState.renamableOnly));
    const [sortOrder, setSortOrder] = useState(initialState.sortOrder || "asc");
    const [viewMode, setViewMode] = useState(initialState.viewMode || "table");
    const [showFilters, setShowFilters] = useState(true);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [pageSize, setPageSize] = useGlobalPageSize();
    const [currentPage, setCurrentPage] = useState(Number(initialState.currentPage) || 1);
    const restoredScrollRef = useRef(false);

    useEffect(() => {
        try {
            const prev = loadSavedListState();
            sessionStorage.setItem(
                DOCTYPE_LIST_STATE_KEY,
                JSON.stringify({
                    ...prev,
                    searchTerm,
                    renamableOnly,
                    sortOrder,
                    viewMode,
                    currentPage,
                })
            );
        } catch {
            // ignore storage errors
        }
    }, [searchTerm, renamableOnly, sortOrder, viewMode, currentPage]);

    useEffect(() => {
        if (!loading && !restoredScrollRef.current && tableScrollRef.current) {
            const savedScroll = Number(initialState.scrollTop || 0);
            if (savedScroll > 0) {
                requestAnimationFrame(() => {
                    if (tableScrollRef.current) {
                        tableScrollRef.current.scrollTop = savedScroll;
                    }
                });
            }
            restoredScrollRef.current = true;
        }
    }, [loading, initialState.scrollTop]);

    const handleOpenDoctype = (dt) => {
        try {
            const prev = loadSavedListState();
            sessionStorage.setItem(
                DOCTYPE_LIST_STATE_KEY,
                JSON.stringify({
                    ...prev,
                    searchTerm,
                    renamableOnly,
                    sortOrder,
                    viewMode,
                    currentPage,
                    scrollTop: tableScrollRef.current ? tableScrollRef.current.scrollTop : 0,
                })
            );
        } catch {
            // ignore
        }
        navigate(getDoctypeRoute(dt));
    };

    const renamableDoctypes = [
        "Lead", "Opportunity", "Customer", "Quotation", "Sales Order",
        "Delivery Note", "Sales Invoice", "Supplier", "Purchase Order",
        "Purchase Receipt", "Purchase Invoice", "Item", "Warehouse",
        "Supplier Quotation",
    ];

    useEffect(() => {
        const onClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", onClickOutside);
        return () => document.removeEventListener("mousedown", onClickOutside);
    }, []);

    const filteredDoctypes = useMemo(() => {
        const list = doctypes.filter((dt) => {
            if (renamableOnly && !renamableDoctypes.includes(dt)) return false;
            return getDoctypeAlias(dt).toLowerCase().includes(searchTerm.toLowerCase());
        });
        return [...list].sort((a, b) => {
            const cmp = getDoctypeAlias(a).localeCompare(getDoctypeAlias(b));
            return sortOrder === "asc" ? cmp : -cmp;
        });
    }, [doctypes, searchTerm, renamableOnly, sortOrder]);

    const totalPages = Math.max(1, Math.ceil(filteredDoctypes.length / pageSize));
    const paginatedDoctypes = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredDoctypes.slice(start, start + pageSize);
    }, [filteredDoctypes, currentPage, pageSize]);

    const handleRename = async (e, oldName) => {
        e.stopPropagation();
        const newName = window.prompt(
            `Enter new name for DocType '${getDoctypeAlias(oldName)}':`,
            getDoctypeAlias(oldName)
        );
        if (!newName || newName === getDoctypeAlias(oldName)) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const updateRes = await fetch(`${API_BASE_URL}/doctypes/rename`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ old_name: oldName, new_name: newName }),
            });

            if (updateRes.ok) {
                alert("DocType renamed successfully!");
                refetch();
            } else {
                const errData = await updateRes.json();
                alert(`Failed to rename: ${errData.detail || "Unknown error"}`);
            }
        } catch (err) {
            alert("Error renaming DocType: " + err.message);
        }
    };

    const handleDelete = async (e, dtName) => {
        e.stopPropagation();
        const label = getDoctypeAlias(dtName);
        if (!window.confirm(`Delete DocType "${label}"?`)) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };
            const lookupRes = await fetch(`${API_BASE_URL}/doctypes/${encodeURIComponent(dtName)}`, { headers });
            if (!lookupRes.ok) {
                alert("Built-in system DocTypes cannot be deleted.");
                return;
            }
            const docObj = await lookupRes.json();
            if (!docObj?.id) {
                alert("Built-in system DocTypes cannot be deleted.");
                return;
            }
            const delRes = await fetch(`${API_BASE_URL}/doctypes/${docObj.id}`, {
                method: "DELETE",
                headers,
            });
            if (delRes.ok) {
                refetch();
            } else {
                const errData = await delRes.json().catch(() => ({}));
                alert(`Failed to delete: ${errData.detail || "Unknown error"}`);
            }
        } catch (err) {
            alert("Error deleting DocType: " + err.message);
        }
    };

    return (
        <>
            <style>{doctypeListCss}</style>
            <div className="dt-list-container">
                <div className="dt-list-main">
                    {/* Top Action Bar (Matching Brand / Dashboard Chart / User Permission) */}
                    <div className="dt-action-bar">
                        <div className="dt-header-titles">
                            <h1 className="dt-page-title">{pluralize(getDoctypeAlias("System DocType"))}</h1>
                            <span className="dt-page-subtitle">
                                Total: {filteredDoctypes.length} doctypes
                            </span>
                        </div>

                        <div className="dt-action-group">
                            <select
                                className="dt-rect-control"
                                value={viewMode}
                                onChange={(e) => setViewMode(e.target.value)}
                            >
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                                <option value="kanban">Kanban View</option>
                                <option value="report">Report View</option>
                            </select>

                            <button
                                type="button"
                                className="dt-rect-control dt-icon-btn"
                                onClick={refetch}
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="dt-rect-control dt-icon-btn"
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
                                            borderRadius: "6px",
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
                                onClick={() => navigate("/admin/settings")}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                            <Plus size={14} strokeWidth={2.5} />
                                            Create DocType
                                        </span>
                                    </div>
                                </div>
                            </button>

                            <button
                                type="button"
                                className="dt-rect-control dt-icon-btn"
                                onClick={() => setShowFilters((prev) => !prev)}
                                title="Toggle Filters"
                            >
                                <PanelRight size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    {showFilters && (
                        <div className="dt-filter-bar">
                            <div className="dt-filter-inputs">
                                <input
                                    type="text"
                                    className="dt-filter-input"
                                    placeholder="Search DocTypes..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                                <button
                                    type="button"
                                    className="dt-rect-control"
                                    style={
                                        renamableOnly
                                            ? { background: "#2563eb", color: "#ffffff", borderColor: "#2563eb" }
                                            : undefined
                                    }
                                    onClick={() => {
                                        setRenamableOnly((prev) => !prev);
                                        setCurrentPage(1);
                                    }}
                                >
                                    <Filter size={14} />
                                    {renamableOnly ? "Renamable Only" : "All DocTypes"}
                                </button>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="dt-rect-control"
                                    onClick={() => {
                                        setSearchTerm("");
                                        setRenamableOnly(false);
                                        setCurrentPage(1);
                                    }}
                                >
                                    Clear
                                </button>
                                <button
                                    type="button"
                                    className="dt-rect-control"
                                    onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
                                >
                                    <ArrowDownUp size={14} />
                                    {sortOrder === "asc" ? "Name (A-Z)" : "Name (Z-A)"}
                                </button>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div style={{ padding: "12px 16px", borderRadius: "6px", background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", fontSize: "13px" }}>
                            {error}
                        </div>
                    )}

                    {/* Table / Card / Kanban / Report */}
                    <div className="dt-table-card">
                        <div className="dt-table-scroll" ref={tableScrollRef}>
                            {loading ? (
                                <div style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                    Loading doctypes...
                                </div>
                            ) : filteredDoctypes.length === 0 ? (
                                <div style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                    No doctypes found matching "{searchTerm}"
                                </div>
                            ) : viewMode === "card" ? (
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "14px", padding: "16px" }}>
                                    {paginatedDoctypes.map((dt, idx) => {
                                        const label = getDoctypeAlias(dt);
                                        const isRenamable = renamableDoctypes.includes(dt);
                                        return (
                                            <div
                                                key={dt}
                                                onClick={() => handleOpenDoctype(dt)}
                                                style={{
                                                    padding: "14px",
                                                    borderRadius: "6px",
                                                    border: "1px solid var(--clp-border, #e2e8f0)",
                                                    background: "var(--clp-card-subtle, #f8fafc)",
                                                    cursor: "pointer",
                                                }}
                                            >
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                                                    <span className="dt-id-badge">#{(currentPage - 1) * pageSize + idx + 1}</span>
                                                    {isRenamable && <span className="dt-rect-badge green">Renamable</span>}
                                                </div>
                                                <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                                    <span>{label}</span>
                                                    <ExternalLink size={13} color="#64748b" />
                                                </div>
                                                {isRenamable && (
                                                    <button
                                                        type="button"
                                                        className="dt-rect-control"
                                                        onClick={(e) => handleRename(e, dt)}
                                                    >
                                                        Rename
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : viewMode === "kanban" ? (
                                <div className="dt-kanban-board">
                                    {[
                                        {
                                            label: "Renamable DocTypes",
                                            items: filteredDoctypes.filter((dt) => renamableDoctypes.includes(dt)),
                                        },
                                        {
                                            label: "Standard DocTypes",
                                            items: filteredDoctypes.filter((dt) => !renamableDoctypes.includes(dt)),
                                        },
                                    ].map((col) => (
                                        <div key={col.label} className="dt-kanban-column">
                                            <div className="dt-kanban-header">
                                                <span>{col.label}</span>
                                                <span className="dt-id-badge">{col.items.length}</span>
                                            </div>
                                            <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                                                {col.items.slice(0, 50).map((dt) => (
                                                    <div
                                                        key={dt}
                                                        onClick={() => handleOpenDoctype(dt)}
                                                        style={{
                                                            padding: "10px 12px",
                                                            borderRadius: "6px",
                                                            border: "1px solid var(--clp-border, #e2e8f0)",
                                                            background: "var(--clp-card-bg, #ffffff)",
                                                            cursor: "pointer",
                                                            display: "flex",
                                                            justifyContent: "space-between",
                                                            alignItems: "center",
                                                        }}
                                                    >
                                                        <span style={{ fontWeight: 600, fontSize: "13px" }}>{getDoctypeAlias(dt)}</span>
                                                        <ExternalLink size={13} color="#64748b" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : viewMode === "report" ? (
                                <table className="dt-list-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "60px", textAlign: "center" }}>#</th>
                                            <th>DocType Name</th>
                                            <th>Alias</th>
                                            <th>Renamable</th>
                                            <th style={{ width: "140px", textAlign: "right" }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredDoctypes.map((dt, index) => {
                                            const isRenamable = renamableDoctypes.includes(dt);
                                            return (
                                                <tr key={dt} onClick={() => handleOpenDoctype(dt)}>
                                                    <td style={{ textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                        {index + 1}
                                                    </td>
                                                    <td style={{ fontWeight: 600 }}>{dt}</td>
                                                    <td>{getDoctypeAlias(dt)}</td>
                                                    <td>
                                                        <span className={`dt-rect-badge ${isRenamable ? "green" : ""}`}>
                                                            {isRenamable ? "Yes" : "No"}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: "right" }}>
                                                        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                                            {isRenamable && (
                                                                <button
                                                                    type="button"
                                                                    className="dt-rect-control"
                                                                    onClick={(e) => handleRename(e, dt)}
                                                                >
                                                                    Rename
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                title="Delete DocType"
                                                                onClick={(e) => handleDelete(e, dt)}
                                                                className="dt-list-delete-btn"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            ) : (
                                <table className="dt-list-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "70px", textAlign: "center" }}>#</th>
                                            <th>DocType Name</th>
                                            <th>Category</th>
                                            <th style={{ width: "140px", textAlign: "right" }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedDoctypes.map((dt, index) => {
                                            const label = getDoctypeAlias(dt);
                                            const initials = label.slice(0, 2).toUpperCase();
                                            const isRenamable = renamableDoctypes.includes(dt);
                                            return (
                                                <tr key={dt} onClick={() => handleOpenDoctype(dt)}>
                                                    <td style={{ textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                        <span className="dt-id-badge">
                                                            {(currentPage - 1) * pageSize + index + 1}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div style={{ display: "flex", alignItems: "center", gap: "10px", fontWeight: 700 }}>
                                                            <span className="dt-avatar-badge">{initials}</span>
                                                            <span>{label}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className={`dt-rect-badge ${isRenamable ? "green" : ""}`}>
                                                            {isRenamable ? "Renamable" : "Standard"}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: "right" }}>
                                                        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                                            {isRenamable && (
                                                                <button
                                                                    type="button"
                                                                    className="dt-rect-control"
                                                                    onClick={(e) => handleRename(e, dt)}
                                                                >
                                                                    Rename
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                title="Delete DocType"
                                                                onClick={(e) => handleDelete(e, dt)}
                                                                className="dt-list-delete-btn"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        <div className="dt-list-footer">
                            <div>
                                Showing {paginatedDoctypes.length} of {filteredDoctypes.length} doctypes
                                {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
                            </div>
                            <div className="dt-pagination-controls">
                                <PageSizeSelector
                                    value={pageSize}
                                    onChange={(val) => {
                                        setPageSize(val);
                                        setCurrentPage(1);
                                    }}
                                />
                                {totalPages > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            className="dt-rect-control"
                                            disabled={currentPage <= 1}
                                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                        >
                                            <ChevronLeft size={14} />
                                            Prev
                                        </button>
                                        <button
                                            type="button"
                                            className="dt-rect-control"
                                            disabled={currentPage >= totalPages}
                                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                        >
                                            Next
                                            <ChevronRight size={14} />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {showCustomizeModal && (
                <CustomizeFormModal
                    doctype="System DocType"
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    discoveredSections={[
                        {
                            key: "main",
                            label: "DocType Details",
                            order: 1,
                            columns: 1,
                            fields: [
                                { fieldname: "name", label: "DocType Name", fieldtype: "Data", reqd: 1, order: 1 },
                            ],
                        },
                    ]}
                />
            )}
        </>
    );
};

export default DoctypeList;
