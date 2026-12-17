import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  MoreVertical,
  Settings,
  Check,
  Plus,
  Trash2,
  Loader2,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";
import SearchableSelect from "../common/SearchableSelect";
import CustomizeFormModal from "../CustomizeFormModal";
import TableColumnSettingsModal, { useTableColumnSettings } from "../common/TableColumnSettingsModal";

const pageCss = `
  .clp-st-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-st-page .clp-save-btn-compact,
  .clp-st-page .clp-save-btn-compact .button-outer,
  .clp-st-page .clp-save-btn-compact .button-inner,
  .clp-st-page .clp-btn,
  .clp-st-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
  .st-child-table-wrap {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: visible;
    background: var(--clp-card-bg, #ffffff);
  }
  .st-child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .st-child-table th {
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #64748b);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    text-align: left;
  }
  .st-child-table td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    vertical-align: middle;
  }
  .st-row-action-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .st-row-action-btn:hover {
    color: #2563eb;
    background: #eff6ff;
  }
  .st-row-action-btn.danger:hover {
    color: #dc2626;
    background: #fef2f2;
  }
  .st-add-row-btn {
    margin-top: 12px;
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #334155);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .st-add-row-btn:hover {
    border-color: #2563eb;
    color: #2563eb;
    background: #eff6ff;
  }
`;

const SALES_TAX_COLUMNS = [
  { key: "type", label: "Type", required: true },
  { key: "account_head", label: "Account Head", required: true },
  { key: "tax_rate", label: "Tax Rate (%)" },
  { key: "amount", label: "Amount" },
  { key: "total", label: "Total" },
];

const DetailSalesTaxesTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = location.state?.returnUrl || "/sales-taxes-templates";
  const moreMenuRef = useRef(null);

  const [showTaxColumnSettings, setShowTaxColumnSettings] = useState(false);
  const taxCols = useTableColumnSettings(
    "salesTaxesTemplateColumns",
    SALES_TAX_COLUMNS,
    ["type", "account_head", "tax_rate", "amount", "total"]
  );

  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const [companyList, setCompanyList] = useState([]);
  const [taxCategoryList, setTaxCategoryList] = useState([]);
  const [accountsList, setAccountsList] = useState([]);

  const preserved = location.state?.preservedState;

  const [form, setForm] = useState(() => ({
    title: preserved?.title || "",
    company: preserved?.company || "",
    tax_category: preserved?.tax_category || "",
    is_default: Boolean(preserved?.is_default),
    disabled: Boolean(preserved?.disabled),
    is_inter_state: Boolean(preserved?.is_inter_state),
  }));
  const [taxes, setTaxes] = useState(preserved?.taxes || []);

  useEffect(() => {
    fetchLookups();
    if (!preserved) {
      fetchTemplate();
    } else {
      setLoading(false);
      setIsDirty(true);
    }
  }, [id]);

  useEffect(() => {
    const newTaxCategory = sessionStorage.getItem("newlyCreatedTaxCategory");
    if (newTaxCategory) {
      setForm((prev) => ({ ...prev, tax_category: newTaxCategory }));
      sessionStorage.removeItem("newlyCreatedTaxCategory");
    }
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const fetchLookups = async () => {
    const token = localStorage.getItem("access_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const [compRes, tcRes, accRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/companies?limit=200`, { headers }).catch(() => null),
        axios.get(`${API_BASE_URL}/tax-categories`, { headers }).catch(() => null),
        axios.get(`${API_BASE_URL}/accounts`, { headers }).catch(() => null),
      ]);

      if (compRes) {
        const raw = compRes.data;
        const comps = Array.isArray(raw) ? raw : raw?.data || raw?.companies || [];
        setCompanyList(comps);
        if (comps.length === 1) {
          const defaultName = comps[0].company_name || comps[0].name || comps[0].title || "";
          if (defaultName) {
            setForm((prev) => ({ ...prev, company: prev.company || defaultName }));
          }
        }
      }
      if (tcRes) {
        const raw = tcRes.data;
        setTaxCategoryList(Array.isArray(raw) ? raw : raw?.data || []);
      }
      if (accRes) {
        const raw = accRes.data;
        setAccountsList(Array.isArray(raw) ? raw : raw?.data || []);
      }
    } catch (err) {
      console.error("Error fetching lookups:", err);
    }
  };

  const fetchTemplate = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token");
      const response = await axios.get(`${API_BASE_URL}/sales-taxes-templates/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = response.data;
      setTemplate(data);
      setForm((prev) => ({
        title: data.title || "",
        company: data.company || prev.company || "",
        tax_category: data.tax_category || "",
        is_default: Boolean(data.is_default),
        disabled: Boolean(data.disabled),
        is_inter_state: Boolean(data.is_inter_state),
      }));
      setTaxes(data.taxes || []);
      setIsDirty(false);
    } catch (err) {
      console.error("Error fetching template:", err);
      setError(err.response?.data?.detail || "Failed to load template");
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleTaxChange = (index, field, value) => {
    setTaxes((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
    setIsDirty(true);
  };

  const addTaxRow = () => {
    setTaxes((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        type: "On Net Total",
        account_head: "",
        tax_rate: 0,
        amount: 0,
        total: 0,
      },
    ]);
    setIsDirty(true);
  };

  const removeTaxRow = (index) => {
    setTaxes((prev) => prev.filter((_, i) => i !== index));
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      setError("Please enter a Template Title");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token");
      const cleanedTaxes = taxes.map(({ id: _rowId, ...rest }) => ({
        ...rest,
        tax_rate: parseFloat(rest.tax_rate) || 0,
        amount: parseFloat(rest.amount) || 0,
        total: parseFloat(rest.total) || 0,
      }));

      const payload = {
        ...form,
        taxes: cleanedTaxes,
      };
      const response = await axios.put(`${API_BASE_URL}/sales-taxes-templates/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTemplate(response.data);
      setIsDirty(false);
      navigate(returnUrl);
    } catch (err) {
      console.error("Save error:", err);
      setError(err.response?.data?.detail || "Failed to save template");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${form.title}"?`)) return;
    try {
      const token = localStorage.getItem("access_token");
      await axios.delete(`${API_BASE_URL}/sales-taxes-templates/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      navigate(returnUrl);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete template");
    }
  };

  const companyOptions = companyList.map((c) => {
    const label = c.company_name || c.name || c.title || "";
    return { value: label, label };
  });

  const taxCategoryOptions = taxCategoryList.map((tc) => {
    const label = tc.tax_category_name || tc.name || tc.title || "";
    return { value: label, label };
  });

  const accountOptions = accountsList.map((a) => {
    const label = a.account_name || a.accountName || a.name || "";
    return { value: label, label };
  });

  const matchedCompany = companyList.find(
    (c) => (c.company_name || c.name || c.title) === form.company
  );

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", gap: "10px", color: "#64748b" }}>
        <Loader2 className="animate-spin" size={20} color="#2563eb" /> Loading template...
      </div>
    );
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page clp-st-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(returnUrl)}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row">
              <h1 className="clp-title">
                {form.title || getDoctypeAlias("Sales Taxes and Charges Template")}
              </h1>
              <span className={`clp-status-pill ${isDirty ? "not-saved" : "saved"}`}>
                <span className="clp-status-dot" />
                {isDirty ? "Not Saved" : "Saved"}
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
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
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    style={{ color: "#ef4444" }}
                    onClick={() => {
                      setMenuOpen(false);
                      handleDelete();
                    }}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate(returnUrl)}
            >
              Discard
            </button>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <Check size={14} strokeWidth={2.5} />
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        <main className="clp-workspace">
          <div className="clp-container">
            {error && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="clp-form-column">
              {/* Section 01: Template Details */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">{getDoctypeAlias("Template")} Details</h2>
                      <p className="clp-section-desc">Define template title, company assignment, and applicability flags</p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-grid-2">
                    <div className="clp-form-group">
                      <label className="clp-label">
                        Title <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <input
                        type="text"
                        className="clp-input"
                        value={form.title}
                        onChange={(e) => handleFormChange("title", e.target.value)}
                        placeholder="e.g., Standard VAT, Interstate GST"
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span>Company <span style={{ color: "#ef4444" }}>*</span></span>
                        {matchedCompany?.id && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/company/${matchedCompany.id}`, {
                                state: { returnUrl: location.pathname, preservedState: { ...form, taxes } },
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
                        )}
                      </label>
                      <SearchableSelect
                        value={form.company}
                        onChange={(val) => handleFormChange("company", val)}
                        options={companyOptions}
                        placeholder="Select Company..."
                        onCreateNew={() =>
                          navigate("/companies/new", {
                            state: { returnUrl: location.pathname, preservedState: { ...form, taxes } },
                          })
                        }
                        createNewText="+ Create a new Company"
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Tax Category</label>
                      <SearchableSelect
                        value={form.tax_category}
                        onChange={(val) => handleFormChange("tax_category", val)}
                        options={taxCategoryOptions}
                        placeholder="Select Tax Category..."
                        onCreateNew={() =>
                          navigate("/create-tax-category", {
                            state: { returnUrl: location.pathname, preservedState: { ...form, taxes } },
                          })
                        }
                        createNewText="+ Create a new Tax Category"
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Settings & Flags</label>
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <ToggleSwitch
                          checked={form.is_default}
                          onChange={(e) => handleFormChange("is_default", e.target.checked)}
                          label="Default Template"
                        />
                        <ToggleSwitch
                          checked={form.disabled}
                          onChange={(e) => handleFormChange("disabled", e.target.checked)}
                          label="Disabled"
                        />
                        <ToggleSwitch
                          checked={form.is_inter_state}
                          onChange={(e) => handleFormChange("is_inter_state", e.target.checked)}
                          label="Is Inter State"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 02: Sales Taxes and Charges */}
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">02</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Sales Taxes and Charges</h2>
                      <p className="clp-section-desc">Configure tax calculation types, account heads, rates, and amounts</p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="st-child-table-wrap">
                    <table className="st-child-table">
                      <thead>
                        <tr>
                          <th style={{ width: "40px", textAlign: "center" }}>
                            <input type="checkbox" style={{ width: "15px", height: "15px", cursor: "pointer" }} />
                          </th>
                          <th style={{ width: "55px", textAlign: "center" }}>No.</th>
                          {taxCols.visibleColumns.includes("type") && (
                            <th>Type <span style={{ color: "#ef4444" }}>*</span></th>
                          )}
                          {taxCols.visibleColumns.includes("account_head") && (
                            <th>Account Head <span style={{ color: "#ef4444" }}>*</span></th>
                          )}
                          {taxCols.visibleColumns.includes("tax_rate") && (
                            <th style={{ width: "130px" }}>Tax Rate (%)</th>
                          )}
                          {taxCols.visibleColumns.includes("amount") && (
                            <th style={{ width: "130px" }}>Amount</th>
                          )}
                          {taxCols.visibleColumns.includes("total") && (
                            <th style={{ width: "130px" }}>Total</th>
                          )}
                          <th style={{ width: "70px", textAlign: "center" }}>
                            <button
                              type="button"
                              className="st-row-action-btn"
                              title="Configure Table Columns"
                              onClick={() => setShowTaxColumnSettings(true)}
                            >
                              <Settings size={14} />
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {taxes.length === 0 ? (
                          <tr>
                            <td colSpan={3 + taxCols.visibleColumns.length} style={{ textAlign: "center", padding: "28px", color: "var(--clp-text-secondary, #94a3b8)" }}>
                              No tax rows added yet
                            </td>
                          </tr>
                        ) : (
                          taxes.map((tax, idx) => (
                            <tr key={tax.id || idx}>
                              <td style={{ textAlign: "center" }}>
                                <input type="checkbox" style={{ width: "15px", height: "15px", cursor: "pointer" }} />
                              </td>
                              <td style={{ textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>{idx + 1}</td>
                              {taxCols.visibleColumns.includes("type") && (
                                <td>
                                  <select
                                    className="clp-input"
                                    value={tax.type || ""}
                                    onChange={(e) => handleTaxChange(idx, "type", e.target.value)}
                                  >
                                    <option value="">Select...</option>
                                    <option value="Actual">Actual</option>
                                    <option value="On Net Total">On Net Total</option>
                                    <option value="On Previous Row Amount">On Previous Row Amount</option>
                                    <option value="On Previous Row Total">On Previous Row Total</option>
                                    <option value="On Item Quantity">On Item Quantity</option>
                                  </select>
                                </td>
                              )}
                              {taxCols.visibleColumns.includes("account_head") && (
                                <td>
                                  <SearchableSelect
                                    value={tax.account_head || ""}
                                    onChange={(val) => handleTaxChange(idx, "account_head", val)}
                                    options={accountOptions}
                                    placeholder="Select Account..."
                                    onCreateNew={() =>
                                      navigate("/accounts/new", {
                                        state: { returnUrl: location.pathname, preservedState: { ...form, taxes } },
                                      })
                                    }
                                    createNewText="+ Create a new Account"
                                  />
                                </td>
                              )}
                              {taxCols.visibleColumns.includes("tax_rate") && (
                                <td>
                                  <input
                                    type="number"
                                    step="any"
                                    className="clp-input"
                                    value={tax.tax_rate ?? 0}
                                    onChange={(e) => handleTaxChange(idx, "tax_rate", e.target.value)}
                                    style={{ textAlign: "right" }}
                                  />
                                </td>
                              )}
                              {taxCols.visibleColumns.includes("amount") && (
                                <td>
                                  <input
                                    type="number"
                                    step="any"
                                    className="clp-input"
                                    value={tax.amount ?? 0}
                                    onChange={(e) => handleTaxChange(idx, "amount", e.target.value)}
                                    style={{ textAlign: "right" }}
                                  />
                                </td>
                              )}
                              {taxCols.visibleColumns.includes("total") && (
                                <td>
                                  <input
                                    type="number"
                                    step="any"
                                    className="clp-input"
                                    value={tax.total ?? 0}
                                    onChange={(e) => handleTaxChange(idx, "total", e.target.value)}
                                    style={{ textAlign: "right" }}
                                  />
                                </td>
                              )}
                              <td style={{ textAlign: "center" }}>
                                <button
                                  type="button"
                                  className="st-row-action-btn danger"
                                  onClick={() => removeTaxRow(idx)}
                                  title="Remove Row"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <button type="button" className="st-add-row-btn" onClick={addTaxRow}>
                    <Plus size={14} /> Add Row
                  </button>
                </div>
              </section>
            </div>
          </div>
        </main>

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

        <TableColumnSettingsModal
          isOpen={showTaxColumnSettings}
          onClose={() => setShowTaxColumnSettings(false)}
          title="Configure Sales Taxes and Charges Columns"
          columns={SALES_TAX_COLUMNS}
          visibleColumns={taxCols.visibleColumns}
          onToggleColumn={taxCols.toggleColumn}
          onResetToDefault={taxCols.resetToDefault}
        />
      </div>
    </>
  );
};

export default DetailSalesTaxesTemplate;
