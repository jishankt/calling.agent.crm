import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    Building2,
    AlertCircle,
    CheckCircle2,
    Eye,
    ChevronDown,
    MoreVertical,
    Settings,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "../company/CompanyCreateModal";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

// ---------------------------------------------
//  SearchableSelect with CLP-compatible styling
// ---------------------------------------------
function SearchableSelect({
    options = [],
    value = "",
    onChange,
    placeholder,
    entityName,
    onCreateNew,
    onNavigateToDetail,
    canNavigate = false,
    loading = false,
    label = "",
    required = false,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const wrapperRef = useRef(null);
    const inputRef = useRef(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

    const calculatePosition = () => {
        if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + window.scrollY + 4,
                left: rect.left + window.scrollX,
                width: rect.width,
            });
        }
    };

    useEffect(() => {
        if (!isOpen) return;

        const handleScroll = () => calculatePosition();
        const handleResize = () => calculatePosition();

        window.addEventListener("scroll", handleScroll, true);
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("scroll", handleScroll, true);
            window.removeEventListener("resize", handleResize);
        };
    }, [isOpen]);

    useEffect(() => {
        const handler = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setIsOpen(false);
                setSearchTerm("");
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const displayValue = value || "";
    const filtered = options.filter((opt) =>
        opt?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleOpen = () => {
        if (!loading) {
            setSearchTerm("");
            calculatePosition();
            setIsOpen(true);
        }
    };

    return (
        <div className="clp-form-group" ref={wrapperRef} style={{ position: "relative" }}>
            {label && (
                <label className="clp-label">
                    {label} {required && <span className="clp-required-star">*</span>}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center", width: "100%" }}>
                <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center" }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="clp-input"
                        style={{ width: "100%", paddingRight: "30px" }}
                        value={isOpen ? searchTerm : displayValue}
                        onClick={handleOpen}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setIsOpen(true);
                            calculatePosition();
                        }}
                        placeholder={loading ? `Loading ${entityName}...` : placeholder}
                        disabled={loading}
                        autoComplete="off"
                    />
                    <ChevronDown
                        size={14}
                        style={{
                            position: "absolute",
                            right: "10px",
                            pointerEvents: "none",
                            color: "var(--clp-text-muted, #94a3b8)",
                            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.15s ease",
                        }}
                    />

                    {isOpen && !loading && (
                        <div
                            style={{
                                position: "fixed",
                                top: dropdownPosition.top,
                                left: dropdownPosition.left,
                                width: dropdownPosition.width,
                                zIndex: 99999,
                                maxHeight: "280px",
                                overflow: "hidden",
                                display: "flex",
                                flexDirection: "column",
                                background: "var(--clp-card-bg, #ffffff)",
                                border: "1px solid var(--clp-border, #e2e8f0)",
                                borderRadius: "8px",
                                boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                            }}
                        >
                            <div
                                style={{
                                    padding: "6px 8px",
                                    borderBottom: "1px solid var(--clp-border, #e2e8f0)",
                                    background: "var(--clp-card-subtle, #f8fafc)",
                                    flexShrink: 0,
                                }}
                            >
                                <input
                                    type="text"
                                    className="clp-input"
                                    style={{ height: "30px", fontSize: "12px", width: "100%" }}
                                    placeholder={`Search ${entityName}...`}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    autoFocus
                                />
                            </div>

                            <div style={{ maxHeight: "200px", overflowY: "auto", flex: 1 }}>
                                {filtered.length > 0 ? (
                                    filtered.slice(0, 30).map((opt) => (
                                        <div
                                            key={opt}
                                            style={{
                                                padding: "8px 12px",
                                                cursor: "pointer",
                                                fontSize: "12.5px",
                                                color: "var(--clp-text-primary, #1e293b)",
                                                borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                                                transition: "background 0.12s ease",
                                            }}
                                            onMouseEnter={(e) =>
                                                (e.currentTarget.style.background = "var(--clp-card-subtle, #f8fafc)")
                                            }
                                            onMouseLeave={(e) =>
                                                (e.currentTarget.style.background = "transparent")
                                            }
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                onChange(opt);
                                                setIsOpen(false);
                                                setSearchTerm("");
                                            }}
                                        >
                                            {opt}
                                        </div>
                                    ))
                                ) : (
                                    <div
                                        style={{
                                            padding: "12px",
                                            color: "var(--clp-text-muted, #94a3b8)",
                                            fontStyle: "italic",
                                            fontSize: "12px",
                                            textAlign: "center",
                                        }}
                                    >
                                        No results found
                                    </div>
                                )}
                            </div>

                            {onCreateNew && (
                                <div
                                    style={{
                                        borderTop: "1px solid var(--clp-border, #e2e8f0)",
                                        padding: "8px 12px",
                                        cursor: "pointer",
                                        fontSize: "12px",
                                        fontWeight: 600,
                                        color: "var(--clp-primary, #2563eb)",
                                        background: "var(--clp-card-subtle, #f8fafc)",
                                        transition: "background 0.12s ease",
                                    }}
                                    onMouseEnter={(e) =>
                                        (e.currentTarget.style.background = "var(--clp-primary-tint, #eff6ff)")
                                    }
                                    onMouseLeave={(e) =>
                                        (e.currentTarget.style.background = "var(--clp-card-subtle, #f8fafc)")
                                    }
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onCreateNew();
                                        setIsOpen(false);
                                    }}
                                >
                                    + Create New {entityName}
                                </div>
                            )}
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
                            padding: 0,
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                        title={`View ${value} details`}
                    >
                        <Eye size={14} />
                    </button>
                )}
            </div>
        </div>
    );
}

// ---------------------------------------------
//  Constants
// ---------------------------------------------
const INITIAL_FORM = {
    account_name: "",
    account_number: "",
    is_group: false,
    disabled: false,
    company: "",
    parent_account: "",
    account_type: "",
    account_currency: "",
    tax_rate: "",
    balance_must_be: "",
    custom_fields: {},
};

const ACCOUNT_TYPE_OPTIONS = [
    "Accumulated Depreciation",
    "Asset Received But Not Billed",
    "Bank",
    "Cash",
    "Chargeable",
    "Capital Work in Progress",
    "Cost of Goods Sold",
    "Current Asset",
    "Current Liability",
    "Depreciation",
    "Direct Expense",
    "Direct Income",
    "Equity",
    "Expense Account",
    "Expenses Included In Asset Valuation",
    "Fixed Asset",
    "Income Account",
    "Indirect Expense",
    "Indirect Income",
    "Liability",
    "Payable",
    "Receivable",
    "Round Off",
    "Stock",
    "Tax",
    "Temporary",
];

// ---------------------------------------------
//  Main Component
// ---------------------------------------------
export default function AccountModal({
    isOpen,
    onClose,
    onSuccess,
    onSubmit,
    initialData,
    isEditing,
    asPage = false,
}) {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState(INITIAL_FORM);

    const [companiesData, setCompaniesData] = useState([]);
    const [parentAccountsData, setParentAccountsData] = useState([]);
    const [currenciesData, setCurrenciesData] = useState([]);

    const [companyNames, setCompanyNames] = useState([]);
    const [parentAccountNames, setParentAccountNames] = useState([]);
    const [currencyNames, setCurrencyNames] = useState([]);

    const [loadingCompanies, setLoadingCompanies] = useState(false);
    const [loadingAccounts, setLoadingAccounts] = useState(false);
    const [loadingCurrencies, setLoadingCurrencies] = useState(false);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);

    const token =
        localStorage.getItem("access_token") || localStorage.getItem("token");
    const isMounted = useRef(true);

    useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false;
        };
    }, []);

    // Customization Hook & State
    const accountCustom = useDocTypeCustomization("Account", {
        entityType: "Account",
        entityId: isEditing ? (initialData?.id || initialData?.name) : null,
    });
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [actionMenuOpen, setActionMenuOpen] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const actionMenuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
                setActionMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleOpenCustomize = () => {
        try {
            const formEl = document.querySelector('.clp-modal-content') || document.querySelector('.clp-workspace');
            if (formEl) {
                const layout = discoverFormLayoutFromDOM(formEl, "Account");
                if (layout && layout.length > 0) {
                    setDiscoveredSections(layout);
                }
            }
        } catch (e) {
            console.warn("Could not discover layout from DOM:", e);
        }
        setActionMenuOpen(false);
        setShowCustomizeModal(true);
    };

    const renderCustomFieldsForSection = (sectionKey) => {
        const fields = accountCustom?.getCustomFieldsForSection?.(sectionKey) || [];
        if (!fields.length) return null;
        return fields.map((field) => (
            <div className="clp-form-group" key={field.fieldname}>
                <DynamicCustomField
                    field={field}
                    value={formData.custom_fields?.[field.fieldname]}
                    onChange={(val) => {
                        setFormData((prev) => ({
                            ...prev,
                            custom_fields: {
                                ...(prev.custom_fields || {}),
                                [field.fieldname]: val,
                            },
                        }));
                    }}
                    disabled={saving}
                />
            </div>
        ));
    };

    const renderCustomSection = (section, idx) => {
        if (!section || section.is_visible === false || section.hidden) return null;
        const fields = section.fields || [];
        const secKey = section.key || section.name || `sec-${idx}`;
        return (
            <div className="clp-section-card" key={secKey} data-section={secKey} data-custom-section="true">
                <div className="clp-section-header">
                    <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">
                            {accountCustom?.getSectionNumber ? accountCustom.getSectionNumber(secKey, idx + 3) : String(idx + 3).padStart(2, '0')}
                        </div>
                        <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{section.label || section.title || section.name}</h3>
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                    <div className="clp-grid-2">
                        {fields.map((field) => (
                            <div className="clp-form-group" key={field.fieldname}>
                                <DynamicCustomField
                                    field={field}
                                    value={formData.custom_fields?.[field.fieldname]}
                                    onChange={(val) => {
                                        setFormData((prev) => ({
                                            ...prev,
                                            custom_fields: {
                                                ...(prev.custom_fields || {}),
                                                [field.fieldname]: val,
                                            },
                                        }));
                                    }}
                                    disabled={saving}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    // -- Resolve Helpers ------
    const getCompanyDisplayName = (id) => {
        if (!id) return "";
        const found = companiesData.find((c) => c.id === id);
        return found?.company_name || id;
    };

    const getParentAccountDisplayName = (id) => {
        if (!id) return "";
        const found = parentAccountsData.find((a) => a.id === id);
        return found?.account_name || id;
    };

    const getCurrencyDisplayName = (value) => {
        if (!value) return "";
        const found = currenciesData.find((c) => c.id === value);
        return found?.currency_name || value;
    };

    const getCompanyIdFromName = (name) => {
        if (!name) return null;
        const found = companiesData.find((c) => c.company_name === name);
        return found?.id || name;
    };

    const getParentAccountIdFromName = (name) => {
        if (!name) return null;
        const found = parentAccountsData.find((a) => a.account_name === name);
        return found?.id || name;
    };

    const getCurrencyIdFromName = (name) => {
        if (!name) return null;
        const found = currenciesData.find((c) => c.currency_name === name);
        return found?.id || name;
    };

    // -- Session Handling & Navigation Tracking --
    const saveModalState = () => {
        sessionStorage.setItem("accountModalFormData", JSON.stringify(formData));
        sessionStorage.setItem("navigatingFromAccountModal", "true");
    };

    const restoreModalState = () => {
        const navigatingBack =
            sessionStorage.getItem("navigatingFromAccountModal") === "true";
        const saved = sessionStorage.getItem("accountModalFormData");
        if (navigatingBack && saved) {
            try {
                const parsed = JSON.parse(saved);
                setFormData(parsed);
                sessionStorage.removeItem("navigatingFromAccountModal");
                sessionStorage.removeItem("accountModalFormData");
                return true;
            } catch (e) {
                console.error("Failed to parse cached form data", e);
            }
        }
        return false;
    };

    // -- Handle return from detail page --
    useEffect(() => {
        const shouldReturn = sessionStorage.getItem("returnToAccountModal");
        const savedFormData = sessionStorage.getItem("accountModalFormData");

        if (shouldReturn === "true" && savedFormData && isOpen) {
            try {
                const parsed = JSON.parse(savedFormData);
                setFormData(parsed);
                sessionStorage.removeItem("returnToAccountModal");
                sessionStorage.removeItem("accountModalFormData");
                fetchCompanies();
                fetchParentAccounts();
                fetchCurrencies();
            } catch (err) {
                console.error("Error restoring data:", err);
            }
        }
    }, [location.pathname, isOpen]);

    const handleNavigateToDetail = (path) => {
        saveModalState();
        sessionStorage.setItem("returnToAccountModal", "true");
        navigate(path);
    };

    // -- Data Fetching ----------------------------
    const fetchCompanies = async () => {
        setLoadingCompanies(true);
        try {
            const res = await fetch(`${API_BASE_URL}/companies`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setCompaniesData(data);
                setCompanyNames(data.map((c) => c.company_name));
                return data;
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingCompanies(false);
        }
        return [];
    };

    const fetchParentAccounts = async () => {
        setLoadingAccounts(true);
        try {
            const res = await fetch(`${API_BASE_URL}/accounts?is_group=true&limit=1000`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                const filtered =
                    isEditing && initialData?.id
                        ? data.filter((a) => a.id !== initialData.id)
                        : data;
                setParentAccountsData(filtered);
                setParentAccountNames(filtered.map((a) => a.account_name));
                return filtered;
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingAccounts(false);
        }
        return [];
    };

    const fetchCurrencies = async () => {
        setLoadingCurrencies(true);
        try {
            const res = await fetch(`${API_BASE_URL}/currencies`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setCurrenciesData(data);
                setCurrencyNames(data.map((c) => c.currency_name));
                return data;
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingCurrencies(false);
        }
        return [];
    };

    // -- Browser Back Button Popstate Handling (only for popup overlay modal, not standalone page) --
    useEffect(() => {
        if (!isOpen || asPage) return;

        if (window.location.hash !== "#account-modal") {
            window.history.pushState(
                null,
                "",
                window.location.pathname + window.location.search + "#account-modal"
            );
        }
    }, [isOpen, asPage]);

    useEffect(() => {
        if (!isOpen || asPage) return;

        const handlePopState = () => {
            if (!isOpen) return;

            if (window.location.hash !== "#account-modal") {
                if (showCreateCompanyModal || showCreateCurrencyModal) {
                    setShowCreateCompanyModal(false);
                    setShowCreateCurrencyModal(false);
                    window.history.pushState(
                        null,
                        "",
                        window.location.pathname + window.location.search + "#account-modal"
                    );
                } else if (onClose) {
                    onClose();
                }
            }
        };

        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, [isOpen, asPage, showCreateCompanyModal, showCreateCurrencyModal, onClose]);

    const handleModalClose = () => {
        const returnUrl = location.state?.returnTo ||
            location.state?.returnUrl ||
            location.state?.itemReturnUrl ||
            sessionStorage.getItem("itemModalReturnPath") ||
            sessionStorage.getItem("itemReturnUrl") ||
            (sessionStorage.getItem("navigatingFromItemModal") === "true" ? "/items" : null);

        if (window.location.hash === "#account-modal") {
            try {
                window.history.replaceState(null, "", window.location.pathname + window.location.search);
            } catch (e) {}
        }

        if (asPage && returnUrl) {
            navigate(returnUrl, { replace: true, state: location.state });
            return;
        }

        if (onClose) {
            onClose();
            return;
        }

        if (returnUrl) {
            navigate(returnUrl, { replace: true, state: location.state });
            return;
        }

        if (window.history.length > 1) {
            window.history.back();
        } else {
            navigate("/accounts");
        }
    };

    // -- Open Lifecycle and Restorations --
    useEffect(() => {
        if (!isOpen) return;

        const restored = restoreModalState();
        if (!restored) {
            if (initialData) {
                setFormData({
                    account_name: initialData.account_name || "",
                    account_number: initialData.account_number || "",
                    is_group: initialData.is_group || false,
                    disabled: initialData.disabled || false,
                    company: initialData.company || "",
                    parent_account: initialData.parent_account || "",
                    account_type: initialData.account_type || "",
                    account_currency: initialData.account_currency || "",
                    tax_rate: initialData.tax_rate ?? "",
                    balance_must_be: initialData.balance_must_be || "",
                    custom_fields: initialData.custom_fields || {},
                });
            } else {
                setFormData(INITIAL_FORM);
            }
        }

        fetchCompanies();
        fetchParentAccounts();
        fetchCurrencies();
        setError("");
        setSuccess("");
    }, [isOpen]);

    useEffect(() => {
        if (
            isOpen &&
            !isEditing &&
            companiesData.length > 0 &&
            !formData.company &&
            !sessionStorage.getItem("navigatingFromAccountModal")
        ) {
            setFormData((prev) => ({ ...prev, company: companiesData[0].id }));
        }
    }, [isOpen, companiesData, isEditing, formData.company]);

    const handleChange = (field, value) =>
        setFormData((p) => ({ ...p, [field]: value }));

    // -- Form Submit --
    const handleSubmit = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        if (!formData.account_name.trim()) {
            setError("Account Name is required");
            setSaving(false);
            return;
        }
        if (!formData.company) {
            setError("Company is required");
            setSaving(false);
            return;
        }

        const customValErr = accountCustom?.validateRequiredFields?.();
        if (customValErr) {
            setError(customValErr);
            setSaving(false);
            return;
        }

        const isUUID = (v) =>
            typeof v === "string" &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

        let companyId = formData.company;
        if (companyId && !isUUID(companyId)) {
            const freshRes = await fetch(`${API_BASE_URL}/companies`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const freshCompanies = freshRes.ok
                ? await freshRes.json()
                : companiesData;
            const found = freshCompanies.find((c) => c.company_name === companyId);
            companyId = found?.id ?? null;
        }

        if (!companyId) {
            setError("Could not resolve company. Please re-select the company.");
            setSaving(false);
            return;
        }

        let currencyValue = undefined;
        if (formData.account_currency) {
            const v = String(formData.account_currency);
            if (isUUID(v)) {
                const found = currenciesData.find((c) => c.id === v);
                currencyValue = found?.currency_name ?? undefined;
            } else {
                currencyValue = v;
            }
        }

        let parentId = formData.parent_account || null;
        if (parentId && !isUUID(parentId)) {
            const found = parentAccountsData.find((a) => a.account_name === parentId);
            parentId = found?.id || null;
        }

        const isRootAccount = !parentId;
        const isGroupValue = isRootAccount ? true : Boolean(formData.is_group);

        const payload = {
            account_name: formData.account_name.trim(),
            account_number: formData.account_number || null,
            is_group: isGroupValue,
            disabled: Boolean(formData.disabled),
            company: companyId,
            parent_account: parentId,
            account_type: formData.account_type || null,
            ...(currencyValue ? { account_currency: currencyValue } : {}),
            tax_rate:
                formData.account_type === "Tax" && formData.tax_rate !== ""
                    ? parseFloat(formData.tax_rate)
                    : null,
            balance_must_be: formData.balance_must_be || null,
            custom_fields: formData.custom_fields || {},
        };

        try {
            const url =
                isEditing && initialData?.id
                    ? `${API_BASE_URL}/accounts/${initialData.id}`
                    : `${API_BASE_URL}/accounts/`;
            const method = isEditing && initialData?.id ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                const newAccount = await res.json();
                sessionStorage.removeItem("accountModalFormData");
                sessionStorage.removeItem("navigatingFromAccountModal");
                const accName = newAccount.account_name || newAccount.name || formData.account_name;
                if (accName) {
                    sessionStorage.setItem("newlyCreatedAccount", accName);
                }
                setSuccess(
                    isEditing
                        ? "Account updated successfully!"
                        : "Account created successfully!"
                );
                setTimeout(() => {
                    if (!isMounted.current) return;
                    if (onSubmit) onSubmit(newAccount);
                    if (onSuccess) onSuccess(newAccount);
                    const targetReturn = location.state?.returnUrl ||
                        location.state?.returnTo ||
                        location.state?.itemReturnUrl ||
                        sessionStorage.getItem("itemModalReturnPath") ||
                        sessionStorage.getItem("itemReturnUrl") ||
                        (sessionStorage.getItem("navigatingFromItemModal") === "true" ? "/items" : null);

                    if (targetReturn) {
                        navigate(targetReturn, {
                            state: {
                                ...location.state,
                                returnTo: targetReturn,
                                returnUrl: targetReturn,
                                newAccount: accName,
                            },
                            replace: true,
                        });
                    } else if (onClose) {
                        handleModalClose();
                    } else {
                        navigate("/accounts");
                    }
                }, 1200);
            } else {
                let errorMessage = "Failed to save account";
                try {
                    const err = await res.json();
                    errorMessage = err.detail || err.message || JSON.stringify(err);
                } catch (_) {
                    errorMessage = `Server error: ${res.status} ${res.statusText}`;
                }
                setError(errorMessage);
            }
        } catch (e) {
            console.error(e);
            setError("Error connecting to server. Please check your network connection.");
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    const companyDisplay = getCompanyDisplayName(formData.company);
    const parentDisplay = getParentAccountDisplayName(formData.parent_account);
    const currencyDisplay = getCurrencyDisplayName(formData.account_currency);

    return (
        <>
            <div
                className="clp-page"
                style={asPage ? {
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                    minHeight: "100%",
                    overflow: "auto",
                    background: "var(--clp-bg, #f1f5f9)",
                } : {
                    position: "fixed",
                    top: "64px",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 1000,
                    height: "calc(100vh - 64px)",
                    overflow: "hidden",
                }}
            >
                {/* ── 1. STICKY PAGE TOP HEADER (48px standard) ── */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={handleModalClose}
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
                                {isEditing ? "Edit Account" : `New ${getDoctypeAlias("Account")}`}
                            </h1>
                            <span
                                className={`clp-status-pill ${isEditing ? "success" : "warning"
                                    }`}
                            >
                                <span className="clp-status-dot" />
                                {isEditing ? "Editing" : "Not Saved"}
                            </span>
                        </div>
                    </div>

                    <div
                        className="clp-header-actions"
                        style={{ display: "flex", alignItems: "center", gap: "8px" }}
                    >
                        <div style={{ position: "relative" }} ref={actionMenuRef}>
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={() => setActionMenuOpen(!actionMenuOpen)}
                                title="More Actions"
                                style={{ padding: "0 8px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center" }}
                            >
                                <MoreVertical size={16} />
                            </button>
                            {actionMenuOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: "calc(100% + 6px)",
                                        right: 0,
                                        backgroundColor: "var(--clp-surface, #ffffff)",
                                        border: "1px solid var(--clp-border, #e2e8f0)",
                                        borderRadius: "8px",
                                        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
                                        zIndex: 1000,
                                        minWidth: "180px",
                                        padding: "4px"
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={handleOpenCustomize}
                                        style={{
                                            width: "100%",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            padding: "8px 12px",
                                            border: "none",
                                            background: "none",
                                            color: "var(--clp-text-primary, #334155)",
                                            fontSize: "13px",
                                            fontWeight: 500,
                                            borderRadius: "6px",
                                            cursor: "pointer",
                                            textAlign: "left"
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-hover, #f1f5f9)"}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                    >
                                        <Settings size={15} color="#00A878" />
                                        Customize Form
                                    </button>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={handleModalClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSubmit}
                            disabled={saving}
                            title="Save Account"
                        >
                            <span className="button-outer">
                                <span className="button-inner">
                                    <span>
                                        {saving ? (
                                            <>
                                                <div
                                                    className="clp-spinner"
                                                    style={{
                                                        width: "13px",
                                                        height: "13px",
                                                        border: "2px solid rgba(255,255,255,0.3)",
                                                        borderRadius: "50%",
                                                        borderTopColor: "#fff",
                                                        animation: "spin 0.8s linear infinite",
                                                        display: "inline-block",
                                                    }}
                                                />
                                                <span className="save-text-desktop">
                                                    {isEditing ? "Updating..." : "Saving..."}
                                                </span>
                                                <span className="save-text-mobile">
                                                    {isEditing ? "Updating..." : "Saving..."}
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2 size={13} strokeWidth={2.5} />
                                                <span className="save-text-desktop">
                                                    {isEditing ? "Update" : "Save"}
                                                </span>
                                                <span className="save-text-mobile">
                                                    {isEditing ? "Update" : "Save"}
                                                </span>
                                            </>
                                        )}
                                    </span>
                                </span>
                            </span>
                        </button>
                    </div>
                </header>

                {/* ── 2. WORKSPACE / MAIN BODY ── */}
                <div className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">
                            <div className="clp-form-column">
                                {error && (
                                    <div
                                        style={{
                                            padding: "10px 14px",
                                            borderRadius: "8px",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            fontSize: "13px",
                                            marginBottom: "16px",
                                            background: "#fef2f2",
                                            border: "1px solid #fecaca",
                                            color: "#991b1b",
                                        }}
                                    >
                                        <AlertCircle size={16} />
                                        <span style={{ flex: 1 }}>{error}</span>
                                        <button
                                            type="button"
                                            onClick={() => setError("")}
                                            style={{
                                                background: "none",
                                                border: "none",
                                                cursor: "pointer",
                                                color: "inherit",
                                                fontSize: "14px",
                                            }}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}

                                {success && (
                                    <div
                                        style={{
                                            padding: "10px 14px",
                                            borderRadius: "8px",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            fontSize: "13px",
                                            marginBottom: "16px",
                                            background: "#f0fdf4",
                                            border: "1px solid #bbf7d0",
                                            color: "#166534",
                                        }}
                                    >
                                        <CheckCircle2 size={16} />
                                        <span>{success}</span>
                                    </div>
                                )}

                                <form
                                    className="clp-form-cards-wrapper"
                                    onSubmit={handleSubmit}
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "16px",
                                        width: "100%",
                                    }}
                                >
                                    {/* ── SECTION 01: BASIC INFORMATION ── */}
                                    {accountCustom?.isSectionVisible("basic_info") !== false && (
                                    <div className="clp-section-card" data-section="basic_info">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">01</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">
                                                        {accountCustom?.getSectionLabel("basic_info", "Basic Information")}
                                                    </h3>
                                                    <p className="clp-section-desc">
                                                        Set up account identity, company association, currency, and grouping hierarchy
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {/* Account Name */}
                                                {!accountCustom?.isFieldHidden("account_name") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {accountCustom?.getFieldLabel("account_name", "Account Name")} {accountCustom?.isFieldRequired("account_name") !== false && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.account_name}
                                                        onChange={(e) =>
                                                            handleChange("account_name", e.target.value)
                                                        }
                                                        placeholder="e.g., Cash, Bank, Tax Payable, Office Equipment"
                                                        required={accountCustom?.isFieldRequired("account_name") !== false}
                                                    />
                                                </div>
                                                )}

                                                {/* Account Number */}
                                                {!accountCustom?.isFieldHidden("account_number") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {accountCustom?.getFieldLabel("account_number", "Account Number")} {accountCustom?.isFieldRequired("account_number") && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={formData.account_number}
                                                        onChange={(e) =>
                                                            handleChange("account_number", e.target.value)
                                                        }
                                                        placeholder="e.g., 1010, 2100"
                                                        required={accountCustom?.isFieldRequired("account_number") || false}
                                                    />
                                                </div>
                                                )}

                                                {/* Company */}
                                                {!accountCustom?.isFieldHidden("company") && (
                                                <SearchableSelect
                                                    options={companyNames}
                                                    value={companyDisplay}
                                                    onChange={(val) =>
                                                        handleChange("company", getCompanyIdFromName(val) || val)
                                                    }
                                                    placeholder="Select company..."
                                                    entityName="Company"
                                                    loading={loadingCompanies}
                                                    onCreateNew={() => setShowCreateCompanyModal(true)}
                                                    canNavigate={true}
                                                    onNavigateToDetail={() =>
                                                        formData.company &&
                                                        handleNavigateToDetail(`/company/${formData.company}`)
                                                    }
                                                    label={accountCustom?.getFieldLabel("company", "Company")}
                                                    required={accountCustom?.isFieldRequired("company") !== false}
                                                />
                                                )}

                                                {/* Currency */}
                                                {!accountCustom?.isFieldHidden("account_currency") && (
                                                <SearchableSelect
                                                    options={currencyNames}
                                                    value={currencyDisplay}
                                                    onChange={(val) =>
                                                        handleChange(
                                                            "account_currency",
                                                            getCurrencyIdFromName(val) || val
                                                        )
                                                    }
                                                    placeholder="Select currency..."
                                                    entityName="Currency"
                                                    loading={loadingCurrencies}
                                                    onCreateNew={() => setShowCreateCurrencyModal(true)}
                                                    canNavigate={true}
                                                    onNavigateToDetail={() =>
                                                        formData.account_currency &&
                                                        handleNavigateToDetail(
                                                            `/currencies/${formData.account_currency}`
                                                        )
                                                    }
                                                    label={accountCustom?.getFieldLabel("account_currency", "Currency")}
                                                    required={accountCustom?.isFieldRequired("account_currency") || false}
                                                />
                                                )}

                                                {/* Parent Account */}
                                                {!accountCustom?.isFieldHidden("parent_account") && (
                                                <div style={{ gridColumn: "1 / -1" }}>
                                                    <SearchableSelect
                                                        options={parentAccountNames}
                                                        value={parentDisplay}
                                                        onChange={(val) =>
                                                            handleChange(
                                                                "parent_account",
                                                                getParentAccountIdFromName(val) || val
                                                            )
                                                        }
                                                        placeholder="Select parent account (leave blank for root account)..."
                                                        entityName="Parent Account"
                                                        loading={loadingAccounts}
                                                        canNavigate={true}
                                                        onNavigateToDetail={() =>
                                                            formData.parent_account &&
                                                            handleNavigateToDetail(
                                                                `/accounts/${formData.parent_account}`
                                                            )
                                                        }
                                                        label={accountCustom?.getFieldLabel("parent_account", "Parent Account")}
                                                        required={accountCustom?.isFieldRequired("parent_account") || false}
                                                    />
                                                </div>
                                                )}

                                                {/* Settings Checkboxes */}
                                                {(!accountCustom?.isFieldHidden("is_group") || !accountCustom?.isFieldHidden("disabled")) && (
                                                <div
                                                    className="clp-form-group"
                                                    style={{ gridColumn: "1 / -1", marginTop: "4px" }}
                                                >
                                                    <label className="clp-label">Settings & Flags</label>
                                                    <div className="clp-checkbox-group">
                                                        {!accountCustom?.isFieldHidden("is_group") && (
                                                        <label className="clp-checkbox-label">
                                                            <input
                                                                type="checkbox"
                                                                className="clp-checkbox"
                                                                checked={
                                                                    !formData.parent_account ||
                                                                        formData.parent_account === ""
                                                                        ? true
                                                                        : formData.is_group
                                                                }
                                                                onChange={(e) => {
                                                                    if (
                                                                        formData.parent_account &&
                                                                        formData.parent_account !== ""
                                                                    ) {
                                                                        handleChange("is_group", e.target.checked);
                                                                    }
                                                                }}
                                                                disabled={
                                                                    !formData.parent_account ||
                                                                    formData.parent_account === ""
                                                                }
                                                            />
                                                            <span>{accountCustom?.getFieldLabel("is_group", "Is Group (can have child accounts)")}</span>
                                                            {(!formData.parent_account ||
                                                                formData.parent_account === "") && (
                                                                    <span
                                                                        style={{
                                                                            fontSize: "11px",
                                                                            color: "var(--clp-primary, #2563eb)",
                                                                            marginLeft: "4px",
                                                                        }}
                                                                    >
                                                                        (Root account - auto-enabled)
                                                                    </span>
                                                                )}
                                                        </label>
                                                        )}

                                                        {!accountCustom?.isFieldHidden("disabled") && (
                                                        <label className="clp-checkbox-label">
                                                            <input
                                                                type="checkbox"
                                                                className="clp-checkbox"
                                                                checked={formData.disabled}
                                                                onChange={(e) =>
                                                                    handleChange("disabled", e.target.checked)
                                                                }
                                                            />
                                                            <span>{accountCustom?.getFieldLabel("disabled", "Disable Account")}</span>
                                                        </label>
                                                        )}
                                                    </div>
                                                </div>
                                                )}

                                                {renderCustomFieldsForSection("basic_info")}
                                            </div>
                                        </div>
                                    </div>
                                    )}

                                    {/* ── SECTION 02: ACCOUNTING DETAILS ── */}
                                    {accountCustom?.isSectionVisible("accounting_details") !== false && (
                                    <div className="clp-section-card" data-section="accounting_details">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">02</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">
                                                        {accountCustom?.getSectionLabel("accounting_details", `${getDoctypeAlias("Accounting")} Details`)}
                                                    </h3>
                                                    <p className="clp-section-desc">
                                                        Configure account classification, tax rate applicability, and balance restrictions
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {/* Account Type */}
                                                {!accountCustom?.isFieldHidden("account_type") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {accountCustom?.getFieldLabel("account_type", "Account Type")} {accountCustom?.isFieldRequired("account_type") && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <select
                                                        className="clp-input"
                                                        value={formData.account_type}
                                                        onChange={(e) =>
                                                            handleChange("account_type", e.target.value)
                                                        }
                                                        required={accountCustom?.isFieldRequired("account_type") || false}
                                                    >
                                                        <option value="">— Select Account Type —</option>
                                                        {ACCOUNT_TYPE_OPTIONS.map((opt) => (
                                                            <option key={opt} value={opt}>
                                                                {opt}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                )}

                                                {/* Balance Must Be */}
                                                {!accountCustom?.isFieldHidden("balance_must_be") && (
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        {accountCustom?.getFieldLabel("balance_must_be", "Balance Must Be")} {accountCustom?.isFieldRequired("balance_must_be") && <span className="clp-required-star">*</span>}
                                                    </label>
                                                    <select
                                                        className="clp-input"
                                                        value={formData.balance_must_be}
                                                        onChange={(e) =>
                                                            handleChange("balance_must_be", e.target.value)
                                                        }
                                                        required={accountCustom?.isFieldRequired("balance_must_be") || false}
                                                    >
                                                        <option value="">— No Restriction —</option>
                                                        <option value="Debit">Debit</option>
                                                        <option value="Credit">Credit</option>
                                                    </select>
                                                </div>
                                                )}

                                                {/* Tax Rate (%) */}
                                                {!accountCustom?.isFieldHidden("tax_rate") && (
                                                <div
                                                    className="clp-form-group"
                                                    style={{ gridColumn: "1 / -1" }}
                                                >
                                                    <label className="clp-label">
                                                        {accountCustom?.getFieldLabel("tax_rate", "Tax Rate (%)")} {accountCustom?.isFieldRequired("tax_rate") && <span className="clp-required-star">*</span>}
                                                        {formData.account_type !== "Tax" && (
                                                            <span
                                                                style={{
                                                                    fontSize: "11px",
                                                                    color: "var(--clp-text-muted, #94a3b8)",
                                                                    marginLeft: "8px",
                                                                    textTransform: "none",
                                                                    fontWeight: 400,
                                                                }}
                                                            >
                                                                (applicable when Account Type is "Tax")
                                                            </span>
                                                        )}
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        className="clp-input"
                                                        value={formData.tax_rate}
                                                        onChange={(e) =>
                                                            handleChange("tax_rate", e.target.value)
                                                        }
                                                        placeholder="e.g., 18"
                                                        disabled={formData.account_type !== "Tax"}
                                                        required={accountCustom?.isFieldRequired("tax_rate") || false}
                                                        style={
                                                            formData.account_type !== "Tax"
                                                                ? { opacity: 0.5, cursor: "not-allowed" }
                                                                : {}
                                                        }
                                                    />
                                                </div>
                                                )}

                                                {renderCustomFieldsForSection("accounting_details")}
                                            </div>
                                        </div>
                                    </div>
                                    )}

                                    {/* Custom Sections */}
                                    {accountCustom?.getCustomSections?.()?.map(renderCustomSection)}
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Cascading Creation Modals */}
            {showCreateCompanyModal && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(15, 23, 42, 0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1100,
                        backdropFilter: "blur(4px)",
                    }}
                    onClick={() => setShowCreateCompanyModal(false)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ width: "90vw", maxWidth: "800px" }}
                    >
                        <CompanyCreateModal
                            isOpen={showCreateCompanyModal}
                            onClose={() => setShowCreateCompanyModal(false)}
                            onSuccess={async (newCompany) => {
                                const updated = await fetchCompanies();
                                if (newCompany?.company_name) {
                                    const found = updated.find(
                                        (c) => c.company_name === newCompany.company_name
                                    );
                                    if (found) handleChange("company", found.id);
                                }
                                setShowCreateCompanyModal(false);
                            }}
                            isEditing={false}
                        />
                    </div>
                </div>
            )}

            {showCreateCurrencyModal && (
                <CurrencyCreateForm
                    isOpen={showCreateCurrencyModal}
                    onClose={() => setShowCreateCurrencyModal(false)}
                    onSuccess={async (newCurrencyName) => {
                        const updated = await fetchCurrencies();
                        if (newCurrencyName) {
                            const found = updated.find(
                                (c) => c.currency_name === newCurrencyName
                            );
                            if (found) handleChange("account_currency", found.id);
                        }
                        setShowCreateCurrencyModal(false);
                    }}
                />
            )}

            {/* Customize Form Modal */}
            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                onSave={() => {
                    setShowCustomizeModal(false);
                    accountCustom?.refetch();
                }}
                docType="Account"
                initialSections={discoveredSections}
                defaultSections={discoveredSections}
            />
        </>
    );
}