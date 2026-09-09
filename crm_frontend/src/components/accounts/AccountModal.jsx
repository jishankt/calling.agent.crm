import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Building2,
    AlertCircle,
    CheckCircle2,
    Save,
    Eye,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "../company/CompanyCreateModal";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";

// ---------------------------------------------
//  SearchableSelect — with scroll handling and navigation fix
// ---------------------------------------------
function SearchableSelect({
    options = [],
    value = "",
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
                width: rect.width
            });
        }
    };

    useEffect(() => {
        if (!isOpen) return;

        const handleScroll = () => calculatePosition();
        const handleResize = () => calculatePosition();

        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleResize);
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
        <div className="ac-group" ref={wrapperRef}>
            {label && (
                <label className={`ac-label${required ? " ac-label-req" : ""}`}>
                    {label}
                </label>
            )}
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ flex: 1, position: "relative" }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="ac-input"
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
                    {isOpen && !loading && (
                        <div
                            className="ac-dropdown"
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
                                background: "#fff",
                                border: "1.5px solid #e2e8f0",
                                borderRadius: "12px",
                                boxShadow: "0 10px 25px rgba(0,0,0,0.15)"
                            }}
                        >
                            <div style={{ padding: "8px", borderBottom: "1px solid #e2e8f0", flexShrink: 0 }}>
                                <input
                                    type="text"
                                    className="ac-input"
                                    style={{ height: 36, fontSize: 13 }}
                                    placeholder="Search..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    autoFocus
                                />
                            </div>
                            <div style={{ maxHeight: 200, overflowY: "auto", flex: 1 }}>
                                {filtered.length > 0 ? (
                                    filtered.slice(0, 20).map((opt) => (
                                        <div
                                            key={opt}
                                            className="ac-dropdown-item"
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
                                    <div className="ac-dropdown-item" style={{ color: "#94a3b8", fontStyle: "italic" }}>
                                        No results found
                                    </div>
                                )}
                            </div>
                            <div style={{ borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                {onCreateNew && (
                                    <div
                                        className="ac-dropdown-item"
                                        style={{ color: "#0e8a66", fontWeight: 600 }}
                                        onMouseDown={(e) => { e.preventDefault(); onCreateNew?.(); setIsOpen(false); }}
                                    >
                                        + Create {getDoctypeAlias('New')} {entityName}
                                    </div>
                                )}
                                {onAdvancedSearch && (
                                    <div
                                        className="ac-dropdown-item"
                                        style={{ color: "#0e8a66", fontWeight: 600 }}
                                        onMouseDown={(e) => { e.preventDefault(); onAdvancedSearch(); setIsOpen(false); }}
                                    >
                                        🔍 Advanced Search
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                {canNavigate && onNavigateToDetail && value && (
                    <button
                        type="button"
                        onClick={onNavigateToDetail}
                        style={{
                            height: 46, width: 46, padding: 0, flexShrink: 0,
                            border: "1.5px solid #e2e8f0", borderRadius: 12,
                            background: "#fff", cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            transition: "all 0.2s",
                        }}
                        title={`View ${value} details`}
                    >
                        <Eye size={16} />
                    </button>
                )}
            </div>
        </div>
    );
}

// ---------------------------------------------
//  AdvancedSearchModal (with better styling)
// ---------------------------------------------
function AdvancedSearchModal({ title, options, onSelect, onClose }) {
    const [pattern, setPattern] = useState("");
    const filtered = (options || []).filter((opt) => {
        if (!pattern.trim()) return true;
        const p = pattern.toLowerCase();
        const clean = p.replace(/%/g, "");
        const s = opt.toString().toLowerCase();
        if (p.startsWith("%") && p.endsWith("%")) return s.includes(clean);
        if (p.startsWith("%")) return s.endsWith(clean);
        if (p.endsWith("%")) return s.startsWith(clean);
        return s.includes(clean);
    });

    const examplePatterns = [
        { label: "Starts with", pattern: "Tech%" },
        { label: "Ends with", pattern: "%Corp" },
        { label: "Contains", pattern: "%Solutions%" },
        { label: "Exact match", pattern: "Premium" }
    ];

    return (
        <div className="ac-suboverlay" onClick={onClose}>
            <div onClick={(e) => e.stopPropagation()} style={{
                background: "white", borderRadius: "20px", width: "600px",
                maxWidth: "90vw", maxHeight: "80vh", overflow: "hidden",
                display: "flex", flexDirection: "column",
                boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
            }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>Advanced Search — {title}</h4>
                    <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer" }}>—</button>
                </div>
                <div style={{ padding: "24px", flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <div style={{ marginBottom: "16px" }}>
                        <label style={{ fontSize: "12px", fontWeight: 600, color: "#475569", textTransform: "uppercase", marginBottom: "8px", display: "block" }}>
                            Search Pattern (use % for wildcard)
                        </label>
                        <input
                            autoFocus
                            type="text"
                            className="ac-input"
                            value={pattern}
                            onChange={(e) => setPattern(e.target.value)}
                            placeholder="Examples: Tech%, %Corp, %Solutions%"
                        />
                        <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "6px" }}>
                            Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
                            {examplePatterns.map((ex, idx) => (
                                <span
                                    key={idx}
                                    onClick={() => setPattern(ex.pattern)}
                                    style={{ background: "#f1f5f9", padding: "4px 10px", borderRadius: "6px", fontSize: "11px", cursor: "pointer" }}
                                >
                                    {ex.label}: {ex.pattern}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "12px", marginBottom: "16px" }}>
                        {filtered.length > 0 ? filtered.map((opt) => (
                            <div key={opt} onClick={() => { onSelect(opt); onClose(); }}
                                style={{ padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9", fontSize: "14px" }}
                                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                            >
                                {opt}
                            </div>
                        )) : (
                            <div style={{ padding: "40px", textAlign: "center", color: "#9ca3af" }}>No results found</div>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                        <button onClick={onClose} className="ac-btn ac-btn-secondary">Cancel</button>
                        <button onClick={onClose} className="ac-btn ac-btn-primary">Close</button>
                    </div>
                </div>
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
};

const ACCOUNT_TYPE_OPTIONS = [
    "Accumulated Depreciation", "Asset Received But Not Billed", "Bank", "Cash",
    "Chargeable", "Capital Work in Progress", "Cost of Goods Sold", "Current Asset",
    "Current Liability", "Depreciation", "Direct Expense", "Direct Income", "Equity",
    "Expense Account", "Expenses Included In Asset Valuation", "Fixed Asset",
    "Income Account", "Indirect Expense", "Indirect Income", "Liability",
    "Payable", "Receivable", "Round Off", "Stock", "Tax", "Temporary",
];

// ---------------------------------------------
//  Main Component
// ---------------------------------------------
export default function AccountModal({ isOpen, onClose, onSuccess, initialData, isEditing }) {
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

    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);

    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const currentPathRef = useRef(window.location.pathname + window.location.search);
    const isMounted = useRef(true);

    useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false;
        };
    }, []);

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
        const navigatingBack = sessionStorage.getItem("navigatingFromAccountModal") === "true";
        const saved = sessionStorage.getItem("accountModalFormData");
        if (navigatingBack && saved) {
            try {
                const parsed = JSON.parse(saved);
                setFormData(parsed);
                sessionStorage.removeItem("navigatingFromAccountModal");
                sessionStorage.removeItem("accountModalFormData");
                return true;
            } catch (e) { console.error("Failed to parse cached form data", e); }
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
                // Refresh reference data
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
            const res = await fetch(`${API_BASE_URL}/companies`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                setCompaniesData(data);
                setCompanyNames(data.map((c) => c.company_name));
                return data;
            }
        } catch (e) { console.error(e); }
        finally { setLoadingCompanies(false); }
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
                const filtered = isEditing && initialData?.id
                    ? data.filter((a) => a.id !== initialData.id)
                    : data;
                setParentAccountsData(filtered);
                setParentAccountNames(filtered.map((a) => a.account_name));
                return filtered;
            }
        } catch (e) { console.error(e); }
        finally { setLoadingAccounts(false); }
        return [];
    };

    const fetchCurrencies = async () => {
        setLoadingCurrencies(true);
        try {
            const res = await fetch(`${API_BASE_URL}/currencies`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                setCurrenciesData(data);
                setCurrencyNames(data.map((c) => c.currency_name));
                return data;
            }
        } catch (e) { console.error(e); }
        finally { setLoadingCurrencies(false); }
        return [];
    };

    // -- Browser Back Button Handling --
    useEffect(() => {
        if (!isOpen) return;

        // When the modal opens, push a hash to the URL if it doesn't already have one
        if (window.location.hash !== '#account-modal') {
            window.history.pushState(null, '', window.location.pathname + window.location.search + '#account-modal');
        }
    }, [isOpen]);

    useEffect(() => {
        const handlePopState = () => {
            if (!isOpen) return;

            // If the hash is gone, the user clicked Back. Close the modal.
            if (window.location.hash !== '#account-modal') {
                // If submodals are open, close them first and restore the hash
                if (showCreateCompanyModal || showCreateCurrencyModal || activeAdvSearch) {
                    setShowCreateCompanyModal(false);
                    setShowCreateCurrencyModal(false);
                    setActiveAdvSearch(null);
                    window.history.pushState(null, '', window.location.pathname + window.location.search + '#account-modal');
                } else {
                    onClose();
                }
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [isOpen, showCreateCompanyModal, showCreateCurrencyModal, activeAdvSearch, onClose]);

    const handleModalClose = () => {
        // If the hash is ours, go back to remove it cleanly, which triggers popstate -> onClose()
        if (window.location.hash === '#account-modal') {
            window.history.back();
        } else {
            onClose();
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
        if (isOpen && !isEditing && companiesData.length > 0 && !formData.company && !sessionStorage.getItem("navigatingFromAccountModal")) {
            setFormData(prev => ({ ...prev, company: companiesData[0].id }));
        }
    }, [isOpen, companiesData, isEditing, formData.company]);

    const handleChange = (field, value) => setFormData((p) => ({ ...p, [field]: value }));

    // -- Form Submit --
    const handleSubmit = async () => {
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

        const isUUID = (v) => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

        let companyId = formData.company;
        if (companyId && !isUUID(companyId)) {
            const freshRes = await fetch(`${API_BASE_URL}/companies`, { headers: { Authorization: `Bearer ${token}` } });
            const freshCompanies = freshRes.ok ? await freshRes.json() : companiesData;
            const found = freshCompanies.find(c => c.company_name === companyId);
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
                const found = currenciesData.find(c => c.id === v);
                currencyValue = found?.currency_name ?? undefined;
            } else {
                currencyValue = v;
            }
        }

        let parentId = formData.parent_account || null;
        if (parentId && !isUUID(parentId)) {
            const found = parentAccountsData.find(a => a.account_name === parentId);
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
            tax_rate: formData.account_type === "Tax" && formData.tax_rate !== "" ? parseFloat(formData.tax_rate) : null,
            balance_must_be: formData.balance_must_be || null,
        };

        try {
            const url = isEditing ? `${API_BASE_URL}/accounts/${initialData.id}` : `${API_BASE_URL}/accounts/`;
            const method = isEditing ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                const newAccount = await res.json();
                sessionStorage.removeItem("accountModalFormData");
                sessionStorage.removeItem("navigatingFromAccountModal");
                setSuccess(isEditing ? "Account updated successfully!" : "Account created successfully!");
                setTimeout(() => { 
                    if (!isMounted.current) return;
                    if (onSuccess) onSuccess(newAccount); 
                    if (location.state && location.state.returnUrl) {
                        navigate(location.state.returnUrl, { state: { returnTo: location.state.returnTo, newAccount: newAccount.account_name || newAccount.name } });
                    } else if (onClose) {
                        handleModalClose(); 
                    }
                }, 1500);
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
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
                .ac-overlay { position: fixed; top: 64px; left: 0; right: 0; bottom: 0; background: #f5f4fb; display: flex; align-items: stretch; justify-content: center; z-index: 1000; }
                .ac-modal { background: #f5f4fb; width: 100%; height: 100%; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; overflow: hidden; }
                .ac-header { padding: 20px 40px; border-bottom: 1px solid #e4e2f0; background: #fff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
                .ac-header-left { display: flex; align-items: center; gap: 14px; }
                .ac-header-icon { width: 36px; height: 36px; border-radius: 10px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; }
                .ac-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 600; color: #1c1b2e; margin: 0; }
                .ac-subtitle { font-size: 12px; color: #9b98b8; margin-left: 8px; }
                .ac-close { width: 34px; height: 34px; border-radius: 8px; background: #f5f4fb; border: 1px solid #e4e2f0; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 20px; color: #7a788e; transition: all 0.15s; }
                .ac-close:hover { background: #edeaf8; color: #1c1b2e; border-color: #c0bde0; }
                .ac-body { flex: 1; overflow-y: auto; overflow-x: visible; padding: 32px 40px; position: relative; }
                .ac-body::-webkit-scrollbar { width: 6px; }
                .ac-body::-webkit-scrollbar-thumb { background: #d0cde8; border-radius: 10px; }
                .ac-section { background: #fff; border: 1px solid #e4e2f0; border-radius: 16px; overflow: visible; margin-bottom: 24px; }
                .ac-section-header { display: flex; align-items: center; gap: 12px; padding: 16px 24px; border-bottom: 1px solid #f0eef8; background: #fefefe; }
                .ac-section-num { width: 28px; height: 28px; border-radius: 8px; background: #0e8a66; color: #fff; font-family: 'Sora', sans-serif; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
                .ac-section-title { font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 600; color: #1c1b2e; text-transform: uppercase; letter-spacing: 0.5px; }
                .ac-section-body { padding: 24px; overflow: visible; }
                .ac-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; overflow: visible; }
                .ac-grid-full { grid-column: span 2; }
                .ac-group { display: flex; flex-direction: column; gap: 8px; overflow: visible; position: relative; }
                .ac-label { font-size: 12px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
                .ac-label-req::after { content: ' *'; color: #ef4444; }
                .ac-input, .ac-select { height: 46px; padding: 0 18px; border: 1.5px solid #e2e8f0; border-radius: 12px; font-size: 15px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #fff; outline: none; transition: all 0.2s; width: 100%; box-sizing: border-box; }
                .ac-input:focus, .ac-select:focus { border-color: #0e8a66; box-shadow: 0 0 0 3px rgba(14,138,102,0.1); }
                .ac-input:disabled { background: #f8fafc; color: #94a3b8; cursor: not-allowed; }
                .ac-checkbox { display: flex; align-items: center; gap: 12px; cursor: pointer; padding: 12px 16px; border: 1.5px solid #e2e8f0; border-radius: 10px; background: #faf9fd; transition: all 0.15s; }
                .ac-checkbox:hover { background: #f5f4fb; border-color: #c0bde0; }
                .ac-checkbox input { width: 18px; height: 18px; accent-color: #0e8a66; cursor: pointer; }
                .ac-checkbox span { font-size: 13px; font-weight: 500; color: #2d2a44; }
                .ac-dropdown-item { padding: 12px 18px; cursor: pointer; font-size: 14px; border-bottom: 1px solid #f1f5f9; transition: all 0.15s; }
                .ac-dropdown-item:hover { background: #f8fafc; color: #0e8a66; }
                .ac-alert { padding: 12px 18px; border-radius: 12px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; font-size: 13px; }
                .ac-alert-error { background: #fef2f2; color: #991b1b; border-left: 4px solid #ef4444; }
                .ac-alert-success { background: #e0f2e9; color: #0a6b50; border-left: 4px solid #0e8a66; }
                .ac-footer { padding: 16px 40px; border-top: 1px solid #e2e8f0; background: #fff; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0; }
                .ac-footer-hint { font-size: 14px; color: #64748b; font-weight: 500; }
                .ac-footer-hint span { color: #ef4444; }
                .ac-footer-actions { display: flex; gap: 14px; }
                .ac-btn { height: 46px; padding: 0 32px; border-radius: 12px; font-size: 15px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; font-family: 'DM Sans', sans-serif; border: none; }
                .ac-btn-secondary { background: #fff; border: 1.5px solid #e2e8f0; color: #475569; }
                .ac-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
                .ac-btn-primary { background: #099268; color: #fff; font-family: 'Sora', sans-serif; box-shadow: 0 4px 12px rgba(9, 146, 104, 0.25); }
                .ac-btn-primary:hover:not(:disabled) { background: #087f5b; transform: translateY(-1px); }
                .ac-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
                .ac-spinner { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: acspin 0.6s linear infinite; }
                @keyframes acspin { to { transform: rotate(360deg); } }
                .ac-suboverlay { position: fixed; inset: 0; background: rgba(15,14,30,0.5); display: flex; align-items: center; justify-content: center; z-index: 1100; backdrop-filter: blur(4px); }
                @media (max-width: 768px) {
                    .ac-header, .ac-body, .ac-footer { padding-left: 20px; padding-right: 20px; }
                    .ac-grid { grid-template-columns: 1fr; }
                    .ac-grid-full { grid-column: span 1; }
                    .ac-footer { flex-direction: column-reverse; }
                    .ac-footer-actions { width: 100%; }
                    .ac-btn { flex: 1; justify-content: center; }
                }
            `}</style>

            <div className="ac-overlay">
                <div className="ac-modal">
                    {/* Header */}
                    <div className="ac-header">
                        <div className="ac-header-left">
                            <div className="ac-header-icon"><Building2 size={18} color="#fff" /></div>
                            <h2 className="ac-title">
                                {isEditing ? "Edit Account" : "New Account"}
                                <span className="ac-subtitle">
                                    — {isEditing ? "Modify account details" : "Create a chart of account entry"}
                                </span>
                            </h2>
                        </div>
                        <button className="ac-close" onClick={handleModalClose}>—</button>
                    </div>

                    {/* body */}
                    <div className="ac-body">
                        {error && <div className="ac-alert ac-alert-error"> <AlertCircle size={16} /> {error} <button onClick={() => setError("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", fontSize: 18 }}>—</button></div>}
                        {success && <div className="ac-alert ac-alert-success"><CheckCircle2 size={16} /> {success} <button onClick={() => setSuccess("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", fontSize: 18 }}>—</button></div>}

                        {/* Section 1: Basic Info */}
                        <div className="ac-section">
                            <div className="ac-section-header">
                                <div className="ac-section-num">1</div>
                                <div className="ac-section-title">Basic Information</div>
                            </div>
                            <div className="ac-section-body">
                                <div className="ac-grid">
                                    <div className="ac-group">
                                        <label className="ac-checkbox">
                                            <input
                                                type="checkbox"
                                                checked={(!formData.parent_account || formData.parent_account === "") ? true : formData.is_group}
                                                onChange={(e) => {
                                                    if (formData.parent_account && formData.parent_account !== "") {
                                                        handleChange("is_group", e.target.checked);
                                                    }
                                                }}
                                                disabled={!formData.parent_account || formData.parent_account === ""}
                                            />
                                            <span>
                                                Is Group (can have child accounts)
                                                {(!formData.parent_account || formData.parent_account === "") && (
                                                    <span style={{ fontSize: "11px", color: "#0e8a66", marginLeft: "8px" }}>
                                                        (Required for root accounts - auto-enabled)
                                                    </span>
                                                )}
                                            </span>
                                        </label>
                                    </div>
                                    <div className="ac-group">
                                        <label className="ac-checkbox">
                                            <input type="checkbox" checked={formData.disabled} onChange={(e) => handleChange("disabled", e.target.checked)} />
                                            <span>Disable Account</span>
                                        </label>
                                    </div>

                                    <div className="ac-group">
                                        <label className="ac-label ac-label-req">Account Name</label>
                                        <input type="text" className="ac-input" value={formData.account_name} onChange={(e) => handleChange("account_name", e.target.value)} placeholder="e.g., Cash, Bank, Tax Payable" />
                                    </div>

                                    <div className="ac-group">
                                        <label className="ac-label">Account Number</label>
                                        <input type="text" className="ac-input" value={formData.account_number} onChange={(e) => handleChange("account_number", e.target.value)} placeholder="e.g., 1010, 2100" />
                                    </div>

                                    <SearchableSelect
                                        options={companyNames}
                                        value={companyDisplay}
                                        onChange={(val) => handleChange("company", getCompanyIdFromName(val) || val)}
                                        placeholder="Select company..."
                                        entityName="Company"
                                        loading={loadingCompanies}
                                        onCreateNew={() => setShowCreateCompanyModal(true)}
                                        onAdvancedSearch={() => { setAdvSearchOptions(companyNames); setActiveAdvSearch("company"); }}
                                        canNavigate={true}
                                        onNavigateToDetail={() => formData.company && handleNavigateToDetail(`/company/${formData.company}`)}
                                        label="Company"
                                        required={true}
                                    />

                                    <SearchableSelect
                                        options={currencyNames}
                                        value={currencyDisplay}
                                        onChange={(val) => handleChange("account_currency", getCurrencyIdFromName(val) || val)}
                                        placeholder="Select currency..."
                                        entityName="Currency"
                                        loading={loadingCurrencies}
                                        onCreateNew={() => setShowCreateCurrencyModal(true)}
                                        onAdvancedSearch={() => { setAdvSearchOptions(currencyNames); setActiveAdvSearch("currency"); }}
                                        canNavigate={true}
                                        onNavigateToDetail={() => formData.account_currency && handleNavigateToDetail(`/currencies/${formData.account_currency}`)}
                                        label="Currency"
                                    />

                                    <div className="ac-grid-full">
                                        <SearchableSelect
                                            options={parentAccountNames}
                                            value={parentDisplay}
                                            onChange={(val) => handleChange("parent_account", getParentAccountIdFromName(val) || val)}
                                            placeholder="Select parent account (leave blank for root)..."
                                            entityName="Account"
                                            loading={loadingAccounts}
                                            onAdvancedSearch={() => { setAdvSearchOptions(parentAccountNames); setActiveAdvSearch("parent_account"); }}
                                            canNavigate={true}
                                            onNavigateToDetail={() => formData.parent_account && handleNavigateToDetail(`/accounts/${formData.parent_account}`)}
                                            label="Parent Account"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Accounting Details */}
                        <div className="ac-section">
                            <div className="ac-section-header">
                                <div className="ac-section-num">2</div>
                                <div className="ac-section-title"> {getDoctypeAlias('Accounting')} Details </div>
                            </div>
                            <div className="ac-section-body">
                                <div className="ac-grid">
                                    <div className="ac-group">
                                        <label className="ac-label">Account Type</label>
                                        <select className="ac-select" value={formData.account_type} onChange={(e) => handleChange("account_type", e.target.value)}>
                                            <option value="">— Select Account Type —</option>
                                            {ACCOUNT_TYPE_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                                        </select>
                                    </div>

                                    <div className="ac-group">
                                        <label className="ac-label">
                                            Tax Rate (%) {formData.account_type !== "Tax" && <span style={{ fontSize: 10, color: "#94a3b8", marginLeft: 6, textTransform: "none" }}>applicable when Account Type = Tax</span>}
                                        </label>
                                        <input
                                            type="number"
                                            className="ac-input"
                                            value={formData.tax_rate}
                                            onChange={(e) => handleChange("tax_rate", e.target.value)}
                                            placeholder="e.g., 18"
                                            step="0.01"
                                            disabled={formData.account_type !== "Tax"}
                                            style={formData.account_type !== "Tax" ? { opacity: 0.5 } : {}}
                                        />
                                    </div>

                                    <div className="ac-group">
                                        <label className="ac-label">Balance Must Be</label>
                                        <select className="ac-select" value={formData.balance_must_be} onChange={(e) => handleChange("balance_must_be", e.target.value)}>
                                            <option value="">— No Restriction —</option>
                                            <option value="Debit">Debit</option>
                                            <option value="Credit">Credit</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="ac-footer">
                        <div className="ac-footer-hint">Fields marked <span>*</span> are required</div>
                        <div className="ac-footer-actions">
                            <button className="ac-btn ac-btn-secondary" onClick={handleModalClose}>Cancel</button>
                            <button className="ac-btn ac-btn-primary" onClick={handleSubmit} disabled={saving}>
                                {saving ? <><div className="ac-spinner" /> Saving...</> : <><Save size={16} /> {isEditing ? "Update Account" : "Create Account"}</>}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Advanced Search Overlay */}
            {activeAdvSearch && (
                <AdvancedSearchModal
                    title={activeAdvSearch.replace(/_/g, " ")}
                    options={advSearchOptions}
                    onSelect={(val) => {
                        if (activeAdvSearch === "company") handleChange("company", getCompanyIdFromName(val) || val);
                        else if (activeAdvSearch === "parent_account") handleChange("parent_account", getParentAccountIdFromName(val) || val);
                        else if (activeAdvSearch === "currency") handleChange("account_currency", getCurrencyIdFromName(val) || val);
                        setActiveAdvSearch(null);
                    }}
                    onClose={() => setActiveAdvSearch(null)}
                />
            )}

            {/* Cascading Creation Modals */}
            {showCreateCompanyModal && (
                <div className="ac-suboverlay" onClick={() => setShowCreateCompanyModal(false)}>
                    <div onClick={(e) => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
                        <CompanyCreateModal
                            isOpen={showCreateCompanyModal}
                            onClose={() => setShowCreateCompanyModal(false)}
                            onSuccess={async (newCompany) => {
                                const updated = await fetchCompanies();
                                if (newCompany?.company_name) {
                                    const found = updated.find((c) => c.company_name === newCompany.company_name);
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
                            const found = updated.find((c) => c.currency_name === newCurrencyName);
                            if (found) handleChange("account_currency", found.id);
                        }
                        setShowCreateCurrencyModal(false);
                    }}
                />
            )}
        </>
    );
}


