import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    X,
    Warehouse,
    Building2,
    Mail,
    Phone,
    MapPin,
    CheckCircle2,
    ChevronDown,
    Plus,
    ExternalLink,
    MoreVertical,
    Settings,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "../company/CompanyCreateModal";
import WarehouseTypeModal from "./WarehouseTypeModal";
import AccountModal from "../accounts/AccountModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const INITIAL_FORM = {
    warehouse_name: "",
    company: "",
    is_group: false,
    disabled: false,
    is_rejected_warehouse: false,
    account: "",
    parent_warehouse: "",
    warehouse_type: "",
    default_in_transit_warehouse: "",
    email_id: "",
    phone_no: "",
    mobile_no: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state: "",
    pin: "",
    custom_fields: {},
};

// SearchableSelect component matching AddressModal and CLP Theme standards
function SearchableSelect({
    options = [],
    value,
    onChange,
    placeholder,
    entityName,
    onCreateNew,
    onAdvancedSearch,
    onNavigateToDetail,
    canNavigate = false,
    loading = false,
    label = "",
    required = false,
    showCreateNew = true,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (!isOpen) {
            setSearchTerm("");
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                inputRef.current &&
                !inputRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === "Escape") setIsOpen(false);
        };
        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, []);

    const displayValue = isOpen ? searchTerm : (value || "");

    const filteredOptions = (options || []).filter((opt) => {
        if (!opt) return false;
        const str = opt.toString();
        return str.toLowerCase().includes((isOpen ? searchTerm : "").toLowerCase());
    });

    return (
        <div style={{ position: "relative", width: "100%" }}>
            {label && (
                <label className="clp-label">
                    {label} {required && <span className="clp-required-star">*</span>}
                </label>
            )}
            <div
                style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "center",
                    position: "relative",
                    width: "100%",
                    zIndex: isOpen ? 100 : 1,
                }}
            >
                <div style={{ flex: 1, position: "relative" }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="clp-input"
                        value={displayValue}
                        onFocus={() => !loading && setIsOpen(true)}
                        onClick={() => !loading && setIsOpen(true)}
                        onChange={(e) => {
                            const val = e.target.value;
                            setSearchTerm(val);
                            if (!isOpen) setIsOpen(true);
                            if (val === "") {
                                onChange("");
                            }
                        }}
                        placeholder={
                            loading
                                ? `Loading ${entityName}...`
                                : placeholder || `Search ${entityName}...`
                        }
                        disabled={loading}
                        autoComplete="off"
                        style={{ paddingRight: "32px" }}
                    />
                    <ChevronDown
                        size={14}
                        style={{
                            position: "absolute",
                            right: 10,
                            top: "50%",
                            transform: `translateY(-50%) ${isOpen ? "rotate(180deg)" : ""}`,
                            transition: "transform 0.2s ease",
                            pointerEvents: "none",
                            color: "var(--clp-text-muted, #94a3b8)",
                        }}
                    />

                    {isOpen && !loading && (
                        <div
                            ref={dropdownRef}
                            className="searchable-select-menu"
                            style={{
                                position: "absolute",
                                top: "calc(100% + 4px)",
                                left: 0,
                                right: 0,
                                zIndex: 1100,
                                background: "var(--clp-card-bg, #ffffff)",
                                border: "1px solid var(--clp-border, #e2e8f0)",
                                borderRadius: "8px",
                                boxShadow: "var(--clp-card-shadow, 0 4px 12px rgba(0,0,0,0.15))",
                                maxHeight: "260px",
                                display: "flex",
                                flexDirection: "column",
                                overflow: "hidden",
                            }}
                        >
                            <div
                                className="searchable-select-options"
                                style={{ flex: 1, overflowY: "auto", maxHeight: "200px" }}
                            >
                                {filteredOptions.length > 0 ? (
                                    filteredOptions.map((opt) => (
                                        <div
                                            key={opt}
                                            className="searchable-select-item"
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => {
                                                onChange(opt);
                                                setIsOpen(false);
                                                setSearchTerm("");
                                            }}
                                            style={{
                                                padding: "10px 12px",
                                                cursor: "pointer",
                                                fontSize: "13px",
                                                color: "var(--clp-text-primary, #334155)",
                                                borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                                                backgroundColor: "transparent",
                                                transition: "background 0.15s ease",
                                            }}
                                            onMouseEnter={(e) =>
                                            (e.currentTarget.style.backgroundColor =
                                                "var(--clp-card-hover, #f8fafc)")
                                            }
                                            onMouseLeave={(e) =>
                                                (e.currentTarget.style.backgroundColor = "transparent")
                                            }
                                        >
                                            {opt}
                                        </div>
                                    ))
                                ) : (
                                    <div
                                        className="searchable-select-empty"
                                        style={{
                                            padding: "10px 12px",
                                            color: "var(--clp-text-muted, #94a3b8)",
                                            fontSize: "13px",
                                            fontStyle: "italic",
                                        }}
                                    >
                                        No matches found
                                    </div>
                                )}
                            </div>

                            {(showCreateNew && onCreateNew) || onAdvancedSearch ? (
                                <div
                                    className="searchable-select-footer"
                                    style={{
                                        borderTop: "1px solid var(--clp-border, #e2e8f0)",
                                        background: "var(--clp-card-bg, #ffffff)",
                                    }}
                                >
                                    {showCreateNew && onCreateNew && (
                                        <div
                                            className="searchable-select-action"
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => {
                                                setIsOpen(false);
                                                onCreateNew();
                                            }}
                                            style={{
                                                padding: "10px 12px",
                                                cursor: "pointer",
                                                fontWeight: 600,
                                                color: "var(--clp-primary, #099268)",
                                                fontSize: "12.5px",
                                                backgroundColor: "transparent",
                                                transition: "background 0.15s ease",
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "6px",
                                            }}
                                            onMouseEnter={(e) =>
                                            (e.currentTarget.style.backgroundColor =
                                                "var(--clp-card-hover, #f8fafc)")
                                            }
                                            onMouseLeave={(e) =>
                                                (e.currentTarget.style.backgroundColor = "transparent")
                                            }
                                        >
                                            <Plus size={13} /> Create new {entityName}
                                        </div>
                                    )}
                                    {onAdvancedSearch && (
                                        <div
                                            className="searchable-select-action"
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => {
                                                setIsOpen(false);
                                                onAdvancedSearch();
                                            }}
                                            style={{
                                                padding: "10px 12px",
                                                cursor: "pointer",
                                                fontWeight: 600,
                                                color: "var(--clp-text-secondary, #475569)",
                                                fontSize: "12.5px",
                                                backgroundColor: "transparent",
                                                transition: "background 0.15s ease",
                                                borderTop: showCreateNew && onCreateNew ? "1px solid var(--clp-border-subtle, #f1f5f9)" : "none",
                                            }}
                                            onMouseEnter={(e) =>
                                            (e.currentTarget.style.backgroundColor =
                                                "var(--clp-card-hover, #f8fafc)")
                                            }
                                            onMouseLeave={(e) =>
                                                (e.currentTarget.style.backgroundColor = "transparent")
                                            }
                                        >
                                            🔍 Advanced Search
                                        </div>
                                    )}
                                </div>
                            ) : null}
                        </div>
                    )}
                </div>

                {canNavigate && onNavigateToDetail && value && (
                    <button
                        type="button"
                        className="clp-btn clp-btn-ghost"
                        onClick={onNavigateToDetail}
                        style={{
                            height: "36px",
                            width: "36px",
                            padding: "0",
                            borderRadius: "8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                        }}
                        title={`View ${entityName} details`}
                    >
                        <ExternalLink size={15} />
                    </button>
                )}
            </div>
        </div>
    );
}

function AdvancedSearchModal({ title, options, onSelect, onClose }) {
    const [pattern, setPattern] = useState("");

    const filtered = (options || []).filter((opt) => {
        if (!pattern.trim()) return true;
        const p = pattern.toLowerCase();
        const clean = p.replace(/%/g, "");
        const isStart = p.startsWith("%");
        const isEnd = p.endsWith("%");
        const s = opt.toString().toLowerCase();
        if (isStart && isEnd) return s.includes(clean);
        if (isStart) return s.endsWith(clean);
        if (isEnd) return s.startsWith(clean);
        return s.includes(clean);
    });

    return (
        <div className="sub-modal-overlay" onClick={onClose}>
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: "var(--clp-card-bg, #ffffff)",
                    borderRadius: 16,
                    width: 600,
                    maxWidth: "90vw",
                    maxHeight: "80vh",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
                    border: "1px solid var(--clp-border, #e2e8f0)",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "16px 20px",
                        borderBottom: "1px solid var(--clp-border, #e2e8f0)",
                    }}
                >
                    <h4
                        style={{
                            margin: 0,
                            fontFamily: "Sora, sans-serif",
                            fontSize: 16,
                            fontWeight: 700,
                            color: "var(--clp-text-primary, #0f172a)",
                        }}
                    >
                        Advanced Search — {title}
                    </h4>
                    <button
                        onClick={onClose}
                        className="clp-btn clp-btn-ghost"
                        style={{
                            background: "none",
                            border: "none",
                            fontSize: 18,
                            cursor: "pointer",
                            color: "var(--clp-text-muted, #64748b)",
                            padding: "4px 8px",
                            borderRadius: "8px",
                        }}
                    >
                        ✕
                    </button>
                </div>
                <div
                    style={{
                        padding: 20,
                        flex: 1,
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                    }}
                >
                    <div>
                        <label className="clp-label" style={{ marginBottom: "6px" }}>
                            Search Pattern (use % for wildcard)
                        </label>
                        <input
                            autoFocus
                            type="text"
                            className="clp-input"
                            value={pattern}
                            onChange={(e) => setPattern(e.target.value)}
                            placeholder="Examples: Main%, %Central, %North%"
                        />
                        <div
                            style={{
                                fontSize: 11,
                                color: "var(--clp-text-muted, #94a3b8)",
                                marginTop: 4,
                            }}
                        >
                            Tip: % = wildcard. Main% = starts with, %Central = ends with, %North% = contains
                        </div>
                    </div>
                    <div
                        style={{
                            flex: 1,
                            overflowY: "auto",
                            border: "1px solid var(--clp-border, #e2e8f0)",
                            borderRadius: 8,
                            padding: "4px",
                            maxHeight: "300px",
                        }}
                    >
                        {filtered.length > 0 ? (
                            filtered.map((opt) => (
                                <div
                                    key={opt}
                                    onClick={() => {
                                        onSelect(opt);
                                        onClose();
                                    }}
                                    style={{
                                        padding: "10px 14px",
                                        cursor: "pointer",
                                        borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                                        fontSize: 13,
                                        color: "var(--clp-text-primary, #0f172a)",
                                        transition: "background 0.15s",
                                    }}
                                    onMouseEnter={(e) =>
                                    (e.currentTarget.style.background =
                                        "var(--clp-card-hover, #f8fafc)")
                                    }
                                    onMouseLeave={(e) =>
                                        (e.currentTarget.style.background = "transparent")
                                    }
                                >
                                    {opt}
                                </div>
                            ))
                        ) : (
                            <div
                                style={{
                                    padding: 30,
                                    textAlign: "center",
                                    color: "var(--clp-text-muted, #94a3b8)",
                                    fontSize: 13,
                                }}
                            >
                                No results found
                            </div>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="clp-btn clp-btn-primary"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function WarehouseModal({
    isOpen,
    onClose,
    onSubmit,
    initialData,
    isEditing,
}) {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [companies, setCompanies] = useState([]);
    const [companiesData, setCompaniesData] = useState([]);
    const [warehouseTypes, setWarehouseTypes] = useState([]);
    const [warehouseTypesData, setWarehouseTypesData] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [warehousesData, setWarehousesData] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [accountsData, setAccountsData] = useState([]);

    // Modal states
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreateWarehouseTypeModal, setShowCreateWarehouseTypeModal] =
        useState(false);
    const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);

    // Customization & More menu states
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    const warehouseCustom = useDocTypeCustomization("Warehouse", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields,
        onCustomFieldsChange: (nextCustom) => {
            setFormData(prev => ({
                ...prev,
                custom_fields: typeof nextCustom === 'function' ? nextCustom(prev.custom_fields || {}) : nextCustom
            }));
        }
    });

    useEffect(() => {
        const handleMenuClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setIsMoreMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleMenuClickOutside);
        return () => document.removeEventListener("mousedown", handleMenuClickOutside);
    }, []);

    const handleOpenCustomize = () => {
        try {
            const formEl = document.querySelector(".wh-modal-overlay") || document.querySelector("form");
            if (formEl) {
                const layout = discoverFormLayoutFromDOM(formEl, "Warehouse");
                if (layout?.sections?.length) {
                    setDiscoveredSections(layout.sections);
                }
            }
        } catch (e) {
            console.warn("DOM layout discovery failed:", e);
        }
        setShowCustomizeModal(true);
    };

    const handleCustomFieldChange = (fieldname, value) => {
        setFormData(prev => ({
            ...prev,
            custom_fields: {
                ...(prev.custom_fields || {}),
                [fieldname]: value
            }
        }));
    };

    const token =
        localStorage.getItem("access_token") || localStorage.getItem("token");
    const currentPathRef = useRef(
        window.location.pathname + window.location.search
    );

    const saveModalState = () => {
        sessionStorage.setItem("warehouseModalFormData", JSON.stringify(formData));
        sessionStorage.setItem("navigatingFromWarehouseModal", "true");
    };

    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem("warehouseModalFormData");
        const navigatingBack =
            sessionStorage.getItem("navigatingFromWarehouseModal") === "true";

        if (navigatingBack && savedFormData) {
            try {
                setFormData(JSON.parse(savedFormData));
                sessionStorage.removeItem("navigatingFromWarehouseModal");
                sessionStorage.removeItem("warehouseModalFormData");
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    // Handle return from detail page
    useEffect(() => {
        const shouldReturn = sessionStorage.getItem("returnToWarehouseModal");
        const savedFormData = sessionStorage.getItem("warehouseModalFormData");

        if (shouldReturn === "true" && savedFormData && isOpen) {
            try {
                setFormData(JSON.parse(savedFormData));
                sessionStorage.removeItem("returnToWarehouseModal");
                sessionStorage.removeItem("warehouseModalFormData");
                fetchCompanies();
                fetchWarehouseTypes();
                fetchWarehouses();
                fetchAccounts();
            } catch (err) {
                console.error("Error restoring data:", err);
            }
        }
    }, [location.pathname, isOpen]);

    const handleNavigateToDetail = (path) => {
        saveModalState();
        sessionStorage.setItem("returnToWarehouseModal", "true");
        navigate(path);
    };

    // Browser back button handling
    const isSubmodalOpen =
        showCreateCompanyModal ||
        showCreateWarehouseTypeModal ||
        showCreateAccountModal ||
        !!activeAdvSearch;

    useEffect(() => {
        if (!isOpen) return;

        if (!window.history.state?.modal === "warehouse") {
            window.history.pushState({ modal: "warehouse" }, "", window.location.href);
            currentPathRef.current = window.location.pathname + window.location.search;
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        if (isSubmodalOpen) {
            window.history.pushState(
                { modal: "warehouse", submodal: true },
                "",
                window.location.href
            );
        }
    }, [isSubmodalOpen, isOpen]);

    useEffect(() => {
        const handlePopState = (event) => {
            if (!isOpen) return;

            if (
                showCreateCompanyModal ||
                showCreateWarehouseTypeModal ||
                showCreateAccountModal ||
                activeAdvSearch
            ) {
                setShowCreateCompanyModal(false);
                setShowCreateWarehouseTypeModal(false);
                setShowCreateAccountModal(false);
                setActiveAdvSearch(null);
                window.history.replaceState(
                    { modal: "warehouse" },
                    "",
                    currentPathRef.current
                );
                event.preventDefault();
            } else {
                onClose();
            }
        };

        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, [
        isOpen,
        showCreateCompanyModal,
        showCreateWarehouseTypeModal,
        showCreateAccountModal,
        activeAdvSearch,
        onClose,
    ]);

    useEffect(() => {
        if (isOpen) {
            const restored = restoreModalState();
            if (!restored) {
                if (initialData) {
                    setFormData({ ...INITIAL_FORM, ...initialData, custom_fields: initialData.custom_fields || {} });
                } else {
                    setFormData(INITIAL_FORM);
                }
            }
            fetchCompanies();
            fetchWarehouseTypes();
            fetchWarehouses();
            fetchAccounts();
        }
    }, [isOpen, initialData]);

    const fetchCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setCompaniesData(data);
                setCompanies(data.map((c) => c.company_name));
                return data;
            }
        } catch (e) {
            console.error(e);
        }
        return [];
    };

    const fetchWarehouseTypes = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouse-types`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setWarehouseTypesData(data);
                setWarehouseTypes(data.map((wt) => wt.warehouse_type_name));
                return data;
            }
        } catch (e) {
            console.error(e);
        }
        return [];
    };

    const fetchWarehouses = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=1000`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setWarehousesData(data);
                setWarehouses(data.map((w) => w.warehouse_name));
                return data;
            }
        } catch (e) {
            console.error(e);
        }
        return [];
    };

    const fetchAccounts = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/accounts?limit=1000`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setAccountsData(data);
                setAccounts(data.map((a) => a.account_name));
                return data;
            }
        } catch (e) {
            console.error(e);
        }
        return [];
    };

    const handleChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleAdvancedSearch = (field) => {
        let options = [];
        switch (field) {
            case "company":
                options = companies;
                break;
            case "warehouse_type":
                options = warehouseTypes;
                break;
            case "parent_warehouse":
            case "default_in_transit_warehouse":
                options = warehouses;
                break;
            case "account":
                options = accounts;
                break;
            default:
                options = [];
        }
        setActiveAdvSearch(field);
        setAdvSearchOptions(options);
    };

    const getCompanyName = (id) => {
        if (!id) return "";
        const found = companiesData.find((c) => c.id === id);
        return found?.company_name || id;
    };

    const getCompanyId = (name) => {
        if (!name) return "";
        const found = companiesData.find((c) => c.company_name === name);
        return found?.id || name;
    };

    const getParentWarehouseName = (id) => {
        if (!id) return "";
        const found = warehousesData.find((w) => w.id === id);
        return found?.warehouse_name || id;
    };

    const getParentWarehouseId = (name) => {
        if (!name) return "";
        const found = warehousesData.find((w) => w.warehouse_name === name);
        return found?.id || name;
    };

    const getWarehouseTypeName = (id) => {
        if (!id) return "";
        const found = warehouseTypesData.find((wt) => wt.id === id);
        return found?.warehouse_type_name || id;
    };

    const getWarehouseTypeId = (name) => {
        if (!name) return "";
        const found = warehouseTypesData.find((wt) => wt.warehouse_type_name === name);
        return found?.id || name;
    };

    const getAccountName = (id) => {
        if (!id) return "";
        const found = accountsData.find((a) => a.id === id);
        return found?.account_name || id;
    };

    const getAccountId = (name) => {
        if (!name) return "";
        const found = accountsData.find((a) => a.account_name === name);
        return found?.id || name;
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError("");
        setSuccess("");

        if (!formData.warehouse_name.trim()) {
            setError("Warehouse Name is required.");
            return;
        }
        if (!formData.company) {
            setError("Company is required.");
            return;
        }

        const reqErrors = typeof warehouseCustom?.validateRequiredFields === 'function' ? warehouseCustom.validateRequiredFields(formData) : [];
        if (reqErrors && reqErrors.length > 0) {
            setError(reqErrors.join(", "));
            return;
        }

        setLoading(true);

        const payload = {
            warehouse_name: formData.warehouse_name,
            company: formData.company,
            is_group: formData.is_group,
            disabled: formData.disabled,
            is_rejected_warehouse: formData.is_rejected_warehouse,
            account: formData.account || null,
            parent_warehouse: formData.parent_warehouse || null,
            warehouse_type: formData.warehouse_type || null,
            default_in_transit_warehouse:
                formData.default_in_transit_warehouse || null,
            email_id: formData.email_id || null,
            phone_no: formData.phone_no || null,
            mobile_no: formData.mobile_no || null,
            address_line_1: formData.address_line_1 || null,
            address_line_2: formData.address_line_2 || null,
            city: formData.city || null,
            state: formData.state || null,
            pin: formData.pin || null,
            custom_fields: formData.custom_fields || {},
        };

        try {
            const url = isEditing
                ? `${API_BASE_URL}/warehouses/${initialData.id}`
                : `${API_BASE_URL}/warehouses`;
            const method = isEditing ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                sessionStorage.removeItem("warehouseModalFormData");
                sessionStorage.removeItem("navigatingFromWarehouseModal");
                sessionStorage.removeItem("returnToWarehouseModal");

                if (!isEditing) {
                    sessionStorage.setItem(
                        "newlyCreatedWarehouse",
                        payload.warehouse_name
                    );
                }

                const data = await response.json();
                setSuccess(
                    isEditing
                        ? "Warehouse updated successfully"
                        : "Warehouse created successfully"
                );
                onSubmit?.(data);
                if (!isEditing) setFormData(INITIAL_FORM);
                onClose();
            } else {
                const err = await response.json();
                setError(err.detail || "Error saving warehouse");
            }
        } catch (error) {
            console.error(error);
            setError("Error saving warehouse: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const renderCustomSection = (sec) => {
        if (!sec || sec.hidden) return null;
        const customFields = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
        if (customFields.length === 0) return null;

        return (
            <div key={sec.key || sec._uid} className="clp-section-card">
                <div className="clp-section-header">
                    <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">★</div>
                        <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{sec.label}</h3>
                            <p className="clp-section-desc">Custom section</p>
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                    <div className={`clp-grid-${sec.columns || 2}`}>
                        {customFields.map((cf) => (
                            <div key={cf.fieldname} className="clp-form-group">
                                <DynamicCustomField
                                    field={cf}
                                    value={formData.custom_fields?.[cf.fieldname]}
                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                    disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                    labelClassName="clp-label"
                                    inputClassName="clp-input"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
        /* Full-screen CLP Overlay */
        .wh-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1050;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .wh-modal-overlay .clp-page {
          height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #F8FAFC);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        /* Checkbox Grid for Section 01 */
        .wh-checkbox-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px 28px;
          padding: 4px 0;
        }

        @media (max-width: 768px) {
          .wh-checkbox-grid {
            grid-template-columns: 1fr;
          }
        }

        .wh-checkbox-label {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          color: var(--clp-text-primary, #0F172A);
          user-select: none;
        }

        .wh-checkbox-label input[type="checkbox"] {
          width: 17px;
          height: 17px;
          accent-color: var(--clp-primary, #2563EB);
          cursor: pointer;
          border-radius: 4px;
        }

        .wh-checkbox-text.text-danger {
          color: #ef4444;
          font-weight: 600;
        }

        /* Alert notifications */
        .wh-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 12.5px;
          font-weight: 500;
          margin-bottom: 14px;
        }

        .wh-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #ecfdf5;
          border: 1px solid #a7f3d0;
          color: #047857;
          font-size: 12.5px;
          font-weight: 500;
          margin-bottom: 14px;
        }

        .wh-spinner {
          width: 13px;
          height: 13px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;
          border-top-color: #ffffff;
          animation: whSpin 0.75s linear infinite;
          display: inline-block;
        }

        @keyframes whSpin {
          to { transform: rotate(360deg); }
        }

        /* Dark Theme Dropdown Adjustments */
        [data-theme="dark"] .searchable-select-menu,
        html[data-theme="dark"] .searchable-select-menu {
          background: #111A24 !important;
          border-color: #263445 !important;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important;
        }

        [data-theme="dark"] .searchable-select-item,
        html[data-theme="dark"] .searchable-select-item {
          color: #F1F5F9 !important;
          border-bottom-color: #1E293B !important;
        }

        [data-theme="dark"] .searchable-select-item:hover,
        html[data-theme="dark"] .searchable-select-item:hover {
          background-color: #151F2B !important;
        }

        [data-theme="dark"] .searchable-select-empty,
        html[data-theme="dark"] .searchable-select-empty {
          color: #64748B !important;
        }

        [data-theme="dark"] .searchable-select-footer,
        html[data-theme="dark"] .searchable-select-footer {
          border-top-color: #263445 !important;
          background: #111A24 !important;
        }

        [data-theme="dark"] .searchable-select-action,
        html[data-theme="dark"] .searchable-select-action {
          color: #00A878 !important;
          background: #111A24 !important;
          border-top-color: #263445 !important;
        }

        [data-theme="dark"] .searchable-select-action:hover,
        html[data-theme="dark"] .searchable-select-action:hover {
          background-color: #151F2B !important;
        }
      `}</style>

            <div className="wh-modal-overlay">
                <div className="clp-page">
                    {/* Header */}
                    <header className="clp-header">
                        <div className="clp-header-left">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={onClose}
                                title="Go Back"
                            >
                                <div className="green-box">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 1024 1024"
                                        className="back-arrow-icon"
                                    >
                                        <path
                                            d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                                            fill="#ffffff"
                                        />
                                        <path
                                            d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                                            fill="#ffffff"
                                        />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>

                            <div className="clp-title-row">
                                <h1 className="clp-title">
                                    {isEditing ? `Edit ${getDoctypeAlias('Warehouse')}` : `New ${getDoctypeAlias('Warehouse')}`}
                                </h1>
                                <span className="clp-status-pill">
                                    <span className="clp-status-dot" />
                                    {isEditing ? "Editing" : "Not Saved"}
                                </span>
                            </div>
                        </div>

                        <div className="clp-header-actions">
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={onClose}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSubmit}
                                disabled={loading}
                            >
                                <span className="button-outer">
                                    <span className="button-inner">
                                        <span>
                                            {loading ? (
                                                <>
                                                    <div className="wh-spinner" />
                                                    <span>Saving...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 size={13} strokeWidth={2.5} />
                                                    <span>
                                                        {isEditing
                                                            ? `Update ${getDoctypeAlias('Warehouse')}`
                                                            : `Save ${getDoctypeAlias('Warehouse')}`}
                                                    </span>
                                                </>
                                            )}
                                        </span>
                                    </span>
                                </span>
                            </button>

                            <div style={{ position: 'relative' }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    onClick={() => setIsMoreMenuOpen(prev => !prev)}
                                    className="clp-btn clp-btn-ghost"
                                    style={{ padding: '7px 9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    title="More actions"
                                >
                                    <MoreVertical size={16} />
                                </button>
                                {isMoreMenuOpen && (
                                    <div style={{
                                        position: 'absolute',
                                        right: 0,
                                        top: '100%',
                                        marginTop: '6px',
                                        background: 'var(--clp-card-bg, #fff)',
                                        border: '1px solid var(--clp-border, #e2e8f0)',
                                        borderRadius: '8px',
                                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                                        zIndex: 1000,
                                        minWidth: '160px',
                                        padding: '4px 0',
                                        overflow: 'hidden'
                                    }}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsMoreMenuOpen(false);
                                                handleOpenCustomize();
                                            }}
                                            style={{
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                padding: '8px 14px',
                                                fontSize: '13px',
                                                border: 'none',
                                                background: 'none',
                                                color: 'var(--clp-text-primary, #1e293b)',
                                                cursor: 'pointer',
                                                textAlign: 'left'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--clp-card-hover, #f8fafc)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <Settings size={14} />
                                            <span>Customize Form</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Main scrollable workspace */}
                    <div className="clp-workspace">
                        <div className="clp-container">
                            <div className="clp-main-content-layout">
                                <div className="clp-form-column">
                                    {error && (
                                        <div className="wh-alert-error">
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                            >
                                                <circle cx="12" cy="12" r="10" />
                                                <line x1="12" y1="8" x2="12" y2="12" />
                                                <line x1="12" y1="16" x2="12.01" y2="16" />
                                            </svg>
                                            <span>{error}</span>
                                        </div>
                                    )}
                                    {success && (
                                        <div className="wh-alert-success">
                                            <CheckCircle2 size={16} />
                                            <span>{success}</span>
                                        </div>
                                    )}

                                    {/* Section 01: Basic Information */}
                                    {warehouseCustom.isSectionVisible("basic_info") && (
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">01</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">
                                                        {warehouseCustom.getSectionLabel("basic_info", "Basic Information")}
                                                    </h3>
                                                    <p className="clp-section-desc">
                                                        Primary warehouse name, parent company, and status flags
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {/* Left Column: Input Fields */}
                                                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                                    {warehouseCustom.isFieldVisible("warehouse_name") && (
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">
                                                            {warehouseCustom.getFieldLabel("warehouse_name", "Warehouse Name")} {warehouseCustom.isFieldRequired("warehouse_name", true) && <span className="clp-required-star">*</span>}
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="clp-input"
                                                            value={formData.warehouse_name}
                                                            onChange={(e) =>
                                                                handleChange("warehouse_name", e.target.value)
                                                            }
                                                            placeholder="e.g., Main Warehouse, Cold Storage"
                                                            required={warehouseCustom.isFieldRequired("warehouse_name", true)}
                                                            disabled={warehouseCustom.isFieldReadOnly("warehouse_name")}
                                                        />
                                                    </div>
                                                    )}

                                                    {warehouseCustom.isFieldVisible("company") && (
                                                    <div className="clp-form-group">
                                                        <SearchableSelect
                                                            options={companies}
                                                            value={getCompanyName(formData.company)}
                                                            onChange={(val) =>
                                                                handleChange("company", getCompanyId(val))
                                                            }
                                                            placeholder="Select company..."
                                                            entityName="Company"
                                                            onCreateNew={() => {
                                                                saveModalState();
                                                                setShowCreateCompanyModal(true);
                                                            }}
                                                            onAdvancedSearch={() => handleAdvancedSearch("company")}
                                                            onNavigateToDetail={() => {
                                                                if (formData.company && companiesData.length > 0) {
                                                                    handleNavigateToDetail(
                                                                        `/companies/${formData.company}`
                                                                    );
                                                                }
                                                            }}
                                                            canNavigate={true}
                                                            label={warehouseCustom.getFieldLabel("company", "Company")}
                                                            required={warehouseCustom.isFieldRequired("company", true)}
                                                            disabled={warehouseCustom.isFieldReadOnly("company")}
                                                        />
                                                    </div>
                                                    )}
                                                </div>

                                                {/* Right Column: Checkboxes */}
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        gap: "16px",
                                                        justifyContent: "center",
                                                        paddingLeft: "8px",
                                                        paddingTop: "20px",
                                                    }}
                                                >
                                                    {warehouseCustom.isFieldVisible("is_group") && (
                                                    <label className="wh-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.is_group}
                                                            onChange={(e) =>
                                                                handleChange("is_group", e.target.checked)
                                                            }
                                                            disabled={warehouseCustom.isFieldReadOnly("is_group")}
                                                        />
                                                        <span className="wh-checkbox-text">
                                                            {warehouseCustom.getFieldLabel("is_group", "Is Group Warehouse")}
                                                        </span>
                                                    </label>
                                                    )}

                                                    {warehouseCustom.isFieldVisible("disabled") && (
                                                    <label className="wh-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.disabled}
                                                            onChange={(e) =>
                                                                handleChange("disabled", e.target.checked)
                                                            }
                                                            disabled={warehouseCustom.isFieldReadOnly("disabled")}
                                                        />
                                                        <span className="wh-checkbox-text text-danger">
                                                            {warehouseCustom.getFieldLabel("disabled", "Disabled")}
                                                        </span>
                                                    </label>
                                                    )}

                                                    {warehouseCustom.isFieldVisible("is_rejected_warehouse") && (
                                                    <label className="wh-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.is_rejected_warehouse}
                                                            onChange={(e) =>
                                                                handleChange(
                                                                    "is_rejected_warehouse",
                                                                    e.target.checked
                                                                )
                                                            }
                                                            disabled={warehouseCustom.isFieldReadOnly("is_rejected_warehouse")}
                                                        />
                                                        <span className="wh-checkbox-text">
                                                            {warehouseCustom.getFieldLabel("is_rejected_warehouse", "Is Rejected Warehouse")}
                                                        </span>
                                                    </label>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Custom Fields for Section 01 */}
                                            {warehouseCustom.getCustomFieldsForSection("basic_info").length > 0 && (
                                                <div className="clp-grid-2" style={{ marginTop: "16px", borderTop: "1px dashed var(--clp-border, #e2e8f0)", paddingTop: "14px" }}>
                                                    {warehouseCustom.getCustomFieldsForSection("basic_info").map(cf => (
                                                        <div key={cf.fieldname} className="clp-form-group">
                                                            <DynamicCustomField
                                                                field={cf}
                                                                value={formData.custom_fields?.[cf.fieldname]}
                                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                                disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                                                labelClassName="clp-label"
                                                                inputClassName="clp-input"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    )}

                                    {/* Section 02: Classification */}
                                    {warehouseCustom.isSectionVisible("classification") && (
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">02</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">
                                                        {warehouseCustom.getSectionLabel("classification", "Classification")}
                                                    </h3>
                                                    <p className="clp-section-desc">
                                                        Warehouse type, hierarchy relation, in-transit hub and linked account
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {warehouseCustom.isFieldVisible("warehouse_type") && (
                                                <div className="clp-form-group">
                                                    <SearchableSelect
                                                        options={warehouseTypes}
                                                        value={getWarehouseTypeName(
                                                            formData.warehouse_type
                                                        )}
                                                        onChange={(val) =>
                                                            handleChange(
                                                                "warehouse_type",
                                                                getWarehouseTypeId(val)
                                                            )
                                                        }
                                                        placeholder="Select warehouse type..."
                                                        entityName="Warehouse Type"
                                                        onCreateNew={() => {
                                                            saveModalState();
                                                            setShowCreateWarehouseTypeModal(true);
                                                        }}
                                                        onAdvancedSearch={() =>
                                                            handleAdvancedSearch("warehouse_type")
                                                        }
                                                        onNavigateToDetail={() => {
                                                            if (formData.warehouse_type && warehouseTypesData.length > 0) {
                                                                handleNavigateToDetail(
                                                                    `/warehouse-types/${formData.warehouse_type}`
                                                                );
                                                            }
                                                        }}
                                                        canNavigate={true}
                                                        label={warehouseCustom.getFieldLabel("warehouse_type", "Warehouse Type")}
                                                        required={warehouseCustom.isFieldRequired("warehouse_type", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("warehouse_type")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("parent_warehouse") && (
                                                <div className="clp-form-group">
                                                    <SearchableSelect
                                                        options={warehouses.filter(
                                                            (w) => w !== formData.warehouse_name
                                                        )}
                                                        value={getParentWarehouseName(
                                                            formData.parent_warehouse
                                                        )}
                                                        onChange={(val) =>
                                                            handleChange(
                                                                "parent_warehouse",
                                                                getParentWarehouseId(val)
                                                            )
                                                        }
                                                        placeholder="Select parent warehouse..."
                                                        entityName="Parent Warehouse"
                                                        showCreateNew={false}
                                                        onAdvancedSearch={() =>
                                                            handleAdvancedSearch("parent_warehouse")
                                                        }
                                                        onNavigateToDetail={() => {
                                                            if (formData.parent_warehouse && warehousesData.length > 0) {
                                                                handleNavigateToDetail(
                                                                    `/warehouses/${formData.parent_warehouse}`
                                                                );
                                                            }
                                                        }}
                                                        canNavigate={true}
                                                        label={warehouseCustom.getFieldLabel("parent_warehouse", "Parent Warehouse")}
                                                        required={warehouseCustom.isFieldRequired("parent_warehouse", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("parent_warehouse")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("default_in_transit_warehouse") && (
                                                <div className="clp-form-group">
                                                    <SearchableSelect
                                                        options={warehouses.filter(
                                                            (w) => w !== formData.warehouse_name
                                                        )}
                                                        value={getParentWarehouseName(
                                                            formData.default_in_transit_warehouse
                                                        )}
                                                        onChange={(val) =>
                                                            handleChange(
                                                                "default_in_transit_warehouse",
                                                                getParentWarehouseId(val)
                                                            )
                                                        }
                                                        placeholder="Select in-transit warehouse..."
                                                        entityName="In-Transit Warehouse"
                                                        showCreateNew={false}
                                                        onAdvancedSearch={() =>
                                                            handleAdvancedSearch(
                                                                "default_in_transit_warehouse"
                                                            )
                                                        }
                                                        onNavigateToDetail={() => {
                                                            if (formData.default_in_transit_warehouse && warehousesData.length > 0) {
                                                                handleNavigateToDetail(
                                                                    `/warehouses/${formData.default_in_transit_warehouse}`
                                                                );
                                                            }
                                                        }}
                                                        canNavigate={true}
                                                        label={warehouseCustom.getFieldLabel("default_in_transit_warehouse", "Default In-Transit Warehouse")}
                                                        required={warehouseCustom.isFieldRequired("default_in_transit_warehouse", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("default_in_transit_warehouse")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("account") && (
                                                <div className="clp-form-group">
                                                    <SearchableSelect
                                                        options={accounts}
                                                        value={getAccountName(formData.account)}
                                                        onChange={(val) =>
                                                            handleChange("account", getAccountId(val))
                                                        }
                                                        placeholder="Select account..."
                                                        entityName="Account"
                                                        onCreateNew={() => {
                                                            saveModalState();
                                                            setShowCreateAccountModal(true);
                                                        }}
                                                        onAdvancedSearch={() => handleAdvancedSearch("account")}
                                                        onNavigateToDetail={() => {
                                                            if (formData.account && accountsData.length > 0) {
                                                                handleNavigateToDetail(
                                                                    `/accounts/${formData.account}`
                                                                );
                                                            }
                                                        }}
                                                        canNavigate={true}
                                                        label={warehouseCustom.getFieldLabel("account", "Account")}
                                                        required={warehouseCustom.isFieldRequired("account", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("account")}
                                                    />
                                                </div>
                                                )}
                                            </div>

                                            {/* Custom Fields for Section 02 */}
                                            {warehouseCustom.getCustomFieldsForSection("classification").length > 0 && (
                                                <div className="clp-grid-2" style={{ marginTop: "16px", borderTop: "1px dashed var(--clp-border, #e2e8f0)", paddingTop: "14px" }}>
                                                    {warehouseCustom.getCustomFieldsForSection("classification").map(cf => (
                                                        <div key={cf.fieldname} className="clp-form-group">
                                                            <DynamicCustomField
                                                                field={cf}
                                                                value={formData.custom_fields?.[cf.fieldname]}
                                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                                disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                                                labelClassName="clp-label"
                                                                inputClassName="clp-input"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    )}

                                    {/* Section 03: Contact Information */}
                                    {warehouseCustom.isSectionVisible("contact_info") && (
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">03</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">
                                                        {warehouseCustom.getSectionLabel("contact_info", "Contact Information")}
                                                    </h3>
                                                    <p className="clp-section-desc">
                                                        Warehouse communication contact numbers and official email address
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {warehouseCustom.isFieldVisible("email_id") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {warehouseCustom.getFieldLabel("email_id", "Email ID")} {warehouseCustom.isFieldRequired("email_id", false) && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="email"
                                                        className="clp-input"
                                                        value={formData.email_id}
                                                        onChange={(e) =>
                                                            handleChange("email_id", e.target.value)
                                                        }
                                                        placeholder="warehouse@company.com"
                                                        required={warehouseCustom.isFieldRequired("email_id", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("email_id")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("phone_no") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {warehouseCustom.getFieldLabel("phone_no", "Phone No")} {warehouseCustom.isFieldRequired("phone_no", false) && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        className="clp-input"
                                                        value={formData.phone_no}
                                                        onChange={(e) =>
                                                            handleChange("phone_no", e.target.value)
                                                        }
                                                        placeholder="Phone number"
                                                        required={warehouseCustom.isFieldRequired("phone_no", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("phone_no")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("mobile_no") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {warehouseCustom.getFieldLabel("mobile_no", "Mobile No")} {warehouseCustom.isFieldRequired("mobile_no", false) && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        className="clp-input"
                                                        value={formData.mobile_no}
                                                        onChange={(e) =>
                                                            handleChange("mobile_no", e.target.value)
                                                        }
                                                        placeholder="Mobile number"
                                                        required={warehouseCustom.isFieldRequired("mobile_no", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("mobile_no")}
                                                    />
                                                </div>
                                                )}
                                            </div>

                                            {/* Custom Fields for Section 03 */}
                                            {warehouseCustom.getCustomFieldsForSection("contact_info").length > 0 && (
                                                <div className="clp-grid-2" style={{ marginTop: "16px", borderTop: "1px dashed var(--clp-border, #e2e8f0)", paddingTop: "14px" }}>
                                                    {warehouseCustom.getCustomFieldsForSection("contact_info").map(cf => (
                                                        <div key={cf.fieldname} className="clp-form-group">
                                                            <DynamicCustomField
                                                                field={cf}
                                                                value={formData.custom_fields?.[cf.fieldname]}
                                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                                disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                                                labelClassName="clp-label"
                                                                inputClassName="clp-input"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    )}

                                    {/* Section 04: Address */}
                                    {warehouseCustom.isSectionVisible("address") && (
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">04</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">
                                                        {warehouseCustom.getSectionLabel("address", "Address")}
                                                    </h3>
                                                    <p className="clp-section-desc">
                                                        Physical geographical location and mailing address of the facility
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {warehouseCustom.isFieldVisible("address_line_1") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {warehouseCustom.getFieldLabel("address_line_1", "Address Line 1")} {warehouseCustom.isFieldRequired("address_line_1", false) && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.address_line_1}
                                                        onChange={(e) =>
                                                            handleChange("address_line_1", e.target.value)
                                                        }
                                                        placeholder="Street address"
                                                        required={warehouseCustom.isFieldRequired("address_line_1", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("address_line_1")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("address_line_2") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {warehouseCustom.getFieldLabel("address_line_2", "Address Line 2")} {warehouseCustom.isFieldRequired("address_line_2", false) && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.address_line_2}
                                                        onChange={(e) =>
                                                            handleChange("address_line_2", e.target.value)
                                                        }
                                                        placeholder="Apartment, suite, etc."
                                                        required={warehouseCustom.isFieldRequired("address_line_2", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("address_line_2")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("city") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {warehouseCustom.getFieldLabel("city", "City")} {warehouseCustom.isFieldRequired("city", false) && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.city}
                                                        onChange={(e) =>
                                                            handleChange("city", e.target.value)
                                                        }
                                                        placeholder="City"
                                                        required={warehouseCustom.isFieldRequired("city", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("city")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("state") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {warehouseCustom.getFieldLabel("state", "State")} {warehouseCustom.isFieldRequired("state", false) && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.state}
                                                        onChange={(e) =>
                                                            handleChange("state", e.target.value)
                                                        }
                                                        placeholder="State"
                                                        required={warehouseCustom.isFieldRequired("state", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("state")}
                                                    />
                                                </div>
                                                )}

                                                {warehouseCustom.isFieldVisible("pin") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {warehouseCustom.getFieldLabel("pin", "PIN Code")} {warehouseCustom.isFieldRequired("pin", false) && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.pin}
                                                        onChange={(e) =>
                                                            handleChange("pin", e.target.value)
                                                        }
                                                        placeholder="Postal code"
                                                        required={warehouseCustom.isFieldRequired("pin", false)}
                                                        disabled={warehouseCustom.isFieldReadOnly("pin")}
                                                    />
                                                </div>
                                                )}
                                            </div>

                                            {/* Custom Fields for Section 04 */}
                                            {warehouseCustom.getCustomFieldsForSection("address").length > 0 && (
                                                <div className="clp-grid-2" style={{ marginTop: "16px", borderTop: "1px dashed var(--clp-border, #e2e8f0)", paddingTop: "14px" }}>
                                                    {warehouseCustom.getCustomFieldsForSection("address").map(cf => (
                                                        <div key={cf.fieldname} className="clp-form-group">
                                                            <DynamicCustomField
                                                                field={cf}
                                                                value={formData.custom_fields?.[cf.fieldname]}
                                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                                disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                                                labelClassName="clp-label"
                                                                inputClassName="clp-input"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    )}

                                    {/* Custom Sections */}
                                    {warehouseCustom.getCustomSections().map(renderCustomSection)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Advanced Search Modal */}
            {activeAdvSearch && (
                <AdvancedSearchModal
                    title={activeAdvSearch.replace(/_/g, " ")}
                    options={advSearchOptions}
                    onSelect={(val) => {
                        switch (activeAdvSearch) {
                            case "company":
                                handleChange("company", getCompanyId(val));
                                break;
                            case "warehouse_type":
                                handleChange("warehouse_type", getWarehouseTypeId(val));
                                break;
                            case "parent_warehouse":
                                handleChange("parent_warehouse", getParentWarehouseId(val));
                                break;
                            case "default_in_transit_warehouse":
                                handleChange(
                                    "default_in_transit_warehouse",
                                    getParentWarehouseId(val)
                                );
                                break;
                            case "account":
                                handleChange("account", getAccountId(val));
                                break;
                            default:
                                break;
                        }
                        setActiveAdvSearch(null);
                    }}
                    onClose={() => setActiveAdvSearch(null)}
                />
            )}

            {/* Sub-modals */}
            {showCreateCompanyModal && (
                <CompanyCreateModal
                    isOpen={showCreateCompanyModal}
                    onClose={() => setShowCreateCompanyModal(false)}
                    onSubmit={async (newCompany) => {
                        const list = await fetchCompanies();
                        const createdName =
                            newCompany?.company_name || newCompany?.name;
                        if (createdName) {
                            const matched = list.find(
                                (c) => c.company_name === createdName || c.name === createdName
                            );
                            handleChange("company", matched ? matched.id : createdName);
                        }
                        setShowCreateCompanyModal(false);
                    }}
                />
            )}

            {showCreateWarehouseTypeModal && (
                <WarehouseTypeModal
                    isOpen={showCreateWarehouseTypeModal}
                    onClose={() => setShowCreateWarehouseTypeModal(false)}
                    onSubmit={async (newType) => {
                        const list = await fetchWarehouseTypes();
                        const createdName =
                            newType?.warehouse_type_name || newType?.name;
                        if (createdName) {
                            const matched = list.find(
                                (wt) =>
                                    wt.warehouse_type_name === createdName ||
                                    wt.name === createdName
                            );
                            handleChange(
                                "warehouse_type",
                                matched ? matched.id : createdName
                            );
                        }
                        setShowCreateWarehouseTypeModal(false);
                    }}
                />
            )}

            {showCreateAccountModal && (
                <AccountModal
                    isOpen={showCreateAccountModal}
                    onClose={() => setShowCreateAccountModal(false)}
                    onSubmit={async (newAcc) => {
                        const list = await fetchAccounts();
                        const createdName = newAcc?.account_name || newAcc?.name;
                        if (createdName) {
                            const matched = list.find(
                                (a) => a.account_name === createdName || a.name === createdName
                            );
                            handleChange("account", matched ? matched.id : createdName);
                        }
                        setShowCreateAccountModal(false);
                    }}
                />
            )}

            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    onSave={() => {
                        setShowCustomizeModal(false);
                        warehouseCustom?.refetch();
                    }}
                    docType="Warehouse"
                    initialSections={discoveredSections}
                    defaultSections={discoveredSections}
                />
            )}
        </>
    );
}
