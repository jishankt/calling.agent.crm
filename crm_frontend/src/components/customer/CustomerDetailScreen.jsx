import { getDoctypeAlias } from "../../utils/doctypeAliases";
import ToggleSwitch from "../common/ToggleSwitch";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { listTransactionTerritories, mergeSavedTerritory, isTransactionEligibleTerritory } from "../../services/territoryService";
import {
  User, ChevronLeft, ChevronRight, Printer, MoreVertical,
  Phone, Mail, MapPin, Building2, CreditCard, Award, Briefcase,
  Hash, FileText, Users, Home, Smartphone, Globe, Calendar, Clock,
  CheckCircle2, ShieldCheck, Edit3, X, Check, Trash2, Plus,
  Activity, ChevronRight as ChevronRightIcon, Eye, Download,
  TrendingUp, DollarSign, Package, MessageCircle, AlertCircle,
  ChevronDown, Paperclip, Tag, Share2, Heart, MessageSquare,
  Building, Save, Layers, RefreshCw, Settings, ShoppingBag, Receipt, Truck, FolderKanban, Upload
} from "lucide-react";

// Import all necessary modal components
import ConnectionsSection from "../common/ConnectionsSection";
import SearchableSelect from "../common/SearchableSelect";
import RecordSidebar from "../common/RecordSidebar";
import NewSourcePage from "../subModals/NewSourcePage";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import AddSalutation from "../subModals/AddSalutation";
import NewGenderPage from "../subModals/NewGenderPage";
import CustomerGroupModal from "../customer/CustomerGroupModal";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import CampaignModal from "../campaign/CampaignModal";
import GlobalAddressSection from "../common/GlobalAddressSection";
import AddressModal from "../addressList/AddressModal";
import CreateContact from "../contact/CreateContact";
import PaymentTermsTemplateModal from "../modeOfPayment/PaymentTermsTemplateModal";
import SalesStageModal from "../salesStage/SalesStageModal";
import PriceListModal from "../priceList/PriceListModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { DEFAULT_CUSTOMER_SECTIONS } from "./CustomerModal";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  /* ================================================================
     THEME TOKENS: LIGHT THEME (DEFAULT)
     Scoped to .customer-page-shell
     ================================================================ */
  .customer-page-shell,
  .customer-page {
    --pl-bg: #f8fafc;
    --pl-header-bg: #ffffff;
    --pl-header-border: #e2e8f0;
    --pl-card-bg: #ffffff;
    --pl-card-border: #e2e8f0;
    --pl-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    --pl-card-title-color: #0f172a;
    --pl-text: #0f172a;
    --pl-text-muted: #64748b;
    --pl-field-label: #475569;
    --pl-input-bg: #ffffff;
    --pl-input-border: #cbd5e1;
    --pl-input-text: #0f172a;
    --pl-table-wrapper-bg: #ffffff;
    --pl-table-wrapper-border: #e2e8f0;
    --pl-th-bg: #f8fafc;
    --pl-th-color: #475569;
    --pl-th-border: #e2e8f0;
    --pl-td-border: #f1f5f9;
    --pl-td-color: #334155;
    --pl-td-hover: #f8fafc;
    --pl-table-input-bg: #ffffff;
    --pl-table-input-border: #cbd5e1;
    --pl-table-input-text: #0f172a;
    --pl-btn-secondary-bg: #ffffff;
    --pl-btn-secondary-border: #cbd5e1;
    --pl-btn-secondary-text: #334155;
    --pl-btn-secondary-hover-bg: #f1f5f9;
    --pl-back-bg: #ffffff;
    --pl-back-border: #cbd5e1;
    --pl-back-label: #0f172a;
    --pl-checkbox-title: #0f172a;
    --pl-checkbox-desc: #64748b;
    --pl-scrollbar-thumb: #cbd5e1;

    background: var(--pl-bg);
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: var(--pl-text);
    font-size: 13px;
    box-sizing: border-box;
  }

  /* ================================================================
     THEME TOKENS: DARK THEME (APPLIED WHEN [data-theme="dark"])
     ================================================================ */
  html[data-theme="dark"] .customer-page-shell,
  [data-theme="dark"] .customer-page-shell,
  html[data-theme="dark"] .customer-page,
  [data-theme="dark"] .customer-page {
    --pl-bg: #0b0f19;
    --pl-header-bg: #0D141D;
    --pl-header-border: #263445;
    --pl-card-bg: #111726;
    --pl-card-border: #1e293b;
    --pl-card-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    --pl-card-title-color: #ffffff;
    --pl-text: #f1f5f9;
    --pl-text-muted: #94a3b8;
    --pl-field-label: #94a3b8;
    --pl-input-bg: #0b0e17;
    --pl-input-border: #263445;
    --pl-input-text: #ffffff;
    --pl-table-wrapper-bg: #0b0e17;
    --pl-table-wrapper-border: #1e293b;
    --pl-th-bg: #151d30;
    --pl-th-color: #94a3b8;
    --pl-th-border: #1e293b;
    --pl-td-border: #172033;
    --pl-td-color: #cbd5e1;
    --pl-td-hover: #151e33;
    --pl-table-input-bg: #111726;
    --pl-table-input-border: #263445;
    --pl-table-input-text: #ffffff;
    --pl-btn-secondary-bg: #151d30;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #cbd5e1;
    --pl-btn-secondary-hover-bg: #1c2744;
    --pl-back-bg: #111A24;
    --pl-back-border: #263445;
    --pl-back-label: #cbd5e1;
    --pl-checkbox-title: #e2e8f0;
    --pl-checkbox-desc: #64748b;
    --pl-scrollbar-thumb: #334155;
  }

  /* ================================================================
     HEADER: 48PX COMPACT EXACT SUPPLIER SPECIFICATION
     ================================================================ */
  .customer-page-shell .clp-header {
    height: 48px;
    min-height: 48px;
    background: var(--pl-header-bg);
    border-bottom: 1px solid var(--pl-header-border);
    padding: 0 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }

  .customer-page-shell .clp-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .customer-page-shell .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .customer-page-shell .clp-title {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--pl-text);
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif;
  }

  /* Back Button (Supplier / Pick List / BOM Animated Arrow: Blue in Light Theme, Green in Dark Theme) */
  .customer-page-shell .uiverse-back-btn {
    position: relative;
    height: 28px;
    min-width: 92px;
    background: var(--pl-back-bg);
    border: 1px solid var(--pl-back-border);
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 12px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .customer-page-shell .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }
  .customer-page-shell .uiverse-back-btn .green-box,
  .customer-page-shell .uiverse-back-btn .back-arrow-box {
    position: absolute;
    left: 2.5px;
    top: 2.5px;
    height: 21px;
    width: 21px;
    background: #2563eb;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
    box-sizing: border-box;
  }
  .customer-page-shell .uiverse-back-btn:hover .green-box,
  .customer-page-shell .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px);
    background: #2563eb;
  }
  .customer-page-shell .uiverse-back-btn .back-arrow-icon {
    width: 11px;
    height: 11px;
    stroke: #ffffff;
    stroke-width: 2.5;
    fill: none;
    flex-shrink: 0;
  }
  .customer-page-shell .uiverse-back-btn .btn-label,
  .customer-page-shell .uiverse-back-btn .back-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-back-label);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
    pointer-events: none;
    padding-left: 22px;
    white-space: nowrap;
    line-height: 1;
    font-family: 'DM Sans', sans-serif;
  }
  .customer-page-shell .uiverse-back-btn:hover .btn-label,
  .customer-page-shell .uiverse-back-btn:hover .back-label {
    color: #ffffff;
  }

  html[data-theme="dark"] .customer-page-shell .uiverse-back-btn:hover,
  [data-theme="dark"] .customer-page-shell .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .customer-page-shell .uiverse-back-btn .green-box,
  [data-theme="dark"] .customer-page-shell .uiverse-back-btn .green-box,
  html[data-theme="dark"] .customer-page-shell .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .customer-page-shell .uiverse-back-btn .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .customer-page-shell .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .customer-page-shell .uiverse-back-btn:hover .green-box,
  html[data-theme="dark"] .customer-page-shell .uiverse-back-btn:hover .back-arrow-box,
  [data-theme="dark"] .customer-page-shell .uiverse-back-btn:hover .back-arrow-box {
    background: #00A878;
  }

  /* Status Pill & Dot */
  .customer-page-shell .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    text-transform: capitalize;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }
  .customer-page-shell .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    display: inline-block;
  }
  .customer-page-shell .clp-status-pill.status-active {
    background: rgba(16, 185, 129, 0.12);
    color: #059669;
  }
  .customer-page-shell .clp-status-pill.status-draft {
    background: rgba(100, 116, 139, 0.12);
    color: #64748b;
  }
  .customer-page-shell .clp-status-pill.status-disabled {
    background: rgba(100, 116, 139, 0.12);
    color: #64748b;
  }
  .customer-page-shell .clp-status-pill.status-frozen {
    background: rgba(239, 68, 68, 0.12);
    color: #dc2626;
  }
  .customer-page-shell .pl-tag-pill {
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 12px;
    background: rgba(100, 116, 139, 0.12);
    color: var(--pl-text-muted);
    font-weight: 600;
  }

  /* Header Actions & Buttons */
  .customer-page-shell .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
  .customer-page-shell .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 27px;
    min-height: 27px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--pl-btn-secondary-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    outline: none;
    white-space: nowrap;
  }
  .customer-page-shell .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }
  .customer-page-shell .customize-btn-text-short {
    display: none;
  }
  .customer-page-shell .customize-btn-text-full {
    display: inline;
  }
  @media (max-width: 640px) {
    .customer-page-shell .customize-btn-text-full {
      display: none;
    }
    .customer-page-shell .customize-btn-text-short {
      display: inline;
    }
  }

  /* 3D Primary Button (Exact from SupplierPage.css lines 380-485 & clp-theme.css) */
  .customer-page-shell .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 100em;
    background-color: rgba(0, 0, 0, 0.75);
    box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .customer-page-shell .primary-btn-3d::after {
    content: "";
    position: absolute;
    z-index: 0;
    width: calc(100% + 0.3em);
    height: calc(100% + 0.3em);
    top: -0.15em;
    left: -0.15em;
    border-radius: inherit;
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
    filter: blur(0.0125em);
    opacity: 0.25;
    mix-blend-mode: multiply;
  }
  .customer-page-shell .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    will-change: box-shadow;
    box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
  }
  .customer-page-shell .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .customer-page-shell .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 12px !important;
    height: 27px !important;
    min-height: 27px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 100em);
    box-shadow:
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
      0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
      0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
      -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5);
  }
  .customer-page-shell .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em);
  }
  .customer-page-shell .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }
  .customer-page-shell .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.01em;
    font-weight: 600;
    font-size: 11px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
    transition: transform 250ms ease;
  }
  .customer-page-shell .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }
  .customer-page-shell .primary-btn-3d:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  /* Blue 3D in Light Mode (Exact from SupplierPage.css lines 456-485) */
  html:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact,
  html[data-theme="light"] .customer-page-shell .clp-save-btn-compact,
  [data-theme="light"] .customer-page-shell .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.45) !important;
    box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact .button-outer,
  html[data-theme="light"] .customer-page-shell .clp-save-btn-compact .button-outer,
  [data-theme="light"] .customer-page-shell .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact:hover .button-outer,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact:hover .button-outer,
  html[data-theme="light"] .customer-page-shell .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .customer-page-shell .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact .button-inner,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact .button-inner,
  html[data-theme="light"] .customer-page-shell .clp-save-btn-compact .button-inner,
  [data-theme="light"] .customer-page-shell .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 12px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact .button-inner span,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-save-btn-compact .button-inner span,
  html[data-theme="light"] .customer-page-shell .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .customer-page-shell .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 600 !important;
  }

  /* Exact 3D Black Save Button in Dark Mode (Matching SupplierPage.css lines 380-454 & clp-theme.css) */
  html[data-theme="dark"] .customer-page-shell .clp-save-btn-compact,
  [data-theme="dark"] .customer-page-shell .clp-save-btn-compact,
  body[data-theme="dark"] .customer-page-shell .clp-save-btn-compact {
    background-color: rgba(0, 0, 0, 0.75) !important;
    box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1) !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-outer,
  [data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-outer,
  body[data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25) !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-outer,
  [data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-outer,
  body[data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-inner,
  [data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-inner,
  body[data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 12px !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    box-shadow:
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
      0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
      0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
      -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5) !important;
    clip-path: inset(0 0 0 0 round 100em) !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-inner,
  [data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-inner,
  body[data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em) !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-save-btn-compact:active .button-inner,
  [data-theme="dark"] .customer-page-shell .clp-save-btn-compact:active .button-inner,
  body[data-theme="dark"] .customer-page-shell .clp-save-btn-compact:active .button-inner {
    transform: scale(0.975) !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-inner span,
  [data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-inner span,
  body[data-theme="dark"] .customer-page-shell .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    font-weight: 600 !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-inner span,
  [data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-inner span,
  body[data-theme="dark"] .customer-page-shell .clp-save-btn-compact:hover .button-inner span {
    transform: scale(0.975) !important;
  }

  /* ================================================================
     HORIZONTAL TABS / STEPPER BAR (MATCHING SUPPLIER / BOM)
     ================================================================ */
  .customer-page-shell .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    position: relative;
    box-sizing: border-box;
    overflow: visible !important;
    flex-shrink: 0;
  }
  .customer-page-shell .clp-stepper-bar::-webkit-scrollbar { display: none; }
  .customer-page-shell .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0 14px;
    border-radius: 9px;
    background: var(--pl-card-bg, #ffffff);
    border: 1px solid var(--pl-card-border, #e2e8f0);
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transition: all 0.15s ease;
  }
  .customer-page-shell .clp-step-badge {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    flex-shrink: 0;
    transition: all 0.15s ease;
  }
  .customer-page-shell .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex !important;
    flex-direction: column;
  }
  .customer-page-shell .clp-step-title {
    display: inline-block !important;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--pl-text, #0f172a);
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: color 0.15s ease;
  }

  /* Light Theme Stepper (Neutral on hover, Blue when Active/Selected) */
  html:not([data-theme="dark"]) .customer-page-shell .clp-step-item:not(.active):hover,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-step-item:not(.active):hover {
    background: var(--pl-card-bg, #ffffff) !important;
    border-color: var(--pl-card-border, #e2e8f0) !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-step-item:not(.active):hover .clp-step-title,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-step-item:not(.active):hover .clp-step-title {
    color: var(--pl-text, #0f172a) !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-step-item:not(.active):hover .clp-step-badge,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-step-item:not(.active):hover .clp-step-badge {
    background: #f1f5f9 !important;
    color: #64748b !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-step-item.active,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-step-item.active {
    background: #eff6ff !important;
    border: 1px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15) !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-step-item.active .clp-step-badge,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }
  html:not([data-theme="dark"]) .customer-page-shell .clp-step-item.active .clp-step-title,
  :root:not([data-theme="dark"]) .customer-page-shell .clp-step-item.active .clp-step-title {
    color: #1d4ed8 !important;
    font-weight: 700;
  }

  /* Dark Theme Stepper (Neutral on hover, Green when Active/Selected) */
  html[data-theme="dark"] .customer-page-shell .clp-step-item,
  [data-theme="dark"] .customer-page-shell .clp-step-item {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }
  html[data-theme="dark"] .customer-page-shell .clp-step-badge,
  [data-theme="dark"] .customer-page-shell .clp-step-badge {
    background: #1e293b;
    color: #94a3b8;
  }
  html[data-theme="dark"] .customer-page-shell .clp-step-title,
  [data-theme="dark"] .customer-page-shell .clp-step-title {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .customer-page-shell .clp-step-item:not(.active):hover,
  [data-theme="dark"] .customer-page-shell .clp-step-item:not(.active):hover {
    background: #111726 !important;
    border-color: #1e293b !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-step-item:not(.active):hover .clp-step-title,
  [data-theme="dark"] .customer-page-shell .clp-step-item:not(.active):hover .clp-step-title {
    color: #f1f5f9 !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-step-item:not(.active):hover .clp-step-badge,
  [data-theme="dark"] .customer-page-shell .clp-step-item:not(.active):hover .clp-step-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-step-item.active,
  [data-theme="dark"] .customer-page-shell .clp-step-item.active {
    background: rgba(0, 168, 120, 0.15) !important;
    border: 1px solid #00A878 !important;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25) !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] .customer-page-shell .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .customer-page-shell .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .customer-page-shell .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
    font-weight: 700;
  }

  /* ================================================================
     FORM BODY & 2-COLUMN WORKSPACE
     ================================================================ */
  .customer-page-shell .pl-body,
  .customer-page-shell .supplier-content-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    padding: 16px 24px 40px;
    box-sizing: border-box;
    width: 100%;
  }
  .customer-page-shell .pl-body::-webkit-scrollbar,
  .customer-page-shell .supplier-content-area::-webkit-scrollbar {
    width: 6px;
  }
  .customer-page-shell .pl-body::-webkit-scrollbar-thumb,
  .customer-page-shell .supplier-content-area::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 3px;
  }

  .customer-page-shell .pl-layout {
    display: flex;
    gap: 20px;
    width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .customer-page-shell .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
  }
  .customer-page-shell .pl-summary-column {
    flex: 0 0 310px;
    min-width: 290px;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  @media (max-width: 1080px) {
    .customer-page-shell .pl-layout {
      flex-direction: column;
    }
    .customer-page-shell .pl-summary-column {
      flex: 1 1 auto;
      width: 100%;
      position: static;
    }
  }

  /* ================================================================
     FORM CONTAINERS, GRIDS, FIELDS & INPUTS
     ================================================================ */
  .customer-page-shell .pl-form-container,
  .customer-page-shell .info-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 22px 24px;
    box-shadow: var(--pl-card-shadow);
    margin-bottom: 16px;
    box-sizing: border-box;
  }

  .customer-page-shell .pl-section-title,
  .customer-page-shell .card-header h3 {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
  }
  .customer-page-shell .card-header {
    padding-bottom: 14px;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--pl-card-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .customer-page-shell .card-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .customer-page-shell .clp-section-number-badge,
  .customer-page-shell .customer-card-number {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff !important;
    color: #2563eb !important;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0;
  }
  [data-theme="dark"] .customer-page-shell .clp-section-number-badge,
  html[data-theme="dark"] .customer-page-shell .clp-section-number-badge,
  [data-theme="dark"] .customer-page-shell .customer-card-number,
  html[data-theme="dark"] .customer-page-shell .customer-card-number {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
    border: 1px solid rgba(0, 168, 120, 0.3) !important;
  }
  .customer-page-shell .card-body {
    padding: 0;
  }

  .customer-page-shell .pl-grid-2,
  .customer-page-shell .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 28px;
    row-gap: 14px;
  }
  @media (max-width: 768px) {
    .customer-page-shell .pl-grid-2,
    .customer-page-shell .info-grid {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
    }
  }

  .customer-page-shell .pl-field-group,
  .customer-page-shell .info-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    text-align: left;
    position: relative;
  }
  .customer-page-shell .pl-field-label,
  .customer-page-shell .info-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label);
    display: flex;
    align-items: center;
    text-transform: none;
    letter-spacing: normal;
  }
  .customer-page-shell .pl-field-label .req {
    color: #ef4444;
    margin-left: 2px;
  }

  .customer-page-shell .pl-input,
  .customer-page-shell .pl-select,
  .customer-page-shell .field-input,
  .customer-page-shell .field-select {
    height: 32px;
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 0 10px;
    color: var(--pl-input-text);
    font-size: 12px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
  }
  .customer-page-shell .pl-input:focus,
  .customer-page-shell .pl-select:focus,
  .customer-page-shell .field-input:focus,
  .customer-page-shell .field-select:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  .customer-page-shell .pl-textarea,
  .customer-page-shell .field-textarea {
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 8px 10px;
    color: var(--pl-input-text);
    font-size: 12px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
    resize: vertical;
  }
  .customer-page-shell .pl-textarea:focus,
  .customer-page-shell .field-textarea:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

  /* Checkboxes */
  .customer-page-shell .pl-checkbox-label,
  .customer-page-shell .field-checkbox-row {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    color: var(--pl-checkbox-title);
    user-select: none;
  }
  .customer-page-shell .pl-checkbox,
  .customer-page-shell .field-checkbox-row input[type="checkbox"],
  .customer-page-shell .customer-checkbox input[type="checkbox"] {
    width: 15px;
    height: 15px;
    cursor: pointer;
    accent-color: #2563eb;
    border-radius: 4px;
    margin: 0;
  }
  .customer-page-shell .customer-checkbox-group {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 8px;
  }
  .customer-page-shell .customer-checkbox {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    padding: 6px 10px;
    background: var(--pl-bg);
    border-radius: 7px;
    border: 1px solid var(--pl-input-border);
    font-size: 12px;
  }

  /* ================================================================
     LIVE SUMMARY ACCORDIONS & RECORD ACTIONS
     ================================================================ */
  .customer-page-shell .ls-panel {
    background: var(--pl-card-bg, #ffffff);
    border: 1px solid var(--pl-card-border, #e2e8f0);
    border-radius: 12px;
    overflow-y: auto;
    max-height: calc(100vh - 120px);
    box-shadow: var(--pl-card-shadow, 0 1px 4px rgba(15, 23, 42, 0.06));
    scrollbar-width: none;
    -ms-overflow-style: none;
    width: 100%;
    box-sizing: border-box;
  }
  .customer-page-shell .ls-panel::-webkit-scrollbar { display: none; }

  .customer-page-shell .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px 11px;
    border-bottom: 1px solid var(--pl-card-border, #f1f5f9);
  }
  .customer-page-shell .ls-panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .customer-page-shell .ls-panel-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    flex-shrink: 0;
    background: #eff6ff !important;
    color: #2563eb !important;
  }
  .customer-page-shell .ls-panel-icon svg {
    stroke: #2563eb !important;
    color: #2563eb !important;
  }
  .customer-page-shell .ls-panel-heading {
    font-size: 11px;
    font-weight: 800;
    color: var(--pl-card-title-color, #0f172a);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .customer-page-shell .ls-panel-id {
    font-size: 11px;
    font-weight: 600;
    color: var(--pl-text-muted, #94a3b8);
    letter-spacing: 0.02em;
    font-family: monospace;
  }

  .customer-page-shell .ls-section {
    border-bottom: 1px solid var(--pl-card-border, #f1f5f9);
  }
  .customer-page-shell .ls-section:last-child {
    border-bottom: none;
  }
  .customer-page-shell .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    cursor: pointer;
    transition: background 0.15s ease;
    gap: 8px;
    user-select: none;
  }
  .customer-page-shell .ls-row:hover {
    background: var(--pl-btn-secondary-hover-bg, #f8fafc);
  }
  .customer-page-shell .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .customer-page-shell .ls-row-icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #eff6ff !important;
    color: #2563eb !important;
  }
  .customer-page-shell .ls-row-icon svg {
    stroke: #2563eb !important;
    color: #2563eb !important;
  }
  .customer-page-shell .ls-row-label {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--pl-text, #334155);
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }
  .customer-page-shell .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .customer-page-shell .ls-row-preview {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-text-muted, #64748b);
    white-space: nowrap;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .customer-page-shell .ls-chevron {
    width: 14px;
    height: 14px;
    color: var(--pl-text-muted, #94a3b8);
    flex-shrink: 0;
    transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .customer-page-shell .ls-chevron.open {
    transform: rotate(90deg);
  }
  .customer-page-shell .ls-body {
    overflow: hidden;
    max-height: 0;
    transition: max-height 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .customer-page-shell .ls-body.open {
    max-height: 600px;
  }
  .customer-page-shell .ls-body-inner {
    padding: 4px 16px 12px;
    border-top: 1px solid var(--pl-card-border, #f1f5f9);
  }
  .customer-page-shell .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 5px 0;
    border-bottom: 1px solid var(--pl-btn-secondary-hover-bg, #f8fafc);
    gap: 8px;
  }
  .customer-page-shell .ls-kv:last-child {
    border-bottom: none;
  }
  .customer-page-shell .ls-k {
    font-size: 11px;
    color: var(--pl-text-muted, #94a3b8);
    font-weight: 500;
    white-space: nowrap;
  }
  .customer-page-shell .ls-v {
    font-size: 12px;
    font-weight: 600;
    color: var(--pl-text, #1e293b);
    text-align: right;
    word-break: break-word;
    max-width: 160px;
  }

  /* Record Actions in Live Summary */
  .customer-page-shell .ls-record-wrap {
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 0;
    border-top: 1px solid var(--pl-card-border, #f1f5f9);
  }
  .customer-page-shell .ls-record-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 13px 16px 8px;
    border-bottom: none;
  }
  .customer-page-shell .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: var(--pl-card-title-color, #0f172a);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .customer-page-shell .ls-record-body {
    padding: 0;
  }
  .customer-page-shell .ls-record-body .record-sidebar-root {
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
    padding: 0 16px 8px 16px !important;
  }
  .customer-page-shell .ls-record-body .record-sidebar-row {
    padding: 9px 0 !important;
    border-bottom: 1px solid var(--pl-card-border, #f1f5f9) !important;
  }
  .customer-page-shell .ls-record-body .record-sidebar-row:last-child {
    border-bottom: none !important;
  }

  /* Dark mode overrides for live summary */
  html[data-theme="dark"] .customer-page-shell .ls-panel,
  [data-theme="dark"] .customer-page-shell .ls-panel {
    background: #111A24;
    border-color: #263445;
    box-shadow: 0 1px 3px rgba(0,0,0,0.3);
  }
  html[data-theme="dark"] .customer-page-shell .ls-panel-head,
  [data-theme="dark"] .customer-page-shell .ls-panel-head {
    border-color: #1E293B;
  }
  html[data-theme="dark"] .customer-page-shell .ls-panel-heading,
  [data-theme="dark"] .customer-page-shell .ls-panel-heading {
    color: #F1F5F9;
  }
  html[data-theme="dark"] .customer-page-shell .ls-section,
  [data-theme="dark"] .customer-page-shell .ls-section {
    border-color: #1E293B;
  }
  html[data-theme="dark"] .customer-page-shell .ls-row:hover,
  [data-theme="dark"] .customer-page-shell .ls-row:hover {
    background: #182330;
  }
  html[data-theme="dark"] .customer-page-shell .ls-row-label,
  [data-theme="dark"] .customer-page-shell .ls-row-label {
    color: #CBD5E1;
  }
  html[data-theme="dark"] .customer-page-shell .ls-row-preview,
  [data-theme="dark"] .customer-page-shell .ls-row-preview {
    color: #64748B;
  }
  html[data-theme="dark"] .customer-page-shell .ls-chevron,
  [data-theme="dark"] .customer-page-shell .ls-chevron {
    color: #475569;
  }
  html[data-theme="dark"] .customer-page-shell .ls-body-inner,
  [data-theme="dark"] .customer-page-shell .ls-body-inner {
    border-color: #1E293B;
  }
  html[data-theme="dark"] .customer-page-shell .ls-kv,
  [data-theme="dark"] .customer-page-shell .ls-kv {
    border-color: #182330;
  }
  html[data-theme="dark"] .customer-page-shell .ls-k,
  [data-theme="dark"] .customer-page-shell .ls-k {
    color: #475569;
  }
  html[data-theme="dark"] .customer-page-shell .ls-v,
  [data-theme="dark"] .customer-page-shell .ls-v {
    color: #F1F5F9;
  }
  html[data-theme="dark"] .customer-page-shell .ls-record-wrap,
  [data-theme="dark"] .customer-page-shell .ls-record-wrap {
    border-color: #1E293B;
  }

  /* Live Summary Icons in Dark Theme: Green */
  html[data-theme="dark"] .customer-page-shell .ls-panel-icon,
  [data-theme="dark"] .customer-page-shell .ls-panel-icon,
  html[data-theme="dark"] .customer-page-shell .ls-row-icon,
  [data-theme="dark"] .customer-page-shell .ls-row-icon {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .customer-page-shell .ls-panel-icon svg,
  [data-theme="dark"] .customer-page-shell .ls-panel-icon svg,
  html[data-theme="dark"] .customer-page-shell .ls-row-icon svg,
  [data-theme="dark"] .customer-page-shell .ls-row-icon svg {
    stroke: #00A878 !important;
    color: #00A878 !important;
  }

  /* ================================================================
     CHILD TABLES (CONTACTS, DOCUMENTS, BANK ACCOUNTS)
     ================================================================ */
  .customer-page-shell .child-table-container {
    border: 1px solid var(--pl-table-wrapper-border, #e2e8f0);
    border-radius: 9px;
    overflow: hidden;
    background: var(--pl-table-wrapper-bg, #ffffff);
  }
  .customer-page-shell .child-table {
    width: 100%;
    border-collapse: collapse;
  }
  .customer-page-shell .child-table th {
    padding: 10px 14px;
    background: var(--pl-th-bg, #f8fafc);
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: var(--pl-th-color, #475569);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--pl-th-border, #e2e8f0);
  }
  .customer-page-shell .child-table td {
    padding: 10px 14px;
    font-size: 12.5px;
    color: var(--pl-td-color, #334155);
    border-bottom: 1px solid var(--pl-td-border, #f1f5f9);
  }
  .customer-page-shell .child-table tr:hover td {
    background: var(--pl-td-hover, #f8fafc);
  }
  .customer-page-shell .child-table tr:last-child td {
    border-bottom: none;
  }
  .customer-page-shell .child-table-actions {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .customer-page-shell .child-btn {
    padding: 4px 6px;
    border-radius: 5px;
    border: 1px solid transparent;
    background: transparent;
    cursor: pointer;
    transition: all 0.15s;
    color: var(--pl-text-muted, #94a3b8);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .customer-page-shell .child-btn:hover {
    background: var(--pl-btn-secondary-hover-bg, #f1f5f9);
    color: #2563eb;
  }
  .customer-page-shell .child-btn-delete:hover {
    background: #fef2f2;
    color: #ef4444;
  }
  .customer-page-shell .add-row-btn {
    margin-top: 14px;
    padding: 8px 16px;
    background: var(--pl-card-bg, #ffffff);
    border: 1.5px dashed #2563eb;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    color: #2563eb;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s ease;
  }
  .customer-page-shell .add-row-btn:hover {
    background: #eff6ff;
    border-color: #1d4ed8;
    color: #1d4ed8;
  }
  html[data-theme="dark"] .customer-page-shell .add-row-btn,
  [data-theme="dark"] .customer-page-shell .add-row-btn,
  body[data-theme="dark"] .customer-page-shell .add-row-btn {
    border-color: #00A878 !important;
    color: #00A878 !important;
    background: rgba(0, 168, 120, 0.08) !important;
  }
  html[data-theme="dark"] .customer-page-shell .add-row-btn:hover,
  [data-theme="dark"] .customer-page-shell .add-row-btn:hover,
  body[data-theme="dark"] .customer-page-shell .add-row-btn:hover {
    background: rgba(0, 168, 120, 0.18) !important;
    border-color: #00c98f !important;
    color: #00c98f !important;
  }
  .customer-page-shell .add-form {
    margin-top: 16px;
    padding: 16px;
    border: 1px solid var(--pl-card-border, #e2e8f0);
    border-radius: 9px;
    background: var(--pl-bg, #f8fafc);
  }
  .customer-page-shell .add-form-title {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--pl-card-title-color, #0f172a);
    margin-bottom: 12px;
  }
  .customer-page-shell .add-form-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }
  .customer-page-shell .add-form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 14px;
  }
  .customer-page-shell .add-form-btn {
    padding: 6px 14px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
  }
  .customer-page-shell .add-form-btn-secondary {
    background: var(--pl-btn-secondary-bg, #ffffff);
    border-color: var(--pl-btn-secondary-border, #cbd5e1);
    color: var(--pl-btn-secondary-text, #334155);
  }
  .customer-page-shell .add-form-btn-primary {
    background: #2563eb;
    color: #ffffff;
  }
  html[data-theme="dark"] .customer-page-shell .add-form-btn-primary,
  [data-theme="dark"] .customer-page-shell .add-form-btn-primary,
  body[data-theme="dark"] .customer-page-shell .add-form-btn-primary {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .customer-page-shell .add-form-btn-primary:hover,
  [data-theme="dark"] .customer-page-shell .add-form-btn-primary:hover,
  body[data-theme="dark"] .customer-page-shell .add-form-btn-primary:hover {
    background: #008F66 !important;
  }
  .customer-page-shell .contact-card {
    border: 1px solid var(--pl-card-border, #e2e8f0);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 12px;
    background: var(--pl-card-bg, #ffffff);
    box-shadow: 0 1px 2px rgba(0,0,0,0.03);
  }
  .customer-page-shell .card-header-mini {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .customer-page-shell .badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 12px;
    background: rgba(37, 99, 235, 0.1);
    color: #2563eb;
  }
  .customer-page-shell .action-buttons {
    display: flex;
    gap: 6px;
  }
  .customer-page-shell .action-buttons button {
    background: none;
    border: none;
    color: var(--pl-text-muted, #94a3b8);
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .customer-page-shell .action-buttons button:hover {
    background: var(--pl-btn-secondary-hover-bg, #f1f5f9);
    color: #2563eb;
  }

  /* Status badge small */
  .customer-page-shell .status-badge-small {
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 12px;
    font-weight: 600;
    text-transform: capitalize;
  }
  .customer-page-shell .status-badge-small.verified {
    background: rgba(16, 185, 129, 0.12);
    color: #059669;
  }
  .customer-page-shell .status-badge-small.pending {
    background: rgba(245, 158, 11, 0.12);
    color: #d97706;
  }
  .customer-page-shell .status-badge-small.rejected {
    background: rgba(239, 68, 68, 0.12);
    color: #dc2626;
  }

  /* Alerts & Sub-Modals */
  .customer-page-shell .workspace-alert-notification {
    margin: 0 0 16px 0;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .customer-page-shell .workspace-alert-notification.error {
    background-color: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }
  html[data-theme="dark"] .customer-page-shell .workspace-alert-notification.error {
    background-color: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.3);
    color: #fca5a5;
  }
  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.6);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  }

  .field-input-wrapper {
    position: relative;
    z-index: 5;
  }
  .field-input-wrapper:focus-within {
    z-index: 1000;
  }
  .so-select-wrapper {
    position: relative;
    z-index: 5;
  }
  .so-select-wrapper:focus-within {
    z-index: 50;
  }

  /* ==========================================================================
     Comprehensive Responsive System (Tablet & Mobile Breakpoints)
     ========================================================================== */

  /* ── 1. TABLET LANDSCAPE & MEDIUM SCREENS (<= 1024px) ── */
  @media (max-width: 1024px) {
    .customer-page-shell {
      height: auto !important;
      min-height: calc(100vh - 64px) !important;
      max-height: none !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch;
    }

    .customer-page-shell .clp-stepper-bar {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      scrollbar-width: none !important;
      padding: 4px 0 10px 0 !important;
      gap: 8px !important;
      flex-wrap: nowrap !important;
      justify-content: flex-start !important;
      width: 100% !important;
    }

    .customer-page-shell .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }

    .customer-page-shell .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      padding: 0 12px !important;
      height: 36px !important;
    }

    .customer-page-shell .pl-layout {
      flex-direction: column !important;
    }

    .customer-page-shell .pl-summary-column {
      flex: 1 1 auto !important;
      width: 100% !important;
      position: static !important;
    }
  }

  /* ── 2. TABLET PORTRAIT & MOBILE (<= 768px) ── */
  @media (max-width: 768px) {
    .customer-page-shell .clp-header {
      height: auto !important;
      min-height: 48px !important;
      padding: 8px 12px !important;
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
    }

    .customer-page-shell .clp-header-left {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      width: auto !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 6px !important;
    }

    .customer-page-shell .clp-title-row {
      flex-wrap: wrap !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }

    .customer-page-shell .clp-title {
      font-size: 13.5px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      max-width: 180px !important;
    }

    .customer-page-shell .clp-status-pill {
      flex-shrink: 0 !important;
      padding: 2px 7px !important;
      font-size: 10px !important;
    }

    .customer-page-shell .uiverse-back-btn {
      flex-shrink: 0 !important;
      height: 28px !important;
      min-width: 80px !important;
      width: 80px !important;
      padding-right: 8px !important;
    }

    .customer-page-shell .uiverse-back-btn .btn-label {
      font-size: 10.5px !important;
      padding-left: 16px !important;
    }

    .customer-page-shell .clp-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      gap: 6px !important;
    }

    .customer-page-shell .customize-btn-text-full {
      display: none !important;
    }
    .customer-page-shell .customize-btn-text-short {
      display: inline !important;
    }

    .customer-page-shell .pl-btn-secondary {
      height: 28px !important;
      min-height: 28px !important;
      padding: 0 8px !important;
      font-size: 11px !important;
    }

    .customer-page-shell .primary-btn-3d.clp-save-btn-compact .button-inner {
      height: 28px !important;
      min-height: 28px !important;
      padding: 0 10px !important;
    }

    .customer-page-shell .primary-btn-3d.clp-save-btn-compact .button-inner span {
      font-size: 10.5px !important;
    }

    .customer-page-shell .pl-body,
    .customer-page-shell .supplier-content-area {
      padding: 10px 12px 32px !important;
      gap: 12px !important;
      overflow-y: visible !important;
    }

    .customer-page-shell .clp-stepper-bar {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      scrollbar-width: none !important;
      padding: 4px 0 10px 0 !important;
      gap: 8px !important;
      flex-wrap: nowrap !important;
      justify-content: flex-start !important;
      width: 100% !important;
    }

    .customer-page-shell .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }

    .customer-page-shell .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      padding: 0 12px !important;
      height: 35px !important;
      min-height: 35px !important;
    }

    .customer-page-shell .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 9.5px !important;
    }

    .customer-page-shell .clp-step-title {
      font-size: 11px !important;
      white-space: nowrap !important;
    }

    .customer-page-shell .pl-form-container,
    .customer-page-shell .info-card {
      padding: 14px 12px !important;
      border-radius: 10px !important;
      margin-bottom: 12px !important;
    }

    .customer-page-shell .pl-section-title,
    .customer-page-shell .card-header h3 {
      font-size: 12px !important;
    }

    .customer-page-shell .pl-grid-2,
    .customer-page-shell .info-grid {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 12px !important;
    }

    .customer-page-shell .pl-input,
    .customer-page-shell .pl-select,
    .customer-page-shell .field-input,
    .customer-page-shell .field-select {
      height: 34px !important;
      font-size: 12px !important;
    }

    .customer-page-shell .child-table-container {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      width: 100% !important;
    }

    .customer-page-shell .child-table {
      min-width: 520px !important;
    }

    .customer-page-shell .add-form-grid {
      grid-template-columns: 1fr !important;
      gap: 10px !important;
    }
  }

  /* ── 3. SMALL MOBILE SCREENS (<= 480px / iPhone 16 Pro Max 440px / 375px) ── */
  @media (max-width: 480px) {
    .customer-page-shell .clp-header {
      padding: 8px 10px !important;
      height: auto !important;
      min-height: auto !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 8px !important;
    }

    .customer-page-shell .clp-header-left {
      width: 100% !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
    }

    .customer-page-shell .clp-title-row {
      width: 100% !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 6px !important;
    }

    .customer-page-shell .clp-title {
      font-size: 13px !important;
      max-width: calc(100vw - 120px) !important;
    }

    .customer-page-shell .clp-header-actions {
      width: 100% !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      gap: 6px !important;
      padding-top: 6px !important;
      border-top: 1px solid var(--pl-card-border, rgba(0, 0, 0, 0.06)) !important;
    }

    html[data-theme="dark"] .customer-page-shell .clp-header-actions,
    [data-theme="dark"] .customer-page-shell .clp-header-actions {
      border-top-color: rgba(255, 255, 255, 0.08) !important;
    }

    .customer-page-shell .uiverse-back-btn {
      height: 28px !important;
      min-width: 80px !important;
      width: 80px !important;
      padding-right: 7px !important;
    }

    .customer-page-shell .uiverse-back-btn .btn-label {
      font-size: 10px !important;
      padding-left: 15px !important;
    }

    .customer-page-shell .pl-btn-secondary {
      height: 28px !important;
      min-height: 28px !important;
      padding: 0 8px !important;
      font-size: 10.5px !important;
      gap: 3px !important;
    }

    .customer-page-shell .primary-btn-3d.clp-save-btn-compact .button-inner {
      height: 28px !important;
      min-height: 28px !important;
      padding: 0 10px !important;
    }

    .customer-page-shell .primary-btn-3d.clp-save-btn-compact .button-inner span {
      font-size: 10.5px !important;
    }

    .customer-page-shell .pl-body,
    .customer-page-shell .supplier-content-area {
      padding: 8px 8px 24px !important;
      gap: 8px !important;
    }

    .customer-page-shell .clp-stepper-bar {
      gap: 6px !important;
      padding: 2px 0 8px 0 !important;
    }

    .customer-page-shell .clp-step-item {
      height: 32px !important;
      min-height: 32px !important;
      padding: 0 10px !important;
    }

    .customer-page-shell .clp-step-badge {
      width: 17px !important;
      height: 17px !important;
      font-size: 9px !important;
    }

    .customer-page-shell .clp-step-title {
      font-size: 10.5px !important;
    }
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const CUSTOMER_DETAIL_TABS = [
  { id: 'Details', badge: '01', label: 'Details' },
  { id: 'Addresses', badge: '02', label: 'Addresses' },
  { id: 'Contacts', badge: '03', label: 'Contacts' },
  { id: 'Documents', badge: '04', label: 'Documents' },
  { id: 'Bank Accounts', badge: '05', label: 'Bank Accounts' },
  { id: 'Activity', badge: '06', label: 'Activity' },
];

const statusColors = {
  "Draft": { bg: "#f1f5f9", color: "#475569" },
  "Pending Verification": { bg: "#fffbeb", color: "#d97706" },
  "Pending Approval": { bg: "#eff6ff", color: "#2563eb" },
  "Active": { bg: "#f0fdf4", color: "#16a34a" },
  "On Hold": { bg: "#fef2f2", color: "#dc2626" },
  "Blacklisted": { bg: "#fef2f2", color: "#991b1b" },
};

const SECTIONS = ['Details', 'Addresses', 'Contacts', 'Documents', 'Bank Accounts', 'Activity'];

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
            fontSize: 24, cursor: "pointer", color: "#64748b"
          }}>—</button>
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
              className="field-input"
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
            <button onClick={onClose} style={{
              padding: "10px 24px",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: 600,
              background: "white",
              border: "1.5px solid #e2e8f0",
              color: "#475569",
              cursor: "pointer"
            }}>Cancel</button>
            <button onClick={onClose} style={{
              padding: "10px 24px",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: 600,
              background: "#099268",
              color: "white",
              border: "none",
              cursor: "pointer"
            }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomerDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSubModalState, setActiveSubModalState] = useState(null);
  const activeSubModal = activeSubModalState || searchParams.get('modal');
  const activeAdvSearch = searchParams.get('adv_search');

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [activeTab, setActiveTab] = useState("Details");
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [showActionDropdown, setShowActionDropdown] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [currencyLocked, setCurrencyLocked] = useState(false);
  const [opportunityCount, setOpportunityCount] = useState(0);
  const [quotationCount, setQuotationCount] = useState(0);
  const [salesOrderCount, setSalesOrderCount] = useState(0);
  const [salesInvoiceCount, setSalesInvoiceCount] = useState(0);
  const [deliveryNoteCount, setDeliveryNoteCount] = useState(0);
  const [paymentEntryCount, setPaymentEntryCount] = useState(0);
  const [projectCount, setProjectCount] = useState(0);

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [openSections, setOpenSections] = useState({
    overview: true,
    commercial: false,
    governance: false,
    audit: false,
  });
  const toggleSidebarSection = (sectionKey) => {
    setOpenSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };
  const [ownerOptions, setOwnerOptions] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/users`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) setOwnerOptions(data);
        else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
      })
      .catch(() => { });
  }, []);

  const getCustomerStatusInfo = () => {
    const isFrozen = form.is_frozen ?? customer?.is_frozen;
    const isDisabled = form.disabled ?? customer?.disabled;

    if (isFrozen) {
      return { label: 'Frozen', className: 'status-frozen', dotColor: '#ef4444' };
    }
    if (isDisabled) {
      return { label: 'Disabled', className: 'status-disabled', dotColor: '#94a3b8' };
    }

    const rawStatus = customer?.status || form.status || 'Draft';
    const s = String(rawStatus).toLowerCase();

    if (s === 'active') {
      return { label: 'Active', className: 'status-active', dotColor: '#10b981' };
    }
    if (s.includes('pending')) {
      return { label: rawStatus, className: 'status-draft', dotColor: '#f59e0b' };
    }
    if (s.includes('hold') || s.includes('blacklist')) {
      return { label: rawStatus, className: 'status-frozen', dotColor: '#ef4444' };
    }
    return { label: rawStatus || 'Draft', className: 'status-draft', dotColor: '#64748b' };
  };


  // Bank Account states (inline editing like Customer Modal)
  const [showAddBankAccount, setShowAddBankAccount] = useState(false);
  const [showAddDocument, setShowAddDocument] = useState(false);
  const [newDocument, setNewDocument] = useState({
    document_type: "",
    document_number: "",
    issuing_authority: "",
    issue_date: "",
    expiry_date: "",
    verification_status: "Pending",
    attachment: null,
  });

  const handleDocumentFileChange = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewDocument(prev => ({
        ...prev,
        attachment: { name: file.name, size: file.size, data: reader.result }
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddDocument = () => {
    if (!newDocument.document_type) {
      setError("Please select a Document Type");
      return;
    }
    const docToAdd = {
      document_type: newDocument.document_type,
      document_number: newDocument.document_number || "",
      issuing_authority: newDocument.issuing_authority || "",
      issue_date: newDocument.issue_date || null,
      expiry_date: newDocument.expiry_date || null,
      verification_status: newDocument.verification_status || "Pending",
      attachment: newDocument.attachment?.data || null,
    };
    setForm(prev => ({
      ...prev,
      documents: [...(prev.documents || []), docToAdd]
    }));
    setNewDocument({
      document_type: "",
      document_number: "",
      issuing_authority: "",
      issue_date: "",
      expiry_date: "",
      verification_status: "Pending",
      attachment: null,
    });
    setShowAddDocument(false);
  };
  const [editingBankIndex, setEditingBankIndex] = useState(null);
  const [editingBank, setEditingBank] = useState(null);
  const [newBankAccount, setNewBankAccount] = useState({
    bank_name: "",
    branch_name: "",
    account_name: "",
    account_number: "",
    iban: "",
    swift_code: "",
    currency: "",
    is_primary_account: false
  });

  // Data for searchable dropdowns
  const [salutationsData, setSalutationsData] = useState([]);
  const [gendersData, setGendersData] = useState([]);
  const [territoriesData, setTerritoriesData] = useState([]);
  const [customerGroupsData, setCustomerGroupsData] = useState([]);
  const [taxCategoriesData, setTaxCategoriesData] = useState([]);
  const [currenciesData, setCurrenciesData] = useState([]);
  const [priceListsData, setPriceListsData] = useState([]);
  const [paymentTermsTemplatesData, setPaymentTermsTemplatesData] = useState([]);
  const [salesStagesData, setSalesStagesData] = useState([]);
  const [sourcesData, setSourcesData] = useState([]);
  const [campaignsData, setCampaignsData] = useState([]);
  const [genderIdMap, setGenderIdMap] = useState({});
  const [linkedAddressesData, setLinkedAddressesData] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  // Modal states for linked items
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [editingAddressIndex, setEditingAddressIndex] = useState(null);
  const [editingContact, setEditingContact] = useState(null);
  const [editingContactIndex, setEditingContactIndex] = useState(null);
  const [linkedContactsData, setLinkedContactsData] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(false);

  // Document states
  const [editingDocIndex, setEditingDocIndex] = useState(null);
  const [editingDoc, setEditingDoc] = useState(null);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);

  // URL Helper Functions
  const openSubModal = (modalName) => {
    setActiveSubModalState(modalName);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('modal', modalName);
    setSearchParams(newParams);
  };

  const openAdvSearch = (entityName) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('adv_search', entityName);
    setSearchParams(newParams);
  };

  const closeSubModal = () => {
    setActiveSubModalState(null);
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('modal');
    newParams.delete('adv_search');
    setSearchParams(newParams, { replace: true });
  };

  const saveModalState = () => {
    sessionStorage.setItem('customerDetailFormData', JSON.stringify(form));
    sessionStorage.setItem('customerDetailIsOpen', 'true');
    sessionStorage.setItem('navigatingFromCustomerDetail', 'true');
  };

  // Fetch functions
  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64));
      setCurrentUserEmail(decoded.sub || decoded.email || "");
    } catch (error) {
      console.error("Failed to get user from token:", error);
    }
  };

  const fetchLinkedAddresses = async (token) => {
    setLoadingAddresses(true);
    try {
      const response = await fetch(`${API_BASE_URL}/addresses/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLinkedAddressesData(Array.isArray(data) ? data : (data.data || []));
      }
    } catch (err) {
      console.error("Failed to fetch addresses:", err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const fetchLinkedContacts = async (token) => {
    setLoadingContacts(true);
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        setLinkedContactsData(result.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch contacts:", err);
    } finally {
      setLoadingContacts(false);
    }
  };

  const fetchSalutations = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/salutations`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        }
      });
      if (response.ok) {
        const data = await response.json();
        setSalutationsData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchGenders = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/genders/details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setGendersData(data);
        const idMap = {};
        data.forEach(g => { idMap[g.name] = g.id; });
        setGenderIdMap(idMap);
      }
    } catch (err) { console.error(err); }
  };

  const fetchTerritories = async () => {
    try {
      const data = await listTransactionTerritories();
      setTerritoriesData(mergeSavedTerritory(data, customer?.territory));
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (customer?.territory) {
      setTerritoriesData(prev => mergeSavedTerritory(prev, customer.territory));
    }
  }, [customer?.territory]);

  const fetchCustomerGroups = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/customer-groups?t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const raw = await response.json();
        const data = Array.isArray(raw) ? raw : (raw?.data || []);
        setCustomerGroupsData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTaxCategoriesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCurrenciesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchPriceLists = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPriceListsData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchPaymentTermsTemplates = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/payment-terms-templates?is_active=true`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPaymentTermsTemplatesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchSalesStages = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/sales-stages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalesStagesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchSources = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSourcesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchCampaigns = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCampaignsData(data);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    fetchCustomerDetails();
    fetchActivities();
    fetchCurrentUser();
    fetchSalutations();
    fetchGenders();
    fetchTerritories();
    fetchCustomerGroups();
    fetchTaxCategories();
    fetchCurrencies();
    fetchPriceLists();
    fetchPaymentTermsTemplates();
    fetchSalesStages();
    fetchSources();
    fetchCampaigns();
    fetchLinkedAddresses(token);
    fetchLinkedContacts(token);
  }, [id]);

  const fetchCustomerDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Customer not found");
      const data = await response.json();
      setCustomer(data);
      setForm({
        customer_name: data.customer_name || "",
        customer_type: data.customer_type || "Individual",
        customer_group: data.customer_group || "",
        territory: data.territory || "All Territories",
        salutation: data.salutation || "",
        gender: data.gender || "",
        customer_since: data.customer_since?.split('T')[0] || new Date().toISOString().split('T')[0],
        mobile_no: data.mobile_no || "",
        email_id: data.email_id || "",
        phone_no: data.phone_no || "",
        whatsapp_no: data.whatsapp_no || "",
        website: data.website || "",
        tax_registration_no: data.tax_registration_no || "",
        tax_category: data.tax_category || "",
        trade_license_no: data.trade_license_no || "",
        trade_license_issued: data.trade_license_issued || "",
        trade_license_expiry: data.trade_license_expiry || "",
        currency: data.currency || "",
        credit_limit: data.credit_limit || "",
        payment_terms: data.payment_terms_template || data.payment_terms || "",
        price_list: data.price_list || "Standard",
        is_tax_payer: data.is_tax_payer !== false,
        lead_source: data.lead_source || "",
        sales_person: data.sales_person || "",
        account_manager: data.account_manager || "",
        campaign: data.campaign || "",
        sales_stage: data.sales_stage || "",
        annual_revenue: data.annual_revenue || "",
        employee_count: data.employee_count || "",
        notes: data.notes || "",
        disabled: data.disabled || false,
        is_frozen: data.is_frozen || false,
        freeze_reason: data.freeze_reason || "",
        tags: data.tags || "",
        primary_address_text: data.primary_address_text || "",
        primary_contact_id: data.primary_contact_id || (data.contacts && data.contacts.find(c => c.is_primary_contact)?.id) || null,
        primary_contact_name: data.primary_contact_name || (data.contacts && data.contacts.find(c => c.is_primary_contact) ? `${data.contacts.find(c => c.is_primary_contact).first_name} ${data.contacts.find(c => c.is_primary_contact).last_name || ''}`.trim() : ""),
        primary_contact_number: data.primary_contact_number || (data.contacts && data.contacts.find(c => c.is_primary_contact)?.mobile_no) || "",
        addresses: data.addresses || [],
        contacts: data.contacts || [],
        bank_accounts: data.bank_accounts || [],
        documents: data.documents || []
      });
      setIsDirty(false);

      // Check if customer has submitted transactions (lock currency if so)
      try {
        const txRes = await fetch(`${API_BASE_URL}/customers/${id}/has-transactions`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (txRes.ok) {
          const txData = await txRes.json();
          setCurrencyLocked(txData.has_transactions === true);
        }
      } catch (e) {
        console.error("Error checking transactions:", e);
      }

      setLoading(false);

      // Fetch Connections counts for this customer
      try {
        const custName = (data.customer_name || "").trim().toLowerCase();
        const custIdStr = String(data.id ?? id);
        const matchCustomer = (row) => {
          if (!row) return false;
          if (row.customer_id !== undefined && row.customer_id !== null && String(row.customer_id) === custIdStr) return true;
          if (row.party_id !== undefined && row.party_id !== null && String(row.party_id) === custIdStr) return true;
          if (row.customer !== undefined && row.customer !== null && String(row.customer) === custIdStr) return true;
          if (row.party !== undefined && row.party !== null && String(row.party) === custIdStr) return true;
          const rowCust = (
            row.customer_name ||
            row.customer ||
            row.party_name ||
            row.party ||
            (row.opportunity_from === "Customer" ? (row.lead_name || row.company) : "") ||
            ""
          ).trim().toLowerCase();
          return Boolean(custName && rowCust === custName);
        };
        const headers = { Authorization: `Bearer ${token}` };
        const [oppsRes, quotesRes, soRes, siRes, dnRes, peRes, projRes] = await Promise.allSettled([
          fetch(`${API_BASE_URL}/opportunities/`, { headers }),
          fetch(`${API_BASE_URL}/quotations/`, { headers }),
          fetch(`${API_BASE_URL}/sales-orders/`, { headers }),
          fetch(`${API_BASE_URL}/sales-invoices/`, { headers }),
          fetch(`${API_BASE_URL}/delivery-notes/`, { headers }),
          fetch(`${API_BASE_URL}/payment-entries/`, { headers }),
          fetch(`${API_BASE_URL}/projects/`, { headers })
        ]);
        if (oppsRes.status === "fulfilled" && oppsRes.value.ok) {
          const d = await oppsRes.value.json();
          const list = Array.isArray(d) ? d : (d.opportunities || d.items || []);
          setOpportunityCount(list.filter(matchCustomer).length);
        }
        if (quotesRes.status === "fulfilled" && quotesRes.value.ok) {
          const d = await quotesRes.value.json();
          const list = Array.isArray(d) ? d : (d.quotations || d.items || []);
          setQuotationCount(list.filter(q => matchCustomer(q) && (q.docstatus === 1 || String(q.docstatus) === "1" || (q.docstatus == null && q.status === "Submitted"))).length);
        }
        if (soRes.status === "fulfilled" && soRes.value.ok) {
          const d = await soRes.value.json();
          const list = Array.isArray(d) ? d : (d.sales_orders || d.items || []);
          setSalesOrderCount(list.filter(o => matchCustomer(o) && o.doc_status === "Submitted").length);
        }
        if (siRes.status === "fulfilled" && siRes.value.ok) {
          const d = await siRes.value.json();
          const list = Array.isArray(d) ? d : (d.sales_invoices || d.items || []);
          setSalesInvoiceCount(list.filter(i => matchCustomer(i) && i.doc_status === "Submitted").length);
        }
        if (dnRes.status === "fulfilled" && dnRes.value.ok) {
          const d = await dnRes.value.json();
          const list = Array.isArray(d) ? d : (d.delivery_notes || d.data || d.items || []);
          setDeliveryNoteCount(list.filter(dn => matchCustomer(dn) && dn.doc_status === "Submitted").length);
        }
        if (peRes.status === "fulfilled" && peRes.value.ok) {
          const d = await peRes.value.json();
          const list = Array.isArray(d) ? d : (d.payment_entries || d.data || d.items || []);
          setPaymentEntryCount(list.filter(pe => matchCustomer(pe) && ["Submitted", 1, "1"].includes(pe.docstatus)).length);
        }
        if (projRes.status === "fulfilled" && projRes.value.ok) {
          const d = await projRes.value.json();
          const list = Array.isArray(d) ? d : (d.projects || d.data || d.items || []);
          setProjectCount(list.filter(matchCustomer).length);
        }
      } catch (e) {
        console.error("Error fetching customer connections:", e);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    setActivitiesLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/activities/Customer/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setActivities(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  // Document Handlers
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }

    // Check file type
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];
    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, JPG, PNG, DOC, DOCX, XLS, XLSX files are allowed");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const newDocument = {
        id: Date.now().toString(),
        document_type: "",
        document_number: "",
        issuing_authority: "",
        issue_date: "",
        expiry_date: "",
        attachment: ev.target.result,
        attachment_name: file.name,
        attachment_size: file.size,
        verification_status: "Pending"
      };
      setForm(prev => ({
        ...prev,
        documents: [...(prev.documents || []), newDocument]
      }));
      setIsDirty(true);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleUpdateDocument = (index) => {
    if (editingDoc && editingDoc.document_type) {
      const updatedDocs = [...(form.documents || [])];
      updatedDocs[index] = { ...editingDoc, id: editingDoc.id || Date.now().toString() };
      setForm(prev => ({ ...prev, documents: updatedDocs }));
      setEditingDocIndex(null);
      setEditingDoc(null);
      setIsDirty(true);
    } else {
      alert("Validation Error: Document type is required");
    }
  };

  const handleDeleteDocument = (index) => {
    if (!window.confirm("Remove this document?")) return;
    const updated = form.documents.filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, documents: updated }));
    setIsDirty(true);
  };

  const handleViewDocument = (doc) => {
    if (doc.attachment) {
      const newWindow = window.open();
      if (doc.attachment.startsWith('data:image')) {
        newWindow.document.write(`<html><body style="margin:0"><img src="${doc.attachment}" style="max-width:100%"></body></html>`);
      } else if (doc.attachment.startsWith('data:application/pdf')) {
        newWindow.document.write(`<html><body style="margin:0;height:100vh"><embed src="${doc.attachment}" width="100%" height="100%"></body></html>`);
      } else {
        newWindow.location.href = doc.attachment;
      }
    } else {
      alert("No attachment found");
    }
  };

  const handleDownloadDocument = (doc) => {
    if (doc.attachment) {
      const link = document.createElement('a');
      link.href = doc.attachment;
      let ext = 'png';
      if (doc.attachment.includes('pdf')) ext = 'pdf';
      else if (doc.attachment.includes('jpeg')) ext = 'jpg';
      link.download = `${doc.document_type || 'document'}.${ext}`;
      link.click();
    } else {
      alert("No attachment found");
    }
  };

  const handleDeleteCustomer = async () => {
    if (!window.confirm("Are you sure you want to delete this customer? This action cannot be undone.")) return;

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        navigate('/customers');
      } else {
        const errorData = await response.json();
        alert(`Failed to delete customer: ${errorData.detail || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error deleting customer:", error);
      alert("Error deleting customer");
    }
  };

  const handleSave = async () => {
    // 1. Check if there are any unsaved changes
    if (!isDirty) {
      alert("No changes to save.");
      return;
    }

    // 2. Validate Required Fields with alert messages
    if (!form.customer_name || !form.customer_name.trim()) {
      alert("Validation Error: Customer Name is required.");
      return;
    }

    if (!form.customer_group || !form.customer_group.trim()) {
      alert("Validation Error: Please select a Customer Group.");
      return;
    }

    if (!form.territory || form.territory === "All Territories" || !form.territory.trim()) {
      alert("Validation Error: Please select a specific Territory.");
      return;
    }

    if (!form.currency || !form.currency.trim()) {
      alert("Validation Error: Please select a Currency.");
      return;
    }

    if (form.email_id && form.email_id.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email_id.trim())) {
        alert("Validation Error: Please enter a valid Email Address.");
        return;
      }
    }

    if (form.credit_limit !== undefined && form.credit_limit !== null && form.credit_limit !== "") {
      const parsedCredit = parseFloat(form.credit_limit);
      if (isNaN(parsedCredit) || parsedCredit < 0) {
        alert("Validation Error: Credit Limit must be a valid positive number.");
        return;
      }
    }

    // 3. Confirmation Dialog before saving
    const confirmed = window.confirm("Are you sure you want to save changes?");
    if (!confirmed) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      const updateData = {
        customer_name: (form.customer_name || "").trim(),
        customer_type: form.customer_type || "Individual",
        customer_group: form.customer_group || "",
        territory: form.territory || "All Territories",
        salutation: form.salutation || null,
        gender: form.gender || null,
        customer_since: form.customer_since || new Date().toISOString().split('T')[0],
        mobile_no: form.mobile_no || null,
        email_id: form.email_id || null,
        phone_no: form.phone_no || null,
        whatsapp_no: form.whatsapp_no || null,
        website: form.website || null,
        tax_registration_no: form.tax_registration_no || null,
        tax_category: form.tax_category || null,
        trade_license_no: form.trade_license_no || null,
        trade_license_issued: form.trade_license_issued || null,
        trade_license_expiry: form.trade_license_expiry || null,
        currency: form.currency || "",
        credit_limit: form.credit_limit !== "" && form.credit_limit !== null && form.credit_limit !== undefined && !isNaN(parseFloat(form.credit_limit)) ? parseFloat(form.credit_limit) : null,
        payment_terms: form.payment_terms || null,
        price_list: form.price_list || "Standard",
        is_tax_payer: form.is_tax_payer !== false,
        payment_terms: form.payment_terms || null,
        payment_terms_template: form.payment_terms || null,
        lead_source: form.lead_source || null,
        sales_person: form.sales_person || null,
        account_manager: form.account_manager || null,
        campaign: form.campaign || null,
        sales_stage: form.sales_stage || null,
        annual_revenue: form.annual_revenue !== "" && form.annual_revenue !== null && form.annual_revenue !== undefined && !isNaN(parseFloat(form.annual_revenue)) ? parseFloat(form.annual_revenue) : null,
        employee_count: form.employee_count !== "" && form.employee_count !== null && form.employee_count !== undefined && !isNaN(parseInt(form.employee_count)) ? parseInt(form.employee_count) : null,
        notes: form.notes || null,
        disabled: Boolean(form.disabled),
        is_frozen: Boolean(form.is_frozen),
        freeze_reason: form.freeze_reason || null,
        tags: form.tags || null,
        primary_address_id: form.primary_address_id || null,
        primary_address_text: form.primary_address_text || null,
        primary_contact_id: form.primary_contact_id || null,
        primary_contact_name: form.primary_contact_name || null,
        primary_contact_number: form.primary_contact_number || null,
        addresses: (form.addresses || []).map(a => ({
          address_type: a.address_type || "Billing",
          address_title: a.address_title || null,
          building_name: a.building_name || a.address_line1 || "",
          street: a.street || a.address_line1 || "",
          area: a.area || a.address_line2 || "",
          city: a.city || null,
          state: a.state || null,
          country: a.country || "India",
          postal_code: a.postal_code || null,
          landmark: a.landmark || null,
          is_billing_address: Boolean(a.is_billing_address),
          is_shipping_address: Boolean(a.is_shipping_address),
          is_primary_address: Boolean(a.is_primary_address),
          latitude: a.latitude !== "" && a.latitude !== null && !isNaN(parseFloat(a.latitude)) ? parseFloat(a.latitude) : null,
          longitude: a.longitude !== "" && a.longitude !== null && !isNaN(parseFloat(a.longitude)) ? parseFloat(a.longitude) : null
        })),
        contacts: (form.contacts || []).map(c => ({
          salutation: c.salutation || null,
          first_name: c.first_name || c.contact_name || "Contact",
          middle_name: c.middle_name || null,
          last_name: c.last_name || null,
          designation: c.designation || null,
          department: c.department || null,
          email_id: c.email_id || c.email_address || null,
          mobile_no: c.mobile_no || c.phone || null,
          phone_no: c.phone_no || null,
          whatsapp_no: c.whatsapp_no || null,
          is_primary_contact: Boolean(c.is_primary_contact),
          is_billing_contact: Boolean(c.is_billing_contact),
          is_technical_contact: Boolean(c.is_technical_contact),
          status: c.status || "Active"
        })),
        bank_accounts: (form.bank_accounts || []).map(b => ({
          bank_name: b.bank_name || "",
          branch_name: b.branch_name || null,
          account_name: b.account_name || "",
          account_number: b.account_number || "",
          iban: b.iban || null,
          swift_code: b.swift_code || null,
          currency: b.currency || form.currency || "INR",
          is_primary_account: Boolean(b.is_primary_account)
        })),
        documents: (form.documents || []).map(d => ({
          document_type: d.document_type || "Other",
          document_number: d.document_number || null,
          issuing_authority: d.issuing_authority || null,
          issue_date: d.issue_date || null,
          expiry_date: d.expiry_date || null,
          attachment: d.attachment || null,
          verification_status: d.verification_status || "Pending",
          rejection_reason: d.rejection_reason || null
        }))
      };

      // Remove any undefined values
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          updateData[key] = null;
        }
      });

      console.log("Update data being sent:", updateData);

      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        setIsDirty(false);
        setSaveSuccess(true);
        setSaving(false);
        await fetchCustomerDetails();
        fetchActivities();
        setTimeout(() => {
          setSaveSuccess(false);
        }, 4000);
      } else {
        const errorData = await response.json();
        console.error("Save error:", errorData);
        let errorMsg = "Failed to update customer.";
        if (errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            errorMsg = errorData.detail.map(err =>
              `${err.loc?.join('.')}: ${err.msg}`
            ).join(', ');
          } else {
            errorMsg = typeof errorData.detail === 'string' ? errorData.detail : JSON.stringify(errorData.detail);
          }
        }
        setError(errorMsg);
        alert(errorMsg);
      }
    } catch (err) {
      console.error("Save error:", err);
      const errMsg = "Network error: " + err.message;
      setError(errMsg);
      alert(errMsg);
    } finally {
      setSaving(false);
    }
  };

  // Bank Account Handlers (inline like Customer Modal)
  const handleAddBankAccount = () => {
    if (newBankAccount.bank_name && newBankAccount.account_number) {
      setForm(prev => ({
        ...prev,
        bank_accounts: [...(prev.bank_accounts || []), { ...newBankAccount, id: Date.now().toString() }]
      }));
      setNewBankAccount({
        bank_name: "",
        branch_name: "",
        account_name: "",
        account_number: "",
        iban: "",
        swift_code: "",
        currency: "",
        is_primary_account: false
      });
      setShowAddBankAccount(false);
      setIsDirty(true);
    } else {
      alert("Validation Error: Bank name and account number are required");
    }
  };

  const removeBankAccount = (index) => {
    if (!window.confirm("Remove this bank account?")) return;
    setForm(prev => ({
      ...prev,
      bank_accounts: prev.bank_accounts.filter((_, i) => i !== index)
    }));
    setIsDirty(true);
  };

  const handleUpdateBank = (index) => {
    if (editingBank && editingBank.bank_name && editingBank.account_number) {
      const updatedBanks = [...(form.bank_accounts || [])];
      updatedBanks[index] = { ...editingBank, id: Date.now().toString() };
      setForm(prev => ({ ...prev, bank_accounts: updatedBanks }));
      setEditingBankIndex(null);
      setEditingBank(null);
      setIsDirty(true);
    } else {
      alert("Validation Error: Bank name and account number are required");
    }
  };

  // Address Modal Handlers
  const openAddressModal = (address = null, index = null) => {
    setEditingAddress(address);
    setEditingAddressIndex(index);
    setShowAddressModal(true);
  };

  const handleSaveAddress = async (addressData) => {
    let updatedAddresses = [...(form.addresses || [])];

    if (editingAddressIndex !== null) {
      updatedAddresses[editingAddressIndex] = { ...addressData, id: editingAddress?.id || Date.now() };
    } else {
      updatedAddresses.push({ ...addressData, id: Date.now() });
    }

    setForm(prev => ({ ...prev, addresses: updatedAddresses }));
    setIsDirty(true);
    setShowAddressModal(false);
    setEditingAddress(null);
    setEditingAddressIndex(null);
  };

  const handleDeleteAddress = (index) => {
    if (!window.confirm("Remove this address?")) return;
    const updated = form.addresses.filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, addresses: updated }));
    setIsDirty(true);
  };

  // Contact Modal Handlers
  const openContactModal = (contact = null, index = null) => {
    setEditingContact(contact);
    setEditingContactIndex(index);
    setShowContactModal(true);
  };

  const handleSaveContact = async (contactData) => {
    if (!contactData) return;
    const normalized = {
      salutation: contactData.salutation || "",
      first_name: contactData.first_name || "",
      middle_name: contactData.middle_name || "",
      last_name: contactData.last_name || "",
      designation: contactData.designation || "",
      department: contactData.department || "",
      email_id: contactData.email_id || contactData.email_address || "",
      mobile_no: contactData.mobile_no || (contactData.phone_numbers && contactData.phone_numbers[0]?.phone_number) || "",
      phone_no: contactData.phone_no || (contactData.phone_numbers && contactData.phone_numbers[1]?.phone_number) || "",
      is_primary_contact: Boolean(contactData.is_primary_contact || (form.contacts?.length === 0)),
      id: contactData.id || Date.now().toString()
    };

    let updatedContacts = [...(form.contacts || [])];

    if (editingContactIndex !== null) {
      updatedContacts[editingContactIndex] = { ...updatedContacts[editingContactIndex], ...normalized };
    } else {
      updatedContacts.push(normalized);
    }

    const fullName = `${normalized.first_name} ${normalized.last_name || ''}`.trim();
    setForm(prev => ({
      ...prev,
      contacts: updatedContacts,
      ...(normalized.is_primary_contact || !prev.primary_contact_id ? {
        primary_contact_id: normalized.id,
        primary_contact_name: fullName,
        primary_contact_number: normalized.mobile_no || prev.primary_contact_number
      } : {})
    }));
    setIsDirty(true);
    setShowContactModal(false);
    setEditingContact(null);
    setEditingContactIndex(null);
  };

  const handleDeleteContact = (index) => {
    if (!window.confirm("Remove this contact?")) return;
    const updated = form.contacts.filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, contacts: updated }));
    setIsDirty(true);
  };

  // Navigation handlers
  const handleNavigateToSalutation = () => {
    const selected = form.salutation;
    if (selected && salutationsData.length > 0) {
      const found = salutationsData.find(s => s.name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/salutations/${found.id}`);
      }
    }
  };

  const handleNavigateToGender = () => {
    const selected = form.gender;
    const genderId = genderIdMap[selected];
    if (genderId) {
      saveModalState();
      navigate(`/genders/${genderId}`);
    }
  };

  const handleNavigateToTerritory = () => {
    const selected = form.territory;
    if (selected && territoriesData.length > 0) {
      const found = territoriesData.find(t => t.territory_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/territories/${found.id}`);
      }
    }
  };

  const handleNavigateToCustomerGroup = () => {
    const selected = form.customer_group;
    if (selected && customerGroupsData.length > 0) {
      const found = customerGroupsData.find(g => g.group_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/customer-groups/${found.id}`);
      }
    }
  };

  const handleNavigateToTaxCategory = () => {
    const selected = form.tax_category;
    if (selected && taxCategoriesData.length > 0) {
      const found = taxCategoriesData.find(tc => tc.title === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/tax-categories/${found.id}`);
      }
    }
  };

  const handleNavigateToCurrency = () => {
    const selected = form.currency;
    if (selected && currenciesData.length > 0) {
      const found = currenciesData.find(c => c.currency_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/currencies/${found.id}`);
      }
    }
  };

  const handleNavigateToPriceList = () => {
    const selected = form.price_list;
    if (selected && priceListsData.length > 0) {
      const found = priceListsData.find(pl => pl.price_list_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/price-lists/${found.id}`);
      }
    }
  };

  const handleNavigateToPaymentTerms = () => {
    const selected = form.payment_terms;  // Changed from form.payment_terms_template
    if (selected && paymentTermsTemplatesData.length > 0) {
      const found = paymentTermsTemplatesData.find(t => t.template_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/payment-terms-templates/${found.id}`);
      }
    }
  };

  const handleNavigateToSalesStage = () => {
    const selected = form.sales_stage;
    if (selected && salesStagesData.length > 0) {
      const found = salesStagesData.find(s => s.name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/sales-stages/${found.id}`);
      }
    }
  };

  const handleNavigateToSource = () => {
    const selected = form.lead_source;
    if (selected) {
      saveModalState();
      navigate(`/sources/${encodeURIComponent(selected)}`);
    }
  };

  const handleNavigateToCampaign = () => {
    const selected = form.campaign;
    if (selected && campaignsData.length > 0) {
      const found = campaignsData.find(c => c.campaign_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/campaigns/${found.id}`);
      }
    }
  };

  const handleNavigateToAddress = () => {
    const selectedId = form.primary_address_id;
    if (selectedId) {
      saveModalState();
      navigate(`/addresses/${selectedId}`);
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${day}/${month}/${year} at ${hours}:${minutes}`;
    } catch (e) {
      return '';
    }
  };

  const timeAgo = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMinutes = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMinutes < 1) return 'just now';
      if (diffMinutes === 1) return '1 minute ago';
      if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
      if (diffHours === 1) return '1 hour ago';
      if (diffHours < 24) return `${diffHours} hours ago`;
      if (diffDays === 1) return 'yesterday';
      if (diffDays < 30) return `${diffDays} days ago`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
      return `${Math.floor(diffDays / 365)} years ago`;
    } catch (e) {
      return '';
    }
  };

  if (loading) {
    return (
      <div className="customer-page-shell">
        <style>{css}</style>
        <div className="clp-header">
          <div className="clp-header-left">
            <div className="clp-title-row">
              <button type="button" className="uiverse-back-btn" onClick={() => navigate(location.state?.returnUrl || '/customers')} title={location.state?.returnUrl ? "Go Back" : "Back to Customer List"}>
                <div className="green-box back-arrow-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>
              <h1 className="clp-title" style={{ color: 'var(--pl-text-muted)' }}>Loading {getDoctypeAlias('Customer')} details...</h1>
            </div>
          </div>
        </div>
        <div className="pl-body supplier-content-area" style={{ alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: 'var(--pl-text-muted)' }}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            <span>Retrieving live record from ERP database...</span>
          </div>
        </div>
      </div>
    );
  }

  const fullName = form.customer_name || "";
  const initials = fullName.substring(0, 2).toUpperCase();
  const statusColorsObj = statusColors[customer?.status || "Draft"] || statusColors["Draft"];

  return (
    <div className="customer-page-shell">
      <style>{css}</style>

      {/* HEADER: COMPACT 48px WITH ANIMATED BACK BUTTON, TITLE, STATUS, TAGS, ACTION DROPDOWN, & 3D SAVE BUTTON */}
      <div className="clp-header">
        <div className="clp-header-left">
          <div className="clp-title-row">
            {/* Animated Back Button to Customer List */}
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(location.state?.returnUrl || '/customers')}
              title={location.state?.returnUrl ? "Go Back" : `Return to ${getDoctypeAlias('Customer')} List`}
            >
              <div className="green-box back-arrow-box">
                <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            {/* Document Title */}
            <h1 className="clp-title">
              {fullName || (customer?.customer_code || 'Customer Details')}
            </h1>

            {/* Status Pill with colored dot */}
            {(() => {
              const statusInfo = getCustomerStatusInfo();
              return (
                <div
                  className={`clp-status-pill pl-status-pill ${statusInfo.className}`}
                  style={{ borderRadius: "6px", height: "24px", padding: "0 10px", display: "inline-flex", alignItems: "center", fontSize: "11.5px", fontWeight: 600 }}
                >
                  <span
                    className="clp-status-dot pl-status-dot"
                    style={{ backgroundColor: statusInfo.dotColor }}
                  />
                  <span>{statusInfo.label}</span>
                </div>
              );
            })()}

            {/* Customer Type Tag */}
            {form.customer_type && (
              <span className="pl-tag-pill" style={{ fontSize: "11.5px", height: "24px", padding: "0 10px", display: "inline-flex", alignItems: "center", borderRadius: "6px", background: "rgba(100, 116, 139, 0.12)", color: "var(--pl-text-muted)", fontWeight: 600 }}>
                {form.customer_type}
              </span>
            )}

            {/* Not Saved Tag */}
            {isDirty && (
              <span className="pl-tag-pill" style={{ fontSize: "11.5px", height: "24px", padding: "0 10px", display: "inline-flex", alignItems: "center", borderRadius: "6px", background: "rgba(217, 119, 6, 0.12)", color: "#d97706", fontWeight: 600 }}>
                Not Saved
              </span>
            )}
          </div>
        </div>

        {/* HEADER ACTIONS: Action dropdown (with Delete), Print, More, & 3D Save Button */}
        <div className="clp-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Customize Form Button (Matching Supplier / BOM) */}
          <button
            type="button"
            className="pl-btn-secondary"
            onClick={() => setShowCustomizeModal(true)}
            title="Customize Form"
          >
            <Settings size={13} />
            <span className="customize-btn-text-full">Customize Form</span>
            <span className="customize-btn-text-short">Customize</span>
          </button>

          {/* Print Button */}
          <button
            type="button"
            className="pl-btn-secondary"
            onClick={() => navigate(`/print/Customer/${id}`)}
            title="Print Customer Details"
            style={{ width: '28px', height: '27px', padding: 0, justifyContent: 'center' }}
          >
            <Printer size={13} />
          </button>

          {/* Primary Action Button: 3D Save Button */}
          <button
            type="button"
            className="primary-btn-3d clp-save-btn-compact"
            onClick={handleSave}
            disabled={saving}
            title="Save changes"
          >
            <div className="button-outer">
              <div className="button-inner">
                <span>
                  <Save size={12} style={{ marginRight: 3 }} />
                  {saving ? 'Saving...' : 'Save'}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* BODY VIEWPORT WITH STEPPER & 2-COLUMN WORKSPACE */}
      <div className="pl-body supplier-content-area">
        {/* HORIZONTAL STEPPER BAR */}
        <div className="clp-stepper-bar">
          {CUSTOMER_DETAIL_TABS.map((tab) => (
            <div
              key={tab.id}
              className={`clp-step-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              aria-selected={activeTab === tab.id}
            >
              <div className="clp-step-badge">{tab.badge}</div>
              <div className="clp-step-info">
                <span className="clp-step-title">{tab.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* NOTIFICATIONS: Save Success & Error Banners */}
        {saveSuccess && (
          <div className="workspace-alert-notification" style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', color: '#065f46', margin: '0 0 16px 0', padding: '10px 14px', borderRadius: '8px', fontSize: '12.5px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={15} style={{ color: '#10b981' }} />
            Customer record saved successfully.
          </div>
        )}
        {error && (
          <div className="workspace-alert-notification error" style={{ margin: '0 0 16px 0' }}>
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {/* 2-COLUMN WORKSPACE: MAIN EDITABLE FORM + RIGHT LIVE SUMMARY */}
        <div className="pl-layout">
          {/* MAIN EDITABLE FORM COLUMN */}
          <div className="pl-main-column">
            {/* Details Tab */}
            {activeTab === "Details" && (
              <>
                {/* Basic Information */}
                <div className="pl-form-container info-card">
                  <div className="card-header"><div className="card-header-left"><div className="clp-section-number-badge">01</div><h3 className="pl-section-title">Basic Information</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      <div className="info-field"><label className="info-label">{form.customer_type === 'Company' ? 'Organization Name' : 'Customer Name'}</label><input className="field-input" value={form.customer_name} onChange={e => handleChange("customer_name", e.target.value)} /></div>
                      <div className="info-field"><label className="info-label">Customer Type</label><select className="field-select" value={form.customer_type} onChange={e => handleChange("customer_type", e.target.value)}><option value="Individual">Individual</option><option value="Company">Company</option><option value="Partnership">Partnership</option></select></div>

                      <SearchableSelect options={customerGroupsData.map(g => g.group_name)} value={form.customer_group} onChange={(val) => handleChange("customer_group", val)} placeholder="Select customer group..." entityName="Customer Group" onCreateNew={() => openSubModal('new-customer-group')} canNavigate={true} onNavigateToDetail={handleNavigateToCustomerGroup} label="Customer Group" required={true} className="field-input" />

                      <SearchableSelect options={territoriesData.map(t => t.territory_name)} value={form.territory} onChange={(val) => handleChange("territory", val)} placeholder="Select territory..." entityName="Territory" onCreateNew={() => openSubModal('new-territory')} canNavigate={true} onNavigateToDetail={handleNavigateToTerritory} label="Territory" required={true} className="field-input" />

                      <div className="info-field"><label className="info-label">Customer Since</label><input type="date" className="field-input" value={form.customer_since} onChange={e => handleChange("customer_since", e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></div>
                    </div>
                  </div>
                </div>

                {/* Contact Details */}
                <div className="pl-form-container info-card">
                  <div className="card-header"><div className="card-header-left"><div className="clp-section-number-badge">02</div><h3 className="pl-section-title">{getDoctypeAlias('Contact')} Details</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      <SearchableSelect
                        options={
                          [
                            ...(form.contacts || []).map(c =>
                              `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                            ),
                            ...linkedContactsData.map(c =>
                              `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                            )
                          ].filter((val, idx, arr) => arr.indexOf(val) === idx && val.trim() !== '-' && val.trim() !== '')
                        }
                        value={form.primary_contact_id ?
                          (() => {
                            const c = (form.contacts || []).find(c => String(c.id) === String(form.primary_contact_id)) ||
                              linkedContactsData.find(c => String(c.id) === String(form.primary_contact_id));
                            return c ? `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` : "";
                          })() : ""}
                        onChange={(val) => {
                          const contact = (form.contacts || []).find(c =>
                            `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` === val
                          ) || linkedContactsData.find(c =>
                            `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` === val
                          );
                          if (contact) {
                            const exists = (form.contacts || []).some(c => String(c.id) === String(contact.id));
                            const updatedContacts = exists
                              ? form.contacts.map(c => ({ ...c, is_primary_contact: String(c.id) === String(contact.id) }))
                              : [...(form.contacts || []), { ...contact, is_primary_contact: true }];
                            setForm(prev => ({
                              ...prev,
                              primary_contact_id: contact.id,
                              primary_contact_name: `${contact.first_name} ${contact.last_name || ''}`.trim(),
                              primary_contact_number: contact.mobile_no || contact.phone_no || prev.primary_contact_number,
                              contacts: updatedContacts
                            }));
                            setIsDirty(true);
                          }
                        }}
                        placeholder="Select contact..."
                        entityName="Contact"
                        onCreateNew={() => openContactModal()}
                        canNavigate={true}
                        onNavigateToDetail={() => {
                          if (form.primary_contact_id) {
                            navigate(`/contact-list?contact_id=${form.primary_contact_id}`);
                          }
                        }}
                        label="Customer Primary Contact"
                      />

                      <div className="info-field"><label className="info-label">Primary Contact Number</label><input className="field-input" value={form.primary_contact_number || ""} onChange={e => handleChange("primary_contact_number", e.target.value)} /></div>

                      <SearchableSelect options={salutationsData.map(s => s.name)} value={form.salutation} onChange={(val) => handleChange("salutation", val)} placeholder="Select salutation..." entityName="Salutation" onCreateNew={() => openSubModal('new-salutation')} canNavigate={true} onNavigateToDetail={handleNavigateToSalutation} label="Salutation" className="field-input" />

                      <SearchableSelect options={gendersData.map(g => g.name)} value={form.gender} onChange={(val) => handleChange("gender", val)} placeholder="Select gender..." entityName="Gender" onCreateNew={() => openSubModal('new-gender')} canNavigate={true} onNavigateToDetail={handleNavigateToGender} label="Gender" className="field-input" />
                    </div>
                  </div>
                </div>


                {/* Financial Settings */}
                <div className="pl-form-container info-card">
                  <div className="card-header"><div className="card-header-left"><div className="clp-section-number-badge">03</div><h3 className="pl-section-title">Financial Settings</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      <div style={{ position: 'relative' }}>
                        {currencyLocked && (
                          <span style={{ position: 'absolute', right: 0, top: '-2px', color: '#000000', fontSize: '11px', fontWeight: 600, zIndex: 1 }}>
                            Locked (Has transactions)
                          </span>
                        )}
                        <SearchableSelect options={currenciesData.map(c => c.currency_name)} value={form.currency} onChange={(val) => handleChange("currency", val)} placeholder="Select currency..." entityName="Currency" onCreateNew={() => openSubModal('new-currency')} canNavigate={true} onNavigateToDetail={handleNavigateToCurrency} label="Currency" required={true} isReadOnly={currencyLocked} className="field-input" />
                      </div>

                      <SearchableSelect options={priceListsData.map(pl => pl.price_list_name)} value={form.price_list} onChange={(val) => handleChange("price_list", val)} placeholder="Select price list..." entityName="Price List" onCreateNew={() => openSubModal('new-price-list')} canNavigate={true} onNavigateToDetail={handleNavigateToPriceList} label="Price List" className="field-input" />

                      <SearchableSelect
                        options={paymentTermsTemplatesData.map(t => t.template_name)}
                        value={form.payment_terms}
                        onChange={(val) => handleChange("payment_terms", val)}
                        placeholder="Select payment terms..."
                        entityName="Payment Terms Template"
                        onCreateNew={() => openSubModal('new-payment-terms-template')}
                        canNavigate={true}
                        onNavigateToDetail={handleNavigateToPaymentTerms}
                        label="Payment Terms Template"
                        className="field-input"
                      />

                      <div className="info-field"><label className="info-label">Credit Limit</label><input type="number" className="field-input" style={{ textAlign: "right" }} value={form.credit_limit} onChange={e => handleChange("credit_limit", e.target.value)} /></div>
                    </div>
                  </div>
                </div>

                {/* Bank Accounts Section - Inline table like Customer Modal */}


                {/* Tax & Legal */}
                <div className="pl-form-container info-card">
                  <div className="card-header"><div className="card-header-left"><div className="clp-section-number-badge">04</div><h3 className="pl-section-title">Tax & Legal Information</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      <SearchableSelect options={taxCategoriesData.map(tc => tc.title)} value={form.tax_category} onChange={(val) => handleChange("tax_category", val)} placeholder="Select tax category..." entityName="Tax Category" onCreateNew={() => openSubModal('new-tax-category')} canNavigate={true} onNavigateToDetail={handleNavigateToTaxCategory} label="Tax Category" className="field-input" />

                      <div className="info-field"><label className="info-label">Tax Registration No / TRN</label><input className="field-input" value={form.tax_registration_no} onChange={e => handleChange("tax_registration_no", e.target.value)} /></div>
                      <div className="info-field"><label className="info-label">Trade License No</label><input className="field-input" value={form.trade_license_no} onChange={e => handleChange("trade_license_no", e.target.value)} /></div>
                      <div className="info-field"><label className="info-label">Trade License Issued</label><input type="date" className="field-input" value={form.trade_license_issued || ""} onChange={e => handleChange("trade_license_issued", e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></div>
                      <div className="info-field"><label className="info-label">Trade License Expiry</label><input type="date" className="field-input" value={form.trade_license_expiry} onChange={e => handleChange("trade_license_expiry", e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></div>
                      <div className="info-field"><div className="field-checkbox-row" style={{ cursor: "default" }}><ToggleSwitch id="cust-detail-tax-payer" checked={form.is_tax_payer} onChange={e => handleChange("is_tax_payer", e.target.checked)} label="Yes, registered for tax" /></div></div>
                    </div>
                  </div>
                </div>

                {/* CRM & Sales */}
                <div className="pl-form-container info-card">
                  <div className="card-header"><div className="card-header-left"><div className="clp-section-number-badge">05</div><h3 className="pl-section-title">CRM & Sales</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      <SearchableSelect options={sourcesData} value={form.lead_source} onChange={(val) => handleChange("lead_source", val)} placeholder="Select lead source..." entityName="Source" onCreateNew={() => openSubModal('new-lead-source')} canNavigate={true} onNavigateToDetail={handleNavigateToSource} label="Lead Source" className="field-input" />

                      <SearchableSelect options={salesStagesData.map(s => s.name)} value={form.sales_stage} onChange={(val) => handleChange("sales_stage", val)} placeholder="Select sales stage..." entityName="Sales Stage" onCreateNew={() => openSubModal('new-sales-stage')} canNavigate={true} onNavigateToDetail={handleNavigateToSalesStage} label="Sales Stage" className="field-input" />

                      <div className="info-field"><label className="info-label">Sales Person</label><input className="field-input" value={form.sales_person} onChange={e => handleChange("sales_person", e.target.value)} /></div>
                      <div className="info-field"><label className="info-label">Account Manager</label><input className="field-input" value={form.account_manager} onChange={e => handleChange("account_manager", e.target.value)} /></div>

                      <SearchableSelect options={campaignsData.map(c => c.campaign_name)} value={form.campaign} onChange={(val) => handleChange("campaign", val)} placeholder="Select campaign..." entityName="Campaign" onCreateNew={() => openSubModal('new-campaign')} canNavigate={true} onNavigateToDetail={handleNavigateToCampaign} label="Campaign" className="field-input" />

                      <div className="info-field"><label className="info-label">Annual Revenue</label><input type="number" className="field-input" style={{ textAlign: "right" }} value={form.annual_revenue} onChange={e => handleChange("annual_revenue", e.target.value)} /></div>
                      <div className="info-field"><label className="info-label">Employee Count</label><input type="number" className="field-input" value={form.employee_count} onChange={e => handleChange("employee_count", e.target.value)} /></div>
                    </div>
                  </div>
                </div>

                {/* Internal Controls */}
                <div className="pl-form-container info-card">
                  <div className="card-header"><div className="card-header-left"><div className="clp-section-number-badge">06</div><h3 className="pl-section-title">Internal Controls</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      <div className="info-field"><div className="field-checkbox-row" style={{ cursor: "default" }}><ToggleSwitch id="cust-detail-disabled" checked={form.disabled} onChange={e => handleChange("disabled", e.target.checked)} label="Disabled Account" /></div></div>
                      <div className="info-field"><div className="field-checkbox-row" style={{ cursor: "default" }}><ToggleSwitch id="cust-detail-frozen" checked={form.is_frozen} onChange={e => handleChange("is_frozen", e.target.checked)} label="Frozen Account" /></div></div>
                      <div className="info-field"><div className="field-checkbox-row" style={{ cursor: "default" }}><ToggleSwitch id="cust-detail-internal" checked={form.is_internal_customer} onChange={e => handleChange("is_internal_customer", e.target.checked)} label="Internal Customer" /></div></div>
                    </div>
                    {form.is_frozen && (
                      <div className="info-field" style={{ marginTop: 16 }}><label className="info-label">Freeze Reason</label><textarea className="field-textarea" value={form.freeze_reason} onChange={e => handleChange("freeze_reason", e.target.value)} rows={2} /></div>
                    )}
                    <div className="info-field" style={{ marginTop: 16 }}><label className="info-label">Internal Notes</label><textarea className="field-textarea" value={form.notes} onChange={e => handleChange("notes", e.target.value)} rows={3} /></div>
                  </div>
                </div>

                <ConnectionsSection
                  connections={[
                    {
                      key: "opportunity",
                      label: "Opportunity",
                      count: opportunityCount,
                      unitSingular: "opp",
                      unitPlural: "opps",
                      color: "#059669",
                      bgColor: "#ecfdf5",
                      icon: <TrendingUp size={18} />,
                      onClick: () => navigate(`/opportunity?customer_id=${id}&customer_name=${encodeURIComponent(form.customer_name || "")}`),
                      onCreate: () => navigate("/opportunities/new", {
                        state: {
                          initialData: {
                            opportunity_from: "Customer",
                            opportunityFrom: "Customer",
                            party: form.customer_name,
                            party_id: id,
                            customer_id: id,
                            customer_name: form.customer_name,
                            company: form.customer_name,
                            email: form.email_id,
                            contactPhone: form.mobile_no
                          },
                          returnTo: `/customers/${id}`
                        }
                      }),
                      createTitle: "Create Opportunity",
                      viewTitle: "View linked Opportunities"
                    },
                    {
                      key: "quotation",
                      label: "Quotation",
                      count: quotationCount,
                      unitSingular: "quote",
                      unitPlural: "quotes",
                      color: "#2563eb",
                      bgColor: "#eff6ff",
                      icon: <FileText size={18} />,
                      onClick: () => navigate(`/quotations?customer_id=${id}&customer_name=${encodeURIComponent(form.customer_name || "")}`),
                      onCreate: () => navigate("/quotations/new", {
                        state: {
                          quotation_to: "Customer",
                          quotationTo: "Customer",
                          customer: form.customer_name,
                          party_name: form.customer_name,
                          partyName: form.customer_name,
                          customerId: id,
                          customerName: form.customer_name,
                          returnTo: `/customers/${id}`
                        }
                      }),
                      createTitle: "Create Quotation",
                      viewTitle: "View linked Quotations"
                    },
                    {
                      key: "sales_order",
                      label: "Sales Order",
                      count: salesOrderCount,
                      unitSingular: "order",
                      unitPlural: "orders",
                      color: "#ea580c",
                      bgColor: "#fff7ed",
                      icon: <ShoppingBag size={18} />,
                      onClick: () => navigate(`/sales-orders?customer_id=${id}&customer_name=${encodeURIComponent(form.customer_name || "")}`),
                      onCreate: () => navigate("/sales-orders/new", {
                        state: {
                          soPrefillData: {
                            customer: form.customer_name,
                            customer_id: id,
                            customer_name: form.customer_name
                          },
                          returnTo: `/customers/${id}`
                        }
                      }),
                      createTitle: "Create Sales Order",
                      viewTitle: "View linked Sales Orders"
                    },
                    {
                      key: "sales_invoice",
                      label: "Sales Invoice",
                      count: salesInvoiceCount,
                      unitSingular: "invoice",
                      unitPlural: "invoices",
                      color: "#7c3aed",
                      bgColor: "#f5f3ff",
                      icon: <Receipt size={18} />,
                      onClick: () => navigate(`/sales-invoices?customer_id=${id}&customer_name=${encodeURIComponent(form.customer_name || "")}`),
                      onCreate: () => navigate("/sales-invoices/new", {
                        state: {
                          sourceData: { customer: form.customer_name, customer_name: form.customer_name },
                          returnTo: `/customers/${id}`
                        }
                      }),
                      createTitle: "Create Sales Invoice",
                      viewTitle: "View linked Sales Invoices"
                    },
                    {
                      key: "delivery_note",
                      label: "Delivery Note",
                      count: deliveryNoteCount,
                      unitSingular: "delivery",
                      unitPlural: "deliveries",
                      color: "#0284c7",
                      bgColor: "#f0f9ff",
                      icon: <Truck size={18} />,
                      onClick: () => navigate(`/delivery-notes?customer_id=${id}&customer_name=${encodeURIComponent(form.customer_name || "")}`),
                      onCreate: () => navigate("/delivery-notes/new", {
                        state: {
                          sourceData: { customer: form.customer_name, customer_name: form.customer_name },
                          returnTo: `/customers/${id}`
                        }
                      }),
                      createTitle: "Create Delivery Note",
                      viewTitle: "View linked Delivery Notes"
                    },
                    {
                      key: "payment_entry",
                      label: "Payment Entry",
                      count: paymentEntryCount,
                      unitSingular: "payment",
                      unitPlural: "payments",
                      color: "#16a34a",
                      bgColor: "#f0fdf4",
                      icon: <CreditCard size={18} />,
                      onClick: () => navigate(`/payment-entries?customer_id=${id}&customer_name=${encodeURIComponent(form.customer_name || "")}`),
                      onCreate: () => navigate("/payment-entries/new", {
                        state: {
                          sourceData: { party_type: "Customer", party: form.customer_name, party_name: form.customer_name },
                          returnTo: `/customers/${id}`
                        }
                      }),
                      createTitle: "Create Payment Entry",
                      viewTitle: "View linked Payment Entries"
                    },
                    {
                      key: "project",
                      label: "Project",
                      count: projectCount,
                      unitSingular: "project",
                      unitPlural: "projects",
                      color: "#d97706",
                      bgColor: "#fffbeb",
                      icon: <FolderKanban size={18} />,
                      onClick: () => navigate(`/projects?customer_id=${id}&customer_name=${encodeURIComponent(form.customer_name || "")}`),
                      onCreate: () => navigate("/projects/new", {
                        state: {
                          customer: form.customer_name,
                          customer_id: id,
                          returnTo: `/customers/${id}`
                        }
                      }),
                      createTitle: "Create Project",
                      viewTitle: "View linked Projects"
                    }
                  ]}
                />
              </>
            )}

            {/* Addresses Tab */}
            {activeTab === "Addresses" && (
              <div className="pl-form-container info-card">
                <div className="card-header" style={{ justifyContent: 'space-between' }}>
                  <div className="card-header-left"><div className="clp-section-number-badge">01</div><h3 className="pl-section-title">Dynamic Mapped Office Locations</h3></div>

                </div>
                <div className="card-body">
                  <GlobalAddressSection
                    addresses={form.addresses || []}
                    setAddresses={(updater) => {
                      setForm(prev => ({
                        ...prev,
                        addresses: typeof updater === 'function' ? updater(prev.addresses || []) : updater
                      }));
                      setIsDirty(true);
                    }}
                  />
                </div>
              </div>
            )}

            {/* Contacts Tab */}
            {activeTab === "Contacts" && (
              <div className="pl-form-container info-card">
                <div className="card-header" style={{ justifyContent: 'space-between' }}>
                  <div className="card-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <h3 className="pl-section-title">Contacts</h3>
                  </div>

                </div>
                <div className="card-body">
                  {/* SearchableSelect to link existing contacts */}
                  <SearchableSelect
                    options={linkedContactsData.map(c =>
                      `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                    )}
                    value=""
                    onChange={(val) => {
                      const contact = linkedContactsData.find(c =>
                        `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` === val
                      );
                      if (contact) {
                        // Create an embedded contact object
                        const newContact = {
                          salutation: contact.salutation || '',
                          first_name: contact.first_name,
                          middle_name: contact.middle_name || '',
                          last_name: contact.last_name || '',
                          designation: contact.designation || '',
                          department: contact.department || '',
                          email_id: contact.email_id || '',
                          mobile_no: contact.mobile_no || '',
                          phone_no: contact.phone_no || '',
                          is_primary_contact: form.contacts?.length === 0,
                          is_billing_contact: false,
                          is_technical_contact: false
                        };

                        setForm(prev => ({
                          ...prev,
                          contacts: [...(prev.contacts || []), newContact]
                        }));
                        setIsDirty(true);
                      }
                    }}
                    placeholder="Select existing contact..."
                    entityName="Contact"
                    onCreateNew={() => openContactModal()}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      if (form.primary_contact_id) {
                        saveModalState();
                        navigate(`/contact-list?contact_id=${form.primary_contact_id}`);
                      }
                    }}
                    loading={loadingContacts}
                    label="Link Existing Contact"
                  />

                  {/* List of linked contacts */}
                  <div style={{ marginTop: 24 }}>
                    <div className="info-label">Linked Contacts</div>
                    {!form.contacts || form.contacts.length === 0 ? (
                      <div className="empty-state">No contacts linked yet.</div>
                    ) : (
                      form.contacts.map((contact, idx) => (
                        <div key={idx} className="contact-card">
                          <div className="card-header-mini">
                            <span className="badge">{contact.is_primary_contact ? 'Primary Contact' : 'Contact'}</span>
                            <div className="action-buttons">
                              <button onClick={() => openContactModal(contact, idx)}><Edit3 size={14} /></button>
                              <button onClick={() => handleDeleteContact(idx)}><Trash2 size={14} /></button>
                            </div>
                          </div>
                          <div className="info-grid">
                            <div><span className="info-label">Name</span><div>{contact.first_name} {contact.last_name || ''}</div></div>
                            {contact.email_id && <div><span className="info-label">Email</span><div>{contact.email_id}</div></div>}
                            {contact.mobile_no && <div><span className="info-label">Mobile</span><div>{contact.mobile_no}</div></div>}
                            {contact.designation && <div><span className="info-label">Designation</span><div>{contact.designation}</div></div>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === "Documents" && (
              <div className="pl-form-container info-card">
                <div className="card-header">
                  <div className="card-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <h3 className="pl-section-title">Documents & Attachments</h3>
                  </div>
                </div>
                <div className="card-body">
                  {attachmentsLoading ? (
                    <div className="spinner" style={{ width: 32, height: 32 }} />
                  ) : !form.documents || form.documents.length === 0 ? (
                    <div className="empty-state">
                      <FileText size={48} style={{ marginBottom: 16, opacity: 0.3 }} />
                      <p>No documents uploaded yet.</p>
                      <p style={{ fontSize: 12, marginTop: 8 }}>Click "Upload Document" to add files</p>
                    </div>
                  ) : (
                    <div className="child-table-container">
                      <table className="child-table">
                        <thead>
                          <tr>
                            <th>Document Type</th>
                            <th>Document Number</th>
                            <th>Issue Date</th>
                            <th>Expiry Date</th>
                            <th>Status</th>
                            <th style={{ width: '100px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {form.documents.map((doc, idx) => {
                            const isExpired = doc.expiry_date && new Date(doc.expiry_date) < new Date();
                            const expiringSoon = doc.expiry_date && !isExpired &&
                              new Date(doc.expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

                            return editingDocIndex === idx ? (
                              <tr key={idx}>
                                <td>
                                  <select
                                    className="field-select"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    value={editingDoc.document_type}
                                    onChange={e => setEditingDoc({ ...editingDoc, document_type: e.target.value })}
                                  >
                                    <option value="">Select Type</option>
                                    <option value="Passport">Passport</option>
                                    <option value="National ID">National ID</option>
                                    <option value="Trade License">Trade License</option>
                                    <option value="VAT Certificate">VAT Certificate</option>
                                    <option value="Bank Statement">Bank Statement</option>
                                    <option value="Utility Bill">Utility Bill</option>
                                    <option value="Company MOA">Company MOA</option>
                                    <option value="Power of Attorney">Power of Attorney</option>
                                  </select>
                                </td>
                                <td>
                                  <input
                                    className="field-input"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    placeholder="Document Number"
                                    value={editingDoc.document_number || ''}
                                    onChange={e => setEditingDoc({ ...editingDoc, document_number: e.target.value })}
                                  />
                                </td>
                                <td>
                                  <input
                                    className="field-input"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    type="date"
                                    value={editingDoc.issue_date || ''}
                                    onChange={e => setEditingDoc({ ...editingDoc, issue_date: e.target.value })}
                                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                  />
                                </td>
                                <td>
                                  <input
                                    className="field-input"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    type="date"
                                    value={editingDoc.expiry_date || ''}
                                    onChange={e => setEditingDoc({ ...editingDoc, expiry_date: e.target.value })}
                                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                  />
                                </td>
                                <td>
                                  <select
                                    className="field-select"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    value={editingDoc.verification_status || 'Pending'}
                                    onChange={e => setEditingDoc({ ...editingDoc, verification_status: e.target.value })}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Verified">Verified</option>
                                    <option value="Rejected">Rejected</option>
                                  </select>
                                </td>
                                <td>
                                  <div className="child-table-actions">
                                    <button className="child-btn" style={{ color: '#099268' }} onClick={() => handleUpdateDocument(idx)}>✓</button>
                                    <button className="child-btn child-btn-delete" onClick={() => { setEditingDocIndex(null); setEditingDoc(null); }}>✕</button>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              <tr key={idx}>
                                <td style={{ fontWeight: 500 }}>{doc.document_type || '—'}</td>
                                <td>{doc.document_number || '—'}</td>
                                <td>{doc.issue_date || '—'}</td>
                                <td>
                                  <span style={{
                                    color: isExpired ? '#dc2626' : expiringSoon ? '#d97706' : '#1e293b',
                                    fontWeight: isExpired || expiringSoon ? 600 : 400
                                  }}>
                                    {doc.expiry_date || '—'}
                                    {isExpired && <span style={{ marginLeft: 6, fontSize: 10, background: '#fee2e2', color: '#dc2626', padding: '2px 6px', borderRadius: 10 }}>EXPIRED</span>}
                                    {expiringSoon && <span style={{ marginLeft: 6, fontSize: 10, background: '#fef3c7', color: '#d97706', padding: '2px 6px', borderRadius: 10 }}>SOON</span>}
                                  </span>
                                </td>
                                <td>
                                  <span className={`status-badge-small ${doc.verification_status?.toLowerCase() || 'pending'}`}>
                                    {doc.verification_status || 'Pending'}
                                  </span>
                                </td>
                                <td>
                                  <div className="child-table-actions">
                                    {doc.attachment && (
                                      <button className="child-btn" onClick={() => handleViewDocument(doc)} title="View">
                                        <Eye size={14} />
                                      </button>
                                    )}
                                    {doc.attachment && (
                                      <button className="child-btn" onClick={() => handleDownloadDocument(doc)} title="Download">
                                        <Download size={14} />
                                      </button>
                                    )}
                                    <button className="child-btn" onClick={() => { setEditingDocIndex(idx); setEditingDoc({ ...doc }); }} title="Edit">
                                      <Edit3 size={13} />
                                    </button>
                                    <button className="child-btn child-btn-delete" onClick={() => handleDeleteDocument(idx)} title="Delete">
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {!showAddDocument ? (
                    <div className="add-row-btn" onClick={() => setShowAddDocument(true)}>
                      <Plus size={14} /> Upload Document
                    </div>
                  ) : (
                    <div className="add-form">
                      <div className="add-form-title">New Document</div>
                      <div className="add-form-grid">
                        <div>
                          <label className="info-label" style={{ display: 'block', marginBottom: 6 }}>
                            Document Type <span style={{ color: '#ef4444' }}>*</span>
                          </label>
                          <select
                            className="field-select"
                            value={newDocument.document_type}
                            onChange={e => setNewDocument(prev => ({ ...prev, document_type: e.target.value }))}
                          >
                            <option value="">Select Document Type</option>
                            {[
                              "Passport", "National ID", "Trade License",
                              "VAT Certificate", "Bank Statement", "Utility Bill",
                              "Company MOA", "Power of Attorney"
                            ].map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>

                        <div>
                          <label className="info-label" style={{ display: 'block', marginBottom: 6 }}>
                            Document Number
                          </label>
                          <input
                            type="text"
                            className="field-input"
                            placeholder="e.g. A12345678"
                            value={newDocument.document_number}
                            onChange={e => setNewDocument(prev => ({ ...prev, document_number: e.target.value }))}
                          />
                        </div>

                        <div>
                          <label className="info-label" style={{ display: 'block', marginBottom: 6 }}>
                            Issuing Authority
                          </label>
                          <input
                            type="text"
                            className="field-input"
                            placeholder="e.g. Ministry of Interior"
                            value={newDocument.issuing_authority}
                            onChange={e => setNewDocument(prev => ({ ...prev, issuing_authority: e.target.value }))}
                          />
                        </div>

                        <div>
                          <label className="info-label" style={{ display: 'block', marginBottom: 6 }}>
                            Issue Date
                          </label>
                          <input
                            type="date"
                            className="field-input"
                            value={newDocument.issue_date}
                            max={new Date().toISOString().split('T')[0]}
                            onChange={e => setNewDocument(prev => ({ ...prev, issue_date: e.target.value }))}
                            onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                          />
                        </div>

                        <div>
                          <label className="info-label" style={{ display: 'block', marginBottom: 6 }}>
                            Expiry Date
                          </label>
                          <input
                            type="date"
                            className="field-input"
                            value={newDocument.expiry_date}
                            onChange={e => setNewDocument(prev => ({ ...prev, expiry_date: e.target.value }))}
                            onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                          />
                        </div>

                        <div>
                          <label className="info-label" style={{ display: 'block', marginBottom: 6 }}>
                            Verification Status
                          </label>
                          <select
                            className="field-select"
                            value={newDocument.verification_status}
                            onChange={e => setNewDocument(prev => ({ ...prev, verification_status: e.target.value }))}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Verified">Verified</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ marginTop: 14 }}>
                        <label className="info-label" style={{ display: 'block', marginBottom: 6 }}>
                          Attachment <span style={{ fontWeight: 400, color: '#94a3b8' }}>PDF, JPG or PNG — max 5MB</span>
                        </label>
                        {newDocument.attachment ? (
                          <div style={{
                            display: 'flex', alignItems: 'center', gap: 12,
                            padding: '12px 14px', borderRadius: 10,
                            border: '1px solid #cbd5e1', background: '#f8fafc'
                          }}>
                            <FileText size={20} color="#2563eb" />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {newDocument.attachment.name}
                              </div>
                              <div style={{ fontSize: 11, color: '#64748b' }}>
                                {(newDocument.attachment.size / 1024).toFixed(1)} KB
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setNewDocument(prev => ({ ...prev, attachment: null }))}
                              style={{
                                width: 28, height: 28, borderRadius: 6,
                                background: '#fee2e2', border: 'none', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#e11d48'
                              }}
                              title="Remove file"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <label
                            style={{
                              display: 'flex', flexDirection: 'column', alignItems: 'center',
                              gap: 10, padding: '28px 20px', cursor: 'pointer',
                              border: '2px dashed #cbd5e1', borderRadius: 12,
                              background: '#f8fafc', transition: 'all 0.2s'
                            }}
                            onDragOver={e => {
                              e.preventDefault();
                              e.currentTarget.style.borderColor = '#2563eb';
                              e.currentTarget.style.background = '#eff6ff';
                            }}
                            onDragLeave={e => {
                              e.currentTarget.style.borderColor = '#cbd5e1';
                              e.currentTarget.style.background = '#f8fafc';
                            }}
                            onDrop={e => {
                              e.preventDefault();
                              e.currentTarget.style.borderColor = '#cbd5e1';
                              e.currentTarget.style.background = '#f8fafc';
                              const file = e.dataTransfer.files[0];
                              if (file) handleDocumentFileChange(file);
                            }}
                          >
                            <div style={{
                              width: 44, height: 44, borderRadius: 12,
                              background: '#e2e8f0', display: 'flex',
                              alignItems: 'center', justifyContent: 'center'
                            }}>
                              <Upload size={20} color="#64748b" />
                            </div>
                            <div style={{ textAlign: 'center' }}>
                              <div style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>
                                Click to upload or drag &amp; drop
                              </div>
                              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                                PDF, JPG, PNG up to 5MB
                              </div>
                            </div>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              style={{ display: 'none' }}
                              onChange={e => {
                                const file = e.target.files[0];
                                if (file) handleDocumentFileChange(file);
                                e.target.value = '';
                              }}
                            />
                          </label>
                        )}
                      </div>

                      <div className="add-form-actions">
                        <button
                          type="button"
                          className="add-form-btn add-form-btn-secondary"
                          onClick={() => setShowAddDocument(false)}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="add-form-btn add-form-btn-primary"
                          onClick={handleAddDocument}
                        >
                          Add Document
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Bank Accounts Tab - Keep for reference, but main bank accounts are in Details tab */}
            {activeTab === "Bank Accounts" && (
              <div className="pl-form-container info-card">
                <div className="card-header"><div className="card-header-left"><div className="clp-section-number-badge">01</div><h3 className="pl-section-title">Bank Accounts</h3></div></div>
                <div className="card-body">
                  <div className="child-table-container">
                    <table className="child-table">
                      <thead>
                        <tr>
                          <th>Bank Name</th>
                          <th>Account Name</th>
                          <th>Account Number</th>
                          <th>IBAN</th>
                          <th>Primary</th>
                          <th style={{ width: '60px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {form.bank_accounts && form.bank_accounts.length > 0 ? (
                          form.bank_accounts.map((bank, idx) => (
                            <tr key={idx}>
                              {editingBankIndex === idx ? (
                                <>
                                  <td colSpan={5}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, padding: '8px 0' }}>
                                      <input className="field-input" style={{ height: 36 }} placeholder="Bank Name *"
                                        value={editingBank.bank_name}
                                        onChange={e => setEditingBank({ ...editingBank, bank_name: e.target.value })} />
                                      <input className="field-input" style={{ height: 36 }} placeholder="Account Name"
                                        value={editingBank.account_name || ''}
                                        onChange={e => setEditingBank({ ...editingBank, account_name: e.target.value })} />
                                      <input className="field-input" style={{ height: 36 }} placeholder="Account Number *"
                                        value={editingBank.account_number}
                                        onChange={e => setEditingBank({ ...editingBank, account_number: e.target.value })} />
                                      <input className="field-input" style={{ height: 36 }} placeholder="IBAN"
                                        value={editingBank.iban || ''}
                                        onChange={e => setEditingBank({ ...editingBank, iban: e.target.value })} />
                                      <input className="field-input" style={{ height: 36 }} placeholder="SWIFT"
                                        value={editingBank.swift_code || ''}
                                        onChange={e => setEditingBank({ ...editingBank, swift_code: e.target.value })} />
                                      <ToggleSwitch
                                        id={`cust-detail-edit-bank-primary-${idx}`}
                                        checked={editingBank.is_primary_account || false}
                                        onChange={e => setEditingBank({ ...editingBank, is_primary_account: e.target.checked })}
                                        label="Primary"
                                      />
                                    </div>
                                  </td>
                                  <td>
                                    <div className="child-table-actions">
                                      <button className="child-btn" style={{ color: '#099268' }}
                                        onClick={() => handleUpdateBank(idx)}>✓</button>
                                      <button className="child-btn child-btn-delete"
                                        onClick={() => { setEditingBankIndex(null); setEditingBank(null); }}>✕</button>
                                    </div>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td>{bank.bank_name}</td>
                                  <td>{bank.account_name}</td>
                                  <td>{bank.account_number}</td>
                                  <td>{bank.iban || '—'}</td>
                                  <td>{bank.is_primary_account ? '✓' : ''}</td>
                                  <td>
                                    <div className="child-table-actions">
                                      <button className="child-btn" title="Edit"
                                        onClick={() => { setEditingBankIndex(idx); setEditingBank({ ...bank }); }}>
                                        <Edit3 size={13} />
                                      </button>
                                      <button className="child-btn child-btn-delete" onClick={() => removeBankAccount(idx)}>
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </td>
                                </>
                              )}
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                              No bank accounts added yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {!showAddBankAccount ? (
                    <div className="add-row-btn" onClick={() => setShowAddBankAccount(true)}>
                      <Plus size={14} /> Add Bank Account
                    </div>
                  ) : (
                    <div className="add-form">
                      <div className="add-form-title">New Bank Account</div>
                      <div className="add-form-grid">
                        <input
                          type="text"
                          className="field-input"
                          placeholder="Bank Name *"
                          value={newBankAccount.bank_name}
                          onChange={e => setNewBankAccount({ ...newBankAccount, bank_name: e.target.value })}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="Account Name"
                          value={newBankAccount.account_name}
                          onChange={e => setNewBankAccount({ ...newBankAccount, account_name: e.target.value })}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="Account Number *"
                          value={newBankAccount.account_number}
                          onChange={e => setNewBankAccount({ ...newBankAccount, account_number: e.target.value })}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="IBAN"
                          value={newBankAccount.iban}
                          onChange={e => setNewBankAccount({ ...newBankAccount, iban: e.target.value })}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="SWIFT Code"
                          value={newBankAccount.swift_code}
                          onChange={e => setNewBankAccount({ ...newBankAccount, swift_code: e.target.value })}
                        />
                        <select
                          className="field-select"
                          value={newBankAccount.currency}
                          onChange={e => setNewBankAccount({ ...newBankAccount, currency: e.target.value })}
                        >
                          {currenciesData.map(c => <option key={c.currency_name} value={c.currency_name}>{c.currency_name}</option>)}
                        </select>
                      </div>
                      <div className="customer-checkbox-group">
                        <ToggleSwitch
                          id="cust-detail-new-bank-primary"
                          checked={newBankAccount.is_primary_account}
                          onChange={e => setNewBankAccount({ ...newBankAccount, is_primary_account: e.target.checked })}
                          label="Primary Account"
                        />
                      </div>
                      <div className="add-form-actions">
                        <button className="add-form-btn add-form-btn-secondary" onClick={() => setShowAddBankAccount(false)}>
                          Cancel
                        </button>
                        <button className="add-form-btn add-form-btn-primary" onClick={handleAddBankAccount}>
                          Add Bank Account
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === "Activity" && (
              <div className="pl-form-container info-card">
                <div className="card-header"><div className="card-header-left"><div className="clp-section-number-badge">01</div><h3 className="pl-section-title">Activity Log</h3></div></div>
                <div className="card-body">
                  {activitiesLoading && <div className="spinner" style={{ width: 32, height: 32 }} />}
                  {!activitiesLoading && activities.length === 0 && <div className="empty-state">No activity recorded yet.</div>}
                  {activities.map((a, idx) => {
                    let displayDescription = '';
                    switch (a.action) {
                      case 'CREATE': displayDescription = 'created this customer'; break;
                      case 'UPDATE': displayDescription = 'updated customer information'; break;
                      case 'ADDRESS_ADD': displayDescription = 'added an address'; break;
                      case 'ADDRESS_EDIT': displayDescription = 'edited an address'; break;
                      case 'ADDRESS_DELETE': displayDescription = 'deleted an address'; break;
                      case 'CONTACT_ADD': displayDescription = 'added a contact'; break;
                      case 'CONTACT_EDIT': displayDescription = 'edited a contact'; break;
                      case 'CONTACT_DELETE': displayDescription = 'deleted a contact'; break;
                      case 'DOCUMENT_ADD': displayDescription = 'uploaded a document'; break;
                      case 'DOCUMENT_EDIT': displayDescription = 'edited a document'; break;
                      case 'DOCUMENT_DELETE': displayDescription = 'deleted a document'; break;
                      case 'BANK_ADD': displayDescription = 'added a bank account'; break;
                      case 'BANK_EDIT': displayDescription = 'edited a bank account'; break;
                      case 'BANK_DELETE': displayDescription = 'deleted a bank account'; break;
                      default: displayDescription = a.description || 'made a change';
                    }
                    return (
                      <div key={idx} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0fdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Clock size={14} color="#2563eb" />
                        </div>
                        <div>
                          <div>
                            <strong>{a.user_email === currentUserEmail ? 'You' : a.user_email}</strong>
                            <span style={{ color: '#64748b' }}> {displayDescription}</span>
                          </div>
                          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                            {timeAgo(a.created_at)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT LIVE SUMMARY COLUMN */}
          <aside className="pl-summary-column">
            <div className="ls-panel">
              {/* Live Summary Panel Head */}
              <div className="ls-panel-head">
                <div className="ls-panel-title-wrap">
                  <div className="ls-panel-icon">
                    <FileText size={13} />
                  </div>
                  <span className="ls-panel-heading">Live Summary</span>
                </div>
                <span className="ls-panel-id">{customer?.customer_code || `#${id?.substring(0, 8)}`}</span>
              </div>

              {/* Accordion 1: Quick Overview */}
              <div className="ls-section">
                <div className="ls-row" onClick={() => toggleSidebarSection("overview")}>
                  <div className="ls-row-left">
                    <div className="ls-row-icon"><User size={12} /></div>
                    <span className="ls-row-label">Quick Overview</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{form.customer_type || 'Customer'}</span>
                    <svg className={`ls-chevron ${openSections.overview ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                  </div>
                </div>
                <div className={`ls-body ${openSections.overview ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv"><span className="ls-k">Customer Code</span><span className="ls-v">{customer?.customer_code || `#${id?.substring(0, 8)}`}</span></div>
                    <div className="ls-kv"><span className="ls-k">Customer Type</span><span className="ls-v">{form.customer_type || 'Individual'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Customer Group</span><span className="ls-v">{form.customer_group || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Territory</span><span className="ls-v">{form.territory || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Primary Mobile</span><span className="ls-v">{form.mobile_no || form.primary_contact_number || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Primary Email</span><span className="ls-v">{form.email_id || '—'}</span></div>
                  </div>
                </div>
              </div>

              {/* Accordion 2: Commercial & Terms */}
              <div className="ls-section">
                <div className="ls-row" onClick={() => toggleSidebarSection("commercial")}>
                  <div className="ls-row-left">
                    <div className="ls-row-icon"><CreditCard size={12} /></div>
                    <span className="ls-row-label">Commercial &amp; Terms</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{form.payment_terms || `${form.credit_days || 0}d`}</span>
                    <svg className={`ls-chevron ${openSections.commercial ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                  </div>
                </div>
                <div className={`ls-body ${openSections.commercial ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv"><span className="ls-k">Currency</span><span className="ls-v">{form.currency || 'INR'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Price List</span><span className="ls-v">{form.price_list || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Payment Terms</span><span className="ls-v">{form.payment_terms || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Credit Limit</span><span className="ls-v">{form.currency || 'INR'} {parseFloat(form.credit_limit || 0).toLocaleString()}</span></div>
                    <div className="ls-kv"><span className="ls-k">Credit Days</span><span className="ls-v">{form.credit_days || 0} Days</span></div>
                    <div className="ls-kv"><span className="ls-k">Tax Category</span><span className="ls-v">{form.tax_category || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">TRN / Tax ID</span><span className="ls-v">{form.tax_registration_no || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Trade License</span><span className="ls-v">{form.trade_license_no || '—'}</span></div>
                  </div>
                </div>
              </div>

              {/* Accordion 3: Governance & Status */}
              <div className="ls-section">
                <div className="ls-row" onClick={() => toggleSidebarSection("governance")}>
                  <div className="ls-row-left">
                    <div className="ls-row-icon"><Layers size={12} /></div>
                    <span className="ls-row-label">Governance &amp; Status</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{customer?.status || form.status || 'Active'}</span>
                    <svg className={`ls-chevron ${openSections.governance ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                  </div>
                </div>
                <div className={`ls-body ${openSections.governance ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv"><span className="ls-k">Status</span><span className="ls-v">{customer?.status || form.status || 'Active'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Sales Stage</span><span className="ls-v">{form.sales_stage || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Lead Source</span><span className="ls-v">{form.lead_source || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Sales Person</span><span className="ls-v">{form.sales_person || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Account Manager</span><span className="ls-v">{form.account_manager || '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Frozen</span><span className="ls-v">{form.is_frozen ? 'Yes' : 'No'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Disabled</span><span className="ls-v">{form.disabled ? 'Yes' : 'No'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Tax Registered</span><span className="ls-v">{form.is_tax_payer ? 'Yes' : 'No'}</span></div>
                  </div>
                </div>
              </div>

              {/* Accordion 4: Audit & Lifecycle */}
              <div className="ls-section">
                <div className="ls-row" onClick={() => toggleSidebarSection("audit")}>
                  <div className="ls-row-left">
                    <div className="ls-row-icon"><Clock size={12} /></div>
                    <span className="ls-row-label">Audit &amp; Lifecycle</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{customer?.status || 'Draft'}</span>
                    <svg className={`ls-chevron ${openSections.audit ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                  </div>
                </div>
                <div className={`ls-body ${openSections.audit ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv"><span className="ls-k">Customer Since</span><span className="ls-v">{form.customer_since ? new Date(form.customer_since).toLocaleDateString() : '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Created At</span><span className="ls-v">{customer?.created_at ? new Date(customer.created_at).toLocaleDateString() : '—'}</span></div>
                    <div className="ls-kv"><span className="ls-k">Last Updated</span><span className="ls-v">{customer?.updated_at ? new Date(customer.updated_at).toLocaleDateString() : '—'}</span></div>
                  </div>
                </div>
              </div>

              {/* Record Actions Wrap */}
              <div className="ls-record-wrap">
                <div className="ls-record-head">
                  <div className="ls-panel-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  <span className="ls-record-heading">Record Actions</span>
                </div>
                <div className="ls-record-body">
                  <RecordSidebar
                    doctype="customers"
                    docId={id}
                    assignedTo={form.sales_person || form.account_manager || ""}
                    onAssignedTo={(val) => handleChange("sales_person", val)}
                    tags={form.tags || ""}
                    onTagsChange={(val) => handleChange("tags", val)}
                    ownerOptions={ownerOptions}
                    sharedWith={[]}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>


      {/* Address Modal */}
      {showAddressModal && (
        <AddressModal isOpen={showAddressModal} onClose={() => setShowAddressModal(false)} onSubmit={handleSaveAddress} initialData={editingAddress} isEditing={!!editingAddress} />
      )}

      {/* Contact Modal */}
      {showContactModal && (
        <CreateContact isModal={true} onClose={() => setShowContactModal(false)} onSuccess={handleSaveContact} initialData={editingContact} />
      )}

      {/* Sub-modals */}
      {activeSubModal === 'new-territory' && (
        <NewTerritoryPage
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newTerritoryName, savedTerritory) => {
            await fetchTerritories();
            if (newTerritoryName) {
              if (!savedTerritory || isTransactionEligibleTerritory(savedTerritory)) {
                handleChange("territory", newTerritoryName);
              } else {
                window.alert(
                  `Territory "${newTerritoryName}" was created, but it is inactive or outside its effective date range and cannot be assigned to this customer.`,
                  "Customer"
                );
              }
            }
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-campaign' && (
        <CampaignModal isOpen={true} onClose={closeSubModal} onSubmit={async (newCampaign) => { await fetchCampaigns(); if (newCampaign?.campaign_name) handleChange("campaign", newCampaign.campaign_name); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-currency' && (
        <CurrencyCreateForm isOpen={true} onClose={closeSubModal} onSuccess={async (newCurrencyName) => { await fetchCurrencies(); const name = typeof newCurrencyName === "string" ? newCurrencyName : newCurrencyName?.currency_name; if (name) handleChange("currency", name); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-sales-stage' && (
        <SalesStageModal isOpen={true} onClose={closeSubModal} isEditing={false} editingStage={null} onSuccess={async (newName) => { await fetchSalesStages(); if (newName) handleChange("sales_stage", newName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-tax-category' && (
        <TaxCategoryModal isOpen={true} onClose={closeSubModal} onSubmit={async (newTaxCategory) => { await fetchTaxCategories(); if (newTaxCategory?.title) handleChange("tax_category", newTaxCategory.title); closeSubModal(); }} initialData={null} isEditing={false} />
      )}

      {activeSubModal === 'new-payment-terms-template' && (
        <PaymentTermsTemplateModal isOpen={true} onClose={closeSubModal} onSuccess={async (newTemplate) => { await fetchPaymentTermsTemplates(); if (newTemplate?.template_name) handleChange("payment_terms", newTemplate.template_name); closeSubModal(); }} isEditing={false} initialData={null} />
      )}

      {activeSubModal === 'new-salutation' && (
        <AddSalutation isOpen={true} onClose={closeSubModal} onSuccess={async (newSalutationName) => { await fetchSalutations(); if (newSalutationName) handleChange("salutation", newSalutationName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-customer-group' && (
        <CustomerGroupModal isOpen={true} onClose={closeSubModal} onSubmit={(newGroup) => { if (newGroup?.group_name) { setCustomerGroupsData(prev => (prev.some(g => g.group_name === newGroup.group_name) ? prev : [...prev, newGroup])); handleChange("customer_group", newGroup.group_name); } fetchCustomerGroups(); closeSubModal(); }} initialData={null} isEditing={false} />
      )}

      {activeSubModal === 'new-gender' && (
        <NewGenderPage isOpen={true} onClose={closeSubModal} onSuccess={async (newGenderName) => { await fetchGenders(); if (newGenderName) handleChange("gender", newGenderName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-lead-source' && (
        <NewSourcePage isOpen={true} onClose={closeSubModal} onSuccess={async (newSourceName) => { await fetchSources(); if (newSourceName) handleChange("lead_source", newSourceName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-price-list' && (
        <PriceListModal isOpen={true} onClose={closeSubModal} onSubmit={async (newPriceList) => { await fetchPriceLists(); if (newPriceList?.price_list_name) handleChange("price_list", newPriceList.price_list_name); closeSubModal(); }} initialData={null} isEditing={false} />
      )}

      {/* Advanced Search Modal */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={
            activeAdvSearch === "territory" ? territoriesData.map(t => t.territory_name) :
              activeAdvSearch === "currency" ? currenciesData.map(c => c.currency_name) :
                activeAdvSearch === "lead_source" ? sourcesData :
                  activeAdvSearch === "sales_stage" ? salesStagesData.map(s => s.name) :
                    activeAdvSearch === "tax_category" ? taxCategoriesData.map(tc => tc.title) :
                      activeAdvSearch === "customer_group" ? customerGroupsData.map(g => g.group_name) :
                        activeAdvSearch === "price_list" ? priceListsData.map(pl => pl.price_list_name) :
                          activeAdvSearch === "campaign" ? campaignsData.map(c => c.campaign_name) :
                            activeAdvSearch === "salutation" ? salutationsData.map(s => s.name) :
                              activeAdvSearch === "gender" ? gendersData.map(g => g.name) :
                                activeAdvSearch === "payment_terms_template" ? paymentTermsTemplatesData.map(t => t.template_name) :
                                  activeAdvSearch === "address" ? linkedAddressesData.map(a => `${a.address_type}: ${a.address_line1 || a.building_name || ''}, ${a.city || ''}`) :
                                    []
          }
          onSelect={(val) => {
            if (activeAdvSearch === "address") {
              const address = linkedAddressesData.find(a => `${a.address_type}: ${a.address_line1 || a.building_name || ''}, ${a.city || ''}` === val);
              if (address) {
                handleChange("primary_address_id", address.id);
                handleChange("primary_address_text", `${address.address_line1 || address.building_name || ''} ${address.city || ''}`);
              }
            } else {
              handleChange(activeAdvSearch, val);
            }
            closeSubModal();
          }}
          onClose={closeSubModal}
        />
      )}

      {/* Customize Form Modal */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Customer"
        defaultSections={DEFAULT_CUSTOMER_SECTIONS}
        onSave={() => fetchCustomerDetails()}
      />
    </div>
  );
}
