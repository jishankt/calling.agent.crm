import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import {
  X,
  Calendar,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  Percent,
  Clock,
  Tag,
  CreditCard,
  Search
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PaymentTermModal from "./PaymentTermModal";

const INITIAL_ROW = {
  payment_term_id: "",
  invoice_portion: 0,
  term_name: "",
  due_date_based_on: "",
  credit_days: 0,
  discount_info: ""
};

// Advanced Search Modal Component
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
              style={{
                width: "100%",
                height: "44px",
                padding: "0 14px",
                border: "1.5px solid #e4e2f0",
                borderRadius: "10px",
                fontSize: "14px",
                fontFamily: "'DM Sans', sans-serif",
                color: "#1c1b2e",
                background: "#fff",
                outline: "none"
              }}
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
            borderRadius: 12, marginBottom: 16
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
                cursor: "pointer"
              }}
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
                cursor: "pointer"
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Searchable Dropdown Component for Payment Terms
function SearchablePaymentTermSelect({
  value,
  onChange,
  paymentTerms,
  onViewDetails,
  onCreateNew,
  onAdvancedSearch,
  loading = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownStyle, setDropdownStyle] = useState({});
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const getDisplayValue = () => {
    if (searchTerm) return searchTerm;
    if (!value) return "";
    const selected = paymentTerms.find(term => term.id === parseInt(value));
    return selected ? selected.term_name : "";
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

  const filteredTerms = (paymentTerms || []).filter(term =>
    term.term_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const displayValue = getDisplayValue();
  const selectedTerm = paymentTerms.find(term => term.id === parseInt(value));

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <div style={{ flex: 1, position: "relative" }}>
        <input
          ref={inputRef}
          type="text"
          className="term-select"
          value={displayValue}
          onClick={() => !loading && setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          placeholder={loading ? "Loading payment terms..." : "Search or select payment term..."}
          disabled={loading}
        />

        {isOpen && !loading && (
          <div
            ref={dropdownRef}
            className="searchable-dropdown"
            style={dropdownStyle}
          >
            <div className="dropdown-search-wrapper">
              <Search size={14} className="dropdown-search-icon" />
              <input
                type="text"
                className="dropdown-search-input"
                placeholder="Search payment terms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
            </div>
            <div className="dropdown-list-items">
              {filteredTerms.length > 0 ? (
                filteredTerms.map(term => (
                  <div
                    key={term.id}
                    className="dropdown-item"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onChange(term.id);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                  >
                    <div className="dropdown-item-name">{term.term_name}</div>
                    <div className="dropdown-item-detail">
                      {term.due_date_based_on} — {term.credit_days} days
                      {term.discount_value > 0 && ` — ${term.discount_value}${term.discount_type === "Percentage" ? "%" : " fixed"} discount`}
                    </div>
                  </div>
                ))
              ) : (
                <div className="dropdown-item-empty">
                  No payment terms found
                </div>
              )}
            </div>
            <div className="dropdown-footer">
              <div
                className="dropdown-footer-item"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onCreateNew?.();
                  setIsOpen(false);
                }}
              >
                <Plus size={14} /> Create New {getDoctypeAlias('Payment Term')}
              </div>
              <div
                className="dropdown-footer-item"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onAdvancedSearch?.();
                  setIsOpen(false);
                }}
              >
                <Search size={14} /> Advanced Search
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedTerm && selectedTerm.id && (
        <button
          type="button"
          onClick={() => onViewDetails?.(selectedTerm.id)}
          className="view-details-btn"
          title={`View ${selectedTerm.term_name} details`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default function PaymentTermsTemplateModal({ isOpen, onClose, initialData, isEditing }) {
  const [formData, setFormData] = useState({
    template_name: "",
    allocate_payment_based_on_terms: false,
    description: "",
    is_active: true,
    rows: [{ ...INITIAL_ROW }]
  });
  const [paymentTerms, setPaymentTerms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [totalPortion, setTotalPortion] = useState(0);
  const [showPaymentTermModal, setShowPaymentTermModal] = useState(false);
  const [editingPaymentTermId, setEditingPaymentTermId] = useState(null);
  const [activeRowIndex, setActiveRowIndex] = useState(null);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [advSearchOptions, setAdvSearchOptions] = useState([]);
  const [currentAdvSearchField, setCurrentAdvSearchField] = useState("");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');
  const currentPathRef = useRef(window.location.pathname + window.location.search);
  
  const isPage = window.location.pathname.includes('/create-payment-terms-template') || 
                 window.location.pathname.includes('/edit-payment-terms-template');

  // Save modal state before navigation
  const saveModalState = () => {
    sessionStorage.setItem('paymentTermsTemplateFormData', JSON.stringify(formData));
    sessionStorage.setItem('paymentTermsTemplateIsOpen', 'true');
    sessionStorage.setItem('navigatingFromPaymentTermsTemplate', 'true');
  };

  // Restore modal state on return
  const restoreModalState = () => {
    const savedFormData = sessionStorage.getItem('paymentTermsTemplateFormData');
    const navigatingBack = sessionStorage.getItem('navigatingFromPaymentTermsTemplate') === 'true';

    if (navigatingBack && savedFormData) {
      try {
        const parsedData = JSON.parse(savedFormData);
        setFormData(parsedData);
        calculateTotal(parsedData.rows);
        sessionStorage.removeItem('navigatingFromPaymentTermsTemplate');
        sessionStorage.removeItem('paymentTermsTemplateFormData');
        return true;
      } catch (err) {
        console.error("Error restoring form data:", err);
      }
    }
    return false;
  };

  // Handle browser back button
  useEffect(() => {
    const handlePopState = (event) => {
      if (showPaymentTermModal || showAdvancedSearch) {
        setShowPaymentTermModal(false);
        setShowAdvancedSearch(false);
        window.history.replaceState(null, '', currentPathRef.current);
        event.preventDefault();
      } else if (!isPage && isOpen) {
        onClose();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showPaymentTermModal, showAdvancedSearch, isOpen, onClose, isPage]);

  // Track modal open/close for history
  useEffect(() => {
    if (isOpen) {
      if (!isPage) {
        window.history.pushState({ modal: 'paymentTermsTemplate' }, '', window.location.href);
      }
      currentPathRef.current = window.location.pathname + window.location.search;
      restoreModalState();
    } else {
      const params = new URLSearchParams(window.location.search);
      if (params.has('modal')) {
        params.delete('modal');
        const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
        window.history.replaceState(null, '', newUrl);
      }
      sessionStorage.removeItem('paymentTermsTemplateFormData');
      sessionStorage.removeItem('paymentTermsTemplateIsOpen');
      sessionStorage.removeItem('navigatingFromPaymentTermsTemplate');
    }
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      fetchPaymentTerms();
      if (initialData && isEditing) {
        setFormData({
          template_name: initialData.template_name || "",
          allocate_payment_based_on_terms: initialData.allocate_payment_based_on_terms || false,
          description: initialData.description || "",
          is_active: initialData.is_active !== undefined ? initialData.is_active : true,
          rows: initialData.rows?.map(row => ({
            payment_term_id: row.payment_term_id,
            invoice_portion: row.invoice_portion,
            term_name: row.payment_term?.term_name || "",
            due_date_based_on: row.payment_term?.due_date_based_on || "",
            credit_days: row.payment_term?.credit_days || 0,
            discount_info: row.payment_term?.discount_value 
              ? `${row.payment_term.discount_value}${row.payment_term.discount_type === "Percentage" ? "%" : " fixed"} discount`
              : ""
          })) || [{ ...INITIAL_ROW }]
        });
        calculateTotal(initialData.rows);
      } else {
        setFormData({
          template_name: "",
          allocate_payment_based_on_terms: false,
          description: "",
          is_active: true,
          rows: [{ ...INITIAL_ROW }]
        });
        setTotalPortion(0);
      }
      setError("");
      setSuccess("");
    }
  }, [isOpen, initialData, isEditing]);

  const fetchPaymentTerms = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/payment-terms?is_active=true`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPaymentTerms(data);
        setAdvSearchOptions(data.map(term => term.term_name));
        return data;
      }
    } catch (e) {
      console.error("Error fetching payment terms", e);
    }
    return null;
  };

  const calculateTotal = (rows) => {
    const total = rows.reduce((sum, row) => sum + (parseFloat(row.invoice_portion) || 0), 0);
    setTotalPortion(total);
    return total;
  };

  const handleRowChange = (index, field, value) => {
    const updatedRows = [...formData.rows];
    
    if (field === 'payment_term_id') {
      const selectedTerm = paymentTerms.find(term => term.id === parseInt(value));
      if (selectedTerm) {
        updatedRows[index] = {
          payment_term_id: selectedTerm.id,
          invoice_portion: updatedRows[index].invoice_portion || 0,
          term_name: selectedTerm.term_name,
          due_date_based_on: selectedTerm.due_date_based_on,
          credit_days: selectedTerm.credit_days,
          discount_info: selectedTerm.discount_value 
            ? `${selectedTerm.discount_value}${selectedTerm.discount_type === "Percentage" ? "%" : " fixed"} discount`
            : ""
        };
      }
    } else if (field === 'invoice_portion') {
      updatedRows[index].invoice_portion = parseFloat(value) || 0;
    }
    
    setFormData(prev => ({ ...prev, rows: updatedRows }));
    calculateTotal(updatedRows);
  };

  const addRow = () => {
    setFormData(prev => ({
      ...prev,
      rows: [...prev.rows, { ...INITIAL_ROW }]
    }));
  };

  const removeRow = (index) => {
    if (formData.rows.length === 1) {
      setError("At least one payment term is required");
      return;
    }
    const updatedRows = formData.rows.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, rows: updatedRows }));
    calculateTotal(updatedRows);
  };

  const handleAdvancedSearch = () => {
    window.history.pushState({ modal: 'advSearch' }, '');
    setShowAdvancedSearch(true);
  };

  const handleAdvancedSearchSelect = (selectedValue) => {
    const foundTerm = paymentTerms.find(term => term.term_name === selectedValue);
    if (foundTerm && formData.rows[0]) {
      handleRowChange(0, 'payment_term_id', foundTerm.id);
    }
    setShowAdvancedSearch(false);
    window.history.replaceState(null, '', currentPathRef.current);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!formData.template_name.trim()) {
      setError("Template name is required");
      setLoading(false);
      return;
    }

    if (totalPortion !== 100) {
      setError(`Invoice portions must total 100%. Current total: ${totalPortion}%`);
      setLoading(false);
      return;
    }

    for (let i = 0; i < formData.rows.length; i++) {
      if (!formData.rows[i].payment_term_id) {
        setError(`Row ${i + 1}: Please select a payment term`);
        setLoading(false);
        return;
      }
      if (!formData.rows[i].invoice_portion || formData.rows[i].invoice_portion <= 0) {
        setError(`Row ${i + 1}: Invoice portion must be greater than 0`);
        setLoading(false);
        return;
      }
    }

    const payload = {
      template_name: formData.template_name,
      allocate_payment_based_on_terms: formData.allocate_payment_based_on_terms,
      description: formData.description,
      is_active: formData.is_active,
      rows: formData.rows.map(row => ({
        payment_term_id: parseInt(row.payment_term_id),
        invoice_portion: parseFloat(row.invoice_portion)
      }))
    };

    try {
      const url = isEditing
        ? `${API_BASE_URL}/payment-terms-templates/${initialData.id}`
        : `${API_BASE_URL}/payment-terms-templates`;
      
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
        setSuccess(isEditing ? "Template updated successfully!" : "Template created successfully!");
        if (!isEditing) {
          sessionStorage.setItem('newlyCreatedPaymentTermsTemplate', formData.template_name);
        }
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to save template");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  const getDueDateLabel = (type) => {
    switch (type) {
      case "Day(s) after invoice date": return "Days from invoice";
      case "Day(s) after the end of the invoice month": return "Days after month end";
      case "Month(s) after the end of the invoice month": return "Months after month end";
      default: return type;
    }
  };

  const handleViewPaymentTerm = (termId) => {
    saveModalState();
    setEditingPaymentTermId(termId);
    setShowPaymentTermModal(true);
  };

  const handleCreatePaymentTerm = (index) => {
    setActiveRowIndex(index);
    saveModalState();
    setEditingPaymentTermId(null);
    setShowPaymentTermModal(true);
  };

  const handleClosePaymentTermModal = async (newTermId) => {
    setShowPaymentTermModal(false);
    setEditingPaymentTermId(null);
    const updatedTerms = await fetchPaymentTerms(); // Refresh the list
    window.history.replaceState(null, '', currentPathRef.current);

    if (newTermId && activeRowIndex !== null && updatedTerms) {
      // Find the term in the updated list
      const selectedTerm = updatedTerms.find(term => term.id === parseInt(newTermId));
      if (selectedTerm) {
        const updatedRows = [...formData.rows];
        updatedRows[activeRowIndex] = {
          payment_term_id: selectedTerm.id,
          invoice_portion: updatedRows[activeRowIndex].invoice_portion || 0,
          term_name: selectedTerm.term_name,
          due_date_based_on: selectedTerm.due_date_based_on,
          credit_days: selectedTerm.credit_days,
          discount_info: selectedTerm.discount_value 
            ? `${selectedTerm.discount_value}${selectedTerm.discount_type === "Percentage" ? "%" : " fixed"} discount`
            : ""
        };
        setFormData(prev => ({ ...prev, rows: updatedRows }));
        calculateTotal(updatedRows);
      }
    }
    setActiveRowIndex(null);
  };

  if (!isOpen) return null;

  const totalColor = totalPortion > 100 ? "#ef4444" : totalPortion === 100 ? "#10b981" : "#f59e0b";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .template-overlay {
          ${isPage ? `
          width: 100%;
          height: calc(100vh - 64px); /* Adjust based on navbar height */
          display: flex;
          background: transparent;
          position: relative;
          z-index: 1;
          ` : `
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
          `}
        }

        .template-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: slide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .template-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .template-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .template-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .template-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .template-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .template-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .template-close {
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

        .template-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .template-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .template-body::-webkit-scrollbar {
          width: 6px;
        }
        .template-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .template-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        .template-content {
          width: 100%;
        }

        .template-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .template-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .template-card-number {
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

        .template-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .template-card-body {
          padding: 24px;
        }

        .template-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .template-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .template-group-full {
          grid-column: span 2;
        }

        .template-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .template-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .template-input,
        .template-select,
        .template-textarea {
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

        .template-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 80px;
        }

        .template-input:focus,
        .template-select:focus,
        .template-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .template-checkbox {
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

        .template-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .template-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .template-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        .helper-text {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 4px;
        }

        .table-container {
          overflow-x: auto;
          width: 100%;
        }

        .terms-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .terms-table th {
          text-align: left;
          padding: 12px 8px;
          background: #faf9fd;
          color: #6b6884;
          font-weight: 600;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #e4e2f0;
        }

        .terms-table td {
          padding: 8px;
          border-bottom: 1px solid #f0eef8;
          vertical-align: middle;
        }

        .term-select {
          width: 100%;
          min-width: 200px;
          padding: 8px 12px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          background: #fff;
          outline: none;
          cursor: pointer;
        }

        .term-select:focus {
          border-color: #0e8a66;
        }

        .searchable-dropdown {
          position: fixed !important;
          background: #fff;
          border: 1.5px solid #e4e2f0;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.15);
          overflow: hidden;
          z-index: 99999;
        }

        .dropdown-search-wrapper {
          display: flex;
          align-items: center;
          padding: 8px 12px;
          border-bottom: 1px solid #f0eef8;
          background: #faf9fd;
        }

        .dropdown-search-icon {
          color: #9b98b8;
          margin-right: 8px;
        }

        .dropdown-search-input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 13px;
          background: transparent;
        }

        .dropdown-list-items {
          max-height: 200px;
          overflow-y: auto;
        }

        .dropdown-item {
          padding: 10px 12px;
          cursor: pointer;
          border-bottom: 1px solid #f0eef8;
          transition: all 0.15s;
        }

        .dropdown-item:hover {
          background: #f8fafc;
        }

        .dropdown-item-name {
          font-weight: 600;
          font-size: 13px;
          color: #1c1b2e;
        }

        .dropdown-item-detail {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 2px;
        }

        .dropdown-item-empty {
          padding: 20px;
          text-align: center;
          color: #9b98b8;
          font-size: 13px;
        }

        .dropdown-footer {
          border-top: 1px solid #f0eef8;
          padding: 8px;
        }

        .dropdown-footer-item {
          padding: 8px 12px;
          cursor: pointer;
          color: #0e8a66;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 8px;
          transition: all 0.15s;
        }

        .dropdown-footer-item:hover {
          background: #e0f2e9;
        }

        .view-details-btn {
          height: 38px;
          width: 38px;
          padding: 0;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          background: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s;
          flex-shrink: 0;
        }

        .view-details-btn:hover {
          border-color: #0e8a66;
          color: #0e8a66;
        }

        .portion-input {
          width: 100px;
          padding: 8px 10px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          text-align: right;
        }

        .portion-input:focus {
          border-color: #0e8a66;
        }

        .remove-row-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #e74c3c;
          padding: 6px;
          border-radius: 6px;
          transition: all 0.15s;
        }

        .remove-row-btn:hover {
          background: #fee2e2;
        }

        .add-row-btn {
          margin-top: 16px;
          padding: 10px 16px;
          background: #f5f4fb;
          border: 1.5px dashed #c0bde0;
          border-radius: 10px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #0e8a66;
          transition: all 0.15s;
        }

        .add-row-btn:hover {
          background: #edeaf8;
          border-color: #0e8a66;
        }

        .total-bar {
          margin-top: 16px;
          padding: 12px 16px;
          background: #faf9fd;
          border-radius: 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .total-label {
          font-size: 13px;
          font-weight: 600;
          color: #6b6884;
        }

        .total-value {
          font-size: 18px;
          font-weight: 700;
        }

        .total-warning {
          font-size: 11px;
          margin-top: 8px;
          padding: 8px 12px;
          border-radius: 8px;
        }

        .alert-message {
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
        }

        .alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }

        .alert-success {
          background: #e0f2e9;
          color: #0a6b50;
          border: 1px solid #b4dfcf;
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

        .template-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .template-btn {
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

        .template-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .template-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .template-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .template-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .template-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .template-spinner {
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
          .template-header {
            padding: 0 20px;
          }
          .template-body {
            padding: 20px;
          }
          .template-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .template-btn {
            width: 100%;
            justify-content: center;
          }
          .template-grid {
            grid-template-columns: 1fr;
          }
          .template-group-full {
            grid-column: span 1;
          }
          .terms-table {
            font-size: 11px;
          }
          .portion-input {
            width: 70px;
          }
          .term-select {
            min-width: 150px;
          }
        }
      `}</style>

      <div className={`template-overlay ${isPage ? 'is-page' : ''}`} onClick={!isPage ? onClose : undefined}>
        <div className="template-modal" onClick={e => e.stopPropagation()}>
          <div className="template-header">
            <div className="template-header-left">
              <div className="template-header-icon">
                <Calendar size={18} />
              </div>
              <h2 className="template-title">
                {isEditing ? "Edit Payment Template" : "New Payment Template"}
                <span className="template-subtitle">— {isEditing ? "Modify payment schedule" : "Create payment schedule"}</span>
              </h2>
            </div>
            {!isPage && <button className="template-close" onClick={onClose}>—</button>}
          </div>

          <div className="template-body">
            <div className="template-content">
              {/* Card 1: Template Information */}
              <div className="template-card">
                <div className="template-card-header">
                  <div className="template-card-number">1</div>
                  <div className="template-card-title">Template Information</div>
                </div>
                <div className="template-card-body">
                  <div className="template-grid">
                    <div className="template-group template-group-full">
                      <label className="template-label template-label-required">Template Name</label>
                      <input
                        type="text"
                        className="template-input"
                        value={formData.template_name}
                        onChange={(e) => setFormData({ ...formData, template_name: e.target.value })}
                        placeholder="e.g., Net 30, 50-50 Payment Plan, 30-70 Split"
                      />
                      <div className="helper-text">Unique name for this payment schedule</div>
                    </div>

                    <div className="template-group template-group-full">
                      <label className="template-checkbox">
                        <input
                          type="checkbox"
                          checked={formData.allocate_payment_based_on_terms}
                          onChange={(e) => setFormData({ ...formData, allocate_payment_based_on_terms: e.target.checked })}
                        />
                        <span>Allocate Payment Based On Payment Terms</span>
                      </label>
                      <div className="helper-text">When enabled, payments are automatically split according to payment term percentages</div>
                    </div>

                    <div className="template-group template-group-full">
                      <label className="template-label">Description</label>
                      <textarea
                        className="template-textarea"
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Optional description of this payment template..."
                      />
                    </div>

                    <div className="template-group">
                      <label className="template-checkbox">
                        <input
                          type="checkbox"
                          checked={formData.is_active}
                          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        />
                        <span>Active</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Payment Terms */}
              <div className="template-card">
                <div className="template-card-header">
                  <div className="template-card-number">2</div>
                  <div className="template-card-title">Payment Terms</div>
                </div>
                <div className="template-card-body">
                  <div className="table-container">
                    <table className="terms-table">
                      <thead>
                        <tr>
                          <th style={{ width: '30px' }}>#</th>
                          <th>Payment Term</th>
                          <th>Description</th>
                          <th>Invoice Portion (%)</th>
                          <th>Due Date Based On</th>
                          <th>Credit Days</th>
                          <th style={{ width: '40px' }}>✕</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.rows.map((row, index) => (
                          <tr key={index}>
                            <td style={{ textAlign: 'center' }}>{index + 1}</td>
                            <td>
                              <SearchablePaymentTermSelect
                                value={row.payment_term_id}
                                onChange={(value) => handleRowChange(index, 'payment_term_id', value)}
                                paymentTerms={paymentTerms}
                                onViewDetails={handleViewPaymentTerm}
                                onCreateNew={() => handleCreatePaymentTerm(index)}
                                onAdvancedSearch={handleAdvancedSearch}
                              />
                            </td>
                            <td>
                              <div style={{ fontSize: '12px', color: '#6b6884', minWidth: '120px' }}>
                                {row.discount_info || (row.term_name ? `Standard ${row.term_name}` : '—')}
                              </div>
                            </td>
                            <td>
                              <input
                                type="number"
                                className="portion-input"
                                value={row.invoice_portion || ''}
                                onChange={(e) => handleRowChange(index, 'invoice_portion', e.target.value)}
                                min="0"
                                max="100"
                                step="0.01"
                              />
                              <span style={{ marginLeft: '4px' }}>%</span>
                            </td>
                            <td>
                              <div style={{ fontSize: '12px', color: '#1c1b2e', minWidth: '100px' }}>
                                {row.due_date_based_on ? getDueDateLabel(row.due_date_based_on) : '—'}
                              </div>
                            </td>
                            <td>
                              <div style={{ fontSize: '12px', color: '#1c1b2e' }}>
                                {row.credit_days > 0 ? `${row.credit_days} days` : '—'}
                              </div>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="remove-row-btn"
                                onClick={() => removeRow(index)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button type="button" className="add-row-btn" onClick={addRow}>
                    <Plus size={14} />
                    Add Payment Term
                  </button>

                  <div className="total-bar">
                    <span className="total-label">Total Portion:</span>
                    <span className="total-value" style={{ color: totalColor }}>
                      {totalPortion}%
                    </span>
                  </div>
                  
                  {totalPortion !== 100 && (
                    <div className="total-warning" style={{ 
                      background: totalPortion > 100 ? '#fee2e2' : '#fef3c7',
                      color: totalPortion > 100 ? '#991b1b' : '#92400e'
                    }}>
                      {totalPortion > 100 
                        ? `Total exceeds 100% by ${totalPortion - 100}%. Please reduce some portions.`
                        : `Total is ${totalPortion}%. Add ${100 - totalPortion}% more to reach 100%.`
                      }
                    </div>
                  )}
                  
                  {totalPortion === 100 && totalPortion > 0 && (
                    <div className="total-warning" style={{ 
                      background: '#e0f2e9',
                      color: '#0a6b50'
                    }}>
                      ? Perfect! Total portion equals 100%
                    </div>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="alert-message alert-error" style={{ marginTop: '20px' }}>
                <AlertCircle size={16} />
                {error}
              </div>
            )}
            {success && (
              <div className="alert-message alert-success" style={{ marginTop: '20px' }}>
                <CheckCircle size={16} />
                {success}
              </div>
            )}
          </div>

          <div className="template-footer">
            <button 
              type="button" 
              className="template-btn template-btn-secondary" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="template-btn template-btn-primary" 
              onClick={handleSubmit} 
              disabled={loading || totalPortion !== 100}
            >
              {loading ? (
                <>
                  <div className="template-spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Calendar size={16} />
                  {isEditing ? "Update Template" : "Create Template"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Payment Term Modal */}
      {showPaymentTermModal && (
        <PaymentTermModal
          isOpen={showPaymentTermModal}
          onClose={handleClosePaymentTermModal}
          initialData={paymentTerms.find(pt => pt.id === editingPaymentTermId)}
          isEditing={!!editingPaymentTermId}
        />
      )}

      {/* Advanced Search Modal */}
      {showAdvancedSearch && (
        <AdvancedSearchModal
          title="Payment Terms"
          options={advSearchOptions}
          onSelect={handleAdvancedSearchSelect}
          onClose={() => {
            setShowAdvancedSearch(false);
            window.history.replaceState(null, '', currentPathRef.current);
          }}
        />
      )}
    </>
  );
}




