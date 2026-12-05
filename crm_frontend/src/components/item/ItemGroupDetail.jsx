import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from 'react-router-dom';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Folder,
  Box,
  Users
} from "lucide-react";
import { API_BASE_URL } from "../../config";

// Sub-modals
import CompanyCreateModal from "../company/CompanyCreateModal";
import PriceListModal from "../priceList/PriceListModal";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import TaxTemplateModal from "../tax/TaxTemplateModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import RecordSidebar from "../common/RecordSidebar";

// Reused exact UI components, tokens and modalCss from ItemGroupCreate
import {
  modalCss,
  INITIAL_FORM,
  SearchableSelect,
  AdvancedSearchModal,
  CollapsibleSection
} from "./ItemGroupCreate";

const liveSummaryCss = `
  /* Save Button CSS (Matching ItemGroupCreate exact 3D styling with reduced size & white label) */
  .clp-header-actions .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.5);
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }

  .clp-header-actions .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    box-shadow: 0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35), 0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
  }

  .clp-header-actions .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }

  .clp-header-actions .primary-btn-3d .button-inner,
  .clp-header-actions .clp-save-btn-compact .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 11px !important;
    height: 27px !important;
    min-height: 27px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
  }

  .clp-header-actions .primary-btn-3d .button-inner span,
  .clp-header-actions .clp-save-btn-compact .button-inner span,
  html[data-theme="light"] .clp-header-actions .primary-btn-3d .button-inner span,
  html[data-theme="dark"] .clp-header-actions .primary-btn-3d .button-inner span,
  [data-theme="light"] .clp-header-actions .primary-btn-3d .button-inner span,
  [data-theme="dark"] .clp-header-actions .primary-btn-3d .button-inner span,
  .clp-header-actions .primary-btn-3d .button-inner * {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif !important;
    letter-spacing: -0.01em;
    font-weight: 600 !important;
    font-size: 11px !important;
    color: #ffffff !important;
    display: flex !important;
    align-items: center !important;
    gap: 5px !important;
    white-space: nowrap !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
  }

  .clp-header-actions .primary-btn-3d .button-inner span svg,
  .clp-header-actions .primary-btn-3d .button-inner svg {
    color: #ffffff !important;
    stroke: #ffffff !important;
  }

  .clp-header-actions .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }

  .clp-header-actions .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

  /* Light Theme Save Button */
  html[data-theme="light"] .clp-header-actions .clp-save-btn-compact,
  [data-theme="light"] .clp-header-actions .clp-save-btn-compact,
  :root:not([data-theme="dark"]) .clp-header-actions .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .clp-header-actions .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
  }
  html[data-theme="light"] .clp-header-actions .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-header-actions .clp-save-btn-compact:hover .button-outer,
  :root:not([data-theme="dark"]) .clp-header-actions .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
  :root:not([data-theme="dark"]) .clp-header-actions .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }

  /* Dark Theme Save Button */
  html[data-theme="dark"] .clp-header-actions .primary-btn-3d,
  [data-theme="dark"] .clp-header-actions .primary-btn-3d {
    background-color: rgba(0, 0, 0, 0.5) !important;
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08) !important;
  }
  html[data-theme="dark"] .clp-header-actions .primary-btn-3d .button-outer,
  [data-theme="dark"] .clp-header-actions .primary-btn-3d .button-outer {
    box-shadow: 0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35), 0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18) !important;
  }
  html[data-theme="dark"] .clp-header-actions .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .clp-header-actions .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important;
  }
  html[data-theme="dark"] .clp-header-actions .primary-btn-3d .button-inner,
  [data-theme="dark"] .clp-header-actions .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    box-shadow: 0 0 0 0 inset rgba(5, 5, 5, 0.1), -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25), 0 0 0 0 inset rgba(5, 5, 5, 0.1), 0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15), 0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2), 0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1), -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5) !important;
  }

  .detail-layout-container {
    display: flex;
    gap: 20px;
    align-items: flex-start;
    width: 100%;
  }

  .detail-main-column {
    flex: 1 1 0%;
    min-width: 0;
  }

  .detail-summary-column {
    width: 310px;
    min-width: 290px;
    flex-shrink: 0;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  @media (max-width: 1100px) {
    .detail-layout-container {
      flex-direction: column;
    }
    .detail-summary-column {
      width: 100%;
      position: static;
    }
  }

  /* Live Summary Panel */
  .ls-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    overflow-y: auto;
    max-height: calc(100vh - 140px);
    box-shadow: var(--clp-card-shadow, 0 1px 3px rgba(0, 0, 0, 0.05));
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .ls-panel::-webkit-scrollbar {
    display: none;
  }

  .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 11px 16px 10px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    background: var(--clp-card-header-bg, #f8fafc);
  }

  .ls-panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .ls-panel-icon {
    width: 22px;
    height: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 5px;
    flex-shrink: 0;
    background: var(--clp-primary-tint, #eff6ff);
    color: var(--clp-primary, #2563eb);
  }

  .ls-panel-heading {
    font-size: 11px;
    font-weight: 800;
    color: var(--clp-text-primary, #0f172a);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }

  .ls-panel-id {
    font-size: 11.5px;
    font-weight: 700;
    color: #0f172a !important;
    letter-spacing: 0.01em;
    font-family: 'DM Sans', sans-serif;
    max-width: 140px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: right;
  }

  html[data-theme="light"] .ls-panel-id,
  [data-theme="light"] .ls-panel-id,
  :root:not([data-theme="dark"]) .ls-panel-id {
    color: #0f172a !important;
  }

  .ls-section {
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
  }
  .ls-section:last-child {
    border-bottom: none;
  }

  .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 14px;
    cursor: pointer;
    transition: background 0.15s ease;
    gap: 8px;
    user-select: none;
  }
  .ls-row:hover {
    background: var(--clp-card-hover, #f8fafc);
  }

  .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .ls-row-icon {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: var(--clp-primary-tint, #eff6ff);
    color: var(--clp-primary, #2563eb);
  }

  .ls-row-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-primary, #334155);
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }

  .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    margin-left: auto;
  }

  .ls-row-preview {
    font-size: 11px;
    font-weight: 600;
    color: var(--clp-text-muted, #64748b);
    white-space: nowrap;
    max-width: 90px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ls-chevron {
    width: 14px;
    height: 14px;
    color: var(--clp-text-muted, #94a3b8);
    flex-shrink: 0;
  }

  .ls-body-inner {
    padding: 8px 14px 12px;
    border-top: 1px solid var(--clp-border-subtle, #f1f5f9);
    display: flex;
    flex-direction: column;
    gap: 4px;
    background: var(--clp-card-bg, #ffffff);
  }

  .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 4px 0;
    border-bottom: 1px solid var(--clp-border-subtle, #f8fafc);
    gap: 8px;
  }
  .ls-kv:last-child {
    border-bottom: none;
  }

  .ls-k {
    font-size: 11px;
    color: var(--clp-text-muted, #64748b);
    font-weight: 500;
    white-space: nowrap;
  }

  .ls-v {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    text-align: right;
    word-break: break-word;
    max-width: 155px;
  }

  .ls-record-wrap {
    border-top: 1px solid var(--clp-border, #e2e8f0);
    padding: 10px 14px 14px;
    background: var(--clp-card-bg, #ffffff);
  }

  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 8px;
  }

  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: var(--clp-text-primary, #0f172a);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }

  .ls-record-body .record-sidebar-root {
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
  .ls-record-body .record-sidebar-row {
    padding: 8px 0 !important;
  }

  /* Dark theme overrides */
  html[data-theme="dark"] .ls-panel,
  [data-theme="dark"] .ls-panel {
    background: #111A24 !important;
    border-color: #263445 !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important;
  }
  html[data-theme="dark"] .ls-panel-head,
  [data-theme="dark"] .ls-panel-head {
    background: #0D141D !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .ls-panel-heading,
  [data-theme="dark"] .ls-panel-heading {
    color: #F1F5F9 !important;
  }
  html[data-theme="dark"] .ls-panel-id,
  [data-theme="dark"] .ls-panel-id {
    color: #ffffff !important;
  }
  html[data-theme="dark"] .ls-panel-icon,
  [data-theme="dark"] .ls-panel-icon,
  html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-section,
  [data-theme="dark"] .ls-section {
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .ls-row:hover,
  [data-theme="dark"] .ls-row:hover {
    background: #151F2B !important;
  }
  html[data-theme="dark"] .ls-row-label,
  [data-theme="dark"] .ls-row-label {
    color: #F1F5F9 !important;
  }
  html[data-theme="dark"] .ls-row-preview,
  [data-theme="dark"] .ls-row-preview {
    color: #94A3B8 !important;
  }
  html[data-theme="dark"] .ls-body-inner,
  [data-theme="dark"] .ls-body-inner {
    background: #111A24 !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .ls-kv,
  [data-theme="dark"] .ls-kv {
    border-color: #1A2634 !important;
  }
  html[data-theme="dark"] .ls-k,
  [data-theme="dark"] .ls-k {
    color: #94A3B8 !important;
  }
  html[data-theme="dark"] .ls-v,
  [data-theme="dark"] .ls-v {
    color: #F1F5F9 !important;
  }
  html[data-theme="dark"] .ls-record-wrap,
  [data-theme="dark"] .ls-record-wrap {
    background: #111A24 !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .ls-record-heading,
  [data-theme="dark"] .ls-record-heading {
    color: #F1F5F9 !important;
  }
`;

export default function ItemGroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [groups, setGroups] = useState([]);
  const [groupsData, setGroupsData] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companiesData, setCompaniesData] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [warehousesData, setWarehousesData] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [priceListsData, setPriceListsData] = useState([]);
  const [taxTemplates, setTaxTemplates] = useState([]);
  const [taxTemplatesData, setTaxTemplatesData] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [taxCategoriesData, setTaxCategoriesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [initialFormState, setInitialFormState] = useState(null);

  // Store which row is being edited for creating new items
  const [editingDefaultRowIndex, setEditingDefaultRowIndex] = useState(null);
  const [editingTaxRowIndex, setEditingTaxRowIndex] = useState(null);

  // Sub-modal visibility
  const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
  const [showCreateWarehouseModal, setShowCreateWarehouseModal] = useState(false);
  const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);
  const [showCreateTaxTemplateModal, setShowCreateTaxTemplateModal] = useState(false);
  const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] = useState(false);

  // Track which field triggered warehouse modal
  const [pendingWarehouseRowIndex, setPendingWarehouseRowIndex] = useState(null);

  // Advanced search state
  const [activeAdvSearch, setActiveAdvSearch] = useState(null);
  const [advSearchOptions, setAdvSearchOptions] = useState([]);

  // Live Summary State
  const [assignedTo, setAssignedTo] = useState("");
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [tags, setTags] = useState([]);
  const [openSummarySections, setOpenSummarySections] = useState({
    overview: true
  });

  const toggleSummarySection = (sec) => {
    setOpenSummarySections(prev => ({ ...prev, [sec]: !prev[sec] }));
  };

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/users`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setOwnerOptions(data);
          else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
          else if (data && Array.isArray(data.users)) setOwnerOptions(data.users);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    fetchUsers();
  }, [token]);

  // Helper functions
  const getGroupName = (groupId) => {
    if (!groupId) return "";
    const found = groupsData.find(g => g.id === groupId);
    return found?.name || groupId;
  };

  const getCompanyName = (compVal) => {
    if (!compVal) return "";
    if (typeof compVal === 'string' && companies.includes(compVal)) return compVal;
    const found = companiesData.find(c => c.id === compVal || c.company_name === compVal);
    return found?.company_name || compVal;
  };

  const getWarehouseName = (whVal) => {
    if (!whVal) return "";
    if (typeof whVal === 'string' && warehouses.includes(whVal)) return whVal;
    const found = warehousesData.find(w => w.id === whVal || w.warehouse_name === whVal);
    return found?.warehouse_name || whVal;
  };

  const getPriceListName = (plVal) => {
    if (!plVal) return "";
    if (typeof plVal === 'string' && priceLists.includes(plVal)) return plVal;
    const found = priceListsData.find(pl => pl.id === plVal || pl.price_list_name === plVal);
    return found?.price_list_name || plVal;
  };

  const getTaxTemplateName = (ttVal) => {
    if (!ttVal) return "";
    if (typeof ttVal === 'string' && taxTemplates.includes(ttVal)) return ttVal;
    const found = taxTemplatesData.find(t => t.id === ttVal || t.name === ttVal);
    return found?.name || ttVal;
  };

  const getTaxCategoryName = (tcVal) => {
    if (!tcVal) return "";
    if (typeof tcVal === 'string' && taxCategories.includes(tcVal)) return tcVal;
    const found = taxCategoriesData.find(tc => tc.id === tcVal || (tc.title || tc.name) === tcVal);
    return found?.title || found?.tax_category_name || found?.name || tcVal;
  };

  // Sync IDs when reference data is loaded
  useEffect(() => {
    if (isDataLoaded && formData) {
      // Sync company IDs
      const syncedDefaults = formData.defaults.map(d => {
        const company = companiesData.find(c => c.company_name === d.company_id || c.id === d.company_id);
        const warehouse = warehousesData.find(w => w.warehouse_name === d.warehouse_id || w.id === d.warehouse_id);
        const priceList = priceListsData.find(pl => pl.price_list_name === d.price_list_id || pl.id === d.price_list_id);
        return {
          ...d,
          company_id: company?.id || d.company_id,
          warehouse_id: warehouse?.id || d.warehouse_id,
          price_list_id: priceList?.id || d.price_list_id
        };
      });

      // Sync tax IDs
      const syncedTaxes = formData.taxes.map(t => {
        const taxTemplate = taxTemplatesData.find(tm => tm.name === t.item_tax_template_id || tm.id === t.item_tax_template_id);
        const taxCategory = taxCategoriesData.find(tc => (tc.title || tc.name) === t.tax_category || tc.id === t.tax_category);
        return {
          ...t,
          item_tax_template_id: taxTemplate?.id || t.item_tax_template_id,
          tax_category: taxCategory?.id || t.tax_category
        };
      });

      if (
        JSON.stringify(syncedDefaults) !== JSON.stringify(formData.defaults) ||
        JSON.stringify(syncedTaxes) !== JSON.stringify(formData.taxes)
      ) {
        setFormData(prev => ({
          ...prev,
          defaults: syncedDefaults,
          taxes: syncedTaxes
        }));
        setInitialFormState(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            defaults: JSON.parse(JSON.stringify(syncedDefaults)),
            taxes: JSON.parse(JSON.stringify(syncedTaxes))
          };
        });
      }
    }
  }, [groupsData, companiesData, warehousesData, priceListsData, taxTemplatesData, taxCategoriesData, isDataLoaded]);

  const fetchData = async () => {
    try {
      const [
        groupsRes, companiesRes, warehousesRes,
        priceListsRes, taxTemplatesRes, taxCategoriesRes
      ] = await Promise.all([
        fetch(`${API_BASE_URL}/items/groups/`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/companies`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/warehouses`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/price-lists`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/tax-templates`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/tax-categories`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (groupsRes.ok) {
        const data = await groupsRes.json();
        setGroupsData(data);
        setGroups(data.map(g => g.name));
      }
      if (companiesRes.ok) {
        const data = await companiesRes.json();
        setCompaniesData(data);
        setCompanies(data.map(c => c.company_name));
      }
      if (warehousesRes.ok) {
        const data = await warehousesRes.json();
        setWarehousesData(data);
        setWarehouses(data.map(w => w.warehouse_name));
      }
      if (priceListsRes.ok) {
        const data = await priceListsRes.json();
        setPriceListsData(data);
        setPriceLists(data.map(pl => pl.price_list_name));
      }
      if (taxTemplatesRes.ok) {
        const data = await taxTemplatesRes.json();
        setTaxTemplatesData(data);
        setTaxTemplates(data.map(t => t.name));
      }
      if (taxCategoriesRes.ok) {
        const data = await taxCategoriesRes.json();
        setTaxCategoriesData(data);
        setTaxCategories(data.map(tc => tc.title || tc.name));
      }

      setIsDataLoaded(true);
    } catch (err) {
      console.error("Error fetching reference data:", err);
    }
  };

  const fetchGroup = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/items/groups/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const loadedForm = {
          name: data.name || "",
          description: data.description || "",
          parent_group_id: data.parent_group_id || "",
          is_group: Boolean(data.is_group),
          is_active: data.is_active !== false,
          defaults: data.defaults?.length ? data.defaults : [{ company_id: "", warehouse_id: "", price_list_id: "" }],
          taxes: data.taxes?.length ? data.taxes : [{ item_tax_template_id: "", tax_category: "", valid_from: "", min_net_rate: "", max_net_rate: "" }]
        };
        setFormData(loadedForm);
        setInitialFormState(JSON.parse(JSON.stringify(loadedForm)));
      }
    } catch (err) {
      console.error("Error fetching group:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      await fetchData();
      if (id) {
        await fetchGroup();
      }
    };
    init();
  }, [id]);

  // Refresh functions
  const refreshCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setCompaniesData(data);
        setCompanies(data.map(c => c.company_name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshWarehouses = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/warehouses`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setWarehousesData(data);
        setWarehouses(data.map(w => w.warehouse_name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshPriceLists = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setPriceListsData(data);
        setPriceLists(data.map(pl => pl.price_list_name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshTaxTemplates = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-templates`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setTaxTemplatesData(data);
        setTaxTemplates(data.map(t => t.name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshTaxCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-categories`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setTaxCategoriesData(data);
        setTaxCategories(data.map(tc => tc.title || tc.name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Defaults table handlers
  const handleDefaultChange = (index, field, value) => {
    const updatedDefaults = [...formData.defaults];
    updatedDefaults[index][field] = value;
    setFormData(prev => ({ ...prev, defaults: updatedDefaults }));
  };

  const addDefaultRow = () => {
    setFormData(prev => ({
      ...prev,
      defaults: [...prev.defaults, { company_id: "", warehouse_id: "", price_list_id: "" }]
    }));
  };

  const removeDefaultRow = (index) => {
    if (formData.defaults.length === 1) return;
    const updatedDefaults = formData.defaults.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, defaults: updatedDefaults }));
  };

  // Taxes table handlers
  const handleTaxChange = (index, field, value) => {
    const updatedTaxes = [...formData.taxes];
    updatedTaxes[index][field] = value;
    setFormData(prev => ({ ...prev, taxes: updatedTaxes }));
  };

  const addTaxRow = () => {
    setFormData(prev => ({
      ...prev,
      taxes: [...prev.taxes, { item_tax_template_id: "", tax_category: "", valid_from: "", min_net_rate: "", max_net_rate: "" }]
    }));
  };

  const removeTaxRow = (index) => {
    if (formData.taxes.length === 1) return;
    const updatedTaxes = formData.taxes.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, taxes: updatedTaxes }));
  };

  const checkIfChanged = () => {
    if (!initialFormState) return false;

    // Compare simple fields
    if ((formData.name || "").trim() !== (initialFormState.name || "").trim()) return true;
    if ((formData.description || "").trim() !== (initialFormState.description || "").trim()) return true;
    if ((formData.parent_group_id || "") !== (initialFormState.parent_group_id || "")) return true;
    if (Boolean(formData.is_group) !== Boolean(initialFormState.is_group)) return true;
    if (Boolean(formData.is_active) !== Boolean(initialFormState.is_active)) return true;

    // Compare defaults
    const currentDefaults = (formData.defaults || []).filter(d => d.company_id || d.warehouse_id || d.price_list_id);
    const initialDefaults = (initialFormState.defaults || []).filter(d => d.company_id || d.warehouse_id || d.price_list_id);

    if (currentDefaults.length !== initialDefaults.length) return true;
    for (let i = 0; i < currentDefaults.length; i++) {
      const cd = currentDefaults[i];
      const id = initialDefaults[i];
      if ((cd.company_id || "") !== (id.company_id || "")) return true;
      if ((cd.warehouse_id || "") !== (id.warehouse_id || "")) return true;
      if ((cd.price_list_id || "") !== (id.price_list_id || "")) return true;
    }

    // Compare taxes
    const currentTaxes = (formData.taxes || []).filter(t => t.item_tax_template_id || t.tax_category || t.valid_from || t.min_net_rate || t.max_net_rate);
    const initialTaxes = (initialFormState.taxes || []).filter(t => t.item_tax_template_id || t.tax_category || t.valid_from || t.min_net_rate || t.max_net_rate);

    if (currentTaxes.length !== initialTaxes.length) return true;
    for (let i = 0; i < currentTaxes.length; i++) {
      const ct = currentTaxes[i];
      const it = initialTaxes[i];
      if ((ct.item_tax_template_id || "") !== (it.item_tax_template_id || "")) return true;
      if ((ct.tax_category || "") !== (it.tax_category || "")) return true;
      if ((ct.valid_from || "") !== (it.valid_from || "")) return true;
      if (String(ct.min_net_rate ?? "") !== String(it.min_net_rate ?? "")) return true;
      if (String(ct.max_net_rate ?? "") !== String(it.max_net_rate ?? "")) return true;
    }

    return false;
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (saving) return;

    const hasChanges = checkIfChanged();

    if (!hasChanges) {
      alert("No changes to save");
      navigate('/items/groups');
      return;
    }

    const confirmSave = window.confirm("Save changes?");
    if (!confirmSave) {
      return;
    }

    // Required fields validation
    if (!formData.name || !formData.name.trim()) {
      alert("Please fill in the required field: Item Group Name");
      return;
    }

    // Defaults table validation: Company is required for all rows
    if (!formData.defaults || formData.defaults.length === 0) {
      alert("Please fill in the required field: Company");
      return;
    }

    const seenCompanies = new Set();
    for (let i = 0; i < formData.defaults.length; i++) {
      const d = formData.defaults[i];
      if (!d.company_id || (typeof d.company_id === 'string' && !d.company_id.trim())) {
        alert(formData.defaults.length > 1
          ? `Please fill in the required field: Company (Row ${i + 1} in Defaults)`
          : "Please fill in the required field: Company");
        return;
      }
      if (seenCompanies.has(d.company_id)) {
        alert(`Duplicate Company selected in Defaults (Row ${i + 1})`);
        return;
      }
      seenCompanies.add(d.company_id);
    }

    // Taxes table validation: Item Tax Template is required for any row with tax settings
    for (let i = 0; i < formData.taxes.length; i++) {
      const t = formData.taxes[i];
      if ((t.tax_category || t.valid_from || t.min_net_rate || t.max_net_rate) && (!t.item_tax_template_id || !t.item_tax_template_id.trim())) {
        alert(`Please fill in the required field: Item Tax Template (Row ${i + 1} in Item Tax)`);
        return;
      }
    }

    setSaving(true);

    // Resolve names to IDs at submit time
    const resolvedDefaults = formData.defaults.map(d => ({
      ...d,
      company_id: companiesData.find(c => c.company_name === d.company_id || c.id === d.company_id)?.id || d.company_id,
      warehouse_id: warehousesData.find(w => w.warehouse_name === d.warehouse_id || w.id === d.warehouse_id)?.id || d.warehouse_id,
      price_list_id: priceListsData.find(pl => pl.price_list_name === d.price_list_id || pl.id === d.price_list_id)?.id || d.price_list_id,
    }));

    const resolvedTaxes = formData.taxes.map(t => ({
      ...t,
      item_tax_template_id: taxTemplatesData.find(tm => tm.name === t.item_tax_template_id || tm.id === t.item_tax_template_id)?.id || t.item_tax_template_id,
      tax_category: taxCategoriesData.find(tc => (tc.title || tc.name) === t.tax_category || tc.id === t.tax_category)?.id || t.tax_category,
    }));

    const filteredDefaults = resolvedDefaults
      .filter(d => d.company_id && d.company_id !== "")
      .map(d => ({
        ...d,
        price_list_id: d.price_list_id === "" ? null : d.price_list_id,
        warehouse_id: d.warehouse_id === "" ? null : d.warehouse_id,
      }));
    const filteredTaxes = resolvedTaxes
      .filter(t => t.item_tax_template_id && t.item_tax_template_id !== "")
      .map(t => ({
        ...t,
        tax_category: t.tax_category === "" ? null : t.tax_category,
        valid_from: t.valid_from === "" ? null : t.valid_from,
        min_net_rate: t.min_net_rate === "" ? null : (t.min_net_rate ? parseFloat(t.min_net_rate) : null),
        max_net_rate: t.max_net_rate === "" ? null : (t.max_net_rate ? parseFloat(t.max_net_rate) : null),
      }));

    try {
      const url = `${API_BASE_URL}/items/groups/${id}`;
      const payload = {
        name: formData.name,
        description: formData.description,
        parent_group_id: formData.parent_group_id || null,
        is_group: formData.is_group,
        is_active: formData.is_active,
        defaults: filteredDefaults,
        taxes: filteredTaxes
      };

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        navigate('/items/groups');
      } else {
        const err = await response.json().catch(() => ({}));
        let errMsg = "Failed to save item group";
        if (err.detail) {
          if (Array.isArray(err.detail)) {
            const errors = err.detail.map(e => `${e.loc?.join('.') || 'field'}: ${e.msg || JSON.stringify(e)}`).join('\n');
            errMsg = `Validation Error:\n${errors}`;
          } else if (typeof err.detail === 'string') {
            errMsg = err.detail;
          } else {
            errMsg = JSON.stringify(err.detail);
          }
        } else {
          errMsg = "Error saving item group. Please try again.";
        }
        alert(errMsg);
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert("Network error. Please check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style>{modalCss}</style>
      <style>{liveSummaryCss}</style>

      <div
        className="modal-container clp-page"
        style={{
          width: "100%",
          height: "calc(100vh - 64px)",
          maxHeight: "calc(100vh - 64px)",
          borderRadius: 0,
          animation: "none",
          display: "flex",
          flexDirection: "column"
        }}
      >
        {/* HEADER (Exact replica of ItemGroupCreate) */}
        <div className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/items/groups')}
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

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div className="clp-title-row">
                <h1 className="clp-title">
                  {formData.name || `Edit ${getDoctypeAlias('Item Group') || 'Item Group'}`}
                </h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" style={{ background: formData.is_active ? "#10b981" : "#94a3b8" }} />
                  {formData.is_active ? "Active" : "Disabled"}
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={saving}
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    {saving ? (
                      <>
                        <div className="cc-spinner"></div>
                        <span style={{ color: '#ffffff' }}>Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} strokeWidth={2.5} style={{ color: '#ffffff', stroke: '#ffffff' }} />
                        <span style={{ color: '#ffffff' }}>Save</span>
                      </>
                    )}
                  </span>
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="modal-body-wrapper">
          <div className="modal-content-area">
            {loading ? (
              <div style={{ display: 'flex', height: '300px', alignItems: 'center', justifyContent: 'center' }}>
                <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', color: 'var(--clp-primary, #2563eb)' }} />
              </div>
            ) : (
              <div className="detail-layout-container">
                {/* Left Column: Form Details */}
                <div className="detail-main-column">
                  <form onSubmit={handleSubmit}>
                    {/* Card 1: General Settings */}
                    <CollapsibleSection
                      number="01"
                      title="General Settings"
                      defaultExpanded={true}
                    >
                      <div className="two-col-grid">
                        <div className="form-group">
                          <label>
                            Item Group Name <span className="required-star">*</span>
                          </label>
                          <input
                            type="text"
                            className="searchable-input"
                            required
                            value={formData.name}
                            onChange={e => handleChange("name", e.target.value)}
                            placeholder="e.g., Electronics, Furniture"
                          />
                        </div>

                        <div className="form-group">
                          <label>Parent Item Group</label>
                          <SearchableSelect
                            options={groups.filter(g => g !== formData.name)}
                            value={getGroupName(formData.parent_group_id)}
                            onChange={(val) => {
                              const found = groupsData.find(g => g.name === val);
                              handleChange("parent_group_id", found?.id || val);
                            }}
                            placeholder="Select parent group..."
                            entityName="Item Group"
                            onAdvancedSearch={() => {
                              setAdvSearchOptions(groups.filter(g => g !== formData.name));
                              setActiveAdvSearch("parent_group");
                            }}
                          />
                        </div>

                        <div className="form-group">
                          <label className="checkbox-wrapper">
                            <input
                              type="checkbox"
                              checked={formData.is_group}
                              onChange={e => handleChange("is_group", e.target.checked)}
                            />
                            <span>Is Group (Folder)</span>
                          </label>
                          <div className="helper-text" style={{ marginLeft: "39px" }}>
                            Only leaf nodes (non-group) can be assigned to items.
                          </div>
                        </div>

                        <div className="form-group">
                          <label className="checkbox-wrapper">
                            <input
                              type="checkbox"
                              checked={formData.is_active}
                              onChange={e => handleChange("is_active", e.target.checked)}
                            />
                            <span>Enabled (Active)</span>
                          </label>
                        </div>

                        <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                          <label>Description</label>
                          <textarea
                            rows={3}
                            value={formData.description}
                            onChange={e => handleChange("description", e.target.value)}
                            placeholder="Brief description of this item group..."
                          />
                        </div>
                      </div>
                    </CollapsibleSection>

                    {/* Card 2: Defaults Table */}
                    <CollapsibleSection
                      number="02"
                      title="Defaults"
                      defaultExpanded={true}
                    >
                      <div className="child-table-container">
                        <table className="child-table">
                          <thead>
                            <tr>
                              <th style={{ width: '40px', textAlign: 'center' }}>No</th>
                              <th>Company <span className="required-star">*</span></th>
                              <th>Default Warehouse</th>
                              <th>Default Price List</th>
                              <th style={{ width: '48px', textAlign: 'center' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {formData.defaults.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="child-table-empty">
                                  No defaults added yet.
                                </td>
                              </tr>
                            ) : (
                              formData.defaults.map((defaultRow, index) => (
                                <tr key={index}>
                                  <td style={{ textAlign: 'center', color: 'var(--clp-text-muted, #94a3b8)' }}>{index + 1}</td>
                                  <td style={{ minWidth: '220px' }}>
                                    <SearchableSelect
                                      options={companies}
                                      value={getCompanyName(defaultRow.company_id)}
                                      onChange={(val) => {
                                        let found = companiesData.find(c => c.company_name === val);
                                        if (!found) found = companiesData.find(c => c.id === val);
                                        handleDefaultChange(index, 'company_id', found?.id || val);
                                      }}
                                      placeholder="Select Company..."
                                      entityName="Company"
                                      onCreateNew={() => {
                                        setEditingDefaultRowIndex(index);
                                        setShowCreateCompanyModal(true);
                                      }}
                                      onAdvancedSearch={() => {
                                        setAdvSearchOptions(companies);
                                        setActiveAdvSearch("company");
                                      }}
                                    />
                                  </td>
                                  <td style={{ minWidth: '220px' }}>
                                    <SearchableSelect
                                      options={warehouses}
                                      value={getWarehouseName(defaultRow.warehouse_id)}
                                      onChange={(val) => {
                                        let found = warehousesData.find(w => w.warehouse_name === val);
                                        if (!found) found = warehousesData.find(w => w.id === val);
                                        handleDefaultChange(index, 'warehouse_id', found?.id || val);
                                      }}
                                      placeholder="Select Warehouse..."
                                      entityName="Warehouse"
                                      onCreateNew={() => {
                                        setPendingWarehouseRowIndex(index);
                                        setShowCreateWarehouseModal(true);
                                      }}
                                      onAdvancedSearch={() => {
                                        setAdvSearchOptions(warehouses);
                                        setActiveAdvSearch("warehouse");
                                      }}
                                    />
                                  </td>
                                  <td style={{ minWidth: '220px' }}>
                                    <SearchableSelect
                                      options={priceLists}
                                      value={getPriceListName(defaultRow.price_list_id)}
                                      onChange={(val) => {
                                        let found = priceListsData.find(pl => pl.price_list_name === val);
                                        if (!found) found = priceListsData.find(pl => pl.id === val);
                                        handleDefaultChange(index, 'price_list_id', found?.id || val);
                                      }}
                                      placeholder="Select Price List..."
                                      entityName="Price List"
                                      onCreateNew={() => {
                                        setEditingDefaultRowIndex(index);
                                        setShowCreatePriceListModal(true);
                                      }}
                                      onAdvancedSearch={() => {
                                        setAdvSearchOptions(priceLists);
                                        setActiveAdvSearch("price_list");
                                      }}
                                    />
                                  </td>
                                  <td style={{ textAlign: 'center' }}>
                                    <button
                                      type="button"
                                      className="delete-row-btn"
                                      onClick={() => removeDefaultRow(index)}
                                      title="Delete row"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                      <button type="button" className="add-row-btn" onClick={addDefaultRow}>
                        <Plus size={13} /> Add Default Row
                      </button>
                    </CollapsibleSection>

                    {/* Card 3: Item Tax Table */}
                    <CollapsibleSection
                      number="03"
                      title="Item Tax"
                      defaultExpanded={true}
                    >
                      <div className="child-table-container">
                        <table className="child-table">
                          <thead>
                            <tr>
                              <th style={{ width: '40px', textAlign: 'center' }}>No</th>
                              <th>Item Tax Template</th>
                              <th>Tax Category</th>
                              <th style={{ width: '150px' }}>Valid From</th>
                              <th style={{ width: '120px' }}>Min Net Rate</th>
                              <th style={{ width: '120px' }}>Max Net Rate</th>
                              <th style={{ width: '48px', textAlign: 'center' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {formData.taxes.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="child-table-empty">
                                  No tax rules added yet.
                                </td>
                              </tr>
                            ) : (
                              formData.taxes.map((taxRow, index) => (
                                <tr key={index}>
                                  <td style={{ textAlign: 'center', color: 'var(--clp-text-muted, #94a3b8)' }}>{index + 1}</td>
                                  <td style={{ minWidth: '220px' }}>
                                    <SearchableSelect
                                      options={taxTemplates}
                                      value={getTaxTemplateName(taxRow.item_tax_template_id)}
                                      onChange={(val) => {
                                        let found = taxTemplatesData.find(t => t.name === val);
                                        if (!found) found = taxTemplatesData.find(t => t.id === val);
                                        handleTaxChange(index, 'item_tax_template_id', found?.id || val);
                                      }}
                                      placeholder="Select Tax Template..."
                                      entityName="Tax Template"
                                      onCreateNew={() => {
                                        setEditingTaxRowIndex(index);
                                        setShowCreateTaxTemplateModal(true);
                                      }}
                                      onAdvancedSearch={() => {
                                        setAdvSearchOptions(taxTemplates);
                                        setActiveAdvSearch("tax_template");
                                      }}
                                    />
                                  </td>
                                  <td style={{ minWidth: '220px' }}>
                                    <SearchableSelect
                                      options={taxCategories}
                                      value={getTaxCategoryName(taxRow.tax_category)}
                                      onChange={(val) => {
                                        let found = taxCategoriesData.find(tc => (tc.title || tc.name) === val);
                                        if (!found) found = taxCategoriesData.find(tc => tc.id === val);
                                        handleTaxChange(index, 'tax_category', found?.id || val);
                                      }}
                                      placeholder="Select Tax Category..."
                                      entityName="Tax Category"
                                      onCreateNew={() => {
                                        setEditingTaxRowIndex(index);
                                        setShowCreateTaxCategoryModal(true);
                                      }}
                                      onAdvancedSearch={() => {
                                        setAdvSearchOptions(taxCategories);
                                        setActiveAdvSearch("tax_category");
                                      }}
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="date"
                                      value={taxRow.valid_from || ""}
                                      onChange={e => handleTaxChange(index, 'valid_from', e.target.value)}
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="number"
                                      value={taxRow.min_net_rate || ""}
                                      onChange={e => handleTaxChange(index, 'min_net_rate', e.target.value)}
                                      placeholder="0.00"
                                      step="0.01"
                                      style={{ textAlign: 'right' }}
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="number"
                                      value={taxRow.max_net_rate || ""}
                                      onChange={e => handleTaxChange(index, 'max_net_rate', e.target.value)}
                                      placeholder="0.00"
                                      step="0.01"
                                      style={{ textAlign: 'right' }}
                                    />
                                  </td>
                                  <td style={{ textAlign: 'center' }}>
                                    <button
                                      type="button"
                                      className="delete-row-btn"
                                      onClick={() => removeTaxRow(index)}
                                      title="Delete row"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                      <button type="button" className="add-row-btn" onClick={addTaxRow}>
                        <Plus size={13} /> Add Tax Row
                      </button>
                    </CollapsibleSection>
                  </form>
                </div>

                {/* Right Column: Live Summary Table / Panel */}
                <aside className="detail-summary-column">
                  <div className="ls-panel">
                    <div className="ls-panel-head">
                      <div className="ls-panel-title-wrap">
                        <div className="ls-panel-icon">
                          <Folder size={13} strokeWidth={2.5} />
                        </div>
                        <span className="ls-panel-heading">Live Summary</span>
                      </div>
                      <span
                        className="ls-panel-id"
                        title={formData.name}
                      >
                        {formData.name || '—'}
                      </span>
                    </div>

                    {/* Section 1: Group Overview */}
                    <div className="ls-section">
                      <div className="ls-row" onClick={() => toggleSummarySection('overview')}>
                        <div className="ls-row-left">
                          <div className="ls-row-icon">
                            <Box size={12} strokeWidth={2.2} />
                          </div>
                          <span className="ls-row-label">Group Overview</span>
                        </div>
                        <div className="ls-row-right">
                          <span className="ls-row-preview">
                            {formData.is_active ? 'Active' : 'Disabled'}
                          </span>
                          <div
                            className="ls-chevron"
                            style={{
                              transform: openSummarySections.overview ? 'rotate(180deg)' : 'rotate(0deg)',
                              transition: 'transform 0.2s ease',
                              display: 'flex',
                              alignItems: 'center'
                            }}
                          >
                            <ChevronDown size={14} />
                          </div>
                        </div>
                      </div>
                      {openSummarySections.overview && (
                        <div className="ls-body-inner">
                          <div className="ls-kv">
                            <span className="ls-k">Status</span>
                            <span
                              className="clp-status-pill"
                              style={{
                                fontSize: '9px',
                                padding: '1px 6px',
                                color: formData.is_active ? '#065f46' : '#64748b',
                                background: formData.is_active ? '#ecfdf5' : '#f1f5f9',
                                borderColor: formData.is_active ? '#a7f3d0' : '#e2e8f0'
                              }}
                            >
                              <span
                                className="clp-status-dot"
                                style={{ background: formData.is_active ? '#10b981' : '#94a3b8' }}
                              />
                              {formData.is_active ? 'Active' : 'Disabled'}
                            </span>
                          </div>
                          <div className="ls-kv">
                            <span className="ls-k">Group Name</span>
                            <span className="ls-v">{formData.name || '—'}</span>
                          </div>
                          <div className="ls-kv">
                            <span className="ls-k">Parent Group</span>
                            <span className="ls-v">{getGroupName(formData.parent_group_id) || 'None (Root Level)'}</span>
                          </div>
                          <div className="ls-kv">
                            <span className="ls-k">Node Type</span>
                            <span className="ls-v">{formData.is_group ? 'Folder' : 'Leaf'}</span>
                          </div>
                          <div className="ls-kv">
                            <span className="ls-k">Defaults</span>
                            <span className="ls-v">{formData.defaults?.length || 0} configured</span>
                          </div>
                          <div className="ls-kv">
                            <span className="ls-k">Tax Rules</span>
                            <span className="ls-v">{formData.taxes?.length || 0} configured</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Section 2: Record Actions */}
                    <div className="ls-record-wrap">
                      <div className="ls-record-head">
                        <div className="ls-panel-icon">
                          <Users size={12} strokeWidth={2.2} />
                        </div>
                        <span className="ls-record-heading">Record Actions</span>
                      </div>
                      <div className="ls-record-body">
                        <RecordSidebar
                          doctype="ItemGroup"
                          docId={id}
                          assignedTo={assignedTo}
                          onAssignedTo={setAssignedTo}
                          ownerOptions={ownerOptions}
                          tags={tags.join(", ")}
                          onTagsChange={(newTags) => {
                            setTags(typeof newTags === 'string' ? newTags.split(",").map(t => t.trim()).filter(Boolean) : newTags);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="modal-footer">
          <span>
            Fields marked <span style={{ color: '#ef4444' }}>*</span> are required
          </span>
        </div>
      </div>

      {/* Sub-modals & Advanced Search */}
      {showCreateCompanyModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreateCompanyModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <CompanyCreateModal
              isOpen={showCreateCompanyModal}
              onClose={() => setShowCreateCompanyModal(false)}
              onSubmit={async (newCompany) => {
                const updatedCompanies = await refreshCompanies();
                if (newCompany?.company_name && editingDefaultRowIndex !== null) {
                  const found = updatedCompanies?.find(c => c.company_name === newCompany.company_name);
                  if (found) {
                    handleDefaultChange(editingDefaultRowIndex, 'company_id', found.id);
                    setEditingDefaultRowIndex(null);
                  }
                }
                setShowCreateCompanyModal(false);
              }}
              isEditing={false}
            />
          </div>
        </div>
      )}

      {showCreateWarehouseModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreateWarehouseModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <WarehouseModal
              isOpen={showCreateWarehouseModal}
              onClose={() => setShowCreateWarehouseModal(false)}
              onSubmit={async (newWarehouse) => {
                const updatedWarehouses = await refreshWarehouses();
                if (newWarehouse?.warehouse_name && pendingWarehouseRowIndex !== null) {
                  const found = updatedWarehouses?.find(w => w.warehouse_name === newWarehouse.warehouse_name);
                  if (found) {
                    handleDefaultChange(pendingWarehouseRowIndex, 'warehouse_id', found.id);
                    setPendingWarehouseRowIndex(null);
                  }
                }
                setShowCreateWarehouseModal(false);
              }}
            />
          </div>
        </div>
      )}

      {showCreatePriceListModal && (
        <PriceListModal
          isOpen={showCreatePriceListModal}
          onClose={() => setShowCreatePriceListModal(false)}
          onSubmit={async (newPriceList) => {
            const updatedPriceLists = await refreshPriceLists();
            if (newPriceList?.price_list_name && editingDefaultRowIndex !== null) {
              const found = updatedPriceLists?.find(pl => pl.price_list_name === newPriceList.price_list_name);
              if (found) {
                handleDefaultChange(editingDefaultRowIndex, 'price_list_id', found.id);
                setEditingDefaultRowIndex(null);
              }
            }
            setShowCreatePriceListModal(false);
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {showCreateTaxTemplateModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreateTaxTemplateModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <TaxTemplateModal
              isOpen={showCreateTaxTemplateModal}
              onClose={() => setShowCreateTaxTemplateModal(false)}
              onSuccess={async (newTemplate) => {
                const updatedTemplates = await refreshTaxTemplates();
                if (newTemplate?.name && editingTaxRowIndex !== null) {
                  const found = updatedTemplates?.find(t => t.name === newTemplate.name);
                  if (found) {
                    handleTaxChange(editingTaxRowIndex, 'item_tax_template_id', found.id);
                    setEditingTaxRowIndex(null);
                  }
                }
                setShowCreateTaxTemplateModal(false);
              }}
              isEditing={false}
            />
          </div>
        </div>
      )}

      {showCreateTaxCategoryModal && (
        <TaxCategoryModal
          isOpen={showCreateTaxCategoryModal}
          onClose={() => setShowCreateTaxCategoryModal(false)}
          onSubmit={async (newTaxCategory) => {
            const updatedCategories = await refreshTaxCategories();
            if (newTaxCategory?.title && editingTaxRowIndex !== null) {
              const found = updatedCategories?.find(tc => (tc.title || tc.name) === newTaxCategory.title);
              if (found) {
                handleTaxChange(editingTaxRowIndex, 'tax_category', found.id);
                setEditingTaxRowIndex(null);
              }
            }
            setShowCreateTaxCategoryModal(false);
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={advSearchOptions}
          onSelect={(val) => {
            if (activeAdvSearch === "parent_group") {
              const found = groupsData.find(g => g.name === val);
              handleChange("parent_group_id", found?.id || val);
            } else if (activeAdvSearch === "company") {
              const found = companiesData.find(c => c.company_name === val);
              if (found && editingDefaultRowIndex !== null) {
                handleDefaultChange(editingDefaultRowIndex, 'company_id', found.id);
              }
            } else if (activeAdvSearch === "warehouse") {
              const found = warehousesData.find(w => w.warehouse_name === val);
              if (found && pendingWarehouseRowIndex !== null) {
                handleDefaultChange(pendingWarehouseRowIndex, 'warehouse_id', found.id);
              }
            } else if (activeAdvSearch === "price_list") {
              const found = priceListsData.find(pl => pl.price_list_name === val);
              if (found && editingDefaultRowIndex !== null) {
                handleDefaultChange(editingDefaultRowIndex, 'price_list_id', found.id);
              }
            } else if (activeAdvSearch === "tax_template") {
              const found = taxTemplatesData.find(t => t.name === val);
              if (found && editingTaxRowIndex !== null) {
                handleTaxChange(editingTaxRowIndex, 'item_tax_template_id', found.id);
              }
            } else if (activeAdvSearch === "tax_category") {
              const found = taxCategoriesData.find(tc => (tc.title || tc.name) === val);
              if (found && editingTaxRowIndex !== null) {
                handleTaxChange(editingTaxRowIndex, 'tax_category', found.id);
              }
            }
            setActiveAdvSearch(null);
            setAdvSearchOptions([]);
          }}
          onClose={() => {
            setActiveAdvSearch(null);
            setAdvSearchOptions([]);
          }}
        />
      )}
    </>
  );
}