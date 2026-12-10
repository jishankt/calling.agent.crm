import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FileText,
  Info,
  Layers,
  ListChecks,
  MoreVertical,
  Settings,
} from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { API_BASE_URL } from "../../config";
import AccountingEntriesTable from "./AccountingEntriesTable";
import AccountModal from "../accounts/AccountModal";
import SearchableSelect from "../common/SearchableSelect";

const pageCss = `
  /* Match CreateLeadPage exact input sizing, typography, spacing & responsiveness */
  .clp-je-page .clp-input,
  .clp-je-page .clp-select,
  .clp-je-page .searchable-input,
  .clp-je-page .so-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
    border: 1px solid var(--clp-input-border) !important;
    background: var(--clp-input-bg) !important;
    color: var(--clp-text-primary) !important;
  }

  .clp-je-page .clp-input:hover,
  .clp-je-page .clp-select:hover,
  .clp-je-page .searchable-input:hover {
    border-color: var(--clp-input-hover) !important;
  }

  .clp-je-page .clp-input:focus,
  .clp-je-page .clp-select:focus,
  .clp-je-page .searchable-input:focus {
    border-color: var(--clp-primary) !important;
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
  }

  .clp-je-page .clp-input[disabled],
  .clp-je-page .clp-select[disabled],
  .clp-je-page .searchable-input[disabled] {
    opacity: 0.65;
    cursor: not-allowed;
    background: var(--clp-card-subtle) !important;
  }

  .clp-je-page .clp-textarea,
  .clp-je-page textarea.clp-input {
    height: auto !important;
    min-height: 76px !important;
    padding: 8px 12px !important;
    line-height: 1.5;
  }

  .clp-je-page .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }

  .clp-je-page .clp-form-group {
    gap: 5px !important;
  }

  .clp-je-page .clp-grid-2:not([data-custom-grid-override="true"]) {
    gap: 12px 18px !important;
  }

  .clp-je-page .clp-form-column {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .clp-je-page .clp-section-body {
    padding: 14px 18px 18px !important;
  }

  .clp-je-page .clp-section-footer {
    padding-top: 14px !important;
    margin-top: 16px !important;
  }

  /* Date input styling matching CreateLeadPage */
  .clp-je-page input[type="date"].clp-input {
    position: relative;
    cursor: pointer;
    padding: 0 12px !important;
    font-size: 13px !important;
  }

  /* Accounting Entries Table inside .clp-section-card */
  .clp-je-entries-wrap {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
    min-width: 0;
  }

  .clp-je-table-wrap {
    width: 100%;
    overflow-x: auto;
    overflow-y: visible;
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    background: var(--clp-card-bg);
    -webkit-overflow-scrolling: touch;
  }

  .clp-je-table {
    width: 100%;
    min-width: 780px;
    border-collapse: collapse;
    text-align: left;
  }

  .clp-je-table th {
    background: var(--clp-card-subtle);
    padding: 10px 12px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
  }

  .clp-je-table td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
    color: var(--clp-text-primary);
    font-size: 13px;
  }

  .clp-je-table tbody tr:last-child td {
    border-bottom: none;
  }

  .clp-je-page .clp-je-table-input {
    height: 34px !important;
    font-size: 12.5px !important;
    padding: 0 10px !important;
  }

  .clp-je-page .clp-je-table-input.num {
    text-align: right;
  }

  .clp-je-table-actions {
    display: flex;
    align-items: center;
    justify-content: flex-start;
  }

  .clp-je-totals-row {
    display: flex;
    justify-content: flex-end;
    align-items: flex-start;
    gap: 24px;
    border-top: 1px solid var(--clp-border-subtle);
    padding-top: 16px;
  }

  .clp-je-totals-panel {
    width: 340px;
    max-width: 100%;
    background: var(--clp-card-subtle);
    border: 1px solid var(--clp-border);
    border-radius: 9px;
    padding: 14px 16px;
  }

  .clp-je-sum-input {
    height: 34px !important;
    text-align: right;
    font-weight: 700 !important;
    background: var(--clp-card-bg) !important;
  }

  .clp-je-entries-wrap .del-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    color: var(--clp-text-muted);
    padding: 5px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
  }

  .clp-je-entries-wrap .del-btn:hover:not(:disabled) {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
  }

  /* Secondary Customize button matching CreateLeadPage */
  .clp-je-page .clp-btn-secondary {
    background: var(--clp-card-bg);
    color: var(--clp-text-primary);
    border: 1px solid var(--clp-border);
  }
  .clp-je-page .clp-btn-secondary:hover:not(:disabled) {
    background: var(--clp-btn-ghost-bg);
    border-color: var(--clp-input-hover);
  }

  /* Responsive Tablet & Mobile Rules */
  @media (max-width: 1023px) {
    .clp-je-page .clp-header {
      padding: 0 16px;
      gap: 12px;
    }
    .clp-je-page .clp-section-body {
      padding: 12px 14px 16px !important;
    }
  }

  @media (max-width: 767px) {
    .clp-je-page .clp-header {
      height: auto;
      min-height: 52px;
      padding: 10px 14px;
      flex-wrap: wrap;
      gap: 10px;
    }
    .clp-je-page .clp-header-left {
      width: 100%;
      justify-content: space-between;
      gap: 10px;
    }
    .clp-je-page .clp-header-actions {
      width: 100%;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 8px;
    }
    .clp-je-page .clp-workspace {
      padding: 10px 12px 24px;
    }
    .clp-je-page .clp-section-body {
      padding: 10px 12px 14px !important;
    }
    .clp-je-page .clp-grid-2:not([data-custom-grid-override="true"]) {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 12px !important;
    }
    .clp-je-page .clp-form-group.col-span-2 {
      grid-column: span 1 !important;
    }
    .clp-je-totals-row {
      flex-direction: column;
      gap: 14px;
    }
    .clp-je-totals-panel {
      width: 100%;
    }
  }

  @media (max-width: 429px) {
    .clp-je-page .clp-header {
      padding: 8px 12px;
      gap: 8px;
    }
    .clp-je-page .clp-header-actions {
      justify-content: space-between;
      gap: 6px;
    }
    .clp-je-page .clp-header-actions .clp-btn {
      flex: 1 1 auto;
      min-height: 36px;
      height: 36px;
      padding: 0 10px;
    }
    .clp-je-page .clp-header-actions .primary-btn-3d {
      flex: 1 1 100%;
    }
    .clp-je-page .clp-save-btn-compact .button-inner {
      height: 38px !important;
      width: 100%;
    }
    .clp-je-page .clp-section-footer {
      flex-wrap: wrap;
      gap: 10px;
    }
    .clp-je-page .clp-section-footer .clp-btn {
      flex: 1 1 120px;
      min-height: 40px;
      height: 40px;
      font-size: 13px;
    }
  }
`;

export default function CreateJournalEntry() {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    entry_type: "Journal Entry",
    from_template: "",
    series: "",
    company_id: "",
    posting_date: new Date().toISOString().split("T")[0],
    reference_number: "",
    reference_date: "",
    multi_currency: false,
    user_remark: "",
    bill_no: "",
    bill_date: "",
    due_date: "",
    mode_of_payment: "",
    is_opening: "No",
    status: "Draft",
    amended_from: "",
    payment_type: "",
    paid_from: "",
    paid_to: "",
    custom_fields: {},
    ...(location.state?.amendData || {}),
    ...(location.state?.preservedFormData || {}),
  });

  const [accounts, setAccounts] = useState(
    location.state?.amendAccounts ||
    location.state?.preservedAccounts || [
      { account: "", party_type: "", party: "", debit: 0, credit: 0, selected: false },
      { account: "", party_type: "", party: "", debit: 0, credit: 0, selected: false },
    ]
  );

  const [activeStep, setActiveStep] = useState("main_form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [docTypeOptions, setDocTypeOptions] = useState([]);

  const [companies, setCompanies] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [accountOptions, setAccountOptions] = useState([]);
  const [templateOptions, setTemplateOptions] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [activeAccountRowIndex, setActiveAccountRowIndex] = useState(null);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const journalEntryCustom = useDocTypeCustomization("Journal Entry", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setFormData((prev) => ({
        ...prev,
        custom_fields:
          typeof nextCustom === "function" ? nextCustom(prev.custom_fields || {}) : nextCustom,
      }));
    },
  });

  const handleOpenCustomize = () => {
    try {
      const formEl =
        document.getElementById("create-journal-entry-form") ||
        document.querySelector(".clp-workspace") ||
        document.querySelector("main");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Journal Entry");
        if (layout?.sections?.length) {
          setDiscoveredSections(layout.sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData((prev) => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value,
      },
    }));
  };

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      const accountsRes = await fetch(`${API_BASE_URL}/accounts?is_group=false&disabled=false`, {
        method: "GET",
        headers,
      });
      if (accountsRes.ok) {
        const accountsData = await accountsRes.json();
        const arr = Array.isArray(accountsData) ? accountsData : accountsData.data || [];
        setAccountOptions(arr);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const companiesRes = await fetch(`${API_BASE_URL}/companies`, { method: "GET", headers });
        if (companiesRes.ok) {
          const companiesData = await companiesRes.json();
          setCompanies(companiesData);
          if (companiesData.length > 0) {
            setFormData((prev) => ({
              ...prev,
              company_id: prev.company_id || companiesData[0].id,
            }));
          }
        }

        const seriesRes = await fetch(
          `${API_BASE_URL}/naming-series-setup/Journal Entry?t=${new Date().getTime()}`,
          { method: "GET", headers }
        );
        if (seriesRes.ok) {
          const seriesData = await seriesRes.json();
          if (seriesData && seriesData.series_list) {
            const seriesArray = seriesData.series_list
              .split("\n")
              .map((s) => s.trim())
              .filter((s) => s);
            setSeriesOptions(seriesArray);
            setFormData((prev) => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
          }
        }

        let fetchedAccounts = [];
        const accountsRes = await fetch(`${API_BASE_URL}/accounts?is_group=false&disabled=false`, {
          method: "GET",
          headers,
        });
        if (accountsRes.ok) {
          const accountsData = await accountsRes.json();
          fetchedAccounts = Array.isArray(accountsData) ? accountsData : accountsData.data || [];
          setAccountOptions(fetchedAccounts);
        }

        const docTypesRes = await fetch(`${API_BASE_URL}/doctypes/`, { method: "GET", headers });
        if (docTypesRes.ok) {
          const docTypesData = await docTypesRes.json();
          setDocTypeOptions(Array.isArray(docTypesData) ? docTypesData : []);
        }

        const suppliersRes = await fetch(`${API_BASE_URL}/suppliers?limit=500`, {
          method: "GET",
          headers,
        });
        if (suppliersRes.ok) {
          const suppliersData = await suppliersRes.json();
          setSupplierOptions(Array.isArray(suppliersData) ? suppliersData : suppliersData.data || []);
        }

        const customersRes = await fetch(`${API_BASE_URL}/customers?limit=500`, {
          method: "GET",
          headers,
        });
        if (customersRes.ok) {
          const customersData = await customersRes.json();
          setCustomerOptions(Array.isArray(customersData) ? customersData : customersData.data || []);
        }

        let fetchedTemplates = [];
        const templatesRes = await fetch(`${API_BASE_URL}/journal-entry-templates/`, {
          method: "GET",
          headers,
        });
        if (templatesRes.ok) {
          const templatesData = await templatesRes.json();
          fetchedTemplates = Array.isArray(templatesData) ? templatesData : [];
          setTemplateOptions(fetchedTemplates);
        }

        const paymentModesRes = await fetch(`${API_BASE_URL}/mode-of-payment`, {
          method: "GET",
          headers,
        });
        if (paymentModesRes.ok) {
          const paymentModesData = await paymentModesRes.json();
          const modesArray = Array.isArray(paymentModesData)
            ? paymentModesData
            : paymentModesData.data || [];
          setPaymentModes(modesArray);
        }

        if (location.state?.newTemplateTitle || location.state?.newModeOfPayment) {
          if (location.state?.newTemplateTitle) {
            const selectedTemplate = fetchedTemplates.find(
              (t) => t.template_title === location.state.newTemplateTitle
            );
            if (selectedTemplate) {
              setFormData((prev) => ({
                ...prev,
                from_template: location.state.newTemplateTitle,
                company_id: selectedTemplate.company_id || prev.company_id,
                is_opening: selectedTemplate.is_opening || prev.is_opening,
                series: selectedTemplate.series || prev.series,
                multi_currency: selectedTemplate.multi_currency || false,
              }));

              if (selectedTemplate.accounts && selectedTemplate.accounts.length > 0) {
                setAccounts(
                  selectedTemplate.accounts.map((a) => {
                    let inferredPartyType = "";
                    const matchedAccount = fetchedAccounts.find(
                      (acc) => (acc.account_name || acc.name || acc.id) === a.account
                    );
                    if (matchedAccount && matchedAccount.account_type) {
                      if (matchedAccount.account_type === "Receivable") inferredPartyType = "Customer";
                      else if (matchedAccount.account_type === "Payable") inferredPartyType = "Supplier";
                      else if (matchedAccount.account_type === "Employee Advance")
                        inferredPartyType = "Employee";
                    }
                    return {
                      account: a.account,
                      party_type: inferredPartyType,
                      party: "",
                      debit: 0,
                      credit: 0,
                      selected: false,
                    };
                  })
                );
              }
            }
          }

          if (location.state?.newModeOfPayment) {
            setFormData((prev) => ({
              ...prev,
              mode_of_payment: location.state.newModeOfPayment,
            }));
          }

          window.history.replaceState({}, document.title);
        }
      } catch (err) {
        console.error("Error fetching dropdown data:", err);
      }
    };

    fetchDropdownData();
  }, []);

  useEffect(() => {
    if (location.state && location.state.activeAccountRowIndex !== undefined) {
      const idx = location.state.activeAccountRowIndex;
      const newValue =
        location.state.newSupplierValue ||
        location.state.newCustomerValue ||
        location.state.newSupplier ||
        location.state.newCustomer;

      if (newValue) {
        setAccounts((prevAccounts) => {
          const newAccounts = [...prevAccounts];
          if (newAccounts[idx]) {
            newAccounts[idx].party = newValue;
          }
          return newAccounts;
        });

        const stateCopy = { ...location.state };
        delete stateCopy.newSupplierValue;
        delete stateCopy.newCustomerValue;
        delete stateCopy.newSupplier;
        delete stateCopy.newCustomer;
        delete stateCopy.activeAccountRowIndex;

        navigate(location.pathname + location.search, { replace: true, state: stateCopy });
      }
    }
  }, [location.state, navigate, location.pathname, location.search]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleTemplateChange = (title) => {
    const selectedTemplate = templateOptions.find((t) => t.template_title === title);

    if (selectedTemplate) {
      setFormData((prev) => ({
        ...prev,
        from_template: title,
        company_id: selectedTemplate.company_id || prev.company_id,
        is_opening: selectedTemplate.is_opening || prev.is_opening,
        series: selectedTemplate.series || prev.series,
        multi_currency: selectedTemplate.multi_currency || prev.multi_currency,
      }));

      if (selectedTemplate.accounts && selectedTemplate.accounts.length > 0) {
        setAccounts(
          selectedTemplate.accounts.map((a) => {
            let inferredPartyType = "";
            const matchedAccount = accountOptions.find(
              (acc) => (acc.account_name || acc.name || acc.id) === a.account
            );
            if (matchedAccount && matchedAccount.account_type) {
              if (matchedAccount.account_type === "Receivable") inferredPartyType = "Customer";
              else if (matchedAccount.account_type === "Payable") inferredPartyType = "Supplier";
              else if (matchedAccount.account_type === "Employee Advance")
                inferredPartyType = "Employee";
            }
            return {
              account: a.account,
              party_type: inferredPartyType,
              party: "",
              debit: 0,
              credit: 0,
              selected: false,
            };
          })
        );
      }
    } else {
      setFormData((prev) => ({ ...prev, from_template: title }));
    }
  };

  const customSections = useMemo(() => {
    const raw = journalEntryCustom?.getCustomSections?.() || [];
    return raw.filter((sec) => {
      if (!sec || sec.hidden || sec.is_visible === false) return false;
      const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
      return customFields.length > 0;
    });
  }, [journalEntryCustom]);

  const formSections = useMemo(() => {
    const base = [];
    if (journalEntryCustom?.isSectionVisible("details", true)) {
      base.push({
        id: "details",
        title: journalEntryCustom?.getSectionLabel(
          "details",
          `${getDoctypeAlias("Journal Entry")} Details`
        ),
      });
    }
    if (journalEntryCustom?.isSectionVisible("accounting_entries", true)) {
      base.push({
        id: "accounting_entries",
        title: journalEntryCustom?.getSectionLabel("accounting_entries", "Accounting Entries"),
      });
    }
    if (journalEntryCustom?.isSectionVisible("reference", true)) {
      base.push({
        id: "reference",
        title: journalEntryCustom?.getSectionLabel(
          "reference",
          `${getDoctypeAlias("Reference")} Details`
        ),
      });
    }
    if (journalEntryCustom?.isSectionVisible("more_info", true)) {
      base.push({
        id: "more_info",
        title: journalEntryCustom?.getSectionLabel("more_info", "Additional Information"),
      });
    }
    customSections.forEach((sec, idx) => {
      base.push({
        id: sec.key || sec._uid || sec.name || `custom_${idx}`,
        title: sec.label || "Custom Section",
        isCustom: true,
        customSection: sec,
      });
    });

    return base.map((s, idx) => ({
      ...s,
      num: String(idx + 1).padStart(2, "0"),
    }));
  }, [journalEntryCustom, customSections]);

  const lastMainSectionId = formSections[formSections.length - 1]?.id;

  const steps = useMemo(
    () => [
      {
        id: "main_form",
        num: "01",
        title: journalEntryCustom?.getSectionLabel(
          "details",
          `${getDoctypeAlias("Journal Entry")} Details`
        ),
        desc: "Enter journal details, accounting entries, references, and additional information",
      },
      {
        id: "review_save",
        num: "02",
        title: "Review & Save",
        desc: "Verify entered information before saving changes",
      },
    ],
    [journalEntryCustom]
  );

  useEffect(() => {
    if (steps.length > 0 && !steps.some((s) => s.id === activeStep)) {
      setActiveStep(steps[0].id);
    }
  }, [steps, activeStep]);

  const currentStepIndex = Math.max(
    0,
    steps.findIndex((s) => s.id === activeStep)
  );
  const currentStepObj = steps[currentStepIndex] || steps[0];
  const isMainFormPage = currentStepObj?.id === "main_form";
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === steps.length - 1;

  const totalDebit = accounts.reduce((sum, curr) => sum + (parseFloat(curr.debit) || 0), 0);
  const totalCredit = accounts.reduce((sum, curr) => sum + (parseFloat(curr.credit) || 0), 0);
  const validAccounts = accounts.filter((a) => a.account && a.account.trim() !== "");

  const isStepComplete = (stepId) => {
    if (stepId === "main_form") {
      const baseOk =
        Boolean(formData.entry_type && formData.posting_date && (seriesOptions.length === 0 || formData.series)) &&
        validAccounts.length > 0;
      if (formData.entry_type === "Payment Entry") {
        return baseOk && Boolean(formData.payment_type && formData.paid_from && formData.paid_to);
      }
      return baseOk;
    }
    return false;
  };

  const validateStep = (stepId) => {
    if (stepId === "main_form") {
      if (!formData.entry_type) return "Entry Type is required.";
      if (seriesOptions.length > 0 && !formData.series) return "Series is required.";
      if (!formData.posting_date) return "Posting Date is required.";
      if (formData.entry_type === "Payment Entry") {
        if (!formData.payment_type) return "Payment Type is required for Payment Entries.";
        if (!formData.paid_from) return "Account Paid From is required for Payment Entries.";
        if (!formData.paid_to) return "Account Paid To is required for Payment Entries.";
      }
      if (validAccounts.length === 0) {
        return "Please add at least one valid accounting entry.";
      }
    }
    return null;
  };

  const jumpToFormSection = (sectionDomId) => {
    setError(null);
    setActiveStep("main_form");
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionDomId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  const handleStepClick = (targetId) => {
    const targetIdx = steps.findIndex((s) => s.id === targetId);
    if (targetIdx > currentStepIndex) {
      const err = validateStep(currentStepObj?.id);
      if (err) {
        setError(err);
      } else {
        setError(null);
      }
    } else {
      setError(null);
    }
    setActiveStep(targetId);
  };

  const handlePrevStep = () => {
    if (!isFirstStep) {
      setError(null);
      setActiveStep(steps[currentStepIndex - 1].id);
    }
  };

  const handleNextStep = () => {
    if (!isLastStep) {
      const err = validateStep(currentStepObj?.id);
      if (err) {
        setError(err);
        return;
      }
      setError(null);
      setActiveStep(steps[currentStepIndex + 1].id);
    }
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (validAccounts.length === 0) {
      setError("Please add at least one valid accounting entry.");
      setLoading(false);
      return;
    }

    const customValErr = journalEntryCustom?.validateRequiredFields?.({
      ...formData,
      ...(formData.custom_fields || {}),
    });
    if (typeof customValErr === "string" && customValErr.trim()) {
      setError(customValErr);
      setLoading(false);
      return;
    }

    if (formData.entry_type === "Payment Entry") {
      if (!formData.payment_type) {
        setError("Payment Type is required for Payment Entries.");
        setLoading(false);
        return;
      }
      if (!formData.paid_from) {
        setError("Account Paid From is required for Payment Entries.");
        setLoading(false);
        return;
      }
      if (!formData.paid_to) {
        setError("Account Paid To is required for Payment Entries.");
        setLoading(false);
        return;
      }
    }

    const payload = {
      ...formData,
      custom_fields: formData.custom_fields || {},
      reference_date: formData.reference_date || null,
      bill_date: formData.bill_date || null,
      due_date: formData.due_date || null,
      company_id: formData.company_id || null,
      from_template: formData.from_template || null,
      reference_number: formData.reference_number || null,
      user_remark: formData.user_remark || null,
      bill_no: formData.bill_no || null,
      mode_of_payment: formData.mode_of_payment || null,
      is_opening: formData.is_opening || null,
      accounts: validAccounts.map((row) => ({
        account: row.account,
        party_type: row.party_type || null,
        party: row.party || null,
        debit: parseFloat(row.debit) || 0,
        credit: parseFloat(row.credit) || 0,
      })),
    };

    try {
      const response = await axios.post(`${API_BASE_URL}/journal-entries/`, payload, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token") || localStorage.getItem("token")}`,
        },
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        navigate(`/journal-entries/${response.data.id}`);
      }, 1500);
    } catch (err) {
      console.error(err);
      let errorMsg = "An error occurred while saving the Journal Entry.";
      if (err.response?.data?.detail) {
        errorMsg =
          typeof err.response.data.detail === "string"
            ? err.response.data.detail
            : JSON.stringify(err.response.data.detail);
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const openDatePicker = (e) => {
    try {
      if (typeof e.target.showPicker === "function") {
        e.target.showPicker();
      }
    } catch {
      // Browser may block programmatic picker outside trusted user gesture
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      const target = e.target;
      const tagName = target.tagName ? target.tagName.toLowerCase() : "";
      if (tagName === "textarea" || tagName === "button") return;
      e.preventDefault();
      if (!isLastStep) {
        handleNextStep();
      } else {
        handleSubmit(e);
      }
    }
  };

  const renderSectionFooter = () => (
    <div className="clp-section-footer">
      <button
        type="button"
        className="clp-btn clp-btn-primary"
        onClick={handlePrevStep}
        disabled={isFirstStep}
        style={{
          visibility: isFirstStep ? "hidden" : "visible",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <ChevronLeft size={16} />
        Previous
      </button>

      {isLastStep ? (
        <button
          type="button"
          className="clp-btn clp-btn-primary"
          onClick={handleSubmit}
          disabled={loading}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          {loading ? (
            "Saving..."
          ) : (
            <>
              <Check size={16} strokeWidth={2.5} />
              Save Journal Entry
            </>
          )}
        </button>
      ) : (
        <button
          type="button"
          className="clp-btn clp-btn-primary"
          onClick={handleNextStep}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          Next
          <ChevronRight size={15} />
        </button>
      )}
    </div>
  );

  const companyName =
    companies.find((c) => String(c.id) === String(formData.company_id))?.company_name ||
    formData.company_id ||
    "--";

  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page clp-je-page" data-native-customize-form="true">
        {/* ── STICKY PAGE TOP HEADER (Matching CreateLeadPage) ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/journal-entries")}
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

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div className="clp-title-row">
                <h1 className="clp-title">Create Journal Entry</h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  Draft / Not Saved
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                aria-label="More options"
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>

              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={() => {
                      setShowMoreMenu(false);
                      handleOpenCustomize();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setShowMoreMenu(false);
                        handleOpenCustomize();
                      }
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
              onClick={() => navigate("/journal-entries")}
            >
              Discard
            </button>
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
                      <>Saving...</>
                    ) : (
                      <>
                        <Check size={13} strokeWidth={2.5} />
                        Save Journal Entry
                      </>
                    )}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* ── MAIN SCROLLABLE FORM CANVAS ── */}
        <main className="clp-workspace">
          <div className="clp-container" onKeyDown={handleKeyDown}>
            {/* Error & Success Alerts */}
            {error && (
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.10)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#EF4444",
                  borderRadius: "10px",
                  padding: "12px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "13.5px",
                  fontWeight: "500",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Info size={18} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#EF4444",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                >
                  ✕
                </button>
              </div>
            )}

            {success && (
              <div
                style={{
                  background: "rgba(16, 185, 129, 0.12)",
                  border: "1px solid rgba(16, 185, 129, 0.35)",
                  color: "#059669",
                  borderRadius: "10px",
                  padding: "12px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "13.5px",
                  fontWeight: "600",
                }}
              >
                <Check size={18} />
                <span>Journal Entry saved successfully!</span>
              </div>
            )}

            {/* Horizontal Stepper Bar */}
            <div className="clp-stepper-bar">
              {steps.map((step) => {
                const complete = isStepComplete(step.id);
                const isActive = currentStepObj?.id === step.id;
                return (
                  <div
                    key={step.id}
                    className={`clp-step-item ${isActive ? "active" : ""} ${complete ? "completed" : ""}`}
                    onClick={() => handleStepClick(step.id)}
                  >
                    <div className="clp-step-badge">
                      {complete ? <Check size={14} /> : step.num}
                    </div>
                    <div className="clp-step-info">
                      <span className="clp-step-title">{step.title}</span>
                      <span className="clp-step-desc">{step.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Form Column */}
            <div id="create-journal-entry-form" className="clp-form-column">
              {/* STEP 01: Journal Entry Details */}
              {journalEntryCustom?.isSectionVisible("details", true) && (
                <section
                  id="sec-details"
                  data-section="details"
                  className="clp-section-card"
                  style={{ display: isMainFormPage ? "block" : "none" }}
                >
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">
                        {formSections.find((s) => s.id === "details")?.num || "01"}
                      </div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">
                          [ {formSections.find((s) => s.id === "details")?.num || "01"} ]{" "}
                          {journalEntryCustom?.getSectionLabel(
                            "details",
                            `${getDoctypeAlias("Journal Entry")} Details`
                          )}
                        </h2>
                        <p className="clp-section-desc">
                          Enter details for Journal Entry Details
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      {!journalEntryCustom?.isFieldHidden("entry_type") && (
                        <div className="clp-form-group" data-fieldname="entry_type">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("entry_type", "Entry Type")}
                              {journalEntryCustom?.isFieldRequired("entry_type", true) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <select
                            name="entry_type"
                            value={formData.entry_type}
                            onChange={handleChange}
                            className="clp-select"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("entry_type")}
                          >
                            <option value="Journal Entry">Journal Entry</option>
                            <option value="Payment Entry">Payment Entry</option>
                            <option value="Inter Company Journal Entry">
                              Inter Company Journal Entry
                            </option>
                            <option value="Bank Entry">Bank Entry</option>
                            <option value="Cash Entry">Cash Entry</option>
                            <option value="Credit Card Entry">Credit Card Entry</option>
                            <option value="Debit Note">Debit Note</option>
                            <option value="Credit Note">Credit Note</option>
                            <option value="Contra Entry">Contra Entry</option>
                            <option value="Excise Entry">Excise Entry</option>
                            <option value="Write Off Entry">Write Off Entry</option>
                            <option value="Opening Entry">Opening Entry</option>
                            <option value="Depreciation Entry">Depreciation Entry</option>
                            <option value="Exchange Rate Revaluation">
                              Exchange Rate Revaluation
                            </option>
                            <option value="Exchange Gain Or Loss">Exchange Gain Or Loss</option>
                            <option value="Deferred Revenue">Deferred Revenue</option>
                            <option value="Deferred Expense">Deferred Expense</option>
                          </select>
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("from_template") && (
                        <div className="clp-form-group" data-fieldname="from_template">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("from_template", "From Template")}
                              {journalEntryCustom?.isFieldRequired("from_template", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <SearchableSelect
                            value={formData.from_template}
                            onChange={handleTemplateChange}
                            options={templateOptions.map((t) => ({
                              value: t.template_title,
                              label: t.template_title,
                            }))}
                            placeholder="Select Template..."
                            onCreateNew={() =>
                              navigate("/journal-entry-templates/new", {
                                state: {
                                  returnTo: "/journal-entries/new",
                                  preservedFormData: formData,
                                  preservedAccounts: accounts,
                                },
                              })
                            }
                            createNewText="+ Create a new Template"
                            className="clp-select"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("from_template")}
                          />
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("series") && (
                        <div className="clp-form-group" data-fieldname="series">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("series", "Series")}
                              {journalEntryCustom?.isFieldRequired("series", true) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <select
                            name="series"
                            value={formData.series}
                            onChange={handleChange}
                            className="clp-select"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("series")}
                          >
                            {seriesOptions.map((opt, i) => (
                              <option key={i} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("company_id") && (
                        <div className="clp-form-group" data-fieldname="company_id">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("company_id", "Company")}
                              {journalEntryCustom?.isFieldRequired("company_id", true) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <select
                            name="company_id"
                            value={formData.company_id}
                            onChange={handleChange}
                            className="clp-select"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("company_id")}
                          >
                            <option value="" disabled>
                              Select Company
                            </option>
                            {companies.map((c, i) => (
                              <option key={i} value={c.id}>
                                {c.company_name || c.id}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("posting_date") && (
                        <div className="clp-form-group" data-fieldname="posting_date">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("posting_date", "Posting Date")}
                              {journalEntryCustom?.isFieldRequired("posting_date", true) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <input
                            type="date"
                            onClick={openDatePicker}
                            name="posting_date"
                            value={formData.posting_date}
                            onChange={handleChange}
                            className="clp-input"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("posting_date")}
                          />
                        </div>
                      )}

                      {formData.entry_type === "Payment Entry" && (
                        <>
                          {!journalEntryCustom?.isFieldHidden("payment_type") && (
                            <div className="clp-form-group" data-fieldname="payment_type">
                              <label className="clp-label">
                                <span>
                                  {journalEntryCustom?.getFieldLabel("payment_type", "Payment Type")}
                                  {journalEntryCustom?.isFieldRequired("payment_type", true) && (
                                    <span className="clp-required-star">*</span>
                                  )}
                                </span>
                              </label>
                              <select
                                name="payment_type"
                                value={formData.payment_type || ""}
                                onChange={handleChange}
                                className="clp-select"
                                disabled={journalEntryCustom?.isFieldReadOnly?.("payment_type")}
                              >
                                <option value="">Select Payment Type</option>
                                <option value="Receive">Receive</option>
                                <option value="Pay">Pay</option>
                                <option value="Internal Transfer">Internal Transfer</option>
                              </select>
                            </div>
                          )}

                          {!journalEntryCustom?.isFieldHidden("paid_from") && (
                            <div className="clp-form-group" data-fieldname="paid_from">
                              <label className="clp-label">
                                <span>
                                  {journalEntryCustom?.getFieldLabel(
                                    "paid_from",
                                    "Account Paid From"
                                  )}
                                  {journalEntryCustom?.isFieldRequired("paid_from", true) && (
                                    <span className="clp-required-star">*</span>
                                  )}
                                </span>
                              </label>
                              <SearchableSelect
                                value={formData.paid_from}
                                onChange={(val) =>
                                  handleChange({ target: { name: "paid_from", value: val } })
                                }
                                options={accountOptions.map((a) => ({
                                  value: a.account_name || a.name || a.id,
                                  label: a.account_name || a.name || a.id,
                                }))}
                                placeholder="Select Account"
                                onCreateNew={() => setActiveAccountRowIndex("paid_from")}
                                createNewText="+ Create a new Account"
                                className="clp-select"
                                disabled={journalEntryCustom?.isFieldReadOnly?.("paid_from")}
                              />
                            </div>
                          )}

                          {!journalEntryCustom?.isFieldHidden("paid_to") && (
                            <div className="clp-form-group" data-fieldname="paid_to">
                              <label className="clp-label">
                                <span>
                                  {journalEntryCustom?.getFieldLabel("paid_to", "Account Paid To")}
                                  {journalEntryCustom?.isFieldRequired("paid_to", true) && (
                                    <span className="clp-required-star">*</span>
                                  )}
                                </span>
                              </label>
                              <SearchableSelect
                                value={formData.paid_to}
                                onChange={(val) =>
                                  handleChange({ target: { name: "paid_to", value: val } })
                                }
                                options={accountOptions.map((a) => ({
                                  value: a.account_name || a.name || a.id,
                                  label: a.account_name || a.name || a.id,
                                }))}
                                placeholder="Select Account"
                                onCreateNew={() => setActiveAccountRowIndex("paid_to")}
                                createNewText="+ Create a new Account"
                                className="clp-select"
                                disabled={journalEntryCustom?.isFieldReadOnly?.("paid_to")}
                              />
                            </div>
                          )}
                        </>
                      )}

                      {journalEntryCustom?.getCustomFieldsForSection?.("details")?.map((cf) => (
                        <div key={cf.fieldname} className="clp-form-group">
                          <DynamicCustomField
                            field={cf}
                            value={formData.custom_fields?.[cf.fieldname]}
                            onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                            disabled={journalEntryCustom?.isFieldReadOnly?.(
                              cf.fieldname,
                              cf.read_only
                            )}
                            labelClassName="clp-label"
                            inputClassName="clp-input"
                          />
                        </div>
                      ))}
                    </div>

                    {lastMainSectionId === "details" && renderSectionFooter()}
                  </div>
                </section>
              )}

              {/* STEP 02: Accounting Entries */}
              {journalEntryCustom?.isSectionVisible("accounting_entries", true) && (
                <section
                  id="sec-accounting_entries"
                  data-section="accounting_entries"
                  className="clp-section-card"
                  style={{
                    display: isMainFormPage ? "block" : "none",
                  }}
                >
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">
                        {formSections.find((s) => s.id === "accounting_entries")?.num || "02"}
                      </div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">
                          [ {formSections.find((s) => s.id === "accounting_entries")?.num || "02"} ]{" "}
                          {journalEntryCustom?.getSectionLabel(
                            "accounting_entries",
                            "Accounting Entries"
                          )}
                        </h2>
                        <p className="clp-section-desc">
                          Add debit and credit accounting lines
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <AccountingEntriesTable
                      accounts={accounts}
                      setAccounts={setAccounts}
                      accountOptions={accountOptions}
                      setActiveAccountRowIndex={setActiveAccountRowIndex}
                      formData={formData}
                      handleFormChange={handleChange}
                      docTypeOptions={docTypeOptions}
                      supplierOptions={supplierOptions}
                      customerOptions={customerOptions}
                      clpMode={true}
                      hideFooterRefs={true}
                    />

                    {journalEntryCustom?.getCustomFieldsForSection?.("accounting_entries")
                      ?.length > 0 && (
                        <div className="clp-grid-2" style={{ marginTop: "16px" }}>
                          {journalEntryCustom
                            .getCustomFieldsForSection("accounting_entries")
                            .map((cf) => (
                              <div key={cf.fieldname} className="clp-form-group">
                                <DynamicCustomField
                                  field={cf}
                                  value={formData.custom_fields?.[cf.fieldname]}
                                  onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                  disabled={journalEntryCustom?.isFieldReadOnly?.(
                                    cf.fieldname,
                                    cf.read_only
                                  )}
                                  labelClassName="clp-label"
                                  inputClassName="clp-input"
                                />
                              </div>
                            ))}
                        </div>
                      )}

                    {lastMainSectionId === "accounting_entries" && renderSectionFooter()}
                  </div>
                </section>
              )}

              {/* STEP 03: Reference Details */}
              {journalEntryCustom?.isSectionVisible("reference", true) && (
                <section
                  id="sec-reference"
                  data-section="reference"
                  className="clp-section-card"
                  style={{ display: isMainFormPage ? "block" : "none" }}
                >
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">
                        {formSections.find((s) => s.id === "reference")?.num || "03"}
                      </div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">
                          [ {formSections.find((s) => s.id === "reference")?.num || "03"} ]{" "}
                          {journalEntryCustom?.getSectionLabel(
                            "reference",
                            `${getDoctypeAlias("Reference")} Details`
                          )}
                        </h2>
                        <p className="clp-section-desc">Enter bill and reference details</p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      {!journalEntryCustom?.isFieldHidden("bill_no") && (
                        <div className="clp-form-group" data-fieldname="bill_no">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("bill_no", "Bill No")}
                              {journalEntryCustom?.isFieldRequired("bill_no", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <input
                            type="text"
                            name="bill_no"
                            value={formData.bill_no}
                            onChange={handleChange}
                            placeholder="Enter bill number"
                            className="clp-input"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("bill_no")}
                          />
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("bill_date") && (
                        <div className="clp-form-group" data-fieldname="bill_date">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("bill_date", "Bill Date")}
                              {journalEntryCustom?.isFieldRequired("bill_date", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <input
                            type="date"
                            onClick={openDatePicker}
                            name="bill_date"
                            value={formData.bill_date}
                            onChange={handleChange}
                            className="clp-input"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("bill_date")}
                          />
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("due_date") && (
                        <div className="clp-form-group" data-fieldname="due_date">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("due_date", "Due Date")}
                              {journalEntryCustom?.isFieldRequired("due_date", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <input
                            type="date"
                            onClick={openDatePicker}
                            name="due_date"
                            value={formData.due_date}
                            onChange={handleChange}
                            className="clp-input"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("due_date")}
                          />
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("reference_number") && (
                        <div className="clp-form-group" data-fieldname="reference_number">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel(
                                "reference_number",
                                "Reference Number"
                              )}
                              {journalEntryCustom?.isFieldRequired("reference_number", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <input
                            type="text"
                            name="reference_number"
                            value={formData.reference_number || ""}
                            onChange={handleChange}
                            placeholder="Enter reference number"
                            className="clp-input"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("reference_number")}
                          />
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("reference_date") && (
                        <div className="clp-form-group" data-fieldname="reference_date">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel(
                                "reference_date",
                                "Reference Date"
                              )}
                              {journalEntryCustom?.isFieldRequired("reference_date", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <input
                            type="date"
                            onClick={openDatePicker}
                            name="reference_date"
                            value={formData.reference_date || ""}
                            onChange={handleChange}
                            className="clp-input"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("reference_date")}
                          />
                        </div>
                      )}

                      {journalEntryCustom?.getCustomFieldsForSection?.("reference")?.map((cf) => (
                        <div key={cf.fieldname} className="clp-form-group">
                          <DynamicCustomField
                            field={cf}
                            value={formData.custom_fields?.[cf.fieldname]}
                            onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                            disabled={journalEntryCustom?.isFieldReadOnly?.(
                              cf.fieldname,
                              cf.read_only
                            )}
                            labelClassName="clp-label"
                            inputClassName="clp-input"
                          />
                        </div>
                      ))}
                    </div>

                    {lastMainSectionId === "reference" && renderSectionFooter()}
                  </div>
                </section>
              )}

              {/* STEP 04: Additional Information */}
              {journalEntryCustom?.isSectionVisible("more_info", true) && (
                <section
                  id="sec-more_info"
                  data-section="more_info"
                  className="clp-section-card"
                  style={{ display: isMainFormPage ? "block" : "none" }}
                >
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">
                        {formSections.find((s) => s.id === "more_info")?.num || "04"}
                      </div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">
                          [ {formSections.find((s) => s.id === "more_info")?.num || "04"} ]{" "}
                          {journalEntryCustom?.getSectionLabel(
                            "more_info",
                            "Additional Information"
                          )}
                        </h2>
                        <p className="clp-section-desc">
                          Payment mode, opening status, and remarks
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      {!journalEntryCustom?.isFieldHidden("mode_of_payment") && (
                        <div className="clp-form-group" data-fieldname="mode_of_payment">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel(
                                "mode_of_payment",
                                "Mode of Payment"
                              )}
                              {journalEntryCustom?.isFieldRequired("mode_of_payment", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <SearchableSelect
                            value={formData.mode_of_payment}
                            onChange={(val) =>
                              handleChange({ target: { name: "mode_of_payment", value: val } })
                            }
                            options={paymentModes.map((m) => ({
                              value: m.mode_name,
                              label: m.mode_name,
                            }))}
                            placeholder="Select Mode of Payment..."
                            onCreateNew={() =>
                              navigate("/mode-of-payment/new", {
                                state: {
                                  returnUrl: "/journal-entries/new",
                                  preservedFormData: formData,
                                  preservedAccounts: accounts,
                                },
                              })
                            }
                            createNewText="+ Create a new Mode of Payment"
                            className="clp-select"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("mode_of_payment")}
                          />
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("is_opening") && (
                        <div className="clp-form-group" data-fieldname="is_opening">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("is_opening", "Is Opening")}
                              {journalEntryCustom?.isFieldRequired("is_opening", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <select
                            name="is_opening"
                            value={formData.is_opening}
                            onChange={handleChange}
                            className="clp-select"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("is_opening")}
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                      )}

                      {!journalEntryCustom?.isFieldHidden("user_remark") && (
                        <div className="clp-form-group col-span-2" data-fieldname="user_remark">
                          <label className="clp-label">
                            <span>
                              {journalEntryCustom?.getFieldLabel("user_remark", "User Remark")}
                              {journalEntryCustom?.isFieldRequired("user_remark", false) && (
                                <span className="clp-required-star">*</span>
                              )}
                            </span>
                          </label>
                          <textarea
                            name="user_remark"
                            value={formData.user_remark || ""}
                            onChange={handleChange}
                            placeholder="Enter notes or remarks..."
                            className="clp-input clp-textarea"
                            disabled={journalEntryCustom?.isFieldReadOnly?.("user_remark")}
                          />
                        </div>
                      )}

                      {journalEntryCustom?.getCustomFieldsForSection?.("more_info")?.map((cf) => (
                        <div key={cf.fieldname} className="clp-form-group">
                          <DynamicCustomField
                            field={cf}
                            value={formData.custom_fields?.[cf.fieldname]}
                            onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                            disabled={journalEntryCustom?.isFieldReadOnly?.(
                              cf.fieldname,
                              cf.read_only
                            )}
                            labelClassName="clp-label"
                            inputClassName="clp-input"
                          />
                        </div>
                      ))}
                    </div>

                    {lastMainSectionId === "more_info" && renderSectionFooter()}
                  </div>
                </section>
              )}

              {/* Custom Sections */}
              {customSections.map((sec, idx) => {
                const secId = sec.key || sec._uid || sec.name || `custom_${idx}`;
                const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
                const stepNum =
                  formSections.find((s) => s.id === secId)?.num || String(idx + 5).padStart(2, "0");
                return (
                  <section
                    key={secId}
                    id={`sec-${secId}`}
                    data-section={sec.name || sec.key}
                    className="clp-section-card"
                    style={{ display: isMainFormPage ? "block" : "none" }}
                  >
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{stepNum}</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            [ {stepNum} ] {sec.label || "Custom Section"}
                          </h2>
                          <p className="clp-section-desc">Enter custom field details</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {customFields.map((cf) => (
                          <div key={cf.fieldname} className="clp-form-group">
                            <DynamicCustomField
                              field={cf}
                              value={formData.custom_fields?.[cf.fieldname]}
                              onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                              disabled={journalEntryCustom?.isFieldReadOnly?.(
                                cf.fieldname,
                                cf.read_only
                              )}
                              labelClassName="clp-label"
                              inputClassName="clp-input"
                            />
                          </div>
                        ))}
                      </div>
                      {lastMainSectionId === secId && renderSectionFooter()}
                    </div>
                  </section>
                );
              })}

              {/* FINAL STEP: Review & Save */}
              <section
                id="sec-review_save"
                className="clp-section-card"
                style={{ display: currentStepObj?.id === "review_save" ? "block" : "none" }}
              >
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">
                      {steps.find((s) => s.id === "review_save")?.num || "05"}
                    </div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        [ {steps.find((s) => s.id === "review_save")?.num || "05"} ] Review & Save Summary
                      </h2>
                      <p className="clp-section-desc">
                        Verify entered information before saving changes
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-review-grid">
                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title">
                          <FileText size={14} /> Journal Entry Details
                        </span>
                        <button
                          type="button"
                          className="clp-review-edit-btn"
                          onClick={() => jumpToFormSection("sec-details")}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Entry Type:</span>
                        <span className="clp-review-value">{formData.entry_type || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">From Template:</span>
                        <span className="clp-review-value">{formData.from_template || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Series:</span>
                        <span className="clp-review-value">{formData.series || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Company:</span>
                        <span className="clp-review-value">{companyName}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Posting Date:</span>
                        <span className="clp-review-value">{formData.posting_date || "--"}</span>
                      </div>
                    </div>

                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title">
                          <ListChecks size={14} /> Accounting Entries
                        </span>
                        <button
                          type="button"
                          className="clp-review-edit-btn"
                          onClick={() => jumpToFormSection("sec-accounting_entries")}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Valid Rows:</span>
                        <span className="clp-review-value">{validAccounts.length}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Total Debit:</span>
                        <span className="clp-review-value">{totalDebit.toFixed(2)}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Total Credit:</span>
                        <span className="clp-review-value">{totalCredit.toFixed(2)}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Balance Status:</span>
                        <span
                          className="clp-review-value"
                          style={{ color: totalDebit === totalCredit ? "#10b981" : "#ef4444" }}
                        >
                          {totalDebit === totalCredit
                            ? "Balanced"
                            : `Diff ${Math.abs(totalDebit - totalCredit).toFixed(2)}`}
                        </span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Multi Currency:</span>
                        <span className="clp-review-value">
                          {formData.multi_currency ? "Yes" : "No"}
                        </span>
                      </div>
                    </div>

                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title">
                          <Layers size={14} /> Reference Details
                        </span>
                        <button
                          type="button"
                          className="clp-review-edit-btn"
                          onClick={() => jumpToFormSection("sec-reference")}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Bill No:</span>
                        <span className="clp-review-value">{formData.bill_no || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Bill Date:</span>
                        <span className="clp-review-value">{formData.bill_date || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Due Date:</span>
                        <span className="clp-review-value">{formData.due_date || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Reference Number:</span>
                        <span className="clp-review-value">
                          {formData.reference_number || "--"}
                        </span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Reference Date:</span>
                        <span className="clp-review-value">{formData.reference_date || "--"}</span>
                      </div>
                    </div>

                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title">
                          <Info size={14} /> Additional Information
                        </span>
                        <button
                          type="button"
                          className="clp-review-edit-btn"
                          onClick={() => jumpToFormSection("sec-more_info")}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Mode of Payment:</span>
                        <span className="clp-review-value">
                          {formData.mode_of_payment || "--"}
                        </span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Is Opening:</span>
                        <span className="clp-review-value">{formData.is_opening || "No"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">User Remark:</span>
                        <span className="clp-review-value">{formData.user_remark || "--"}</span>
                      </div>
                    </div>
                  </div>

                  {renderSectionFooter()}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      {activeAccountRowIndex !== null && (
        <AccountModal
          isOpen={activeAccountRowIndex !== null}
          onClose={() => setActiveAccountRowIndex(null)}
          onSuccess={(newAccount) => {
            fetchAccounts();
            if (newAccount && (newAccount.account_name || newAccount.id)) {
              if (typeof activeAccountRowIndex === "number") {
                const newAccounts = [...accounts];
                newAccounts[activeAccountRowIndex].account =
                  newAccount.account_name || newAccount.id;
                if (newAccount.account_type) {
                  if (newAccount.account_type === "Receivable") {
                    newAccounts[activeAccountRowIndex].party_type = "Customer";
                  } else if (newAccount.account_type === "Payable") {
                    newAccounts[activeAccountRowIndex].party_type = "Supplier";
                  } else if (newAccount.account_type === "Employee Advance") {
                    newAccounts[activeAccountRowIndex].party_type = "Employee";
                  }
                }
                setAccounts(newAccounts);
              } else if (typeof activeAccountRowIndex === "string") {
                handleChange({
                  target: {
                    name: activeAccountRowIndex,
                    value: newAccount.account_name || newAccount.id,
                  },
                });
              }
            }
            setActiveAccountRowIndex(null);
          }}
        />
      )}

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        docType="Journal Entry"
        discoveredSections={discoveredSections}
        onSaveCustomization={() => journalEntryCustom?.refresh?.()}
      />
    </>
  );
}