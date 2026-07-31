import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import {
    X,
    Tag,
    Globe,
    CheckCircle2,
    Plus,
    Trash2,
    Search,
    Edit3,
    Link as LinkIcon,
    Eye
} from "lucide-react";
import { API_BASE_URL } from "../../config";


import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CountryCreateForm from "../country/CountryCreateForm";

const INITIAL_FORM = {
    price_list_name: "",
    currency: "INR",
    buying: false,
    selling: false,
    price_not_uom_dependent: false,
    applicable_for_countries: []
};

// SearchableSelect component - same as CustomerModal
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
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const displayValue = value || searchTerm;

    const filteredOptions = (options || []).filter(opt => {
        if (!opt || opt === undefined) return false;
        return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
    });

    return (
        <div className="customer-group">
            {label && (
                <label className={`customer-label ${required ? 'customer-label-required' : ''}`}>
                    {label}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div className="searchable-wrapper" ref={dropdownRef} style={{ flex: 1, position: 'relative' }}>
                    <input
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
                        <div className="dropdown-list">
                            <input
                                type="text"
                                className="customer-input"
                                style={{ margin: "8px", width: "calc(100% - 16px)", height: "40px", fontSize: "14px" }}
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                            />
                            {filteredOptions.length > 0 ? (
                                filteredOptions.slice(0, 20).map(opt => (
                                    <div
                                        key={opt}
                                        className="dropdown-item"
                                        onClick={() => {
                                            onChange(opt);
                                            setIsOpen(false);
                                            setSearchTerm("");
                                        }}
                                    >
                                        {opt}
                                    </div>
                                ))
                            ) : (
                                <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic" }}>
                                    No results found
                                </div>
                            )}
                            <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
                            <div
                                className="dropdown-item"
                                style={{ color: "#099268", fontWeight: 600 }}
                                onClick={() => {
                                    onCreateNew?.();
                                    setIsOpen(false);
                                }}
                            >
                                + Create New {entityName}
                            </div>
                            <div
                                className="dropdown-item"
                                style={{ color: "#099268", fontWeight: 600 }}
                                onClick={() => {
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
                            transition: "all 0.2s",
                            flexShrink: 0,
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#099268"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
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

export default function PriceListModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [currencies, setCurrencies] = useState([]);
    const [currenciesData, setCurrenciesData] = useState([]);
    const [countries, setCountries] = useState([]);
    const [countriesData, setCountriesData] = useState([]);
    const [selectedCountries, setSelectedCountries] = useState([]);
    const [countrySearch, setCountrySearch] = useState("");
    const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
    const [editingCountryIndex, setEditingCountryIndex] = useState(null);
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);
    const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);
    const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);

    const countryRef = useRef(null);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        if (isOpen) {
            // Check if we're returning from navigation
            const restored = restoreModalState();

            if (!restored) {
                // Fresh open - load data
                if (initialData) {
                    setFormData({
                        ...INITIAL_FORM,
                        ...initialData,
                        applicable_for_countries: initialData.applicable_for_countries || []
                    });
                    setSelectedCountries(initialData.applicable_for_countries || []);
                } else {
                    setFormData(INITIAL_FORM);
                    setSelectedCountries([]);
                }
                fetchCurrencies();
                fetchCountries();
            }
        }
    }, [isOpen, initialData]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (countryRef.current && !countryRef.current.contains(e.target)) {
                setCountryDropdownOpen(false);
                setEditingCountryIndex(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Add these functions inside your PriceListModal component
    const saveModalState = () => {
        sessionStorage.setItem('priceListModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('priceListModalSelectedCountries', JSON.stringify(selectedCountries));
        sessionStorage.setItem('priceListModalIsOpen', 'true');
        sessionStorage.setItem('navigatingFromPriceListModal', 'true');
    };

    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem('priceListModalFormData');
        const savedCountries = sessionStorage.getItem('priceListModalSelectedCountries');
        const navigatingBack = sessionStorage.getItem('navigatingFromPriceListModal') === 'true';

        if (navigatingBack && savedFormData) {
            try {
                const parsedData = JSON.parse(savedFormData);
                setFormData(parsedData);
                if (savedCountries) {
                    setSelectedCountries(JSON.parse(savedCountries));
                }
                // Clear session storage after restoring
                sessionStorage.removeItem('navigatingFromPriceListModal');
                sessionStorage.removeItem('priceListModalFormData');
                sessionStorage.removeItem('priceListModalSelectedCountries');
                sessionStorage.removeItem('priceListModalIsOpen');
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    const fetchCurrencies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/currencies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCurrenciesData(data);
                setCurrencies(data.map(c => c.currency_name));
            }
        } catch (e) { console.error(e); }
    };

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
        } catch (e) { console.error(e); }
    };

    const handleAdvancedSearch = (field) => {
        let options = [];
        switch (field) {
            case 'currency':
                options = currencies;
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

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAddRow = () => {
        setSelectedCountries([...selectedCountries, ""]);
        setEditingCountryIndex(selectedCountries.length);
        setCountryDropdownOpen(true);
        setCountrySearch("");
    };

    const handleRemoveRow = (index) => {
        const updated = selectedCountries.filter((_, i) => i !== index);
        setSelectedCountries(updated);
        if (editingCountryIndex === index) {
            setEditingCountryIndex(null);
            setCountryDropdownOpen(false);
        }
    };

    const handleCountrySelect = (countryId, index) => {
        const updated = [...selectedCountries];
        updated[index] = countryId;
        setSelectedCountries(updated);
        setEditingCountryIndex(null);
        setCountryDropdownOpen(false);
        setCountrySearch("");
    };

    const getCountryName = (id) => {
        if (!id) return "";
        const country = countriesData.find(c => c.id === id);
        return country ? country.country_name : id;
    };

    const refreshCurrencies = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const res = await fetch(`${API_BASE_URL}/currencies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCurrenciesData(data);
                setCurrencies(data.map(c => c.currency_name));
            }
        } catch (err) { console.error(err); }
    };

    const refreshCountries = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const res = await fetch(`${API_BASE_URL}/countries`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCountriesData(data);
                setCountries(data.map(c => c.country_name));
            }
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Filter out empty rows
        const filteredCountries = selectedCountries.filter(id => id !== "");

        // Convert country IDs to country names
        const countryNames = filteredCountries.map(id => {
            const country = countriesData.find(c => c.id === id);
            return country ? country.country_name : id;
        });

        const payload = {
            price_list_name: formData.price_list_name,
            currency: formData.currency || "INR",
            buying: formData.buying || false,
            selling: formData.selling || false,
            price_not_uom_dependent: formData.price_not_uom_dependent || false,
            applicable_for_countries: countryNames,  // ← Send names, not IDs
            enabled: true,
            is_default: false,
            is_group: false,
            description: "",
            parent_price_list_id: null
        };

        try {
            const url = isEditing
                ? `${API_BASE_URL}/price-lists/${initialData.id}`
                : `${API_BASE_URL}/price-lists`;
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
                // Clear session storage on successful submit
                sessionStorage.removeItem('priceListModalFormData');
                sessionStorage.removeItem('priceListModalSelectedCountries');
                sessionStorage.removeItem('navigatingFromPriceListModal');
                sessionStorage.removeItem('priceListModalIsOpen');

                const responseData = await response.json();
                responseData.price_list_name = formData.price_list_name;
                onSubmit(responseData);
                if (!isEditing) setFormData(INITIAL_FORM);
                onClose();
            } else {
                const err = await response.json();
                console.error('Validation error:', err);
                alert(err.detail || "Error saving price list");
            }
        } catch (error) {
            console.error(error);
            alert("Error saving price list");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

        .pl-overlay {
          position: fixed;
          top: 64px; left: 0; right: 0; bottom: 0;
          background: #f5f4fb;
          display: flex;
          align-items: stretch;
          justify-content: center;
          z-index: 1000;
          padding: 0;
        }

        .pl-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          border-radius: 0;
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
        }

        .pl-header {
          padding: 20px 40px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .pl-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .pl-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pl-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .pl-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .pl-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .pl-close {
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

        .pl-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

.pl-body {
  flex: 1;
  overflow-y: auto;
  overflow-x: visible; /* ← CHANGE THIS from hidden to visible */
  padding: 32px 40px;
  scroll-behavior: smooth;
  position: relative;
}

        .pl-body::-webkit-scrollbar {
          width: 6px;
        }
        .pl-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        .pl-section {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .pl-section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .pl-section-number {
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

        .pl-section-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .pl-section-body {
          padding: 24px;
        }

        .pl-grid-2col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
        }

        .pl-grid-2col > div {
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

        /* Searchable Wrapper and Dropdown */
        .searchable-wrapper {
          position: relative;
          width: 100%;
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
  /* Remove top/left/width - these will be set dynamically in JS */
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

        /* Countries Table */
        .countries-table-container {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
        }

        .countries-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .countries-table th {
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

        .countries-table td {
          padding: 10px 16px;
          font-size: 13px;
          color: #1c1b2e;
          border-bottom: 1px solid #f1f5f9;
        }

        .countries-table tr:hover {
          background: #f8fafc;
        }

        .country-row-checkbox {
          width: 16px;
          height: 16px;
          accent-color: #099268;
          cursor: pointer;
        }

        .country-actions {
          display: flex;
          gap: 4px;
        }

        .country-action-btn {
          padding: 4px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #94a3b8;
          border-radius: 4px;
          transition: all 0.15s;
        }

        .country-action-btn:hover {
          background: #f1f5f9;
          color: #099268;
        }

        .country-action-btn.remove:hover {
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

        .pl-footer {
          padding: 16px 40px;
          border-top: 1px solid #e2e8f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .pl-btn {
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

        .pl-btn-secondary {
          background: #fff;
          border: 1.5px solid #e2e8f0;
          color: #475569;
        }

        .pl-btn-secondary:hover {
          background: #f8fafc;
          border-color: #94a3b8;
        }

        .pl-btn-primary {
          background: #099268;
          color: #fff;
          font-family: 'Sora', sans-serif;
          box-shadow: 0 4px 12px rgba(9, 146, 104, 0.25);
        }

        .pl-btn-primary:hover:not(:disabled) {
          background: #087f5b;
          transform: translateY(-1px);
        }

        .pl-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .pl-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
          /* Add this to the style section */
.searchable-wrapper {
  position: relative;
  width: 100%;
  z-index: 10000; /* High z-index */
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

/* Ensure the modal body allows overflow */
.pl-section-body {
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

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .pl-header {
            padding: 16px 20px;
          }
          .pl-body {
            padding: 16px 20px;
            
          }
          .pl-grid-2col {
            grid-template-columns: 1fr;
          }
          .pl-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .pl-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

            <div className="pl-overlay">
                <div className="pl-modal">
                    {/* Header */}
                    <div className="pl-header">
                        <div className="pl-header-left">
                            <div className="pl-header-icon">
                                <Tag size={18} />
                            </div>
                            <h2 className="pl-title">
                                {isEditing ? "Edit Price List" : "New Price List"}
                                <span className="pl-subtitle">· {isEditing ? "Modify pricing rules" : "Create pricing strategy"}</span>
                            </h2>
                        </div>
                        <button className="pl-close" onClick={onClose}>×</button>
                    </div>

                    {/* Body */}
                    <div className="pl-body">
                        <div className="pl-section">
                            <div className="pl-section-header">
                                <div className="pl-section-number">1</div>
                                <div className="pl-section-title">Price List Details</div>
                            </div>
                            <div className="pl-section-body">
                                <div className="pl-grid-2col">
                                    {/* Left Column: Price List Name, Currency, Checkboxes */}
                                    <div>
                                        <div className="customer-group">
                                            <label className="customer-label customer-label-required">Price List Name</label>
                                            <input
                                                type="text"
                                                className="customer-input"
                                                required
                                                value={formData.price_list_name || ''}
                                                onChange={e => handleChange("price_list_name", e.target.value)}
                                                placeholder="e.g., Standard Pricing"
                                            />
                                        </div>
                                        <div className="customer-group" style={{ marginTop: '16px' }}>
                                            {/* For Currency */}
                                            <SearchableSelect
                                                options={currencies}
                                                value={formData.currency}
                                                onChange={(val) => handleChange("currency", val)}
                                                placeholder="Select currency..."
                                                entityName="Currency"
                                                onCreateNew={() => {
                                                    saveModalState();
                                                    setShowCreateCurrencyModal(true);
                                                }}
                                                onAdvancedSearch={() => handleAdvancedSearch('currency')}
                                                canNavigate={true}
                                                onNavigateToDetail={() => {
                                                    if (formData.currency && currenciesData.length > 0) {
                                                        const found = currenciesData.find(c => c.currency_name === formData.currency);
                                                        if (found?.id) {
                                                            saveModalState();
                                                            navigate(`/currencies/${found.id}`);
                                                        }
                                                    }
                                                }}
                                                label="Currency"
                                                required={true}
                                            />
                                        </div>

                                        {/* Checkboxes stacked vertically */}
                                        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            <label className="customer-checkbox">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.buying}
                                                    onChange={e => handleChange("buying", e.target.checked)}
                                                />
                                                <span>Buying</span>
                                            </label>
                                            <label className="customer-checkbox">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.selling}
                                                    onChange={e => handleChange("selling", e.target.checked)}
                                                />
                                                <span>Selling</span>
                                            </label>
                                            <label className="customer-checkbox">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.price_not_uom_dependent}
                                                    onChange={e => handleChange("price_not_uom_dependent", e.target.checked)}
                                                />
                                                <span>Price Not UOM Dependent</span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Right Column: Applicable for Countries */}
                                    <div>
                                        <div style={{ fontSize: '13px', fontWeight: '600', color: '#1c1b2e', marginBottom: '8px' }}>
                                            Applicable for Countries
                                        </div>
                                        <div style={{ marginBottom: '12px', fontSize: '13px', color: '#6b6884' }}>
                                            Select countries where this price list will be applicable.
                                        </div>

                                        <div className="countries-table-container">
                                            <table className="countries-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: '40px' }}>#</th>
                                                        <th>Country</th>
                                                        <th style={{ width: '100px', textAlign: 'right' }}>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {selectedCountries.length > 0 ? (
                                                        selectedCountries.map((countryId, index) => (
                                                            <tr key={index}>
                                                                <td style={{ textAlign: 'center', color: '#9b98b8' }}>{index + 1}</td>
                                                                <td>
                                                                    {editingCountryIndex === index ? (
                                                                        <SearchableSelect
                                                                            options={countriesData.map(c => c.country_name)}
                                                                            value={getCountryName(countryId)}
                                                                            onChange={(val) => {
                                                                                const found = countriesData.find(c => c.country_name === val);
                                                                                if (found) {
                                                                                    handleCountrySelect(found.id, index);
                                                                                }
                                                                            }}
                                                                            placeholder="Search country..."
                                                                            entityName="Country"
                                                                            onCreateNew={() => {
                                                                                saveModalState();
                                                                                setEditingCountryIndex(null);
                                                                                setCountryDropdownOpen(false);
                                                                                setShowCreateCountryModal(true);
                                                                            }}
                                                                            onAdvancedSearch={() => handleAdvancedSearch('country')}
                                                                            canNavigate={true}
                                                                            onNavigateToDetail={() => {
                                                                                if (countryId) {
                                                                                    saveModalState();
                                                                                    navigate(`/countries/${countryId}`);
                                                                                }
                                                                            }}
                                                                            label=""
                                                                            required={false}
                                                                        />
                                                                    ) : (
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={!!countryId}
                                                                                onChange={() => { }}
                                                                                className="country-row-checkbox"
                                                                            />
                                                                            <span>{getCountryName(countryId)}</span>
                                                                        </div>
                                                                    )}
                                                                </td>
                                                                <td style={{ textAlign: 'right' }}>
                                                                    <div className="country-actions">
                                                                        {editingCountryIndex === index ? (
                                                                            <button
                                                                                className="country-action-btn"
                                                                                onClick={() => {
                                                                                    if (countryId) {
                                                                                        saveModalState();  // ← ADD THIS
                                                                                        navigate(`/countries/${countryId}`);
                                                                                    }
                                                                                }}
                                                                                title="View country details"
                                                                            >
                                                                                <Eye size={14} />
                                                                            </button>
                                                                        ) : (
                                                                            <>
                                                                                <button
                                                                                    className="country-action-btn"
                                                                                    onClick={() => {
                                                                                        if (countryId) {
                                                                                            navigate(`/countries/${countryId}`);
                                                                                        }
                                                                                    }}
                                                                                    title="View country details"
                                                                                >
                                                                                    <Eye size={14} />
                                                                                </button>
                                                                                <button
                                                                                    className="country-action-btn"
                                                                                    onClick={() => setEditingCountryIndex(index)}
                                                                                >
                                                                                    <Edit3 size={14} />
                                                                                </button>
                                                                            </>
                                                                        )}
                                                                        <button
                                                                            className="country-action-btn remove"
                                                                            onClick={() => handleRemoveRow(index)}
                                                                        >
                                                                            <X size={14} />
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        <tr>
                                                            <td colSpan="3" className="no-data-cell">
                                                                <Globe size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                                                                No countries selected
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>

                                        <button
                                            className="add-row-btn"
                                            onClick={handleAddRow}
                                        >
                                            <Plus size={14} />
                                            Add Row
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="pl-footer">
                        <button
                            type="button"
                            className="pl-btn pl-btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="pl-btn pl-btn-primary"
                            onClick={handleSubmit}
                            disabled={loading || !formData.price_list_name}
                        >
                            {loading ? (
                                <>
                                    <div className="pl-spinner"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Tag size={16} />
                                    {isEditing ? "Update Price List" : "Create Price List"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
            {/* Advanced Search Modal */}
            {activeAdvSearch && (
                <AdvancedSearchModal
                    title={activeAdvSearch === 'currency' ? 'Currency' : 'Country'}
                    options={advSearchOptions}
                    onSelect={(val) => {
                        if (activeAdvSearch === 'currency') {
                            handleChange('currency', val);
                        } else if (activeAdvSearch === 'country') {
                            // For country, you need to handle it differently since it's in the table
                            // You can store the selected country and apply it to the current editing row
                            setCountrySearch(val);
                            setCountryDropdownOpen(false);
                        }
                        setActiveAdvSearch(null);
                    }}
                    onClose={() => setActiveAdvSearch(null)}
                />
            )}
            {/* Currency Create Modal */}
            {showCreateCurrencyModal && (
                <CurrencyCreateForm
                    isOpen={showCreateCurrencyModal}
                    onClose={() => setShowCreateCurrencyModal(false)}
                    onSuccess={async (newCurrencyName) => {
                        await refreshCurrencies();
                        if (newCurrencyName) {
                            handleChange("currency", newCurrencyName);
                        }
                        setShowCreateCurrencyModal(false);
                    }}
                />
            )}

            {/* Country Create Modal */}
            {showCreateCountryModal && (
                <CountryCreateForm
                    isOpen={showCreateCountryModal}
                    onClose={() => setShowCreateCountryModal(false)}
                    onSuccess={async (newCountryName) => {
                        await refreshCountries();
                        if (newCountryName) {
                            // Find the newly created country ID
                            const found = countriesData.find(c => c.country_name === newCountryName);
                            if (found) {
                                // Update the current editing row with the new country
                                handleCountrySelect(found.id, editingCountryIndex);
                            }
                        }
                        setShowCreateCountryModal(false);
                    }}
                />
            )}
        </>
    );
}
