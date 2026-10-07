import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import {
    X,
    Users,
    Folder,
    CreditCard,
    Building2,
    ShieldCheck,
    Plus,
    Trash2
} from "lucide-react";
import { API_BASE_URL } from "../../config";

import PriceListModal from "../priceList/PriceListModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import PaymentTermsTemplateModal from "../modeOfPayment/PaymentTermsTemplateModal";


const INITIAL_FORM = {
    group_name: "",
    parent_group_id: null,
    is_group: false,
    default_price_list: "",
    default_payment_terms: "",
    credit_limits: [{ company_id: "", credit_limit: 0, bypass_credit_limit_check: false }]
};

// Reusable SearchableSelect component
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
    valueKey = "id",
    displayKey = "name",
    showCreateNew = true
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [dropdownStyle, setDropdownStyle] = useState({});
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);

    const getDisplayValue = () => {
        if (searchTerm) return searchTerm;
        if (!value) return "";
        if (typeof value === 'number' && options.length > 0 && typeof options[0] === 'object') {
            const found = options.find(opt => opt[valueKey] === value);
            return found ? found[displayKey] : "";
        }
        return value;
    };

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

    const getFilteredOptions = () => {
        if (!searchTerm.trim()) return (options || []).slice(0, 20);
        return (options || []).filter(opt => {
            const optValue = typeof opt === 'object' ? opt[displayKey] : opt;
            return optValue?.toString().toLowerCase().includes(searchTerm.toLowerCase());
        }).slice(0, 20);
    };

    const handleSelect = (selected) => {
        if (typeof selected === 'object') {
            onChange(selected[valueKey], selected);
        } else {
            onChange(selected);
        }
        setIsOpen(false);
        setSearchTerm("");
    };

    const displayValue = getDisplayValue();
    const filteredOptions = getFilteredOptions();

    return (
        <div className="customer-group">
            {label && (
                <label className={`cg-label ${required ? "cg-label-required" : ""}`}>
                    {label}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div style={{ flex: 1, position: "relative" }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="cg-input"
                        value={displayValue}
                        onClick={() => !loading && setIsOpen(true)}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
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
                                filteredOptions.map((opt) => {
                                    const displayText = typeof opt === 'object' ? opt[displayKey] : opt;
                                    return (
                                        <div
                                            key={typeof opt === 'object' ? opt[valueKey] : opt}
                                            className="dropdown-item"
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                handleSelect(opt);
                                            }}
                                        >
                                            {displayText}
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic" }}>
                                    No results found
                                </div>
                            )}
                            <div style={{ borderTop: "1px solid #e2e8f0", margin: "4px 0" }} />
                            {showCreateNew && onCreateNew && (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "#099268", fontWeight: 600 }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onCreateNew();
                                        setIsOpen(false);
                                    }}
                                >
                                    + Create {getDoctypeAlias('New')} {entityName}
                                </div>
                            )}
                            {onAdvancedSearch && (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "#099268", fontWeight: 600 }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onAdvancedSearch();
                                        setIsOpen(false);
                                    }}
                                >
                                    🔍 Advanced Search
                                </div>
                            )}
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
                        title={`View ${value} details`}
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
                    }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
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
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                onMouseLeave={e => e.currentTarget.style.background = "white"}
                            >
                                {opt}
                            </div>
                        )) : (
                            <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
                                No results found
                            </div>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                        <button
                            onClick={onClose}
                            style={{
                                padding: "10px 24px",
                                borderRadius: "10px",
                                fontSize: "14px",
                                fontWeight: 600,
                                background: "white",
                                border: "1.5px solid #e2e8f0",
                                color: "#475569",
                                cursor: "pointer",
                                transition: "all 0.2s",
                                fontFamily: "'DM Sans', sans-serif"
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#94a3b8"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "white"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onClose}
                            style={{
                                padding: "10px 24px",
                                borderRadius: "10px",
                                fontSize: "14px",
                                fontWeight: 600,
                                background: "#099268",
                                color: "white",
                                border: "none",
                                cursor: "pointer",
                                transition: "all 0.2s",
                                fontFamily: "'DM Sans', sans-serif"
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#087f5b"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "#099268"; }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CustomerGroupModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [groups, setGroups] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [paymentTermsTemplates, setPaymentTermsTemplates] = useState([]);
    const navigate = useNavigate();
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);
    const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreatePaymentTermsModal, setShowCreatePaymentTermsModal] = useState(false);
    const [editingCompanyIndex, setEditingCompanyIndex] = useState(null);
    const [paymentTermsTemplateMap, setPaymentTermsTemplateMap] = useState({});

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    const currentPathRef = useRef(window.location.pathname + window.location.search);

    // Save modal state before navigation
    const saveModalState = () => {
        sessionStorage.setItem('customerGroupModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('customerGroupModalIsOpen', 'true');
        sessionStorage.setItem('navigatingFromCustomerGroupModal', 'true');
        sessionStorage.setItem('customerGroupModalPath', window.location.pathname);
    };

    // Restore modal state on return
    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem('customerGroupModalFormData');
        const navigatingBack = sessionStorage.getItem('navigatingFromCustomerGroupModal') === 'true';

        if (navigatingBack && savedFormData) {
            try {
                const parsedData = JSON.parse(savedFormData);
                if (!parsedData.credit_limits || parsedData.credit_limits.length === 0) {
                    parsedData.credit_limits = [{
                        company_id: "",
                        credit_limit: 0,
                        bypass_credit_limit_check: false
                    }];
                }
                setFormData(parsedData);
                sessionStorage.removeItem('navigatingFromCustomerGroupModal');
                sessionStorage.removeItem('customerGroupModalFormData');
                sessionStorage.removeItem('customerGroupModalIsOpen');
                sessionStorage.removeItem('customerGroupModalPath');
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    // Fetch all reference data
    const fetchGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setGroups(data);
            }
        } catch (e) { console.error(e); }
    };

    const fetchCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setCompanies(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchPriceLists = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setPriceLists(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchPaymentTermsTemplates = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/payment-terms-templates?is_active=true`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setPaymentTermsTemplates(data);
                // Also create a map for quick lookup by name
                const templateMap = {};
                data.forEach(template => {
                    templateMap[template.template_name] = template.id;
                });
                setPaymentTermsTemplateMap(templateMap);
            }
        } catch (e) { console.error(e); }
    };

    // Handle browser back button - close sub-modals first
    useEffect(() => {
        const handlePopState = (event) => {
            // Check if any sub-modal is open
            if (showCreatePriceListModal || showCreateCompanyModal || showCreatePaymentTermsModal || activeAdvSearch) {
                // Close all sub-modals
                setShowCreatePriceListModal(false);
                setShowCreateCompanyModal(false);
                setShowCreatePaymentTermsModal(false);
                setActiveAdvSearch(null);

                // Replace current history to remove the modal state
                window.history.replaceState(null, '', currentPathRef.current);
                event.preventDefault();
            } else if (isOpen) {
                // If main modal is open and no sub-modals, close it
                onClose();
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [showCreatePriceListModal, showCreateCompanyModal, showCreatePaymentTermsModal, activeAdvSearch, isOpen, onClose]);

    // Track when main modal opens/closes to manage history
    useEffect(() => {
        if (isOpen) {
            // Push state when modal opens
            const modalState = { modal: 'customerGroup' };
            window.history.pushState(modalState, '', window.location.href);
            currentPathRef.current = window.location.pathname + window.location.search;
        } else {
            // When modal closes, clean up any remaining modal states in URL
            const params = new URLSearchParams(window.location.search);
            if (params.has('modal')) {
                params.delete('modal');
                const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
                window.history.replaceState(null, '', newUrl);
            }
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) {
            const restored = restoreModalState();

            if (!restored) {
                if (initialData) {
                    setFormData({
                        ...initialData,
                        credit_limits: initialData.credit_limits?.length > 0
                            ? initialData.credit_limits
                            : [{ company_id: "", credit_limit: 0, bypass_credit_limit_check: false }]
                    });
                } else {
                    setFormData(INITIAL_FORM);
                }
            }

            fetchGroups();
            fetchCompanies();
            fetchPriceLists();
            fetchPaymentTermsTemplates();
        }
    }, [isOpen, initialData]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAdvancedSearch = (field) => {
        window.history.pushState({ modal: 'advSearch' }, '');
        let options = [];
        switch (field) {
            case 'default_price_list':
                options = priceLists.map(pl => pl.price_list_name);
                break;
            case 'default_payment_terms':
                options = paymentTermsTemplates.map(pt => pt.template_name);
                break;
            case 'parent_group_id':
                options = groups.filter(g => g.group_name !== "All Customer Groups").map(g => g.group_name);
                break;
            case 'company':
                options = companies.map(c => c.company_name);
                break;
            default:
                options = [];
        }
        setActiveAdvSearch(field);
        setAdvSearchOptions(options);
    };

    const handleParentGroupChange = (value, selectedGroup) => {
        if (typeof value === 'number') {
            setFormData(prev => ({ ...prev, parent_group_id: value }));
        } else if (selectedGroup) {
            setFormData(prev => ({ ...prev, parent_group_id: selectedGroup.id }));
        } else {
            const found = groups.find(g => g.group_name === value);
            setFormData(prev => ({ ...prev, parent_group_id: found?.id || null }));
        }
    };

    const handlePaymentTermsChange = (value, selectedTerm) => {
        if (typeof value === 'object') {
            setFormData(prev => ({ ...prev, default_payment_terms: value.template_name }));
        } else {
            setFormData(prev => ({ ...prev, default_payment_terms: value }));
        }
    };

    const handleCreditLimitChange = (index, field, value) => {
        const updated = [...formData.credit_limits];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, credit_limits: updated }));
    };

    const addCreditLimitRow = () => {
        setFormData(prev => ({
            ...prev,
            credit_limits: [
                ...prev.credit_limits,
                { company_id: "", credit_limit: 0, bypass_credit_limit_check: false }
            ]
        }));
    };

    const removeCreditLimitRow = (index) => {
        if (formData.credit_limits.length <= 1) return;
        const updated = formData.credit_limits.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, credit_limits: updated }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const payload = { ...formData };
        payload.credit_limits = payload.credit_limits.filter(cl => cl.company_id !== "");

        try {
            const url = isEditing
                ? `${API_BASE_URL}/customer-groups/${initialData.id}`
                : `${API_BASE_URL}/customer-groups`;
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
                onSubmit(await response.json());
                if (!isEditing) setFormData(INITIAL_FORM);
                onClose();
            } else {
                const err = await response.json();
                alert(err.detail || "Error saving customer group");
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Prepare group options for dropdown
    const groupOptions = groups
        .filter(g => g.group_name !== "All Customer Groups")
        .map(g => ({ id: g.id, name: g.group_name }));

    // Prepare payment terms template options
    const paymentTermsOptions = paymentTermsTemplates.map(pt => pt.template_name);

    // Helper to close sub-modal and clean history
    const closeSubModal = (setter) => {
        setter(false);
        window.history.replaceState(null, '', currentPathRef.current);
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

                .cg-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(245, 244, 251, 0.95);
                    display: flex;
                    align-items: stretch;
                    justify-content: center;
                    z-index: 99999;
                    padding: 0;
                }

                .cg-modal {
                    background: #f5f4fb;
                    width: 100%;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    border-radius: 0;
                    font-family: 'DM Sans', sans-serif;
                    animation: cgSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
                    overflow: hidden;
                }

                @keyframes cgSlide {
                    from { opacity: 0; transform: translateY(0); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .cg-header {
                    padding: 20px 40px;
                    border-bottom: 1px solid #e4e2f0;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-shrink: 0;
                }

                .cg-header-left {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                }

                .cg-header-icon {
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    background: linear-gradient(135deg, #0e8a66, #0a6b50);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .cg-header-icon svg {
                    width: 18px;
                    height: 18px;
                    stroke: #fff;
                    stroke-width: 2;
                }

                .cg-title {
                    font-family: 'Sora', sans-serif;
                    font-size: 18px;
                    font-weight: 600;
                    color: #1c1b2e;
                    margin: 0;
                }

                .cg-subtitle {
                    font-size: 12px;
                    color: #9b98b8;
                    margin-left: 8px;
                    font-weight: 400;
                }

                .cg-close {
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

                .cg-close:hover {
                    background: #edeaf8;
                    color: #1c1b2e;
                    border-color: #c0bde0;
                }

                .cg-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 32px 40px;
                    scroll-behavior: smooth;
                }

                .cg-body::-webkit-scrollbar {
                    width: 6px;
                }
                .cg-body::-webkit-scrollbar-thumb {
                    background: #d0cde8;
                    border-radius: 10px;
                }

                .cg-section {
                    background: #fff;
                    border: 1px solid #e4e2f0;
                    border-radius: 16px;
                    overflow: visible;
                    margin-bottom: 24px;
                }

                .cg-section-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 16px 24px;
                    border-bottom: 1px solid #f0eef8;
                    background: #fefefe;
                }

                .cg-section-number {
                    width: 28px;
                    height: 28px;
                    border-radius: 8px;
                    background: #0e8a66;
                    color: #fff;
                    font-family: 'Sora', sans-serif;
                    font-size: 12px;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .cg-section-title {
                    font-family: 'Sora', sans-serif;
                    font-size: 13px;
                    font-weight: 600;
                    color: #1c1b2e;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .cg-section-body {
                    padding: 24px;
                    overflow: visible;
                }

                .cg-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 24px;
                }

                .cg-grid-full {
                    grid-column: span 2;
                }

                .cg-field {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .cg-label {
                    font-size: 11.5px;
                    font-weight: 600;
                    color: #6b6884;
                    text-transform: uppercase;
                    letter-spacing: 0.4px;
                }

                .cg-label-required::after {
                    content: ' *';
                    color: #e74c3c;
                }

                .cg-input, .cg-select {
                    height: 44px;
                    padding: 0 14px;
                    border: 1.5px solid #e4e2f0;
                    border-radius: 10px;
                    font-size: 14px;
                    font-family: 'DM Sans', sans-serif;
                    color: #1c1b2e;
                    background: #fff;
                    outline: none;
                    transition: all 0.15s;
                    width: 100%;
                }

                .cg-input:focus, .cg-select:focus {
                    border-color: #0e8a66;
                    box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
                }

                .cg-select {
                    appearance: none;
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 14px center;
                    padding-right: 38px;
                    cursor: pointer;
                }

                .cg-checkbox {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                    background: #faf9fd;
                    padding: 12px 16px;
                    border-radius: 10px;
                    border: 1.5px solid #e4e2f0;
                    transition: all 0.15s;
                }

                .cg-checkbox:hover {
                    background: #f5f4fb;
                    border-color: #c0bde0;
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

                .customer-group {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    overflow: visible;
                    position: relative;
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
                    box-sizing: border-box;
                }

                .customer-input:focus {
                    border-color: #0e8a66;
                    box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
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
                    color: #0e8a66;
                }

                .cg-checkbox input {
                    width: 18px;
                    height: 18px;
                    accent-color: #0e8a66;
                    cursor: pointer;
                }

                .cg-checkbox span {
                    font-size: 13px;
                    font-weight: 500;
                    color: #2d2a44;
                }

                .cg-checkbox-hint {
                    font-size: 12px;
                    color: #9b98b8;
                    margin-top: 4px;
                }

                .cg-table-container {
                    border: 1px solid #e4e2f0;
                    border-radius: 10px;
                    overflow: visible;
                }

                .cg-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 14px;
                }

                .cg-table th {
                    background: #f9f8fc;
                    padding: 12px 16px;
                    text-align: left;
                    font-size: 11px;
                    font-weight: 600;
                    color: #6b6884;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    border-bottom: 1px solid #e4e2f0;
                }

                .cg-table td {
                    padding: 10px 16px;
                    border-bottom: 1px solid #f0eef8;
                }
                
                .cg-table input, .cg-table select {
                    width: 100%;
                    padding: 8px 10px;
                    border: 1.5px solid #e4e2f0;
                    border-radius: 8px;
                    font-size: 13px;
                    outline: none;
                    box-sizing: border-box;
                }
                
                .cg-table .customer-input {
                    height: 40px;
                    font-size: 13px;
                    padding: 0 12px;
                    border-radius: 8px;
                }

                .cg-table input:focus, .cg-table select:focus {
                    border-color: #0e8a66;
                }

                .cg-add-row-btn {
                    margin-top: 12px;
                    padding: 8px 16px;
                    border: 1.5px dashed #c0bde0;
                    border-radius: 8px;
                    background: transparent;
                    color: #6b6884;
                    font-size: 13px;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    font-family: 'DM Sans', sans-serif;
                    transition: all 0.15s;
                }

                .cg-add-row-btn:hover {
                    background: #f5f4fb;
                    border-color: #0e8a66;
                    color: #0e8a66;
                }

                .cg-delete-btn {
                    padding: 4px 8px;
                    border: none;
                    background: transparent;
                    color: #ef4444;
                    cursor: pointer;
                    border-radius: 6px;
                }

                .cg-delete-btn:hover {
                    background: #fee2e2;
                }

                .cg-footer {
                    padding: 16px 40px;
                    border-top: 1px solid #e4e2f0;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 12px;
                    flex-shrink: 0;
                }

                .cg-btn {
                    height: 44px;
                    padding: 0 28px;
                    border-radius: 10px;
                    font-size: 13.5px;
                    font-weight: 600;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.15s;
                    font-family: 'DM Sans', sans-serif;
                    border: none;
                }

                .cg-btn-secondary {
                    background: #fff;
                    border: 1.5px solid #e4e2f0;
                    color: #6b6884;
                }

                .cg-btn-secondary:hover {
                    background: #f5f4fb;
                    border-color: #c0bde0;
                    color: #1c1b2e;
                }

                .cg-btn-primary {
                    background: linear-gradient(135deg, #0e8a66, #0a6b50);
                    color: #fff;
                    font-family: 'Sora', sans-serif;
                }

                .cg-btn-primary:hover:not(:disabled) {
                    opacity: 0.92;
                    transform: translateY(-1px);
                }

                .cg-btn-primary:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                .cg-spinner {
                    width: 18px;
                    height: 18px;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: spin 0.6s linear infinite;
                }

                @media (max-width: 768px) {
                    .cg-grid {
                        grid-template-columns: 1fr;
                    }
                    .cg-grid-full {
                        grid-column: span 1;
                    }
                    .cg-header {
                        padding: 16px 20px;
                    }
                    .cg-body {
                        padding: 16px 20px;
                    }
                    .cg-footer {
                        padding: 16px 20px;
                        flex-direction: column-reverse;
                    }
                    .cg-btn {
                        width: 100%;
                        justify-content: center;
                    }
                }
            `}</style>

            <div className="cg-overlay">
                <div className="cg-modal">
                    <div className="cg-header">
                        <div className="cg-header-left">
                            <div className="cg-header-icon">
                                <Users size={18} />
                            </div>
                            <h2 className="cg-title">
                                {isEditing ? `Edit ${getDoctypeAlias('Customer Group')}` : "New Customer Group"}
                                <span className="cg-subtitle">— {isEditing ? "Modify group settings" : "Create customer segment"}</span>
                            </h2>
                        </div>
                        <button className="cg-close" onClick={onClose}>—</button>
                    </div>

                    <div className="cg-body">
                        {/* Section 1: Basic Information */}
                        <div className="cg-section">
                            <div className="cg-section-header">
                                <div className="cg-section-number">1</div>
                                <div className="cg-section-title">Basic Information</div>
                            </div>
                            <div className="cg-section-body">
                                <div className="cg-grid">
                                    <div className="cg-field">
                                        <label className="cg-label cg-label-required">Group Name</label>
                                        <input
                                            type="text"
                                            className="cg-input"
                                            required
                                            value={formData.group_name}
                                            onChange={e => handleChange("group_name", e.target.value)}
                                            placeholder="e.g., Premium Customers"
                                        />
                                    </div>
                                    <div className="cg-field">
                                        <SearchableSelect
                                            options={groupOptions}
                                            value={formData.parent_group_id}
                                            onChange={handleParentGroupChange}
                                            placeholder="Select parent group..."
                                            entityName="Customer Group"
                                            onAdvancedSearch={() => handleAdvancedSearch('parent_group_id')}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (formData.parent_group_id && groups.length > 0) {
                                                    const found = groups.find(g => g.id === formData.parent_group_id);
                                                    if (found?.id) {
                                                        saveModalState();
                                                        navigate(`/customer-groups/${found.id}`);
                                                    }
                                                }
                                            }}
                                            label="Parent Group"
                                            valueKey="id"
                                            displayKey="name"
                                            showCreateNew={false}
                                        />
                                    </div>
                                    <div className="cg-field">
                                        <SearchableSelect
                                            options={priceLists.map(pl => pl.price_list_name)}
                                            value={formData.default_price_list}
                                            onChange={(val) => handleChange("default_price_list", val)}
                                            placeholder="Select price list..."
                                            entityName="Price List"
                                            onCreateNew={() => {
                                                window.history.pushState({ modal: 'priceList' }, '');
                                                saveModalState();
                                                setShowCreatePriceListModal(true);
                                            }}
                                            onAdvancedSearch={() => handleAdvancedSearch('default_price_list')}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (formData.default_price_list && priceLists.length > 0) {
                                                    const found = priceLists.find(pl => pl.price_list_name === formData.default_price_list);
                                                    if (found?.id) {
                                                        saveModalState();
                                                        navigate(`/price-lists/${found.id}`);
                                                    }
                                                }
                                            }}
                                            label="Default Price List"
                                        />
                                    </div>


                                    <div className="cg-field">
                                        <SearchableSelect
                                            options={paymentTermsTemplates.map(pt => pt.template_name)}  // Just array of names
                                            value={formData.default_payment_terms}
                                            onChange={(val) => handleChange("default_payment_terms", val)}  // Direct string value
                                            placeholder="Select payment terms template..."
                                            entityName="Payment Terms"
                                            onCreateNew={() => {
                                                window.history.pushState({ modal: 'paymentTerms' }, '');
                                                saveModalState();
                                                setShowCreatePaymentTermsModal(true);
                                            }}
                                            onAdvancedSearch={() => handleAdvancedSearch('default_payment_terms')}
                                            canNavigate={!!formData.default_payment_terms}
                                            onNavigateToDetail={async () => {
                                                const templateName = formData.default_payment_terms;
                                                if (!templateName) {
                                                    alert("Please select a payment terms template first");
                                                    return;
                                                }

                                                try {
                                                    // Find template by name
                                                    let found = paymentTermsTemplates.find(pt => pt.template_name === templateName);

                                                    if (!found) {
                                                        const res = await fetch(`${API_BASE_URL}/payment-terms-templates?template_name=${encodeURIComponent(templateName)}`, {
                                                            headers: { 'Authorization': `Bearer ${token}` }
                                                        });
                                                        if (res.ok) {
                                                            const data = await res.json();
                                                            if (data && data.length > 0) {
                                                                found = data[0];
                                                            }
                                                        }
                                                    }

                                                    if (found?.id) {
                                                        saveModalState();
                                                        navigate(`/payment-terms-templates/${found.id}`);
                                                    } else {
                                                        alert(`Payment terms template "${templateName}" not found.`);
                                                    }
                                                } catch (error) {
                                                    console.error("Error:", error);
                                                    alert("Error loading template details");
                                                }
                                            }}
                                            label="Default Payment Terms"
                                        />
                                    </div>
                                    <div className="cg-field cg-grid-full">
                                        <label className="cg-checkbox">
                                            <input
                                                type="checkbox"
                                                checked={formData.is_group}
                                                onChange={e => handleChange("is_group", e.target.checked)}
                                            />
                                            <span>Is Group (Folder)</span>
                                        </label>
                                        <div className="cg-checkbox-hint">
                                            Only leaf nodes (non-group) can be assigned to customers in transactions.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Credit Limits */}
                        <div className="cg-section">
                            <div className="cg-section-header">
                                <div className="cg-section-number">2</div>
                                <div className="cg-section-title">Credit Limits</div>
                            </div>
                            <div className="cg-section-body">
                                <div style={{ marginBottom: '12px', fontSize: '13px', color: '#6b6884' }}>
                                    Define company-wise credit limits for customers in this group.
                                </div>
                                <div className="cg-table-container">
                                    <table className="cg-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '40px' }}>#</th>
                                                <th>Company</th>
                                                <th style={{ width: '200px' }}>Credit Limit</th>
                                                <th style={{ width: '200px' }}>Bypass Check</th>
                                                <th style={{ width: '50px' }}>✕</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {formData.credit_limits.map((limit, index) => (
                                                <tr key={index}>
                                                    <td style={{ textAlign: 'center', color: '#9b98b8' }}>{index + 1}</td>
                                                    <td>
                                                        <SearchableSelect
                                                            options={companies.map(c => c.company_name)}
                                                            value={limit.company_id ? companies.find(c => c.id === limit.company_id)?.company_name || "" : ""}
                                                            onChange={(val) => {
                                                                const found = companies.find(c => c.company_name === val);
                                                                if (found) {
                                                                    handleCreditLimitChange(index, "company_id", found.id);
                                                                }
                                                            }}
                                                            placeholder="Select company..."
                                                            entityName="Company"
                                                            onCreateNew={() => {
                                                                window.history.pushState({ modal: 'company' }, '');
                                                                saveModalState();
                                                                setEditingCompanyIndex(index);
                                                                setShowCreateCompanyModal(true);
                                                            }}
                                                            onAdvancedSearch={() => handleAdvancedSearch('company')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => {
                                                                if (limit.company_id && companies.length > 0) {
                                                                    const found = companies.find(c => c.id === limit.company_id);
                                                                    if (found?.id) {
                                                                        saveModalState();
                                                                        navigate(`/company/${limit.company_id}`);
                                                                    }
                                                                }
                                                            }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="number"
                                                            value={limit.credit_limit === 0 ? "" : limit.credit_limit}
                                                            onChange={e => handleCreditLimitChange(index, "credit_limit", parseFloat(e.target.value) || 0)}
                                                            onFocus={e => e.target.select()}
                                                            placeholder="0.00"
                                                            min="0"
                                                            step="0.01"
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="checkbox"
                                                            checked={limit.bypass_credit_limit_check}
                                                            onChange={e => handleCreditLimitChange(index, "bypass_credit_limit_check", e.target.checked)}
                                                            style={{ width: '18px', height: '18px', accentColor: '#0e8a66' }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <button
                                                            className="cg-delete-btn"
                                                            onClick={() => removeCreditLimitRow(index)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <button
                                    className="cg-add-row-btn"
                                    onClick={addCreditLimitRow}
                                >
                                    <Plus size={14} />
                                    Add Row
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="cg-footer">
                        <button
                            type="button"
                            className="cg-btn cg-btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="cg-btn cg-btn-primary"
                            onClick={handleSubmit}
                            disabled={loading || !formData.group_name}
                        >
                            {loading ? (
                                <>
                                    <div className="cg-spinner"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Users size={16} />
                                    {isEditing ? "Update Group" : "Create Group"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Modals with proper close handlers */}
            {activeAdvSearch && (
                <AdvancedSearchModal
                    title={activeAdvSearch.replace(/_/g, " ")}
                    options={advSearchOptions}
                    onSelect={(val) => {
                        if (activeAdvSearch === 'parent_group_id') {
                            const found = groups.find(g => g.group_name === val);
                            handleChange("parent_group_id", found?.id || null);
                        } else if (activeAdvSearch === 'default_payment_terms') {
                            handleChange("default_payment_terms", val);
                        } else {
                            handleChange(activeAdvSearch, val);
                        }
                        setActiveAdvSearch(null);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    onClose={() => {
                        setActiveAdvSearch(null);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                />
            )}

            {showCreatePriceListModal && (
                <PriceListModal
                    isOpen={showCreatePriceListModal}
                    onClose={() => {
                        setShowCreatePriceListModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    onSubmit={async (newPriceList) => {
                        await fetchPriceLists();
                        if (newPriceList?.price_list_name) {
                            handleChange("default_price_list", newPriceList.price_list_name);
                        }
                        setShowCreatePriceListModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                />
            )}

            {showCreatePaymentTermsModal && (
                <PaymentTermsTemplateModal
                    isOpen={showCreatePaymentTermsModal}
                    onClose={() => {
                        setShowCreatePaymentTermsModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    initialData={null}
                    isEditing={false}
                    onSubmit={async (newTemplate) => {
                        await fetchPaymentTermsTemplates();
                        if (newTemplate?.template_name) {
                            handleChange("default_payment_terms", newTemplate.template_name);
                        }
                        setShowCreatePaymentTermsModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                />
            )}

            {showCreateCompanyModal && (
                <CompanyCreateModal
                    isOpen={showCreateCompanyModal}
                    onClose={() => {
                        setShowCreateCompanyModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    onSuccess={async (newCompany) => {
                        await fetchCompanies();
                        if (newCompany?.company_name && editingCompanyIndex !== null) {
                            const found = companies.find(c => c.company_name === newCompany.company_name);
                            if (found) {
                                handleCreditLimitChange(editingCompanyIndex, "company_id", found.id);
                                setEditingCompanyIndex(null);
                            }
                        }
                        setShowCreateCompanyModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    isEditing={false}
                />
            )}
        </>
    );
}



