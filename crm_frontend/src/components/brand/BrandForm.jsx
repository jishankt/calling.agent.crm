import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import {
    MoreVertical,
    Settings,
    Edit2,
    Check,
    Trash2,
    Plus,
    Info,
} from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";
import BrandDefaultRowModal from "./BrandDefaultRowModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const brandPageCss = `
  .clp-brand-page {
    height: calc(100vh - 64px) !important;
  }
  .clp-brand-page .clp-status-pill,
  .clp-brand-page .clp-btn,
  .clp-brand-page .clp-more-menu-btn,
  .clp-brand-page .primary-btn-3d,
  .clp-brand-page .primary-btn-3d .button-outer,
  .clp-brand-page .primary-btn-3d .button-inner,
  .clp-brand-page .clp-input,
  .clp-brand-page .clp-section-card,
  .clp-brand-page .clp-section-number-badge,
  .clp-brand-page .uiverse-back-btn {
    border-radius: 6px !important;
  }
  .clp-brand-page .clp-status-dot {
    border-radius: 2px !important;
  }
  .clp-brand-page .clp-section-card {
    overflow: visible !important;
  }
  .clp-brand-table-wrap {
    width: 100%;
    overflow: visible;
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    background: var(--clp-card-bg, #ffffff);
  }
  .clp-brand-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .clp-brand-table th {
    background: var(--clp-card-subtle, #f8fafc);
    padding: 10px 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary, #475569);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    white-space: nowrap;
    vertical-align: middle;
  }
  .clp-brand-table td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
  }
  .clp-brand-table tbody tr:last-child td {
    border-bottom: none;
  }
  .clp-brand-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .clp-brand-row-action-btn {
    background: transparent;
    border: none;
    color: var(--clp-text-secondary, #64748b);
    cursor: pointer;
    padding: 5px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .clp-brand-row-action-btn:hover {
    background: var(--clp-btn-ghost-bg, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
  }
  .clp-brand-row-action-btn.delete:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .clp-brand-add-row-btn {
    height: 32px;
    padding: 0 14px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-btn-ghost-bg, #f1f5f9);
    color: var(--clp-btn-ghost-text, #334155);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.15s ease;
  }
  .clp-brand-add-row-btn:hover {
    background: var(--clp-btn-ghost-hover, #e2e8f0);
  }
`;

const BRAND_DEFAULT_COLUMNS = [
    { key: "company", label: "Company", required: true, optionsKey: "companies", createPath: "/companies/new", createText: "+ Create a new Company" },
    { key: "default_warehouse", label: "Default Warehouse", optionsKey: "warehouses", createPath: "/warehouses/new", createText: "+ Create a new Warehouse" },
    { key: "default_price_list", label: "Default Price List", optionsKey: "priceLists", createPath: "/price-lists/new", createText: "+ Create a new Price List" },
    { key: "default_discount_account", label: "Default Discount Account", optionsKey: "accounts", createPath: "/accounts/new", createText: "+ Create a new Account" },
    { key: "default_inventory_account", label: "Default Inventory Account", optionsKey: "accounts", createPath: "/accounts/new", createText: "+ Create a new Account" },
    { key: "inventory_account_currency", label: "Inventory Account Currency", optionsKey: "currencies", createPath: "/currencies/new", createText: "+ Create a new Currency" },
    { key: "buying_cost_center", label: "Default Buying Cost Center", optionsKey: "costCenters", createPath: "/cost-centers/new", createText: "+ Create a new Cost Center" },
    { key: "expense_account", label: "Default Expense Account", optionsKey: "accounts", createPath: "/accounts/new", createText: "+ Create a new Account" },
    { key: "purchase_expense_account", label: "Purchase Expense Account", optionsKey: "accounts", createPath: "/accounts/new", createText: "+ Create a new Account" },
    { key: "default_supplier", label: "Default Supplier", optionsKey: "suppliers", createPath: "/create-supplier", createText: "+ Create a new Supplier" },
    { key: "default_provisional_account", label: "Default Provisional Account (Service)", optionsKey: "accounts", createPath: "/accounts/new", createText: "+ Create a new Account" },
    { key: "purchase_expense_contra_account", label: "Purchase Expense Contra Account", optionsKey: "accounts", createPath: "/accounts/new", createText: "+ Create a new Account" },
    { key: "selling_cost_center", label: "Default Selling Cost Center", optionsKey: "costCenters", createPath: "/cost-centers/new", createText: "+ Create a new Cost Center" },
    { key: "income_account", label: "Default Income Account", optionsKey: "accounts", createPath: "/accounts/new", createText: "+ Create a new Account" },
    { key: "default_cogs_account", label: "Default COGS Account", optionsKey: "accounts", createPath: "/accounts/new", createText: "+ Create a new Account" },
];

const DEFAULT_VISIBLE_COLUMNS = ["company", "default_warehouse", "default_price_list"];

const emptyDefaultRow = (idx = 1, defaultCompany = "") => ({
    idx,
    company: defaultCompany,
    default_warehouse: "",
    default_price_list: "",
    default_discount_account: "",
    default_inventory_account: "",
    inventory_account_currency: "AED",
    buying_cost_center: "",
    expense_account: "",
    purchase_expense_account: "",
    default_supplier: "",
    default_provisional_account: "",
    purchase_expense_contra_account: "",
    selling_cost_center: "",
    income_account: "",
    default_cogs_account: "",
    custom_fields: {},
});

const BrandForm = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const isNew = !id || id === "new";
    const moreMenuRef = useRef(null);
    const restoredDraftRef = useRef(false);

    const [formData, setFormData] = useState({
        brand_name: "",
        description: "",
        brand_defaults: [],
        custom_fields: {},
    });

    const [isDirty, setIsDirty] = useState(isNew);
    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedRows, setSelectedRows] = useState([]);
    const [editingRowIndex, setEditingRowIndex] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [showColumnSettings, setShowColumnSettings] = useState(false);
    const [visibleColumns, setVisibleColumns] = useState(() => {
        try {
            const saved = localStorage.getItem("brandDefaultVisibleColumns");
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch {
            // ignore
        }
        return DEFAULT_VISIBLE_COLUMNS;
    });

    const toggleColumnVisibility = (colKey) => {
        setVisibleColumns((prev) => {
            const next = prev.includes(colKey)
                ? prev.filter((k) => k !== colKey)
                : [...prev, colKey];
            const finalCols = next.length > 0 ? next : DEFAULT_VISIBLE_COLUMNS;
            localStorage.setItem("brandDefaultVisibleColumns", JSON.stringify(finalCols));
            return finalCols;
        });
    };

    const activeColumns = BRAND_DEFAULT_COLUMNS.filter((c) => visibleColumns.includes(c.key));

    const [lookups, setLookups] = useState({
        companies: [],
        warehouses: [],
        priceLists: [],
        accounts: [],
        costCenters: [],
        suppliers: [],
        currencies: ["AED", "USD", "EUR", "GBP", "INR", "SAR"],
    });

    const brandCustom = useDocTypeCustomization("Brand", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields,
    });

    const getAuthConfig = () => {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    useEffect(() => {
        const fetchLookups = async () => {
            const cfg = getAuthConfig();
            const extractList = (res, keys) => {
                const raw = Array.isArray(res?.data)
                    ? res.data
                    : res?.data?.data ||
                    res?.data?.items ||
                    res?.data?.suppliers ||
                    res?.data?.accounts ||
                    res?.data?.companies ||
                    res?.data?.warehouses ||
                    res?.data?.price_lists ||
                    res?.data?.cost_centers ||
                    res?.data?.currencies ||
                    [];
                return raw
                    .map((item) => {
                        if (typeof item === "string") return item;
                        for (const k of keys) {
                            if (item?.[k]) return item[k];
                        }
                        return null;
                    })
                    .filter(Boolean);
            };

            const [compRes, whRes, plRes, accRes, ccRes, supRes, curRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/companies?limit=500`, cfg).catch(() => null),
                axios.get(`${API_BASE_URL}/warehouses?limit=500`, cfg).catch(() => null),
                axios.get(`${API_BASE_URL}/price-lists?limit=500`, cfg).catch(() => null),
                axios.get(`${API_BASE_URL}/accounts?limit=500&is_group=false`, cfg).catch(() => null),
                axios.get(`${API_BASE_URL}/cost-centers?limit=500`, cfg).catch(() => null),
                axios.get(`${API_BASE_URL}/suppliers?limit=500`, cfg).catch(() => null),
                axios.get(`${API_BASE_URL}/currencies?limit=500`, cfg).catch(() => null),
            ]);

            const companiesList = extractList(compRes, ["company_name", "name"]);

            setLookups((prev) => ({
                companies: companiesList,
                warehouses: extractList(whRes, ["warehouse_name", "name"]),
                priceLists: extractList(plRes, ["price_list_name", "name"]),
                accounts: extractList(accRes, ["account_name", "name"]),
                costCenters: extractList(ccRes, ["cost_center_name", "name"]),
                suppliers: extractList(supRes, ["supplier_name", "name"]),
                currencies: extractList(curRes, ["currency_name", "code", "name"]).length
                    ? extractList(curRes, ["currency_name", "code", "name"])
                    : prev.currencies,
            }));

            if (companiesList.length === 1) {
                const singleCompany = companiesList[0];
                setFormData((prev) => ({
                    ...prev,
                    brand_defaults: prev.brand_defaults.map((r) =>
                        (r.company || "").trim() ? r : { ...r, company: singleCompany }
                    ),
                }));
            }
        };
        fetchLookups();
    }, []);

    useEffect(() => {
        const savedRaw = sessionStorage.getItem("brandFormLinkReturnState");
        if (savedRaw) {
            sessionStorage.removeItem("brandFormLinkReturnState");
            try {
                const saved = JSON.parse(savedRaw);
                if (saved && saved.formData) {
                    restoredDraftRef.current = true;
                    const nextForm = { ...saved.formData };
                    const targetIdx = saved.targetRowIndex;
                    const targetField = saved.targetField;

                    const createdMap = {
                        company: sessionStorage.getItem("newlyCreatedCompany"),
                        default_warehouse: sessionStorage.getItem("newlyCreatedWarehouse"),
                        default_price_list: sessionStorage.getItem("newlyCreatedPriceList"),
                        default_discount_account: sessionStorage.getItem("newlyCreatedAccount"),
                        default_inventory_account: sessionStorage.getItem("newlyCreatedAccount"),
                        expense_account: sessionStorage.getItem("newlyCreatedAccount"),
                        purchase_expense_account: sessionStorage.getItem("newlyCreatedAccount"),
                        default_provisional_account: sessionStorage.getItem("newlyCreatedAccount"),
                        purchase_expense_contra_account: sessionStorage.getItem("newlyCreatedAccount"),
                        income_account: sessionStorage.getItem("newlyCreatedAccount"),
                        default_cogs_account: sessionStorage.getItem("newlyCreatedAccount"),
                        buying_cost_center: sessionStorage.getItem("newlyCreatedCostCenter"),
                        selling_cost_center: sessionStorage.getItem("newlyCreatedCostCenter"),
                        default_supplier: sessionStorage.getItem("newlyCreatedSupplier"),
                        inventory_account_currency: sessionStorage.getItem("newlyCreatedCurrency"),
                    };
                    ["newlyCreatedCompany", "newlyCreatedWarehouse", "newlyCreatedPriceList", "newlyCreatedAccount", "newlyCreatedCostCenter", "newlyCreatedSupplier", "newlyCreatedCurrency"].forEach((k) =>
                        sessionStorage.removeItem(k)
                    );

                    if (
                        typeof targetIdx === "number" &&
                        targetField &&
                        createdMap[targetField] &&
                        nextForm.brand_defaults?.[targetIdx]
                    ) {
                        const updatedRows = [...nextForm.brand_defaults];
                        updatedRows[targetIdx] = {
                            ...updatedRows[targetIdx],
                            [targetField]: createdMap[targetField],
                        };
                        nextForm.brand_defaults = updatedRows;
                    }

                    setFormData(nextForm);
                    if (saved.editingRowIndex !== undefined && saved.editingRowIndex !== null) {
                        setEditingRowIndex(saved.editingRowIndex);
                    }
                    setIsDirty(true);
                    setLoading(false);
                    return;
                }
            } catch (e) {
                console.error("Error restoring Brand form state:", e);
            }
        }

        if (isNew) {
            setLoading(false);
            return;
        }
        if (restoredDraftRef.current) return;
        const fetchBrand = async () => {
            setLoading(true);
            setError("");
            try {
                const res = await axios.get(`${API_BASE_URL}/brands/${id}`, getAuthConfig());
                setFormData({
                    brand_name: res.data.brand_name || "",
                    description: res.data.description || "",
                    brand_defaults: res.data.brand_defaults || [],
                    custom_fields: res.data.custom_fields || {},
                });
                setIsDirty(false);
            } catch (err) {
                setError(err.response?.data?.detail || "Failed to load Brand");
            } finally {
                setLoading(false);
            }
        };
        fetchBrand();
    }, [id, isNew]);

    const updateTopField = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setIsDirty(true);
    };

    const reindexRows = (rows) => rows.map((r, i) => ({ ...r, idx: i + 1 }));

    const singleDefaultCompany = lookups.companies.length === 1 ? lookups.companies[0] : "";

    const navigateToCreateLink = (path, rowIndex, fieldName) => {
        sessionStorage.setItem(
            "brandFormLinkReturnState",
            JSON.stringify({
                formData,
                editingRowIndex,
                targetRowIndex: rowIndex,
                targetField: fieldName,
            })
        );
        navigate(path, {
            state: {
                returnTo: location.pathname,
                returnUrl: location.pathname,
            },
        });
    };

    const handleAddRow = () => {
        setFormData((prev) => ({
            ...prev,
            brand_defaults: [...prev.brand_defaults, emptyDefaultRow(prev.brand_defaults.length + 1, singleDefaultCompany)],
        }));
        setIsDirty(true);
    };

    const handleUpdateRowField = (rowIndex, field, value) => {
        setFormData((prev) => {
            const next = [...prev.brand_defaults];
            next[rowIndex] = { ...next[rowIndex], [field]: value };
            return { ...prev, brand_defaults: next };
        });
        setIsDirty(true);
    };

    const handleDeleteRow = (rowIndex) => {
        setFormData((prev) => ({
            ...prev,
            brand_defaults: reindexRows(prev.brand_defaults.filter((_, i) => i !== rowIndex)),
        }));
        setEditingRowIndex(null);
        setSelectedRows([]);
        setIsDirty(true);
    };

    const handleDeleteSelected = () => {
        if (selectedRows.length === 0) return;
        setFormData((prev) => ({
            ...prev,
            brand_defaults: reindexRows(prev.brand_defaults.filter((_, i) => !selectedRows.includes(i))),
        }));
        setSelectedRows([]);
        setIsDirty(true);
    };

    const handleInsertRowAt = (targetIndex) => {
        setFormData((prev) => {
            const next = [...prev.brand_defaults];
            next.splice(targetIndex, 0, emptyDefaultRow(targetIndex + 1, singleDefaultCompany));
            return { ...prev, brand_defaults: reindexRows(next) };
        });
        setEditingRowIndex(targetIndex);
        setIsDirty(true);
    };

    const handleDuplicateRow = (rowIndex) => {
        setFormData((prev) => {
            const copy = { ...prev.brand_defaults[rowIndex] };
            delete copy.id;
            const next = [...prev.brand_defaults];
            next.splice(rowIndex + 1, 0, copy);
            return { ...prev, brand_defaults: reindexRows(next) };
        });
        setEditingRowIndex(rowIndex + 1);
        setIsDirty(true);
    };

    const handleMoveRow = (fromIndex, toIndex) => {
        setFormData((prev) => {
            const next = [...prev.brand_defaults];
            const [moved] = next.splice(fromIndex, 1);
            next.splice(toIndex, 0, moved);
            return { ...prev, brand_defaults: reindexRows(next) };
        });
        setEditingRowIndex(toIndex);
        setIsDirty(true);
    };

    const returnDestination =
        location.state?.returnTo ||
        location.state?.returnUrl ||
        location.state?.itemReturnUrl ||
        sessionStorage.getItem("itemModalReturnPath") ||
        sessionStorage.getItem("itemReturnUrl") ||
        (sessionStorage.getItem("navigatingFromItemModal") === "true" ? "/items" : null);

    const handleGoBack = () => {
        if (returnDestination && returnDestination !== location.pathname) {
            navigate(returnDestination, { replace: true, state: location.state });
        } else {
            navigate("/brands");
        }
    };

    const handleSave = async () => {
        setError("");
        setSuccess("");
        if (!formData.brand_name.trim()) {
            setError("Brand Name is required.");
            return;
        }
        const nonEmptyRows = formData.brand_defaults.filter(
            (r) =>
                (r.company || "").trim() ||
                (r.default_warehouse || "").trim() ||
                (r.default_price_list || "").trim()
        );
        const missingCompany = nonEmptyRows.findIndex((r) => !(r.company || "").trim());
        if (missingCompany !== -1) {
            setError(`Row #${missingCompany + 1} in Brand Defaults requires a Company.`);
            return;
        }

        setSaving(true);
        try {
            const payload = {
                brand_name: formData.brand_name.trim(),
                description: formData.description || null,
                custom_fields: formData.custom_fields || {},
                brand_defaults: nonEmptyRows.map((r, i) => ({
                    ...r,
                    idx: i + 1,
                })),
            };

            if (isNew) {
                const res = await axios.post(`${API_BASE_URL}/brands/`, payload, getAuthConfig());
                setIsDirty(false);
                setSuccess("Brand saved successfully!");
                if (returnDestination && returnDestination !== location.pathname) {
                    sessionStorage.setItem("newlyCreatedBrand", res.data.brand_name || "");
                    navigate(returnDestination, { replace: true, state: location.state });
                } else {
                    navigate(`/brands/${res.data.id}`, { replace: true });
                }
            } else {
                const res = await axios.put(`${API_BASE_URL}/brands/${id}`, payload, getAuthConfig());
                setFormData({
                    brand_name: res.data.brand_name || "",
                    description: res.data.description || "",
                    brand_defaults: res.data.brand_defaults || [],
                    custom_fields: res.data.custom_fields || {},
                });
                setIsDirty(false);
                setSuccess("Brand saved successfully!");
                if (returnDestination && returnDestination !== location.pathname) {
                    sessionStorage.setItem("newlyCreatedBrand", res.data.brand_name || "");
                    navigate(returnDestination, { replace: true, state: location.state });
                }
            }
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to save Brand");
        } finally {
            setSaving(false);
        }
    };

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("brand-doctype-form");
        if (formEl) {
            setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
        }
        setMenuOpen(false);
        setShowCustomizeModal(true);
    };

    const handleCustomFieldChange = (fieldname, value) => {
        setFormData((prev) => ({
            ...prev,
            custom_fields: { ...(prev.custom_fields || {}), [fieldname]: value },
        }));
        setIsDirty(true);
    };

    const allChecked =
        formData.brand_defaults.length > 0 &&
        selectedRows.length === formData.brand_defaults.length;

    if (loading) {
        return (
            <div className="clp-page clp-brand-page" style={{ alignItems: "center", justifyContent: "center" }}>
                <div style={{ color: "var(--clp-text-secondary)", fontSize: "14px" }}>Loading Brand...</div>
            </div>
        );
    }

    return (
        <>
            <style>{brandPageCss}</style>
            <div className="clp-page clp-brand-page" data-native-customize-form="true">
                {/* Sticky Page Top Header */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={handleGoBack}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 }}>
                            <div className="clp-title-row">
                                <h1 className="clp-title">
                                    {isNew ? "Create Brand" : formData.brand_name || "Brand"}
                                </h1>
                                {(isNew || isDirty) && (
                                    <span className="clp-status-pill">
                                        <span className="clp-status-dot" />
                                        Draft / Not Saved
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <div style={{ position: "relative" }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="clp-more-menu-btn"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                aria-label="More options"
                                title="More Options"
                            >
                                <MoreVertical size={14} />
                            </button>

                            {menuOpen && (
                                <div className="clp-more-dropdown-menu">
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className="clp-more-dropdown-item"
                                        onClick={handleOpenCustomize}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </div>
                                    {!isNew && (
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            className="clp-more-dropdown-item"
                                            style={{ color: "#ef4444" }}
                                            onClick={async () => {
                                                setMenuOpen(false);
                                                if (!window.confirm(`Delete Brand "${formData.brand_name}"?`)) return;
                                                await axios.delete(`${API_BASE_URL}/brands/${id}`, getAuthConfig());
                                                navigate("/brands");
                                            }}
                                        >
                                            <Trash2 size={14} />
                                            <span>Delete</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={handleGoBack}
                        >
                            Discard
                        </button>

                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                        <Check size={14} strokeWidth={2.5} />
                                        {saving ? "Saving..." : "Save Brand"}
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                {/* Main Scrollable Workspace */}
                <main className="clp-workspace">
                    <div className="clp-container">
                        {error && (
                            <div
                                style={{
                                    background: "rgba(239, 68, 68, 0.10)",
                                    border: "1px solid rgba(239, 68, 68, 0.3)",
                                    color: "#EF4444",
                                    borderRadius: "6px",
                                    padding: "12px 18px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    fontSize: "13.5px",
                                    fontWeight: "500",
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <Info size={18} />
                                    <span>{error}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setError("")}
                                    style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: "16px" }}
                                >
                                    ✕
                                </button>
                            </div>
                        )}

                        {success && (
                            <div
                                style={{
                                    background: "rgba(16, 185, 129, 0.12)",
                                    border: "1px solid rgba(16, 185, 129, 0.35)",
                                    color: "#059669",
                                    borderRadius: "6px",
                                    padding: "12px 18px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                    fontSize: "13.5px",
                                    fontWeight: "600",
                                }}
                            >
                                <Check size={18} />
                                <span>{success}</span>
                            </div>
                        )}

                        {/* Form Column */}
                        <form
                            id="brand-doctype-form"
                            className="clp-form-column"
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSave();
                            }}
                        >
                            {/* Section 01: Brand Details */}
                            <section
                                id="brand-sec-details"
                                data-section-key="main"
                                data-section-label="Brand Details"
                                className="clp-section-card"
                            >
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">[ 01 ] Brand Details</h2>
                                            <p className="clp-section-desc">Enter details for Brand Details</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    <div className="clp-grid-2">
                                        <div className="clp-form-group" data-fieldname="brand_name">
                                            <label className="clp-label">
                                                Brand Name <span style={{ color: "#ef4444" }}>*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="clp-input"
                                                value={formData.brand_name}
                                                onChange={(e) => updateTopField("brand_name", e.target.value)}
                                                placeholder="Enter Brand Name"
                                            />
                                        </div>

                                        <div className="clp-form-group" data-fieldname="description" style={{ gridColumn: "1 / -1" }}>
                                            <label className="clp-label">Description</label>
                                            <textarea
                                                rows={5}
                                                className="clp-input"
                                                value={formData.description}
                                                onChange={(e) => updateTopField("description", e.target.value)}
                                                placeholder="Enter Brand description..."
                                                style={{ height: "auto", minHeight: "110px", padding: "10px 12px", resize: "vertical" }}
                                            />
                                        </div>
                                    </div>

                                    {brandCustom?.customFields
                                        ?.filter((cf) => (cf.section || "main") === "main")
                                        .map((cf) => (
                                            <div key={cf.fieldname} style={{ marginTop: "14px", maxWidth: "580px" }}>
                                                <DynamicCustomField
                                                    field={cf}
                                                    value={formData.custom_fields?.[cf.fieldname]}
                                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                />
                                            </div>
                                        ))}
                                </div>
                            </section>

                            {/* Section 02: Brand Defaults */}
                            <section
                                id="brand-sec-defaults"
                                data-section-key="defaults"
                                data-section-label="Defaults"
                                className="clp-section-card"
                            >
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">02</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">[ 02 ] Brand Defaults</h2>
                                            <p className="clp-section-desc">Add company-wise default warehouse and price list settings</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    {activeColumns.length <= 4 ? (
                                        <div className="clp-brand-table-wrap">
                                            <table className="clp-brand-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "44px", textAlign: "center" }}>
                                                            <input
                                                                type="checkbox"
                                                                checked={allChecked}
                                                                onChange={(e) => {
                                                                    if (e.target.checked) {
                                                                        setSelectedRows(formData.brand_defaults.map((_, idx) => idx));
                                                                    } else {
                                                                        setSelectedRows([]);
                                                                    }
                                                                }}
                                                                style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                            />
                                                        </th>
                                                        <th style={{ width: "52px", textAlign: "center" }}>No.</th>
                                                        {activeColumns.map((col) => (
                                                            <th key={col.key}>
                                                                {col.label}{" "}
                                                                {col.required && <span style={{ color: "#ef4444" }}>*</span>}
                                                            </th>
                                                        ))}
                                                        <th style={{ width: "74px", textAlign: "center" }}>
                                                            <button
                                                                type="button"
                                                                title="Configure Table Columns"
                                                                onClick={() => setShowColumnSettings(true)}
                                                                className="clp-brand-row-action-btn"
                                                            >
                                                                <Settings size={14} />
                                                            </button>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {formData.brand_defaults.length === 0 ? (
                                                        <tr>
                                                            <td
                                                                colSpan={3 + activeColumns.length}
                                                                style={{
                                                                    padding: "28px 12px",
                                                                    textAlign: "center",
                                                                    color: "var(--clp-text-muted)",
                                                                    fontSize: "13px",
                                                                }}
                                                            >
                                                                No rows
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        formData.brand_defaults.map((row, idx) => (
                                                            <tr key={idx}>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={selectedRows.includes(idx)}
                                                                        onChange={(e) => {
                                                                            if (e.target.checked) {
                                                                                setSelectedRows((prev) => [...prev, idx]);
                                                                            } else {
                                                                                setSelectedRows((prev) => prev.filter((i) => i !== idx));
                                                                            }
                                                                        }}
                                                                        style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center", color: "var(--clp-text-secondary)", fontWeight: 600 }}>
                                                                    {idx + 1}
                                                                </td>
                                                                {activeColumns.map((col) => (
                                                                    <td key={col.key}>
                                                                        <SearchableSelect
                                                                            value={row[col.key] || ""}
                                                                            onChange={(val) => handleUpdateRowField(idx, col.key, val)}
                                                                            options={(lookups[col.optionsKey] || []).map((opt) => ({
                                                                                value: opt,
                                                                                label: opt,
                                                                            }))}
                                                                            placeholder={`Select ${col.label}`}
                                                                            onCreateNew={() => navigateToCreateLink(col.createPath, idx, col.key)}
                                                                            createNewText={col.createText}
                                                                            className="clp-select"
                                                                        />
                                                                    </td>
                                                                ))}
                                                                <td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                                                                    <button
                                                                        type="button"
                                                                        title={`Edit Row #${idx + 1}`}
                                                                        onClick={() => setEditingRowIndex(idx)}
                                                                        className="clp-brand-row-action-btn"
                                                                    >
                                                                        <Edit2 size={14} />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        title={`Delete Row #${idx + 1}`}
                                                                        onClick={() => handleDeleteRow(idx)}
                                                                        className="clp-brand-row-action-btn delete"
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="clp-brand-table-wrap">
                                            <div
                                                style={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    padding: "10px 14px",
                                                    background: "var(--clp-card-subtle, #f8fafc)",
                                                    borderBottom: "1px solid var(--clp-border, #e2e8f0)",
                                                }}
                                            >
                                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={allChecked}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setSelectedRows(formData.brand_defaults.map((_, idx) => idx));
                                                            } else {
                                                                setSelectedRows([]);
                                                            }
                                                        }}
                                                        style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                    />
                                                    <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--clp-text-secondary)" }}>
                                                        Brand Defaults ({activeColumns.length} fields)
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    title="Configure Table Columns"
                                                    onClick={() => setShowColumnSettings(true)}
                                                    className="clp-brand-row-action-btn"
                                                >
                                                    <Settings size={14} />
                                                </button>
                                            </div>

                                            {formData.brand_defaults.length === 0 ? (
                                                <div style={{ padding: "28px 12px", textAlign: "center", color: "var(--clp-text-muted)", fontSize: "13px" }}>
                                                    No rows
                                                </div>
                                            ) : (
                                                <div>
                                                    {formData.brand_defaults.map((row, idx) => (
                                                        <div
                                                            key={idx}
                                                            style={{
                                                                padding: "14px 16px",
                                                                borderBottom: idx < formData.brand_defaults.length - 1 ? "1px solid var(--clp-border, #e2e8f0)" : "none",
                                                            }}
                                                        >
                                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                                                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={selectedRows.includes(idx)}
                                                                        onChange={(e) => {
                                                                            if (e.target.checked) {
                                                                                setSelectedRows((prev) => [...prev, idx]);
                                                                            } else {
                                                                                setSelectedRows((prev) => prev.filter((i) => i !== idx));
                                                                            }
                                                                        }}
                                                                        style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                                    />
                                                                    <span style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--clp-text-primary)" }}>
                                                                        Row #{idx + 1}
                                                                    </span>
                                                                </div>
                                                                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                                                    <button
                                                                        type="button"
                                                                        title={`Edit Row #${idx + 1}`}
                                                                        onClick={() => setEditingRowIndex(idx)}
                                                                        className="clp-brand-row-action-btn"
                                                                    >
                                                                        <Edit2 size={14} />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        title={`Delete Row #${idx + 1}`}
                                                                        onClick={() => handleDeleteRow(idx)}
                                                                        className="clp-brand-row-action-btn delete"
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px 16px" }}>
                                                                {activeColumns.map((col) => (
                                                                    <div key={col.key}>
                                                                        <label className="clp-label" style={{ display: "block", marginBottom: "4px", fontSize: "11.5px" }}>
                                                                            {col.label}{" "}
                                                                            {col.required && <span style={{ color: "#ef4444" }}>*</span>}
                                                                        </label>
                                                                        <SearchableSelect
                                                                            value={row[col.key] || ""}
                                                                            onChange={(val) => handleUpdateRowField(idx, col.key, val)}
                                                                            options={(lookups[col.optionsKey] || []).map((opt) => ({
                                                                                value: opt,
                                                                                label: opt,
                                                                            }))}
                                                                            placeholder={`Select ${col.label}`}
                                                                            onCreateNew={() => navigateToCreateLink(col.createPath, idx, col.key)}
                                                                            createNewText={col.createText}
                                                                            className="clp-select"
                                                                        />
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div style={{ display: "flex", gap: "8px", marginTop: "12px", alignItems: "center" }}>
                                        <button
                                            type="button"
                                            onClick={handleAddRow}
                                            className="clp-brand-add-row-btn"
                                        >
                                            <Plus size={14} />
                                            Add row
                                        </button>
                                        {selectedRows.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleDeleteSelected}
                                                className="clp-brand-add-row-btn"
                                                style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                                            >
                                                <Trash2 size={14} />
                                                Delete ({selectedRows.length})
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </section>
                        </form>
                    </div>
                </main>

                {/* Brand Default Row Editor Modal */}
                {editingRowIndex !== null && formData.brand_defaults[editingRowIndex] && (
                    <BrandDefaultRowModal
                        row={formData.brand_defaults[editingRowIndex]}
                        rowIndex={editingRowIndex}
                        totalRows={formData.brand_defaults.length}
                        onChangeField={(field, val) => handleUpdateRowField(editingRowIndex, field, val)}
                        onDelete={() => handleDeleteRow(editingRowIndex)}
                        onInsertBelow={() => handleInsertRowAt(editingRowIndex + 1)}
                        onInsertAbove={() => handleInsertRowAt(editingRowIndex)}
                        onDuplicate={() => handleDuplicateRow(editingRowIndex)}
                        onMoveRow={handleMoveRow}
                        onSelectRow={(idx) => setEditingRowIndex(idx)}
                        onClose={() => setEditingRowIndex(null)}
                        onNavigateToCreate={(path, fieldName) => navigateToCreateLink(path, editingRowIndex, fieldName)}
                        lookups={lookups}
                    />
                )}

                {/* Global Customize Form Modal */}
                {showCustomizeModal && (
                    <CustomizeFormModal
                        doctype="Brand"
                        isOpen={showCustomizeModal}
                        onClose={() => setShowCustomizeModal(false)}
                        discoveredSections={discoveredSections}
                    />
                )}

                {/* Table Column Settings Modal */}
                {showColumnSettings && (
                    <div
                        style={{
                            position: "fixed",
                            inset: 0,
                            background: "rgba(15, 23, 42, 0.5)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 1100,
                            padding: "20px",
                        }}
                        onClick={() => setShowColumnSettings(false)}
                    >
                        <div
                            style={{
                                width: "100%",
                                maxWidth: "520px",
                                maxHeight: "85vh",
                                background: "var(--clp-card-bg, #ffffff)",
                                color: "var(--clp-text-primary, #0f172a)",
                                border: "1px solid var(--clp-border, #e2e8f0)",
                                borderRadius: "8px",
                                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
                                display: "flex",
                                flexDirection: "column",
                                overflow: "hidden",
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    padding: "14px 20px",
                                    borderBottom: "1px solid var(--clp-border, #e2e8f0)",
                                }}
                            >
                                <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700 }}>
                                    Configure Brand Defaults Columns
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowColumnSettings(false)}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        fontSize: "16px",
                                        cursor: "pointer",
                                        color: "var(--clp-text-secondary)",
                                    }}
                                >
                                    ✕
                                </button>
                            </div>

                            <div style={{ padding: "16px 20px", overflowY: "auto", flex: 1 }}>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "10px" }}>
                                    {BRAND_DEFAULT_COLUMNS.map((col) => {
                                        const checked = visibleColumns.includes(col.key);
                                        return (
                                            <label
                                                key={col.key}
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px",
                                                    padding: "8px 12px",
                                                    borderRadius: "6px",
                                                    border: "1px solid var(--clp-border, #e2e8f0)",
                                                    background: checked ? "var(--clp-primary-tint, #eff6ff)" : "var(--clp-card-subtle, #f8fafc)",
                                                    cursor: "pointer",
                                                    fontSize: "13px",
                                                    fontWeight: 500,
                                                }}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleColumnVisibility(col.key)}
                                                    style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                />
                                                <span>
                                                    {col.label}
                                                    {col.required && <span style={{ color: "#ef4444" }}> *</span>}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    padding: "12px 20px",
                                    borderTop: "1px solid var(--clp-border, #e2e8f0)",
                                }}
                            >
                                <button
                                    type="button"
                                    className="clp-brand-add-row-btn"
                                    onClick={() => {
                                        setVisibleColumns(DEFAULT_VISIBLE_COLUMNS);
                                        localStorage.setItem("brandDefaultVisibleColumns", JSON.stringify(DEFAULT_VISIBLE_COLUMNS));
                                    }}
                                >
                                    Reset to Default
                                </button>
                                <button
                                    type="button"
                                    className="clp-btn clp-btn-primary"
                                    style={{ borderRadius: "6px", height: "32px", padding: "0 16px" }}
                                    onClick={() => setShowColumnSettings(false)}
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default BrandForm;
