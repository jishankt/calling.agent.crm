import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import ReactDOM from "react-dom";
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import {
  X, User, Building2, Globe, Phone, Mail,
  Hash, CreditCard, Award, Briefcase, Shield,
  MapPin, Home, CheckCircle2, Zap, FileText,
  Upload, Calendar, AlertCircle, Trash2, Plus,
  Edit2, Save, Eye, Download, ChevronDown, ChevronUp,
  SlidersHorizontal, Settings, MoreVertical, Check,
  ChevronLeft, ChevronRight, ExternalLink, Info
} from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { isMatchingSection, toSnake } from "../../utils/metaEngine";

import NewSourcePage from "../subModals/NewSourcePage";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CountryCreateForm from "../country/CountryCreateForm";
import GlobalAddressSection from '../common/GlobalAddressSection';
import SearchableSelect from '../common/SearchableSelect';
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { usePermissions } from "../../hooks/usePermissions";
import AddSalutation from "../subModals/AddSalutation";
import NewGenderPage from "../subModals/NewGenderPage";
import CustomerGroupModal from "../customer/CustomerGroupModal";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import CampaignModal from "../campaign/CampaignModal";
import AddressModal from "../addressList/AddressModal";
import CreateContact from "../contact/CreateContact";

import PaymentTermsTemplateModal from "../modeOfPayment/PaymentTermsTemplateModal";
import SalesStageModal from "../salesStage/SalesStageModal";
import PriceListModal from "../priceList/PriceListModal";

export const DEFAULT_CUSTOMER_SECTIONS = [
  {
    key: "sec-1",
    label: "Organization",
    columns: 2,
    fields: [
      { fieldname: "customer_name", label: "Customer Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "customer_type", label: "Customer Type", fieldtype: "Select", required: true, read_only: false, options: "Individual\nCompany\nPartnership" },
      { fieldname: "customer_group", label: "Customer Group", fieldtype: "Link", required: true, read_only: false, options: "Customer Group" },
      { fieldname: "territory", label: "Territory", fieldtype: "Link", required: true, read_only: false, options: "Territory" },
      { fieldname: "customer_since", label: "Customer Since", fieldtype: "Date", required: false, read_only: false }
    ]
  },
  {
    key: "sec-2-addr",
    label: "Address",
    columns: 2,
    fields: [
      { fieldname: "customer_primary_address", label: "Customer Primary Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "primary_address", label: "Primary Address Summary", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "primary_address_country", label: "Country", fieldtype: "Link", required: false, read_only: false, options: "Country" }
    ]
  },
  {
    key: "sec-2-contact",
    label: "Contact",
    columns: 2,
    fields: [
      { fieldname: "customer_primary_contact", label: "Customer Primary Contact", fieldtype: "Link", required: false, read_only: false, options: "Contact" },
      { fieldname: "primary_contact_number", label: "Primary Contact Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "salutation", label: "Salutation", fieldtype: "Link", required: false, read_only: false, options: "Salutation" },
      { fieldname: "gender", label: "Gender", fieldtype: "Link", required: false, read_only: false, options: "Gender" }
    ]
  },
  {
    key: "sec-4",
    label: "Tax & Legal",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Link", required: false, read_only: false, options: "Tax Category" },
      { fieldname: "tax_registration_no", label: "Tax Registration No / TRN", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "trade_license_no", label: "Trade License No", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "trade_license_issued", label: "Trade License Issued", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "trade_license_expiry", label: "Trade License Expiry", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "is_tax_payer", label: "Tax Registered", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "sec-5",
    label: "Financial",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: false, read_only: false, options: "Price List" },
      { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "credit_limit", label: "Credit Limit", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "bank_accounts", label: "Bank Accounts", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "sec-6",
    label: "CRM & Sales",
    columns: 2,
    fields: [
      { fieldname: "lead_source", label: "Lead Source", fieldtype: "Link", required: false, read_only: false, options: "Lead Source" },
      { fieldname: "sales_stage", label: "Sales Stage", fieldtype: "Link", required: false, read_only: false, options: "Sales Stage" },
      { fieldname: "sales_person", label: "Sales Person", fieldtype: "Link", required: false, read_only: false, options: "Sales Person" },
      { fieldname: "account_manager", label: "Account Manager", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "campaign", label: "Campaign", fieldtype: "Link", required: false, read_only: false, options: "Campaign" },
      { fieldname: "annual_revenue", label: "Annual Revenue", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "employee_count", label: "Employee Count", fieldtype: "Int", required: false, read_only: false }
    ]
  },
  {
    key: "sec-7",
    label: "Documents & KYC",
    columns: 1,
    fields: [
      { fieldname: "documents", label: "Documents & KYC Verification", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "sec-8",
    label: "Internal Controls",
    columns: 2,
    fields: [
      { fieldname: "disabled", label: "Account Status", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_frozen", label: "Freeze Control", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_internal_customer", label: "Customer Classification", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "freeze_reason", label: "Freeze Reason", fieldtype: "Small Text", required: false, read_only: false },
      { fieldname: "notes", label: "Internal Notes", fieldtype: "Small Text", required: false, read_only: false }
    ]
  }
];

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  /* ── ROOT SCOPE DESIGN TOKENS (Light + Dark Support) ── */
  .clp-page, .customer-modal-overlay, .customer-modal {
    /* Default: Light Theme */
    --clp-bg: #F8FAFC;
    --clp-header-bg: #FFFFFF;
    --clp-card-bg: #FFFFFF;
    --clp-card-header-bg: #FFFFFF;
    --clp-card-hover: #F8FAFC;
    --clp-card-subtle: #F1F5F9;
    --clp-border: #E2E8F0;
    --clp-border-subtle: #F1F5F9;
    --clp-border-focus: #2563EB;
    --clp-input-bg: #FFFFFF;
    --clp-input-border: #CBD5E1;
    --clp-input-hover: #94A3B8;
    --clp-input-focus-ring: rgba(37, 99, 235, 0.18);
    --clp-text-primary: #0F172A;
    --clp-text-secondary: #475569;
    --clp-text-muted: #94A3B8;
    --clp-primary: #2563EB;
    --clp-primary-hover: #1D4ED8;
    --clp-primary-tint: #EFF6FF;
    --clp-primary-tint-hover: #DBEAFE;
    --clp-primary-glow: rgba(37, 99, 235, 0.25);
    --clp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
    --clp-card-elevated-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.06), 0 8px 10px -6px rgba(15, 23, 42, 0.04);
    --clp-stepper-bg: #FFFFFF;
    --clp-stepper-border: #E2E8F0;
    --clp-stepper-item-bg: #F8FAFC;
    --clp-stepper-item-active-bg: #EFF6FF;
    --clp-btn-ghost-bg: #F1F5F9;
    --clp-btn-ghost-text: #334155;
    --clp-btn-ghost-hover: #E2E8F0;
    --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  /* ── DARK THEME OVERRIDES (Emerald green strictly preserved) ── */
  html[data-theme="dark"] .clp-page,
  [data-theme="dark"] .clp-page,
  html[data-theme="dark"] .customer-modal-overlay,
  [data-theme="dark"] .customer-modal-overlay,
  html[data-theme="dark"] .customer-modal,
  [data-theme="dark"] .customer-modal {
    --clp-bg: #0B1118;
    --clp-header-bg: #0D141D;
    --clp-card-bg: #111A24;
    --clp-card-header-bg: #111A24;
    --clp-card-hover: #151F2B;
    --clp-card-subtle: #151F2B;
    --clp-border: #263445;
    --clp-border-subtle: #1E293B;
    --clp-border-focus: #00A878;
    --clp-input-bg: #0D151F;
    --clp-input-border: #2A3B4E;
    --clp-input-hover: #3E546E;
    --clp-input-focus-ring: rgba(0, 168, 120, 0.22);
    --clp-text-primary: #F1F5F9;
    --clp-text-secondary: #94A3B8;
    --clp-text-muted: #64748B;
    --clp-primary: #00A878;
    --clp-primary-hover: #008F66;
    --clp-primary-tint: rgba(0, 168, 120, 0.12);
    --clp-primary-tint-hover: rgba(0, 168, 120, 0.20);
    --clp-primary-glow: rgba(0, 168, 120, 0.30);
    --clp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    --clp-card-elevated-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.35);
    --clp-stepper-bg: #0D141D;
    --clp-stepper-border: #263445;
    --clp-stepper-item-bg: #111A24;
    --clp-stepper-item-active-bg: rgba(0, 168, 120, 0.14);
    --clp-btn-ghost-bg: #182330;
    --clp-btn-ghost-text: #CBD5E1;
    --clp-btn-ghost-hover: #223042;
  }

  .customer-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100vw;
    height: 100vh;
    background: var(--clp-bg);
    display: flex;
    flex-direction: column;
    z-index: 1000;
    overflow-x: hidden;
    overflow-y: auto;
  }

  .customer-modal-overlay.is-page {
    position: relative;
    width: 100%;
    min-height: 100vh;
    z-index: 1;
  }

  .clp-page, .customer-modal.clp-page {
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    box-sizing: border-box;
  }

  /* ── STICKY TOP HEADER ── */
  .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--clp-header-bg);
    border-bottom: 1px solid var(--clp-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* Proportional Uiverse Go Back Button */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 9px;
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
  }
  .uiverse-back-btn:hover {
    border-color: var(--clp-primary);
    box-shadow: 0 3px 10px var(--clp-primary-glow);
  }
  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: var(--clp-primary);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 5px;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
  }
  .uiverse-back-btn:hover .green-box {
    width: calc(100% - 6px);
    background: var(--clp-primary);
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 13px;
    height: 13px;
    fill: #ffffff;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .clp-title {
    font-family: 'Sora', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary);
    margin: 0;
    white-space: nowrap;
  }

  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 9px;
    border-radius: 9999px;
    font-size: 10.5px;
    font-weight: 600;
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-text-secondary);
    border: 1px solid var(--clp-border);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #F59E0B;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .clp-btn {
    height: 32px;
    padding: 0 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    border: 1px solid transparent;
    transition: all 0.15s;
    font-family: inherit;
    box-sizing: border-box;
  }
  .clp-btn-ghost {
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-btn-ghost-text);
    border-color: var(--clp-border);
  }
  .clp-btn-ghost:hover {
    background: var(--clp-btn-ghost-hover);
    color: var(--clp-text-primary);
  }

  /* 3D Primary Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 100em;
    background-color: rgba(0, 0, 0, 0.75);
    box-shadow:
      -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25),
      0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .primary-btn-3d::after {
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
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    will-change: box-shadow;
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1),
      0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5),
      0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d .button-inner {
    padding: 0 16px;
    height: 32px;
    border-radius: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .primary-btn-3d .button-inner span {
    font-size: 12.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .save-text-desktop {
    display: inline !important;
  }
  .save-text-mobile {
    display: none !important;
  }

  .clp-more-menu-btn {
    width: 32px;
    height: 32px;
    border-radius: 7px;
    background: transparent;
    border: 1px solid var(--clp-border);
    color: var(--clp-text-secondary);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s;
  }
  .clp-more-menu-btn:hover {
    background: var(--clp-card-hover);
    color: var(--clp-text-primary);
  }

  .clp-more-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    right: 0;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.15);
    z-index: 100;
    min-width: 160px;
    padding: 4px 0;
  }

  .clp-more-dropdown-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    font-size: 12.5px;
    color: var(--clp-text-primary);
    cursor: pointer;
    transition: background 0.12s;
  }
  .clp-more-dropdown-item:hover {
    background: var(--clp-card-hover);
    color: var(--clp-primary);
  }

  .cfm-close-icon-btn {
    width: 32px;
    height: 32px;
    border-radius: 7px;
    background: transparent;
    border: none;
    cursor: pointer;
    color: var(--clp-text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }
  .cfm-close-icon-btn:hover {
    background: var(--clp-card-hover);
    color: var(--clp-text-primary);
  }

  /* ── STEPPER BAR (Styled like Quotation) ── */
  .clp-stepper-bar {
    width: 100%;
    max-width: 100%;
    background: transparent;
    padding: 6px 8px 8px 8px;
    display: flex;
    align-items: center;
    gap: 10px;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar {
    display: none;
  }

  .clp-step-item, .clp-stepper-item {
    flex: 1 1 0;
    min-width: 120px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 10px;
    background: #FFFFFF;
    border: 1px solid var(--clp-border, #E2E8F0);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box;
    flex-shrink: 0;
  }
  [data-theme="dark"] .clp-step-item,
  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-stepper-item,
  html[data-theme="dark"] .clp-stepper-item {
    background: var(--clp-card-bg, #111A24);
    border-color: var(--clp-border, #263445);
  }
  .clp-step-item:hover, .clp-stepper-item:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
    box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06);
  }
  .clp-step-item.active, .clp-stepper-item.active {
    background: #eff6ff;
    border-color: #93c5fd;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15);
  }
  [data-theme="dark"] .clp-step-item.active,
  html[data-theme="dark"] .clp-step-item.active,
  [data-theme="dark"] .clp-stepper-item.active,
  html[data-theme="dark"] .clp-stepper-item.active {
    background: linear-gradient(rgba(0, 168, 120, 0.18), rgba(0, 168, 120, 0.18)), var(--clp-card-bg, #111A24);
    border-color: #00A878;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.25);
  }
  .clp-step-item.completed, .clp-stepper-item.completed {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  .clp-step-item.completed.active, .clp-stepper-item.completed.active {
    background: #eff6ff;
    border-color: #93c5fd;
  }
  [data-theme="dark"] .clp-step-item.completed,
  html[data-theme="dark"] .clp-step-item.completed,
  [data-theme="dark"] .clp-stepper-item.completed,
  html[data-theme="dark"] .clp-stepper-item.completed {
    background: var(--clp-card-bg);
    border-color: var(--clp-border);
  }
  [data-theme="dark"] .clp-step-item.completed.active,
  html[data-theme="dark"] .clp-step-item.completed.active,
  [data-theme="dark"] .clp-stepper-item.completed.active,
  html[data-theme="dark"] .clp-stepper-item.completed.active {
    background: linear-gradient(rgba(0, 168, 120, 0.14), rgba(0, 168, 120, 0.14)), var(--clp-card-bg);
    border-color: #00A878;
  }

  .clp-step-badge, .clp-stepper-dot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.2s ease;
  }
  [data-theme="dark"] .clp-step-badge,
  html[data-theme="dark"] .clp-step-badge,
  [data-theme="dark"] .clp-stepper-dot,
  html[data-theme="dark"] .clp-stepper-dot {
    background: #1e293b;
    color: #94a3b8;
  }
  .clp-step-item.active .clp-step-badge,
  .clp-step-item.completed .clp-step-badge,
  .clp-stepper-item.active .clp-stepper-dot,
  .clp-stepper-item.completed .clp-stepper-dot {
    background: #2563eb;
    color: #FFFFFF;
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-badge,
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] .clp-step-item.completed .clp-step-badge,
  html[data-theme="dark"] .clp-step-item.completed .clp-step-badge,
  [data-theme="dark"] .clp-stepper-item.active .clp-stepper-dot,
  html[data-theme="dark"] .clp-stepper-item.active .clp-stepper-dot,
  [data-theme="dark"] .clp-stepper-item.completed .clp-stepper-dot,
  html[data-theme="dark"] .clp-stepper-item.completed .clp-stepper-dot {
    background: #00A878;
    color: #FFFFFF;
  }

  .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .clp-step-title, .clp-stepper-label {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary, #0F172A);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-step-item.active .clp-step-title,
  .clp-stepper-item.active .clp-stepper-label {
    color: #1d4ed8;
    font-weight: 700;
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-title,
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-stepper-item.active .clp-stepper-label,
  html[data-theme="dark"] .clp-stepper-item.active .clp-stepper-label {
    color: #34d399;
  }

  /* Section Number Badge (01, 02 style matching Screenshot 1) */
  .clp-section-number-badge,
  .customer-card-number {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff !important;
    color: #2563eb !important;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0;
  }
  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .customer-card-number,
  html[data-theme="dark"] .customer-card-number {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
    border: 1px solid rgba(0, 168, 120, 0.3) !important;
  }

  /* Section Footer Navigation */
  .clp-section-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 14px;
    margin-top: 20px;
    border-top: 1px solid var(--clp-border-subtle, #E2E8F0);
    background: transparent;
    box-sizing: border-box;
    gap: 10px;
    width: 100%;
  }
  .clp-section-footer .clp-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 34px;
    padding: 0 16px;
    font-size: 12.5px;
    font-weight: 600;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  /* Previous Button (matches Next button: Full Solid Blue in Light Theme, Full Solid Green in Dark Theme) */
  .clp-section-footer .clp-btn-ghost {
    background: #2563EB;
    border: 1px solid #2563EB;
    color: #FFFFFF;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
    font-weight: 600;
  }
  .clp-section-footer .clp-btn-ghost:hover {
    background: #1D4ED8;
    border-color: #1D4ED8;
    color: #FFFFFF;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
  }
  [data-theme="dark"] .clp-section-footer .clp-btn-ghost,
  html[data-theme="dark"] .clp-section-footer .clp-btn-ghost {
    background: #00A878;
    border: 1px solid #00A878;
    color: #FFFFFF;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.3);
    font-weight: 600;
  }
  [data-theme="dark"] .clp-section-footer .clp-btn-ghost:hover,
  html[data-theme="dark"] .clp-section-footer .clp-btn-ghost:hover {
    background: #008F66;
    border-color: #008F66;
    color: #FFFFFF;
    box-shadow: 0 4px 12px rgba(0, 168, 120, 0.4);
  }

  /* Next / Submit Button (Primary) - Blue in Light Theme, Green in Dark Theme */
  .clp-section-footer .clp-btn-primary {
    background: #2563EB;
    border: 1px solid #2563EB;
    color: #FFFFFF;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
  }
  .clp-section-footer .clp-btn-primary:hover:not(:disabled) {
    background: #1D4ED8;
    border-color: #1D4ED8;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
  }
  [data-theme="dark"] .clp-section-footer .clp-btn-primary,
  html[data-theme="dark"] .clp-section-footer .clp-btn-primary {
    background: #00A878;
    border: 1px solid #00A878;
    color: #FFFFFF;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.3);
  }
  [data-theme="dark"] .clp-section-footer .clp-btn-primary:hover:not(:disabled),
  html[data-theme="dark"] .clp-section-footer .clp-btn-primary:hover:not(:disabled) {
    background: #008F66;
    border-color: #008F66;
    box-shadow: 0 4px 12px rgba(0, 168, 120, 0.4);
  }
  .clp-section-footer .clp-btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  /* ── MAIN WORKSPACE ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 24px 32px;
    background: var(--clp-bg);
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }
  .clp-workspace::-webkit-scrollbar {
    width: 6px;
  }
  .clp-workspace::-webkit-scrollbar-thumb {
    background: var(--clp-input-border);
    border-radius: 10px;
  }

  .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
    min-width: 0;
    overflow: visible;
  }

  /* ── CARDS ── */
  .clp-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    box-shadow: var(--clp-card-shadow);
    overflow: visible;
    position: relative;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 20px;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-card-header-bg);
    cursor: pointer;
    user-select: none;
    border-top-left-radius: 12px;
    border-top-right-radius: 12px;
  }
  .clp-card-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .clp-card-badge {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--clp-primary);
    color: #fff;
    font-size: 11.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .clp-card-title {
    font-family: 'Inter', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: var(--clp-text-primary);
    letter-spacing: -0.01em;
  }
  .clp-card-subtitle {
    font-family: 'Inter', sans-serif;
    font-size: 11px;
    color: var(--clp-text-muted, #64748b);
    font-weight: 400;
    margin-top: 1px;
  }
  .clp-card-toggle-btn {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--clp-text-muted);
    cursor: pointer;
    transition: all 0.15s;
  }
  .clp-card-toggle-btn:hover {
    background: var(--clp-card-hover);
    color: var(--clp-text-primary);
  }

  .clp-card-body {
    padding: 13px 18px;
    overflow: visible;
  }
  .clp-card-body.collapsed {
    display: none;
  }

  /* ── 2-COLUMN FORM GRID ── */
  .clp-form-grid-2 {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 12px 16px !important;
    width: 100%;
    box-sizing: border-box;
    overflow: visible;
  }
  .clp-grid-full {
    grid-column: 1 / -1;
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 3px;
    position: relative;
    width: 100%;
    box-sizing: border-box;
    overflow: visible;
  }

  .clp-label,
  .customer-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    text-transform: none !important;
    letter-spacing: normal !important;
    display: flex;
    align-items: center;
    justify-content: flex-start !important;
    gap: 3px;
    font-family: 'Inter', sans-serif;
  }
  .clp-required {
    color: #ef4444;
    font-weight: 700;
    margin-left: 2px;
  }
  /* Suppress duplicate mandatory asterisks from global or inherited CSS ::after */
  .clp-page .customer-label-required::after,
  .customer-modal .customer-label-required::after,
  .clp-label::after,
  .customer-label::after {
    content: none !important;
  }

  .clp-input, .clp-select, .customer-input, .customer-select, .so-select {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 12.5px;
    font-family: 'Inter', sans-serif;
    color: var(--clp-text-primary);
    background: var(--clp-input-bg);
    border: 1px solid var(--clp-input-border);
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-input:focus, .clp-select:focus, .customer-input:focus, .customer-select:focus, .so-select:focus, .clp-textarea:focus, .customer-textarea:focus {
    border-color: var(--clp-border-focus);
    box-shadow: 0 0 0 2px var(--clp-input-focus-ring);
  }

  .clp-select {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 34px;
    cursor: pointer;
  }

  .clp-textarea {
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-family: inherit;
    color: var(--clp-text-primary);
    background: var(--clp-input-bg);
    border: 1px solid var(--clp-input-border);
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    min-height: 72px;
    resize: vertical;
    box-sizing: border-box;
  }

  /* ── DEDICATED TOGGLE SWITCHES (MATCHING STOCK SETTINGS) ── */
  .cm-switch-wrapper {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 6px;
    user-select: none;
  }
  .cm-switch-control-wrap {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    user-select: none;
    flex-shrink: 0;
  }
  .cm-switch-state-label {
    font-size: 11px;
    font-weight: 500;
    color: #94a3b8;
    transition: color 0.2s ease, font-weight 0.2s ease;
    cursor: pointer;
    letter-spacing: -0.2px;
  }
  .cm-switch-state-label.is-active {
    color: #1e293b;
    font-weight: 600;
  }
  .cm-switch-btn {
    position: relative;
    display: inline-block;
    cursor: pointer;
    margin: 0;
    padding: 0;
    line-height: 0;
  }
  .cm-switch-input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }
  .cm-switch-track {
    display: block;
    width: 38px;
    height: 20px;
    background: #e2e8f0;
    border: 1.2px solid #cbd5e1;
    border-radius: 6px;
    position: relative;
    cursor: pointer;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);
    box-sizing: border-box;
  }
  .cm-switch-input:checked + .cm-switch-track {
    background: #16a34a;
    border-color: #15803d;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
  }
  .cm-switch-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    transition: opacity 0.18s ease, transform 0.18s ease;
  }
  .cm-switch-icon-check {
    left: 4.5px;
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .cm-switch-icon-cross {
    right: 4.5px;
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .cm-switch-input:checked + .cm-switch-track .cm-switch-icon-check {
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .cm-switch-input:checked + .cm-switch-track .cm-switch-icon-cross {
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .cm-switch-thumb {
    position: absolute;
    top: 1px;
    left: 1.5px;
    width: 16px;
    height: 16px;
    background: #ffffff;
    border-radius: 4.5px;
    box-shadow: 0 1px 2px rgba(0,0,0,0.18), 0 0.5px 1px rgba(0,0,0,0.08);
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }
  .cm-switch-input:checked + .cm-switch-track .cm-switch-thumb {
    transform: translateX(17.5px);
  }
  .cm-switch-grip {
    display: flex;
    align-items: center;
    gap: 1.5px;
    pointer-events: none;
  }
  .cm-switch-grip span {
    display: block;
    width: 1.2px;
    height: 7.5px;
    background: #cbd5e1;
    border-radius: 1px;
    transition: background 0.2s ease;
  }
  /* Dark mode overrides for dedicated switches */
  html[data-theme="dark"] .cm-switch-state-label, [data-theme="dark"] .cm-switch-state-label { color: #64748B; }
  html[data-theme="dark"] .cm-switch-state-label.is-active, [data-theme="dark"] .cm-switch-state-label.is-active { color: #F1F5F9; }
  html[data-theme="dark"] .cm-switch-track, [data-theme="dark"] .cm-switch-track { background: #1E293B; border-color: #334155; box-shadow: inset 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .cm-switch-input:checked + .cm-switch-track, [data-theme="dark"] .cm-switch-input:checked + .cm-switch-track { background: #16a34a; border-color: #22c55e; box-shadow: 0 0 8px rgba(34, 197, 94, 0.4); }
  html[data-theme="dark"] .cm-switch-thumb, [data-theme="dark"] .cm-switch-thumb { background: #F8FAFC; box-shadow: 0 1px 3px rgba(0,0,0,0.5); }
  html[data-theme="dark"] .cm-switch-grip span, [data-theme="dark"] .cm-switch-grip span { background: #94A3B8; }
  html[data-theme="dark"] .cm-switch-icon-cross svg, [data-theme="dark"] .cm-switch-icon-cross svg { stroke: #94A3B8; }

  /* ── CHILD TABLES ── */
  .child-table-container {
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    background: var(--clp-card-bg);
    margin-top: 8px;
  }
  .child-table {
    width: 100%;
    border-collapse: collapse;
  }
  .child-table th {
    padding: 9px 12px;
    background: var(--clp-card-subtle);
    color: var(--clp-text-secondary);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--clp-border);
    text-align: left;
  }
  .child-table td {
    padding: 9px 12px;
    font-size: 12.5px;
    color: var(--clp-text-primary);
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .child-table tr:last-child td {
    border-bottom: none;
  }
  .child-table-actions {
    display: flex;
    gap: 6px;
  }
  .child-btn {
    padding: 3px 6px;
    border-radius: 5px;
    border: none;
    background: transparent;
    cursor: pointer;
    color: var(--clp-text-muted);
    transition: all 0.15s;
  }
  .child-btn:hover {
    background: var(--clp-card-hover);
    color: var(--clp-primary);
  }
  .child-btn-delete:hover {
    background: #fef2f2;
    color: #ef4444;
  }

  .add-row-btn {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px dashed var(--clp-primary);
    color: var(--clp-primary);
    background: var(--clp-primary-tint);
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: all 0.15s;
    margin-top: 10px;
  }
  .add-row-btn:hover {
    background: var(--clp-primary-tint-hover);
  }

  /* ── STICKY BOTTOM FOOTER ── */
  .clp-footer {
    min-height: 52px;
    height: 52px;
    background: var(--clp-header-bg);
    border-top: 1px solid var(--clp-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-footer-hint {
    font-size: 12px;
    color: var(--clp-text-muted);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .clp-footer-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  /* ── ERROR BANNER ── */
  .error-banner {
    background: #fef2f2;
    color: #991b1b;
    padding: 10px 14px;
    border-radius: 8px;
    border-left: 4px solid #ef4444;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    backdrop-filter: blur(4px);
  }

  /* ── RESPONSIVE MEDIA QUERIES ── */
  @media (max-width: 1024px) {
    .clp-header {
      padding: 0 16px;
    }
    .clp-stepper-bar {
      padding: 6px 8px 8px 8px;
    }
    .clp-workspace {
      padding: 16px;
    }
    .clp-form-grid-2 {
      gap: 12px 16px;
    }
    .clp-footer {
      padding: 0 16px;
    }
  }

  @media (max-width: 768px) {
    .clp-header {
      height: 48px;
      padding: 0 10px;
      gap: 8px;
    }
    .clp-header-left {
      gap: 8px;
      min-width: 0;
      flex: 1 1 auto;
      overflow: hidden;
    }
    .clp-title-row {
      gap: 6px;
      min-width: 0;
    }
    .clp-title {
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .clp-status-pill {
      font-size: 10px;
      padding: 1px 6px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .clp-header-actions {
      gap: 6px;
      flex-shrink: 0;
    }
    .clp-header-actions .clp-desktop-only {
      display: none !important;
    }
    .save-text-desktop {
      display: none !important;
    }
    .save-text-mobile {
      display: inline !important;
    }
    .uiverse-back-btn {
      width: 32px !important;
      padding-right: 0 !important;
      justify-content: center !important;
    }
    .uiverse-back-btn .btn-label {
      display: none !important;
    }
    .uiverse-back-btn:hover .green-box {
      width: 24px !important;
    }

    /* Horizontal scrollable full-label stepper chips without clipping or truncated text */
    .clp-stepper-bar {
      padding: 6px 8px 8px 8px;
      height: auto;
      min-height: 40px;
      gap: 8px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      display: flex;
      flex-wrap: nowrap;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none;
    }
    .clp-step-item, .clp-stepper-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      width: auto !important;
      padding: 6px 12px !important;
      gap: 6px !important;
      border-radius: 8px !important;
    }
    .clp-step-info {
      overflow: visible !important;
      min-width: 0 !important;
    }
    .clp-step-title, .clp-stepper-label {
      font-size: 12px !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
    }
    .clp-step-badge, .clp-stepper-dot {
      width: 20px !important;
      height: 20px !important;
      font-size: 10.5px !important;
    }

    .clp-workspace {
      padding: 10px 8px;
    }
    .clp-card {
      border-radius: 8px;
      margin-bottom: 10px;
    }
    .clp-card-header {
      padding: 10px 12px;
    }
    .clp-card-body {
      padding: 12px 10px;
    }
    .clp-card-title {
      font-size: 13.5px;
    }
    .clp-card-subtitle {
      font-size: 11px;
    }

    /* Small Screen Input Fields - Compact, sleek & refined */
    .clp-input,
    .customer-input,
    .clp-select,
    .customer-select,
    .so-select,
    .so-input {
      height: 33px !important;
      min-height: 33px !important;
      padding: 0 10px !important;
      border-radius: 6px !important;
      font-size: 12px !important;
      line-height: 31px !important;
    }
    .clp-input::placeholder,
    .customer-input::placeholder,
    .so-select::placeholder,
    .so-input::placeholder,
    .clp-textarea::placeholder,
    .customer-textarea::placeholder {
      font-size: 11.5px !important;
      color: var(--clp-text-muted, #94a3b8) !important;
    }
    .clp-select,
    .customer-select {
      background-position: right 8px center !important;
      padding-right: 28px !important;
      background-size: 12px !important;
    }
    .clp-textarea,
    .customer-textarea {
      font-size: 12px !important;
      padding: 6px 10px !important;
      min-height: 56px !important;
      border-radius: 6px !important;
    }
    input[type="date"].clp-input,
    input[type="date"].customer-input {
      font-size: 11.5px !important;
      padding: 0 8px !important;
    }

    /* Small Screen Labels - Crisp, clean and well-proportioned */
    .clp-label,
    .customer-label {
      font-size: 10.5px !important;
      font-weight: 600 !important;
      letter-spacing: 0.35px !important;
      color: var(--clp-text-secondary, #475569) !important;
      gap: 3px !important;
      margin-bottom: 1px !important;
    }
    .clp-required {
      font-size: 11px !important;
      margin-left: 1px !important;
    }

    /* Small Screen Form group & grid spacing - Tighter and more unified */
    .clp-form-group,
    .customer-group {
      gap: 3px !important;
    }
    .clp-form-grid-2,
    .customer-grid {
      grid-template-columns: 1fr !important;
      gap: 10px !important;
    }
    .clp-grid-full {
      grid-column: 1 / -1;
    }
    .child-table-container {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }

    /* Helper and hint texts inside cards on mobile */
    .card-hint,
    .customer-card-body p,
    .clp-card-body p,
    .clp-section-body p {
      font-size: 11.5px !important;
      line-height: 1.35 !important;
      margin-bottom: 8px !important;
    }

    /* Section footer navigation buttons on mobile */
    .clp-section-footer {
      padding-top: 12px;
      margin-top: 14px;
      gap: 8px;
    }
    .clp-section-footer .clp-btn {
      flex: 1 1 0;
      height: 35px !important;
      min-height: 35px !important;
      font-size: 12.5px !important;
      padding: 0 12px !important;
      border-radius: 6px !important;
    }

    .clp-footer {
      height: 50px;
      padding: 0 10px;
    }
    .clp-footer-hint {
      display: none;
    }
    .clp-footer-actions {
      width: 100%;
      display: flex;
      justify-content: flex-end;
      gap: 6px;
    }
    .primary-btn-3d .button-inner {
      padding: 0 12px;
      height: 32px;
    }
    .primary-btn-3d .button-inner span {
      font-size: 12px;
    }
  }

  @media (max-width: 420px) {
    .clp-header {
      padding: 0 6px;
      gap: 4px;
    }
    .clp-header-left {
      gap: 6px;
    }
    .clp-title {
      font-size: 13.5px;
    }
    .clp-status-pill {
      display: none;
    }
  }
`;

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
              className="customer-input clp-input"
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
            <button onClick={onClose} className="add-form-btn add-form-btn-secondary">Cancel</button>
            <button onClick={onClose} className="add-form-btn add-form-btn-primary">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Section component for collapsible sections
function CollapsibleSection({ id, number, title, subtitle, badge, children, defaultExpanded = true, footer }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="clp-card customer-card" id={id}>
      <div className="clp-card-header customer-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="clp-card-header-left customer-card-header-left">
          {number && (
            <div className="clp-section-number-badge customer-card-number">
              {String(number).padStart(2, '0')}
            </div>
          )}
          <div>
            <div className="clp-card-title customer-card-title">{title}</div>
            {subtitle && <div className="clp-card-subtitle">{subtitle}</div>}
          </div>
          {badge && <span className="clp-card-badge customer-card-badge" style={{ borderRadius: '20px', padding: '2px 8px', width: 'auto', height: 'auto', fontSize: '11px' }}>{badge}</span>}
        </div>
        <button type="button" className="clp-card-toggle-btn" aria-label="Toggle section">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>
      <div className={`clp-card-body customer-card-body ${expanded ? '' : 'collapsed'}`}>
        {children}
        {footer}
      </div>
    </div>
  );
}

function CustomerSwitch({
  checked = false,
  onChange,
  activeText = "Active",
  inactiveText = "Inactive",
  disabled = false,
  name
}) {
  const isChecked = Boolean(checked);
  return (
    <div className="cm-switch-control-wrap" style={{ opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? 'none' : 'auto', marginTop: '6px' }}>
      <span
        className={`cm-switch-state-label ${isChecked ? 'is-active' : ''}`}
        onClick={() => !disabled && !isChecked && onChange?.(true)}
      >
        {activeText}
      </span>
      <label className="cm-switch-btn" title={isChecked ? activeText : inactiveText}>
        <input
          type="checkbox"
          className="cm-switch-input"
          name={name}
          checked={isChecked}
          onChange={e => onChange?.(e.target.checked)}
          disabled={disabled}
        />
        <span className="cm-switch-track">
          <span className="cm-switch-icon cm-switch-icon-check" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
          <span className="cm-switch-icon cm-switch-icon-cross" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </span>
          <span className="cm-switch-thumb">
            <span className="cm-switch-grip">
              <span />
              <span />
              <span />
            </span>
          </span>
        </span>
      </label>
      <span
        className={`cm-switch-state-label ${!isChecked ? 'is-active' : ''}`}
        onClick={() => !disabled && isChecked && onChange?.(false)}
      >
        {inactiveText}
      </span>
    </div>
  );
}

import { getTaxRuleForCountry, validateTaxRegistrationNo } from "../../utils/taxRules";

export default function CustomerModal({ isOpen = true, onClose, onSuccess, initialData, editingCustomer, isPage = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  let prefillData = null;
  const prefillStr = sessionStorage.getItem('customerPrefillData');
  if (prefillStr && !editingCustomer) {
    try { prefillData = JSON.parse(prefillStr); } catch (e) { }
  }

  const initState = editingCustomer || initialData || location.state || prefillData || {};

  // Initialize URL Search Params for Modal State Management
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSubModal = searchParams.get('modal');
  const activeAdvSearch = searchParams.get('adv_search');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // State for showing inline add forms
  const [showAddContact, setShowAddContact] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [showAddDocument, setShowAddDocument] = useState(false);
  const [showAddBankAccount, setShowAddBankAccount] = useState(false);

  // Editing states for inline child tables
  const [editingContactIndex, setEditingContactIndex] = useState(null);
  const [editingContact, setEditingContact] = useState(null);

  const [editingAddressIndex, setEditingAddressIndex] = useState(null);
  const [editingAddress, setEditingAddress] = useState(null);

  const [editingBankIndex, setEditingBankIndex] = useState(null);
  const [editingBank, setEditingBank] = useState(null);

  const [editingDocIndex, setEditingDocIndex] = useState(null);
  const [editingDoc, setEditingDoc] = useState(null);
  const [genderIdMap, setGenderIdMap] = useState({});

  const [linkedContactsData, setLinkedContactsData] = useState(initState.contacts || []);
  const [linkedAddressesData, setLinkedAddressesData] = useState(initState.addresses || []);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const handleOpenCustomize = () => {
    setShowCustomizeModal(true);
  };
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);
  const [activeStep, setActiveStep] = useState('sec-1');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const activeEl = document.querySelector('.clp-step-item.active');
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeStep]);

  const handleStepClick = (id) => {
    setActiveStep(id);
    document.querySelector('.clp-workspace')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = handleStepClick;

  const customerCustom = useDocTypeCustomization("Customer", {
    isNew: !editingCustomer,
    custom_fields: initState?.custom_fields || initState?.customFields
  });
  const {
    getFieldProperty,
    isFieldHidden,
    isFieldRequired,
    isFieldReadOnly,
    getFieldOrder,
    validateForm,
    getFieldValue,
    setFieldValue,
    prepareCustomFieldsForSave,
    getSectionCustomFields,
    getCustomSections,
    getSectionGridProps,
    getSectionProperty
  } = customerCustom;

  const customSections = getCustomSections();
  const renderCustomFieldsForSection = (secKey, secLabel = null) => {
    let fields = [];
    if (customerCustom && typeof customerCustom.getSectionCustomFields === 'function') {
      fields = customerCustom.getSectionCustomFields(secKey);
      if ((!fields || fields.length === 0) && secLabel) {
        fields = customerCustom.getSectionCustomFields(secLabel);
      }
    }
    if ((!fields || fields.length === 0) && customerCustom?.customFields && customerCustom.customFields.length > 0) {
      fields = customerCustom.customFields.filter(f => {
        return isMatchingSection({ key: secKey, label: secLabel || secKey }, f.section);
      });
    }
    if (!fields || fields.length === 0) return null;

    const uniqueFields = [];
    const seenFns = new Set();
    fields.forEach(f => {
      const fn = String(f.fieldname || '').toLowerCase();
      if (!seenFns.has(fn)) {
        seenFns.add(fn);
        uniqueFields.push(f);
      }
    });

    return uniqueFields.map((cf, idx) => {
      const order = customerCustom && typeof customerCustom.getFieldOrder === 'function'
        ? customerCustom.getFieldOrder(cf.fieldname, cf.order || cf.section_order || (100 + idx))
        : (cf.order || cf.section_order || (100 + idx));
      return (
        <DynamicCustomField
          key={cf.fieldname}
          field={{ ...cf, order }}
          value={getFieldValue(cf.fieldname)}
          onChange={(val) => setFieldValue(cf.fieldname, val)}
          disabled={isFieldReadOnly(cf.fieldname)}
        />
      );
    });
  };

  const BASE_STEPS = useMemo(() => [
    { id: 'sec-1', key: 'sec-1', label: 'Organization', title: 'Organization' },
    { id: 'sec-2', key: 'sec-2', label: 'Address & Contact', title: 'Address & Contact' },
    { id: 'sec-4', key: 'sec-4', label: 'Tax & Legal', title: 'Tax & Legal' },
    { id: 'sec-5', key: 'sec-5', label: 'Financial', title: 'Financial' },
    { id: 'sec-6', key: 'sec-6', label: 'CRM & Sales', title: 'CRM & Sales' },
    { id: 'sec-7', key: 'sec-7', label: 'Documents & KYC', title: 'Documents & KYC' },
    { id: 'sec-8', key: 'sec-8', label: 'Internal Controls', title: 'Internal Controls' }
  ], []);

  const STEP_CONFIG = useMemo(() => {
    if (customerCustom && typeof customerCustom.getDynamicStepConfig === 'function') {
      const dynamicSteps = customerCustom.getDynamicStepConfig(BASE_STEPS, { includeReview: false });
      if (dynamicSteps && dynamicSteps.length > 0) {
        return dynamicSteps.map((s, idx) => ({
          id: s.id || s.key,
          key: s.key || s.id,
          label: s.label || s.title,
          number: idx + 1,
          num: String(idx + 1).padStart(2, '0'),
          is_custom: s.is_custom || false
        }));
      }
    }
    return BASE_STEPS.filter(s => !customerCustom?.isSectionHidden(s.id) && !customerCustom?.isSectionHidden(s.label)).map((s, idx) => ({
      ...s,
      number: idx + 1,
      num: String(idx + 1).padStart(2, '0')
    }));
  }, [customerCustom, customerCustom?.sections, customerCustom?.savedLayout, customerCustom?.metadata, BASE_STEPS]);

  // Keep activeStep aligned with visible steps
  useEffect(() => {
    if (STEP_CONFIG && STEP_CONFIG.length > 0) {
      const stepExists = STEP_CONFIG.some(s => s.id === activeStep || s.key === activeStep || ('custom-sec-' + s.key) === activeStep || ('custom-sec-' + s.id) === activeStep);
      if (!stepExists) {
        setActiveStep(STEP_CONFIG[0].id || STEP_CONFIG[0].key);
      }
    }
  }, [STEP_CONFIG, activeStep]);

  const handleNextStep = () => {
    const curIdx = STEP_CONFIG.findIndex(s => s.id === activeStep || s.key === activeStep || ('custom-sec-' + s.key) === activeStep || ('custom-sec-' + s.id) === activeStep);
    if (curIdx !== -1 && curIdx < STEP_CONFIG.length - 1) {
      setActiveStep(STEP_CONFIG[curIdx + 1].id || STEP_CONFIG[curIdx + 1].key);
      document.querySelector('.clp-workspace')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    const curIdx = STEP_CONFIG.findIndex(s => s.id === activeStep || s.key === activeStep || ('custom-sec-' + s.key) === activeStep || ('custom-sec-' + s.id) === activeStep);
    if (curIdx > 0) {
      setActiveStep(STEP_CONFIG[curIdx - 1].id || STEP_CONFIG[curIdx - 1].key);
      document.querySelector('.clp-workspace')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // URL Helper Functions
  const openSubModal = (modalName) => {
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
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('modal');
    newParams.delete('adv_search');
    // Using replace: true cleans the URL without leaving a broken forward-button path
    setSearchParams(newParams, { replace: true });
  };

  const handleMainClose = () => {
    // Wipe any saved state so it doesn't accidentally restore later
    sessionStorage.removeItem('customerModalFormData');
    sessionStorage.removeItem('customerModalIsOpen');
    sessionStorage.removeItem('navigatingFromCustomerModal');

    closeSubModal();
    if (typeof onClose === 'function') {
      onClose();
    } else if (location.state?.returnUrl) {
      navigate(location.state.returnUrl, { replace: true, state: location.state.returnState || {} });
    } else if (isPage) {
      navigate('/customers', { replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/customers', { replace: true });
    }
  };

  // Store full data objects for navigation
  const [territoriesData, setTerritoriesData] = useState([]);
  const [salutationsData, setSalutationsData] = useState([]);
  const [gendersData, setGendersData] = useState([]);
  const [countriesData, setCountriesData] = useState([]);
  const [currenciesData, setCurrenciesData] = useState([]);
  const [sourcesData, setSourcesData] = useState([]);
  const [campaignsData, setCampaignsData] = useState([]);
  const [salesStagesData, setSalesStagesData] = useState([]);
  const [customerGroupsData, setCustomerGroupsData] = useState([]);
  const [taxCategoriesData, setTaxCategoriesData] = useState([]);
  const [priceListsData, setPriceListsData] = useState([]);
  const [paymentTermsTemplatesData, setPaymentTermsTemplatesData] = useState([]);
  const [salesPersonsData, setSalesPersonsData] = useState([]);

  const companyCurrency = useCompanyCurrency();
  const { hasPermission, loaded: permissionsLoaded } = usePermissions();
  const canSubmitCustomer = permissionsLoaded && hasPermission("Customer", editingCustomer ? "write" : "create");

  // Main Form Data
  const [formData, setFormData] = useState({
    customer_name: initState.customer_name || "",
    customer_type: initState.customer_type || "Individual",
    customer_group: initState.customer_group || "",
    territory: initState.territory || "",
    salutation: initState.salutation || "",
    gender: initState.gender || "",
    customer_since: new Date().toISOString().split('T')[0],
    mobile_no: initState.mobile_no || "",
    email_id: initState.email_id || "",
    phone_no: initState.phone_no || "",
    whatsapp_no: initState.whatsapp_no || "",
    website: initState.website || "",
    addresses: initState.addresses || [],
    contacts: [],
    tax_registration_no: "",
    tax_category: "",
    trade_license_no: "",
    trade_license_expiry: "",
    currency: initState.default_currency || initState.currency || localStorage.getItem("company_currency") || "INR",
    credit_limit: "",
    payment_terms_template: "",
    price_list: "",
    auto_create_price_list: true,
    is_tax_payer: true,
    lead_source: initState.lead_source || "",
    sales_person: initState.sales_person || "",
    account_manager: "",
    campaign: initState.campaign || "",
    sales_stage: initState.sales_stage || "",
    customer_category: "",
    annual_revenue: initState.annual_revenue || "",
    employee_count: initState.employee_count || "",
    loyalty_program: "",
    loyalty_tier: "",
    primary_contact_id: null,
    primary_contact_name: "",
    primary_contact_number: initState.primary_contact_number || "",
    primary_address_id: initState.primary_address_id || null,
    primary_address_text: initState.primary_address_text || "",
    primary_address_country: initState.primary_address_country || initState.country || "",
    documents: [],
    bank_accounts: [],
    disabled: false,
    is_frozen: false,
    is_internal_customer: false,
    freeze_reason: "",
    notes: initState.notes || "",
    status: "",
    lead_id: initState.lead_id || null
  });

  const [currencyLocked, setCurrencyLocked] = useState(false);

  useEffect(() => {
    const custId = editingCustomer?.id || initialData?.id;
    if (custId) {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      fetch(`${API_BASE_URL}/customers/${custId}/has-transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.has_transactions === true) {
          setCurrencyLocked(true);
        }
      })
      .catch(e => console.error("Error checking customer transactions:", e));
    }
  }, [editingCustomer?.id, initialData?.id]);

  useEffect(() => {
    if (companyCurrency && (!formData.currency || formData.currency === "")) {
      setFormData(prev => ({ ...prev, currency: companyCurrency }));
    }
  }, [companyCurrency]);

  // Dropdown Options
  const [meta, setMeta] = useState({
    customer_groups: [],
    territories: [],
    customer_types: [],
    salutations: [],
    tax_categories: [],
    price_lists: [],
    payment_terms_templates: [],
    loyalty_programs: [],
    countries: [],
    lead_sources: [],
    sales_stages: [],
    customer_categories: [],
    document_types: [],
    currencies: [],
    genders: [],
    campaigns: []
  });

  // Temporary states for child table additions
  const [newAddress, setNewAddress] = useState({
    address_type: "Billing",
    building_name: "",
    street: "",
    area: "",
    city: "",
    state: "",
    country: "India",
    postal_code: "",
    is_primary_address: false,
    is_billing_address: false,
    is_shipping_address: false
  });

  const [newContact, setNewContact] = useState({
    salutation: "",
    first_name: "",
    last_name: "",
    designation: "",
    department: "",
    email_id: "",
    mobile_no: "",
    phone_no: "",
    is_primary_contact: false,
    is_billing_contact: false,
    is_technical_contact: false
  });

  const [newDocument, setNewDocument] = useState({
    document_type: "",
    document_number: "",
    issuing_authority: "",
    issue_date: "",
    expiry_date: "",
    attachment: null,
    verification_status: "Pending"
  });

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

  // Save modal state for external navigation (used for Campaigns)
  const saveModalState = () => {
    sessionStorage.setItem('customerModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('customerModalIsOpen', 'true');
    sessionStorage.setItem('navigatingFromCustomerModal', 'true');
  };

  // Fetch functions
  const fetchTerritories = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTerritoriesData(data);
        return data.map(t => t.territory_name);
      }
    } catch (err) {
      console.error("Failed to fetch territories:", err);
    }
    return ["All Territories", "North", "South", "East", "West", "International"];
  };

  // Fetch linked contacts
  const fetchLinkedContacts = async (token) => {
    setLoadingContacts(true);
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        let contacts = result.data || [];
        if (initState?.contacts?.length) {
          const existingIds = new Set(contacts.map(c => c.id));
          const newContacts = initState.contacts.filter(c => !existingIds.has(c.id));
          contacts = [...contacts, ...newContacts];
        }
        setLinkedContactsData(contacts);
      }
    } catch (err) {
      console.error("Failed to fetch contacts:", err);
    } finally {
      setLoadingContacts(false);
    }
  };

  const fetchLinkedAddresses = async (token) => {
    setLoadingAddresses(true);
    try {
      // If you are editing a customer, you likely have the customer code/name
      // Let's assume you have a way to know the 'customer_code' 
      // If you are creating a NEW customer, you might just want to see ALL addresses 
      // or address templates available for selection.

      // For now, try fetching with no filters to get all available addresses:
      const response = await fetch(`${API_BASE_URL}/addresses/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // Debug: see exactly what you get
        console.log("DEBUG: Addresses data received:", data);

        // If your API returns just the list, use data.
        // If it returns a paginated structure { data: [...] }, use data.data
        let addresses = Array.isArray(data) ? data : (data.data || []);

        // Use initState instead of initialData to ensure location.state is merged
        if (initState?.addresses?.length) {
          const existingIds = new Set(addresses.map(a => a.id));
          const newAddresses = initState.addresses.filter(a => !existingIds.has(a.id));
          addresses = [...addresses, ...newAddresses];
        }
        setLinkedAddressesData(addresses);
      }
    } catch (err) {
      console.error("Failed to fetch addresses:", err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const fetchPriceLists = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPriceListsData(data);
        return data.map(pl => pl.price_list_name);
      }
    } catch (err) {
      console.error("Failed to fetch price lists:", err);
    }
    return ["Standard", "Wholesale", "Retail", "Premium", "Export"];
  };



  const fetchPaymentTermsTemplates = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/payment-terms-templates?is_active=true`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPaymentTermsTemplatesData(data);
        return data.map(t => t.template_name);
      }
    } catch (err) {
      console.error("Failed to fetch payment terms templates:", err);
    }
    return [];
  };

  const fetchTaxCategories = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTaxCategoriesData(data);
        return data.map(tc => tc.title);
      }
    } catch (err) {
      console.error("Failed to fetch tax categories:", err);
    }
    return ["GST 5%", "GST 12%", "GST 18%", "GST 28%", "VAT 5%", "VAT 13%", "Income Tax", "Service Tax", "None"];
  };

  const fetchSalutations = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/salutations/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalutationsData(data);
        return data.map(s => s.name);
      }
    } catch (err) {
      console.error("Failed to fetch salutations:", err);
    }
    return ["Mr", "Mrs", "Ms", "Dr", "Prof", "Master", "Miss"];
  };

  const fetchGenders = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/genders/details`, { // Use the 'details' endpoint
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Store the full objects
        setGendersData(data);
        // Create the map
        const idMap = {};
        data.forEach(g => { idMap[g.name] = g.id; });
        setGenderIdMap(idMap);
        return data.map(g => g.name);
      }
    } catch (err) {
      console.error("Failed to fetch genders:", err);
    }
    return [];
  };

  const fetchCountries = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCountriesData(data);
        return data.map(c => c.country_name);
      }
    } catch (err) {
      console.error("Failed to fetch countries:", err);
    }
    return ["India", "United Arab Emirates", "United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "Japan", "Singapore"];
  };

  const fetchCurrencies = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCurrenciesData(data);
        return data.map(c => c.currency_name);
      }
    } catch (err) {
      console.error("Failed to fetch currencies:", err);
    }
    return ["INR", "USD", "EUR", "GBP", "AED", "SAR"];
  };

  const fetchSources = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSourcesData(data);
        return data;
      }
    } catch (err) {
      console.error("Failed to fetch sources:", err);
    }
    return ["Website", "Referral", "Walk-in", "Phone Call", "Email", "Social Media", "Campaign", "Exhibition"];
  };

  const fetchCampaigns = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCampaignsData(data);
        return data.map(c => c.campaign_name);
      }
    } catch (err) {
      console.error("Failed to fetch campaigns:", err);
    }
    return [];
  };

  const fetchSalesStages = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/sales-stages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalesStagesData(data);
        return data.map(s => s.name);
      }
    } catch (err) {
      console.error("Failed to fetch sales stages:", err);
    }
    return ["Lead", "Prospect", "Negotiation", "Converted", "Lost"];
  };

  const fetchCustomerGroups = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/customer-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCustomerGroupsData(data);
        return data.map(g => g.group_name);
      }
    } catch (err) {
      console.error("Failed to fetch customer groups:", err);
    }
    return ["Premium", "Regular", "Wholesale", "Government", "International"];
  };

  // Refresh functions
  const refreshSalutations = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/salutations/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalutationsData(data);
        setMeta(prev => ({ ...prev, salutations: data.map(s => s.name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshTaxCategories = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTaxCategoriesData(data);
        setMeta(prev => ({ ...prev, tax_categories: data.map(tc => tc.title) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshGenders = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/genders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setGendersData(data);
        setMeta(prev => ({ ...prev, genders: data }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshSources = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSourcesData(data);
        setMeta(prev => ({ ...prev, lead_sources: data }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshTerritories = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTerritoriesData(data);
        setMeta(prev => ({ ...prev, territories: data.map(t => t.territory_name) }));
      }
    } catch (err) { console.error(err); }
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
        setMeta(prev => ({ ...prev, currencies: data.map(c => c.currency_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshSalesStages = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/sales-stages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalesStagesData(data);
        setMeta(prev => ({ ...prev, sales_stages: data.map(s => s.name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshCampaigns = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCampaignsData(data);
        setMeta(prev => ({ ...prev, campaigns: data.map(c => c.campaign_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshPriceLists = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPriceListsData(data);
        setMeta(prev => ({ ...prev, price_lists: data.map(pl => pl.price_list_name) }));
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
        setMeta(prev => ({ ...prev, countries: data.map(c => c.country_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshPaymentTermsTemplates = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/payment-terms-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPaymentTermsTemplatesData(data);
        setMeta(prev => ({ ...prev, payment_terms_templates: data.map(t => t.template_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshCustomerGroups = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/customer-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomerGroupsData(data);
        setMeta(prev => ({ ...prev, customer_groups: data.map(g => g.group_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchSalesPersons = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/sales-persons/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalesPersonsData(data);
        return data.map(sp => sp.sales_person_name);
      }
    } catch (err) {
      console.error("Failed to fetch sales persons:", err);
    }
    return [];
  };

  const refreshSalesPersons = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/sales-persons/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalesPersonsData(data);
        setMeta(prev => ({ ...prev, sales_persons: data.map(sp => sp.sales_person_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchMeta = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');

      const [
        territories,
        salutations,
        genders,
        countries,
        currencies,
        sources,
        campaigns,
        salesStages,
        customerGroups,
        taxCategories,
        priceLists,
        paymentTermsTemplates,
        salesPersons
      ] = await Promise.all([
        fetchTerritories(token),
        fetchSalutations(token),
        fetchGenders(token),
        fetchCountries(token),
        fetchCurrencies(token),
        fetchSources(token),
        fetchCampaigns(token),
        fetchSalesStages(token),
        fetchCustomerGroups(token),
        fetchTaxCategories(token),
        fetchPriceLists(token),
        fetchPaymentTermsTemplates(token),
        fetchSalesPersons(token)
      ]);

      const res = await fetch(`${API_BASE_URL}/customers/meta`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      let metaData = {};
      if (res.ok) {
        metaData = await res.json();
      }

      setMeta({
        territories: territories,
        salutations: salutations,
        genders: genders,
        countries: countries,
        currencies: currencies,
        lead_sources: sources,
        campaigns: campaigns,
        sales_stages: salesStages,
        customer_groups: customerGroups,
        tax_categories: taxCategories,
        price_lists: priceLists,
        payment_terms_templates: paymentTermsTemplates,
        sales_persons: salesPersons,
        customer_types: metaData.customer_types || [],
        loyalty_programs: metaData.loyalty_programs || [],
        customer_categories: metaData.customer_categories || [],
        document_types: metaData.document_types || []
      });

    } catch (err) {
      console.error("Failed to fetch meta data:", err);
      setError("Error loading form data. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  const loadCustomerData = () => {
    if (editingCustomer) {
      setFormData({
        ...formData,
        customer_name: editingCustomer.customer_name || "",
        customer_type: editingCustomer.customer_type || "Individual",
        customer_group: editingCustomer.customer_group || "",
        territory: editingCustomer.territory || "All Territories",
        salutation: editingCustomer.salutation || "",
        gender: editingCustomer.gender || "",
        customer_since: editingCustomer.customer_since?.split('T')[0] || new Date().toISOString().split('T')[0],
        mobile_no: editingCustomer.mobile_no || "",
        email_id: editingCustomer.email_id || "",
        phone_no: editingCustomer.phone_no || "",
        whatsapp_no: editingCustomer.whatsapp_no || "",
        website: editingCustomer.website || "",
        tax_registration_no: editingCustomer.tax_registration_no || "",
        tax_category: editingCustomer.tax_category || "",
        trade_license_no: editingCustomer.trade_license_no || "",
        trade_license_expiry: editingCustomer.trade_license_expiry || "",
        currency: editingCustomer.currency || "",
        credit_limit: editingCustomer.credit_limit || "",
        payment_terms_template: editingCustomer.payment_terms_template || "",
        price_list: editingCustomer.price_list || "Standard",
        is_tax_payer: editingCustomer.is_tax_payer !== false,
        lead_source: editingCustomer.lead_source || "",
        sales_person: editingCustomer.sales_person || "",
        account_manager: editingCustomer.account_manager || "",
        campaign: editingCustomer.campaign || "",
        sales_stage: editingCustomer.sales_stage || "",
        customer_category: editingCustomer.customer_category || "",
        annual_revenue: editingCustomer.annual_revenue || "",
        employee_count: editingCustomer.employee_count || "",
        loyalty_program: editingCustomer.loyalty_program || "",
        loyalty_tier: editingCustomer.loyalty_tier || "",
        disabled: editingCustomer.disabled || false,
        is_frozen: editingCustomer.is_frozen || false,
        is_internal_customer: editingCustomer.is_internal_customer || false,
        freeze_reason: editingCustomer.freeze_reason || "",
        notes: editingCustomer.notes || "",
        status: editingCustomer.status || "Draft",
        addresses: editingCustomer.addresses || [],
        contacts: editingCustomer.contacts || [],
        documents: editingCustomer.documents || [],
        bank_accounts: editingCustomer.bank_accounts || []
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      const token = localStorage.getItem('access_token');
      const navigatingBack = sessionStorage.getItem('navigatingFromCustomerModal') === 'true';
      const savedFormData = sessionStorage.getItem('customerModalFormData');

      if (navigatingBack && savedFormData) {
        try {
          const parsedData = JSON.parse(savedFormData);

          // NEW LOGIC: Check if CreateContact passed a new ID back to us
          const newContactId = sessionStorage.getItem('newlyCreatedContactId');
          if (newContactId) {
            parsedData.primary_contact_id = parseInt(newContactId, 10);
            sessionStorage.removeItem('newlyCreatedContactId'); // Clean up
          }

          setFormData(parsedData);
          sessionStorage.removeItem('navigatingFromCustomerModal');
          sessionStorage.removeItem('customerModalFormData');
          // Leave 'customerModalIsOpen' alone so the modal stays open!
        } catch (err) {
          console.error("Error restoring form data:", err);
        }
      } else {
        fetchMeta();
        if (editingCustomer) {
          loadCustomerData();
        }
        // Clean up prefill data so it doesn't pollute normal customer creations later
        sessionStorage.removeItem('customerPrefillData');
      }

      // Always fetch fresh contacts/addresses when modal opens or returns
      fetchLinkedContacts(token);
      fetchLinkedAddresses(token);
    }
  }, [isOpen, editingCustomer]);

  // Clear modal session storage on page refresh or tab close
  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.removeItem('customerModalFormData');
      sessionStorage.removeItem('customerModalIsOpen');
      sessionStorage.removeItem('navigatingFromCustomerModal');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDocumentFileChange = (file) => {
    if (!file) return;

    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (!allowed.includes(file.type)) {
      setError("Only PDF, JPG, and PNG files are allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewDocument(prev => ({
        ...prev,
        attachment: {
          name: file.name,
          size: file.size,
          type: file.type,
          base64: ev.target.result
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddAddress = () => {
    if (newAddress.building_name || newAddress.street) {
      setFormData(prev => ({
        ...prev,
        addresses: [...prev.addresses, { ...newAddress, id: Date.now().toString() }]
      }));
      setNewAddress({
        address_type: "Billing",
        building_name: "",
        street: "",
        area: "",
        city: "",
        state: "",
        country: "India",
        postal_code: "",
        is_primary_address: false,
        is_billing_address: false,
        is_shipping_address: false
      });
      setShowAddAddress(false);
    } else {
      setError("Please fill in at least building name or street");
    }
  };

  const removeAddress = (index) => {
    setFormData(prev => ({
      ...prev,
      addresses: prev.addresses.filter((_, i) => i !== index)
    }));
  };

  const handleUpdateContact = () => {
    if (editingContactIndex !== null && editingContact) {
      const updatedContacts = [...formData.contacts];
      updatedContacts[editingContactIndex] = { ...editingContact, id: Date.now().toString() };
      setFormData(prev => ({ ...prev, contacts: updatedContacts }));
      setEditingContactIndex(null);
      setEditingContact(null);
    }
  };

  const handleUpdateAddress = () => {
    if (editingAddressIndex !== null && editingAddress) {
      const updatedAddresses = [...formData.addresses];
      updatedAddresses[editingAddressIndex] = { ...editingAddress, id: Date.now().toString() };
      setFormData(prev => ({ ...prev, addresses: updatedAddresses }));
      setEditingAddressIndex(null);
      setEditingAddress(null);
    }
  };

  const handleUpdateBank = () => {
    if (editingBankIndex !== null && editingBank) {
      if (!editingBank.bank_name || !editingBank.account_number) {
        setError("Bank name and account number are required");
        return;
      }
      const updatedBanks = [...formData.bank_accounts];
      updatedBanks[editingBankIndex] = { ...editingBank, id: Date.now().toString() };
      setFormData(prev => ({ ...prev, bank_accounts: updatedBanks }));
      setEditingBankIndex(null);
      setEditingBank(null);
    }
  };

  const handleUpdateDoc = () => {
    if (editingDocIndex !== null && editingDoc) {
      if (!editingDoc.document_type) {
        setError("Document type is required");
        return;
      }
      const updatedDocs = [...formData.documents];
      updatedDocs[editingDocIndex] = { ...editingDoc, id: Date.now().toString() };
      setFormData(prev => ({ ...prev, documents: updatedDocs }));
      setEditingDocIndex(null);
      setEditingDoc(null);
    }
  };

  const handleAddContact = () => {
    if (newContact.first_name) {
      // Clear any editing state first
      setEditingContactIndex(null);
      setEditingContact(null);

      setFormData(prev => ({
        ...prev,
        contacts: [...prev.contacts, { ...newContact, id: Date.now().toString() }]
      }));
      setNewContact({
        salutation: "",
        first_name: "",
        last_name: "",
        designation: "",
        department: "",
        email_id: "",
        mobile_no: "",
        phone_no: "",
        is_primary_contact: false,
        is_billing_contact: false,
        is_technical_contact: false
      });
      setShowAddContact(false);
    } else {
      setError("First name is required for contact person");
    }
  };

  const removeContact = (index) => {
    setFormData(prev => ({
      ...prev,
      contacts: prev.contacts.filter((_, i) => i !== index)
    }));
  };

  const handleAddDocument = () => {
    if (!newDocument.document_type) {
      setError("Document type is required");
      return;
    }
    setFormData(prev => ({
      ...prev,
      documents: [...prev.documents, { ...newDocument, id: Date.now().toString() }]
    }));
    setNewDocument({
      document_type: "",
      document_number: "",
      issuing_authority: "",
      issue_date: "",
      expiry_date: "",
      attachment: null,
      verification_status: "Pending"
    });
    setShowAddDocument(false);
  };

  const removeDocument = (index) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index)
    }));
  };

  const handleAddBankAccount = () => {
    if (newBankAccount.bank_name && newBankAccount.account_number) {
      setFormData(prev => ({
        ...prev,
        bank_accounts: [...prev.bank_accounts, { ...newBankAccount, id: Date.now().toString() }]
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
    } else {
      setError("Bank name and account number are required");
    }
  };

  const removeBankAccount = (index) => {
    setFormData(prev => ({
      ...prev,
      bank_accounts: prev.bank_accounts.filter((_, i) => i !== index)
    }));
  };

  useEffect(() => {
    const modalAction = sessionStorage.getItem('modalAction');
    const editingData = sessionStorage.getItem('editingData');
    const editingIdx = sessionStorage.getItem('editingIndex');

    if (!isOpen || !modalAction) return;

    if (modalAction.startsWith('edit_') && editingData) {
      const item = JSON.parse(editingData);
      const index = parseInt(editingIdx);

      if (modalAction.includes('contact')) {
        setEditingContactIndex(index);
        setEditingContact(item);
      }

      if (modalAction.includes('address')) {
        setEditingAddressIndex(index);
        setEditingAddress(item);
      }

      if (modalAction.includes('document')) {
        setEditingDocIndex(index);
        setEditingDoc(item);
      }

      if (modalAction.includes('bank')) {
        setEditingBankIndex(index);
        setEditingBank(item);
      }
    }

    setTimeout(() => {
      sessionStorage.removeItem('modalAction');
      sessionStorage.removeItem('editingData');
      sessionStorage.removeItem('editingIndex');
    }, 500);
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!formData.customer_name.trim()) {
      setError("Customer name is required");
      return;
    }

    if (!formData.customer_type || formData.customer_type === "") {
      setError("Customer type is required");
      return;
    }

    if (!formData.customer_group || formData.customer_group === "") {
      setError("Please select a specific Customer Group");
      return;
    }

    if (!formData.territory || formData.territory === "All Territories") {
      setError("Please select a specific Territory");
      return;
    }

    if (!formData.currency || formData.currency.trim() === "") {
      setError("Please select a Currency");
      return;
    }

    // Country-specific Tax / TRN digit count validation
    if (formData.tax_registration_no && formData.tax_registration_no.trim()) {
      const activeCountry = formData.primary_address_country || formData.country || "India";
      const taxValidation = validateTaxRegistrationNo(formData.tax_registration_no, activeCountry);
      if (!taxValidation.isValid) {
        setError(taxValidation.error);
        setActiveSection(2); // Jump to Tax & Legal section tab
        return;
      }
    }

    // Global DocType Customisation dynamic validation
    if (typeof validateForm === 'function') {
      const customValidation = validateForm(formData, customerCustom.customFieldValues);
      if (!customValidation.valid) {
        setError(customValidation.error);
        return;
      }
    }







    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem('access_token');
      const url = editingCustomer
        ? `${API_BASE_URL}/customers/${editingCustomer.id}`
        : `${API_BASE_URL}/customers`;
      const method = editingCustomer ? "PUT" : "POST";

      let submitAddresses = [...(formData.addresses || [])];
      if (formData.primary_address_id) {
        const addr = linkedAddressesData.find(a => a.id === formData.primary_address_id);
        if (addr) {
          submitAddresses = submitAddresses.filter(a => a.id !== addr.id);
          submitAddresses.push({ ...addr, is_primary_address: true });
        }
      }

      let submitContacts = [...(formData.contacts || [])];
      if (formData.primary_contact_id) {
        const contact = linkedContactsData.find(c => c.id === formData.primary_contact_id);
        if (contact) {
          submitContacts = submitContacts.filter(c => c.id !== contact.id);
          submitContacts.push({ ...contact, is_primary_contact: true });
        }
      }

      const linkedOpportunityId = initState.opportunity_id || searchParams.get('opportunity_id') || null;
      const { custom_fields } = prepareCustomFieldsForSave(initState?.custom_fields || {});
      const submitData = {
        ...formData,
        mobile_no: formData.primary_contact_number || formData.mobile_no,
        credit_limit: formData.credit_limit ? parseFloat(formData.credit_limit) : null,
        annual_revenue: formData.annual_revenue ? parseFloat(formData.annual_revenue) : null,
        employee_count: formData.employee_count ? parseInt(formData.employee_count) : null,
        trade_license_expiry: formData.trade_license_expiry || null,
        primary_contact_id: formData.primary_contact_id,
        primary_address_id: formData.primary_address_id,
        country: formData.primary_address_country || formData.country || null,
        custom_fields: {
          ...custom_fields,
          ...(formData.custom_fields || {}),
          ...(linkedOpportunityId ? { opportunity_id: String(linkedOpportunityId) } : {}),
          country: formData.primary_address_country || null,
          primary_address_country: formData.primary_address_country || null
        },
        addresses: submitAddresses.map(a => ({
          ...a,
          street: a.street || a.address_line1 || "",
          area: a.area || a.address_line2 || "",
          building_name: a.building_name || "",
          country: a.is_primary_address && formData.primary_address_country ? formData.primary_address_country : (a.country || "India")
        })),
        contacts: submitContacts,
        documents: formData.documents.map(doc => ({
          ...doc,
          document_number: doc.document_number || null,
          issue_date: doc.issue_date || null,
          expiry_date: doc.expiry_date || null,
          attachment: doc.attachment?.base64 || doc.attachment || null,
          attachment_name: doc.attachment?.name || doc.attachment_name || null,
          attachment_size: doc.attachment?.size || doc.attachment_size || null,
        })),
      };

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      if (response.ok) {
        const resData = await response.json();

        sessionStorage.removeItem('customerModalFormData');
        sessionStorage.removeItem('customerModalIsOpen');
        sessionStorage.removeItem('navigatingFromCustomerModal');

        alert(editingCustomer ? "Customer updated successfully" : "Customer created successfully");

        if (typeof onSuccess === 'function') {
          onSuccess(resData);
          return;
        }

        if (location.state?.returnUrl) {
          const returnState = location.state.returnState || {};
          navigate(location.state.returnUrl, { replace: true, state: { ...returnState, newCustomer: resData.customer_name || resData.name, newCustomerId: resData.id } });
        } else if (typeof onClose === 'function') {
          handleMainClose();
        } else {
          // If used as a full page, redirect to the newly created customer's detail screen
          navigate(`/customers/${resData.id}`, { replace: true });
        }
      } else {
        const errorData = await response.json();
        if (errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            const errorMessages = errorData.detail.map(err =>
              `${err.loc.join('.')}: ${err.msg}`
            ).join(', ');
            setError(errorMessages);
          } else {
            setError(errorData.detail);
          }
        } else {
          setError("Failed to save customer");
        }
      }
    } catch (err) {
      console.error("Save error:", err);
      setError("Error saving customer: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const addFormStyles = `
  .add-form {
    margin-top: 16px;
    padding: 20px;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
  }
  .add-form-title {
    font-size: 14px;
    font-weight: 700;
    color: #099268;
    margin-bottom: 16px;
    font-family: 'Sora', sans-serif;
  }
  .add-form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
    margin-bottom: 20px;
  }
  .add-form-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }
  .add-form-btn {
    padding: 10px 20px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: all 0.2s ease;
    font-family: 'DM Sans', sans-serif;
  }
  .add-form-btn-primary {
    background: #099268;
    color: white;
  }
  .add-form-btn-primary:hover {
    background: #087f5b;
    transform: translateY(-1px);
  }
  .add-form-btn-secondary {
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    color: #475569;
  }
  .add-form-btn-secondary:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }
  @media (max-width: 768px) {
    .add-form-grid {
      grid-template-columns: 1fr;
    }
  }
`;




  // Hoisted standard field definitions across all steps for unified cross-section customisation
                  const standardOrgFields = [
                  {
                    fieldname: "customer_name",
                    label: formData.customer_type === 'Company' ? 'Organization Name' : 'Customer Name',
                    required: true,
                    order: 1,
                    render: () => (
                      <CustomFormField
                        fieldname="customer_name"
                        section="sec-1"
                        customization={customerCustom}
                        label={formData.customer_type === 'Company' ? 'Organization Name' : 'Customer Name'}
                        required={true}
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="text"
                          name="customer_name"
                          className="clp-input customer-input"
                          value={formData.customer_name}
                          onChange={e => handleChange("customer_name", e.target.value)}
                          placeholder={getFieldProperty("customer_name").placeholder || "Enter customer / organization name"}
                          disabled={isFieldReadOnly("customer_name")}
                          readOnly={isFieldReadOnly("customer_name")}
                          autoFocus={!isFieldReadOnly("customer_name")}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "customer_type",
                    label: "Customer Type",
                    required: true,
                    order: 2,
                    render: () => (
                      <CustomFormField
                        fieldname="customer_type"
                        section="sec-1"
                        customization={customerCustom}
                        label="Customer Type"
                        required={true}
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <select
                          name="customer_type"
                          className="clp-select customer-select"
                          value={formData.customer_type}
                          onChange={(e) => handleChange("customer_type", e.target.value)}
                          disabled={isFieldReadOnly("customer_type")}
                        >
                          <option value="Individual">Individual</option>
                          <option value="Company">Company</option>
                          <option value="Partnership">Partnership</option>
                        </select>
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "customer_group",
                    label: "Customer Group",
                    required: true,
                    order: 3,
                    render: () => (
                      <CustomFormField
                        fieldname="customer_group"
                        section="sec-1"
                        customization={customerCustom}
                        label="Customer Group"
                        required={true}
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="customer_group"
                          options={meta.customer_groups}
                          value={formData.customer_group}
                          onChange={(val) => handleChange("customer_group", val)}
                          placeholder={getFieldProperty("customer_group").placeholder || "Select customer group..."}
                          entityName="Customer Group"
                          onCreateNew={() => openSubModal('new-customer-group')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("customer_group")}
                          onNavigateToDetail={() => {
                            if (formData.customer_group && customerGroupsData.length > 0) {
                              const found = customerGroupsData.find(g => g.group_name === formData.customer_group);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/customer-groups/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "territory",
                    label: "Territory",
                    required: true,
                    order: 4,
                    render: () => (
                      <CustomFormField
                        fieldname="territory"
                        section="sec-1"
                        customization={customerCustom}
                        label="Territory"
                        required={true}
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="territory"
                          options={meta.territories}
                          value={formData.territory}
                          onChange={(val) => handleChange("territory", val)}
                          placeholder={getFieldProperty("territory").placeholder || "Select territory..."}
                          entityName="Territory"
                          onCreateNew={() => openSubModal('new-territory')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("territory")}
                          onNavigateToDetail={() => {
                            if (formData.territory && territoriesData.length > 0) {
                              const found = territoriesData.find(t => t.territory_name === formData.territory);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/territories/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "customer_since",
                    label: "Customer Since",
                    required: false,
                    order: 5,
                    render: () => (
                      <CustomFormField
                        fieldname="customer_since"
                        section="sec-1"
                        customization={customerCustom}
                        label="Customer Since"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="date"
                          name="customer_since"
                          className="clp-input customer-input"
                          value={formData.customer_since || ""}
                          onChange={e => handleChange("customer_since", e.target.value)}
                          disabled={isFieldReadOnly("customer_since")}
                          onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                        />
                      </CustomFormField>
                    )
                  }
                ];


                  const addressFields = [
                  {
                    fieldname: "customer_primary_address",
                    label: "Customer Primary Address",
                    required: false,
                    order: 1,
                    render: () => (
                      <CustomFormField
                        fieldname="customer_primary_address"
                        section="sec-2-addr"
                        customization={customerCustom}
                        label="Customer Primary Address"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="customer_primary_address"
                          options={linkedAddressesData.map(a =>
                            `${a.address_type}: ${a.address_line1 || a.building_name || ''} ${a.address_line2 || a.street || ''}, ${a.city || ''}`
                          )}
                          value={formData.primary_address_id ?
                            (() => {
                              const a = linkedAddressesData.find(a => a.id === formData.primary_address_id);
                              return a ? `${a.address_type}: ${a.address_line1 || a.building_name || ''} ${a.address_line2 || a.street || ''}, ${a.city || ''}` : "";
                            })() : ""}
                          onChange={(val) => {
                            const address = linkedAddressesData.find(a =>
                              `${a.address_type}: ${a.address_line1 || a.building_name || ''} ${a.address_line2 || a.street || ''}, ${a.city || ''}` === val
                            );
                            if (address) {
                              handleChange("primary_address_id", address.id);
                              handleChange("primary_address_text", `${address.address_line1 || address.building_name || ''} ${address.address_line2 || address.street || ''}`);
                              if (address.country) {
                                handleChange("primary_address_country", address.country);
                              }
                            }
                          }}
                          placeholder={getFieldProperty("customer_primary_address").placeholder || "Select address..."}
                          entityName="Address"
                          onCreateNew={() => openSubModal('new-address')}
                          canNavigate={true}
                          onNavigateToDetail={() => {
                            if (formData.primary_address_id) {
                              saveModalState();
                              navigate(`/addresses/${formData.primary_address_id}`);
                            }
                          }}
                          loading={loadingAddresses}
                          className="clp-input customer-input"
                        />
                        <div style={{ fontSize: '11px', color: 'var(--clp-text-muted)', marginTop: '2px' }}>
                          Reselect, if the chosen address is edited after save
                        </div>
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "primary_address",
                    label: "Primary Address Summary",
                    required: false,
                    order: 2,
                    render: () => (
                      <CustomFormField
                        fieldname="primary_address"
                        section="sec-2-addr"
                        customization={customerCustom}
                        label="Primary Address Summary"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="text"
                          name="primary_address"
                          className="clp-input customer-input"
                          value={formData.primary_address_text || ""}
                          readOnly
                          placeholder="Auto-populated from selected primary address"
                          style={{ opacity: 0.85 }}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "primary_address_country",
                    aliases: ["country"],
                    label: "Country",
                    required: false,
                    order: 3,
                    render: () => (
                      <CustomFormField
                        fieldname="primary_address_country"
                        section="sec-2-addr"
                        customization={customerCustom}
                        label="Country"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="primary_address_country"
                          options={meta.countries}
                          value={formData.primary_address_country || ""}
                          onChange={(val) => handleChange("primary_address_country", val)}
                          placeholder="Select country..."
                          entityName="Country"
                          onCreateNew={() => openSubModal('new-country')}
                          canNavigate={true}
                          onNavigateToDetail={() => {
                            if (formData.primary_address_country && countriesData.length > 0) {
                              const found = countriesData.find(c => c.country_name === formData.primary_address_country);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/countries/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                          disabled={isFieldReadOnly("primary_address_country")}
                        />
                      </CustomFormField>
                    )
                  }
                ];


                  const contactFields = [
                  {
                    fieldname: "customer_primary_contact",
                    label: "Customer Primary Contact",
                    required: false,
                    order: 1,
                    render: () => (
                      <CustomFormField
                        fieldname="customer_primary_contact"
                        section="sec-2-contact"
                        customization={customerCustom}
                        label="Customer Primary Contact"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="customer_primary_contact"
                          options={linkedContactsData.map(c =>
                            `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                          )}
                          value={formData.primary_contact_id ?
                            (() => {
                              const c = linkedContactsData.find(c => c.id === formData.primary_contact_id);
                              return c ? `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` : "";
                            })() : ""}
                          onChange={(val) => {
                            const contact = linkedContactsData.find(c =>
                              `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` === val
                            );
                            if (contact) {
                              handleChange("primary_contact_id", contact.id);
                              handleChange("primary_contact_name", `${contact.first_name} ${contact.last_name || ''}`);
                            }
                          }}
                          placeholder={getFieldProperty("customer_primary_contact").placeholder || "Select contact..."}
                          entityName="Contact"
                          onCreateNew={() => {
                            sessionStorage.setItem('customerModalFormData', JSON.stringify(formData));
                            sessionStorage.setItem('customerModalIsOpen', 'true');
                            sessionStorage.setItem('returnToCustomerModal', 'true');
                            if (editingCustomer?.id) {
                              sessionStorage.setItem('editingCustomerId', editingCustomer.id);
                            }
                            saveModalState();
                            navigate('/create-contact');
                          }}
                          canNavigate={true}
                          onNavigateToDetail={() => {
                            if (formData.primary_contact_id) {
                              saveModalState();
                              navigate(`/contact-list?contact_id=${formData.primary_contact_id}`);
                            }
                          }}
                          loading={loadingContacts}
                          className="clp-input customer-input"
                        />
                        <div style={{ fontSize: '11px', color: 'var(--clp-text-muted)', marginTop: '2px' }}>
                          Reselect, if the chosen contact is edited after save
                        </div>
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "primary_contact_number",
                    label: "Primary Contact Number",
                    required: false,
                    order: 2,
                    render: () => (
                      <CustomFormField
                        fieldname="primary_contact_number"
                        section="sec-2-contact"
                        customization={customerCustom}
                        label="Primary Contact Number"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="text"
                          name="primary_contact_number"
                          className="clp-input customer-input"
                          value={formData.primary_contact_number || ""}
                          onChange={e => handleChange("primary_contact_number", e.target.value)}
                          placeholder={getFieldProperty("primary_contact_number").placeholder || "Enter contact number..."}
                          disabled={isFieldReadOnly("primary_contact_number")}
                          readOnly={isFieldReadOnly("primary_contact_number")}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "salutation",
                    label: "Salutation",
                    required: false,
                    order: 3,
                    render: () => (
                      <CustomFormField
                        fieldname="salutation"
                        section="sec-2-contact"
                        customization={customerCustom}
                        label="Salutation"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="salutation"
                          options={meta.salutations}
                          value={formData.salutation}
                          onChange={(val) => handleChange("salutation", val)}
                          placeholder={getFieldProperty("salutation").placeholder || "Select salutation..."}
                          entityName="Salutation"
                          onCreateNew={() => openSubModal('new-salutation')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("salutation")}
                          isReadOnly={isFieldReadOnly("salutation")}
                          onNavigateToDetail={() => {
                            if (formData.salutation && salutationsData.length > 0) {
                              const found = salutationsData.find(s => s.name === formData.salutation);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/salutations/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "gender",
                    label: "Gender",
                    required: false,
                    order: 4,
                    render: () => (
                      <CustomFormField
                        fieldname="gender"
                        section="sec-2-contact"
                        customization={customerCustom}
                        label="Gender"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="gender"
                          options={meta.genders}
                          value={formData.gender}
                          onChange={(val) => handleChange("gender", val)}
                          placeholder={getFieldProperty("gender").placeholder || "Select gender..."}
                          entityName="Gender"
                          onCreateNew={() => openSubModal('new-gender')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("gender")}
                          isReadOnly={isFieldReadOnly("gender")}
                          onNavigateToDetail={() => {
                            const genderId = genderIdMap[formData.gender];
                            if (genderId) {
                              saveModalState();
                              navigate(`/genders/${genderId}`);
                            } else {
                              alert("Could not find ID for this gender. Please select a valid gender.");
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  }
                ];


                  const standardTaxFields = [
                  {
                    fieldname: "tax_category",
                    label: "Tax Category",
                    required: false,
                    order: 1,
                    render: () => (
                      <CustomFormField
                        fieldname="tax_category"
                        section="sec-4"
                        customization={customerCustom}
                        label="Tax Category"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="tax_category"
                          options={meta.tax_categories}
                          value={formData.tax_category}
                          onChange={(val) => handleChange("tax_category", val)}
                          placeholder={getFieldProperty("tax_category").placeholder || "Select tax category..."}
                          entityName="Tax Category"
                          onCreateNew={() => openSubModal('new-tax-category')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("tax_category")}
                          isReadOnly={isFieldReadOnly("tax_category")}
                          onNavigateToDetail={() => {
                            if (formData.tax_category && taxCategoriesData.length > 0) {
                              const found = taxCategoriesData.find(tc => tc.title === formData.tax_category);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/tax-categories/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "tax_registration_no",
                    label: "Tax Registration No / TRN",
                    required: false,
                    order: 2,
                    render: () => {
                      const activeCountry = formData.primary_address_country || formData.country || "India";
                      const currentTaxRule = getTaxRuleForCountry(activeCountry);
                      const taxValidation = validateTaxRegistrationNo(formData.tax_registration_no, activeCountry);
                      const dynamicLabel = currentTaxRule?.label
                        ? `Tax Registration No / ${currentTaxRule.label} (${activeCountry})`
                        : "Tax Registration No / TRN";
                      const dynamicPlaceholder = getFieldProperty("tax_registration_no").placeholder || currentTaxRule?.placeholder || "e.g., 1001234567890";
                      const hasTaxError = Boolean(formData.tax_registration_no && !taxValidation.isValid);
                      const readOnly = isFieldReadOnly("tax_registration_no");

                      return (
                        <CustomFormField
                          fieldname="tax_registration_no"
                          section="sec-4"
                          customization={customerCustom}
                          label="Tax Registration No / TRN"
                          className="clp-form-group customer-group"
                          labelClassName="clp-label customer-label"
                          showLabel={false}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <label className="clp-label customer-label">
                              {dynamicLabel}
                            </label>
                            {currentTaxRule?.exactDigits && (
                              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>
                                {Array.isArray(currentTaxRule.exactDigits) ? currentTaxRule.exactDigits.join('/') : currentTaxRule.exactDigits} digits
                              </span>
                            )}
                          </div>
                          <input
                            type="text"
                            name="tax_registration_no"
                            className="clp-input customer-input"
                            style={{
                              borderColor: hasTaxError ? '#ef4444' : undefined,
                              boxShadow: hasTaxError ? '0 0 0 1px #ef4444' : undefined
                            }}
                            value={formData.tax_registration_no}
                            onChange={e => handleChange("tax_registration_no", e.target.value)}
                            placeholder={dynamicPlaceholder}
                            disabled={readOnly}
                            readOnly={readOnly}
                          />
                          {hasTaxError ? (
                            <span style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px', display: 'block' }}>
                              {taxValidation.error}
                            </span>
                          ) : currentTaxRule?.description ? (
                            <span style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', display: 'block' }}>
                              {currentTaxRule.description}
                            </span>
                          ) : null}
                        </CustomFormField>
                      );
                    }
                  },
                  {
                    fieldname: "trade_license_no",
                    label: "Trade License No",
                    required: false,
                    order: 3,
                    render: () => (
                      <CustomFormField
                        fieldname="trade_license_no"
                        section="sec-4"
                        customization={customerCustom}
                        label="Trade License No"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="text"
                          name="trade_license_no"
                          className="clp-input customer-input"
                          value={formData.trade_license_no}
                          onChange={e => handleChange("trade_license_no", e.target.value)}
                          placeholder={getFieldProperty("trade_license_no").placeholder || "Trade license number"}
                          disabled={isFieldReadOnly("trade_license_no")}
                          readOnly={isFieldReadOnly("trade_license_no")}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "trade_license_issued",
                    label: "Trade License Issued",
                    required: false,
                    order: 4,
                    render: () => (
                      <CustomFormField
                        fieldname="trade_license_issued"
                        section="sec-4"
                        customization={customerCustom}
                        label="Trade License Issued"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="date"
                          name="trade_license_issued"
                          className="clp-input customer-input"
                          value={formData.trade_license_issued || ""}
                          onChange={e => handleChange("trade_license_issued", e.target.value)}
                          disabled={isFieldReadOnly("trade_license_issued")}
                          readOnly={isFieldReadOnly("trade_license_issued")}
                          onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "trade_license_expiry",
                    label: "Trade License Expiry",
                    required: false,
                    order: 5,
                    render: () => (
                      <CustomFormField
                        fieldname="trade_license_expiry"
                        section="sec-4"
                        customization={customerCustom}
                        label="Trade License Expiry"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="date"
                          name="trade_license_expiry"
                          className="clp-input customer-input"
                          value={formData.trade_license_expiry}
                          onChange={e => handleChange("trade_license_expiry", e.target.value)}
                          disabled={isFieldReadOnly("trade_license_expiry")}
                          readOnly={isFieldReadOnly("trade_license_expiry")}
                          onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "is_tax_payer",
                    label: "Tax Registered",
                    required: false,
                    order: 6,
                    render: () => (
                      <CustomFormField
                        fieldname="is_tax_payer"
                        section="sec-4"
                        customization={customerCustom}
                        label="Tax Registered"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <CustomerSwitch
                          checked={formData.is_tax_payer}
                          onChange={val => handleChange("is_tax_payer", val)}
                          disabled={isFieldReadOnly("is_tax_payer")}
                        />
                      </CustomFormField>
                    )
                  }
                ];


                  const standardFinancialFields = [
                  {
                    fieldname: "currency",
                    label: "Currency",
                    required: true,
                    order: 1,
                    render: () => (
                      <CustomFormField
                        fieldname="currency"
                        section="sec-5"
                        customization={customerCustom}
                        label="Currency"
                        required={true}
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="currency"
                          options={meta.currencies}
                          value={formData.currency}
                          onChange={(val) => !currencyLocked && !isFieldReadOnly("currency") && handleChange("currency", val)}
                          placeholder={getFieldProperty("currency").placeholder || "Select currency..."}
                          entityName="Currency"
                          isReadOnly={currencyLocked || isFieldReadOnly("currency")}
                          disabled={currencyLocked || isFieldReadOnly("currency")}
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
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "price_list",
                    label: "Price List",
                    required: false,
                    order: 2,
                    render: () => (
                      <div key="price_list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div className="clp-form-group customer-group" style={{ marginBottom: 0 }}>
                          <label className="clp-label customer-label">Pricing Type</label>
                          <CustomerSwitch
                            checked={formData.auto_create_price_list}
                            disabled={isFieldReadOnly("price_list")}
                            onChange={val => {
                              handleChange("auto_create_price_list", val);
                              if (val) handleChange("price_list", "");
                            }}
                          />
                        </div>
                        {!formData.auto_create_price_list && (
                          <CustomFormField
                            fieldname="price_list"
                            section="sec-5"
                            customization={customerCustom}
                            label="Price List"
                            className="clp-form-group customer-group"
                            labelClassName="clp-label customer-label"
                          >
                            <SearchableSelect
                              name="price_list"
                              options={meta.price_lists}
                              value={formData.price_list}
                              onChange={(val) => handleChange("price_list", val)}
                              placeholder={getFieldProperty("price_list").placeholder || "Select price list..."}
                              entityName="Price List"
                              onCreateNew={() => openSubModal('new-price-list')}
                              canNavigate={true}
                              disabled={isFieldReadOnly("price_list")}
                              isReadOnly={isFieldReadOnly("price_list")}
                              onNavigateToDetail={() => {
                                if (formData.price_list && priceListsData.length > 0) {
                                  const found = priceListsData.find(pl => pl.price_list_name === formData.price_list);
                                  if (found?.id) {
                                    saveModalState();
                                    navigate(`/price-lists/${found.id}`);
                                  }
                                }
                              }}
                              className="clp-input customer-input"
                            />
                          </CustomFormField>
                        )}
                      </div>
                    )
                  },
                  {
                    fieldname: "payment_terms",
                    aliases: ["payment_terms_template"],
                    label: "Payment Terms Template",
                    required: false,
                    order: 3,
                    render: () => (
                      <CustomFormField
                        fieldname="payment_terms"
                        section="sec-5"
                        customization={customerCustom}
                        label="Payment Terms Template"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="payment_terms"
                          options={meta.payment_terms_templates}
                          value={formData.payment_terms_template}
                          onChange={(val) => handleChange("payment_terms_template", val)}
                          placeholder={getFieldProperty("payment_terms_template").placeholder || "Select payment terms template..."}
                          entityName="Payment Terms Template"
                          onCreateNew={() => openSubModal('new-payment-terms-template')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("payment_terms") || isFieldReadOnly("payment_terms_template")}
                          isReadOnly={isFieldReadOnly("payment_terms") || isFieldReadOnly("payment_terms_template")}
                          onNavigateToDetail={() => {
                            if (formData.payment_terms_template && paymentTermsTemplatesData.length > 0) {
                              const found = paymentTermsTemplatesData.find(t => t.template_name === formData.payment_terms_template);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/payment-terms-templates/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "credit_limit",
                    label: "Credit Limit",
                    required: false,
                    order: 4,
                    render: () => (
                      <CustomFormField
                        fieldname="credit_limit"
                        section="sec-5"
                        customization={customerCustom}
                        label="Credit Limit"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="number"
                          name="credit_limit"
                          className="clp-input customer-input"
                          value={formData.credit_limit}
                          onChange={e => handleChange("credit_limit", e.target.value)}
                          placeholder={getFieldProperty("credit_limit").placeholder || "0.00"}
                          disabled={isFieldReadOnly("credit_limit")}
                          readOnly={isFieldReadOnly("credit_limit")}
                        />
                      </CustomFormField>
                    )
                  }
                ];


                  const standardCrmFields = [
                  {
                    fieldname: "lead_source",
                    label: "Lead Source",
                    required: false,
                    order: 1,
                    render: () => (
                      <CustomFormField
                        fieldname="lead_source"
                        section="sec-6"
                        customization={customerCustom}
                        label="Lead Source"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="lead_source"
                          options={meta.lead_sources}
                          value={formData.lead_source}
                          onChange={(val) => handleChange("lead_source", val)}
                          placeholder={getFieldProperty("lead_source").placeholder || "Select lead source..."}
                          entityName="Source"
                          onCreateNew={() => openSubModal('new-lead-source')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("lead_source")}
                          isReadOnly={isFieldReadOnly("lead_source")}
                          onNavigateToDetail={() => {
                            if (formData.lead_source && sourcesData.length > 0) {
                              const found = sourcesData.find(s => s === formData.lead_source);
                              if (found) {
                                saveModalState();
                                navigate(`/sources/${encodeURIComponent(formData.lead_source)}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "sales_stage",
                    label: "Sales Stage",
                    required: false,
                    order: 2,
                    render: () => (
                      <CustomFormField
                        fieldname="sales_stage"
                        section="sec-6"
                        customization={customerCustom}
                        label="Sales Stage"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="sales_stage"
                          options={meta.sales_stages}
                          value={formData.sales_stage}
                          onChange={(val) => handleChange("sales_stage", val)}
                          placeholder={getFieldProperty("sales_stage").placeholder || "Select sales stage..."}
                          entityName="Sales Stage"
                          onCreateNew={() => openSubModal('new-sales-stage')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("sales_stage")}
                          isReadOnly={isFieldReadOnly("sales_stage")}
                          onNavigateToDetail={() => {
                            if (formData.sales_stage && salesStagesData.length > 0) {
                              const found = salesStagesData.find(s => s.name === formData.sales_stage);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/sales-stages/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "sales_person",
                    label: "Sales Person",
                    required: false,
                    order: 3,
                    render: () => (
                      <CustomFormField
                        fieldname="sales_person"
                        section="sec-6"
                        customization={customerCustom}
                        label="Sales Person"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="sales_person"
                          options={meta.sales_persons}
                          value={formData.sales_person}
                          onChange={(val) => handleChange("sales_person", val)}
                          placeholder={getFieldProperty("sales_person").placeholder || "Select sales person..."}
                          entityName="Sales Person"
                          onCreateNew={() => {
                            saveModalState();
                            navigate('/salesperson/new');
                          }}
                          canNavigate={true}
                          disabled={isFieldReadOnly("sales_person")}
                          isReadOnly={isFieldReadOnly("sales_person")}
                          onNavigateToDetail={() => {
                            if (formData.sales_person && salesPersonsData.length > 0) {
                              const found = salesPersonsData.find(s => s.sales_person_name === formData.sales_person);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/salesperson/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "account_manager",
                    label: "Account Manager",
                    required: false,
                    order: 4,
                    render: () => (
                      <CustomFormField
                        fieldname="account_manager"
                        section="sec-6"
                        customization={customerCustom}
                        label="Account Manager"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="text"
                          name="account_manager"
                          className="clp-input customer-input"
                          value={formData.account_manager}
                          onChange={e => handleChange("account_manager", e.target.value)}
                          placeholder={getFieldProperty("account_manager").placeholder || "Account manager"}
                          disabled={isFieldReadOnly("account_manager")}
                          readOnly={isFieldReadOnly("account_manager")}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "campaign",
                    label: "Campaign",
                    required: false,
                    order: 5,
                    render: () => (
                      <CustomFormField
                        fieldname="campaign"
                        section="sec-6"
                        customization={customerCustom}
                        label="Campaign"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <SearchableSelect
                          name="campaign"
                          options={meta.campaigns}
                          value={formData.campaign}
                          onChange={(val) => handleChange("campaign", val)}
                          placeholder={getFieldProperty("campaign").placeholder || "Select campaign..."}
                          entityName="Campaign"
                          onCreateNew={() => openSubModal('new-campaign')}
                          canNavigate={true}
                          disabled={isFieldReadOnly("campaign")}
                          isReadOnly={isFieldReadOnly("campaign")}
                          onNavigateToDetail={() => {
                            if (formData.campaign && campaignsData.length > 0) {
                              const found = campaignsData.find(c => c.campaign_name === formData.campaign);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/campaigns/${found.id}`);
                              }
                            }
                          }}
                          className="clp-input customer-input"
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "annual_revenue",
                    label: "Annual Revenue",
                    required: false,
                    order: 6,
                    render: () => (
                      <CustomFormField
                        fieldname="annual_revenue"
                        section="sec-6"
                        customization={customerCustom}
                        label="Annual Revenue"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="number"
                          name="annual_revenue"
                          className="clp-input customer-input"
                          value={formData.annual_revenue}
                          onChange={e => handleChange("annual_revenue", e.target.value)}
                          placeholder={getFieldProperty("annual_revenue").placeholder || "Annual revenue"}
                          disabled={isFieldReadOnly("annual_revenue")}
                          readOnly={isFieldReadOnly("annual_revenue")}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "employee_count",
                    label: "Employee Count",
                    required: false,
                    order: 7,
                    render: () => (
                      <CustomFormField
                        fieldname="employee_count"
                        section="sec-6"
                        customization={customerCustom}
                        label="Employee Count"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <input
                          type="number"
                          name="employee_count"
                          className="clp-input customer-input"
                          value={formData.employee_count}
                          onChange={e => handleChange("employee_count", e.target.value)}
                          placeholder={getFieldProperty("employee_count").placeholder || "Number of employees"}
                          disabled={isFieldReadOnly("employee_count")}
                          readOnly={isFieldReadOnly("employee_count")}
                        />
                      </CustomFormField>
                    )
                  }
                ];


                  const standardInternalControlFields = [
                  {
                    fieldname: "disabled",
                    label: "Account Status",
                    required: false,
                    order: 1,
                    render: () => (
                      <CustomFormField
                        fieldname="disabled"
                        section="sec-8"
                        customization={customerCustom}
                        label="Account Status"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <CustomerSwitch
                          checked={formData.disabled}
                          onChange={val => handleChange("disabled", val)}
                          disabled={isFieldReadOnly("disabled")}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "is_frozen",
                    label: "Freeze Control",
                    required: false,
                    order: 2,
                    render: () => (
                      <CustomFormField
                        fieldname="is_frozen"
                        section="sec-8"
                        customization={customerCustom}
                        label="Freeze Control"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <CustomerSwitch
                          checked={formData.is_frozen}
                          onChange={val => handleChange("is_frozen", val)}
                          disabled={isFieldReadOnly("is_frozen")}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "is_internal_customer",
                    label: "Customer Classification",
                    required: false,
                    order: 3,
                    render: () => (
                      <CustomFormField
                        fieldname="is_internal_customer"
                        section="sec-8"
                        customization={customerCustom}
                        label="Customer Classification"
                        className="clp-form-group customer-group"
                        labelClassName="clp-label customer-label"
                      >
                        <CustomerSwitch
                          checked={formData.is_internal_customer}
                          onChange={val => handleChange("is_internal_customer", val)}
                          disabled={isFieldReadOnly("is_internal_customer")}
                        />
                      </CustomFormField>
                    )
                  },
                  {
                    fieldname: "freeze_reason",
                    label: "Freeze Reason",
                    required: false,
                    order: 4,
                    render: () => formData.is_frozen ? (
                      <CustomFormField
                        fieldname="freeze_reason"
                        section="sec-8"
                        customization={customerCustom}
                        label="Freeze Reason"
                        className="clp-form-group customer-group clp-grid-full"
                        labelClassName="clp-label customer-label"
                      >
                        <textarea
                          name="freeze_reason"
                          className="clp-textarea customer-textarea"
                          rows="2"
                          value={formData.freeze_reason}
                          onChange={e => handleChange("freeze_reason", e.target.value)}
                          placeholder={getFieldProperty("freeze_reason").placeholder || "Reason for freezing this account..."}
                          disabled={isFieldReadOnly("freeze_reason")}
                          readOnly={isFieldReadOnly("freeze_reason")}
                        />
                      </CustomFormField>
                    ) : null
                  },
                  {
                    fieldname: "notes",
                    label: "Internal Notes",
                    required: false,
                    order: 5,
                    render: () => (
                      <CustomFormField
                        fieldname="notes"
                        section="sec-8"
                        customization={customerCustom}
                        label="Internal Notes"
                        className="clp-form-group customer-group clp-grid-full"
                        labelClassName="clp-label customer-label"
                      >
                        <textarea
                          name="notes"
                          className="clp-textarea customer-textarea"
                          rows="3"
                          value={formData.notes}
                          onChange={e => handleChange("notes", e.target.value)}
                          placeholder={getFieldProperty("notes").placeholder || "Additional notes about this customer..."}
                          disabled={isFieldReadOnly("notes")}
                          readOnly={isFieldReadOnly("notes")}
                        />
                      </CustomFormField>
                    )
                  }
                ];


  const allCustomerStandardFields = [
    ...standardOrgFields,
    ...addressFields,
    ...contactFields,
    ...standardTaxFields,
    ...standardFinancialFields,
    ...standardCrmFields,
    ...standardInternalControlFields
  ];

  if (customerCustom && typeof customerCustom.registerStandardFields === 'function') {
    customerCustom.registerStandardFields(allCustomerStandardFields);
  }

  const pageModalContent = (
    <div className="clp-page">
      {/* ── 1. COMPACT 48px TOP HEADER ── */}
      <header className="clp-header">
        <div className="clp-header-left">
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={handleMainClose}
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
                {editingCustomer ? `Edit ${getDoctypeAlias('Customer')}` : `New ${getDoctypeAlias('Customer')}`}
              </h1>
              <span className="clp-status-pill">
                <span className="clp-status-dot" />
                {editingCustomer ? 'Active' : 'Draft'}
              </span>
            </div>
          </div>
        </div>

        <div className="clp-header-actions">
          <button
            type="button"
            className="clp-btn clp-btn-ghost clp-desktop-only"
            onClick={handleMainClose}
          >
            Cancel
          </button>
          {canSubmitCustomer && (
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Check size={13} strokeWidth={2.5} />
                    <span className="save-text-desktop">{saving ? 'Saving...' : (editingCustomer ? 'Update Customer' : 'Save Customer')}</span>
                    <span className="save-text-mobile">{saving ? '...' : 'Save'}</span>
                  </span>
                </div>
              </div>
            </button>
          )}

          {/* 3-Dots Action Menu */}
          <div style={{ position: 'relative' }} ref={moreMenuRef}>
            <button
              type="button"
              className="clp-more-menu-btn"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              title="More Options"
            >
              <MoreVertical size={14} />
            </button>
            {showMoreMenu && (
              <div className="clp-more-dropdown-menu">
                <div
                  className="clp-more-dropdown-item"
                  onClick={() => {
                    setShowMoreMenu(false);
                    handleOpenCustomize();
                  }}
                >
                  <Settings size={14} />
                  <span>Customize Form</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN SCROLLABLE WORKSPACE ── */}
      <main className="clp-workspace customer-body">
        <div id="customer-modal-form" className="clp-container">
          {/* ── 7-STEP HORIZONTAL PROGRESS BAR (Styled like Quotation) ── */}
          <div className="clp-stepper-bar">
            {STEP_CONFIG.map((step, idx) => {
              const isActive = activeStep === step.id || activeStep === step.key;
              const stepKey = step.id || step.key;
              let complete = false;
              if (stepKey === 'sec-1' || stepKey === 'organization') complete = Boolean(formData.customer_name?.trim() && formData.customer_group && formData.territory);
              else if (stepKey === 'sec-2' || stepKey === 'address_contact' || stepKey === 'address' || stepKey === 'contact') complete = Boolean(formData.primary_address_id || formData.primary_contact_name || formData.primary_contact_number || formData.salutation || (linkedAddressesData && linkedAddressesData.length > 0) || (linkedContactsData && linkedContactsData.length > 0));
              else if (stepKey === 'sec-4' || stepKey === 'tax_legal') complete = Boolean(formData.tax_registration_no || formData.tax_category || formData.trade_license_no);
              else if (stepKey === 'sec-5' || stepKey === 'financial') complete = Boolean(formData.currency || formData.credit_limit || formData.price_list || formData.payment_terms_template);
              else if (stepKey === 'sec-6' || stepKey === 'crm_sales') complete = Boolean(formData.lead_source || formData.sales_person || formData.sales_stage || formData.notes);
              else if (stepKey === 'sec-7' || stepKey === 'documents_kyc') complete = Boolean(formData.documents && formData.documents.length > 0);
              else if (stepKey === 'sec-8' || stepKey === 'internal_controls') complete = Boolean(formData.disabled || formData.is_frozen || formData.notes);
              else if (step.is_custom) {
                const secFields = getSectionCustomFields(stepKey);
                const reqFields = secFields.filter(f => f.required);
                if (reqFields.length > 0) {
                  complete = reqFields.every(f => Boolean(getFieldValue(f.fieldname)));
                } else if (secFields.length > 0) {
                  complete = secFields.some(f => Boolean(getFieldValue(f.fieldname)));
                } else {
                  complete = false;
                }
              }

              return (
                <div
                  key={step.id || step.key}
                  className={`clp-step-item ${isActive ? 'active' : ''} ${complete ? 'completed' : ''}`}
                  onClick={() => handleStepClick(step.id || step.key)}
                >
                  <div className="clp-step-badge">
                    {complete ? <Check size={12} strokeWidth={2.5} /> : (step.num || step.number)}
                  </div>
                  <div className="clp-step-info">
                    <span className="clp-step-title">{step.label || step.title}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {error && (
            <div className="error-banner">
              <AlertCircle size={18} color="#e74c3c" />
              <div style={{ fontSize: '13px', color: '#b02020', flex: 1 }}>
                {typeof error === 'string' ? error : JSON.stringify(error)}
              </div>
              <button onClick={() => setError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>—</button>
            </div>
          )}

          {/* Section 1: Organization Information */}
          <div
            data-section="sec-1"
            data-section-label="Organization"
            data-section-columns={customerCustom && typeof customerCustom.getSectionProperty === 'function' ? (customerCustom.getSectionProperty('sec-1')?.columns || 2) : 2}
            style={{
              display: (activeStep === 'sec-1' || activeStep === 'organization') && (!customerCustom || !customerCustom.isSectionHidden('sec-1')) ? 'block' : 'none',
              order: customerCustom && typeof customerCustom.getSectionOrder === 'function' ? customerCustom.getSectionOrder('sec-1', 1) : 1
            }}
          >
            <CollapsibleSection
              id="sec-1"
              number={STEP_CONFIG.find(s => s.id === 'sec-1' || s.key === 'sec-1')?.number || 1}
              title="Organization Information"
              subtitle="Primary company / individual details"
              defaultExpanded={true}
              footer={
                <div className="clp-section-footer">
                  <div />
                  <button type="button" className="clp-btn clp-btn-primary" onClick={handleNextStep}>
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              }
            >
              {(() => {
                // hoisted standard fields

                const { numCols, columnBuckets } = customerCustom && typeof customerCustom.getSectionGridProps === 'function'
                  ? customerCustom.getSectionGridProps('sec-1', 2, standardOrgFields)
                  : { numCols: 2, columnBuckets: [standardOrgFields.slice(0, 3), standardOrgFields.slice(3)] };

                return (
                  <div
                    className="clp-multi-column-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                      gap: '16px',
                      alignItems: 'start',
                      width: '100%'
                    }}
                  >
                    <div id="slot-section-sec-1" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    <div id="slot-section-organization" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    {columnBuckets.map((colItems, cIdx) => (
                      <div
                        key={`col-${cIdx}`}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                          minWidth: 0
                        }}
                      >
                        {colItems.map((item) => {
                          if (item.hidden) return null;
                          if (item.render) {
                            return (
                              <React.Fragment key={item.fieldname}>
                                {item.render()}
                              </React.Fragment>
                            );
                          }
                          if (item.is_custom) {
                            const cf = item.field || item;
                            if (!cf || !cf.fieldname) return null;
                            return (
                              <DynamicCustomField
                                key={cf.fieldname}
                                field={cf}
                                value={getFieldValue(cf.fieldname)}
                                onChange={(val) => setFieldValue(cf.fieldname, val)}
                                disabled={Boolean(cf.read_only || isFieldReadOnly(cf.fieldname))}
                              />
                            );
                          }
                          return null;
                        })}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </CollapsibleSection>
          </div>

          {/* Section 2: Address & Contact */}
          <div
            id="step-container-sec-2"
            style={{
              display: (activeStep === 'sec-2' || activeStep === 'address_contact' || activeStep === 'sec-2-addr' || activeStep === 'sec-2-contact') && (!customerCustom || (!customerCustom.isSectionHidden('sec-2-addr') || !customerCustom.isSectionHidden('sec-2-contact') || !customerCustom.isSectionHidden('sec-2'))) ? 'block' : 'none',
              order: customerCustom && typeof customerCustom.getSectionOrder === 'function' ? customerCustom.getSectionOrder('sec-2', 2) : 2
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {(() => {
                // hoisted standard fields

                // hoisted standard fields

                const addrGrid = customerCustom && typeof customerCustom.getSectionGridProps === 'function'
                  ? (customerCustom.getSectionGridProps('sec-2-addr', 2, addressFields) || customerCustom.getSectionGridProps('address', 2, addressFields))
                  : { numCols: 2, columnBuckets: [addressFields.slice(0, 2), addressFields.slice(2)] };

                const contactGrid = customerCustom && typeof customerCustom.getSectionGridProps === 'function'
                  ? (customerCustom.getSectionGridProps('sec-2-contact', 2, contactFields) || customerCustom.getSectionGridProps('contact', 2, contactFields))
                  : { numCols: 2, columnBuckets: [contactFields.slice(0, 2), contactFields.slice(2)] };

                const addrCols = addrGrid?.numCols || 2;
                const contactCols = contactGrid?.numCols || 2;

                return (
                  <>
                    {/* Section 02a: Address */}
                    <div
                      data-section="sec-2-addr"
                      data-section-label="Address"
                      data-section-columns={addrCols}
                      style={{
                        display: customerCustom?.isSectionHidden('sec-2-addr') || customerCustom?.isSectionHidden('address') ? 'none' : 'block'
                      }}
                    >
                      <CollapsibleSection
                        id="sec-2-addr"
                        number="01"
                        title="Address"
                        subtitle="Select or link primary customer address"
                        defaultExpanded={true}
                      >
                        <div style={{ marginBottom: '12px' }}>
                          <p style={{ fontSize: '12.5px', color: 'var(--clp-text-muted)', margin: 0 }}>
                            Select primary address to make the customer searchable with these fields
                          </p>
                        </div>
                        <div id="slot-section-sec-2-addr" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                        <div id="slot-section-address" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                        <div
                          className="clp-multi-column-grid"
                          style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${addrCols}, minmax(0, 1fr))`,
                            gap: '16px',
                            alignItems: 'start',
                            width: '100%'
                          }}
                        >
                          {addrGrid.columnBuckets.map((colItems, cIdx) => (
                            <div
                              key={`addr-col-${cIdx}`}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                                minWidth: 0
                              }}
                            >
                              {colItems.map((item) => {
                                if (item.hidden) return null;
                                if (item.render) {
                                  return (
                                    <React.Fragment key={item.fieldname}>
                                      {item.render()}
                                    </React.Fragment>
                                  );
                                }
                                if (item.is_custom) {
                                  const cf = item.field || item;
                                  if (!cf || !cf.fieldname) return null;
                                  return (
                                    <DynamicCustomField
                                      key={cf.fieldname}
                                      field={cf}
                                      value={getFieldValue(cf.fieldname)}
                                      onChange={(val) => setFieldValue(cf.fieldname, val)}
                                      disabled={Boolean(cf.read_only || isFieldReadOnly(cf.fieldname))}
                                    />
                                  );
                                }
                                return null;
                              })}
                            </div>
                          ))}
                        </div>
                      </CollapsibleSection>
                    </div>

                    {/* Section 02b: Contact */}
                    <div
                      data-section="sec-2-contact"
                      data-section-label="Contact"
                      data-section-columns={contactCols}
                      style={{
                        display: customerCustom?.isSectionHidden('sec-2-contact') || customerCustom?.isSectionHidden('contact') ? 'none' : 'block'
                      }}
                    >
                      <CollapsibleSection
                        id="sec-2-contact"
                        number="02"
                        title="Contact"
                        subtitle="Primary contact person and communication details"
                        defaultExpanded={true}
                        footer={
                          <div className="clp-section-footer">
                            <button type="button" className="clp-btn clp-btn-ghost" onClick={handlePrevStep}>
                              <ChevronLeft size={14} /> Previous
                            </button>
                            <button type="button" className="clp-btn clp-btn-primary" onClick={handleNextStep}>
                              Next <ChevronRight size={14} />
                            </button>
                          </div>
                        }
                      >
                        <div id="slot-section-sec-2-contact" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                        <div id="slot-section-contact" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                        <div
                          className="clp-multi-column-grid"
                          style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${contactCols}, minmax(0, 1fr))`,
                            gap: '16px',
                            alignItems: 'start',
                            width: '100%'
                          }}
                        >
                          {contactGrid.columnBuckets.map((colItems, cIdx) => (
                            <div
                              key={`contact-col-${cIdx}`}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                                minWidth: 0
                              }}
                            >
                              {colItems.map((item) => {
                                if (item.hidden) return null;
                                if (item.render) {
                                  return (
                                    <React.Fragment key={item.fieldname}>
                                      {item.render()}
                                    </React.Fragment>
                                  );
                                }
                                if (item.is_custom) {
                                  const cf = item.field || item;
                                  if (!cf || !cf.fieldname) return null;
                                  return (
                                    <DynamicCustomField
                                      key={cf.fieldname}
                                      field={cf}
                                      value={getFieldValue(cf.fieldname)}
                                      onChange={(val) => setFieldValue(cf.fieldname, val)}
                                      disabled={Boolean(cf.read_only || isFieldReadOnly(cf.fieldname))}
                                    />
                                  );
                                }
                                return null;
                              })}
                            </div>
                          ))}
                        </div>
                      </CollapsibleSection>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Section 4: Tax & Legal */}
          <div
            data-section="sec-4"
            data-section-label="Tax & Legal"
            data-section-columns={customerCustom && typeof customerCustom.getSectionProperty === 'function' ? (customerCustom.getSectionProperty('sec-4')?.columns || 2) : 2}
            style={{
              display: (activeStep === 'sec-4' || activeStep === 'tax_legal') && (!customerCustom || !customerCustom.isSectionHidden('sec-4')) ? 'block' : 'none',
              order: customerCustom && typeof customerCustom.getSectionOrder === 'function' ? customerCustom.getSectionOrder('sec-4', 3) : 3
            }}
          >
            <CollapsibleSection
              id="sec-4"
              number={STEP_CONFIG.find(s => s.id === 'sec-4' || s.key === 'sec-4')?.number || 3}
              title="Tax & Legal Information"
              subtitle="TRN, commercial trade license & VAT registration"
              defaultExpanded={true}
              footer={
                <div className="clp-section-footer">
                  <button type="button" className="clp-btn clp-btn-ghost" onClick={handlePrevStep}>
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <button type="button" className="clp-btn clp-btn-primary" onClick={handleNextStep}>
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              }
            >
              {(() => {
                // hoisted standard fields

                const { numCols, columnBuckets } = customerCustom && typeof customerCustom.getSectionGridProps === 'function'
                  ? customerCustom.getSectionGridProps('sec-4', 2, standardTaxFields)
                  : { numCols: 2, columnBuckets: [standardTaxFields.slice(0, 3), standardTaxFields.slice(3)] };

                return (
                  <div
                    className="clp-multi-column-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                      gap: '16px',
                      alignItems: 'start',
                      width: '100%'
                    }}
                  >
                    <div id="slot-section-sec-4" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    <div id="slot-section-tax_legal" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    {columnBuckets.map((colItems, cIdx) => (
                      <div
                        key={`col-${cIdx}`}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                          minWidth: 0
                        }}
                      >
                        {colItems.map((item) => {
                          if (item.hidden) return null;
                          if (item.render) {
                            return (
                              <React.Fragment key={item.fieldname}>
                                {item.render()}
                              </React.Fragment>
                            );
                          }
                          if (item.is_custom) {
                            const cf = item.field || item;
                            if (!cf || !cf.fieldname) return null;
                            return (
                              <DynamicCustomField
                                key={cf.fieldname}
                                field={cf}
                                value={getFieldValue(cf.fieldname)}
                                onChange={(val) => setFieldValue(cf.fieldname, val)}
                                disabled={Boolean(cf.read_only || isFieldReadOnly(cf.fieldname))}
                              />
                            );
                          }
                          return null;
                        })}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </CollapsibleSection>
          </div>

          {/* Section 5: Financial Settings */}
          <div
            data-section="sec-5"
            data-section-label="Financial"
            data-section-columns="2"
            style={{
              display: (activeStep === 'sec-5' || activeStep === 'financial') && (!customerCustom || !customerCustom.isSectionHidden('sec-5')) ? 'block' : 'none',
              order: customerCustom && typeof customerCustom.getSectionOrder === 'function' ? customerCustom.getSectionOrder('sec-5', 4) : 4
            }}
          >
            <CollapsibleSection
              id="sec-5"
              number={STEP_CONFIG.find(s => s.id === 'sec-5' || s.key === 'sec-5')?.number || 4}
              title="Financial Settings"
              subtitle="Default currency, payment terms, credit limits & bank accounts"
              defaultExpanded={true}
              footer={
                <div className="clp-section-footer">
                  <button type="button" className="clp-btn clp-btn-ghost" onClick={handlePrevStep}>
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <button type="button" className="clp-btn clp-btn-primary" onClick={handleNextStep}>
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              }
            >
              {(() => {
                // hoisted standard fields

                const { numCols, columnBuckets } = customerCustom && typeof customerCustom.getSectionGridProps === 'function'
                  ? customerCustom.getSectionGridProps('sec-5', 2, standardFinancialFields)
                  : { numCols: 2, columnBuckets: [standardFinancialFields.slice(0, 2), standardFinancialFields.slice(2)] };

                return (
                  <div
                    className="clp-multi-column-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                      gap: '16px',
                      alignItems: 'start',
                      width: '100%'
                    }}
                  >
                    <div id="slot-section-sec-5" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    <div id="slot-section-financial" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    {columnBuckets.map((colItems, cIdx) => (
                      <div
                        key={`col-${cIdx}`}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                          minWidth: 0
                        }}
                      >
                        {colItems.map((item) => {
                          if (item.hidden) return null;
                          if (item.render) {
                            return (
                              <React.Fragment key={item.fieldname}>
                                {item.render()}
                              </React.Fragment>
                            );
                          }
                          if (item.is_custom) {
                            const cf = item.field || item;
                            if (!cf || !cf.fieldname) return null;
                            return (
                              <DynamicCustomField
                                key={cf.fieldname}
                                field={cf}
                                value={getFieldValue(cf.fieldname)}
                                onChange={(val) => setFieldValue(cf.fieldname, val)}
                                disabled={isFieldReadOnly(cf.fieldname)}
                              />
                            );
                          }
                          return null;
                        })}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Bank Accounts Section */}
              <div style={{ marginTop: 24 }}>
                <div className="customer-card-header" style={{ paddingLeft: 0, borderBottom: "2px solid #f1f5f9" }}>
                  <div className="customer-card-header-left">
                    <div className="customer-card-title" style={{ fontSize: 13 }}>Bank Accounts</div>
                  </div>
                </div>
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
                      {formData.bank_accounts.map((bank, idx) => (
                        <tr key={idx}>
                          {editingBankIndex === idx ? (
                            <>
                              <td colSpan={5}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, padding: '8px 0' }}>
                                  <input className="customer-input" style={{ height: 36 }} placeholder="Bank Name *"
                                    value={editingBank.bank_name}
                                    onChange={e => setEditingBank({ ...editingBank, bank_name: e.target.value })} />
                                  <input className="customer-input" style={{ height: 36 }} placeholder="Account Name"
                                    value={editingBank.account_name || ''}
                                    onChange={e => setEditingBank({ ...editingBank, account_name: e.target.value })} />
                                  <input className="customer-input" style={{ height: 36 }} placeholder="Account Number *"
                                    value={editingBank.account_number}
                                    onChange={e => setEditingBank({ ...editingBank, account_number: e.target.value })} />
                                  <input className="customer-input" style={{ height: 36 }} placeholder="IBAN"
                                    value={editingBank.iban || ''}
                                    onChange={e => setEditingBank({ ...editingBank, iban: e.target.value })} />
                                  <input className="customer-input" style={{ height: 36 }} placeholder="SWIFT"
                                    value={editingBank.swift_code || ''}
                                    onChange={e => setEditingBank({ ...editingBank, swift_code: e.target.value })} />
                                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                                    <input type="checkbox" checked={editingBank.is_primary_account || false}
                                      onChange={e => setEditingBank({ ...editingBank, is_primary_account: e.target.checked })} />
                                    Primary
                                  </label>
                                </div>
                              </td>
                              <td>
                                <div className="child-table-actions">
                                  <button className="child-btn" style={{ color: '#099268' }}
                                    onClick={() => handleUpdateBank(idx)}>✕</button>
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
                              <td>{bank.is_primary_account ? '?' : ''}</td>
                              <td>
                                <div className="child-table-actions">
                                  <button className="child-btn" title="Edit"
                                    onClick={() => { setEditingBankIndex(idx); setEditingBank({ ...bank }); }}>
                                    <Edit2 size={13} />
                                  </button>
                                  <button className="child-btn child-btn-delete" onClick={() => removeBankAccount(idx)}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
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
                        className="customer-input"
                        placeholder="Bank Name *"
                        value={newBankAccount.bank_name}
                        onChange={e => setNewBankAccount({ ...newBankAccount, bank_name: e.target.value })}
                      />
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="Account Name *"
                        value={newBankAccount.account_name}
                        onChange={e => setNewBankAccount({ ...newBankAccount, account_name: e.target.value })}
                      />
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="Account Number *"
                        value={newBankAccount.account_number}
                        onChange={e => setNewBankAccount({ ...newBankAccount, account_number: e.target.value })}
                      />
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="IBAN"
                        value={newBankAccount.iban}
                        onChange={e => setNewBankAccount({ ...newBankAccount, iban: e.target.value })}
                      />
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="SWIFT Code"
                        value={newBankAccount.swift_code}
                        onChange={e => setNewBankAccount({ ...newBankAccount, swift_code: e.target.value })}
                      />
                      <select
                        className="customer-select"
                        value={newBankAccount.currency}
                        onChange={e => setNewBankAccount({ ...newBankAccount, currency: e.target.value })}
                      >
                        {meta.currencies?.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="customer-checkbox-group">
                      <label className="customer-checkbox">
                        <input
                          type="checkbox"
                          checked={newBankAccount.is_primary_account}
                          onChange={e => setNewBankAccount({ ...newBankAccount, is_primary_account: e.target.checked })}
                        />
                        <span>Primary Account</span>
                      </label>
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
                {/* Custom fields in Financial section */}
                {renderCustomFieldsForSection('sec-5', 'Financial')}
              </div>
            </CollapsibleSection>
          </div>

          {/* Section 6: CRM & Sales */}
          <div
            data-section="sec-6"
            data-section-label="CRM & Sales"
            data-section-columns="2"
            style={{
              display: (activeStep === 'sec-6' || activeStep === 'crm_sales') && (!customerCustom || !customerCustom.isSectionHidden('sec-6')) ? 'block' : 'none',
              order: customerCustom && typeof customerCustom.getSectionOrder === 'function' ? customerCustom.getSectionOrder('sec-6', 5) : 5
            }}
          >
            <CollapsibleSection
              id="sec-6"
              number={STEP_CONFIG.find(s => s.id === 'sec-6' || s.key === 'sec-6')?.number || 5}
              title="CRM & Sales"
              subtitle="Salesperson, stage, lead source & business revenue"
              defaultExpanded={true}
              footer={
                <div className="clp-section-footer">
                  <button type="button" className="clp-btn clp-btn-ghost" onClick={handlePrevStep}>
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <button type="button" className="clp-btn clp-btn-primary" onClick={handleNextStep}>
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              }
            >
              {(() => {
                // hoisted standard fields

                const { numCols, columnBuckets } = customerCustom && typeof customerCustom.getSectionGridProps === 'function'
                  ? customerCustom.getSectionGridProps('sec-6', 2, standardCrmFields)
                  : { numCols: 2, columnBuckets: [standardCrmFields.slice(0, 4), standardCrmFields.slice(4)] };

                return (
                  <div
                    className="clp-multi-column-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                      gap: '16px',
                      alignItems: 'start',
                      width: '100%'
                    }}
                  >
                    <div id="slot-section-sec-6" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    <div id="slot-section-crm_sales" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    {columnBuckets.map((colItems, cIdx) => (
                      <div
                        key={`col-${cIdx}`}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                          minWidth: 0
                        }}
                      >
                        {colItems.map((item) => {
                          if (item.hidden) return null;
                          if (item.render) {
                            return (
                              <React.Fragment key={item.fieldname}>
                                {item.render()}
                              </React.Fragment>
                            );
                          }
                          if (item.is_custom) {
                            const cf = item.field || item;
                            if (!cf || !cf.fieldname) return null;
                            return (
                              <DynamicCustomField
                                key={cf.fieldname}
                                field={cf}
                                value={getFieldValue(cf.fieldname)}
                                onChange={(val) => setFieldValue(cf.fieldname, val)}
                                disabled={isFieldReadOnly(cf.fieldname)}
                              />
                            );
                          }
                          return null;
                        })}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </CollapsibleSection>
          </div>

          {/* Section 7: Documents / KYC */}
          <div
            data-section="sec-7"
            data-section-label="Documents & KYC"
            data-section-columns="1"
            style={{
              display: (activeStep === 'sec-7' || activeStep === 'documents_kyc') && (!customerCustom || !customerCustom.isSectionHidden('sec-7')) ? 'block' : 'none',
              order: customerCustom && typeof customerCustom.getSectionOrder === 'function' ? customerCustom.getSectionOrder('sec-7', 6) : 6
            }}
          >
            <CollapsibleSection
              id="sec-7"
              number={STEP_CONFIG.find(s => s.id === 'sec-7' || s.key === 'sec-7')?.number || 6}
              title="Documents & KYC"
              subtitle="Customer verification, trade certificates & file uploads"
              defaultExpanded={true}
              footer={
                <div className="clp-section-footer">
                  <button type="button" className="clp-btn clp-btn-ghost" onClick={handlePrevStep}>
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <button type="button" className="clp-btn clp-btn-primary" onClick={handleNextStep}>
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              }
            >
              <div className="child-table-container">
                <table className="child-table">
                  <thead>
                    <tr>
                      <th>Document Type</th>
                      <th>Document Number</th>
                      <th>Issue Date</th>
                      <th>Expiry Date</th>
                      <th>Attachment</th>
                      <th>Status</th>
                      <th style={{ width: '60px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.documents.map((doc, idx) => {
                      const isExpired = doc.expiry_date && new Date(doc.expiry_date) < new Date();
                      const expiringSoon = doc.expiry_date && !isExpired &&
                        new Date(doc.expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

                      return editingDocIndex === idx ? (
                        // EDIT ROW
                        <tr key={idx}>
                          <td>
                            <select className="customer-select" style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                              value={editingDoc.document_type}
                              onChange={e => setEditingDoc({ ...editingDoc, document_type: e.target.value })}>
                              {["Passport", "National ID", "Trade License", "VAT Certificate",
                                "Bank Statement", "Utility Bill", "Company MOA", "Power of Attorney"]
                                .map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </td>
                          <td>
                            <input className="customer-input" style={{ height: 36, padding: '0 8px', fontSize: 13 }} placeholder="Document Number"
                              value={editingDoc.document_number || ''}
                              onChange={e => setEditingDoc({ ...editingDoc, document_number: e.target.value })} />
                          </td>
                          <td>
                            <input className="customer-input" style={{ height: 36, padding: '0 8px', fontSize: 13 }} type="date" placeholder="Issue Date"
                              value={editingDoc.issue_date || ''}
                              onChange={e => setEditingDoc({ ...editingDoc, issue_date: e.target.value })}
                              onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                          </td>
                          <td>
                            <input className="customer-input" style={{ height: 36, padding: '0 8px', fontSize: 13 }} type="date" placeholder="Expiry Date"
                              value={editingDoc.expiry_date || ''}
                              onChange={e => setEditingDoc({ ...editingDoc, expiry_date: e.target.value })}
                              onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                          </td>
                          <td>
                            {editingDoc.attachment ? (
                              <span style={{ fontSize: 12, color: '#099268', fontWeight: 600 }}>{editingDoc.attachment.name}</span>
                            ) : (
                              <span style={{ color: '#cbd5e1' }}>—</span>
                            )}
                          </td>
                          <td>
                            <select className="customer-select" style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                              value={editingDoc.verification_status || 'Pending'}
                              onChange={e => setEditingDoc({ ...editingDoc, verification_status: e.target.value })}>
                              <option>Pending</option><option>Verified</option><option>Rejected</option>
                            </select>
                          </td>
                          <td>
                            <div className="child-table-actions">
                              <button className="child-btn" style={{ color: '#099268' }}
                                onClick={() => handleUpdateDoc(idx)}>✕</button>
                              <button className="child-btn child-btn-delete"
                                onClick={() => { setEditingDocIndex(null); setEditingDoc(null); }}>✕</button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        // VIEW ROW
                        <tr key={idx}>
                          <td style={{ fontWeight: 500 }}>{doc.document_type}</td>
                          <td>{doc.document_number || '—'}</td>
                          <td>{doc.issue_date || '—'}</td>
                          <td>
                            {doc.expiry_date ? (
                              <span style={{ color: isExpired ? '#e11d48' : expiringSoon ? '#d97706' : '#1e293b', fontWeight: isExpired || expiringSoon ? 600 : 400 }}>
                                {doc.expiry_date}
                                {isExpired && <span style={{ marginLeft: 6, fontSize: 10, background: '#fee2e2', color: '#e11d48', padding: '1px 6px', borderRadius: 10, fontWeight: 700 }}>EXPIRED</span>}
                                {expiringSoon && <span style={{ marginLeft: 6, fontSize: 10, background: '#fef3c7', color: '#d97706', padding: '1px 6px', borderRadius: 10, fontWeight: 700 }}>SOON</span>}
                              </span>
                            ) : '—'}
                          </td>
                          <td>
                            {doc.attachment ? (
                              <a href={doc.attachment.base64} download={doc.attachment.name}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#099268', fontWeight: 600, textDecoration: 'none', padding: '4px 10px', background: '#ecfdf5', borderRadius: 20, border: '1px solid #6ee7b7' }}>
                                <FileText size={11} />{doc.attachment.name}
                              </a>
                            ) : <span style={{ color: '#cbd5e1' }}>—</span>}
                          </td>
                          <td>
                            <span style={{
                              display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                              background: doc.verification_status === 'Verified' ? '#ecfdf5' : doc.verification_status === 'Rejected' ? '#fef2f2' : '#fff7ed',
                              color: doc.verification_status === 'Verified' ? '#065f46' : doc.verification_status === 'Rejected' ? '#991b1b' : '#92400e'
                            }}>
                              {doc.verification_status}
                            </span>
                          </td>
                          <td>
                            <div className="child-table-actions">
                              <button className="child-btn" title="Edit"
                                onClick={() => { setEditingDocIndex(idx); setEditingDoc({ ...doc }); }}>
                                <Edit2 size={13} />
                              </button>
                              <button className="child-btn child-btn-delete" onClick={() => removeDocument(idx)}>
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

              {!showAddDocument ? (
                <div className="add-row-btn" onClick={() => setShowAddDocument(true)}>
                  <Plus size={14} /> Upload Document
                </div>
              ) : (
                <div className="add-form">
                  <div className="add-form-title">New Document</div>

                  <div className="add-form-grid">
                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Document Type <span className="clp-required">*</span>
                      </label>
                      <select
                        className="customer-select"
                        value={newDocument.document_type}
                        onChange={e => setNewDocument(prev => ({ ...prev, document_type: e.target.value }))}
                      >
                        <option value="">Select Document Type</option>
                        {(meta.document_types?.length ? meta.document_types : [
                          "Passport", "National ID", "Trade License",
                          "VAT Certificate", "Bank Statement", "Utility Bill",
                          "Company MOA", "Power of Attorney"
                        ]).map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Document Number
                      </label>
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="e.g. A12345678"
                        value={newDocument.document_number}
                        onChange={e => setNewDocument(prev => ({ ...prev, document_number: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Issuing Authority
                      </label>
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="e.g. Ministry of Interior"
                        value={newDocument.issuing_authority}
                        onChange={e => setNewDocument(prev => ({ ...prev, issuing_authority: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Issue Date
                      </label>
                      <input
                        type="date"
                        className="customer-input"
                        value={newDocument.issue_date}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={e => setNewDocument(prev => ({ ...prev, issue_date: e.target.value }))}
                        onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      />
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Expiry Date
                      </label>
                      <input
                        type="date"
                        className="customer-input"
                        value={newDocument.expiry_date}
                        onChange={e => setNewDocument(prev => ({ ...prev, expiry_date: e.target.value }))}
                        onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      />
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Verification Status
                      </label>
                      <select
                        className="customer-select"
                        value={newDocument.verification_status}
                        onChange={e => setNewDocument(prev => ({ ...prev, verification_status: e.target.value }))}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Verified">Verified</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ marginTop: 20 }}>
                    <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                      Attachment{' '}
                      <span style={{ color: '#94a3b8', fontSize: 11, fontWeight: 400, textTransform: 'none' }}>
                        PDF, JPG or PNG — max 5MB
                      </span>
                    </label>

                    {newDocument.attachment ? (
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '12px 16px', background: '#ecfdf5',
                        border: '1.5px solid #6ee7b7', borderRadius: 12
                      }}>
                        <div style={{
                          width: 38, height: 38, borderRadius: 8, flexShrink: 0,
                          background: '#d1fae5', display: 'flex',
                          alignItems: 'center', justifyContent: 'center'
                        }}>
                          <FileText size={18} color="#099268" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: 13, fontWeight: 600, color: '#065f46',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                          }}>
                            {newDocument.attachment.name}
                          </div>
                          <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                            {(newDocument.attachment.size / 1024).toFixed(1)} KB
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setNewDocument(prev => ({ ...prev, attachment: null }))}
                          style={{
                            width: 28, height: 28, borderRadius: 6, flexShrink: 0,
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
                          gap: 10, padding: '32px 20px', cursor: 'pointer',
                          border: '2px dashed #cbd5e1', borderRadius: 12,
                          background: '#f8fafc', transition: 'all 0.2s'
                        }}
                        onDragOver={e => {
                          e.preventDefault();
                          e.currentTarget.style.borderColor = '#099268';
                          e.currentTarget.style.background = '#f0fdf4';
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
                          width: 48, height: 48, borderRadius: 12,
                          background: '#e2e8f0', display: 'flex',
                          alignItems: 'center', justifyContent: 'center'
                        }}>
                          <Upload size={22} color="#64748b" />
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>
                            Click to upload or drag & drop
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

                  <div className="add-form-actions" style={{ marginTop: 20 }}>
                    <button
                      className="add-form-btn add-form-btn-secondary"
                      onClick={() => {
                        setShowAddDocument(false);
                        setNewDocument({
                          document_type: "", document_number: "",
                          issuing_authority: "", issue_date: "",
                          expiry_date: "", attachment: null,
                          verification_status: "Pending"
                        });
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="add-form-btn add-form-btn-primary"
                      onClick={handleAddDocument}
                    >
                      Add Document
                    </button>
                  </div>
                </div>
              )}
              <div className="clp-form-grid-2 customer-grid" style={{ marginTop: '16px' }}>
                <div id="slot-section-sec-7" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                <div id="slot-section-documents_kyc" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                {renderCustomFieldsForSection('sec-7', 'Documents & KYC')}
              </div>
            </CollapsibleSection>
          </div>

          {/* Custom Sections from Saved Layout */}
          {customSections.map((sec, sIdx) => {
            const activeStepObj = STEP_CONFIG.find(s => s.id === activeStep || s.key === activeStep);
            const isSecActive =
              activeStep === sec.key ||
              activeStep === `custom-sec-${sec.key}` ||
              activeStep === sec.id ||
              Boolean(customerCustom?.doesSectionBelongToTab?.(sec, activeStepObj || activeStep));
            const isHidden = customerCustom.isSectionHidden(sec.key) || customerCustom.isSectionHidden(sec.label) || sec.hidden;
            const secCustomFields = Array.from(new Set([
              ...getSectionCustomFields(sec.key),
              ...(sec.label ? getSectionCustomFields(sec.label) : [])
            ].map(f => f.fieldname))).map(fn => {
              return (getSectionCustomFields(sec.key).find(f => f.fieldname === fn) ||
                      getSectionCustomFields(sec.label).find(f => f.fieldname === fn));
            });
            const stepObj = STEP_CONFIG.find(s => s.id === sec.key || s.id === `custom-sec-${sec.key}` || s.key === sec.key || s.id === sec.id);
            const stepNum = stepObj?.num || stepObj?.number || (8 + sIdx);
            const isCurLastStep = STEP_CONFIG.findIndex(s => s.id === sec.key || s.key === sec.key || s.id === sec.id) === STEP_CONFIG.length - 1;

            return (
              <div
                key={sec.key || `custom-sec-${sIdx}`}
                data-section={sec.key}
                data-section-label={sec.label || sec.title || `Custom Section ${sIdx + 1}`}
                data-section-columns={sec.columns || 2}
                style={{
                  display: isSecActive && !isHidden ? 'block' : 'none',
                  order: customerCustom && typeof customerCustom.getSectionOrder === 'function' ? customerCustom.getSectionOrder(sec.key, 8 + sIdx) : (8 + sIdx)
                }}
              >
                <CollapsibleSection
                  id={`custom-sec-${sec.key}`}
                  number={stepNum}
                  title={sec.label || sec.title || `Custom Section ${sIdx + 1}`}
                  subtitle={sec.desc || "Tenant-defined custom section"}
                  defaultExpanded={true}
                  footer={
                    <div className="clp-section-footer">
                      <button type="button" className="clp-btn clp-btn-ghost" onClick={handlePrevStep}>
                        <ChevronLeft size={14} /> Previous
                      </button>
                      {isCurLastStep ? (
                        canSubmitCustomer ? (
                          <button
                            type="button"
                            className="clp-btn clp-btn-primary"
                            onClick={handleSubmit}
                            disabled={saving}
                          >
                            <Check size={14} strokeWidth={2.5} style={{ marginRight: 4 }} />
                            {saving ? 'Saving...' : (editingCustomer ? 'Update Customer' : 'Save Customer')}
                          </button>
                        ) : null
                      ) : (
                        <button type="button" className="clp-btn clp-btn-primary" onClick={handleNextStep}>
                          Next <ChevronRight size={14} />
                        </button>
                      )}
                    </div>
                  }
                >
                  {(() => {
                    const { numCols, columnBuckets } = customerCustom && typeof customerCustom.getSectionGridProps === 'function'
                      ? customerCustom.getSectionGridProps(sec.key, sec.columns || 2, [])
                      : {
                          numCols: sec.columns || 2,
                          columnBuckets: [secCustomFields]
                        };

                    return (
                      <div
                        className="clp-multi-column-grid"
                        style={{
                          display: 'grid',
                          gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                          gap: '16px',
                          alignItems: 'start',
                          width: '100%'
                        }}
                      >
                        <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'none' }}></div>
                        <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'none' }}></div>
                        {sec.label && <div id={`slot-section-${toSnake(sec.label)}`} className="section-dynamic-slot" style={{ display: 'none' }}></div>}
                        <div id={`slot-section-custom-sec-${sec.key}`} className="section-dynamic-slot" style={{ display: 'none' }}></div>
                        {columnBuckets.map((colItems, cIdx) => (
                          <div
                            key={`col-${cIdx}`}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '16px',
                              minWidth: 0
                            }}
                          >
                            {colItems.map((item) => {
                              const cf = item.field || item;
                              if (!cf || !cf.fieldname || cf.hidden) return null;
                              return (
                                <DynamicCustomField
                                  key={cf.fieldname}
                                  field={cf}
                                  value={getFieldValue(cf.fieldname)}
                                  onChange={(val) => setFieldValue(cf.fieldname, val)}
                                  disabled={Boolean(cf.read_only || isFieldReadOnly(cf.fieldname))}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </CollapsibleSection>
              </div>
            );
          })}



          {/* Section 8: Internal Controls */}
          <div
            data-section="sec-8"
            data-section-label="Internal Controls"
            data-section-columns="2"
            style={{
              display: (activeStep === 'sec-8' || activeStep === 'internal_controls') && (!customerCustom || !customerCustom.isSectionHidden('sec-8')) ? 'block' : 'none',
              order: customerCustom && typeof customerCustom.getSectionOrder === 'function' ? customerCustom.getSectionOrder('sec-8', 7) : 7
            }}
          >
            <CollapsibleSection
              id="sec-8"
              number={STEP_CONFIG.find(s => s.id === 'sec-8' || s.key === 'sec-8')?.number || 7}
              title="Internal Controls"
              subtitle="Account freeze, disablement flags and administrative notes"
              defaultExpanded={true}
              footer={
                <div className="clp-section-footer">
                  <button type="button" className="clp-btn clp-btn-ghost" onClick={handlePrevStep}>
                    <ChevronLeft size={14} /> Previous
                  </button>
                  {STEP_CONFIG.findIndex(s => s.id === 'sec-8' || s.key === 'sec-8') === STEP_CONFIG.length - 1 ? (
                    canSubmitCustomer ? (
                      <button
                        type="button"
                        className="clp-btn clp-btn-primary"
                        onClick={handleSubmit}
                        disabled={saving}
                      >
                        <Check size={14} strokeWidth={2.5} style={{ marginRight: 4 }} />
                        {saving ? 'Saving...' : (editingCustomer ? 'Update Customer' : 'Save Customer')}
                      </button>
                    ) : null
                  ) : (
                    <button type="button" className="clp-btn clp-btn-primary" onClick={handleNextStep}>
                      Next <ChevronRight size={14} />
                    </button>
                  )}
                </div>
              }
            >
              {(() => {
                // hoisted standard fields

                const { numCols, columnBuckets } = customerCustom && typeof customerCustom.getSectionGridProps === 'function'
                  ? customerCustom.getSectionGridProps('sec-8', 2, standardInternalControlFields)
                  : { numCols: 2, columnBuckets: [standardInternalControlFields.slice(0, 3), standardInternalControlFields.slice(3)] };

                return (
                  <div
                    className="clp-multi-column-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                      gap: '16px',
                      alignItems: 'start',
                      width: '100%'
                    }}
                  >
                    <div id="slot-section-sec-8" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    <div id="slot-section-internal_controls" className="section-dynamic-slot" style={{ display: 'none' }}></div>
                    {columnBuckets.map((colItems, cIdx) => (
                      <div
                        key={`col-${cIdx}`}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                          minWidth: 0
                        }}
                      >
                        {colItems.map((item) => {
                          if (item.hidden) return null;
                          if (item.render) {
                            return (
                              <React.Fragment key={item.fieldname}>
                                {item.render()}
                              </React.Fragment>
                            );
                          }
                          if (item.is_custom) {
                            const cf = item.field || item;
                            if (!cf || !cf.fieldname) return null;
                            return (
                              <DynamicCustomField
                                key={cf.fieldname}
                                field={cf}
                                value={getFieldValue(cf.fieldname)}
                                onChange={(val) => setFieldValue(cf.fieldname, val)}
                                disabled={isFieldReadOnly(cf.fieldname)}
                              />
                            );
                          }
                          return null;
                        })}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </CollapsibleSection>
          </div>
        </div>
      </main>

    </div>
  );

  return (
    <>
      <style>{modalCss}</style>
      <style>{addFormStyles}</style>

      {isPage ? (
        pageModalContent
      ) : (
        <div className="customer-modal-overlay" onClick={handleMainClose}>
          <div onClick={e => e.stopPropagation()} style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {pageModalContent}
          </div>
        </div>
      )}

      {/* Customize Form Modal */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Customer"
        defaultSections={DEFAULT_CUSTOMER_SECTIONS}
        onSave={() => {
          if (customerCustom && typeof customerCustom.refresh === 'function') {
            customerCustom.refresh();
          }
        }}
      />

      {/* URL Parameter Driven Sub-modals */}
      {activeSubModal === 'new-territory' && (
        <div className="sub-modal-overlay" onClick={closeSubModal}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <NewTerritoryPage
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newTerritoryName) => {
                await refreshTerritories();
                if (newTerritoryName) {
                  handleChange("territory", newTerritoryName);
                }
                closeSubModal();
              }}
            />
          </div>
        </div>
      )}

      {/* Add this block to the bottom of CustomerModal.jsx */}
      {activeSubModal === 'new-campaign' && (
        <CampaignModal
          isOpen={true}
          onClose={closeSubModal}
          onSubmit={async (newCampaign) => {
            // 1. Refresh your campaign list
            await refreshCampaigns();

            // 2. Update the form data with the new campaign name
            if (newCampaign?.campaign_name) {
              handleChange("campaign", newCampaign.campaign_name);
            }

            // 3. Close the sub-modal
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-currency' && (
        <CurrencyCreateForm
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newCurrencyName) => {
            await refreshCurrencies();
            const name = typeof newCurrencyName === "string"
              ? newCurrencyName
              : (newCurrencyName?.currency_name || newCurrencyName?.name || newCurrencyName?.code);
            if (name) handleChange("currency", name);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-sales-stage' && (
        <SalesStageModal
          isOpen={true}
          onClose={closeSubModal}
          isEditing={false}
          editingStage={null}
          onSuccess={async (newName) => {
            await refreshSalesStages();
            if (newName) handleChange("sales_stage", newName);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-tax-category' && (
        <TaxCategoryModal
          isOpen={true}
          onClose={closeSubModal}
          onSubmit={async (newTaxCategory) => {
            await refreshTaxCategories();
            if (newTaxCategory?.title) handleChange("tax_category", newTaxCategory.title);
            closeSubModal();
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {activeSubModal === 'new-payment-terms-template' && (
        <div className="sub-modal-overlay" onClick={closeSubModal}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 1200 }}>
            <PaymentTermsTemplateModal
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newTemplate) => {
                await refreshPaymentTermsTemplates();
                if (newTemplate?.template_name) handleChange("payment_terms_template", newTemplate.template_name);
                closeSubModal();
              }}
              isEditing={false}
              initialData={null}
            />
          </div>
        </div>
      )}

      {activeSubModal === 'new-salutation' && (
        <AddSalutation
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newSalutationName) => {
            await refreshSalutations();
            if (newSalutationName) handleChange("salutation", newSalutationName);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-address' && (
        <div className="sub-modal-overlay" onClick={closeSubModal}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <AddressModal
              isOpen={true}
              onClose={closeSubModal}
              // Notice we are using onSubmit here, matching AddressModal's props!
              onSubmit={async (newAddressData) => {
                const token = localStorage.getItem('access_token');

                // 1. Extract ID (fallback to address_id or name depending on your API)
                const addressId = newAddressData?.id || newAddressData?.address_id || newAddressData?.name;

                if (newAddressData && addressId) {
                  // 2. Inject into local array instantly
                  setLinkedAddressesData(prev => {
                    const exists = prev.find(a => a.id === addressId);
                    return exists ? prev : [...prev, { ...newAddressData, id: addressId }];
                  });

                  // 3. Auto-select in the main form
                  handleChange("primary_address_id", addressId);

                  // Format the display text carefully to match the dropdown mapping
                  const displayText = `${newAddressData.address_type || 'Billing'}: ${newAddressData.address_line1 || newAddressData.building_name || ''} ${newAddressData.address_line2 || newAddressData.street || ''}, ${newAddressData.city || ''}`;
                  handleChange("primary_address_text", displayText);
                }

                // 4. Close the modal and silently refresh backend list
                closeSubModal();
                await fetchLinkedAddresses(token);
              }}
            />
          </div>
        </div>
      )}



      {activeSubModal === 'new-customer-group' && (
        <CustomerGroupModal
          isOpen={true}
          onClose={closeSubModal}
          onSubmit={async (newGroup) => {
            await refreshCustomerGroups();
            if (newGroup?.group_name) handleChange("customer_group", newGroup.group_name);
            closeSubModal();
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {activeSubModal === 'new-gender' && (
        <NewGenderPage
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newGenderName) => {
            await refreshGenders();
            if (newGenderName) handleChange("gender", newGenderName);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-lead-source' && (
        <NewSourcePage
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newSourceName) => {
            await refreshSources();
            if (newSourceName) handleChange("lead_source", newSourceName);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-country' && (
        <CountryCreateForm
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newCountryName) => {
            await refreshCountries();
            if (newCountryName) setNewAddress({ ...newAddress, country: newCountryName });
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-price-list' && (
        <PriceListModal
          isOpen={true}
          onClose={closeSubModal}
          onSubmit={async (newPriceList) => {
            await refreshPriceLists();
            if (newPriceList?.price_list_name) handleChange("price_list", newPriceList.price_list_name);
            closeSubModal();
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {/* Advanced Search Modal (Also controlled by URL) */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={
            activeAdvSearch === "territory" ? meta.territories :
              activeAdvSearch === "currency" ? meta.currencies :
                activeAdvSearch === "lead_source" ? meta.lead_sources :
                  activeAdvSearch === "sales_stage" ? meta.sales_stages :
                    activeAdvSearch === "tax_category" ? meta.tax_categories :
                      activeAdvSearch === "customer_group" ? meta.customer_groups :
                        activeAdvSearch === "price_list" ? meta.price_lists :
                          activeAdvSearch === "country" ? meta.countries :
                            activeAdvSearch === "campaign" ? meta.campaigns :
                              activeAdvSearch === "salutation" ? meta.salutations :
                                activeAdvSearch === "gender" ? meta.genders :
                                  activeAdvSearch === "payment_terms_template" ? meta.payment_terms_templates :
                                    activeAdvSearch === "contact" ? linkedContactsData.map(c =>
                                      `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                                    ) :
                                      activeAdvSearch === "address" ? linkedAddressesData.map(a =>
                                        `${a.address_type}: ${a.address_line1 || a.building_name || ''} ${a.address_line2 || a.street || ''}, ${a.city || ''}`
                                      ) :
                                        []
          }
          onSelect={(val) => {
            if (activeAdvSearch === "contact") {
              // Find the contact by name and set its ID
              const contact = linkedContactsData.find(c =>
                `${c.first_name} ${c.last_name || ''}` === val.split(' - ')[0]
              );
              if (contact) {
                handleChange("primary_contact_id", contact.id);
                handleChange("primary_contact_name", `${contact.first_name} ${contact.last_name || ''}`);
              }
            } else if (activeAdvSearch === "address") {
              // Find the address by description and set its ID
              const address = linkedAddressesData.find(a =>
                `${a.address_type}: ${a.address_line1 || a.building_name || ''}` === val.split(',')[0]
              );
              if (address) {
                handleChange("primary_address_id", address.id);
                handleChange("primary_address_text", `${address.building_name || ''} ${address.street || ''}`);
              }
            } else {
              handleChange(activeAdvSearch, val);
            }
          }}
          onClose={closeSubModal}
        />
      )}
    </>
  );
}




