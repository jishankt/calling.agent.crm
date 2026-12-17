import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  MoreVertical,
  Settings,
  ExternalLink,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import SalesTaxTable from "../salestaxtable/SalesTaxTable";
import CustomizeFormModal from "../CustomizeFormModal";

const CreateSalesTaxesTemplate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const preserved = location.state?.preservedState;

  // Header State
  const [template, setTemplate] = useState(() => ({
    title: preserved?.title || "",
    company: preserved?.company || "",
    is_default: Boolean(preserved?.is_default),
    disabled: Boolean(preserved?.disabled),
    is_inter_state: Boolean(preserved?.is_inter_state),
    tax_category: preserved?.tax_category || "",
  }));
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const moreMenuRef = useRef(null);

  // --- Company Fetch States ---
  const [companyList, setCompanyList] = useState([]);
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [companySearch, setCompanySearch] = useState("");

  // --- Tax Category Fetch States ---
  const [taxCategoryList, setTaxCategoryList] = useState([]);
  const [showTaxMenu, setShowTaxMenu] = useState(false);
  const [taxSearch, setTaxSearch] = useState("");

  // Child Table State (Taxes)
  const [taxes, setTaxes] = useState([
    {
      id: Date.now() + Math.random(),
      type: "On Net Total",
      account_head: "",
      tax_rate: 0,
      amount: 0,
      total: 0,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --- Accounts Fetch State ---
  const [accountsList, setAccountsList] = useState([]);

  const companyRef = useRef(null);
  const taxRef = useRef(null);
  const errorRef = useRef(null);

  const scrollErrorIntoView = () => {
    setTimeout(() => {
      if (errorRef.current) {
        errorRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }, 50);
  };

  // --- Fetch Initial Data ---
  useEffect(() => {
    fetchCompanies();
    fetchTaxCategories();
    fetchAccounts();

    // Check token for default company
    const token = localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        if (decoded.company) {
          setTemplate((prev) => ({ ...prev, company: prev.company || decoded.company }));
        }
      } catch (err) {
        console.error("Error decoding token for company:", err);
      }
    }

    const newTaxCategory = sessionStorage.getItem("newlyCreatedTaxCategory");
    if (newTaxCategory) {
      setTemplate((prev) => ({ ...prev, tax_category: newTaxCategory }));
      sessionStorage.removeItem("newlyCreatedTaxCategory");
    }
  }, []);

  // Outside click listener for custom dropdowns
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (companyRef.current && !companyRef.current.contains(e.target)) {
        setShowCompanyMenu(false);
      }
      if (taxRef.current && !taxRef.current.contains(e.target)) {
        setShowTaxMenu(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await axios.get(`${API_BASE_URL}/companies?limit=200`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const raw = response.data;
      const companies = Array.isArray(raw) ? raw : raw?.data || raw?.companies || [];
      setCompanyList(companies);
      if (companies.length === 1) {
        const defaultCompanyName = companies[0].company_name || companies[0].name || companies[0].title || "";
        if (defaultCompanyName) {
          setTemplate((prev) => ({ ...prev, company: prev.company || defaultCompanyName }));
        }
      }
    } catch (err) {
      console.error("Error fetching companies:", err);
    }
  };

  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await axios.get(`${API_BASE_URL}/tax-categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTaxCategoryList(response.data || []);
    } catch (err) {
      console.error("Error fetching tax categories:", err);
    }
  };

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await axios.get(`${API_BASE_URL}/accounts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (Array.isArray(response.data)) {
        setAccountsList(response.data);
      } else if (response.data && Array.isArray(response.data.data)) {
        setAccountsList(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  // Handlers
  const handleTemplateChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTemplate((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleTaxChange = (id, field, value) => {
    setTaxes((prevTaxes) =>
      prevTaxes.map((tax) => {
        if (tax.id !== id) return tax;
        return { ...tax, [field]: value };
      })
    );
  };

  const addTaxRow = () => {
    setTaxes((prev) => {
      const lastRow =
        prev.length > 0
          ? prev[prev.length - 1]
          : { type: "", account_head: "", tax_rate: 0 };
      return [
        ...prev,
        {
          id: Date.now() + Math.random(),
          type: "",
          account_head: lastRow.account_head || "",
          tax_rate: lastRow.tax_rate || 0,
          amount: 0,
          total: 0,
        },
      ];
    });
  };

  const removeTaxRow = (id) => {
    setTaxes(taxes.filter((t) => t.id !== id));
  };

  const handleClose = () => {
    if (location.state?.returnUrl || location.state?.returnTo) {
      navigate(location.state.returnUrl || location.state.returnTo);
    } else {
      navigate("/sales-taxes-templates");
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError("");
    setSuccess("");

    if (!template.title || !template.title.trim()) {
      setError("Please enter a Template Title");
      scrollErrorIntoView();
      return;
    }

    if (!template.company || !template.company.trim()) {
      setError("Please select a Company");
      scrollErrorIntoView();
      return;
    }

    setLoading(true);

    const cleanedTaxes = taxes.map(({ id, ...rest }) => ({
      ...rest,
      tax_rate: parseFloat(rest.tax_rate) || 0,
      amount: parseFloat(rest.amount) || 0,
      total: parseFloat(rest.total) || 0,
    }));

    const finalData = { ...template, taxes: cleanedTaxes };

    try {
      const token = localStorage.getItem("access_token");
      const response = await axios.post(
        `${API_BASE_URL}/sales-taxes-templates`,
        finalData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess("Sales Taxes and Charges Template saved successfully!");
      setTimeout(() => {
        if (location.state?.returnUrl) {
          sessionStorage.setItem(
            "newlyCreatedSalesTaxesTemplate",
            finalData.title || response.data?.title || response.data?.name || ""
          );
          navigate(location.state.returnUrl);
        } else {
          navigate("/sales-taxes-templates");
        }
      }, 500);
    } catch (err) {
      console.error("Error saving template:", err);
      const detail = err.response?.data?.detail;
      const errMsg = Array.isArray(detail)
        ? detail
          .map((d) => `${d.loc ? d.loc[d.loc.length - 1] + ": " : ""}${d.msg}`)
          .join(", ")
        : typeof detail === "string"
          ? detail
          : "Failed to save template. Please check the inputs.";
      setError(errMsg);
      scrollErrorIntoView();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        /* ── SCOPED CUSTOM DROPDOWN STYLES ── */
        .st-dropdown-menu {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          right: 0;
          background: var(--clp-card-bg, #ffffff);
          border: 1px solid var(--clp-border, #CBD5E1);
          border-radius: 8px;
          z-index: 100;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
          overflow: hidden;
          animation: stDropdownIn 0.12s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes stDropdownIn {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .st-dropdown-item {
          padding: 8px 12px;
          cursor: pointer;
          font-size: 13px;
          color: var(--clp-text-primary, #1e293b);
          border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
          transition: background 0.12s ease, color 0.12s ease;
        }

        .st-dropdown-item:last-child {
          border-bottom: none;
        }

        .st-dropdown-item:hover {
          background: var(--clp-card-hover, #f8fafc);
          color: var(--clp-primary, #00A878);
        }

        .st-dropdown-empty {
          padding: 12px;
          color: var(--clp-text-muted, #94a3b8);
          font-size: 12.5px;
          text-align: center;
        }

        .st-dropdown-action-btn {
          padding: 9px 12px;
          border-top: 1px solid var(--clp-border, #e2e8f0);
          font-weight: 600;
          font-size: 12.5px;
          color: var(--clp-primary, #00A878);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          background: var(--clp-card-subtle, #f8fafc);
          transition: background 0.12s ease;
        }

        .st-dropdown-action-btn:hover {
          background: var(--clp-primary-tint, #ecfdf5);
        }

        /* ── MODAL STYLES ── */
        .st-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(2px);
          z-index: 100000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .st-modal-card {
          width: 520px;
          max-width: 100%;
          background: var(--clp-card-bg, #ffffff);
          border: 1px solid var(--clp-border, #E2E8F0);
          border-radius: 12px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          max-height: 85vh;
        }

        .st-modal-header {
          padding: 14px 18px;
          background: var(--clp-card-header-bg, #f8fafc);
          border-bottom: 1px solid var(--clp-border, #e2e8f0);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .st-modal-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--clp-text-primary, #0f172a);
          margin: 0;
        }

        .st-modal-close {
          background: none;
          border: none;
          color: var(--clp-text-muted, #94a3b8);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.12s;
        }

        .st-modal-close:hover {
          color: var(--clp-text-primary, #0f172a);
        }

        .st-modal-body {
          padding: 18px;
          overflow-y: auto;
        }

        .st-modal-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .st-modal-table th {
          padding: 10px 12px;
          background: var(--clp-card-header-bg, #f8fafc);
          color: var(--clp-text-secondary, #64748b);
          font-weight: 600;
          font-size: 12px;
          border-bottom: 1px solid var(--clp-border, #e2e8f0);
        }

        .st-modal-table td {
          padding: 10px 12px;
          border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
          color: var(--clp-text-primary, #1e293b);
        }

        .st-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #FEF2F2;
          border: 1px solid #FECACA;
          color: #B91C1C;
          font-size: 13px;
          margin-bottom: 14px;
        }

        .st-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #F0FDF4;
          border: 1px solid #BBF7D0;
          color: #15803D;
          font-size: 13px;
          margin-bottom: 14px;
        }

        /* ── DARK THEME OVERRIDES ── */
        html[data-theme="dark"] .st-dropdown-menu,
        [data-theme="dark"] .st-dropdown-menu {
          background: #0D151F !important;
          border-color: #263445 !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.6) !important;
        }

        html[data-theme="dark"] .st-dropdown-item,
        [data-theme="dark"] .st-dropdown-item {
          color: #F1F5F9 !important;
          border-bottom-color: #1E293B !important;
        }

        html[data-theme="dark"] .st-dropdown-item:hover,
        [data-theme="dark"] .st-dropdown-item:hover {
          background: #151F2B !important;
          color: #00A878 !important;
        }

        html[data-theme="dark"] .st-dropdown-action-btn,
        [data-theme="dark"] .st-dropdown-action-btn {
          background: #111C28 !important;
          border-top-color: #263445 !important;
          color: #00A878 !important;
        }

        html[data-theme="dark"] .st-dropdown-action-btn:hover,
        [data-theme="dark"] .st-dropdown-action-btn:hover {
          background: #151F2B !important;
        }

        html[data-theme="dark"] .st-modal-card,
        [data-theme="dark"] .st-modal-card {
          background: #0D151F !important;
          border-color: #263445 !important;
        }

        html[data-theme="dark"] .st-modal-header,
        [data-theme="dark"] .st-modal-header {
          background: #111C28 !important;
          border-bottom-color: #263445 !important;
        }

        html[data-theme="dark"] .st-modal-title,
        [data-theme="dark"] .st-modal-title {
          color: #F1F5F9 !important;
        }

        html[data-theme="dark"] .st-modal-table th,
        [data-theme="dark"] .st-modal-table th {
          background: #111C28 !important;
          border-bottom-color: #263445 !important;
          color: #94A3B8 !important;
        }

        html[data-theme="dark"] .st-modal-table td,
        [data-theme="dark"] .st-modal-table td {
          border-bottom-color: #1E293B !important;
          color: #F1F5F9 !important;
        }
        .clp-st-page .clp-status-pill,
        .clp-st-page .clp-save-btn-compact,
        .clp-st-page .clp-save-btn-compact .button-outer,
        .clp-st-page .clp-save-btn-compact .button-inner,
        .clp-st-page .clp-btn,
        .clp-st-page .clp-more-menu-btn {
          border-radius: 6px !important;
        }
      `}</style>

      <div className="clp-page clp-st-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={handleClose}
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
                New {getDoctypeAlias("Sales Taxes and Charges Template")}
              </h1>
              <span className="clp-status-pill warning">
                <span className="clp-status-dot" />
                Not Saved
              </span>
            </div>
          </div>

          <div className="clp-header-actions" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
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
                    onClick={() => {
                      setMenuOpen(false);
                      setShowCustomizeModal(true);
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={handleClose}
              disabled={loading}
            >
              Discard
            </button>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={loading}
              title="Save Template"
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    {loading ? (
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
                        <span className="save-text-desktop">Saving...</span>
                        <span className="save-text-mobile">Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} strokeWidth={2.5} />
                        <span className="save-text-desktop">Save</span>
                        <span className="save-text-mobile">Save</span>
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
                  <div className="st-alert-error" ref={errorRef}>
                    <AlertCircle size={16} />
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={() => setError("")}
                      style={{
                        marginLeft: "auto",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "inherit",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}
                {success && (
                  <div className="st-alert-success">
                    <CheckCircle2 size={16} />
                    <span>{success}</span>
                  </div>
                )}

                <form
                  className="clp-form-cards-wrapper"
                  onSubmit={handleSubmit}
                  style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%" }}
                >
                  {/* ── SECTION 01: TEMPLATE DETAILS ── */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            {getDoctypeAlias("Template")} Details
                          </h3>
                          <p className="clp-section-desc">
                            Define template title, company assignment, and applicability flags
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {/* Title */}
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Title <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            name="title"
                            value={template.title}
                            onChange={handleTemplateChange}
                            placeholder="e.g., Standard VAT, Interstate GST"
                            required
                          />
                        </div>

                        {/* Company Dropdown */}
                        <div
                          className="clp-form-group"
                          style={{ position: "relative" }}
                          ref={companyRef}
                        >
                          <label className="clp-label" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <span>Company <span className="clp-required-star">*</span></span>
                            {template.company && (() => {
                              const matched = companyList.find(
                                (c) => (c.company_name || c.name || c.title) === template.company
                              );
                              return matched?.id ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate(`/company/${matched.id}`, {
                                      state: { returnUrl: location.pathname, preservedState: template },
                                    })
                                  }
                                  style={{
                                    background: "none",
                                    border: "none",
                                    color: "#2563eb",
                                    fontSize: "11.5px",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                    padding: 0,
                                  }}
                                >
                                  View Company <ExternalLink size={12} />
                                </button>
                              ) : null;
                            })()}
                          </label>
                          <div style={{ position: "relative", width: "100%", display: "flex", alignItems: "center" }}>
                            <input
                              type="text"
                              className="clp-input"
                              style={{ width: "100%", paddingRight: "30px" }}
                              value={
                                (showCompanyMenu ? companySearch : template.company) || ""
                              }
                              onChange={(e) => {
                                setCompanySearch(e.target.value);
                                setShowCompanyMenu(true);
                              }}
                              onFocus={() => {
                                setCompanySearch("");
                                setShowCompanyMenu(true);
                              }}
                              placeholder="Search Company..."
                              required
                            />
                            <ChevronDown
                              size={14}
                              style={{
                                position: "absolute",
                                right: "10px",
                                pointerEvents: "none",
                                color: "var(--clp-text-muted, #94a3b8)",
                                transform: showCompanyMenu ? "rotate(180deg)" : "rotate(0deg)",
                                transition: "transform 0.15s ease",
                              }}
                            />
                          </div>

                          {showCompanyMenu && (
                            <div className="st-dropdown-menu">
                              <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                                {companyList
                                  .filter((c) => {
                                    const searchName =
                                      c.company_name || c.name || c.title || "";
                                    return searchName
                                      .toLowerCase()
                                      .includes(companySearch.toLowerCase());
                                  })
                                  .map((c) => {
                                    const displayName =
                                      c.company_name || c.name || c.title;
                                    return (
                                      <div
                                        key={c.id}
                                        className="st-dropdown-item"
                                        onMouseDown={(e) => {
                                          e.preventDefault();
                                          handleTemplateChange({
                                            target: { name: "company", value: displayName },
                                          });
                                          setCompanySearch("");
                                          setShowCompanyMenu(false);
                                        }}
                                      >
                                        {displayName}
                                      </div>
                                    );
                                  })}
                                {companyList.length === 0 && (
                                  <div className="st-dropdown-empty">
                                    No companies found
                                  </div>
                                )}
                              </div>
                              <div
                                className="st-dropdown-action-btn"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  navigate("/companies/new", {
                                    state: {
                                      returnUrl: location.pathname + (location.search || ""),
                                      preservedState: template,
                                    },
                                  });
                                }}
                              >
                                + Create a new Company
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Tax Category Dropdown */}
                        <div
                          className="clp-form-group"
                          style={{ position: "relative" }}
                          ref={taxRef}
                        >
                          <label className="clp-label">Tax Category</label>
                          <div style={{ position: "relative", width: "100%", display: "flex", alignItems: "center" }}>
                            <input
                              type="text"
                              className="clp-input"
                              style={{ width: "100%", paddingRight: "30px" }}
                              value={
                                (showTaxMenu ? taxSearch : template.tax_category) || ""
                              }
                              onChange={(e) => {
                                setTaxSearch(e.target.value);
                                setShowTaxMenu(true);
                              }}
                              onFocus={() => {
                                setTaxSearch("");
                                setShowTaxMenu(true);
                              }}
                              placeholder="Search Tax Category..."
                            />
                            <ChevronDown
                              size={14}
                              style={{
                                position: "absolute",
                                right: "10px",
                                pointerEvents: "none",
                                color: "var(--clp-text-muted, #94a3b8)",
                                transform: showTaxMenu ? "rotate(180deg)" : "rotate(0deg)",
                                transition: "transform 0.15s ease",
                              }}
                            />
                          </div>

                          {showTaxMenu && (
                            <div className="st-dropdown-menu">
                              <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                                {taxCategoryList
                                  .filter((tc) => {
                                    const searchName =
                                      tc.tax_category_name || tc.name || tc.title || "";
                                    return searchName
                                      .toLowerCase()
                                      .includes(taxSearch.toLowerCase());
                                  })
                                  .map((tc) => {
                                    const displayName =
                                      tc.tax_category_name || tc.name || tc.title;
                                    return (
                                      <div
                                        key={tc.id}
                                        className="st-dropdown-item"
                                        onMouseDown={(e) => {
                                          e.preventDefault();
                                          handleTemplateChange({
                                            target: {
                                              name: "tax_category",
                                              value: displayName,
                                            },
                                          });
                                          setTaxSearch("");
                                          setShowTaxMenu(false);
                                        }}
                                      >
                                        {displayName}
                                      </div>
                                    );
                                  })}
                                {taxCategoryList.length === 0 && (
                                  <div className="st-dropdown-empty">
                                    No tax categories found
                                  </div>
                                )}
                              </div>

                              <div
                                className="st-dropdown-action-btn"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  navigate("/create-tax-category", {
                                    state: {
                                      returnUrl:
                                        location.pathname + (location.search || ""),
                                    },
                                  });
                                }}
                              >
                                + Create a new Tax Category
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Checkboxes */}
                        <div className="clp-form-group">
                          <label className="clp-label">Settings & Flags</label>
                          <div className="clp-checkbox-group">
                            <ToggleSwitch
                              id="defaultCheck"
                              name="is_default"
                              checked={template.is_default}
                              onChange={handleTemplateChange}
                              label="Default Template"
                            />

                            <ToggleSwitch
                              id="disabledCheck"
                              name="disabled"
                              checked={template.disabled}
                              onChange={handleTemplateChange}
                              label="Disabled"
                            />

                            <ToggleSwitch
                              id="interStateCheck"
                              name="is_inter_state"
                              checked={template.is_inter_state}
                              onChange={handleTemplateChange}
                              label="Is Inter State"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── SECTION 02: SALES TAXES AND CHARGES ── */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            Sales Taxes and Charges
                          </h3>
                          <p className="clp-section-desc">
                            Configure tax calculation types, account heads, rates, and amounts
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <SalesTaxTable
                        taxes={taxes}
                        accounts={accountsList}
                        navigate={navigate}
                        onTableChange={(id, field, value) =>
                          handleTaxChange(id, field, value)
                        }
                        onAddRow={addTaxRow}
                        onRemoveRow={(id) => removeTaxRow(id)}
                        subtotal={0}
                        totalQuantity={0}
                        isReadOnly={false}
                      />
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctypeName="Sales Taxes and Charges Template"
          baseSections={[
            {
              key: "details",
              label: "Template Details",
              order: 1,
              columns: 2,
              fields: [
                { fieldname: "title", label: "Title", fieldtype: "Data", reqd: 1, order: 1 },
                { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", reqd: 1, order: 2 },
                { fieldname: "tax_category", label: "Tax Category", fieldtype: "Link", options: "Tax Category", order: 3 },
              ],
            },
            {
              key: "taxes",
              label: "Sales Taxes and Charges",
              order: 2,
              columns: 2,
              fields: [{ fieldname: "taxes", label: "Sales Taxes and Charges", fieldtype: "Table", order: 1 }],
            },
          ]}
        />
      )}
    </>
  );
};

export default CreateSalesTaxesTemplate;