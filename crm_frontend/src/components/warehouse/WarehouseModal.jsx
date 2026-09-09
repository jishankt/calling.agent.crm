import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import {
    X,
    Warehouse,
    Building2,
    Mail,
    Phone,
    MapPin,
    CheckCircle2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "../company/CompanyCreateModal";
import WarehouseTypeModal from "./WarehouseTypeModal";
import AccountModal from "../accounts/AccountModal";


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
    pin: ""
};

// SearchableSelect component - FIXED with proper modal handling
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
    required = false
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [dropdownStyle, setDropdownStyle] = useState({});
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);

    // Calculate position whenever dropdown opens
    useEffect(() => {
        if (isOpen && inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            setDropdownStyle({
                top: rect.bottom + window.scrollY + 4,
                left: rect.left + window.scrollX,
                width: rect.width,
                position: "fixed",
                zIndex: 99999,
            });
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
                setSearchTerm("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Recalculate on scroll/resize
    useEffect(() => {
        if (!isOpen) return;
        const handleScroll = () => {
            if (inputRef.current) {
                const rect = inputRef.current.getBoundingClientRect();
                setDropdownStyle({
                    top: rect.bottom + window.scrollY + 4,
                    left: rect.left + window.scrollX,
                    width: rect.width,
                    position: "fixed",
                    zIndex: 99999,
                });
            }
        };
        window.addEventListener("scroll", handleScroll, true);
        window.addEventListener("resize", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll, true);
            window.removeEventListener("resize", handleScroll);
        };
    }, [isOpen]);

    const displayValue = value || searchTerm;

    const filteredOptions = (options || []).filter(opt => {
        if (!opt) return false;
        return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
    });

    return (
        <div className="customer-group">
            {label && (
                <label className={`customer-label ${required ? "customer-label-required" : ""}`}>
                    {label}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div style={{ flex: 1, position: "relative" }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="customer-input"
                        value={displayValue}
                        onClick={() => !loading && setIsOpen(true)}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            onChange(e.target.value);
                            setIsOpen(true);
                        }}
                        placeholder={loading ? `Loading ${entityName}...` : placeholder}
                        disabled={loading}
                    />

                    {isOpen && !loading && (
                        <div
                            ref={dropdownRef}
                            className="dropdown-list"
                            style={dropdownStyle}
                        >
                            <input
                                type="text"
                                className="customer-input"
                                style={{
                                    margin: "8px",
                                    width: "calc(100% - 16px)",
                                    height: "36px",
                                    fontSize: "13px",
                                }}
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                            />
                            {filteredOptions.length > 0 ? (
                                filteredOptions.slice(0, 20).map((opt) => (
                                    <div
                                        key={opt}
                                        className="dropdown-item"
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
                                    className="dropdown-item"
                                    style={{ color: "#868e96", fontStyle: "italic" }}
                                >
                                    No results found
                                </div>
                            )}
                            <div style={{ borderTop: "1px solid #e2e8f0", margin: "4px 0" }} />
                            <div
                                className="dropdown-item"
                                style={{ color: "#099268", fontWeight: 600 }}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    onCreateNew?.();
                                    setIsOpen(false);
                                }}
                            >
                                + Create {getDoctypeAlias('New')} {entityName}
                            </div>
                            <div
                                className="dropdown-item"
                                style={{ color: "#099268", fontWeight: 600 }}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    onAdvancedSearch?.();
                                    setIsOpen(false);
                                }}
                            >
                                🔍 Advanced Search
                            </div>
                        </div>
                    )}
                </div>

                {canNavigate && onNavigateToDetail && value && (
                    <button
                        type="button"
                        onClick={onNavigateToDetail}
                        style={{
                            height: "46px",
                            width: "46px",
                            padding: "0",
                            border: "1.5px solid #e2e8f0",
                            borderRadius: "12px",
                            background: "#fff",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                        }}
                        title={`View ${entityName} details`}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="16" x2="12" y2="12" />
                            <line x1="12" y1="8" x2="12.01" y2="8" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
}

function AdvancedSearchModal({ title, options, onSelect, onClose }) {
    const [pattern, setPattern] = useState("");

    const filtered = (options || []).filter(opt => {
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
            <div onClick={e => e.stopPropagation()} style={{
                background: "white", borderRadius: 20, width: 600,
                maxWidth: "90vw", maxHeight: "80vh", overflow: "hidden",
                display: "flex", flexDirection: "column",
                boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
            }}>
                <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "20px 24px", borderBottom: "1px solid #e2e8f0"
                }}>
                    <h4 style={{ margin: 0, fontFamily: "Sora, sans-serif", fontSize: 18, fontWeight: 600 }}>
                        Advanced Search — {title}
                    </h4>
                    <button onClick={onClose} style={{
                        background: "none", border: "none",
                        fontSize: 24, cursor: "pointer", color: "#64748b",
                        padding: "4px 8px", borderRadius: "8px", transition: "all 0.15s"
                    }}>
                        —
                    </button>
                </div>
                <div style={{ padding: 24, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <div style={{ marginBottom: 16 }}>
                        <label style={{
                            fontSize: 12, fontWeight: 600, color: "#475569",
                            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8
                        }}>
                            Search Pattern (use % for wildcard)
                        </label>
                        <input
                            autoFocus
                            type="text"
                            className="customer-input"
                            value={pattern}
                            onChange={e => setPattern(e.target.value)}
                            placeholder="Examples: Tech%, %Corp, %Solutions%"
                        />
                        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
                            Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
                        </div>
                    </div>
                    <div style={{
                        flex: 1, overflowY: "auto", border: "1px solid #e2e8f0",
                        borderRadius: 12, marginBottom: 16, padding: "4px"
                    }}>
                        {filtered.length > 0 ? filtered.map(opt => (
                            <div key={opt} onClick={() => { onSelect(opt); onClose(); }}
                                style={{
                                    padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                                    fontSize: 14, transition: "background 0.15s"
                                }}>
                                {opt}
                            </div>
                        )) : (
                            <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
                                No results found
                            </div>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                        <button onClick={onClose} className="wh-btn wh-btn-secondary">Cancel</button>
                        <button onClick={onClose} className="wh-btn wh-btn-primary">Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function WarehouseModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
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
    const [showCreateWarehouseTypeModal, setShowCreateWarehouseTypeModal] = useState(false);
    const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    const currentPathRef = useRef(window.location.pathname + window.location.search);

    const saveModalState = () => {
        sessionStorage.setItem('warehouseModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('navigatingFromWarehouseModal', 'true');
    };

    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem('warehouseModalFormData');
        const navigatingBack = sessionStorage.getItem('navigatingFromWarehouseModal') === 'true';

        if (navigatingBack && savedFormData) {
            try {
                setFormData(JSON.parse(savedFormData));
                sessionStorage.removeItem('navigatingFromWarehouseModal');
                sessionStorage.removeItem('warehouseModalFormData');
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    // Handle return from detail page
    useEffect(() => {
        const shouldReturn = sessionStorage.getItem('returnToWarehouseModal');
        const savedFormData = sessionStorage.getItem('warehouseModalFormData');
        
        if (shouldReturn === 'true' && savedFormData && isOpen) {
            try {
                setFormData(JSON.parse(savedFormData));
                sessionStorage.removeItem('returnToWarehouseModal');
                sessionStorage.removeItem('warehouseModalFormData');
                // Refresh reference data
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
        sessionStorage.setItem('returnToWarehouseModal', 'true');
        navigate(path);
    };

    // Browser back button handling
    const isSubmodalOpen = showCreateCompanyModal || showCreateWarehouseTypeModal || showCreateAccountModal || !!activeAdvSearch;

    useEffect(() => {
        if (!isOpen) return;

        if (!window.history.state?.modal === 'warehouse') {
            window.history.pushState({ modal: 'warehouse' }, '', window.location.href);
            currentPathRef.current = window.location.pathname + window.location.search;
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        if (isSubmodalOpen) {
            window.history.pushState({ modal: 'warehouse', submodal: true }, '', window.location.href);
        }
    }, [isSubmodalOpen, isOpen]);

    useEffect(() => {
        const handlePopState = (event) => {
            if (!isOpen) return;

            if (showCreateCompanyModal || showCreateWarehouseTypeModal || showCreateAccountModal || activeAdvSearch) {
                setShowCreateCompanyModal(false);
                setShowCreateWarehouseTypeModal(false);
                setShowCreateAccountModal(false);
                setActiveAdvSearch(null);
                window.history.replaceState({ modal: 'warehouse' }, '', currentPathRef.current);
                event.preventDefault();
            } else {
                onClose();
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [isOpen, showCreateCompanyModal, showCreateWarehouseTypeModal, showCreateAccountModal, activeAdvSearch, onClose]);

    useEffect(() => {
        if (isOpen) {
            const restored = restoreModalState();
            if (!restored) {
                if (initialData) {
                    setFormData({ ...INITIAL_FORM, ...initialData });
                } else {
                    setFormData(INITIAL_FORM);
                }
            }
            // Always fetch reference data
            fetchCompanies();
            fetchWarehouseTypes();
            fetchWarehouses();
            fetchAccounts();
        }
    }, [isOpen, initialData]);

    const fetchCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCompaniesData(data);
                setCompanies(data.map(c => c.company_name));
                return data;
            }
        } catch (e) { console.error(e); }
        return [];
    };

    const fetchWarehouseTypes = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouse-types`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehouseTypesData(data);
                setWarehouseTypes(data.map(wt => wt.warehouse_type_name));
                return data;
            }
        } catch (e) { console.error(e); }
        return [];
    };

    const fetchWarehouses = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=1000`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehousesData(data);
                setWarehouses(data.map(w => w.warehouse_name));
                return data;
            }
        } catch (e) { console.error(e); }
        return [];
    };

    const fetchAccounts = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/accounts?limit=1000`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setAccountsData(data);
                setAccounts(data.map(a => a.account_name));
                return data;
            }
        } catch (e) { console.error(e); }
        return [];
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAdvancedSearch = (field) => {
        let options = [];
        switch (field) {
            case 'company':
                options = companies;
                break;
            case 'warehouse_type':
                options = warehouseTypes;
                break;
            case 'parent_warehouse':
            case 'default_in_transit_warehouse':
                options = warehouses;
                break;
            case 'account':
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
        const found = companiesData.find(c => c.id === id);
        return found?.company_name || id;
    };

    const getCompanyId = (name) => {
        if (!name) return "";
        const found = companiesData.find(c => c.company_name === name);
        return found?.id || name;
    };

    const getParentWarehouseName = (id) => {
        if (!id) return "";
        const found = warehousesData.find(w => w.id === id);
        return found?.warehouse_name || id;
    };

    const getParentWarehouseId = (name) => {
        if (!name) return "";
        const found = warehousesData.find(w => w.warehouse_name === name);
        return found?.id || name;
    };

    const getWarehouseTypeName = (id) => {
        if (!id) return "";
        const found = warehouseTypesData.find(wt => wt.id === id);
        return found?.warehouse_type_name || id;
    };

    const getWarehouseTypeId = (name) => {
        if (!name) return "";
        const found = warehouseTypesData.find(wt => wt.warehouse_type_name === name);
        return found?.id || name;
    };

    const getAccountName = (id) => {
        if (!id) return "";
        const found = accountsData.find(a => a.id === id);
        return found?.account_name || id;
    };

    const getAccountId = (name) => {
        if (!name) return "";
        const found = accountsData.find(a => a.account_name === name);
        return found?.id || name;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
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
            default_in_transit_warehouse: formData.default_in_transit_warehouse || null,
            email_id: formData.email_id || null,
            phone_no: formData.phone_no || null,
            mobile_no: formData.mobile_no || null,
            address_line_1: formData.address_line_1 || null,
            address_line_2: formData.address_line_2 || null,
            city: formData.city || null,
            state: formData.state || null,
            pin: formData.pin || null
        };

        try {
            const url = isEditing
                ? `${API_BASE_URL}/warehouses/${initialData.id}`
                : `${API_BASE_URL}/warehouses`;
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                sessionStorage.removeItem('warehouseModalFormData');
                sessionStorage.removeItem('navigatingFromWarehouseModal');
                sessionStorage.removeItem('returnToWarehouseModal');
                
                if (!isEditing) {
                    sessionStorage.setItem('newlyCreatedWarehouse', payload.warehouse_name);
                }

                onSubmit(await response.json());
                if (!isEditing) setFormData(INITIAL_FORM);
                onClose();
            } else {
                const err = await response.json();
                alert(err.detail || "Error saving warehouse");
            }
        } catch (error) {
            console.error(error);
            alert("Error saving warehouse");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

                .wh-overlay {
                    position: fixed;
                    top: 64px; left: 0; right: 0; bottom: 0;
                    background: #f5f4fb;
                    display: flex;
                    align-items: stretch;
                    justify-content: center;
                    z-index: 1000;
                    padding: 0;
                }

                .wh-modal {
                    background: #f5f4fb;
                    width: 100%;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    border-radius: 0;
                    font-family: 'DM Sans', sans-serif;
                    overflow: hidden;
                }

                .wh-header {
                    padding: 20px 40px;
                    border-bottom: 1px solid #e4e2f0;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-shrink: 0;
                }

                .wh-header-left {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                }

                .wh-header-icon {
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    background: linear-gradient(135deg, #099268, #087f5b);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .wh-header-icon svg {
                    width: 18px;
                    height: 18px;
                    stroke: #fff;
                    stroke-width: 2;
                }

                .wh-title {
                    font-family: 'Sora', sans-serif;
                    font-size: 18px;
                    font-weight: 600;
                    color: #1c1b2e;
                    margin: 0;
                }

                .wh-subtitle {
                    font-size: 12px;
                    color: #9b98b8;
                    margin-left: 8px;
                    font-weight: 400;
                }

                .wh-close {
                    width: 34px;
                    height: 34px;
                    border-radius: 8px;
                    background: #f5f4fb;
                    border: 1px solid #e4e2f0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    font-size: 20px;
                    color: #7a788e;
                    transition: all 0.15s;
                }

                .wh-close:hover {
                    background: #edeaf8;
                    color: #1c1b2e;
                    border-color: #c0bde0;
                }

                .wh-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 32px 40px;
                    scroll-behavior: smooth;
                }

                .wh-body::-webkit-scrollbar {
                    width: 6px;
                }
                .wh-body::-webkit-scrollbar-thumb {
                    background: #d0cde8;
                    border-radius: 10px;
                }

                .wh-section {
                    background: #fff;
                    border: 1px solid #e4e2f0;
                    border-radius: 16px;
                    overflow: visible;
                    margin-bottom: 24px;
                }

                .wh-section-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 16px 24px;
                    border-bottom: 1px solid #f0eef8;
                    background: #fefefe;
                }

                .wh-section-number {
                    width: 28px;
                    height: 28px;
                    border-radius: 8px;
                    background: #099268;
                    color: #fff;
                    font-family: 'Sora', sans-serif;
                    font-size: 12px;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .wh-section-title {
                    font-family: 'Sora', sans-serif;
                    font-size: 13px;
                    font-weight: 600;
                    color: #1c1b2e;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .wh-section-body {
                    padding: 24px;
                    overflow: visible;
                }

                .wh-grid-2col {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 32px;
                }

                .wh-grid-3col {
                    display: grid;
                    grid-template-columns: 1fr 1fr 1fr;
                    gap: 24px;
                }

                .customer-group {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    overflow: visible;
                    position: relative;
                }

                .customer-label {
                    font-size: 12px;
                    font-weight: 700;
                    color: #475569;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .customer-label-required::after {
                    content: ' *';
                    color: #ef4444;
                }

                .customer-input {
                    height: 46px;
                    padding: 0 18px;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 12px;
                    font-size: 15px;
                    font-family: 'DM Sans', sans-serif;
                    color: #1e293b;
                    background: #fff;
                    outline: none;
                    transition: all 0.2s;
                    width: 100%;
                }

                .customer-input:focus {
                    border-color: #099268;
                    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
                }

                .customer-checkbox {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                    padding: 6px 0;
                }

                .customer-checkbox input {
                    width: 18px;
                    height: 18px;
                    accent-color: #099268;
                    cursor: pointer;
                }

                .customer-checkbox span {
                    font-size: 13px;
                    font-weight: 500;
                    color: #2d2a44;
                }

                .dropdown-list {
                    position: fixed !important;
                    z-index: 99999 !important;
                    background: #ffffff;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 12px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                    max-height: 280px;
                    overflow-y: auto;
                    min-width: 200px;
                }

                .dropdown-item {
                    padding: 12px 18px;
                    cursor: pointer;
                    font-size: 14px;
                    border-bottom: 1px solid #f1f5f9;
                    transition: all 0.15s;
                }

                .dropdown-item:hover {
                    background: #f8fafc;
                    color: #099268;
                }

                .sub-modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(15, 14, 30, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1100;
                    backdrop-filter: blur(4px);
                }

                .wh-footer {
                    padding: 16px 40px;
                    border-top: 1px solid #e2e8f0;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 12px;
                    flex-shrink: 0;
                }

                .wh-btn {
                    height: 46px;
                    padding: 0 32px;
                    border-radius: 12px;
                    font-size: 15px;
                    font-weight: 600;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.2s;
                    font-family: 'DM Sans', sans-serif;
                    border: none;
                }

                .wh-btn-secondary {
                    background: #fff;
                    border: 1.5px solid #e2e8f0;
                    color: #475569;
                }

                .wh-btn-secondary:hover {
                    background: #f8fafc;
                    border-color: #94a3b8;
                }

                .wh-btn-primary {
                    background: #099268;
                    color: #fff;
                    font-family: 'Sora', sans-serif;
                    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.25);
                }

                .wh-btn-primary:hover:not(:disabled) {
                    background: #087f5b;
                    transform: translateY(-1px);
                }

                .wh-btn-primary:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .wh-spinner {
                    width: 18px;
                    height: 18px;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: spin 0.6s linear infinite;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 768px) {
                    .wh-header {
                        padding: 16px 20px;
                    }
                    .wh-body {
                        padding: 16px 20px;
                    }
                    .wh-grid-2col, .wh-grid-3col {
                        grid-template-columns: 1fr;
                    }
                    .wh-footer {
                        padding: 16px 20px;
                        flex-direction: column-reverse;
                    }
                    .wh-btn {
                        width: 100%;
                        justify-content: center;
                    }
                }
            `}</style>

            <div className="wh-overlay">
                <div className="wh-modal">
                    <div className="wh-header">
                        <div className="wh-header-left">
                            <div className="wh-header-icon">
                                <Warehouse size={18} />
                            </div>
                            <h2 className="wh-title">
                                {isEditing ? `Edit ${getDoctypeAlias('Warehouse')}` : "New Warehouse"}
                                <span className="wh-subtitle">— {isEditing ? "Modify warehouse details" : "Create warehouse location"}</span>
                            </h2>
                        </div>
                        <button className="wh-close" onClick={onClose}>—</button>
                    </div>

                    <div className="wh-body">
                        {/* Basic Information */}
                        <div className="wh-section">
                            <div className="wh-section-header">
                                <div className="wh-section-number">1</div>
                                <div className="wh-section-title">Basic Information</div>
                            </div>
                            <div className="wh-section-body">
                                <div className="wh-grid-2col">
                                    <div className="customer-group">
                                        <label className="customer-label customer-label-required">Warehouse Name</label>
                                        <input
                                            type="text"
                                            className="customer-input"
                                            value={formData.warehouse_name || ''}
                                            onChange={e => handleChange("warehouse_name", e.target.value)}
                                            placeholder="e.g., Main Warehouse, Cold Storage"
                                        />
                                    </div>
                                    <SearchableSelect
                                        options={companies}
                                        value={getCompanyName(formData.company)}
                                        onChange={(val) => {
                                            handleChange("company", getCompanyId(val));
                                        }}
                                        placeholder="Select company..."
                                        entityName="Company"
                                        onCreateNew={() => {
                                            saveModalState();
                                            setShowCreateCompanyModal(true);
                                        }}
                                        onAdvancedSearch={() => handleAdvancedSearch('company')}
                                        canNavigate={true}
                                        onNavigateToDetail={() => {
                                            if (formData.company && companiesData.length > 0) {
                                                handleNavigateToDetail(`/companies/${formData.company}`);
                                            }
                                        }}
                                        label="Company"
                                        required={true}
                                    />
                                </div>
                                <div className="wh-grid-3col" style={{ marginTop: '16px' }}>
                                    <label className="customer-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_group}
                                            onChange={e => handleChange("is_group", e.target.checked)}
                                        />
                                        <span>Is Group Warehouse</span>
                                    </label>
                                    <label className="customer-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.disabled}
                                            onChange={e => handleChange("disabled", e.target.checked)}
                                        />
                                        <span>Disabled</span>
                                    </label>
                                    <label className="customer-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_rejected_warehouse}
                                            onChange={e => handleChange("is_rejected_warehouse", e.target.checked)}
                                        />
                                        <span>Is Rejected Warehouse</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Classification */}
                        <div className="wh-section">
                            <div className="wh-section-header">
                                <div className="wh-section-number">2</div>
                                <div className="wh-section-title">Classification</div>
                            </div>
                            <div className="wh-section-body">
                                <div className="wh-grid-2col">
                                    <SearchableSelect
                                        options={warehouseTypes}
                                        value={getWarehouseTypeName(formData.warehouse_type)}
                                        onChange={(val) => {
                                            handleChange("warehouse_type", getWarehouseTypeId(val));
                                        }}
                                        placeholder="Select warehouse type..."
                                        entityName="Warehouse Type"
                                        onCreateNew={() => {
                                            saveModalState();
                                            setShowCreateWarehouseTypeModal(true);
                                        }}
                                        onAdvancedSearch={() => handleAdvancedSearch('warehouse_type')}
                                        canNavigate={true}
                                        onNavigateToDetail={() => {
                                            if (formData.warehouse_type && warehouseTypesData.length > 0) {
                                                handleNavigateToDetail(`/warehouse-types/${formData.warehouse_type}`);
                                            }
                                        }}
                                        label="Warehouse Type"
                                    />
                                    <SearchableSelect
                                        options={warehouses}
                                        value={getParentWarehouseName(formData.parent_warehouse)}
                                        onChange={(val) => {
                                            handleChange("parent_warehouse", getParentWarehouseId(val));
                                        }}
                                        placeholder="Select parent warehouse..."
                                        entityName="Parent Warehouse"
                                        onAdvancedSearch={() => handleAdvancedSearch('parent_warehouse')}
                                        canNavigate={true}
                                        onNavigateToDetail={() => {
                                            if (formData.parent_warehouse && warehousesData.length > 0) {
                                                handleNavigateToDetail(`/warehouses/${formData.parent_warehouse}`);
                                            }
                                        }}
                                        label="Parent Warehouse"
                                    />
                                    <SearchableSelect
                                        options={warehouses}
                                        value={getParentWarehouseName(formData.default_in_transit_warehouse)}
                                        onChange={(val) => {
                                            handleChange("default_in_transit_warehouse", getParentWarehouseId(val));
                                        }}
                                        placeholder="Select in-transit warehouse..."
                                        entityName="In-Transit Warehouse"
                                        onAdvancedSearch={() => handleAdvancedSearch('default_in_transit_warehouse')}
                                        canNavigate={true}
                                        onNavigateToDetail={() => {
                                            if (formData.default_in_transit_warehouse && warehousesData.length > 0) {
                                                handleNavigateToDetail(`/warehouses/${formData.default_in_transit_warehouse}`);
                                            }
                                        }}
                                        label="Default In-Transit Warehouse"
                                    />
                                    <SearchableSelect
                                        options={accounts}
                                        value={getAccountName(formData.account)}
                                        onChange={(val) => {
                                            handleChange("account", getAccountId(val));
                                        }}
                                        placeholder="Select account..."
                                        entityName="Account"
                                        onCreateNew={() => {
                                            saveModalState();
                                            setShowCreateAccountModal(true);
                                        }}
                                        onAdvancedSearch={() => handleAdvancedSearch('account')}
                                        canNavigate={true}
                                        onNavigateToDetail={() => {
                                            if (formData.account && accountsData.length > 0) {
                                                handleNavigateToDetail(`/accounts/${formData.account}`);
                                            }
                                        }}
                                        label="Account"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="wh-section">
                            <div className="wh-section-header">
                                <div className="wh-section-number">3</div>
                                <div className="wh-section-title">Contact Information</div>
                            </div>
                            <div className="wh-section-body">
                                <div className="wh-grid-2col">
                                    <div className="customer-group">
                                        <label className="customer-label">Email ID</label>
                                        <input
                                            type="email"
                                            className="customer-input"
                                            value={formData.email_id || ''}
                                            onChange={e => handleChange("email_id", e.target.value)}
                                            placeholder="warehouse@company.com"
                                        />
                                    </div>
                                    <div className="customer-group">
                                        <label className="customer-label">Phone No</label>
                                        <input
                                            type="tel"
                                            className="customer-input"
                                            value={formData.phone_no || ''}
                                            onChange={e => handleChange("phone_no", e.target.value)}
                                            placeholder="Phone number"
                                        />
                                    </div>
                                    <div className="customer-group">
                                        <label className="customer-label">Mobile No</label>
                                        <input
                                            type="tel"
                                            className="customer-input"
                                            value={formData.mobile_no || ''}
                                            onChange={e => handleChange("mobile_no", e.target.value)}
                                            placeholder="Mobile number"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Address */}
                        <div className="wh-section">
                            <div className="wh-section-header">
                                <div className="wh-section-number">4</div>
                                <div className="wh-section-title">Address</div>
                            </div>
                            <div className="wh-section-body">
                                <div className="wh-grid-2col">
                                    <div className="customer-group">
                                        <label className="customer-label">Address Line 1</label>
                                        <input
                                            type="text"
                                            className="customer-input"
                                            value={formData.address_line_1 || ''}
                                            onChange={e => handleChange("address_line_1", e.target.value)}
                                            placeholder="Street address"
                                        />
                                    </div>
                                    <div className="customer-group">
                                        <label className="customer-label">Address Line 2</label>
                                        <input
                                            type="text"
                                            className="customer-input"
                                            value={formData.address_line_2 || ''}
                                            onChange={e => handleChange("address_line_2", e.target.value)}
                                            placeholder="Apartment, suite, etc."
                                        />
                                    </div>
                                    <div className="customer-group">
                                        <label className="customer-label">City</label>
                                        <input
                                            type="text"
                                            className="customer-input"
                                            value={formData.city || ''}
                                            onChange={e => handleChange("city", e.target.value)}
                                            placeholder="City"
                                        />
                                    </div>
                                    <div className="customer-group">
                                        <label className="customer-label">State</label>
                                        <input
                                            type="text"
                                            className="customer-input"
                                            value={formData.state || ''}
                                            onChange={e => handleChange("state", e.target.value)}
                                            placeholder="State"
                                        />
                                    </div>
                                    <div className="customer-group">
                                        <label className="customer-label">PIN Code</label>
                                        <input
                                            type="text"
                                            className="customer-input"
                                            value={formData.pin || ''}
                                            onChange={e => handleChange("pin", e.target.value)}
                                            placeholder="Postal code"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="wh-footer">
                        <button className="wh-btn wh-btn-secondary" onClick={onClose}>Cancel</button>
                        <button
                            className="wh-btn wh-btn-primary"
                            onClick={handleSubmit}
                            disabled={loading || !formData.warehouse_name || !formData.company}
                        >
                            {loading ? (
                                <>
                                    <div className="wh-spinner"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 size={16} />
                                    {isEditing ? "Update Warehouse" : "Create Warehouse"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Advanced Search Modal */}
            {activeAdvSearch && (
                <AdvancedSearchModal
                    title={activeAdvSearch.replace(/_/g, " ")}
                    options={advSearchOptions}
                    onSelect={(val) => {
                        if (activeAdvSearch === 'company') {
                            handleChange("company", getCompanyId(val));
                        } else if (activeAdvSearch === 'warehouse_type') {
                            handleChange("warehouse_type", getWarehouseTypeId(val));
                        } else if (activeAdvSearch === 'parent_warehouse' || activeAdvSearch === 'default_in_transit_warehouse') {
                            handleChange(activeAdvSearch, getParentWarehouseId(val));
                        } else if (activeAdvSearch === 'account') {
                            handleChange("account", getAccountId(val));
                        }
                        setActiveAdvSearch(null);
                    }}
                    onClose={() => setActiveAdvSearch(null)}
                />
            )}

            {/* Company Create Modal */}
            {showCreateCompanyModal && (
                <div className="sub-modal-overlay" onClick={() => setShowCreateCompanyModal(false)}>
                    <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
                        <CompanyCreateModal
                            isOpen={showCreateCompanyModal}
                            onClose={() => setShowCreateCompanyModal(false)}
                            onSuccess={async (newCompany) => {
                                await fetchCompanies();
                                if (newCompany?.company_name) {
                                    const found = companiesData.find(c => c.company_name === newCompany.company_name);
                                    if (found) {
                                        handleChange("company", found.id);
                                    }
                                }
                                setShowCreateCompanyModal(false);
                            }}
                            isEditing={false}
                        />
                    </div>
                </div>
            )}

            {/* Warehouse Type Create Modal */}
            {showCreateWarehouseTypeModal && (
                <WarehouseTypeModal
                    isOpen={showCreateWarehouseTypeModal}
                    onClose={() => setShowCreateWarehouseTypeModal(false)}
                    onSubmit={async (newWarehouseType) => {
                        await fetchWarehouseTypes();
                        if (newWarehouseType?.warehouse_type_name) {
                            const found = warehouseTypesData.find(wt => wt.warehouse_type_name === newWarehouseType.warehouse_type_name);
                            if (found) {
                                handleChange("warehouse_type", found.id);
                            }
                        }
                        setShowCreateWarehouseTypeModal(false);
                    }}
                    isEditing={false}
                />
            )}

            {/* Account Create Modal */}
            {showCreateAccountModal && (
                <div className="sub-modal-overlay" onClick={() => setShowCreateAccountModal(false)}>
                    <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 1000 }}>
                        <AccountModal
                            isOpen={showCreateAccountModal}
                            onClose={() => setShowCreateAccountModal(false)}
                            onSuccess={async (newAccount) => {
                                await fetchAccounts();
                                if (newAccount?.account_name) {
                                    const found = accountsData.find(a => a.account_name === newAccount.account_name);
                                    if (found) {
                                        handleChange("account", found.id);
                                    }
                                }
                                setShowCreateAccountModal(false);
                            }}
                            isEditing={false}
                        />
                    </div>
                </div>
            )}
        </>
    );
}


