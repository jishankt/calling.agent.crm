import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import {
    X,
    Home,
    Phone,
    Mail,
    Building2,
    Globe,
    Tag,
    CheckCircle2,
    Plus,
    Trash2,
    Eye,
    Edit3,
    MapPin,
    Link as LinkIcon
} from "lucide-react";
import { API_BASE_URL } from "../../config";

import TaxCategoryModal from "../tax/TaxCategoryModal";
import CountryCreateModal from "../country/CountryCreateForm"; // Adjust path as needed

const INITIAL_FORM = {
    address_title: "",
    address_type: "Billing",
    address_line1: "",
    address_line2: "",
    city: "",
    county: "",
    state: "",
    emirate: "",
    country: "India",
    postal_code: "",
    email_id: "",
    phone: "",
    fax: "",
    tax_category: "",
    is_primary_address: false,
    is_shipping_address: false,
    is_company_address: false,
    disabled: false,
    links: []
};

const INITIAL_LINK = {
    link_doctype: "",
    link_name: "",
    link_title: ""
};

// Emirate options
const EMIRATES = [
    "Abu Dhabi",
    "Ajman",
    "Dubai",
    "Fujairah",
    "Ras Al Khaimah",
    "Sharjah",
    "Umm Al Quwain"
];

// SearchableSelect component - same as CustomerGroupModal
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

                    {/* Dropdown rendered via fixed positioning */}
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
                                + Create New {entityName}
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
                        ×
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

export default function AddressModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingLinkIndex, setEditingLinkIndex] = useState(null);
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);

    // Data from backend
    const [taxCategories, setTaxCategories] = useState([]);
    const [taxCategoriesData, setTaxCategoriesData] = useState([]);
    const [countries, setCountries] = useState([]);
    const [countriesData, setCountriesData] = useState([]);

    // Modal states
    const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] = useState(false);
    const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);

    // Address types
    const addressTypes = [
        "Billing", "Shipping", "Office", "Personal", "Plant",
        "Postal", "Shop", "Subsidiary", "Warehouse", "Current", "Permanent", "Other"
    ];

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    // Save modal state before navigation
    const saveModalState = () => {
        sessionStorage.setItem('addressModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('addressModalIsOpen', 'true');
        sessionStorage.setItem('navigatingFromAddressModal', 'true');
    };

    // Restore modal state when returning from navigation
    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem('addressModalFormData');
        const navigatingBack = sessionStorage.getItem('navigatingFromAddressModal') === 'true';

        if (navigatingBack && savedFormData) {
            try {
                const parsedData = JSON.parse(savedFormData);
                setFormData(parsedData);
                sessionStorage.removeItem('navigatingFromAddressModal');
                sessionStorage.removeItem('addressModalFormData');
                sessionStorage.removeItem('addressModalIsOpen');
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    // Fetch tax categories from backend
    const fetchTaxCategories = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/tax-categories`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTaxCategoriesData(data);
                setTaxCategories(data.map(c => c.tax_category_name || c.name || c.title || c.category_name));
            }
        } catch (e) {
            console.error("Error fetching tax categories:", e);
            setTaxCategories([]);
            setTaxCategoriesData([]);
        }
    };

    // Fetch countries from backend
    const fetchCountries = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/countries`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCountriesData(data);
                setCountries(data.map(c => c.country_name));
            }
        } catch (e) {
            console.error("Error fetching countries:", e);
            setCountries(["India"]);
            setCountriesData([]);
        }
    };

    // Refresh functions
    const refreshTaxCategories = async () => {
        await fetchTaxCategories();
    };

    const refreshCountries = async () => {
        await fetchCountries();
    };

    useEffect(() => {
        if (isOpen) {
            const restored = restoreModalState();

            if (!restored) {
                if (initialData && isEditing) {
                    setFormData({
                        address_title: initialData.address_title || "",
                        address_type: initialData.address_type || "Billing",
                        address_line1: initialData.address_line1 || "",
                        address_line2: initialData.address_line2 || "",
                        city: initialData.city || "",
                        county: initialData.county || "",
                        state: initialData.state || "",
                        emirate: initialData.emirate || "",
                        country: initialData.country || "India",
                        postal_code: initialData.postal_code || "",
                        email_id: initialData.email_id || "",
                        phone: initialData.phone || "",
                        fax: initialData.fax || "",
                        tax_category: initialData.tax_category || "",
                        is_primary_address: initialData.is_primary_address || false,
                        is_shipping_address: initialData.is_shipping_address || false,
                        is_company_address: initialData.is_company_address || false,
                        disabled: initialData.disabled || false,
                        links: initialData.links?.map(l => ({
                            link_doctype: l.link_doctype,
                            link_name: l.link_name,
                            link_title: l.link_title || ""
                        })) || [{ ...INITIAL_LINK }]
                    });
                } else {
                    setFormData({
                        ...INITIAL_FORM,
                        links: [{ ...INITIAL_LINK }]
                    });
                }
            }

            // Fetch data from backend
            fetchTaxCategories();
            fetchCountries();

            setError("");
            setSuccess("");
        }
    }, [isOpen, initialData, isEditing]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleLinkChange = (index, field, value) => {
        const updatedLinks = [...formData.links];
        updatedLinks[index][field] = value;
        setFormData(prev => ({ ...prev, links: updatedLinks }));
    };

    const addLinkRow = () => {
        setFormData(prev => ({
            ...prev,
            links: [...prev.links, { ...INITIAL_LINK }]
        }));
        setEditingLinkIndex(formData.links.length);
    };

    const removeLinkRow = (index) => {
        if (formData.links.length === 1) {
            setError("At least one link row is required");
            return;
        }
        const updatedLinks = formData.links.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, links: updatedLinks }));
        if (editingLinkIndex === index) {
            setEditingLinkIndex(null);
        }
    };

    const handleAdvancedSearch = (field) => {
        let options = [];
        switch (field) {
            case 'tax_category':
                options = taxCategories;
                break;
            case 'country':
                options = countries;
                break;
            default:
                options = [];
        }
        setActiveAdvSearch(field);
        setAdvSearchOptions(options);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        if (!formData.address_line1.trim()) {
            setError("Address Line 1 is required");
            setLoading(false);
            return;
        }
        if (!formData.city.trim()) {
            setError("City is required");
            setLoading(false);
            return;
        }

        const filteredLinks = formData.links.filter(
            link => link.link_doctype.trim() || link.link_name.trim()
        );

        const payload = {
            address_title: formData.address_title,
            address_type: formData.address_type,
            address_line1: formData.address_line1,
            address_line2: formData.address_line2,
            city: formData.city,
            county: formData.county,
            state: formData.state,
            emirate: formData.emirate,
            country: formData.country,
            postal_code: formData.postal_code,
            email_id: formData.email_id,
            phone: formData.phone,
            fax: formData.fax,
            tax_category: formData.tax_category,
            is_primary_address: formData.is_primary_address,
            is_shipping_address: formData.is_shipping_address,
            is_company_address: formData.is_company_address,
            disabled: formData.disabled,
            links: filteredLinks
        };

        try {
            const url = isEditing
                ? `${API_BASE_URL}/addresses/${initialData.id}`
                : `${API_BASE_URL}/addresses/`;
            const method = isEditing ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                // 1. Await the JSON data immediately
                const result = await response.json();

                sessionStorage.removeItem('addressModalFormData');
                sessionStorage.removeItem('navigatingFromAddressModal');
                sessionStorage.removeItem('addressModalIsOpen');

                setSuccess(isEditing ? "Address updated successfully!" : "Address created successfully!");

                setTimeout(() => {
                    // 2. Pass the parsed data back to CustomerModal
                    if (onSubmit) onSubmit(result);
                    if (onClose) onClose();
                }, 1500);
            } else {
                const errorData = await response.json();
                setError(errorData.detail || "Failed to save address");
            }
        } catch (err) {
            console.error(err);
            setError("Error connecting to server");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

        .am-overlay {
          position: fixed;
          inset: 0;
          background: #f5f4fb;
          display: flex;
          align-items: stretch;
          justify-content: center;
          z-index: 1000;
          padding: 0;
        }

        .am-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          border-radius: 0;
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
        }

        .am-header {
          padding: 20px 40px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .am-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .am-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .am-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .am-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .am-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .am-status-badge {
          font-size: 11px;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 20px;
          margin-left: 10px;
          background: #fef3c7;
          color: #b45309;
        }

        .am-close {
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

        .am-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .am-body {
          flex: 1;
          overflow-y: auto;
          overflow-x: visible;
          padding: 32px 40px;
          scroll-behavior: smooth;
          position: relative;
        }

        .am-body::-webkit-scrollbar {
          width: 6px;
        }
        .am-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        .am-section {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .am-section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .am-section-number {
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

        .am-section-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .am-section-body {
          padding: 24px;
        }

        .am-grid-2col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
        }

        .am-grid-2col > div {
          min-width: 0;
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
          box-sizing: border-box;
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

        .searchable-wrapper {
          position: relative;
          width: 100%;
          z-index: 10000;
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

        .am-section-body {
          overflow: visible !important;
        }

        .customer-group {
          overflow: visible !important;
          position: relative;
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

        .links-table-container {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
        }

        .links-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .links-table th {
          background: #f8fafc;
          padding: 12px 16px;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #e2e8f0;
        }

        .links-table td {
          padding: 10px 16px;
          font-size: 13px;
          color: #1c1b2e;
          border-bottom: 1px solid #f1f5f9;
        }

        .links-table tr:hover {
          background: #f8fafc;
        }

        .link-input {
          width: 100%;
          padding: 10px 14px;
          border: 1.5px solid #e2e8f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          outline: none;
          transition: all 0.15s;
        }

        .link-input:focus {
          border-color: #099268;
          box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
        }

        .link-actions {
          display: flex;
          gap: 4px;
        }

        .link-action-btn {
          padding: 4px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #94a3b8;
          border-radius: 4px;
          transition: all 0.15s;
        }

        .link-action-btn:hover {
          background: #f1f5f9;
          color: #099268;
        }

        .link-action-btn.remove:hover {
          background: #fef2f2;
          color: #e11d48;
        }

        .add-row-btn {
          margin-top: 16px;
          padding: 10px 18px;
          background: #ffffff;
          border: 1.5px dashed #099268;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          color: #099268;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .add-row-btn:hover {
          background: #ecfdf5;
          border-color: #087f5b;
          color: #087f5b;
          transform: translateY(-1px);
        }

        .add-row-btn svg {
          stroke: #099268;
          stroke-width: 2;
        }

        .add-row-btn:hover svg {
          stroke: #087f5b;
        }

        .am-footer {
          padding: 16px 40px;
          border-top: 1px solid #e2e8f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .am-btn {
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

        .am-btn-secondary {
          background: #fff;
          border: 1.5px solid #e2e8f0;
          color: #475569;
        }

        .am-btn-secondary:hover {
          background: #f8fafc;
          border-color: #94a3b8;
        }

        .am-btn-primary {
          background: #099268;
          color: #fff;
          font-family: 'Sora', sans-serif;
          box-shadow: 0 4px 12px rgba(9, 146, 104, 0.25);
        }

        .am-btn-primary:hover:not(:disabled) {
          background: #087f5b;
          transform: translateY(-1px);
        }

        .am-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .am-spinner {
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

        .am-alert-error {
          background: #fef2f2;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #fecaca;
          font-size: 14px;
        }

        .am-alert-success {
          background: #f0fdf4;
          color: #166534;
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #bbf7d0;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .am-header {
            padding: 16px 20px;
          }
          .am-body {
            padding: 16px 20px;
          }
          .am-grid-2col {
            grid-template-columns: 1fr;
          }
          .am-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .am-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

            <div className="am-overlay">
                <div className="am-modal">
                    {/* Header */}
                    <div className="am-header">
                        <div className="am-header-left">
                            <div className="am-header-icon">
                                <MapPin size={18} />
                            </div>
                            <h2 className="am-title">
                                {isEditing ? "Edit Address" : "New Address"}
                                <span className="am-subtitle">· {isEditing ? "Modify address details" : "Create new address"}</span>
                                <span className="am-status-badge">Not Saved</span>
                            </h2>
                        </div>
                        <button className="am-close" onClick={onClose}>×</button>
                    </div>

                    {/* Body */}
                    <div className="am-body">
                        {error && (
                            <div className="am-alert-error">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="am-alert-success">
                                <CheckCircle2 size={16} /> {success}
                            </div>
                        )}

                        {/* Section 1: Basic Information */}
                        <div className="am-section">
                            <div className="am-section-header">
                                <div className="am-section-number">1</div>
                                <div className="am-section-title">Basic Information</div>
                            </div>
                            <div className="am-section-body">
                                <div className="am-grid-2col">
                                    {/* Left Column */}
                                    <div>
                                        <div className="customer-group">
                                            <label className="customer-label">Address Title</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.address_title}
                                                onChange={e => handleChange("address_title", e.target.value)}
                                                placeholder="e.g., Head Office"
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label customer-label-required">Address Type</label>
                                            <select
                                                className="customer-input"
                                                value={formData.address_type}
                                                onChange={e => handleChange("address_type", e.target.value)}
                                            >
                                                {addressTypes.map(type => (
                                                    <option key={type}>{type}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label customer-label-required">Address Line 1</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.address_line1}
                                                onChange={e => handleChange("address_line1", e.target.value)}
                                                placeholder="Street address"
                                                required
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label">Address Line 2</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.address_line2}
                                                onChange={e => handleChange("address_line2", e.target.value)}
                                                placeholder="Apartment, suite, etc."
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label customer-label-required">City/Town</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.city}
                                                onChange={e => handleChange("city", e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label">County</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.county}
                                                onChange={e => handleChange("county", e.target.value)}
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label">State/Province</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.state}
                                                onChange={e => handleChange("state", e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* Right Column */}
                                    <div>
                                        <div className="customer-group">
                                            <label className="customer-label">Email Address</label>
                                            <input
                                                type="email"
                                                className="customer-input"
                                                value={formData.email_id}
                                                onChange={e => handleChange("email_id", e.target.value)}
                                                placeholder="email@example.com"
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label">Phone</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.phone}
                                                onChange={e => handleChange("phone", e.target.value)}
                                                placeholder="Phone number"
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label">Fax</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.fax}
                                                onChange={e => handleChange("fax", e.target.value)}
                                                placeholder="Fax number"
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <SearchableSelect
                                                options={taxCategories}
                                                value={formData.tax_category}
                                                onChange={(val) => handleChange("tax_category", val)}
                                                placeholder="Select tax category..."
                                                entityName="Tax Category"
                                                onCreateNew={() => {
                                                    saveModalState();
                                                    setShowCreateTaxCategoryModal(true);
                                                }}
                                                onAdvancedSearch={() => handleAdvancedSearch('tax_category')}
                                                canNavigate={true}
                                                onNavigateToDetail={() => {
                                                    if (formData.tax_category && taxCategoriesData.length > 0) {
                                                        const found = taxCategoriesData.find(c =>
                                                            (c.tax_category_name || c.name || c.title) === formData.tax_category
                                                        );
                                                        if (found?.id) {
                                                            saveModalState();
                                                            navigate(`/tax-categories/${found.id}`);
                                                        }
                                                    }
                                                }}
                                                label="Tax Category"
                                                required={false}
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label">Emirate</label>
                                            <select
                                                className="customer-input"
                                                value={formData.emirate}
                                                onChange={e => handleChange("emirate", e.target.value)}
                                            >
                                                <option value="">Select Emirate</option>
                                                {EMIRATES.map(emirate => (
                                                    <option key={emirate} value={emirate}>{emirate}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <SearchableSelect
                                                options={countries}
                                                value={formData.country}
                                                onChange={(val) => handleChange("country", val)}
                                                placeholder="Select country..."
                                                entityName="Country"
                                                onCreateNew={() => {
                                                    saveModalState();
                                                    setShowCreateCountryModal(true);
                                                }}
                                                onAdvancedSearch={() => handleAdvancedSearch('country')}
                                                canNavigate={true}
                                                onNavigateToDetail={() => {
                                                    if (formData.country && countriesData.length > 0) {
                                                        const found = countriesData.find(c => c.country_name === formData.country);
                                                        if (found?.id) {
                                                            saveModalState();
                                                            navigate(`/countries/${found.id}`);
                                                        }
                                                    }
                                                }}
                                                label="Country"
                                                required={true}
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            <label className="customer-label">Postal Code</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                value={formData.postal_code}
                                                onChange={e => handleChange("postal_code", e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Flags & Status */}
                        <div className="am-section">
                            <div className="am-section-header">
                                <div className="am-section-number">2</div>
                                <div className="am-section-title">Flags & Status</div>
                            </div>
                            <div className="am-section-body">
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 32px' }}>
                                    <label className="customer-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_primary_address}
                                            onChange={e => handleChange("is_primary_address", e.target.checked)}
                                        />
                                        <span>Preferred Billing Address</span>
                                    </label>
                                    <label className="customer-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_shipping_address}
                                            onChange={e => handleChange("is_shipping_address", e.target.checked)}
                                        />
                                        <span>Preferred Shipping Address</span>
                                    </label>
                                    <label className="customer-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_company_address}
                                            onChange={e => handleChange("is_company_address", e.target.checked)}
                                        />
                                        <span>Is Your Company Address</span>
                                    </label>
                                    <label className="customer-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.disabled}
                                            onChange={e => handleChange("disabled", e.target.checked)}
                                        />
                                        <span style={{ color: "#dc2626" }}>Disabled</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Linked Entities */}
                        <div className="am-section">
                            <div className="am-section-header">
                                <div className="am-section-number">3</div>
                                <div className="am-section-title">Links</div>
                            </div>
                            <div className="am-section-body">
                                <div className="links-table-container">
                                    <table className="links-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '40px' }}>No.</th>
                                                <th>Link Document Type</th>
                                                <th>Link Name</th>
                                                <th style={{ width: '100px', textAlign: 'right' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {formData.links.length > 0 ? (
                                                formData.links.map((link, index) => (
                                                    <tr key={index}>
                                                        <td style={{ textAlign: 'center', color: '#9b98b8' }}>{index + 1}</td>
                                                        <td>
                                                            <input
                                                                type="text"
                                                                className="link-input"
                                                                placeholder="Customer/Lead/Contact"
                                                                value={link.link_doctype}
                                                                onChange={e => handleLinkChange(index, "link_doctype", e.target.value)}
                                                            />
                                                        </td>
                                                        <td>
                                                            <input
                                                                type="text"
                                                                className="link-input"
                                                                placeholder="Entity ID/Name"
                                                                value={link.link_name}
                                                                onChange={e => handleLinkChange(index, "link_name", e.target.value)}
                                                            />
                                                        </td>
                                                        <td style={{ textAlign: 'right' }}>
                                                            <div className="link-actions">
                                                                <button
                                                                    className="link-action-btn remove"
                                                                    onClick={() => removeLinkRow(index)}
                                                                >
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="4" style={{ padding: '32px', textAlign: 'center', color: '#9b98b8' }}>
                                                        <LinkIcon size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                                                        No links added
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                <button
                                    className="add-row-btn"
                                    onClick={addLinkRow}
                                >
                                    <Plus size={14} />
                                    Add Row
                                </button>
                                <div style={{ fontSize: '12px', color: '#9b98b8', marginTop: '8px' }}>
                                    Link this address to Customers, Leads, or Contacts
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="am-footer">
                        <button
                            type="button"
                            className="am-btn am-btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="am-btn am-btn-primary"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="am-spinner"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 size={16} />
                                    {isEditing ? "Update Address" : "Save Address"}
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
                        if (activeAdvSearch === 'tax_category') {
                            handleChange('tax_category', val);
                        } else if (activeAdvSearch === 'country') {
                            handleChange('country', val);
                        }
                        setActiveAdvSearch(null);
                    }}
                    onClose={() => setActiveAdvSearch(null)}
                />
            )}

            {/* Tax Category Create Modal */}
            {showCreateTaxCategoryModal && (
                <TaxCategoryModal
                    isOpen={showCreateTaxCategoryModal}
                    onClose={() => setShowCreateTaxCategoryModal(false)}
                    onSuccess={async (newTaxCategory) => {
                        await refreshTaxCategories();
                        if (newTaxCategory?.tax_category_name) {
                            handleChange("tax_category", newTaxCategory.tax_category_name);
                        }
                        setShowCreateTaxCategoryModal(false);
                    }}
                />
            )}

            {/* Country Create Modal */}
            {showCreateCountryModal && (
                <CountryCreateModal
                    isOpen={showCreateCountryModal}
                    onClose={() => setShowCreateCountryModal(false)}
                    onSuccess={async (newCountry) => {
                        await refreshCountries();
                        if (newCountry?.country_name) {
                            handleChange("country", newCountry.country_name);
                        }
                        setShowCreateCountryModal(false);
                    }}
                />
            )}
        </>
    );
}