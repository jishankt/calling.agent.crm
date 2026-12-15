import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Calendar,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  MoreVertical,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PaymentTermModal from "./PaymentTermModal";
import ToggleSwitch from "../common/ToggleSwitch";
import CustomizeFormModal from "../CustomizeFormModal";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";

const INITIAL_ROW = {
  payment_term_id: "",
  invoice_portion: "",
  term_name: "",
  description: "",
  due_date_based_on: "Day(s) after invoice date",
  credit_days: 0,
  discount_info: ""
};

// Searchable Payment Term Dropdown matching Quotation style
function SearchablePaymentTermSelect({
  value,
  onChange,
  paymentTerms = [],
  onViewDetails,
  onCreateNew,
  loading = false,
  disabled = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownPos, setDropdownPos] = useState({ top: 0, bottom: "auto", left: 0, width: 260 });
  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.getAttribute("data-theme") === "dark" ||
      document.body.getAttribute("data-theme") === "dark" ||
      document.documentElement.classList.contains("dark");
  });
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const checkDark = () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark" ||
        document.body.getAttribute("data-theme") === "dark" ||
        document.documentElement.classList.contains("dark");
      setIsDark(dark);
    };

    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    observer.observe(document.body, { attributes: true, attributeFilter: ["data-theme", "class"] });

    return () => observer.disconnect();
  }, []);

  const selectedTerm = paymentTerms.find(term => String(term.id) === String(value));
  const displayValue = isOpen ? searchTerm : (selectedTerm ? selectedTerm.term_name : "");

  const updatePosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < 180 && rect.top > spaceBelow;
      const targetWidth = Math.max(rect.width, 240);
      const screenW = window.innerWidth || 360;
      const clampedLeft = Math.max(8, Math.min(rect.left, screenW - targetWidth - 8));
      setDropdownPos({
        top: openUpward ? "auto" : `${rect.bottom + 4}px`,
        bottom: openUpward ? `${window.innerHeight - rect.top + 4}px` : "auto",
        left: `${clampedLeft}px`,
        width: `${Math.min(targetWidth, screenW - 16)}px`
      });
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      return;
    }

    updatePosition();

    const handleScrollOrResize = () => {
      updatePosition();
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    const handleClickOutside = (e) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target) &&
        inputRef.current && !inputRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const filteredTerms = (paymentTerms || []).filter(term => {
    if (!term) return false;
    const query = (isOpen ? searchTerm : "").toLowerCase().trim();
    if (!query) return true;
    const name = (term.term_name || "").toLowerCase();
    return name.includes(query);
  });

  return (
    <div style={{ display: "flex", gap: "6px", alignItems: "center", width: "100%" }}>
      <div style={{ flex: 1, position: "relative" }}>
        <input
          ref={inputRef}
          type="text"
          className="clp-input"
          style={{ width: "100%" }}
          value={displayValue}
          placeholder={loading ? "Loading..." : "Search Payment Term..."}
          disabled={disabled || loading}
          autoComplete="off"
          onFocus={() => {
            setSearchTerm(selectedTerm ? selectedTerm.term_name : "");
            updatePosition();
            setIsOpen(true);
          }}
          onClick={() => {
            setSearchTerm(selectedTerm ? selectedTerm.term_name : "");
            updatePosition();
            setIsOpen(true);
          }}
          onChange={(e) => {
            const val = e.target.value;
            setSearchTerm(val);
            if (!isOpen) {
              updatePosition();
              setIsOpen(true);
            }
            if (val === "") {
              onChange("");
            }
          }}
        />

        {isOpen && !loading && !disabled && createPortal(
          <div
            ref={dropdownRef}
            className={`clp-payment-term-dropdown ${isDark ? 'dark-mode' : ''}`}
            data-theme={isDark ? 'dark' : 'light'}
            style={{
              position: "fixed",
              top: dropdownPos.top,
              bottom: dropdownPos.bottom,
              left: dropdownPos.left,
              width: dropdownPos.width,
              zIndex: 999999,
              maxHeight: "260px",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              boxSizing: "border-box"
            }}
          >
            {/* Options List */}
            <div className="clp-payment-term-list" style={{ flex: 1, overflowY: "auto", maxHeight: "200px" }}>
              {filteredTerms.length > 0 ? (
                filteredTerms.map((term) => (
                  <div
                    key={term.id}
                    className="clp-payment-term-option"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onChange(term.id);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                  >
                    <span style={{ fontWeight: 500 }}>{term.term_name}</span>
                  </div>
                ))
              ) : (
                <div className="clp-payment-term-empty">
                  No payment terms found
                </div>
              )}
            </div>

            {/* Create New Item */}
            {onCreateNew && (
              <div
                className="clp-payment-term-create-btn"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  onCreateNew();
                }}
              >
                + Create a new {getDoctypeAlias('Payment Term')}
              </div>
            )}
          </div>,
          document.body
        )}
      </div>

      {selectedTerm && selectedTerm.id && (
        <button
          type="button"
          onClick={() => onViewDetails?.(selectedTerm.id)}
          className="ptt-view-details-btn"
          title={`View ${selectedTerm.term_name} details`}
        >
          <ExternalLink size={13} />
        </button>
      )}
    </div>
  );
}

export default function PaymentTermsTemplateModal({ isOpen = true, onClose, initialData, isEditing, onSubmit, onSuccess }) {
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
  const errorRef = useRef(null);

  const scrollErrorIntoView = () => {
    setTimeout(() => {
      if (errorRef.current) {
        errorRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }, 50);
  };

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');
  const navigate = useNavigate();
  const location = useLocation();
  const currentPathRef = useRef(window.location.pathname + window.location.search);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  useDocTypeCustomization("Payment Terms Template", {
    form: formData,
    setForm: setFormData,
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    const discovered = discoverFormLayoutFromDOM();
    if (discovered && discovered.length > 0) {
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const isPage = window.location.pathname.includes('/create-payment-terms-template') ||
    window.location.pathname.includes('/edit-payment-terms-template');

  const handleClose = () => {
    if (location.state?.returnUrl || location.state?.returnTo) {
      navigate(location.state.returnUrl || location.state.returnTo);
    } else if (onClose) {
      onClose();
    } else {
      navigate(-1);
    }
  };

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
      } catch (e) {
        console.error("Failed to restore modal state", e);
      }
    }
  };

  // Handle browser back button
  useEffect(() => {
    const handlePopState = (event) => {
      if (showPaymentTermModal) {
        setShowPaymentTermModal(false);
        window.history.replaceState(null, '', currentPathRef.current);
        event.preventDefault();
      } else if (!isPage && isOpen) {
        handleClose();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showPaymentTermModal, isOpen, isPage]);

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
  }, [isOpen]);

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
            description: row.description || row.payment_term?.description || (row.payment_term?.term_name ? `Standard ${row.payment_term.term_name}` : ""),
            due_date_based_on: row.due_date_based_on || row.payment_term?.due_date_based_on || "Day(s) after invoice date",
            credit_days: row.credit_days !== undefined ? row.credit_days : (row.payment_term?.credit_days || 0),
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
        return data;
      }
    } catch (e) {
      console.error("Error fetching payment terms", e);
    }
    return null;
  };

  const calculateTotal = (rows) => {
    const total = rows.reduce((sum, row) => sum + (parseFloat(row.invoice_portion) || 0), 0);
    const rounded = Math.round(total * 100) / 100;
    setTotalPortion(rounded);
    return rounded;
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    if (!paymentTerms || paymentTerms.length === 0) return;
    setFormData((prev) => {
      const prevRows = prev.rows || [];
      let changed = false;
      const nextRows = prevRows.map((row) => {
        const key = row.payment_term_id || row.term_name;
        if (key && !row.description) {
          const selectedTerm = paymentTerms.find(
            (t) => String(t.id) === String(key) || t.term_name === key
          );
          if (selectedTerm) {
            changed = true;
            return {
              ...row,
              payment_term_id: selectedTerm.id,
              term_name: selectedTerm.term_name,
              description: selectedTerm.description || (selectedTerm.term_name ? `Standard ${selectedTerm.term_name}` : ""),
              due_date_based_on: selectedTerm.due_date_based_on || row.due_date_based_on || "Day(s) after invoice date",
              credit_days: selectedTerm.credit_days !== undefined ? selectedTerm.credit_days : (row.credit_days || 0),
              discount_info: selectedTerm.discount_value
                ? `${selectedTerm.discount_value}${selectedTerm.discount_type === "Percentage" ? "%" : " fixed"} discount`
                : row.discount_info || ""
            };
          }
        }
        return row;
      });
      return changed ? { ...prev, rows: nextRows } : prev;
    });
  }, [paymentTerms, formData.rows]);

  const handleRowChange = (index, field, value) => {
    const updatedRows = [...formData.rows];

    if (field === 'payment_term_id') {
      if (!value) {
        updatedRows[index] = {
          ...updatedRows[index],
          payment_term_id: "",
          term_name: "",
          description: "",
          due_date_based_on: "Day(s) after invoice date",
          credit_days: 0,
          discount_info: ""
        };
      } else {
        const selectedTerm = paymentTerms.find(term => String(term.id) === String(value));
        if (selectedTerm) {
          updatedRows[index] = {
            ...updatedRows[index],
            payment_term_id: selectedTerm.id,
            term_name: selectedTerm.term_name,
            description: selectedTerm.description || updatedRows[index].description || (selectedTerm.term_name ? `Standard ${selectedTerm.term_name}` : ""),
            due_date_based_on: selectedTerm.due_date_based_on || updatedRows[index].due_date_based_on || "Day(s) after invoice date",
            credit_days: selectedTerm.credit_days !== undefined ? selectedTerm.credit_days : (updatedRows[index].credit_days || 0),
            discount_info: selectedTerm.discount_value
              ? `${selectedTerm.discount_value}${selectedTerm.discount_type === "Percentage" ? "%" : " fixed"} discount`
              : ""
          };
        } else {
          updatedRows[index] = {
            ...updatedRows[index],
            payment_term_id: value
          };
        }
      }
    } else {
      updatedRows[index] = {
        ...updatedRows[index],
        [field]: value
      };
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
      scrollErrorIntoView();
      return;
    }
    const updatedRows = formData.rows.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, rows: updatedRows }));
    calculateTotal(updatedRows);
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.template_name?.trim()) {
      setError("Please enter a Template Name");
      scrollErrorIntoView();
      return;
    }

    if (!formData.rows || formData.rows.length === 0) {
      setError("At least one payment term row is required");
      scrollErrorIntoView();
      return;
    }

    for (let i = 0; i < formData.rows.length; i++) {
      const row = formData.rows[i];
      if (!row.payment_term_id) {
        setError(`Row ${i + 1}: Please select a payment term`);
        scrollErrorIntoView();
        return;
      }
      const portionVal = parseFloat(row.invoice_portion);
      if (isNaN(portionVal) || portionVal <= 0) {
        setError(`Row ${i + 1}: Invoice portion must be greater than 0%`);
        scrollErrorIntoView();
        return;
      }
    }

    const currentTotal = formData.rows.reduce((sum, row) => sum + (parseFloat(row.invoice_portion) || 0), 0);
    const roundedTotal = Math.round(currentTotal * 100) / 100;
    if (Math.abs(roundedTotal - 100) > 0.01) {
      setError(`Invoice portions must sum to 100%. Current total: ${roundedTotal}%`);
      scrollErrorIntoView();
      return;
    }

    setLoading(true);

    const authToken = localStorage.getItem('access_token') || localStorage.getItem('token');
    const payload = {
      template_name: formData.template_name.trim(),
      allocate_payment_based_on_terms: !!formData.allocate_payment_based_on_terms,
      description: formData.description || "",
      is_active: formData.is_active !== undefined ? !!formData.is_active : true,
      rows: formData.rows.map(row => ({
        payment_term_id: parseInt(row.payment_term_id, 10),
        invoice_portion: parseFloat(row.invoice_portion)
      }))
    };

    try {
      const url = isEditing && initialData?.id
        ? `${API_BASE_URL}/payment-terms-templates/${initialData.id}`
        : `${API_BASE_URL}/payment-terms-templates`;

      const method = isEditing && initialData?.id ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const createdData = await response.json();
        setSuccess(isEditing ? "Template updated successfully!" : "Template created successfully!");
        if (!isEditing && formData.template_name) {
          sessionStorage.setItem('newlyCreatedPaymentTermsTemplate', formData.template_name);
        }
        setTimeout(() => {
          if (onSubmit) onSubmit(createdData);
          if (onSuccess) onSuccess(createdData);
          if (location.state?.returnUrl || location.state?.returnTo) {
            navigate(location.state.returnUrl || location.state.returnTo, {
              state: { ...location.state, newPaymentTermsTemplate: createdData.template_name }
            });
          } else if (onClose) {
            onClose(createdData);
          } else {
            navigate(-1);
          }
        }, 600);
      } else {
        let errorMsg = "Failed to save template";
        try {
          const errorData = await response.json();
          if (typeof errorData?.detail === 'string') {
            errorMsg = errorData.detail;
          } else if (Array.isArray(errorData?.detail)) {
            errorMsg = errorData.detail
              .map(d => (typeof d === 'string' ? d : d.msg || JSON.stringify(d)))
              .join(', ');
          } else if (errorData?.detail && typeof errorData.detail === 'object') {
            errorMsg = errorData.detail.msg || JSON.stringify(errorData.detail);
          } else if (errorData?.message) {
            errorMsg = errorData.message;
          }
        } catch {
          errorMsg = `Server error (${response.status}): ${response.statusText}`;
        }
        setError(errorMsg);
        scrollErrorIntoView();
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
      scrollErrorIntoView();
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
    const updatedTerms = await fetchPaymentTerms();
    window.history.replaceState(null, '', currentPathRef.current);

    if (newTermId && activeRowIndex !== null && updatedTerms) {
      const selectedTerm = updatedTerms.find(term => String(term.id) === String(newTermId));
      if (selectedTerm) {
        const updatedRows = [...formData.rows];
        updatedRows[activeRowIndex] = {
          ...updatedRows[activeRowIndex],
          payment_term_id: selectedTerm.id,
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

  return (
    <>
      <style>{`
        .ptt-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.5);
          backdrop-filter: blur(4px);
          z-index: 1050;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .ptt-modal-overlay.is-inline-page {
          position: relative;
          z-index: 1;
          background: transparent;
          backdrop-filter: none;
        }

        .ptt-modal-overlay .clp-page {
          height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #F8FAFC);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        .ptt-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 13px;
          margin-bottom: 14px;
        }

        .ptt-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #15803d;
          font-size: 13px;
          margin-bottom: 14px;
        }

        .ptt-checkbox-wrap {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 12.5px;
          font-weight: 500;
          color: var(--clp-text-primary, #0f172a);
          padding-top: 4px;
        }

        .ptt-checkbox-wrap input[type="checkbox"] {
          width: 15px;
          height: 15px;
          accent-color: var(--clp-primary, #2563EB);
          cursor: pointer;
          border-radius: 4px;
        }

        .ptt-helper-text {
          font-size: 11px;
          color: var(--clp-text-muted, #94a3b8);
          margin-top: 3px;
          display: block;
        }

        .ptt-table-wrap {
          width: 100%;
          overflow-x: auto;
          border: 1px solid var(--clp-border, #E2E8F0);
          border-radius: 8px;
          background: var(--clp-card-bg, #FFFFFF);
        }

        .ptt-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        .ptt-table th {
          padding: 8px 12px;
          background: var(--clp-card-header-bg, #F8FAFC);
          border-bottom: 1px solid var(--clp-border, #E2E8F0);
          font-weight: 600;
          color: var(--clp-text-secondary, #475569);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          text-align: left;
          white-space: nowrap;
        }

        .ptt-table td {
          padding: 7px 10px;
          border-bottom: 1px solid var(--clp-border-subtle, #F1F5F9);
          vertical-align: middle;
          color: var(--clp-text-primary, #0f172a);
        }

        .ptt-table tr:last-child td {
          border-bottom: none;
        }

        .ptt-row-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 6px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--clp-text-muted, #94a3b8);
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .ptt-row-action-btn:hover {
          color: #ef4444;
          background: #fef2f2;
          border-color: #fee2e2;
        }

        .clp-add-row-btn {
          margin-top: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 30px;
          padding: 0 14px;
          border-radius: 6px;
          border: 1px dashed var(--clp-border, #cbd5e1);
          background: #ffffff;
          color: #2563eb;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: inherit;
          box-sizing: border-box;
        }

        .clp-add-row-btn:hover {
          background: #f8fafc;
          border-color: #2563eb;
          color: #1d4ed8;
        }

        [data-theme="dark"] .clp-add-row-btn,
        html[data-theme="dark"] .clp-add-row-btn {
          border-color: #2A3B4E !important;
          background: #0D151F !important;
          color: #38bdf8 !important;
        }

        [data-theme="dark"] .clp-add-row-btn:hover,
        html[data-theme="dark"] .clp-add-row-btn:hover {
          border-color: #38bdf8 !important;
          background: #151F2B !important;
        }

        .ptt-portion-wrapper {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .ptt-portion-input {
          width: 76px !important;
          text-align: right !important;
          padding-right: 6px !important;
        }

        .ptt-portion-symbol {
          font-size: 12px;
          font-weight: 600;
          color: var(--clp-text-muted, #94a3b8);
        }

        .ptt-table-input {
          height: 32px !important;
          font-size: 12px !important;
          padding: 0 8px !important;
          border-radius: 6px !important;
          border: 1px solid var(--clp-border, #cbd5e1) !important;
          background: var(--clp-input-bg, #ffffff) !important;
          color: var(--clp-text, #0f172a) !important;
          box-sizing: border-box !important;
          outline: none;
        }

        .ptt-table-input:focus {
          border-color: #2563eb !important;
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12) !important;
        }

        [data-theme="dark"] .ptt-table-input,
        html[data-theme="dark"] .ptt-table-input {
          border-color: #2A3B4E !important;
          background: #111A24 !important;
          color: #F1F5F9 !important;
        }

        [data-theme="dark"] .ptt-table-input:focus,
        html[data-theme="dark"] .ptt-table-input:focus {
          border-color: #38bdf8 !important;
          box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2) !important;
        }

        .ptt-credit-input {
          text-align: right !important;
          padding-right: 8px !important;
        }

        .ptt-total-bar {
          margin-top: 14px;
          padding: 10px 14px;
          border-radius: 8px;
          background: var(--clp-card-header-bg, #F8FAFC);
          border: 1px solid var(--clp-border, #E2E8F0);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }

        .ptt-total-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .ptt-total-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--clp-text-secondary, #475569);
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .ptt-total-value {
          font-size: 15px;
          font-weight: 700;
          letter-spacing: -0.01em;
        }

        .ptt-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 9px;
          border-radius: 9999px;
          font-size: 11px;
          font-weight: 600;
        }

        .ptt-status-perfect {
          background: #dcfce7;
          color: #15803d;
          border: 1px solid #bbf7d0;
        }

        .ptt-status-excess {
          background: #fee2e2;
          color: #b91c1c;
          border: 1px solid #fecaca;
        }

        .ptt-status-pending {
          background: #fef3c7;
          color: #b45309;
          border: 1px solid #fde68a;
        }

        .ptt-term-select-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .ptt-view-details-btn {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: 1px solid var(--clp-border, #E2E8F0);
          background: var(--clp-card-bg, #FFFFFF);
          color: var(--clp-text-secondary, #475569);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s ease;
          flex-shrink: 0;
        }

        .ptt-view-details-btn:hover {
          border-color: var(--clp-primary, #2563EB);
          color: var(--clp-primary, #2563EB);
          background: var(--clp-card-hover, #F8FAFC);
        }

        /* ── PAYMENT TERM DROPDOWN (LIGHT & DARK THEMES) ── */
        .clp-payment-term-dropdown {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          box-shadow: 0 10px 25px -5px rgba(15,23,42,0.18), 0 4px 6px -2px rgba(15,23,42,0.06);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
        }

        .clp-payment-term-list {
          flex: 1;
          overflow-y: auto;
          max-height: 200px;
        }

        .clp-payment-term-list::-webkit-scrollbar {
          width: 5px;
        }

        .clp-payment-term-list::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }

        .clp-payment-term-option {
          padding: 10px 14px;
          cursor: pointer;
          font-size: 13px;
          color: #0f172a;
          border-bottom: 1px solid #f1f5f9;
          background: transparent;
          transition: background 0.12s ease, color 0.12s ease;
          display: flex;
          align-items: center;
        }

        .clp-payment-term-option:hover {
          background: #f8fafc;
          color: #0f172a;
        }

        .clp-payment-term-option:last-child {
          border-bottom: none;
        }

        .clp-payment-term-empty {
          padding: 12px 14px;
          color: #94a3b8;
          font-size: 12.5px;
          font-style: italic;
        }

        .clp-payment-term-create-btn {
          padding: 11px 14px;
          cursor: pointer;
          font-weight: 600;
          color: #099268;
          font-size: 13px;
          border-top: 1px solid #e2e8f0;
          background: #ffffff;
          display: flex;
          align-items: center;
          gap: 4px;
          transition: background 0.12s ease, color 0.12s ease;
        }

        .clp-payment-term-create-btn:hover {
          background: rgba(9, 146, 104, 0.08);
        }

        .sub-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1150;
        }

        [data-theme="dark"] .ptt-table th,
        html[data-theme="dark"] .ptt-table th {
          background: #111C28 !important;
          border-color: #263445 !important;
          color: #94A3B8 !important;
        }

        [data-theme="dark"] .ptt-table td,
        html[data-theme="dark"] .ptt-table td {
          border-color: #1E293B !important;
          color: #F1F5F9 !important;
        }

        [data-theme="dark"] .ptt-table-wrap,
        html[data-theme="dark"] .ptt-table-wrap {
          border-color: #263445 !important;
          background: #0D151F !important;
        }

        [data-theme="dark"] .ptt-total-bar,
        html[data-theme="dark"] .ptt-total-bar {
          background: #111C28 !important;
          border-color: #263445 !important;
        }

        [data-theme="dark"] .ptt-view-details-btn,
        html[data-theme="dark"] .ptt-view-details-btn {
          background: #0D151F !important;
          border-color: #263445 !important;
          color: #94A3B8 !important;
        }

        [data-theme="dark"] .ptt-view-details-btn:hover,
        html[data-theme="dark"] .ptt-view-details-btn:hover {
          border-color: #00A878 !important;
          color: #00A878 !important;
        }

        /* Dark Mode Overrides for Payment Term Dropdown */
        .clp-payment-term-dropdown.dark-mode,
        .clp-payment-term-dropdown[data-theme="dark"],
        html[data-theme="dark"] .clp-payment-term-dropdown,
        [data-theme="dark"] .clp-payment-term-dropdown,
        body[data-theme="dark"] .clp-payment-term-dropdown,
        html.dark .clp-payment-term-dropdown {
          background: #111A24 !important;
          border-color: #263445 !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.3) !important;
        }

        .clp-payment-term-dropdown.dark-mode .clp-payment-term-list::-webkit-scrollbar-thumb,
        .clp-payment-term-dropdown[data-theme="dark"] .clp-payment-term-list::-webkit-scrollbar-thumb,
        html[data-theme="dark"] .clp-payment-term-list::-webkit-scrollbar-thumb,
        [data-theme="dark"] .clp-payment-term-list::-webkit-scrollbar-thumb,
        body[data-theme="dark"] .clp-payment-term-list::-webkit-scrollbar-thumb,
        html.dark .clp-payment-term-list::-webkit-scrollbar-thumb {
          background: #263445 !important;
        }

        .clp-payment-term-dropdown.dark-mode .clp-payment-term-option,
        .clp-payment-term-dropdown[data-theme="dark"] .clp-payment-term-option,
        html[data-theme="dark"] .clp-payment-term-option,
        [data-theme="dark"] .clp-payment-term-option,
        body[data-theme="dark"] .clp-payment-term-option,
        html.dark .clp-payment-term-option {
          color: #F1F5F9 !important;
          border-bottom-color: #1E293B !important;
          background: transparent !important;
        }

        .clp-payment-term-dropdown.dark-mode .clp-payment-term-option:hover,
        .clp-payment-term-dropdown[data-theme="dark"] .clp-payment-term-option:hover,
        html[data-theme="dark"] .clp-payment-term-option:hover,
        [data-theme="dark"] .clp-payment-term-option:hover,
        body[data-theme="dark"] .clp-payment-term-option:hover,
        html.dark .clp-payment-term-option:hover {
          background: #151F2B !important;
          color: #00A878 !important;
        }

        .clp-payment-term-dropdown.dark-mode .clp-payment-term-empty,
        .clp-payment-term-dropdown[data-theme="dark"] .clp-payment-term-empty,
        html[data-theme="dark"] .clp-payment-term-empty,
        [data-theme="dark"] .clp-payment-term-empty,
        body[data-theme="dark"] .clp-payment-term-empty,
        html.dark .clp-payment-term-empty {
          color: #64748B !important;
        }

        .clp-payment-term-dropdown.dark-mode .clp-payment-term-create-btn,
        .clp-payment-term-dropdown[data-theme="dark"] .clp-payment-term-create-btn,
        html[data-theme="dark"] .clp-payment-term-create-btn,
        [data-theme="dark"] .clp-payment-term-create-btn,
        body[data-theme="dark"] .clp-payment-term-create-btn,
        html.dark .clp-payment-term-create-btn {
          color: #00A878 !important;
          border-top-color: #263445 !important;
          background: #111A24 !important;
        }

        .clp-payment-term-dropdown.dark-mode .clp-payment-term-create-btn:hover,
        .clp-payment-term-dropdown[data-theme="dark"] .clp-payment-term-create-btn:hover,
        html[data-theme="dark"] .clp-payment-term-create-btn:hover,
        [data-theme="dark"] .clp-payment-term-create-btn:hover,
        body[data-theme="dark"] .clp-payment-term-create-btn:hover,
        html.dark .clp-payment-term-create-btn:hover {
          background: rgba(0, 168, 120, 0.14) !important;
        }

        /* ================================================================
           RESPONSIVE STYLES
           ================================================================ */
        @media (max-width: 1024px) {
          .clp-header {
            padding: 0 16px !important;
          }
          .clp-workspace {
            padding: 16px 12px !important;
          }
          .clp-container {
            max-width: 100% !important;
            padding: 0 8px !important;
          }
          .clp-grid-2 {
            gap: 16px !important;
          }
        }

        @media (max-width: 768px) {
          .ptt-modal-overlay .clp-page {
            height: 100vh !important;
            overflow-y: auto !important;
            -webkit-overflow-scrolling: touch !important;
          }
          .clp-header {
            height: 48px !important;
            min-height: 48px !important;
            padding: 0 10px !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 6px !important;
            position: sticky !important;
            top: 0 !important;
            z-index: 100 !important;
          }
          .clp-header-left {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            gap: 6px !important;
            min-width: 0 !important;
            flex: 1 1 auto !important;
            align-items: center !important;
            overflow: hidden !important;
          }
          .uiverse-back-btn {
            width: 82px !important;
            min-width: 82px !important;
            height: 28px !important;
            min-height: 28px !important;
            padding: 0 4px !important;
            flex-shrink: 0 !important;
          }
          .uiverse-back-btn .btn-label {
            font-size: 10.5px !important;
          }
          .clp-title-row {
            display: flex !important;
            align-items: center !important;
            gap: 6px !important;
            min-width: 0 !important;
            overflow: hidden !important;
          }
          .clp-title {
            font-size: 12.5px !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            max-width: 140px !important;
            min-width: 0 !important;
          }
          .clp-status-pill {
            font-size: 8px !important;
            padding: 2px 6px !important;
            flex-shrink: 0 !important;
            white-space: nowrap !important;
          }
          .clp-header-actions {
            display: flex !important;
            align-items: center !important;
            gap: 6px !important;
            flex-shrink: 0 !important;
            margin-left: auto !important;
          }
          .clp-header-actions .clp-btn {
            padding: 4px 8px !important;
            font-size: 11px !important;
            height: 28px !important;
          }
          .clp-save-btn-compact .button-inner {
            height: 28px !important;
            min-height: 28px !important;
            padding: 0 8px !important;
          }
          .clp-save-btn-compact .button-inner span {
            font-size: 10.5px !important;
          }
          .clp-workspace {
            padding: 10px 8px 30px !important;
            overflow-y: visible !important;
          }
          .clp-container {
            padding: 0 !important;
            max-width: 100% !important;
          }
          .clp-main-content-layout {
            gap: 12px !important;
          }
          .clp-form-column {
            width: 100% !important;
            min-width: 0 !important;
          }
          .clp-section-card {
            padding: 12px 10px !important;
            margin-bottom: 12px !important;
            border-radius: 8px !important;
          }
          .clp-section-header {
            margin-bottom: 12px !important;
            padding-bottom: 8px !important;
          }
          .clp-section-number-badge {
            width: 22px !important;
            height: 22px !important;
            font-size: 10px !important;
          }
          .clp-section-title {
            font-size: 13px !important;
          }
          .clp-section-desc {
            font-size: 10.5px !important;
          }
          .clp-grid-2 {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          .ptt-table-wrap {
            width: 100% !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch !important;
            border-radius: 6px !important;
          }
          .ptt-table {
            min-width: 580px !important;
            width: 100% !important;
          }
          .ptt-table th, .ptt-table td {
            padding: 6px 8px !important;
            font-size: 11px !important;
          }
          .ptt-table th {
            font-size: 10px !important;
          }
          .clp-add-row-btn {
            font-size: 11px !important;
            padding: 7px 12px !important;
            margin-top: 8px !important;
          }
          .ptt-total-bar {
            padding: 8px 10px !important;
            gap: 8px !important;
          }
          .ptt-total-label {
            font-size: 11px !important;
          }
          .ptt-total-value {
            font-size: 13px !important;
          }
          .ptt-status-pill {
            font-size: 10px !important;
            padding: 2px 7px !important;
          }
        }

        @media (max-width: 480px) {
          .clp-header, .pl-header {
            height: 44px !important;
            min-height: 44px !important;
            padding: 0 10px !important;
            flex-wrap: nowrap !important;
            position: sticky !important;
            top: 0 !important;
            z-index: 100 !important;
          }
          .clp-header-left, .pl-header-left {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            gap: 8px !important;
            min-width: 0 !important;
            flex: 1 1 auto !important;
            width: auto !important;
            align-items: center !important;
            justify-content: flex-start !important;
            overflow: hidden !important;
          }
          .clp-title-row, .pl-title-row {
            display: flex !important;
            align-items: center !important;
            flex-wrap: nowrap !important;
            gap: 6px !important;
            min-width: 0 !important;
            flex: 1 1 auto !important;
            width: auto !important;
            overflow: hidden !important;
          }
          .clp-title, .pl-title {
            font-size: 12.5px !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            min-width: 0 !important;
            max-width: 130px !important;
            flex-shrink: 1 !important;
          }
          .clp-status-pill, .pl-status-pill {
            font-size: 8.5px !important;
            padding: 1px 5px !important;
            flex-shrink: 0 !important;
            white-space: nowrap !important;
          }
          .uiverse-back-btn {
            width: 88px !important;
            min-width: 88px !important;
            height: 28px !important;
            min-height: 28px !important;
            flex-shrink: 0 !important;
          }
          .uiverse-back-btn .btn-label {
            font-size: 11px !important;
            white-space: nowrap !important;
          }
          .clp-header-actions, .pl-header-actions {
            display: flex !important;
            width: auto !important;
            justify-content: flex-end !important;
            align-items: center !important;
            flex-shrink: 0 !important;
            gap: 6px !important;
            margin: 0 0 0 auto !important;
            flex-wrap: nowrap !important;
          }
          .clp-save-btn-compact .button-inner {
            height: 26px !important;
            min-height: 26px !important;
            padding: 0 9px !important;
          }
          .clp-save-btn-compact .button-inner span {
            font-size: 10.5px !important;
          }
          .clp-workspace {
            padding: 8px 4px 24px !important;
          }
          .clp-section-card {
            padding: 10px 8px !important;
          }
          .ptt-table {
            min-width: 550px !important;
          }
        }
      `}</style>

      <div className={`ptt-modal-overlay ${isPage ? 'is-inline-page' : ''}`} onClick={(e) => { if (e.target === e.currentTarget && !isPage) handleClose(); }}>
        <div className="clp-page">
          {/* Header matching ModeOfPaymentDetails */}
          <div className="clp-header pl-header">
            <div className="clp-header-left pl-header-left">
              <div className="clp-title-row pl-title-row">
                <button
                  type="button"
                  className="uiverse-back-btn"
                  onClick={handleClose}
                  title="Go Back"
                >
                  <div className="green-box">
                    <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                  </div>
                  <span className="btn-label">Go Back</span>
                </button>

                <h1 className="clp-title pl-title">
                  {isEditing ? `Edit ${getDoctypeAlias('Payment Terms Template')}` : `New ${getDoctypeAlias('Payment Terms Template')}`}
                </h1>
                <div className="clp-status-pill pl-status-pill">
                  <div className={`clp-status-dot ${!isEditing ? 'not-saved' : (!formData.is_active ? 'disabled' : '')}`} />
                  {!isEditing ? "NOT SAVED" : (formData.is_active ? "ACTIVE" : "INACTIVE")}
                </div>
              </div>
            </div>

            <div className="clp-header-actions pl-header-actions">
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSubmit}
                disabled={loading}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      {loading ? (
                        <>
                          <div className="mop-spinner" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          <span>Save</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef} data-has-customize-form="true">
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  style={{ padding: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}
                  onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                  title="More Options"
                >
                  <MoreVertical size={16} />
                </button>
                {isMoreMenuOpen && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "100%",
                      marginTop: "4px",
                      background: "var(--clp-card-bg, #fff)",
                      border: "1px solid var(--clp-border, #e2e8f0)",
                      borderRadius: "8px",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                      zIndex: 50,
                      minWidth: "160px",
                      overflow: "hidden",
                    }}
                  >
                    <button
                      type="button"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        width: "100%",
                        padding: "10px 14px",
                        border: "none",
                        background: "none",
                        cursor: "pointer",
                        fontSize: "13px",
                        color: "var(--clp-text-primary, #374151)",
                        textAlign: "left",
                      }}
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        handleOpenCustomize();
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--clp-card-hover, #f3f4f6)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                    >
                      <Settings size={14} />
                      <span>Customize Form</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Workspace */}
          <div className="clp-workspace">
            <div className="clp-container">
              <div className="clp-main-content-layout">
                <div className="clp-form-column">
                  {error && (
                    <div className="ptt-alert-error" ref={errorRef}>
                      <AlertCircle size={16} />
                      <span>{error}</span>
                    </div>
                  )}
                  {success && (
                    <div className="ptt-alert-success">
                      <CheckCircle2 size={16} />
                      <span>{success}</span>
                    </div>
                  )}

                  {/* Section 01: Template Information */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Template Information</h3>
                          <p className="clp-section-desc">
                            Basic template identity, allocation rule, and description
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {/* Template Name */}
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Template Name <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            required
                            value={formData.template_name}
                            onChange={e => handleChange("template_name", e.target.value)}
                            placeholder="e.g., Net 30, 50-50 Payment Plan, 30-70 Split"
                          />
                          <span className="ptt-helper-text">Unique name for this payment schedule</span>
                        </div>

                        {/* Status */}
                        <div className="clp-form-group">
                          <label className="clp-label">Status</label>
                          <ToggleSwitch
                            id="ptt-modal-active"
                            checked={formData.is_active}
                            onChange={e => handleChange("is_active", e.target.checked)}
                            label="Active"
                            labelClassName="ptt-checkbox-wrap"
                          />
                        </div>

                        {/* Description */}
                        <div className="clp-form-group">
                          <label className="clp-label">Description</label>
                          <textarea
                            className="clp-textarea"
                            rows="2"
                            value={formData.description || ''}
                            onChange={e => handleChange("description", e.target.value)}
                            placeholder="Optional description of this payment template..."
                          />
                        </div>

                        {/* Allocation Rule */}
                        <div className="clp-form-group">
                          <label className="clp-label">Allocation Rule</label>
                          <ToggleSwitch
                            id="ptt-modal-allocate"
                            checked={formData.allocate_payment_based_on_terms}
                            onChange={e => handleChange("allocate_payment_based_on_terms", e.target.checked)}
                            label="Allocate Payment Based On Payment Terms"
                            labelClassName="ptt-checkbox-wrap"
                          />
                          <span className="ptt-helper-text">
                            Automatically split payments according to term percentages
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 02: Payment Terms Schedule */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Payment Terms Schedule</h3>
                          <p className="clp-section-desc">
                            Configure terms split, invoice portion percentages, and due dates
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="ptt-table-wrap">
                        <table className="ptt-table">
                          <thead>
                            <tr>
                              <th style={{ width: '36px', textAlign: 'center' }}>#</th>
                              <th style={{ minWidth: '200px' }}>Payment Term <span className="clp-required-star">*</span></th>
                              <th style={{ minWidth: '170px' }}>Description</th>
                              <th style={{ width: '130px' }}>Invoice Portion (%) <span className="clp-required-star">*</span></th>
                              <th style={{ minWidth: '200px' }}>Due Date Based On</th>
                              <th style={{ width: '110px' }}>Credit Days</th>
                              <th style={{ width: '40px', textAlign: 'center' }}>✕</th>
                            </tr>
                          </thead>
                          <tbody>
                            {formData.rows.map((row, index) => (
                              <tr key={index}>
                                <td style={{ textAlign: 'center', color: 'var(--clp-text-muted, #94a3b8)', fontWeight: 600 }}>
                                  {index + 1}
                                </td>
                                <td>
                                  <SearchablePaymentTermSelect
                                    value={row.payment_term_id}
                                    onChange={(value) => handleRowChange(index, 'payment_term_id', value)}
                                    paymentTerms={paymentTerms}
                                    onViewDetails={handleViewPaymentTerm}
                                    onCreateNew={() => handleCreatePaymentTerm(index)}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="clp-input ptt-table-input"
                                    value={row.description || ''}
                                    onChange={(e) => handleRowChange(index, 'description', e.target.value)}
                                    placeholder="Description..."
                                    style={{ width: '100%', minWidth: '150px' }}
                                  />
                                </td>
                                <td>
                                  <div className="ptt-portion-wrapper">
                                    <input
                                      type="number"
                                      className="clp-input ptt-portion-input ptt-table-input"
                                      value={row.invoice_portion !== undefined && row.invoice_portion !== null ? row.invoice_portion : ''}
                                      onChange={(e) => handleRowChange(index, 'invoice_portion', e.target.value)}
                                      min="0"
                                      max="100"
                                      step="any"
                                      placeholder="0"
                                    />
                                    <span className="ptt-portion-symbol">%</span>
                                  </div>
                                </td>
                                <td>
                                  <select
                                    className="clp-select ptt-table-input"
                                    value={row.due_date_based_on || "Day(s) after invoice date"}
                                    onChange={(e) => handleRowChange(index, 'due_date_based_on', e.target.value)}
                                    style={{ width: '100%', minWidth: '190px' }}
                                  >
                                    <option value="Day(s) after invoice date">Day(s) after invoice date</option>
                                    <option value="Day(s) after the end of the invoice month">Day(s) after the end of the invoice month</option>
                                    <option value="Month(s) after the end of the invoice month">Month(s) after the end of the invoice month</option>
                                  </select>
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    className="clp-input ptt-table-input ptt-credit-input"
                                    value={row.credit_days !== undefined && row.credit_days !== null ? row.credit_days : 0}
                                    onChange={(e) => handleRowChange(index, 'credit_days', e.target.value === '' ? '' : parseInt(e.target.value, 10) || 0)}
                                    min="0"
                                    placeholder="0"
                                    style={{ width: '100%', minWidth: '80px', textAlign: 'right' }}
                                  />
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <button
                                    type="button"
                                    className="ptt-row-action-btn"
                                    onClick={() => removeRow(index)}
                                    title="Remove term"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Add Row Button */}
                      <button
                        type="button"
                        className="clp-add-row-btn"
                        onClick={addRow}
                      >
                        <Plus size={13} strokeWidth={2.5} style={{ marginRight: '6px' }} />
                        Add Payment Term
                      </button>

                      {/* Total Portion Bar */}
                      <div className="ptt-total-bar">
                        <div className="ptt-total-left">
                          <span className="ptt-total-label">Total Portion:</span>
                          <span
                            className="ptt-total-value"
                            style={{
                              color: totalPortion === 100 ? '#10b981' : totalPortion > 100 ? '#ef4444' : '#f59e0b'
                            }}
                          >
                            {totalPortion}%
                          </span>
                        </div>

                        <div className="ptt-total-status">
                          {totalPortion === 100 && (
                            <div className="ptt-status-pill ptt-status-perfect">
                              <CheckCircle2 size={13} />
                              <span>Balanced (100%)</span>
                            </div>
                          )}
                          {totalPortion !== 100 && (
                            <div className={`ptt-status-pill ${totalPortion > 100 ? 'ptt-status-excess' : 'ptt-status-pending'}`}>
                              <AlertCircle size={13} />
                              <span>
                                {totalPortion > 100
                                  ? `Exceeds by ${(totalPortion - 100).toFixed(2).replace(/\.00$/, '')}%`
                                  : `Add ${(100 - totalPortion).toFixed(2).replace(/\.00$/, '')}% more`}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              </div>
            </div>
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

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Payment Terms Template"
        defaultSections={discoveredSections}
      />
    </>
  );
}