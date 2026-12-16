import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React from "react";
import { createPortal } from "react-dom";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
    Package,
    Building2,
    DollarSign,
    ShoppingCart,
    Truck,
    CheckCircle2,
    Upload,
    Box,
    Scale,
    Tag,
    Layers,
    Plus,
    Trash2,
    Bold,
    Italic,
    Underline,
    Strikethrough,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Link as LinkIcon,
    Image as ImageIcon,
    Code,
    Palette,
    Quote,
    Barcode,
    Grid,
    Ruler,
    FileText,
    Settings,
    Shield,
    Globe,
    Users,
    Calendar,
    Clock,
    AlertCircle,
    MoreVertical,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { usePermissions } from "../../hooks/usePermissions";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { getBOMs } from "../../services/bomService";

// Import all the modals
import ItemGroupCreate from "../item/ItemGroupCreate";
import UOMModal from "../uom/UOMModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import AccountModal from "../accounts/AccountModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import PriceListModal from "../priceList/PriceListModal";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import CustomerModal from "../customer/CustomerModal";
import CustomerGroupModal from "../customer/CustomerGroupModal";
import ItemAttributeModal from "./ItemAttributeModal";
import CostCenterForm from "./CostCenterForm";
import BarcodePreview from "./BarcodePreview";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { isMatchingSection, toSnake } from "../../utils/metaEngine";

const DEFAULT_BARCODE_TYPES = [
    { type: "CODE128", name: "Code 128", can_generate: true, is_numeric_only: false, description: "Standard high-density alphanumeric symbology for internal inventory tracking (Default)" },
    { type: "EAN13", name: "EAN-13", can_generate: false, is_numeric_only: true, description: "13-digit standard retail barcode (Manufacturer packaging, manual entry)" },
    { type: "UPCA", name: "UPC-A", can_generate: false, is_numeric_only: true, description: "12-digit standard retail barcode (Manufacturer packaging, manual entry)" },
    { type: "EAN8", name: "EAN-8", can_generate: false, is_numeric_only: true, description: "8-digit compact retail barcode (Manufacturer packaging, manual entry)" },
    { type: "CODE39", name: "Code 39", can_generate: false, is_numeric_only: false, description: "Industrial alphanumeric barcode (Manual entry)" },
    { type: "ISBN", name: "ISBN", can_generate: false, is_numeric_only: true, description: "International Standard Book Number (Manual entry)" },
    { type: "QR", name: "QR Code", can_generate: false, is_numeric_only: false, description: "2D matrix barcode for URLs or serialized payloads (Manual entry)" },
];

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { 
    box-sizing: border-box; 
    margin: 0; 
    padding: 0; 
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 13.5px;
    font-variant-numeric: tabular-nums;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  .modal-overlay {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
    backdrop-filter: blur(4px);
    animation: fadeIn 0.25s ease-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .modal-container {
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    width: 100vw;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 13.5px;
    position: relative;
    animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Header (Matching CreateEmployee Standards) */
  .clp-header, .modal-header {
    height: 48px !important;
    min-height: 48px !important;
    padding: 0 24px !important;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-header-bg, #ffffff);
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
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* Back Button (Matching CreateEmployee / BOM Module) */
  .uiverse-back-btn {
    position: relative;
    height: 28px !important;
    width: 98px !important;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 7px !important;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 10px !important;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
  }

  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }

  .uiverse-back-btn .green-box,
  .uiverse-back-btn .back-arrow-box {
    position: absolute;
    left: 2.5px !important;
    top: 2.5px !important;
    height: 21px !important;
    width: 21px !important;
    background: #2563eb;
    border-radius: 5px !important;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px !important;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
    box-sizing: border-box;
  }

  .uiverse-back-btn:hover .green-box,
  .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px) !important;
    background: #2563eb;
  }

  .uiverse-back-btn .back-arrow-icon {
    width: 11px !important;
    height: 11px !important;
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }

  .uiverse-back-btn .btn-label {
    font-size: 11px !important;
    font-weight: 600 !important;
    color: var(--clp-text-primary, #1e293b);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
    pointer-events: none;
    padding-left: 20px !important;
    font-family: 'DM Sans', sans-serif !important;
  }

  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .clp-title,
  .modal-header h2 {
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif !important;
  }

  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px !important;
    padding: 2px 7px !important;
    border-radius: 6px !important;
    font-size: 9.5px !important;
    font-weight: 700 !important;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    flex-shrink: 0;
  }

  .clp-status-dot {
    width: 5px !important;
    height: 5px !important;
    border-radius: 50%;
    background: #94a3b8;
    flex-shrink: 0;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .clp-btn,
  .clp-btn-ghost,
  .btn-secondary {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 5px !important;
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 10px !important;
    border-radius: 6px !important;
    border: 1px solid var(--clp-border, #cbd5e1) !important;
    background: var(--clp-btn-ghost-bg, #f1f5f9) !important;
    color: var(--clp-btn-ghost-text, #334155) !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    font-family: 'Inter', sans-serif !important;
    cursor: pointer;
    transition: all 0.15s ease;
    outline: none;
    white-space: nowrap;
    box-sizing: border-box;
  }

  .clp-btn-ghost:hover,
  .btn-secondary:hover {
    background: var(--clp-btn-ghost-hover, #e2e8f0) !important;
    border-color: #94a3b8 !important;
    color: var(--clp-text-primary, #0f172a) !important;
  }

  /* 3D Primary Button (Exact from CreateEmployee / BOM module) */
  .primary-btn-3d {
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

  .primary-btn-3d .button-inner,
  .clp-save-btn-compact .button-inner {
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
  }

  .primary-btn-3d .button-inner span,
  .clp-save-btn-compact .button-inner span {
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
  }

  /* Stepper Bar (From CreateEmployee) */
  .clp-stepper-bar {
    width: 100%;
    padding: 4px 24px 16px 24px !important;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px !important;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto;
    flex-shrink: 0;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }

  .clp-stepper-bar::-webkit-scrollbar {
    display: none;
  }

  .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 7px !important;
    padding: 0 12px !important;
    border-radius: 9px !important;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transform: none !important;
    transition: all 0.15s ease;
    user-select: none;
    white-space: nowrap;
  }

  .clp-step-badge {
    width: 20px !important;
    height: 20px !important;
    border-radius: 50% !important;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-family: 'DM Sans', sans-serif !important;
    flex-shrink: 0;
  }

  .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex !important;
    flex-direction: column;
  }

  .clp-step-title {
    display: inline-block !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif !important;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clp-step-item.active .clp-step-title {
    font-weight: 700 !important;
  }

  .modal-body-wrapper {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: var(--clp-bg, #f8fafc);
  }

  .modal-tabs-sidebar {
    width: 220px;
    min-width: 220px;
    background: var(--clp-card-bg, #ffffff);
    border-right: 1px solid var(--clp-border, #e2e8f0);
    padding: 16px 12px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    overflow-y: auto;
    flex-shrink: 0;
  }

  .modal-tabs-sidebar::-webkit-scrollbar {
    width: 4px;
  }
  .modal-tabs-sidebar::-webkit-scrollbar-thumb {
    background: var(--clp-border, #cbd5e1);
    border-radius: 10px;
  }

  .sidebar-tab-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    border: none;
    background: transparent;
    border-radius: 7px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.15s ease;
    width: 100%;
    text-align: left;
  }

  .sidebar-tab-btn:hover {
    background: var(--clp-card-hover, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
  }

  .sidebar-tab-btn.active {
    background: var(--clp-primary-tint, #eff6ff);
    color: var(--clp-primary, #2563eb);
    font-weight: 600;
    border-left: 3px solid var(--clp-primary, #2563eb);
  }

  .sidebar-tab-btn .tab-icon {
    font-size: 15px;
    width: 18px;
    text-align: center;
    flex-shrink: 0;
    color: currentColor;
  }

  .modal-content-area {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px !important;
    background: var(--clp-bg, #f8fafc);
    box-sizing: border-box;
  }

  .modal-content-area::-webkit-scrollbar {
    width: 6px;
  }
  .modal-content-area::-webkit-scrollbar-thumb {
    background: var(--clp-border, #cbd5e1);
    border-radius: 3px;
  }

  .close-btn {
    width: 28px !important;
    height: 28px !important;
    border-radius: 7px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--clp-text-muted, #64748b);
    font-size: 14px !important;
    font-weight: 600;
    transition: all 0.15s ease;
  }

  .close-btn:hover {
    background: var(--clp-card-hover, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
    border-color: var(--clp-border-focus, #cbd5e1);
  }

  .two-col-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    column-gap: 36px !important;
    row-gap: 16px !important;
    width: 100%;
    box-sizing: border-box;
  }

  @media (min-width: 769px) {
    .has-saved-layout .two-col-grid {
      grid-auto-flow: dense;
    }
    .has-saved-layout .two-col-grid > [data-custom-column="col_0"] {
      grid-column: 1;
    }
    .has-saved-layout .two-col-grid > [data-custom-column="col_1"] {
      grid-column: 2;
    }
  }

  .three-col-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr 1fr !important;
    column-gap: 28px !important;
    row-gap: 16px !important;
    width: 100%;
    box-sizing: border-box;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 5px !important;
    margin-bottom: 0;
    width: 100%;
  }

  .form-group label {
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary, #475569);
    display: flex;
    align-items: center;
    gap: 3px !important;
    font-family: inherit !important;
  }

  .required-star {
    color: #ef4444;
    font-size: 12px !important;
    font-weight: 700 !important;
    margin-left: 2px;
  }

  .form-group input,
  .form-group select,
  .form-group .searchable-input {
    height: 32px !important;
    padding: 0 10px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px !important;
    font-size: 12px !important;
    font-family: inherit !important;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
    transition: all 0.15s ease;
    outline: none;
    width: 100%;
    box-sizing: border-box;
  }

  .form-group textarea {
    min-height: 72px !important;
    background: var(--clp-input-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px !important;
    padding: 8px 10px !important;
    color: var(--clp-text-primary, #0f172a);
    font-size: 12px !important;
    font-family: inherit !important;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
  }

  .form-group input:hover,
  .form-group select:hover,
  .form-group .searchable-input:hover {
    border-color: var(--clp-input-hover, #94a3b8);
  }

  .form-group input:focus,
  .form-group select:focus,
  .form-group .searchable-input:focus {
    border-color: var(--clp-border-focus, #2563eb);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
    background: var(--clp-input-bg, #ffffff);
  }

  .form-group input::placeholder,
  .form-group .searchable-input::placeholder {
    color: var(--clp-text-muted, #94a3b8);
  }

  .searchable-wrapper {
    position: relative;
    width: 100%;
  }

  .dropdown-list {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    box-shadow: var(--clp-card-elevated-shadow, 0 4px 12px rgba(0, 0, 0, 0.08));
    z-index: 100;
    overflow-y: auto;
    max-height: 250px;
    animation: dropdownFade 0.15s ease;
  }

  @keyframes dropdownFade {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .dropdown-item,
  .dropdown-list .dropdown-item,
  .status-dropdown-option {
    padding: 8px 12px !important;
    cursor: pointer;
    font-size: 12.5px !important;
    line-height: 1.4 !important;
    min-height: 34px !important;
    font-family: inherit !important;
    color: var(--clp-text-primary, #334155);
    transition: background 0.15s ease;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    align-items: flex-start !important;
    text-align: left !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }

  .dropdown-item:hover,
  .dropdown-list .dropdown-item:hover,
  .status-dropdown-option:hover {
    background: var(--clp-card-hover, #f8fafc) !important;
    color: var(--clp-primary, #2563eb) !important;
  }

  .modal-footer {
    height: 48px !important;
    padding: 0 24px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-header-bg, #ffffff);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    flex-shrink: 0;
    z-index: 10;
  }

  .modal-footer span {
    font-size: 12px;
    color: var(--clp-text-muted, #64748b);
    font-weight: 400;
  }

  .btn {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 10px !important;
    border-radius: 6px !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    cursor: pointer;
    font-family: 'Inter', sans-serif !important;
    transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px !important;
    outline: none;
    box-sizing: border-box;
  }

  .btn-primary {
    background: var(--clp-primary, #2563eb);
    color: #ffffff;
    font-weight: 600;
    box-shadow: 0 2px 6px var(--clp-primary-glow, rgba(37, 99, 235, 0.25));
  }

  .btn-primary:hover {
    background: var(--clp-primary-hover, #1d4ed8);
    box-shadow: 0 4px 12px var(--clp-primary-glow, rgba(37, 99, 235, 0.35));
    transform: translateY(-1px);
  }

  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    backdrop-filter: blur(4px);
  }

  .form-section-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    padding: 0;
    margin-bottom: 16px;
    box-shadow: var(--clp-card-shadow, 0 1px 3px rgba(0, 0, 0, 0.05));
    overflow: visible;
  }

  .form-section-card > .two-col-grid,
  .form-section-card > .three-col-grid,
  .form-section-card > .checkbox-grid,
  .form-section-card > div:not(.section-title-wrapper):not(.clp-section-header) {
    padding: 16px 20px !important;
    box-sizing: border-box !important;
  }

  .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 8px !important;
    padding: 10px 18px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    background: var(--clp-card-header-bg, #f8fafc);
    border-radius: 9px 9px 0 0;
    margin-bottom: 0;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .clp-section-title,
  .section-title-wrapper h3 {
    font-family: 'DM Sans', sans-serif !important;
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
    letter-spacing: -0.01em;
  }

  .clp-section-desc {
    font-family: inherit !important;
    font-size: 11px !important;
    color: var(--clp-text-secondary, #64748b);
    margin: 0;
    font-weight: 400 !important;
  }

  .section-number,
  .clp-section-number-badge {
    width: 22px !important;
    height: 22px !important;
    min-width: 22px !important;
    border-radius: 5px !important;
    background: var(--clp-primary-tint, #eff6ff);
    color: var(--clp-primary, #2563eb);
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    border: 1px solid var(--clp-primary-glow, rgba(37, 99, 235, 0.25));
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif !important;
  }

  .section-body-content {
    padding: 13px 18px;
    background: var(--clp-card-bg, #ffffff);
    border-radius: 0 0 9px 9px;
    box-sizing: border-box;
    width: 100%;
  }

  .checkbox-wrapper {
    display: flex !important;
    align-items: center !important;
    gap: 7px !important;
    cursor: pointer;
    padding: 2px 0;
    font-weight: 600 !important;
    font-size: 12px !important;
    color: var(--clp-text-primary, #0f172a);
    font-family: inherit !important;
    user-select: none;
  }

  .checkbox-wrapper input[type="checkbox"] {
    -webkit-appearance: none !important;
    appearance: none !important;
    position: relative !important;
    width: 32px !important;
    height: 17px !important;
    min-width: 32px !important;
    min-height: 17px !important;
    max-width: 32px !important;
    max-height: 17px !important;
    border-radius: 5px !important;
    background: #e2e8f0 !important;
    border: 1.2px solid #cbd5e1 !important;
    cursor: pointer !important;
    margin: 0 !important;
    padding: 0 !important;
    flex-shrink: 0 !important;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease !important;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05) !important;
    box-sizing: border-box !important;
    display: inline-block !important;
    vertical-align: middle !important;
  }

  .checkbox-wrapper input[type="checkbox"]::before {
    content: "" !important;
    position: absolute !important;
    top: 1px !important;
    left: 1px !important;
    transform: translateX(0) !important;
    width: 13px !important;
    height: 13px !important;
    border-radius: 3.5px !important;
    background-color: #ffffff !important;
    background-image: linear-gradient(
      90deg,
      transparent 3px,
      #cbd5e1 3px,
      #cbd5e1 4px,
      transparent 4px,
      transparent 5.5px,
      #cbd5e1 5.5px,
      #cbd5e1 6.5px,
      transparent 6.5px,
      transparent 8px,
      #cbd5e1 8px,
      #cbd5e1 9px,
      transparent 9px
    ) !important;
    background-size: 100% 6px !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08) !important;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
  }

  .checkbox-wrapper input[type="checkbox"]::after {
    content: "×" !important;
    position: absolute !important;
    right: 3.5px !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    color: #94a3b8 !important;
    font-size: 9.5px !important;
    font-weight: 700 !important;
    line-height: 1 !important;
    pointer-events: none !important;
  }

  .checkbox-wrapper input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28) !important;
  }

  .checkbox-wrapper input[type="checkbox"]:checked::before {
    transform: translateX(14.5px) !important;
  }

  .checkbox-wrapper input[type="checkbox"]:checked::after {
    content: "✓" !important;
    left: 3.5px !important;
    right: auto !important;
    color: #ffffff !important;
    font-size: 9px !important;
    font-weight: 800 !important;
  }

  .checkbox-wrapper input[type="checkbox"]:disabled {
    opacity: 0.6 !important;
    cursor: not-allowed !important;
  }

  html[data-theme="dark"] .checkbox-wrapper input[type="checkbox"]:not(:checked),
  [data-theme="dark"] .checkbox-wrapper input[type="checkbox"]:not(:checked) {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3) !important;
  }

  html[data-theme="dark"] .checkbox-wrapper input[type="checkbox"]:checked,
  [data-theme="dark"] .checkbox-wrapper input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4) !important;
  }

  .image-upload-container {
    border: 2px dashed var(--clp-input-border, #cbd5e1);
    border-radius: 8px;
    padding: 24px;
    text-align: center;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .image-upload-container:hover {
    border-color: var(--clp-primary, #2563eb);
    background: var(--clp-card-hover, #f8fafc);
  }

  .image-preview {
    max-width: 180px;
    max-height: 180px;
    object-fit: contain;
    border-radius: 8px;
    margin: 0 auto;
  }

  .rich-editor-container {
    border: 1px solid var(--clp-border, #cbd5e1);
    border-radius: 6px;
    overflow: hidden;
    background: var(--clp-card-bg, #ffffff);
  }

  .rich-editor-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 6px 10px;
    background: var(--clp-card-header-bg, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
  }

  .rich-editor-toolbar button {
    padding: 4px 8px;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, white);
    border-radius: 5px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    transition: all 0.15s;
    color: var(--clp-text-secondary, #475569);
  }

  .rich-editor-toolbar button:hover {
    background: var(--clp-card-hover, #f1f5f9);
    border-color: var(--clp-primary, #2563eb);
    color: var(--clp-primary, #2563eb);
  }

  .toolbar-divider {
    width: 1px;
    height: 20px;
    background: var(--clp-border, #e2e8f0);
    margin: 0 4px;
  }

  .color-picker-wrapper {
    position: relative;
  }

  .color-picker-dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    margin-top: 4px;
    background: var(--clp-card-bg, white);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 8px;
    z-index: 100;
    box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  }

  .color-grid {
    display: grid;
    grid-template-columns: repeat(6, 24px);
    gap: 6px;
  }

  .color-option {
    width: 24px;
    height: 24px;
    border-radius: 4px;
    cursor: pointer;
    border: 1px solid var(--clp-border, #e2e8f0);
  }

  .color-option:hover {
    transform: scale(1.1);
    box-shadow: 0 0 0 2px var(--clp-primary, #2563eb);
  }

  .rich-editor-content {
    min-height: 100px;
    padding: 10px;
    outline: none;
    font-size: 12.5px;
    line-height: 1.5;
    font-family: 'Inter', sans-serif;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
  }

  .child-table-container {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    overflow: hidden;
    margin-top: 8px;
  }

  .child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px !important;
    font-family: inherit !important;
  }

  .child-table th {
    background: var(--clp-card-header-bg, #f8fafc);
    padding: 8px 12px !important;
    text-align: left;
    font-size: 10.5px !important;
    font-weight: 600 !important;
    letter-spacing: 0.02em !important;
    text-transform: uppercase !important;
    color: var(--clp-text-secondary, #475569);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
  }

  .child-table td {
    padding: 6px 10px !important;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    font-size: 12px !important;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }

  .child-table tr:last-child td {
    border-bottom: none;
  }

  .child-table td input,
  .child-table td select {
    width: 100%;
    height: 28px !important;
    padding: 0 8px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px !important;
    font-size: 11.5px !important;
    font-family: inherit !important;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
    outline: none;
    transition: all 0.15s ease;
  }

  .child-table td input:focus,
  .child-table td select:focus {
    border-color: var(--clp-border-focus, #2563eb);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
  }

  .add-row-btn {
    margin-top: 10px;
    height: 28px !important;
    min-height: 28px !important;
    padding: 0 12px !important;
    background: var(--clp-card-bg, white);
    border: 1.5px dashed var(--clp-primary, #2563eb);
    border-radius: 6px !important;
    color: var(--clp-primary, #2563eb);
    font-size: 11.5px !important;
    font-weight: 600 !important;
    font-family: inherit !important;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px !important;
    transition: all 0.15s;
  }

  .add-row-btn:hover {
    background: var(--clp-primary-tint, #eff6ff);
    border-color: var(--clp-primary-hover, #1d4ed8);
    color: var(--clp-primary-hover, #1d4ed8);
  }

  .delete-row-btn {
    padding: 4px !important;
    background: none;
    border: none;
    cursor: pointer;
    color: #ef4444;
    border-radius: 4px !important;
  }

  .delete-row-btn:hover {
    background: rgba(239, 68, 68, 0.12);
  }

  .child-table-empty {
    padding: 24px 16px !important;
    text-align: center;
    color: var(--clp-text-muted, #94a3b8);
    font-size: 12px !important;
  }

  .rich-editor-content:empty::before {
    content: attr(data-placeholder);
    color: var(--clp-text-muted, #94a3b8);
    pointer-events: none;
  }

  .helper-text {
    font-size: 11px !important;
    line-height: 1.35 !important;
    color: var(--clp-text-muted, #94a3b8);
    margin-top: 2px !important;
    font-weight: 400;
    font-family: inherit !important;
  }

  .adv-search-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    backdrop-filter: blur(4px);
  }

  .adv-search-modal {
    background: var(--clp-card-bg, white);
    border-radius: 12px;
    width: 600px;
    max-width: 90vw;
    max-height: 80vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25);
    border: 1px solid var(--clp-border, #e2e8f0);
  }

  .adv-search-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-header-bg, #ffffff);
  }

  .adv-search-header h4 {
    margin: 0;
    font-family: 'DM Sans', sans-serif !important;
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
  }

  .adv-search-close {
    width: 28px !important;
    height: 28px !important;
    border-radius: 6px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    font-size: 16px !important;
    cursor: pointer;
    color: var(--clp-text-muted, #64748b);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }

  .adv-search-close:hover {
    background: var(--clp-card-hover, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
    border-color: var(--clp-border-focus, #cbd5e1);
  }

  .adv-search-body {
    padding: 20px;
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 16px;
    background: var(--clp-bg, #f8fafc);
  }

  .adv-search-field label {
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary, #475569);
    display: block;
    margin-bottom: 4px;
    font-family: inherit !important;
  }

  .adv-search-input {
    width: 100%;
    height: 32px !important;
    padding: 0 10px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px !important;
    font-size: 12px !important;
    font-family: inherit !important;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
    outline: none;
  }

  .adv-search-input:focus {
    border-color: var(--clp-border-focus, #2563eb);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
  }

  .adv-search-hint {
    font-size: 11px !important;
    color: var(--clp-text-muted, #94a3b8);
    margin-top: 4px;
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    align-items: center;
  }

  .adv-search-hint code {
    background: var(--clp-card-subtle, #f1f5f9);
    padding: 1px 4px;
    border-radius: 4px;
    color: var(--clp-primary, #2563eb);
  }

  .adv-search-results {
    max-height: 250px;
    overflow-y: auto;
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px;
    background: var(--clp-card-bg, #ffffff);
  }

  .adv-search-result-item {
    padding: 8px 12px !important;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px !important;
  }

  .adv-search-result-item:hover {
    background: var(--clp-card-hover, #f8fafc);
    color: var(--clp-primary, #2563eb);
  }

  .adv-search-result-icon {
    color: var(--clp-primary, #2563eb);
  }

  .adv-search-empty {
    padding: 24px;
    text-align: center;
    color: var(--clp-text-muted, #94a3b8);
    font-size: 12px !important;
  }

  .adv-search-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
  }

  .sidebar-tab-btn.active .tab-badge {
    background: var(--clp-primary, #2563eb);
    color: white;
  }

  .checkbox-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    column-gap: 36px !important;
    row-gap: 12px !important;
  }

  .status-badge {
    height: 26px;
    min-width: 90px; 
    font-size: 12px !important;
    font-weight: 600 !important;
    padding: 0 8px;
    border-radius: 6px;
    background: var(--clp-card-subtle, #f1f5f9);
    color: var(--clp-text-secondary, #475569);
    box-sizing: border-box;
    text-align: center;
    justify-content: center;
  }

  .date-input-wrapper {
    position: relative;
    width: 100%;
  }

  .date-input-wrapper input[type="date"] {
    width: 100%;
    cursor: pointer;
    padding-right: 40px;
  }

  .date-input-wrapper input[type="date"]::-webkit-calendar-picker-indicator {
    opacity: 0;
    width: 100%;
    height: 100%;
    position: absolute;
    left: 0;
    top: 0;
    cursor: pointer;
  }

  .date-input-wrapper input[type="date"]::-moz-calendar-picker-indicator {
    opacity: 0;
    width: 100%;
    height: 100%;
    position: absolute;
    left: 0;
    top: 0;
    cursor: pointer;
  }

  /* Responsive Rules (Matching CreateEmployee standards) */
  @media (max-width: 1024px) {
    .clp-header, .modal-header { padding: 0 16px !important; }
    .modal-content-area { padding: 16px 16px 36px !important; }
    .two-col-grid { column-gap: 24px !important; }
    .three-col-grid { grid-template-columns: 1fr 1fr !important; column-gap: 20px !important; }
    .modal-tabs-sidebar {
      width: 180px;
      min-width: 180px;
      padding: 16px 12px;
    }
    .sidebar-tab-btn {
      font-size: 13px;
      padding: 10px 12px;
    }
  }

  @media (max-width: 900px) {
    .clp-stepper-bar {
      flex-wrap: wrap !important;
      gap: 6px !important;
    }
    .clp-step-item {
      min-width: calc(33.333% - 6px) !important;
      flex: 1 1 calc(33.333% - 6px) !important;
      padding: 0 8px !important;
      height: 34px !important;
    }
    .clp-step-title { font-size: 11.5px !important; }
  }

  @media (max-width: 768px) {
    .clp-header, .modal-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 12px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
    }
    .clp-header-left {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      flex-shrink: 0 !important;
      width: 90px !important;
      min-width: 90px !important;
      height: 28px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10.5px !important;
      padding-left: 18px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 20px !important;
      height: 20px !important;
      left: 2.5px !important;
      top: 2.5px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      width: 11px !important;
      height: 11px !important;
    }
    .clp-title, .modal-header h2 {
      font-size: 13px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      max-width: 130px !important;
    }
    .clp-header-actions {
      flex: 0 0 auto !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }
    .two-col-grid, .three-col-grid {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
    }
    .checkbox-grid { grid-template-columns: 1fr !important; }
    .modal-content-area {
      padding: 12px 10px 32px !important;
    }
    .modal-tabs-sidebar {
      width: 64px;
      min-width: 64px;
      padding: 12px 8px;
    }
    .sidebar-tab-btn {
      padding: 12px 8px;
      justify-content: center;
      font-size: 0;
    }
    .sidebar-tab-btn .tab-icon {
      font-size: 18px;
      margin: 0;
    }
  }

  @media (max-width: 580px) {
    .clp-header, .modal-header {
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 10px !important;
      gap: 6px !important;
    }
    .uiverse-back-btn {
      width: 86px !important;
      min-width: 86px !important;
      height: 27px !important;
      padding-right: 6px !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10px !important;
      padding-left: 16px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 19px !important;
      height: 19px !important;
      padding-left: 4px !important;
    }
    .clp-title, .modal-header h2 {
      font-size: 12.5px !important;
      max-width: 110px !important;
    }
    .clp-status-pill {
      padding: 1.5px 5px !important;
      font-size: 8.5px !important;
    }
    .clp-stepper-bar {
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      gap: 6px !important;
      padding-bottom: 6px !important;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      padding: 0 10px !important;
      height: 32px !important;
    }
    .clp-step-title { font-size: 11px !important; }
    .clp-step-badge { width: 16px !important; height: 16px !important; font-size: 9.5px !important; }
  }

  /* ═════════════════════════════════════════════════════════
     EXPLICIT DARK THEME OVERRIDES FOR ITEM MODAL
     ═════════════════════════════════════════════════════════ */
  html[data-theme="dark"] .modal-overlay,
  [data-theme="dark"] .modal-overlay,
  html[data-theme="dark"] .sub-modal-overlay,
  [data-theme="dark"] .sub-modal-overlay,
  html[data-theme="dark"] .adv-search-overlay,
  [data-theme="dark"] .adv-search-overlay {
    background: rgba(0, 0, 0, 0.75);
  }

  html[data-theme="dark"] .modal-container,
  [data-theme="dark"] .modal-container {
    background: #0B1118 !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .modal-header,
  [data-theme="dark"] .modal-header {
    background: #0D141D !important;
    border-bottom: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .modal-header h2,
  [data-theme="dark"] .modal-header h2 {
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .modal-body-wrapper,
  [data-theme="dark"] .modal-body-wrapper {
    background: #0B1118 !important;
  }

  /* Stepper Bar in Dark Theme */
  html[data-theme="dark"] .clp-stepper-bar,
  [data-theme="dark"] .clp-stepper-bar,
  body[data-theme="dark"] .clp-stepper-bar,
  .dark .clp-stepper-bar {
    background: #0D141D !important;
    border-bottom: 1px solid #1E293B !important;
  }

  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-step-item,
  body[data-theme="dark"] .clp-step-item,
  .dark .clp-step-item {
    background: #111726 !important;
    border: none !important;
    box-shadow: none !important;
  }

  html[data-theme="dark"] .clp-step-item:not(.active):hover,
  [data-theme="dark"] .clp-step-item:not(.active):hover,
  body[data-theme="dark"] .clp-step-item:not(.active):hover,
  .dark .clp-step-item:not(.active):hover {
    background: #151d30 !important;
    border: none !important;
  }

  html[data-theme="dark"] .clp-step-title,
  [data-theme="dark"] .clp-step-title,
  body[data-theme="dark"] .clp-step-title,
  .dark .clp-step-title,
  html[data-theme="dark"] .clp-step-item .clp-step-title,
  [data-theme="dark"] .clp-step-item .clp-step-title,
  body[data-theme="dark"] .clp-step-item .clp-step-title,
  .dark .clp-step-item .clp-step-title {
    color: #ffffff !important;
  }

  html[data-theme="dark"] .clp-step-badge,
  [data-theme="dark"] .clp-step-badge,
  body[data-theme="dark"] .clp-step-badge,
  .dark .clp-step-badge,
  html[data-theme="dark"] .clp-step-item .clp-step-badge,
  [data-theme="dark"] .clp-step-item .clp-step-badge,
  body[data-theme="dark"] .clp-step-item .clp-step-badge,
  .dark .clp-step-item .clp-step-badge {
    background: #1e293b !important;
    color: #ffffff !important;
    border: none !important;
  }

  html[data-theme="dark"] .clp-step-item.active,
  [data-theme="dark"] .clp-step-item.active,
  body[data-theme="dark"] .clp-step-item.active,
  .dark .clp-step-item.active {
    background: rgba(0, 168, 120, 0.15) !important;
    border: 1px solid #00A878 !important;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25) !important;
  }

  html[data-theme="dark"] .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] .clp-step-item.active .clp-step-badge,
  body[data-theme="dark"] .clp-step-item.active .clp-step-badge,
  .dark .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    color: #ffffff !important;
    border: none !important;
  }

  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title,
  body[data-theme="dark"] .clp-step-item.active .clp-step-title,
  .dark .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
    font-weight: 700 !important;
  }

  html[data-theme="dark"] .modal-tabs-sidebar,
  [data-theme="dark"] .modal-tabs-sidebar {
    background: #111A24 !important;
    border-right: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .sidebar-tab-btn,
  [data-theme="dark"] .sidebar-tab-btn {
    color: #94A3B8 !important;
  }

  html[data-theme="dark"] .sidebar-tab-btn:hover,
  [data-theme="dark"] .sidebar-tab-btn:hover {
    background: #151F2B !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .sidebar-tab-btn.active,
  [data-theme="dark"] .sidebar-tab-btn.active {
    background: rgba(0, 168, 120, 0.14) !important;
    color: #00A878 !important;
    border-left: 3px solid #00A878 !important;
  }

  html[data-theme="dark"] .modal-content-area,
  [data-theme="dark"] .modal-content-area {
    background: #0B1118 !important;
  }

  html[data-theme="dark"] .close-btn,
  [data-theme="dark"] .close-btn {
    background: #111A24 !important;
    border: 1px solid #263445 !important;
    color: #94A3B8 !important;
  }

  html[data-theme="dark"] .close-btn:hover,
  [data-theme="dark"] .close-btn:hover {
    background: #151F2B !important;
    color: #F1F5F9 !important;
    border-color: #00A878 !important;
  }

  html[data-theme="dark"] .form-group label,
  [data-theme="dark"] .form-group label {
    color: #94A3B8 !important;
  }

  html[data-theme="dark"] .form-group input,
  html[data-theme="dark"] .form-group select,
  html[data-theme="dark"] .form-group .searchable-input,
  [data-theme="dark"] .form-group input,
  [data-theme="dark"] .form-group select,
  [data-theme="dark"] .form-group .searchable-input {
    background: #0D151F !important;
    border-color: #2A3B4E !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .form-group input:hover,
  html[data-theme="dark"] .form-group select:hover,
  html[data-theme="dark"] .form-group .searchable-input:hover,
  [data-theme="dark"] .form-group input:hover,
  [data-theme="dark"] .form-group select:hover,
  [data-theme="dark"] .form-group .searchable-input:hover {
    border-color: #3E546E !important;
  }

  html[data-theme="dark"] .form-group input:focus,
  html[data-theme="dark"] .form-group select:focus,
  html[data-theme="dark"] .form-group .searchable-input:focus,
  [data-theme="dark"] .form-group input:focus,
  [data-theme="dark"] .form-group select:focus,
  [data-theme="dark"] .form-group .searchable-input:focus {
    background: #0D151F !important;
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.22) !important;
  }

  html[data-theme="dark"] .form-group input::placeholder,
  html[data-theme="dark"] .form-group .searchable-input::placeholder,
  [data-theme="dark"] .form-group input::placeholder,
  [data-theme="dark"] .form-group .searchable-input::placeholder {
    color: #64748B !important;
  }

  html[data-theme="dark"] .dropdown-list,
  [data-theme="dark"] .dropdown-list {
    background: #111A24 !important;
    border: 1px solid #263445 !important;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4) !important;
  }

  html[data-theme="dark"] .dropdown-item,
  [data-theme="dark"] .dropdown-item {
    color: #F1F5F9 !important;
    border-bottom: 1px solid #1E293B !important;
  }

  html[data-theme="dark"] .dropdown-item:hover,
  [data-theme="dark"] .dropdown-item:hover {
    background: #151F2B !important;
    color: #00A878 !important;
  }

  html[data-theme="dark"] .modal-footer,
  [data-theme="dark"] .modal-footer {
    background: #0D141D !important;
    border-top: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .btn-secondary,
  [data-theme="dark"] .btn-secondary {
    background: #182330 !important;
    border: 1px solid #263445 !important;
    color: #CBD5E1 !important;
  }

  html[data-theme="dark"] .btn-secondary:hover,
  [data-theme="dark"] .btn-secondary:hover {
    background: #223042 !important;
    border-color: #3E546E !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .form-section-card,
  [data-theme="dark"] .form-section-card {
    background: #111A24 !important;
    border: 1px solid #263445 !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25) !important;
  }

  html[data-theme="dark"] .section-title-wrapper,
  [data-theme="dark"] .section-title-wrapper {
    background: #111A24 !important;
    border-bottom: 1px solid #1E293B !important;
  }

  html[data-theme="dark"] .clp-section-title,
  html[data-theme="dark"] .section-title-wrapper h3,
  [data-theme="dark"] .clp-section-title,
  [data-theme="dark"] .section-title-wrapper h3 {
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .clp-section-desc,
  [data-theme="dark"] .clp-section-desc {
    color: #94A3B8 !important;
  }

  html[data-theme="dark"] .section-number,
  [data-theme="dark"] .section-number {
    background: rgba(0, 168, 120, 0.14) !important;
    color: #00A878 !important;
    border-color: rgba(0, 168, 120, 0.3) !important;
  }

  html[data-theme="dark"] .section-body-content,
  [data-theme="dark"] .section-body-content {
    background: #111A24 !important;
  }

  html[data-theme="dark"] .checkbox-wrapper,
  [data-theme="dark"] .checkbox-wrapper {
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .image-upload-container,
  [data-theme="dark"] .image-upload-container {
    border-color: #2A3B4E !important;
    background: #0D151F !important;
  }

  html[data-theme="dark"] .image-upload-container:hover,
  [data-theme="dark"] .image-upload-container:hover {
    background: #151F2B !important;
    border-color: #00A878 !important;
  }

  html[data-theme="dark"] .rich-editor-container,
  [data-theme="dark"] .rich-editor-container {
    background: #111A24 !important;
    border: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .rich-editor-toolbar,
  [data-theme="dark"] .rich-editor-toolbar {
    background: #111A24 !important;
    border-bottom: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .rich-editor-toolbar button,
  [data-theme="dark"] .rich-editor-toolbar button {
    background: #0D151F !important;
    border-color: #263445 !important;
    color: #94A3B8 !important;
  }

  html[data-theme="dark"] .rich-editor-toolbar button:hover,
  [data-theme="dark"] .rich-editor-toolbar button:hover {
    background: #151F2B !important;
    border-color: #00A878 !important;
    color: #00A878 !important;
  }

  html[data-theme="dark"] .toolbar-divider,
  [data-theme="dark"] .toolbar-divider {
    background: #263445 !important;
  }

  html[data-theme="dark"] .color-picker-dropdown,
  [data-theme="dark"] .color-picker-dropdown {
    background: #111A24 !important;
    border: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .color-option,
  [data-theme="dark"] .color-option {
    border-color: #263445 !important;
  }

  html[data-theme="dark"] .rich-editor-content,
  [data-theme="dark"] .rich-editor-content {
    background: #0D151F !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .child-table-container,
  [data-theme="dark"] .child-table-container {
    border: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .child-table th,
  [data-theme="dark"] .child-table th {
    background: #111A24 !important;
    color: #94A3B8 !important;
    border-bottom: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .child-table td,
  [data-theme="dark"] .child-table td {
    border-bottom: 1px solid #1E293B !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .child-table td input,
  html[data-theme="dark"] .child-table td select,
  [data-theme="dark"] .child-table td input,
  [data-theme="dark"] .child-table td select {
    background: #0D151F !important;
    border: 1px solid #2A3B4E !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .child-table td input:focus,
  html[data-theme="dark"] .child-table td select:focus,
  [data-theme="dark"] .child-table td input:focus,
  [data-theme="dark"] .child-table td select:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.22) !important;
  }

  html[data-theme="dark"] .add-row-btn,
  [data-theme="dark"] .add-row-btn {
    background: #111A24 !important;
    border: 1.5px dashed #00A878 !important;
    color: #00A878 !important;
  }

  html[data-theme="dark"] .add-row-btn:hover,
  [data-theme="dark"] .add-row-btn:hover {
    background: rgba(0, 168, 120, 0.14) !important;
    border-color: #008F66 !important;
    color: #008F66 !important;
  }

  html[data-theme="dark"] .delete-row-btn:hover,
  [data-theme="dark"] .delete-row-btn:hover {
    background: rgba(239, 68, 68, 0.15) !important;
  }

  html[data-theme="dark"] .child-table-empty,
  [data-theme="dark"] .child-table-empty {
    color: #64748B !important;
  }

  html[data-theme="dark"] .helper-text,
  [data-theme="dark"] .helper-text {
    color: #64748B !important;
  }

  html[data-theme="dark"] .adv-search-modal,
  [data-theme="dark"] .adv-search-modal {
    background: #111A24 !important;
    border: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .adv-search-header,
  [data-theme="dark"] .adv-search-header {
    background: #0D141D !important;
    border-bottom: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .adv-search-header h4,
  [data-theme="dark"] .adv-search-header h4 {
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .adv-search-close,
  [data-theme="dark"] .adv-search-close {
    background: #151F2B !important;
    border: 1px solid #263445 !important;
    color: #64748B !important;
  }

  html[data-theme="dark"] .adv-search-close:hover,
  [data-theme="dark"] .adv-search-close:hover {
    background: #1A2737 !important;
    color: #F1F5F9 !important;
    border-color: #00A878 !important;
  }

  html[data-theme="dark"] .adv-search-body,
  [data-theme="dark"] .adv-search-body {
    background: #0B1118 !important;
  }

  html[data-theme="dark"] .adv-search-field label,
  [data-theme="dark"] .adv-search-field label {
    color: #94A3B8 !important;
  }

  html[data-theme="dark"] .adv-search-input,
  [data-theme="dark"] .adv-search-input {
    background: #0D151F !important;
    border: 1px solid #2A3B4E !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .adv-search-input:focus,
  [data-theme="dark"] .adv-search-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.22) !important;
  }

  html[data-theme="dark"] .adv-search-hint,
  [data-theme="dark"] .adv-search-hint {
    color: #64748B !important;
  }

  html[data-theme="dark"] .adv-search-hint code,
  [data-theme="dark"] .adv-search-hint code {
    background: #151F2B !important;
    color: #00A878 !important;
  }

  html[data-theme="dark"] .adv-search-results,
  [data-theme="dark"] .adv-search-results {
    border-color: #263445 !important;
    background: #111A24 !important;
  }

  html[data-theme="dark"] .adv-search-result-item,
  [data-theme="dark"] .adv-search-result-item {
    border-bottom-color: #1E293B !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .adv-search-result-item:hover,
  [data-theme="dark"] .adv-search-result-item:hover {
    background: #151F2B !important;
    color: #00A878 !important;
  }

  html[data-theme="dark"] .adv-search-empty,
  [data-theme="dark"] .adv-search-empty {
    color: #64748B !important;
  }

  html[data-theme="dark"] .status-badge,
  [data-theme="dark"] .status-badge {height: 26px; min-width: 90px; 
    background: #151F2B !important;
    color: #94A3B8 !important;
   box-sizing: border-box; text-align: center; justify-content: center;}
`;

// Tab configuration - clean professional tabs without emojis
const TABS = [
    { id: "basic", label: "Basic Info", icon: "" },
    { id: "inventory", label: "Inventory", icon: "" },
    { id: "purchasing", label: "Purchasing", icon: "" },
    { id: "sales", label: "Sales", icon: "" },
    { id: "pricing", label: "Pricing", icon: "" },
    { id: "tax", label: "Tax", icon: "" },
    { id: "manufacturing", label: "Manufacturing", icon: "" },
    { id: "quality", label: "Quality", icon: "" },
    { id: "accounting", label: "Accounting", icon: "" },
];

const TOP_CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY", "AUD", "CAD", "AED", "SGD", "CNY"];

const INITIAL_FORM = {
    // Basic Information
    item_code: "",
    item_name: "",
    alternate_name: "",
    description: "",
    image: "",
    brand: "",
    item_group_id: "",
    model_number: "",
    hsn_sac_code: "",
    barcode: "",
    barcode_type: "CODE128",
    sku: "",
    tags: "",
    qr_code: "",
    status: "Active",
    end_of_life: "",
    disabled_for_purchase: false,
    disabled_for_sales: false,
    disabled_for_manufacturing: false,

    // Item Type Settings
    is_stock_item: true,
    is_service_item: false,
    is_asset_item: false,
    is_manufactured_item: false,
    is_subcontracted_item: false,
    has_batch_no: false,
    has_serial_no: false,
    has_expiry_date: false,
    warranty_tracking: false,
    warranty_period: null,

    // UOM Settings
    stock_uom_id: "",
    purchase_uom_id: "",
    sales_uom_id: "",
    manufacturing_uom_id: "",
    weight_uom_id: "",
    allow_fractional_qty: false,
    decimal_precision: 2,

    // UOM Conversions (child table)
    uom_conversions: [],

    // Item Options
    disabled: false,
    maintain_stock: true,
    has_variants: false,
    allow_alternative_item: false,
    is_zero_rated: false,
    is_exempt: false,
    is_fixed_asset: false,

    // Initial Values
    opening_stock: 0,
    valuation_rate: 0,
    standard_selling_rate: 0,

    // Inventory Settings
    reorder_level: 0,
    reorder_qty: 0,
    safety_stock: 0,
    lead_time_days: 0,
    default_warehouse: "",
    default_purchase_warehouse: "",
    default_sales_warehouse: "",
    transit_warehouse: "",
    valuation_method: "FIFO",
    allow_negative_stock: false,
    shelf_life: null,
    warranty_days: null,

    // Barcodes (child table)
    barcodes: [],

    // Auto Reorder (child table)
    auto_reorder: [],

    // Purchasing Settings
    preferred_supplier: "",
    min_order_qty: 0,
    max_order_qty: 0,
    purchase_lead_time: 0,
    last_purchase_rate: 0,
    allow_purchase: true,
    is_customer_provided_item: false,
    delivered_by_supplier: false,

    // {getDoctypeAlias('Supplier')} Details (child table)
    supplier_items: [],

    // Foreign Trade
    country_of_origin: "",

    // Sales Settings
    selling_price: 0,
    min_selling_price: 0,
    max_discount: 0,
    grant_commission: false,
    allow_sales: true,

    // Customer Items (child table)
    customer_items: [],

    // Price Management
    purchase_price: 0,
    wholesale_price: 0,
    retail_price: 0,
    distributor_price: 0,
    currency: localStorage.getItem("company_currency") || "INR",

    // Price Lists (child table)
    price_list_items: [],

    // Tax Settings
    tax_category: "",
    gst_rate: 0,
    cgst: 0,
    sgst: 0,
    igst: 0,

    // Tax Mappings (child table)
    tax_mappings: [],

    // Manufacturing Settings
    default_bom: "",
    routing: "",
    production_uom_id: "",
    scrap_percentage: 0,
    yield_percentage: 0,
    make_to_stock: false,
    make_to_order: false,
    include_item_in_manufacturing: true,
    supply_raw_materials_for_purchase: false,

    // Quality Settings
    quality_inspection_required: false,
    incoming_inspection: false,
    outgoing_inspection: false,

    // Dimensions
    length: null,
    width: null,
    height: null,
    volume: null,
    net_weight: null,
    gross_weight: null,
    weight_per_unit: null,

    // Packaging
    pack_size: "",
    units_per_box: 0,
    units_per_carton: 0,
    pallet_quantity: 0,

    // Accounting
    income_account: "",
    expense_account: "",
    inventory_account: "",
    cost_center: "",
    standard_cost: 0,
    enable_deferred_expense: false,
    enable_deferred_revenue: false,

    // Company Defaults (child table)
    company_defaults: [],

    // Variant Settings
    variant_based_on: "Item Attribute",
    manufacturer: "",
    variant_attributes: [],
    generated_variants: [],

    // Item Attributes (child table)
    item_attributes: [],

    // Attachments
    attachments: [],
};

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
    required = false,
    onDropdownOpen
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

    const dropdownRef = useRef(null);
    const inputRef = useRef(null);
    const wrapperRef = useRef(null);

    const updateDropdownPosition = () => {
        if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 4,
                left: rect.left,
                width: rect.width
            });
        }
    };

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
        if (!isOpen || !inputRef.current) return;

        updateDropdownPosition();

        const handleScroll = () => {
            updateDropdownPosition();
        };

        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleScroll);

        const resizeObserver = new ResizeObserver(() => {
            updateDropdownPosition();
        });

        resizeObserver.observe(inputRef.current);

        return () => {
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleScroll);
            resizeObserver.disconnect();
        };
    }, [isOpen]);

    const safeOptions = Array.isArray(options) ? options : [];
    const filteredOptions = safeOptions.filter(opt => {
        if (!opt || opt === undefined || opt === null) return false;
        return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
    });

    return (
        <div style={{ position: 'relative', width: '100%' }}>
            {label && (
                <label>
                    {label}
                    {required && <span className="required-star"> *</span>}
                </label>
            )}
            <div ref={wrapperRef} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div className="searchable-wrapper" style={{ flex: 1, position: 'relative' }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="searchable-input"
                        value={isOpen ? searchTerm : (value || searchTerm)}
                        onMouseDown={(e) => {
                            if (!loading) {
                                setSearchTerm('');
                                updateDropdownPosition();
                                setIsOpen(true);
                                if (onDropdownOpen) onDropdownOpen();
                            }
                        }}
                        onClick={() => {
                            if (!loading) {
                                setSearchTerm('');
                                setIsOpen(true);
                                if (onDropdownOpen) onDropdownOpen();
                            }
                        }}
                        onChange={(e) => {
                            const newVal = e.target.value;
                            setSearchTerm(newVal);
                            if (!newVal) {
                                onChange(newVal);
                            }
                            setIsOpen(true);
                        }}
                        placeholder={loading ? `Loading ${entityName}...` : placeholder}
                        disabled={loading}
                        autoComplete="off"
                    />

                    {isOpen && !loading && createPortal(
                        <div
                            ref={dropdownRef}
                            style={{
                                position: 'fixed',
                                top: dropdownPosition.top + 'px',
                                left: dropdownPosition.left + 'px',
                                width: dropdownPosition.width + 'px',
                                zIndex: 999999,
                                background: 'var(--clp-card-bg, #ffffff)',
                                border: '1.5px solid var(--clp-border, #e2e8f0)',
                                borderRadius: '8px',
                                boxShadow: 'var(--clp-card-elevated-shadow, 0 10px 25px rgba(15, 14, 30, 0.08))',
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'stretch',
                                textAlign: 'left',
                                maxHeight: '250px',
                                animation: 'dropdownFade 0.2s ease',
                                pointerEvents: 'auto'
                            }}
                        >
                            {/* -- SEARCH BAR REMOVED -- */}

                            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '250px', width: '100%', textAlign: 'left' }}>
                                {filteredOptions.length > 0 ? (
                                    filteredOptions.slice(0, 20).map(opt => (
                                        <div
                                            key={opt}
                                            className="dropdown-item"
                                            style={{ textAlign: 'left', alignItems: 'flex-start', justifyContent: 'center', width: '100%', boxSizing: 'border-box' }}
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                onChange(opt);
                                                setSearchTerm("");
                                                setIsOpen(false);
                                            }}
                                        >
                                            {opt}
                                        </div>
                                    ))
                                ) : (
                                    <div className="dropdown-item" style={{ color: "var(--clp-text-muted, #94a3b8)", fontStyle: "italic", textAlign: 'left', alignItems: 'flex-start', width: '100%', boxSizing: 'border-box' }}>
                                        {searchTerm.trim() ? "No results found" : "Type to search..."}
                                    </div>
                                )}
                            </div>
                            <div style={{ borderTop: '1px solid var(--clp-border-subtle, #e2e8f0)', margin: '4px 0' }} />
                            {onCreateNew && (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "var(--clp-primary, #099268)", fontWeight: 600, textAlign: 'left', alignItems: 'flex-start', width: '100%', boxSizing: 'border-box' }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onCreateNew();
                                        setIsOpen(false);
                                    }}
                                >
                                    + Create {getDoctypeAlias('New')} {entityName}
                                </div>
                            )}

                        </div>,
                        document.body
                    )}
                </div>

                {/* -- INFO BUTTON REMOVED -- */}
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
        <div className="adv-search-overlay" onClick={onClose}>
            <div className="adv-search-modal" onClick={e => e.stopPropagation()}>
                <div className="adv-search-header">
                    <h4>Advanced Search — {title}</h4>
                    <button className="adv-search-close" onClick={onClose}>—</button>
                </div>
                <div className="adv-search-body">
                    <div className="adv-search-field">
                        <label>Search Pattern</label>
                        <input
                            autoFocus
                            type="text"
                            className="adv-search-input"
                            value={pattern}
                            onChange={e => setPattern(e.target.value)}
                            placeholder="Enter search pattern with wildcards..."
                        />
                        <div className="adv-search-hint">
                            <span>Use <code>%</code> as wildcard character</span>
                            <span>—</span>
                            <span><code>Tech%</code> = starts with</span>
                            <span>—</span>
                            <span><code>%Corp</code> = ends with</span>
                            <span>—</span>
                            <span><code>%Sol%</code> = contains</span>
                        </div>
                    </div>
                    <div className="adv-search-results">
                        {filtered.length > 0 ? (
                            filtered.map(opt => (
                                <div
                                    key={opt}
                                    className="adv-search-result-item"
                                    onClick={() => {
                                        onSelect(opt);
                                        onClose();
                                    }}
                                >
                                    <span className="adv-search-result-text">{opt}</span>
                                    <span className="adv-search-result-icon">✕</span>
                                </div>
                            ))
                        ) : (
                            <div className="adv-search-empty">
                                <div>No results found</div>
                            </div>
                        )}
                    </div>
                    <div className="adv-search-footer">
                        <button onClick={onClose} className="btn btn-secondary">Cancel</button>
                        <button onClick={onClose} className="btn btn-primary">Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

const extractDataArray = (responseData) => {
    if (Array.isArray(responseData)) return responseData;
    if (responseData?.data && Array.isArray(responseData.data)) return responseData.data;
    if (responseData?.results && Array.isArray(responseData.results)) return responseData.results;
    if (responseData?.items && Array.isArray(responseData.items)) return responseData.items;
    return [];
};

function DateInput({ value, onChange, placeholder, className = "" }) {
    const inputRef = useRef(null);

    const handleWrapperClick = () => {
        if (inputRef.current) {
            inputRef.current.focus();
            inputRef.current.showPicker?.();
        }
    };

    return (
        <div
            className={`date-input-wrapper ${className}`}
            onClick={handleWrapperClick}
            style={{
                position: 'relative',
                width: '100%',
                cursor: 'pointer'
            }}
        >
            <input
                ref={inputRef}
                type="date"
                className="searchable-input"
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                style={{
                    width: '100%',
                    cursor: 'pointer'
                }}
            />
            <span style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                color: '#94a3b8'
            }}>
                <Calendar size={16} />
            </span>
        </div>
    );
}

function RichTextEditor({ value, onChange, placeholder }) {
    const editorRef = useRef(null);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        if (editorRef.current && !isTyping) {
            const currentContent = editorRef.current.innerHTML;
            if (currentContent !== value) {
                editorRef.current.innerHTML = value || '';
            }
        }
    }, [value, isTyping]);

    const handleInput = (e) => {
        const content = e.currentTarget.innerHTML;
        if (editorRef.current) {
            editorRef.current._lastContent = content;
        }
        onChange(content);
    };

    const handleFocus = () => {
        setIsTyping(true);
    };

    const handleBlur = () => {
        setIsTyping(false);
        if (editorRef.current) {
            const content = editorRef.current.innerHTML;
            if (content !== value) {
                onChange(content);
            }
        }
    };

    const execCommand = (command, valueParam = null) => {
        if (!editorRef.current) return;

        const selection = window.getSelection();
        const range = selection.getRangeAt(0);

        editorRef.current.focus();
        document.execCommand(command, false, valueParam);

        const newContent = editorRef.current.innerHTML;
        onChange(newContent);
    };

    return (
        <div className="rich-editor-container">
            <div className="rich-editor-toolbar">
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}>
                    <Bold size={14} />
                </button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }}>
                    <Italic size={14} />
                </button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }}>
                    <Underline size={14} />
                </button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('strikeThrough'); }}>
                    <Strikethrough size={14} />
                </button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyLeft'); }}>
                    <AlignLeft size={14} />
                </button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyCenter'); }}>
                    <AlignCenter size={14} />
                </button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyRight'); }}>
                    <AlignRight size={14} />
                </button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('formatBlock', '<blockquote>'); }}>
                    <Quote size={14} />
                </button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('formatBlock', '<pre>'); }}>
                    <Code size={14} />
                </button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); }}>
                    <LinkIcon size={14} />
                </button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); }}>
                    <ImageIcon size={14} />
                </button>
                <div className="toolbar-divider" />
                <div className="color-picker-wrapper">
                    <button type="button" onMouseDown={(e) => { e.preventDefault(); setShowColorPicker(!showColorPicker); }}>
                        <Palette size={14} />
                    </button>
                    {showColorPicker && (
                        <div className="color-picker-dropdown">
                            <div className="color-grid">
                                {['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000', '#FFC0CB', '#808080'].map(color => (
                                    <div key={color} className="color-option" style={{ backgroundColor: color }}
                                        onMouseDown={(e) => { e.preventDefault(); execCommand('foreColor', color); setShowColorPicker(false); }} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('removeFormat'); }}>
                    <span style={{ fontSize: '12px' }}>Clear</span>
                </button>
            </div>
            <div
                ref={editorRef}
                className="rich-editor-content"
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                onFocus={handleFocus}
                onBlur={handleBlur}
                data-placeholder={placeholder}
                style={{
                    minHeight: '100px',
                    padding: '10px',
                    outline: 'none',
                    fontSize: '12.5px',
                    lineHeight: '1.5',
                    fontFamily: 'Inter, sans-serif',
                    WebkitUserSelect: 'text',
                    userSelect: 'text'
                }}
            />
        </div>
    );
}

// Reusable DataTable component
function DataTable({ columns, rows, onAdd, onDelete, onRowChange, emptyMessage = "No items added yet." }) {
    return (
        <div>
            <div className="child-table-container">
                <table className="child-table">
                    <thead>
                        <tr>
                            {columns.map((col, idx) => (
                                <th key={idx} style={{ width: col.width, textAlign: col.align || 'left' }}>
                                    {col.label}
                                    {col.required && <span className="required-star"> *</span>}
                                </th>
                            ))}
                            <th style={{ width: '40px', textAlign: 'center' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows && rows.length > 0 ? (
                            rows.map((row, index) => (
                                <tr key={index}>
                                    {columns.map((col, colIdx) => (
                                        <td key={colIdx}>
                                            {col.type === 'select' ? (
                                                <SearchableSelect
                                                    options={col.options || []}
                                                    value={col.getDisplayName ? col.getDisplayName(row[col.field]) : row[col.field] || ""}
                                                    onChange={(val) => {
                                                        const resolvedVal = col.getValueFromDisplay ? col.getValueFromDisplay(val) : val;
                                                        onRowChange(index, col.field, resolvedVal);
                                                    }}
                                                    placeholder={col.placeholder || "Select..."}
                                                    entityName={col.entityName || ""}
                                                    onCreateNew={col.onCreateNew ? () => col.onCreateNew(index) : undefined}
                                                    canNavigate={col.canNavigate}
                                                    onNavigateToDetail={col.onNavigateToDetail ? () => col.onNavigateToDetail(row) : undefined}
                                                />
                                            ) : col.type === 'checkbox' ? (
                                                <label className="checkbox-wrapper" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={row[col.field] || false}
                                                        onChange={(e) => onRowChange(index, col.field, e.target.checked)}
                                                    />
                                                </label>
                                            ) : col.type === 'number' ? (
                                                <input
                                                    type="number"
                                                    className="searchable-input"
                                                    value={row[col.field] || ""}
                                                    onChange={(e) => onRowChange(index, col.field, e.target.value)}
                                                    placeholder={col.placeholder || ""}
                                                    step={col.step || "any"}
                                                    style={col.inputAlign ? { textAlign: col.inputAlign } : undefined}
                                                />
                                            ) : col.type === 'date' ? (
                                                <DateInput
                                                    value={row[col.field] || ""}
                                                    onChange={(val) => onRowChange(index, col.field, val)}
                                                    placeholder={col.placeholder || ""}
                                                />
                                            ) : (
                                                <input
                                                    type="text"
                                                    className="searchable-input"
                                                    value={row[col.field] || ""}
                                                    onChange={(e) => onRowChange(index, col.field, e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            e.target.blur();
                                                        }
                                                    }}
                                                    placeholder={col.placeholder || ""}
                                                />
                                            )}
                                        </td>
                                    ))}
                                    <td style={{ textAlign: 'center' }}>
                                        <button
                                            type="button"
                                            className="delete-row-btn"
                                            onClick={() => onDelete(index)}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length + 1}>
                                    <div className="child-table-empty">{emptyMessage}</div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {onAdd && (
                <button type="button" className="add-row-btn" onClick={onAdd}>
                    <Plus size={14} /> Add Row
                </button>
            )}
        </div>
    );
}

export default function ItemModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const [activeSubModal, setActiveSubModal] = useState(null);
    const activeAdvSearch = searchParams.get('adv_search');
    const initializedRef = useRef(false);
    const isPage = isOpen === undefined;
    const companyCurrency = useCompanyCurrency();

    const [formData, setFormData] = useState(() => {
        const saved = sessionStorage.getItem('itemModalFormData');
        if (saved && sessionStorage.getItem('navigatingFromItemModal') === 'true') {
            try {
                const parsed = JSON.parse(saved);

                // Restore newly created cost center if we just came back from it
                const lastCC = sessionStorage.getItem('lastCreatedCostCenter');
                if (lastCC) {
                    parsed.cost_center = lastCC;
                }

                return parsed;
            } catch (e) { }
        }
        if (initialData) {
            const enrichedBarcodes = (initialData.barcodes || []).map(b => ({
                ...b,
                uom: b.uom || b.uom_name || ""
            }));
            return {
                ...INITIAL_FORM,
                ...initialData,
                barcodes: enrichedBarcodes
            };
        }
        return INITIAL_FORM;
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const permissions = usePermissions();
    const [activeTab, setActiveTab] = useState(() => sessionStorage.getItem('itemModalActiveTab') || "basic");

    // Reference data
    const [barcodeTypes, setBarcodeTypes] = useState(DEFAULT_BARCODE_TYPES);
    const [isGeneratingBarcode, setIsGeneratingBarcode] = useState(false);
    const [barcodeGenError, setBarcodeGenError] = useState(null);

    const [itemGroups, setItemGroups] = useState([]);
    const [itemGroupsData, setItemGroupsData] = useState([]);
    const [uoms, setUoms] = useState([]);
    const [uomsData, setUomsData] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [warehousesData, setWarehousesData] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [accountsData, setAccountsData] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [suppliersData, setSuppliersData] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [companiesData, setCompaniesData] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [priceListsData, setPriceListsData] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [taxCategoriesData, setTaxCategoriesData] = useState([]);
    // [BRAND_DOCTYPE_EDIT] Brand state
    const [brands, setBrands] = useState([]);
    const [brandsData, setBrandsData] = useState([]);
    const [boms, setBoms] = useState([]);

    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // Central Global DocType Customisation Hook for ItemMaster
    const itemCustom = useDocTypeCustomization("ItemMaster", {
        isNew: !isEditing,
        isEdit: Boolean(isEditing)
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
        capabilities,
        customFields
    } = itemCustom;
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);

    useEffect(() => {
        if (showCustomizeModal && !itemCustom?.hasSavedLayout) {
            const formEl = document.getElementById("item-modal-form") || document.querySelector(".modal-content-area") || document.querySelector(".modal-body-wrapper");
            if (formEl) {
                setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
            }
        }
    }, [showCustomizeModal, itemCustom?.hasSavedLayout]);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("item-modal-form") || document.querySelector(".modal-content-area") || document.querySelector(".modal-body-wrapper");
        if (formEl) {
            setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
        }
        setShowCustomizeModal(true);
    };

    const renderCustomFieldsForSection = (secKeyOrLabel) => {
        let fields = [];
        if (itemCustom && typeof itemCustom.getSectionCustomFields === 'function') {
            fields = itemCustom.getSectionCustomFields(secKeyOrLabel);
        }
        if ((!fields || fields.length === 0) && itemCustom?.customFields && itemCustom.customFields.length > 0) {
            fields = itemCustom.customFields.filter(f => {
                return isMatchingSection({ key: secKeyOrLabel, label: secKeyOrLabel }, f.section);
            });
        }
        if (!fields || fields.length === 0) return null;
        return fields.map((cf, idx) => {
            const order = itemCustom && typeof itemCustom.getFieldOrder === 'function'
                ? itemCustom.getFieldOrder(cf.fieldname, cf.order || cf.section_order || (100 + idx))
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

    // Modal states
    const [showCreateItemGroupModal, setShowCreateItemGroupModal] = useState(false);
    const [showCreateUomModal, setShowCreateUomModal] = useState(false);
    const [showCreateWarehouseModal, setShowCreateWarehouseModal] = useState(false);
    const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
    const [showCreateSupplierModal, setShowCreateSupplierModal] = useState(false);
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);
    const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] = useState(false);

    const [pendingUomField, setPendingUomField] = useState(null);
    const [pendingWarehouseField, setPendingWarehouseField] = useState(null);
    const [pendingCompanyField, setPendingCompanyField] = useState(null);
    const [pendingPriceListField, setPendingPriceListField] = useState(null);
    const [pendingTaxCategoryField, setPendingTaxCategoryField] = useState(null);
    const [pendingAccountField, setPendingAccountField] = useState(null);
    const [pendingPriceListRowIndex, setPendingPriceListRowIndex] = useState(null);
    const [editingCompanyIndex, setEditingCompanyIndex] = useState(null);
    const [editingPriceListIndex, setEditingPriceListIndex] = useState(null);
    const [showWarehouseModal, setShowWarehouseModal] = useState(false);

    const [masterCurrencies, setMasterCurrencies] = useState([]);
    const [currencySearchQuery, setCurrencySearchQuery] = useState(() => formData.currency || localStorage.getItem("company_currency") || "INR");
    const currencyDropdownRef = useRef(null);

    useEffect(() => {
        if (companyCurrency && (!formData.currency || formData.currency === "USD")) {
            setFormData(prev => ({ ...prev, currency: companyCurrency }));
            setCurrencySearchQuery(companyCurrency);
        }
    }, [companyCurrency]);

    const [itemAttributes, setItemAttributes] = useState([]);
    const [itemAttributesData, setItemAttributesData] = useState([]);

    const [customerItemGroups, setCustomerItemGroups] = useState([]);
    const [customerItemGroupsData, setCustomerItemGroupsData] = useState([]);
    const [customerNames, setCustomerNames] = useState([]);
    const [customerNamesData, setCustomerNamesData] = useState([]);
    const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);
    const [showCreateCustomerGroupModal, setShowCreateCustomerGroupModal] = useState(false);
    const [editingCustomerItemIndex, setEditingCustomerItemIndex] = useState(null);

    const [costCenters, setCostCenters] = useState([]);
    const [costCentersData, setCostCentersData] = useState([]);

    // Country State
    const [countries, setCountries] = useState([]);
    const [countriesData, setCountriesData] = useState([]);

    const [showPriceListModal, setShowPriceListModal] = useState(false);

    const [editingVariantAttributeIndex, setEditingVariantAttributeIndex] = useState(null);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');


    const [showCreateDropdown, setShowCreateDropdown] = useState(false);
    const createDropdownRef = useRef(null);
    const [actionMenuOpen, setActionMenuOpen] = useState(false);
    const actionMenuRef = useRef(null);
    const [showSingleVariantModal, setShowSingleVariantModal] = useState(false);
    const [showMultiVariantModal, setShowMultiVariantModal] = useState(false);
    const [singleVariantValues, setSingleVariantValues] = useState({});
    const [multiVariantValues, setMultiVariantValues] = useState({});
    const [attributeOptions, setAttributeOptions] = useState({});

    // Calculate visible tabs Dynamically based on formData and DocType customization
    const visibleTabs = React.useMemo(() => {
        let baseTabs = [...TABS];
        if (formData.has_variants) {
            baseTabs.splice(4, 0, { id: "variants", label: "Variants", icon: "" });
        }

        const LEGACY_DEFAULT_TABS = new Set(['item details', 'pricing & tax', 'additional']);
        if (itemCustom && typeof itemCustom.getDynamicStepConfig === 'function') {
            const dynamic = itemCustom.getDynamicStepConfig(baseTabs, { includeReview: false });
            if (dynamic && dynamic.length > 0) {
                const filtered = (!formData.has_variants
                    ? dynamic.filter(s => (s.id || s.key) !== 'variants' && (s.label || s.title) !== 'Variants')
                    : dynamic
                ).filter(s => !LEGACY_DEFAULT_TABS.has(String(s.label || s.title || '').trim().toLowerCase()));

                return filtered.map((s, idx) => ({
                    id: s.id || s.key,
                    key: s.key || s.id,
                    label: s.label || s.title,
                    icon: s.icon || "",
                    is_custom: s.is_custom || false
                }));
            }
        }

        return baseTabs
            .filter(t => !itemCustom?.isSectionHidden(t.id) && !itemCustom?.isSectionHidden(t.label))
            .sort((a, b) => {
                const ordA = itemCustom?.getSectionOrder(a.id, 99) ?? 99;
                const ordB = itemCustom?.getSectionOrder(b.id, 99) ?? 99;
                return ordA - ordB;
            });
    }, [formData.has_variants, itemCustom]);

    useEffect(() => {
        if (visibleTabs.length > 0 && !visibleTabs.some(t => t.id === activeTab)) {
            setActiveTab(visibleTabs[0].id);
        }
    }, [visibleTabs, activeTab]);

    // Helper functions
    const getGroupId = (name) => {
        if (!name) return "";
        const found = itemGroupsData.find(g => g.name === name);
        return found?.id || name;
    };

    const getGroupName = (id) => {
        if (!id) return "";
        const found = itemGroupsData.find(g => g.id === id);
        return found?.name || id;
    };

    const getUomId = (name) => {
        if (!name) return null;
        const found = uomsData.find(u => u.uom_name === name);
        return found?.id || null;
    };

    const getUomName = (id) => {
        if (!id) return "";
        const found = uomsData.find(u => u.id === id);
        return found?.uom_name || id;
    };

    const getWarehouseId = (name) => {
        if (!name) return "";
        const found = warehousesData.find(w => w.warehouse_name === name);
        return found?.id || name;
    };

    const getWarehouseName = (id) => {
        if (!id) return "";
        const found = warehousesData.find(w => w.id === id);
        return found?.warehouse_name || id;
    };

    const getCompanyId = (name) => {
        if (!name) return "";
        const found = companiesData.find(c => c.company_name === name);
        return found?.id || name;
    };

    const getCompanyName = (id) => {
        if (!id) return "";
        const found = companiesData.find(c => c.id === id);
        return found?.company_name || id;
    };

    const getTaxCategoryId = (name) => {
        if (!name) return "";
        const found = taxCategoriesData.find(t => t.title === name);
        return found?.id || name;
    };

    const getTaxCategoryName = (id) => {
        if (!id) return "";
        const found = taxCategoriesData.find(t => t.id === id);
        return found?.title || id;
    };

    // Barcodes handlers
    const handleBarcodeChange = (index, field, value) => {
        const updated = [...(formData.barcodes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, barcodes: updated }));
    };

    const addBarcodeRow = () => {
        setFormData(prev => ({
            ...prev,
            barcodes: [...(prev.barcodes || []), { barcode: "", barcode_type: "", uom: "" }]
        }));
    };

    const removeBarcodeRow = (index) => {
        const updated = [...(formData.barcodes || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, barcodes: updated }));
    };

    const handleGenerateBarcode = async () => {
        if (isGeneratingBarcode) return;

        const selectedType = formData.barcode_type || "CODE128";
        const typeInfo = barcodeTypes.find(t => t.type === selectedType);
        if (typeInfo && !typeInfo.can_generate) {
            alert(`Selected format '${typeInfo.name || selectedType}' is manual-entry only. Only CODE128 can be generated internally.`);
            return;
        }

        if (formData.barcode && formData.barcode.trim()) {
            const confirmed = window.confirm(
                `Item already has primary barcode "${formData.barcode}".\n\nGenerate and replace with a new Code 128 barcode?`
            );
            if (!confirmed) return;
        }

        setIsGeneratingBarcode(true);
        setBarcodeGenError(null);

        try {
            const curToken = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/items/generate-barcode`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(curToken ? { Authorization: `Bearer ${curToken}` } : {})
                },
                body: JSON.stringify({ barcode_type: selectedType })
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                const msg = errData.detail || "Failed to generate barcode";
                setBarcodeGenError(msg);
                alert(`Barcode Generation Failed: ${msg}`);
                return;
            }

            const data = await res.json();
            setFormData(prev => ({
                ...prev,
                barcode: data.barcode,
                barcode_type: data.barcode_type || selectedType
            }));
        } catch (err) {
            console.error("Barcode generation error:", err);
            setBarcodeGenError(err.message || "Network error");
            alert("Network error while generating barcode.");
        } finally {
            setIsGeneratingBarcode(false);
        }
    };

    // Auto Reorder handlers
    const handleAutoReorderChange = (index, field, value) => {
        const updated = [...(formData.auto_reorder || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, auto_reorder: updated }));
    };

    const addAutoReorderRow = () => {
        setFormData(prev => ({
            ...prev,
            auto_reorder: [...(prev.auto_reorder || []), { warehouse: "", request_for: "", reorder_level: 0, reorder_qty: 0, material_request_type: "Purchase" }]
        }));
    };

    const removeAutoReorderRow = (index) => {
        const updated = [...(formData.auto_reorder || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, auto_reorder: updated }));
    };

    // UOM Conversion handlers
    const handleUomConversionChange = (index, field, value) => {
        const updated = [...(formData.uom_conversions || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, uom_conversions: updated }));
    };

    const addUomConversionRow = () => {
        setFormData(prev => ({
            ...prev,
            uom_conversions: [...(prev.uom_conversions || []), { uom_id: "", conversion_factor: 1, is_default_purchase: false, is_default_sales: false }]
        }));
    };

    const removeUomConversionRow = (index) => {
        const updated = [...(formData.uom_conversions || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, uom_conversions: updated }));
    };

    // Supplier Items handlers
    const handleSupplierItemChange = (index, field, value) => {
        const updated = [...(formData.supplier_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, supplier_items: updated }));
    };

    const addSupplierItemRow = () => {
        setFormData(prev => ({
            ...prev,
            supplier_items: [...(prev.supplier_items || []), { supplier: "", supplier_item_code: "", lead_time: 0, purchase_uom: "", rate: 0 }]
        }));
    };

    const removeSupplierItemRow = (index) => {
        const updated = [...(formData.supplier_items || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, supplier_items: updated }));
    };

    // Customer Items handlers
    const handleCustomerItemChange = (index, field, value) => {
        const updated = [...(formData.customer_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, customer_items: updated }));
    };

    const addCustomerItemRow = () => {
        setFormData(prev => ({
            ...prev,
            customer_items: [...(prev.customer_items || []), { customer: "", customer_group: "", ref_code: "" }]
        }));
    };

    const removeCustomerItemRow = (index) => {
        const updated = [...(formData.customer_items || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, customer_items: updated }));
    };

    // Company Defaults handlers
    const handleCompanyDefaultChange = (index, field, value) => {
        const updated = [...(formData.company_defaults || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, company_defaults: updated }));
    };

    const addCompanyDefaultRow = () => {
        setFormData(prev => ({
            ...prev,
            company_defaults: [...(prev.company_defaults || []), { company: "", default_warehouse: "", default_price_list: "", income_account: "", expense_account: "" }]
        }));
    };

    const removeCompanyDefaultRow = (index) => {
        const updated = [...(formData.company_defaults || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, company_defaults: updated }));
    };

    // Price List Items handlers
    const handlePriceListItemChange = (index, field, value) => {
        const updated = [...(formData.price_list_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, price_list_items: updated }));
    };

    const addPriceListItemRow = () => {
        setFormData(prev => ({
            ...prev,
            price_list_items: [...(prev.price_list_items || []), { price_list: "", currency: formData.currency || companyCurrency || "INR", rate: 0, valid_from: "", valid_to: "" }]
        }));
    };

    const removePriceListItemRow = (index) => {
        const updated = [...(formData.price_list_items || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, price_list_items: updated }));
    };

    // Tax mappings handlers
    const handleTaxMappingChange = (index, field, value) => {
        const updated = [...(formData.tax_mappings || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, tax_mappings: updated }));
    };

    const addTaxMappingRow = () => {
        setFormData(prev => ({
            ...prev,
            tax_mappings: [...(prev.tax_mappings || []), { item_tax_template: "", tax_category: "", valid_from: "", valid_to: "", min_net_rate: 0, max_net_rate: 0 }]
        }));
    };

    const removeTaxMappingRow = (index) => {
        const updated = [...(formData.tax_mappings || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, tax_mappings: updated }));
    };

    // Variant Attribute handlers
    const handleVariantAttributeChange = (index, field, value) => {
        const updated = [...(formData.variant_attributes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, variant_attributes: updated }));
    };

    const addVariantAttributeRow = () => {
        setFormData(prev => ({
            ...prev,
            variant_attributes: [...(prev.variant_attributes || []), { attribute: "", value: "" }]
        }));
    };

    const removeVariantAttributeRow = (index) => {
        const updated = [...(formData.variant_attributes || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, variant_attributes: updated }));
    };

    // Item Attributes handlers
    const handleItemAttributeChange = (index, field, value) => {
        const updated = [...(formData.item_attributes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, item_attributes: updated }));
    };

    const addItemAttributeRow = () => {
        setFormData(prev => ({
            ...prev,
            item_attributes: [...(prev.item_attributes || []), { attribute: "", value: "" }]
        }));
    };

    const removeItemAttributeRow = (index) => {
        const updated = [...(formData.item_attributes || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, item_attributes: updated }));
    };

    const saveModalState = (pendingField = null, pendingIndex = null) => {
        sessionStorage.setItem('itemModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('itemModalOpen', 'true');
        sessionStorage.setItem('navigatingFromItemModal', 'true');
        sessionStorage.setItem('itemModalActiveTab', activeTab);
        const currentUrl = window.location.pathname + window.location.search;
        sessionStorage.setItem('itemModalReturnPath', currentUrl);
        sessionStorage.setItem('itemReturnUrl', currentUrl); // Used by SupplierPage
        if (pendingField) {
            sessionStorage.setItem('itemModalPendingField', pendingField);
            sessionStorage.setItem('itemModalPendingUomField', pendingField);
        }
        if (pendingIndex !== null && pendingIndex !== undefined) {
            sessionStorage.setItem('itemModalPendingIndex', String(pendingIndex));
        }
    };

    const handleMainClose = () => {
        const returnUrl = location.state?.returnUrl ||
            sessionStorage.getItem('itemTableReturnUrl') ||
            sessionStorage.getItem('itemReturnUrl') ||
            sessionStorage.getItem('returnUrl');

        sessionStorage.removeItem('itemModalFormData');
        sessionStorage.removeItem('itemModalOpen');
        sessionStorage.removeItem('navigatingFromItemModal');
        sessionStorage.removeItem('itemModalActiveTab');
        sessionStorage.removeItem('itemModalReturnPath');
        closeSubModal();
        if (window.location.hash === '#itemModal') {
            window.location.hash = '';
        }

        if (returnUrl) {
            sessionStorage.removeItem('itemTableReturnUrl');
            sessionStorage.removeItem('itemReturnUrl');
            sessionStorage.removeItem('returnUrl');
            navigate(returnUrl);
        } else if (onClose) {
            onClose();
        } else if (window.history.length > 1 && location.key !== 'default') {
            navigate(-1);
        } else {
            navigate('/items');
        }
    };

    const navigateAway = (path, pendingField = null, pendingIndex = null) => {
        saveModalState(pendingField, pendingIndex);
        const returnPath = window.location.pathname + window.location.search;
        sessionStorage.setItem('itemModalReturnPath', returnPath);
        navigate(path, {
            state: {
                returnUrl: returnPath,
                returnTo: returnPath,
                itemReturnUrl: returnPath
            },
            replace: false
        });
    };

    const getSupplierId = (name) => {
        if (!name) return "";
        const found = suppliersData.find(s => s.supplier_name === name);
        return found?.id || name;
    };

    const openSubModal = (modalName) => {
        document.dispatchEvent(new Event('close-all-searchable-selects', { bubbles: true }));
        setTimeout(() => {
            setActiveSubModal(modalName);
        }, 30);
    };

    const openAdvSearch = (entityName) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('adv_search', entityName);
        setSearchParams(newParams);
    };

    const closeSubModal = () => {
        setActiveSubModal(null);
        setPendingUomField(null);
        setPendingWarehouseField(null);
        setPendingCompanyField(null);
        setPendingPriceListField(null);
        setPendingTaxCategoryField(null);
        setEditingCompanyIndex(null);
        setEditingPriceListIndex(null);
        setEditingVariantAttributeIndex(null);
        setEditingCustomerItemIndex(null);
    };

    const handleChange = (field, value) => {
        const numericFields = ['opening_stock', 'valuation_rate', 'standard_selling_rate', 'reorder_level',
            'reorder_qty', 'safety_stock', 'lead_time_days', 'min_order_qty', 'max_order_qty',
            'purchase_lead_time', 'last_purchase_rate', 'selling_price', 'min_selling_price',
            'max_discount', 'purchase_price', 'wholesale_price', 'retail_price', 'distributor_price',
            'gst_rate', 'cgst', 'sgst', 'igst', 'scrap_percentage', 'yield_percentage',
            'units_per_box', 'units_per_carton', 'pallet_quantity', 'standard_cost',
            'length', 'width', 'height', 'volume', 'net_weight', 'gross_weight', 'weight_per_unit',
            'warranty_period', 'decimal_precision', 'conversion_factor', 'rate', 'shelf_life',
            'warranty_days'];

        if (numericFields.includes(field)) {
            if (value === "" || value === null || value === undefined) {
                setFormData(prev => ({ ...prev, [field]: "" }));
            } else {
                const numValue = parseFloat(value);
                setFormData(prev => ({ ...prev, [field]: isNaN(numValue) ? 0 : numValue }));
            }
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleNumberBlur = (field) => {
        if (formData[field] === "" || formData[field] === null || formData[field] === undefined) {
            setFormData(prev => ({ ...prev, [field]: 0 }));
        }
    };

    const handleDecimalBlur = (field) => {
        const val = formData[field];
        if (val === "" || val === null || val === undefined || isNaN(parseFloat(val))) {
            setFormData(prev => ({ ...prev, [field]: 0 }));
        } else {
            const num = parseFloat(val);
            setFormData(prev => ({ ...prev, [field]: num === 0 ? 0 : num.toFixed(2) }));
        }
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
                handleChange("image", reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Fetch functions
    const fetchReferenceData = async () => {
        const curToken = localStorage.getItem('access_token') || localStorage.getItem('token');
        const authHeaders = curToken ? { Authorization: `Bearer ${curToken}` } : {};

        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
                headers: authHeaders
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setItemGroupsData(dataArray);
                setItemGroups(dataArray.map(g => g.name || g.item_group_name).filter(Boolean));
            }
        } catch (e) { console.error("Groups fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/items/barcode-types`, { headers: authHeaders });
            if (res.ok) {
                const typesData = await res.json();
                if (Array.isArray(typesData) && typesData.length > 0) {
                    setBarcodeTypes(typesData);
                }
            }
        } catch (e) { console.error("Barcode types fetch error:", e); }

        try {
            let res = await fetch(`${API_BASE_URL}/uom/?is_active=true&limit=500`, { headers: authHeaders });
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom?is_active=true&limit=500`, { headers: authHeaders });
            }
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom/?limit=500`, { headers: authHeaders });
            }
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom?limit=500`, { headers: authHeaders });
            }
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom/`, { headers: authHeaders });
            }
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom`, { headers: authHeaders });
            }
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setUomsData(dataArray);
                setUoms(dataArray.map(u => u.uom_name || u.name).filter(Boolean));
            }
        } catch (e) { console.error("UOMs fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setWarehousesData(dataArray);
                setWarehouses(dataArray.map(w => w.warehouse_name));
            }
        } catch (e) { console.error("Warehouses fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/accounts?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setAccountsData(dataArray);
                setAccounts(dataArray.map(a => a.account_name));
            }
        } catch (e) { console.error("Accounts fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/item-attributes?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setItemAttributesData(dataArray);
                setItemAttributes(dataArray.map(a => a.attribute_name || a.name));
            }
        } catch (e) { console.error("Item attributes fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/suppliers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setSuppliersData(dataArray);
                setSuppliers(dataArray.map(s => s.supplier_name));
            }
        } catch (e) { console.error("Suppliers fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setCompaniesData(dataArray);
                setCompanies(dataArray.map(c => c.company_name));
            }
        } catch (e) { console.error("Companies fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/tax-categories?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setTaxCategoriesData(dataArray);
                setTaxCategories(dataArray.map(t => t.title));
            }
        } catch (e) { console.error("Tax categories fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/price-lists?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setPriceListsData(dataArray);
                setPriceLists(dataArray.map(pl => pl.price_list_name));
            }
        } catch (e) { console.error("Price lists fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/customers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setCustomerNamesData(dataArray);
                setCustomerNames(dataArray.map(c => c.customer_name));
            }
        } catch (e) { console.error("Customers fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setCustomerItemGroupsData(dataArray);
                setCustomerItemGroups(dataArray.map(g => g.group_name));
            }
        } catch (e) { console.error("Customer groups fetch error:", e); }

        try {
            const data = await getBOMs({ limit: 500 });
            const dataArray = extractDataArray(data);
            setBoms(dataArray.map(b => b.id).filter(Boolean));
        } catch (e) { console.error("BOMs fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/brands/?limit=500`, {
                headers: authHeaders
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setBrandsData(dataArray);
                setBrands(dataArray.map(b => b.brand_name || b.name).filter(Boolean));
            }
        } catch (e) { console.error("Brands fetch error:", e); }
    };

    const fetchAttributeOptions = async (attributeName) => {
        try {
            const res = await fetch(`${API_BASE_URL}/item-attributes?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                const found = dataArray.find(a => (a.attribute_name || a.name) === attributeName);
                return found?.values || found?.attribute_values || [];
            }
        } catch (e) { console.error("Error fetching attribute options:", e); }
        return [];
    };

    const openSingleVariant = async () => {
        setShowCreateDropdown(false);
        const attrs = (formData.variant_attributes || []).filter(a => a.attribute);
        const opts = {};
        for (const attr of attrs) {
            opts[attr.attribute] = await fetchAttributeOptions(attr.attribute);
        }
        setAttributeOptions(opts);
        const initVals = {};
        attrs.forEach(a => { initVals[a.attribute] = ''; });
        setSingleVariantValues(initVals);
        setShowSingleVariantModal(true);
    };

    const openMultiVariant = async () => {
        setShowCreateDropdown(false);
        const attrs = (formData.variant_attributes || []).filter(a => a.attribute);
        const opts = {};
        for (const attr of attrs) {
            opts[attr.attribute] = await fetchAttributeOptions(attr.attribute);
        }
        setAttributeOptions(opts);
        const initVals = {};
        attrs.forEach(a => { initVals[a.attribute] = []; });
        setMultiVariantValues(initVals);
        setShowMultiVariantModal(true);
    };

    const handleCreateSingleVariant = () => {
        const attrs = (formData.variant_attributes || []).filter(a => a.attribute);
        const missing = attrs.filter(a => !singleVariantValues[a.attribute]);
        if (missing.length > 0) {
            alert(`Please select a value for: ${missing.map(a => a.attribute).join(', ')}`);
            return;
        }
        const variantCode = `${formData.item_code}-${Object.values(singleVariantValues).join('-')}`;
        console.log('Creating single variant:', variantCode, singleVariantValues);
        alert(`Variant "${variantCode}" will be created on save.`);
        setShowSingleVariantModal(false);
    };

    const handleCreateMultiVariants = () => {
        const attrs = (formData.variant_attributes || []).filter(a => a.attribute);
        const hasSelections = attrs.every(a => (multiVariantValues[a.attribute] || []).length > 0);
        if (!hasSelections) {
            alert('Please select at least one value for each attribute.');
            return;
        }
        // Generate cartesian product of all selected values
        const keys = attrs.map(a => a.attribute);
        const combos = keys.reduce((acc, key) => {
            const vals = multiVariantValues[key] || [];
            if (acc.length === 0) return vals.map(v => ({ [key]: v }));
            return acc.flatMap(existing => vals.map(v => ({ ...existing, [key]: v })));
        }, []);
        console.log('Creating variants:', combos);
        alert(`${combos.length} variant(s) will be created on save:\n${combos.map(c => `${formData.item_code}-${Object.values(c).join('-')}`).join('\n')}`);
        setShowMultiVariantModal(false);
    };

    const refreshBOMs = async () => {
        try {
            const data = await getBOMs({ limit: 500 });
            const dataArray = extractDataArray(data);
            setBoms(dataArray.map(b => b.id).filter(Boolean));
        } catch (e) { console.error("Refresh BOMs error:", e); }
    };

    const refreshUOMs = async () => {
        const curToken = localStorage.getItem('access_token') || localStorage.getItem('token');
        const authHeaders = curToken ? { Authorization: `Bearer ${curToken}` } : {};
        try {
            let res = await fetch(`${API_BASE_URL}/uom/?is_active=true&limit=500`, { headers: authHeaders });
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom?is_active=true&limit=500`, { headers: authHeaders });
            }
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom/?limit=500`, { headers: authHeaders });
            }
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom?limit=500`, { headers: authHeaders });
            }
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom/`, { headers: authHeaders });
            }
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/uom`, { headers: authHeaders });
            }
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);

                // Update both state values together
                setUomsData(dataArray);
                setUoms(dataArray.map(u => u.uom_name || u.name).filter(Boolean));

                return dataArray; // Always return the fresh array
            }
        } catch (e) {
            console.error("Error refreshing UOMs:", e);
        }
        return [];
    };

    const fetchCountries = async () => {
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/countries`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);

                // Store the full objects for ID lookups
                setCountriesData(dataArray);

                // Map to an array of names for the SearchableSelect dropdown options
                const countryNames = dataArray.map(c => c.country_name);
                setCountries(countryNames);
            }
        } catch (e) {
            console.error("Error fetching countries:", e);
        }
    };

    const refreshCurrencies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/currencies`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            let apiCurrencies = [];
            if (res.ok) {
                const data = await res.json();
                apiCurrencies = Array.isArray(data) ? data : (data.data || data.currencies || []);
                apiCurrencies = apiCurrencies.map(c => c.currency_name || c.name);
            }

            const finalCurrencies = [...new Set([companyCurrency, ...TOP_CURRENCIES, ...apiCurrencies].filter(Boolean))];
            setMasterCurrencies(finalCurrencies);

            const activeCurr = formData.currency || companyCurrency || (finalCurrencies[0] || "INR");
            const matched = finalCurrencies.find(c => c === activeCurr) || activeCurr;
            setCurrencySearchQuery(matched);
        } catch (e) {
            console.error("Error refreshing currencies:", e);
            setMasterCurrencies(TOP_CURRENCIES);
        }
    };

    const refreshSuppliers = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/suppliers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setSuppliersData(dataArray);
                setSuppliers(dataArray.map(s => s.supplier_name));
            }
        } catch (e) { console.error("Error refreshing suppliers:", e); }
    };

    const refreshItemGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setItemGroupsData(dataArray);
                setItemGroups(dataArray.map(g => g.name));
            }
        } catch (e) { console.error("Error refreshing item groups:", e); }
    };

    const refreshCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setCompaniesData(dataArray);
                setCompanies(dataArray.map(c => c.company_name));
            }
        } catch (e) { console.error("Error refreshing companies:", e); }
    };

    const refreshAccounts = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/accounts?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setAccountsData(dataArray);
                setAccounts(dataArray.map(a => a.account_name));
                return dataArray;
            }
        } catch (e) { console.error("Error refreshing accounts:", e); }
        return [];
    };

    const refreshPriceLists = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setPriceListsData(dataArray);
                setPriceLists(dataArray.map(pl => pl.price_list_name));
                return dataArray;
            }
        } catch (e) { console.error("Error refreshing price lists:", e); }
        return [];
    };

    const refreshTaxCategories = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/tax-categories?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setTaxCategoriesData(dataArray);
                setTaxCategories(dataArray.map(t => t.title));
            }
        } catch (e) { console.error("Error refreshing tax categories:", e); }
    };

    const refreshCustomerItems = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setCustomerNamesData(dataArray);
                setCustomerNames(dataArray.map(c => c.customer_name));
            }
        } catch (e) { console.error("Error refreshing customers:", e); }
    };

    const refreshCustomerGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setCustomerItemGroupsData(dataArray);
                setCustomerItemGroups(dataArray.map(g => g.group_name));
            }
        } catch (e) { console.error("Error refreshing customer groups:", e); }
    };

    // Add this near your other fetch functions (e.g., refreshWarehouses, etc.)
    const fetchCostCenters = async () => {
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/cost-centers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setCostCentersData(dataArray);
                setCostCenters(dataArray.map(c => c.cost_center_name));
            }
        } catch (e) { console.error("Error fetching cost centers:", e); }
    };

    const refreshItemAttributes = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/item-attributes?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setItemAttributesData(dataArray);
                setItemAttributes(dataArray.map(a => a.attribute_name || a.name));
                return dataArray;
            }
        } catch (e) { console.error("Error refreshing item attributes:", e); }
        return [];
    };

    const refreshWarehouses = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                setWarehousesData(dataArray);
                setWarehouses(dataArray.map(w => w.warehouse_name));
            }
        } catch (e) { console.error("Error refreshing warehouses:", e); }
    };

    // Comprehensive form restoration from navigation flow
    useEffect(() => {
        if (isOpen || isPage) {
            if (initializedRef.current) return;
            initializedRef.current = true;

            const saved = sessionStorage.getItem('itemModalFormData');
            const navigatingBack = sessionStorage.getItem('navigatingFromItemModal') === 'true';
            const savedTab = sessionStorage.getItem('itemModalActiveTab');

            if (navigatingBack && saved) {
                try {
                    const parsedData = JSON.parse(saved);
                    const pendingField = sessionStorage.getItem('itemModalPendingField') || sessionStorage.getItem('itemModalPendingUomField');
                    const pendingIndexStr = sessionStorage.getItem('itemModalPendingIndex');
                    const pendingIndex = (pendingIndexStr !== null && pendingIndexStr !== undefined && pendingIndexStr !== '') ? parseInt(pendingIndexStr, 10) : null;

                    // 1. Cost Center
                    const lastCC = sessionStorage.getItem('newlyCreatedCostCenter') || sessionStorage.getItem('lastCreatedCostCenter') || location.state?.newCostCenter || location.state?.newCostCenterValue;
                    if (lastCC) {
                        parsedData.cost_center = lastCC;
                        sessionStorage.removeItem('lastCreatedCostCenter');
                        sessionStorage.removeItem('newlyCreatedCostCenter');
                    }

                    // 2. Item Group
                    const lastIG = sessionStorage.getItem('newlyCreatedItemGroup');
                    if (lastIG) {
                        try {
                            const ig = JSON.parse(lastIG);
                            if (ig?.id || ig?.name) {
                                parsedData.item_group_id = ig.id || ig.name;
                                setItemGroupsData(prev => (prev.some(g => String(g.id) === String(ig.id)) ? prev : [...prev, ig]));
                                if (ig.name) {
                                    setItemGroups(prev => (prev.includes(ig.name) ? prev : [...prev, ig.name]));
                                }
                            }
                        } catch (_) {
                            parsedData.item_group_id = lastIG;
                        }
                        refreshItemGroups();
                        sessionStorage.removeItem('newlyCreatedItemGroup');
                    }

                    // 3. Tax Category
                    const lastTC = sessionStorage.getItem('newlyCreatedTaxCategory');
                    if (lastTC) {
                        if (pendingField === 'tax_mappings' && pendingIndex !== null) {
                            if (!parsedData.tax_mappings) parsedData.tax_mappings = [];
                            if (parsedData.tax_mappings[pendingIndex]) {
                                parsedData.tax_mappings[pendingIndex].tax_category = lastTC;
                            } else {
                                parsedData.tax_mappings.push({ tax_category: lastTC, valid_from: "", valid_to: "", min_net_rate: 0, max_net_rate: 0 });
                            }
                        } else {
                            parsedData.tax_category = lastTC;
                        }
                        sessionStorage.removeItem('newlyCreatedTaxCategory');
                    }

                    // 1b. Brand
                    const lastBrand = sessionStorage.getItem('newlyCreatedBrand');
                    if (lastBrand) {
                        parsedData.brand = lastBrand;
                        setBrands(prev => (prev.includes(lastBrand) ? prev : [...prev, lastBrand]));
                        sessionStorage.removeItem('newlyCreatedBrand');
                    }

                    // 4. UOM
                    const lastUOM = sessionStorage.getItem('newlyCreatedUOM') || sessionStorage.getItem('newlyCreatedUom');
                    if (lastUOM) {
                        let uomId = null;
                        let uomName = null;
                        try {
                            const uomObj = JSON.parse(lastUOM);
                            uomId = uomObj.id || uomObj.uom_name || uomObj.name;
                            uomName = uomObj.uom_name || uomObj.name || uomObj.id;
                        } catch (_) {
                            uomId = lastUOM;
                            uomName = lastUOM;
                        }

                        if (pendingField === 'stock_uom' || pendingField === 'stock_uom_id') {
                            parsedData.stock_uom_id = uomId;
                            parsedData.stock_uom = uomName;
                        } else if (pendingField === 'purchase_uom' || pendingField === 'purchase_uom_id') {
                            parsedData.purchase_uom_id = uomId;
                            parsedData.purchase_uom = uomName;
                        } else if (pendingField === 'sales_uom' || pendingField === 'sales_uom_id') {
                            parsedData.sales_uom_id = uomId;
                            parsedData.sales_uom = uomName;
                        } else if (pendingField === 'production_uom' || pendingField === 'production_uom_id') {
                            parsedData.production_uom_id = uomId;
                        } else if (pendingField === 'uom_conversions' || pendingField === 'uom_conv') {
                            if (!parsedData.uom_conversions) parsedData.uom_conversions = [];
                            if (pendingIndex !== null && parsedData.uom_conversions[pendingIndex]) {
                                parsedData.uom_conversions[pendingIndex].uom_id = uomId;
                            } else {
                                parsedData.uom_conversions.push({
                                    uom_id: uomId,
                                    conversion_factor: 1,
                                    is_default_purchase: false,
                                    is_default_sales: false
                                });
                            }
                        } else if (pendingField === 'supplier_items_uom' && pendingIndex !== null) {
                            if (!parsedData.supplier_items) parsedData.supplier_items = [];
                            if (parsedData.supplier_items[pendingIndex]) {
                                parsedData.supplier_items[pendingIndex].purchase_uom = uomName;
                            }
                        }
                        sessionStorage.removeItem('newlyCreatedUOM');
                        sessionStorage.removeItem('newlyCreatedUom');
                        sessionStorage.removeItem('itemModalPendingUomField');
                    }

                    // 5. Warehouse
                    const lastWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
                    if (lastWarehouse) {
                        if (pendingField === 'default_warehouse') {
                            parsedData.default_warehouse = lastWarehouse;
                        } else if (pendingField === 'default_purchase_warehouse' || pendingField === 'purchase_warehouse') {
                            parsedData.default_purchase_warehouse = lastWarehouse;
                        } else if (pendingField === 'default_sales_warehouse' || pendingField === 'sales_warehouse') {
                            parsedData.default_sales_warehouse = lastWarehouse;
                        } else if (pendingField === 'transit_warehouse') {
                            parsedData.transit_warehouse = lastWarehouse;
                        } else if ((pendingField === 'auto_reorder_warehouse' || pendingField === 'auto_reorder') && pendingIndex !== null) {
                            if (!parsedData.auto_reorder) parsedData.auto_reorder = [];
                            if (parsedData.auto_reorder[pendingIndex]) {
                                parsedData.auto_reorder[pendingIndex].warehouse = lastWarehouse;
                            } else {
                                parsedData.auto_reorder.push({ warehouse: lastWarehouse, request_for: "", reorder_level: 0, reorder_qty: 0, material_request_type: "Purchase" });
                            }
                        } else if (pendingField === 'auto_reorder_request_for' && pendingIndex !== null) {
                            if (!parsedData.auto_reorder) parsedData.auto_reorder = [];
                            if (parsedData.auto_reorder[pendingIndex]) {
                                parsedData.auto_reorder[pendingIndex].request_for = lastWarehouse;
                            }
                        } else if (pendingField === 'company_defaults_warehouse' && pendingIndex !== null) {
                            if (!parsedData.company_defaults) parsedData.company_defaults = [];
                            if (parsedData.company_defaults[pendingIndex]) {
                                parsedData.company_defaults[pendingIndex].default_warehouse = lastWarehouse;
                            } else {
                                parsedData.company_defaults.push({ company: "", default_warehouse: lastWarehouse, default_price_list: "", income_account: "", expense_account: "" });
                            }
                        }
                        sessionStorage.removeItem('newlyCreatedWarehouse');
                    }

                    // 6. Account
                    const lastAccount = sessionStorage.getItem('newlyCreatedAccount') || location.state?.newAccount;
                    if (lastAccount) {
                        if (pendingField === 'income_account') {
                            parsedData.income_account = lastAccount;
                        } else if (pendingField === 'expense_account') {
                            parsedData.expense_account = lastAccount;
                        } else if (pendingField === 'inventory_account') {
                            parsedData.inventory_account = lastAccount;
                        } else if (pendingField === 'company_defaults_income_account' && pendingIndex !== null) {
                            if (!parsedData.company_defaults) parsedData.company_defaults = [];
                            if (parsedData.company_defaults[pendingIndex]) {
                                parsedData.company_defaults[pendingIndex].income_account = lastAccount;
                            } else {
                                parsedData.company_defaults.push({ company: "", default_warehouse: "", default_price_list: "", income_account: lastAccount, expense_account: "" });
                            }
                        } else if (pendingField === 'company_defaults_expense_account' && pendingIndex !== null) {
                            if (!parsedData.company_defaults) parsedData.company_defaults = [];
                            if (parsedData.company_defaults[pendingIndex]) {
                                parsedData.company_defaults[pendingIndex].expense_account = lastAccount;
                            } else {
                                parsedData.company_defaults.push({ company: "", default_warehouse: "", default_price_list: "", income_account: "", expense_account: lastAccount });
                            }
                        }
                        sessionStorage.removeItem('newlyCreatedAccount');
                    }

                    // 7. Price List
                    const lastPriceList = sessionStorage.getItem('newlyCreatedPriceList');
                    if (lastPriceList) {
                        if (pendingField === 'price_list_items' && pendingIndex !== null) {
                            if (!parsedData.price_list_items) parsedData.price_list_items = [];
                            if (parsedData.price_list_items[pendingIndex]) {
                                parsedData.price_list_items[pendingIndex].price_list = lastPriceList;
                            } else {
                                parsedData.price_list_items.push({ price_list: lastPriceList, currency: parsedData.currency || companyCurrency || "INR", rate: 0, valid_from: "", valid_to: "" });
                            }
                        } else if (pendingField === 'company_defaults_price_list' && pendingIndex !== null) {
                            if (!parsedData.company_defaults) parsedData.company_defaults = [];
                            if (parsedData.company_defaults[pendingIndex]) {
                                parsedData.company_defaults[pendingIndex].default_price_list = lastPriceList;
                            } else {
                                parsedData.company_defaults.push({ company: "", default_warehouse: "", default_price_list: lastPriceList, income_account: "", expense_account: "" });
                            }
                        }
                        sessionStorage.removeItem('newlyCreatedPriceList');
                    }

                    // 8. Company
                    const lastCompany = sessionStorage.getItem('newlyCreatedCompany');
                    if (lastCompany) {
                        if (pendingField === 'company_defaults_company' && pendingIndex !== null) {
                            if (!parsedData.company_defaults) parsedData.company_defaults = [];
                            if (parsedData.company_defaults[pendingIndex]) {
                                parsedData.company_defaults[pendingIndex].company = lastCompany;
                            } else {
                                parsedData.company_defaults.push({ company: lastCompany, default_warehouse: "", default_price_list: "", income_account: "", expense_account: "" });
                            }
                        }
                        sessionStorage.removeItem('newlyCreatedCompany');
                    }

                    // 9. Supplier
                    const createdSupplierStr = sessionStorage.getItem('itemCreatedSupplier') || sessionStorage.getItem('newlyCreatedSupplier') || location.state?.newSupplierValue;
                    const supplierRowIndexStr = sessionStorage.getItem('itemCreatingSupplierRowIndex');
                    if (createdSupplierStr) {
                        let supName = "";
                        try {
                            const supObj = JSON.parse(createdSupplierStr);
                            supName = supObj.supplier_name || supObj.name;
                        } catch (_) {
                            supName = createdSupplierStr;
                        }
                        if (supName) {
                            if (pendingField === 'preferred_supplier') {
                                parsedData.preferred_supplier = supName;
                            } else if (supplierRowIndexStr !== null || (pendingField === 'supplier_items_supplier' && pendingIndex !== null)) {
                                const idx = Number(supplierRowIndexStr ?? pendingIndex) || 0;
                                if (!parsedData.supplier_items) parsedData.supplier_items = [];
                                if (parsedData.supplier_items[idx]) {
                                    parsedData.supplier_items[idx].supplier = supName;
                                } else {
                                    parsedData.supplier_items.push({ supplier: supName, supplier_item_code: "", lead_time: 0, purchase_uom: "", rate: 0 });
                                }
                            } else {
                                parsedData.preferred_supplier = supName;
                            }
                        }
                        sessionStorage.removeItem('itemCreatedSupplier');
                        sessionStorage.removeItem('newlyCreatedSupplier');
                        sessionStorage.removeItem('itemCreatingSupplierRowIndex');
                    }

                    // 10. Customer
                    const lastCustomer = sessionStorage.getItem('newlyCreatedCustomer') || location.state?.newCustomer;
                    if (lastCustomer) {
                        if (pendingField === 'customer_items_customer' && pendingIndex !== null) {
                            if (!parsedData.customer_items) parsedData.customer_items = [];
                            if (parsedData.customer_items[pendingIndex]) {
                                parsedData.customer_items[pendingIndex].customer = lastCustomer;
                            } else {
                                parsedData.customer_items.push({ customer: lastCustomer, customer_group: "", ref_code: "" });
                            }
                        }
                        sessionStorage.removeItem('newlyCreatedCustomer');
                    }

                    // 11. Customer Group
                    const lastCustGroup = sessionStorage.getItem('newlyCreatedCustomerGroup');
                    if (lastCustGroup) {
                        if (pendingField === 'customer_items_customer_group' && pendingIndex !== null) {
                            if (!parsedData.customer_items) parsedData.customer_items = [];
                            if (parsedData.customer_items[pendingIndex]) {
                                parsedData.customer_items[pendingIndex].customer_group = lastCustGroup;
                            } else {
                                parsedData.customer_items.push({ customer: "", customer_group: lastCustGroup, ref_code: "" });
                            }
                        }
                        sessionStorage.removeItem('newlyCreatedCustomerGroup');
                    }

                    // 12. Item Attribute
                    const lastAttr = sessionStorage.getItem('newlyCreatedItemAttribute') || location.state?.newItemAttribute;
                    if (lastAttr) {
                        if (pendingField === 'variant_attributes') {
                            if (!parsedData.variant_attributes) parsedData.variant_attributes = [];
                            if (pendingIndex !== null && parsedData.variant_attributes[pendingIndex]) {
                                parsedData.variant_attributes[pendingIndex].attribute = lastAttr;
                            } else if (parsedData.variant_attributes.length > 0 && !parsedData.variant_attributes[parsedData.variant_attributes.length - 1].attribute) {
                                parsedData.variant_attributes[parsedData.variant_attributes.length - 1].attribute = lastAttr;
                            } else {
                                parsedData.variant_attributes.push({ attribute: lastAttr, value: "" });
                            }
                        }
                        sessionStorage.removeItem('newlyCreatedItemAttribute');
                    }

                    // 13. BOM
                    const lastBOM = sessionStorage.getItem('newlyCreatedBOM');
                    if (lastBOM && pendingField === 'default_bom') {
                        parsedData.default_bom = lastBOM;
                        sessionStorage.removeItem('newlyCreatedBOM');
                    }

                    sessionStorage.removeItem('itemModalPendingField');
                    sessionStorage.removeItem('itemModalPendingIndex');

                    setFormData(parsedData);
                    if (savedTab) setActiveTab(savedTab);
                    sessionStorage.removeItem('navigatingFromItemModal');
                    sessionStorage.removeItem('itemModalFormData');
                    sessionStorage.removeItem('itemModalOpen');
                    sessionStorage.removeItem('itemModalActiveTab');
                    sessionStorage.removeItem('itemModalReturnPath');
                } catch (err) {
                    console.error("Error restoring form data:", err);
                }
            } else if (initialData && isEditing) {
                const enrichedBarcodes = (initialData.barcodes || []).map(b => ({
                    ...b,
                    uom: b.uom || b.uom_name || ""
                }));
                setFormData({ ...INITIAL_FORM, ...initialData, barcodes: enrichedBarcodes });
                setImagePreview(initialData.image);
            } else {
                setFormData(INITIAL_FORM);
                setImagePreview(null);
                setActiveTab("basic");
            }

            fetchReferenceData();
            refreshCurrencies();
            fetchCountries();
            fetchCostCenters();

            if (window.location.hash !== '#itemModal') {
                window.location.hash = 'itemModal';
            }
        }
    }, [isOpen, initialData, isEditing]);

    useEffect(() => {
        if (isOpen || isPage) {
            fetchReferenceData();
            refreshUOMs();
        }
    }, [isOpen, isPage]);

    useEffect(() => {
        const handlePopState = () => {
            const navigatingBack = sessionStorage.getItem('navigatingFromItemModal') === 'true';
            const savedData = sessionStorage.getItem('itemModalFormData');

            if (navigatingBack && savedData) {
                try {
                    const parsedData = JSON.parse(savedData);
                    setFormData(parsedData);
                    const savedTab = sessionStorage.getItem('itemModalActiveTab');
                    if (savedTab) setActiveTab(savedTab);

                    sessionStorage.removeItem('navigatingFromItemModal');
                    sessionStorage.removeItem('itemModalFormData');
                    sessionStorage.removeItem('itemModalOpen');
                    sessionStorage.removeItem('itemModalActiveTab');
                    sessionStorage.removeItem('itemModalReturnPath');
                } catch (err) {
                    console.error("Error restoring form data on back navigation:", err);
                }
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (createDropdownRef.current && !createDropdownRef.current.contains(e.target)) {
                setShowCreateDropdown(false);
            }
            if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
                setActionMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const handleLocationChange = () => {
            const navigatingBack = sessionStorage.getItem('navigatingFromItemModal') === 'true';
            const savedData = sessionStorage.getItem('itemModalFormData');

            if (navigatingBack && savedData && !window.location.hash) {
                window.location.hash = 'itemModal';
                try {
                    const parsedData = JSON.parse(savedData);
                    setFormData(parsedData);
                    const savedTab = sessionStorage.getItem('itemModalActiveTab');
                    if (savedTab) setActiveTab(savedTab);

                    sessionStorage.removeItem('navigatingFromItemModal');
                    sessionStorage.removeItem('itemModalFormData');
                    sessionStorage.removeItem('itemModalOpen');
                    sessionStorage.removeItem('itemModalActiveTab');
                    sessionStorage.removeItem('itemModalReturnPath');
                } catch (err) {
                    console.error("Error restoring form data on back navigation:", err);
                }
            }
        };

        window.addEventListener('popstate', handleLocationChange);
        return () => {
            window.removeEventListener('popstate', handleLocationChange);
        };
    }, []);

    useEffect(() => {
        if (formData.item_code) {
            setFormData(prev => ({ ...prev, item_name: formData.item_code }));
        }
    }, [formData.item_code]);

    // Navigation handlers
    const handleNavigateToItemGroup = () => {
        if (formData.item_group_id) {
            sessionStorage.setItem('itemModalFormData', JSON.stringify(formData));
            sessionStorage.setItem('itemModalOpen', 'true');
            sessionStorage.setItem('navigatingFromItemModal', 'true');
            sessionStorage.setItem('itemModalActiveTab', activeTab);

            if (window.location.hash === '#itemModal') {
                window.location.hash = '';
            }

            onClose();
            navigate(`/items/groups/${formData.item_group_id}`);
        } else {
            alert("Please select an item group first");
        }
    };

    const handleNavigateToUom = (id) => {
        if (id) navigateAway(`/uom/${id}`);
        else alert("Please select a UOM first");
    };

    const handleNavigateToWarehouse = (id) => {
        if (id) navigateAway(`/warehouses/${id}`);
        else alert("Please select a warehouse first");
    };

    const handleNavigateToCreateCostCenter = () => {
        navigateAway('/cost-centers/new', 'cost_center');
    };

    const handleNavigateToCreateSupplier = (index = null) => {
        if (index !== null && index !== undefined && typeof index === 'number') {
            sessionStorage.setItem('itemCreatingSupplierRowIndex', String(index));
            navigateAway('/create-supplier', 'supplier_items_supplier', index);
        } else {
            navigateAway('/create-supplier', 'preferred_supplier');
        }
    };

    const handleNavigateToCompany = (id) => {
        if (id) navigateAway(`/companies/${id}`);
        else alert("Please select a company first");
    };

    const handleNavigateToTaxCategory = (id) => {
        if (id) navigateAway(`/tax-categories/${id}`);
        else alert("Please select a tax category first");
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        if (loading) return;

        const requiredFields = [
            { field: "item_code", name: "Item Code", tab: "basic" },
            { field: "item_name", name: "Item Name", tab: "basic" },
            { field: "item_group_id", name: "Item Group", tab: "basic" },
            { field: "stock_uom_id", name: "Stock UOM", tab: "inventory" },
        ];

        for (const req of requiredFields) {
            const val = formData[req.field];
            if (!val || (typeof val === 'string' && !val.trim())) {
                setActiveTab(req.tab);
                setError(`Please fill in the required field: ${req.name}`);
                alert(`Please fill in the required field: ${req.name}`);
                return;
            }
        }

        if (typeof validateForm === 'function') {
            const customValidation = validateForm(formData, itemCustom.customFieldValues);
            if (!customValidation.valid) {
                setError(customValidation.error);
                return;
            }
        }

        setLoading(true);
        setError("");

        try {
            const { custom_fields, supports_persistence, warning } = prepareCustomFieldsForSave();
            if (Object.keys(custom_fields).length > 0 && !supports_persistence) {
                console.warn(warning);
                alert("Notice: Custom fields on ItemMaster cannot be saved to the database yet. Standard item fields will be saved.");
            }
            const emptyToNull = (value) => {
                if (value === "" || value === null || value === undefined) return null;
                return value;
            };

            const safeFloat = (val) => {
                const n = parseFloat(val);
                return isNaN(n) ? 0 : n;
            };

            const safeInt = (val) => {
                const n = parseInt(val);
                return isNaN(n) ? 0 : n;
            };

            // Deduplicate UOM conversions by uom_id
            const rawUomConversions = (formData.uom_conversions || [])
                .filter(u => u.uom_id)
                .map(u => ({
                    // ?? FIX: Resolve the text name (e.g., "Box") to its actual UUID
                    uom_id: getUomId(u.uom_id) || u.uom_id,

                    conversion_factor: safeFloat(u.conversion_factor) || 1,
                    is_default_purchase: u.is_default_purchase || false,
                    is_default_sales: u.is_default_sales || false,
                }));

            const seenUoms = new Map();
            rawUomConversions.forEach(u => seenUoms.set(u.uom_id, u));

            if (formData.stock_uom_id && !seenUoms.has(formData.stock_uom_id)) {
                seenUoms.set(formData.stock_uom_id, {
                    uom_id: formData.stock_uom_id,
                    conversion_factor: 1,
                    is_default_purchase: false,
                    is_default_sales: false,
                });
            }

            const uom_conversions = Array.from(seenUoms.values());

            const payload = {
                // Basic
                item_code: formData.item_code.trim(),
                item_name: formData.item_name || formData.item_code,
                alternate_name: emptyToNull(formData.alternate_name),
                description: emptyToNull(formData.description),
                image: emptyToNull(formData.image),
                brand: emptyToNull(formData.brand),
                item_group_id: formData.item_group_id,
                model_number: emptyToNull(formData.model_number),
                hsn_sac_code: emptyToNull(formData.hsn_sac_code),
                barcode: emptyToNull(formData.barcode),
                barcode_type: emptyToNull(formData.barcode_type),
                sku: emptyToNull(formData.sku),
                tags: emptyToNull(formData.tags),
                qr_code: emptyToNull(formData.qr_code),
                status: formData.status || "Active",
                end_of_life: emptyToNull(formData.end_of_life),

                // Item Options
                disabled: formData.disabled || false,
                maintain_stock: formData.maintain_stock ?? true,
                has_variants: formData.has_variants || false,
                allow_alternative_item: formData.allow_alternative_item || false,
                is_zero_rated: formData.is_zero_rated || false,
                is_exempt: formData.is_exempt || false,
                is_fixed_asset: formData.is_fixed_asset || false,

                // Item Type Settings
                is_stock_item: formData.is_stock_item ?? true,
                is_service_item: formData.is_service_item || false,
                is_asset_item: formData.is_asset_item || false,
                is_manufactured_item: formData.is_manufactured_item || false,
                is_subcontracted_item: formData.is_subcontracted_item || false,
                has_batch_no: formData.has_batch_no || false,
                has_serial_no: formData.has_serial_no || false,
                has_expiry_date: formData.has_expiry_date || false,
                warranty_tracking: formData.warranty_tracking || false,
                warranty_period: formData.warranty_period ? safeInt(formData.warranty_period) : null,

                // Initial Values
                opening_stock: safeFloat(formData.opening_stock),
                valuation_rate: safeFloat(formData.valuation_rate),
                standard_rate: safeFloat(formData.standard_selling_rate),  // ? FIXED: renamed

                // UOM
                stock_uom_id: formData.stock_uom_id,
                purchase_uom_id: emptyToNull(formData.purchase_uom_id),
                sales_uom_id: emptyToNull(formData.sales_uom_id),
                manufacturing_uom_id: emptyToNull(formData.manufacturing_uom_id),
                weight_uom_id: emptyToNull(formData.weight_uom_id),
                production_uom_id: emptyToNull(formData.production_uom_id),
                allow_fractional_qty: formData.allow_fractional_qty || false,
                decimal_precision: safeInt(formData.decimal_precision) || 2,

                // UOM Conversions
                uom_conversions: uom_conversions,

                // Inventory
                reorder_level: safeFloat(formData.reorder_level),
                reorder_qty: safeFloat(formData.reorder_qty),
                safety_stock: safeFloat(formData.safety_stock),
                lead_time_days: safeInt(formData.lead_time_days),
                default_warehouse: emptyToNull(formData.default_warehouse),
                default_purchase_warehouse: emptyToNull(formData.default_purchase_warehouse),
                default_sales_warehouse: emptyToNull(formData.default_sales_warehouse),
                transit_warehouse: emptyToNull(formData.transit_warehouse),
                valuation_method: formData.valuation_method || "FIFO",
                allow_negative_stock: formData.allow_negative_stock || false,
                shelf_life_in_days: formData.shelf_life ? safeInt(formData.shelf_life) : null,  // ? FIXED: renamed
                warranty_days: formData.warranty_days ? safeInt(formData.warranty_days) : null,

                // Barcodes - keep as child table
                barcodes: (formData.barcodes || [])
                    .filter(b => b.barcode)
                    .map(b => ({
                        barcode: b.barcode,
                        barcode_type: emptyToNull(b.barcode_type),
                        uom: emptyToNull(b.uom)
                    })),

                // Auto Reorder
                auto_reorder: (formData.auto_reorder || [])
                    .filter(a => a.warehouse)
                    .map(a => ({
                        warehouse: a.warehouse,
                        request_for: emptyToNull(a.request_for),
                        reorder_level: safeFloat(a.reorder_level),
                        reorder_qty: safeFloat(a.reorder_qty),
                        material_request_type: a.material_request_type || "Purchase"
                    })),

                // Purchasing
                preferred_supplier: emptyToNull(formData.preferred_supplier),
                min_order_qty: safeFloat(formData.min_order_qty),
                max_order_qty: safeFloat(formData.max_order_qty),
                purchase_lead_time: safeInt(formData.purchase_lead_time),
                last_purchase_rate: safeFloat(formData.last_purchase_rate),
                allow_purchase: formData.allow_purchase ?? true,
                is_customer_provided_item: formData.is_customer_provided_item || false,
                delivered_by_supplier: formData.delivered_by_supplier || false,

                // Supplier Items
                supplier_items: (formData.supplier_items || [])
                    .filter(s => s.supplier)
                    .map(s => ({
                        supplier: s.supplier,
                        supplier_item_code: emptyToNull(s.supplier_item_code),
                        lead_time: safeInt(s.lead_time),
                        purchase_uom: emptyToNull(s.purchase_uom),
                        rate: safeFloat(s.rate)
                    })),

                // Foreign Trade
                country_of_origin: emptyToNull(formData.country_of_origin),

                // Sales
                selling_price: safeFloat(formData.selling_price),
                min_selling_price: safeFloat(formData.min_selling_price),
                max_discount: safeFloat(formData.max_discount),
                grant_commission: formData.grant_commission || false,
                allow_sales: formData.allow_sales ?? true,

                // Customer Items
                customer_items: (formData.customer_items || [])
                    .filter(c => c.ref_code)
                    .map(c => ({
                        customer: emptyToNull(c.customer),
                        customer_group: emptyToNull(c.customer_group),
                        ref_code: c.ref_code
                    })),

                // Price Management
                purchase_price: safeFloat(formData.purchase_price),
                wholesale_price: safeFloat(formData.wholesale_price),
                retail_price: safeFloat(formData.retail_price),
                distributor_price: safeFloat(formData.distributor_price),
                currency: formData.currency || companyCurrency || "INR",

                // Price Lists
                price_list_items: (formData.price_list_items || [])
                    .filter(p => p.price_list)
                    .map(p => ({
                        price_list: p.price_list,
                        currency: p.currency || formData.currency || companyCurrency || "INR",
                        rate: safeFloat(p.rate),
                        valid_from: emptyToNull(p.valid_from),
                        valid_to: emptyToNull(p.valid_to)
                    })),

                // Tax
                tax_category_id: emptyToNull(formData.tax_category),  // ? FIXED: renamed
                gst_rate: safeFloat(formData.gst_rate),
                cgst: safeFloat(formData.cgst),
                sgst: safeFloat(formData.sgst),
                igst: safeFloat(formData.igst),

                // Tax Mappings
                tax_mappings: (formData.tax_mappings || [])
                    .filter(t => t.item_tax_template || t.tax_category)
                    .map(t => ({
                        item_tax_template: emptyToNull(t.item_tax_template),
                        tax_category: emptyToNull(t.tax_category),
                        valid_from: emptyToNull(t.valid_from),
                        valid_to: emptyToNull(t.valid_to),
                        min_net_rate: safeFloat(t.min_net_rate),
                        max_net_rate: safeFloat(t.max_net_rate)
                    })),

                // Manufacturing
                default_bom: emptyToNull(formData.default_bom),
                routing: emptyToNull(formData.routing),
                scrap_percentage: safeFloat(formData.scrap_percentage),
                yield_percentage: safeFloat(formData.yield_percentage),
                make_to_stock: formData.make_to_stock || false,
                make_to_order: formData.make_to_order || false,
                include_item_in_manufacturing: formData.include_item_in_manufacturing ?? true,
                supply_raw_materials_for_purchase: formData.supply_raw_materials_for_purchase || false,

                // Quality
                quality_inspection_required: formData.quality_inspection_required || false,
                incoming_inspection: formData.incoming_inspection || false,
                outgoing_inspection: formData.outgoing_inspection || false,

                // Dimensions
                length: formData.length ? safeFloat(formData.length) : null,
                width: formData.width ? safeFloat(formData.width) : null,
                height: formData.height ? safeFloat(formData.height) : null,
                volume: formData.volume ? safeFloat(formData.volume) : null,
                net_weight: formData.net_weight ? safeFloat(formData.net_weight) : null,
                gross_weight: formData.gross_weight ? safeFloat(formData.gross_weight) : null,
                weight_per_unit: formData.weight_per_unit ? safeFloat(formData.weight_per_unit) : null,

                // Packaging
                pack_size: emptyToNull(formData.pack_size),
                units_per_box: safeInt(formData.units_per_box),
                units_per_carton: safeInt(formData.units_per_carton),
                pallet_quantity: safeInt(formData.pallet_quantity),

                // Accounting
                income_account: emptyToNull(formData.income_account),
                expense_account: emptyToNull(formData.expense_account),
                inventory_account: emptyToNull(formData.inventory_account),
                cost_center: emptyToNull(formData.cost_center),
                standard_cost: safeFloat(formData.standard_cost),
                enable_deferred_expense: formData.enable_deferred_expense || false,
                enable_deferred_revenue: formData.enable_deferred_revenue || false,

                // Company Defaults
                company_defaults: (formData.company_defaults || [])
                    .filter(c => c.company)
                    .map(c => ({
                        company: c.company,
                        default_warehouse: emptyToNull(c.default_warehouse),
                        default_price_list: emptyToNull(c.default_price_list),
                        income_account: emptyToNull(c.income_account),
                        expense_account: emptyToNull(c.expense_account)
                    })),

                // Variant
                variant_based_on: formData.variant_based_on || getDoctypeAlias('Item Attribute'),
                variant_attributes: (formData.variant_attributes || [])
                    .filter(a => a.attribute)
                    .map(a => ({
                        attribute: a.attribute,
                        value: emptyToNull(a.value)
                    })),

                // Item Attributes
                item_attributes: (formData.item_attributes || [])
                    .filter(a => a.attribute)
                    .map(a => ({
                        attribute: a.attribute,
                        value: emptyToNull(a.value)
                    })),
            };

            const url = isEditing
                ? `${API_BASE_URL}/items/${initialData.item_code}`
                : `${API_BASE_URL}/items/`;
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
                const responseData = await response.json();
                sessionStorage.removeItem('itemModalFormData');
                sessionStorage.removeItem('navigatingFromItemModal');
                sessionStorage.removeItem('itemModalOpen');
                sessionStorage.removeItem('itemModalActiveTab');

                const oppReturnUrl = sessionStorage.getItem('oppReturnUrl');
                if (oppReturnUrl) {
                    sessionStorage.setItem('oppCreatedItem', JSON.stringify(responseData));
                    sessionStorage.removeItem('oppReturnUrl');
                    navigate(oppReturnUrl, { replace: true });
                    return;
                }

                const itemTableReturnUrl = sessionStorage.getItem('itemTableReturnUrl');
                if (itemTableReturnUrl) {
                    sessionStorage.setItem('itemTableCreatedItem', JSON.stringify(responseData));
                    sessionStorage.removeItem('itemTableReturnUrl');
                    navigate(itemTableReturnUrl, { replace: true });
                    return;
                }

                if (onSubmit) onSubmit(responseData);
                if (!isEditing) setFormData(INITIAL_FORM);
                handleMainClose();
            } else {
                const err = await response.json();
                if (err.detail) {
                    if (Array.isArray(err.detail)) {
                        const errors = err.detail.map(e => `${e.loc?.join('.') || 'field'}: ${e.msg}`).join('\n');
                        setError(`Validation Error:\n${errors}`);
                    } else {
                        setError(String(err.detail));
                    }
                } else {
                    setError("Error saving item. Please try again.");
                }
            }
        } catch (err) {
            console.error("Submit error:", err);
            setError("Network error. Please check your connection and try again.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen && !isPage) return null;

    return (
        <>
            <style>{modalCss}</style>
            <div className="modal-overlay" onClick={(e) => {
                if (e.target === e.currentTarget) {
                    handleMainClose();
                }
            }}>
                <div className="modal-container clp-page" onClick={e => e.stopPropagation()}>

                    {/* HEADER */}
                    <div className="clp-header">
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
                                        {isEditing ? `Edit ${getDoctypeAlias('Item')}` : "New Item"}
                                    </h1>
                                    <span className="clp-status-pill">
                                        <span className="clp-status-dot" />
                                        Not Saved
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="clp-header-actions" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                            {/* CREATE VARIANT BUTTON — only shown when has_variants is true and attributes exist */}
                            {formData.has_variants && (formData.variant_attributes || []).filter(a => a.attribute).length > 0 && (
                                <div ref={createDropdownRef} style={{ position: 'relative' }}>
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateDropdown(prev => !prev)}
                                        className="clp-btn clp-btn-ghost"
                                        style={{ height: "27px", minHeight: "27px", padding: "0 10px", fontSize: "11px", fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}
                                    >
                                        Create
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <polyline points="6 9 12 15 18 9" />
                                        </svg>
                                    </button>
                                    {showCreateDropdown && (
                                        <div style={{
                                            position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                                            background: 'var(--clp-card-bg, #ffffff)', border: '1.5px solid var(--clp-border, #e2e8f0)',
                                            borderRadius: '8px', boxShadow: 'var(--clp-card-elevated-shadow, 0 10px 30px rgba(15,14,30,0.12))',
                                            zIndex: 9999, minWidth: '190px', overflow: 'hidden',
                                            animation: 'dropdownFade 0.15s ease'
                                        }}>
                                            <div
                                                onClick={openSingleVariant}
                                                style={{
                                                    padding: '8px 12px', cursor: 'pointer', fontSize: '12.5px',
                                                    color: 'var(--clp-text-primary, #1e293b)', display: 'flex', alignItems: 'center', gap: '8px',
                                                    borderBottom: '1px solid var(--clp-border-subtle, #f1f5f9)', transition: 'background 0.15s'
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'var(--clp-card-hover, #f8fafc)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <span style={{ fontSize: '14px' }}>✕</span>
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: '12.5px' }}>Single Variant</div>
                                                    <div style={{ fontSize: '11px', color: 'var(--clp-text-muted, #94a3b8)', marginTop: '2px' }}>Create one variant</div>
                                                </div>
                                            </div>
                                            <div
                                                onClick={openMultiVariant}
                                                style={{
                                                    padding: '8px 12px', cursor: 'pointer', fontSize: '12.5px',
                                                    color: 'var(--clp-text-primary, #1e293b)', display: 'flex', alignItems: 'center', gap: '8px',
                                                    transition: 'background 0.15s'
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'var(--clp-card-hover, #f8fafc)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <span style={{ fontSize: '14px' }}>✕</span>
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: '12.5px' }}>Multiple Variants</div>
                                                    <div style={{ fontSize: '11px', color: 'var(--clp-text-muted, #94a3b8)', marginTop: '2px' }}>Generate all combinations</div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div ref={actionMenuRef} style={{ position: "relative" }}>
                                <button
                                    type="button"
                                    className="clp-btn clp-btn-ghost"
                                    onClick={() => setActionMenuOpen(prev => !prev)}
                                    title="More Actions"
                                    style={{ padding: "0 8px", height: "27px", minHeight: "27px", display: "flex", alignItems: "center", justifyContent: "center" }}
                                >
                                    <MoreVertical size={15} />
                                </button>
                                {actionMenuOpen && (
                                    <div
                                        style={{
                                            position: "absolute",
                                            top: "calc(100% + 6px)",
                                            right: 0,
                                            backgroundColor: "var(--clp-card-bg, #ffffff)",
                                            border: "1px solid var(--clp-border, #e2e8f0)",
                                            borderRadius: "8px",
                                            boxShadow: "var(--clp-card-elevated-shadow, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05))",
                                            zIndex: 9999,
                                            minWidth: "180px",
                                            padding: "4px"
                                        }}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setActionMenuOpen(false);
                                                handleOpenCustomize();
                                            }}
                                            style={{
                                                width: "100%",
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                                padding: "8px 12px",
                                                border: "none",
                                                background: "none",
                                                color: "var(--clp-text-primary, #334155)",
                                                fontSize: "12.5px",
                                                fontWeight: 500,
                                                borderRadius: "6px",
                                                cursor: "pointer",
                                                textAlign: "left"
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f1f5f9)"}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                        >
                                            <Settings size={14} color="#00A878" />
                                            <span>Customize Form</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={handleMainClose}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSubmit}
                                disabled={loading}
                            >
                                <span className="button-outer">
                                    <span className="button-inner">
                                        <span>
                                            {loading ? (
                                                <>
                                                    <div className="cc-spinner"></div>
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 size={13} strokeWidth={2.5} />
                                                    <span>{isEditing ? "Update Item" : "Save Item"}</span>
                                                </>
                                            )}
                                        </span>
                                    </span>
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* TOP HORIZONTAL TABS BAR */}
                    <div className="clp-stepper-bar" style={{ padding: "4px 24px 16px 24px", flexShrink: 0 }}>
                        {visibleTabs.map((tab, idx) => {
                            const isActive = activeTab === tab.id;
                            const num = (idx + 1).toString().padStart(2, '0');
                            return (
                                <div
                                    key={tab.id}
                                    className={`clp-step-item ${isActive ? "active" : ""}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <div className="clp-step-badge">
                                        {num}
                                    </div>
                                    <div className="clp-step-info">
                                        <span className="clp-step-title">{tab.label}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="modal-body-wrapper">
                        {/* CONTENT area */}
                        <div className="modal-content-area" style={{ width: "100%", padding: "20px 24px 40px" }}>
                            <form id="item-modal-form" className={itemCustom?.hasSavedLayout ? "has-saved-layout" : undefined} onSubmit={handleSubmit}>
                                {error && (
                                    <div style={{
                                        background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)",
                                        borderRadius: "8px", padding: "12px 16px", marginBottom: "20px",
                                        display: "flex", justifyContent: "space-between", fontSize: "14px"
                                    }}>
                                        <span>{error}</span>
                                        <button type="button" onClick={() => setError("")} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "18px", color: "inherit" }}>—</button>
                                    </div>
                                )}

                                {/* BASIC INFO TAB */}
                                <div
                                    data-section="basic"
                                    data-section-label="Basic Info"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'basic' && (!itemCustom || !itemCustom.isSectionHidden('basic')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('basic', 1) : 1
                                    }}
                                >

                                    {/* Card 1: Basic Information */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Basic Information</h3>
                                                <p className="clp-section-desc">Primary item code, name, group, brand, and core identity</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-basic" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("item_code") && (
                                                <CustomFormField fieldname="item_code" section="basic" customization={itemCustom} label="Item Code" showLabel={false} defaultOrder={1}>
                                                    <div className="form-group" data-fieldname="item_code" data-original-label="Item Code" style={{ order: getFieldOrder("item_code", 1) }}>
                                                        <label>{getFieldProperty("item_code", { label: "Item Code" }).label || "Item Code"} {(isFieldRequired("item_code") || true) && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={formData.item_code || ''}
                                                            onChange={e => handleChange("item_code", e.target.value)}
                                                            placeholder={getFieldProperty("item_code").placeholder || "e.g., ITEM-001"} disabled={isEditing || isFieldReadOnly("item_code")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("item_name") && (
                                                <CustomFormField fieldname="item_name" section="basic" customization={itemCustom} label="Item Name" showLabel={false} defaultOrder={2}>
                                                    <div className="form-group" data-fieldname="item_name" data-original-label="Item Name" style={{ order: getFieldOrder("item_name", 2) }}>
                                                        <label>{getFieldProperty("item_name", { label: "Item Name" }).label || "Item Name"} {(isFieldRequired("item_name") || true) && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={formData.item_name || ''}
                                                            onChange={e => handleChange("item_name", e.target.value)}
                                                            placeholder={getFieldProperty("item_name").placeholder || "Product name"} disabled={isFieldReadOnly("item_name")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("alternate_name") && (
                                                <CustomFormField fieldname="alternate_name" section="basic" customization={itemCustom} label="Alternate Name" showLabel={false} defaultOrder={3}>
                                                    <div className="form-group" data-fieldname="alternate_name" data-original-label="Alternate Name" style={{ order: getFieldOrder("alternate_name", 3) }}>
                                                        <label>{getFieldProperty("alternate_name", { label: "Alternate Name" }).label || "Alternate Name"}{isFieldRequired("alternate_name") && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={formData.alternate_name || ''}
                                                            onChange={e => handleChange("alternate_name", e.target.value)}
                                                            placeholder={getFieldProperty("alternate_name").placeholder || "Alternative name or alias"} disabled={isFieldReadOnly("alternate_name")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("item_group") && !isFieldHidden("item_group_id") && (
                                                <CustomFormField fieldname="item_group_id" section="basic" customization={itemCustom} label="Item Group" showLabel={false} defaultOrder={4}>
                                                    <div className="form-group" data-fieldname="item_group_id" data-original-label="Item Group" style={{ order: getFieldOrder("item_group_id", 4) }}>
                                                        <label>{getFieldProperty("item_group", { label: "Item Group" }).label || getFieldProperty("item_group_id", { label: "Item Group" }).label || "Item Group"} <span className="required-star">*</span></label>
                                                        <SearchableSelect
                                                            options={itemGroups}
                                                            value={getGroupName(formData.item_group_id)}
                                                            onChange={(val) => handleChange("item_group_id", getGroupId(val))}
                                                            placeholder={getFieldProperty("item_group").placeholder || "Select item group..."}
                                                            entityName="Item Group"
                                                            onCreateNew={() => navigateAway('/items/groups/new', 'item_group_id')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={handleNavigateToItemGroup}
                                                            required={true}
                                                            disabled={isFieldReadOnly("item_group") || isFieldReadOnly("item_group_id")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("brand") && (
                                                <CustomFormField fieldname="brand" section="basic" customization={itemCustom} label="Brand" showLabel={false} defaultOrder={5}>
                                                    <div className="form-group" data-fieldname="brand" data-original-label="Brand" style={{ order: getFieldOrder("brand", 5) }}>
                                                        <label>{getFieldProperty("brand", { label: "Brand" }).label || "Brand"}{isFieldRequired("brand") && <span className="required-star">*</span>}</label>
                                                        {/* [BRAND_DOCTYPE_EDIT] Linked Brand field */}
                                                        <SearchableSelect
                                                            options={brands}
                                                            value={formData.brand || ''}
                                                            onChange={(val) => handleChange("brand", val)}
                                                            placeholder={getFieldProperty("brand").placeholder || "Select brand..."}
                                                            entityName="Brand"
                                                            onCreateNew={() => navigateAway('/brands/new', 'brand')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => {
                                                                const found = brandsData.find(b => b.brand_name === formData.brand);
                                                                if (found) {
                                                                    saveModalState();
                                                                    navigate(`/brands/${found.id}`);
                                                                }
                                                            }}
                                                            disabled={isFieldReadOnly("brand")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("model_number") && (
                                                <CustomFormField fieldname="model_number" section="basic" customization={itemCustom} label="Model Number" showLabel={false} defaultOrder={6}>
                                                    <div className="form-group" data-fieldname="model_number" data-original-label="Model Number" style={{ order: getFieldOrder("model_number", 6) }}>
                                                        <label>{getFieldProperty("model_number", { label: "Model Number" }).label || "Model Number"}{isFieldRequired("model_number") && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={formData.model_number || ''}
                                                            onChange={e => handleChange("model_number", e.target.value)}
                                                            placeholder={getFieldProperty("model_number").placeholder || "Model number"}
                                                            disabled={isFieldReadOnly("model_number")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("hsn_sac_code") && (
                                                <CustomFormField fieldname="hsn_sac_code" section="basic" customization={itemCustom} label="HSN/SAC Code" showLabel={false} defaultOrder={7}>
                                                    <div className="form-group" data-fieldname="hsn_sac_code" data-original-label="HSN/SAC Code" style={{ order: getFieldOrder("hsn_sac_code", 7) }}>
                                                        <label>{getFieldProperty("hsn_sac_code", { label: "HSN/SAC Code" }).label || "HSN/SAC Code"}{isFieldRequired("hsn_sac_code") && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={formData.hsn_sac_code || ''}
                                                            onChange={e => handleChange("hsn_sac_code", e.target.value)}
                                                            placeholder={getFieldProperty("hsn_sac_code").placeholder || "e.g., 84713000"}
                                                            disabled={isFieldReadOnly("hsn_sac_code")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("barcode_type") && (
                                                <CustomFormField fieldname="barcode_type" section="basic" customization={itemCustom} label="Primary Barcode Type" showLabel={false} defaultOrder={8}>
                                                    <div className="form-group" data-fieldname="barcode_type" data-original-label="Primary Barcode Type" style={{ order: getFieldOrder("barcode_type", 8) }}>
                                                        <label>{getFieldProperty("barcode_type", { label: "Primary Barcode Type" }).label || "Primary Barcode Type"}{isFieldRequired("barcode_type") && <span className="required-star">*</span>}</label>
                                                        <select
                                                            className="searchable-input"
                                                            value={formData.barcode_type || "CODE128"}
                                                            onChange={e => handleChange("barcode_type", e.target.value)}
                                                            disabled={isFieldReadOnly("barcode_type")}
                                                        >
                                                            {barcodeTypes.map(t => (
                                                                <option key={t.type} value={t.type}>
                                                                    {t.name} {t.can_generate ? "(Auto-Generatable)" : "(Manual Entry)"}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("barcode") && (
                                                <CustomFormField fieldname="barcode" section="basic" customization={itemCustom} label="Primary Barcode" showLabel={false} defaultOrder={9}>
                                                    <div className="form-group" data-fieldname="barcode" data-original-label="Primary Barcode" style={{ order: getFieldOrder("barcode", 9) }}>
                                                        <label>{getFieldProperty("barcode", { label: "Primary Barcode" }).label || "Primary Barcode"}{isFieldRequired("barcode") && <span className="required-star">*</span>}</label>
                                                        <div style={{ display: "flex", gap: "8px", alignItems: "stretch", width: "100%" }}>
                                                            <input
                                                                type="text"
                                                                value={formData.barcode || ''}
                                                                onChange={e => handleChange("barcode", e.target.value)}
                                                                onKeyDown={e => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        e.target.blur();
                                                                    }
                                                                }}
                                                                placeholder={getFieldProperty("barcode").placeholder || "Primary barcode (scan, enter, or generate)"}
                                                                disabled={isFieldReadOnly("barcode")}
                                                                style={{ flex: 1, minWidth: 0, margin: 0 }}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={handleGenerateBarcode}
                                                                disabled={isFieldReadOnly("barcode") || isGeneratingBarcode || !(barcodeTypes.find(t => t.type === (formData.barcode_type || "CODE128"))?.can_generate)}
                                                                title={
                                                                    !(barcodeTypes.find(t => t.type === (formData.barcode_type || "CODE128"))?.can_generate)
                                                                        ? "Generation is only supported for Code 128 symbology"
                                                                        : "Generate next sequential Code 128 barcode"
                                                                }
                                                                style={{
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    justifyContent: "center",
                                                                    gap: "6px",
                                                                    padding: "0 14px",
                                                                    fontSize: "13px",
                                                                    fontWeight: 600,
                                                                    borderRadius: "6px",
                                                                    border: "1px solid #10b981",
                                                                    backgroundColor: isGeneratingBarcode ? "#f3f4f6" : "#ecfdf5",
                                                                    color: isGeneratingBarcode ? "#9ca3af" : "#059669",
                                                                    cursor: (isGeneratingBarcode || !(barcodeTypes.find(t => t.type === (formData.barcode_type || "CODE128"))?.can_generate)) ? "not-allowed" : "pointer",
                                                                    opacity: !(barcodeTypes.find(t => t.type === (formData.barcode_type || "CODE128"))?.can_generate) ? 0.6 : 1,
                                                                    whiteSpace: "nowrap",
                                                                    flexShrink: 0,
                                                                    transition: "all 0.15s ease",
                                                                }}
                                                            >
                                                                <Barcode size={15} />
                                                                <span>{isGeneratingBarcode ? "Generating..." : "Generate Barcode"}</span>
                                                            </button>
                                                        </div>
                                                        <BarcodePreview
                                                            barcode={formData.barcode}
                                                            barcodeType={formData.barcode_type || "CODE128"}
                                                            itemName={formData.item_name}
                                                            itemCode={formData.item_code}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("qr_code") && (
                                                <CustomFormField fieldname="qr_code" section="basic" customization={itemCustom} showLabel={false} defaultOrder={10}>
                                                    <div className="form-group" data-fieldname="qr_code" style={{ order: getFieldOrder("qr_code", 10) }}>
                                                        <label>{getFieldProperty("qr_code").label || "QR Code"}{isFieldRequired("qr_code") && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={formData.qr_code || ''}
                                                            onChange={e => handleChange("qr_code", e.target.value)}
                                                            placeholder={getFieldProperty("qr_code").placeholder || "QR Code value"}
                                                            disabled={isFieldReadOnly("qr_code")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("sku") && (
                                                <CustomFormField fieldname="sku" section="basic" customization={itemCustom} showLabel={false} defaultOrder={11}>
                                                    <div className="form-group" data-fieldname="sku" style={{ order: getFieldOrder("sku", 11) }}>
                                                        <label>{getFieldProperty("sku").label || "SKU"}{isFieldRequired("sku") && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={formData.sku || ''}
                                                            onChange={e => handleChange("sku", e.target.value)}
                                                            placeholder={getFieldProperty("sku").placeholder || "Stock Keeping Unit"}
                                                            disabled={isFieldReadOnly("sku")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("tags") && (
                                                <CustomFormField fieldname="tags" section="basic" customization={itemCustom} showLabel={false} defaultOrder={12}>
                                                    <div className="form-group" data-fieldname="tags" style={{ order: getFieldOrder("tags", 12) }}>
                                                        <label>{getFieldProperty("tags").label || "Tags / Keywords"}{isFieldRequired("tags") && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={formData.tags || ''}
                                                            onChange={e => handleChange("tags", e.target.value)}
                                                            placeholder={getFieldProperty("tags").placeholder || "Comma separated tags"}
                                                            disabled={isFieldReadOnly("tags")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("status") && (
                                                <CustomFormField fieldname="status" section="basic" customization={itemCustom} showLabel={false} defaultOrder={13}>
                                                    <div className="form-group" data-fieldname="status" style={{ order: getFieldOrder("status", 13) }}>
                                                        <label>{getFieldProperty("status").label || "Status"}{isFieldRequired("status") && <span className="required-star">*</span>}</label>
                                                        <select className="searchable-input" value={formData.status || "Active"} onChange={e => handleChange("status", e.target.value)} disabled={isFieldReadOnly("status")}>
                                                            <option value="Active">Active</option>
                                                            <option value="Inactive">Inactive</option>
                                                            <option value="Discontinued">Discontinued</option>
                                                            <option value="Under Review">Under Review</option>
                                                        </select>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("end_of_life") && (
                                                <CustomFormField fieldname="end_of_life" section="basic" customization={itemCustom} showLabel={false} defaultOrder={14}>
                                                    <div className="form-group" data-fieldname="end_of_life" style={{ order: getFieldOrder("end_of_life", 14) }}>
                                                        <label>{getFieldProperty("end_of_life").label || "End of Life"}{isFieldRequired("end_of_life") && <span className="required-star">*</span>}</label>
                                                        <DateInput
                                                            value={formData.end_of_life || ''}
                                                            onChange={(val) => handleChange("end_of_life", val)}
                                                            placeholder={getFieldProperty("end_of_life").placeholder || "Select end of life date"}
                                                            disabled={isFieldReadOnly("end_of_life")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {/* Custom Fields in Basic tab */}
                                            {(getSectionCustomFields('basic') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Card 2: Item Type Settings */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Item Type Settings</h3>
                                                <p className="clp-section-desc">Configure stock, service, asset, and manufacturing item flags</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <CustomFormField fieldname="is_stock_item" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="is_stock_item">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.is_stock_item} onChange={e => handleChange("is_stock_item", e.target.checked)} />
                                                        <span>Stock Item</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="is_service_item" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="is_service_item">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.is_service_item} onChange={e => handleChange("is_service_item", e.target.checked)} />
                                                        <span>Service Item</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="is_asset_item" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="is_asset_item">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.is_asset_item} onChange={e => handleChange("is_asset_item", e.target.checked)} />
                                                        <span>Asset Item</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="is_manufactured_item" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="is_manufactured_item">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.is_manufactured_item} onChange={e => handleChange("is_manufactured_item", e.target.checked)} />
                                                        <span>Manufactured Item</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="is_subcontracted_item" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="is_subcontracted_item">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.is_subcontracted_item} onChange={e => handleChange("is_subcontracted_item", e.target.checked)} />
                                                        <span>Subcontracted Item</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                        </div>
                                    </div>

                                    {/* Card 3: Tracking & Lifespan */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">03</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Tracking & Lifespan</h3>
                                                <p className="clp-section-desc">Batch, serial number, expiry date, and warranty tracking options</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <CustomFormField fieldname="has_batch_no" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="has_batch_no">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.has_batch_no} onChange={e => handleChange("has_batch_no", e.target.checked)} />
                                                        <span>Has Batch Number</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="has_serial_no" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="has_serial_no">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.has_serial_no} onChange={e => handleChange("has_serial_no", e.target.checked)} />
                                                        <span>Has Serial Number</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="has_expiry_date" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="has_expiry_date">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.has_expiry_date} onChange={e => handleChange("has_expiry_date", e.target.checked)} />
                                                        <span>Has Expiry Date</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="warranty_tracking" section="basic" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="warranty_tracking">
                                                    <label className="checkbox-wrapper">
                                                        <input type="checkbox" checked={formData.warranty_tracking} onChange={e => handleChange("warranty_tracking", e.target.checked)} />
                                                        <span>Enable Warranty Tracking</span>
                                                    </label>
                                                </div>
                                            </CustomFormField>
                                        </div>
                                    </div>

                                    {/* Card 4: Item Options */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">04</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Item Options</h3>
                                                <p className="clp-section-desc">Stock maintenance, variant settings, and tax exemption status</p>
                                            </div>
                                        </div>
                                        <div className="checkbox-grid">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={formData.disabled || false}
                                                    onChange={e => handleChange("disabled", e.target.checked)} />
                                                <span>Disabled</span>
                                            </label>
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={formData.maintain_stock}
                                                    onChange={e => handleChange("maintain_stock", e.target.checked)} />
                                                <span>Maintain Stock</span>
                                            </label>
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={formData.has_variants || false}
                                                    onChange={e => handleChange("has_variants", e.target.checked)} />
                                                <span>Has Variants</span>
                                            </label>
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={formData.allow_alternative_item || false}
                                                    onChange={e => handleChange("allow_alternative_item", e.target.checked)} />
                                                <span>Allow Alternative Item</span>
                                            </label>
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={formData.is_zero_rated || false}
                                                    onChange={e => handleChange("is_zero_rated", e.target.checked)} />
                                                <span>Zero Rated</span>
                                            </label>
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={formData.is_exempt || false}
                                                    onChange={e => handleChange("is_exempt", e.target.checked)} />
                                                <span>Exempt</span>
                                            </label>
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={formData.is_fixed_asset || false}
                                                    onChange={e => handleChange("is_fixed_asset", e.target.checked)} />
                                                <span>Fixed Asset</span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Card 5: Initial Values */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">05</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Initial Values</h3>
                                                <p className="clp-section-desc">Opening stock quantity, valuation rate, and standard selling rate</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <CustomFormField fieldname="opening_stock" section="basic" customization={itemCustom} showLabel={false} defaultOrder={24}>
                                                <div className="form-group" data-fieldname="opening_stock">
                                                    <label>Opening Stock</label>
                                                    <input type="number" className="searchable-input"
                                                        value={formData.opening_stock === 0 ? "" : formData.opening_stock}
                                                        onChange={(e) => handleChange("opening_stock", e.target.value)}
                                                        onBlur={() => handleNumberBlur("opening_stock")}
                                                        placeholder="0" step="any" />
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="valuation_rate" section="basic" customization={itemCustom} showLabel={false} defaultOrder={25}>
                                                <div className="form-group" data-fieldname="valuation_rate">
                                                    <label>Valuation Rate</label>
                                                    <input type="number" className="searchable-input"
                                                        value={formData.valuation_rate === 0 ? "" : formData.valuation_rate}
                                                        onChange={(e) => handleChange("valuation_rate", e.target.value)}
                                                        onBlur={() => handleNumberBlur("valuation_rate")}
                                                        placeholder="0.00" step="any"
                                                        style={{ textAlign: 'right' }} />
                                                </div>
                                            </CustomFormField>
                                            <CustomFormField fieldname="standard_selling_rate" section="basic" customization={itemCustom} showLabel={false} style={{ gridColumn: 'span 2' }} defaultOrder={26}>
                                                <div className="form-group" data-fieldname="standard_selling_rate" style={{ gridColumn: 'span 2' }}>
                                                    <label>Standard Selling Rate</label>
                                                    <input type="number" className="searchable-input"
                                                        value={formData.standard_selling_rate === 0 ? "" : formData.standard_selling_rate}
                                                        onChange={(e) => handleChange("standard_selling_rate", e.target.value)}
                                                        onBlur={() => handleNumberBlur("standard_selling_rate")}
                                                        placeholder="0.00" step="any"
                                                        style={{ textAlign: 'right' }} />
                                                </div>
                                            </CustomFormField>
                                        </div>
                                    </div>

                                    {/* Card 6: Description */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">06</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Description</h3>
                                                <p className="clp-section-desc">Detailed item description and technical specifications</p>
                                            </div>
                                        </div>
                                        <RichTextEditor
                                            value={formData.description}
                                            onChange={(val) => handleChange("description", val)}
                                            placeholder="Write a detailed description of the item..."
                                        />
                                    </div>

                                    {/* Card 7: Image */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">07</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Image</h3>
                                                <p className="clp-section-desc">Primary item image upload and preview</p>
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            {imagePreview ? (
                                                <div style={{ position: 'relative', display: 'inline-block' }}>
                                                    <img src={imagePreview} alt="Preview" className="image-preview" />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setImagePreview(null);
                                                            handleChange("image", "");
                                                            if (fileInputRef.current) fileInputRef.current.value = '';
                                                        }}
                                                        style={{
                                                            position: 'absolute', top: '-10px', right: '-10px',
                                                            width: '28px', height: '28px', borderRadius: '50%',
                                                            background: '#ef4444', color: 'white', border: 'none',
                                                            cursor: 'pointer', fontSize: '16px', fontWeight: 'bold',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                        }}
                                                    >
                                                        —
                                                    </button>
                                                    <div style={{ marginTop: '12px' }}>
                                                        <button type="button" onClick={() => fileInputRef.current?.click()}
                                                            className="btn btn-secondary" style={{ height: "36px", fontSize: "13px" }}>
                                                            Change Image
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="image-upload-container" onClick={() => fileInputRef.current?.click()} style={{ padding: '40px' }}>
                                                    <Upload size={32} color="currentColor" style={{ margin: '0 auto', color: 'var(--clp-text-muted, #9ca3af)' }} />
                                                    <div style={{ fontSize: '14px', color: 'var(--clp-text-muted, #9ca3af)', marginTop: '12px' }}>Click to upload image</div>
                                                    <div style={{ fontSize: '13px', color: 'var(--clp-text-muted, #94a3b8)', marginTop: '4px' }}>JPG, PNG, GIF (Max 5MB)</div>
                                                </div>
                                            )}
                                            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                                        </div>
                                    </div>
                                    {renderCustomFieldsForSection("basic")}
                                </div>

                                {/* INVENTORY TAB */}
                                <div
                                    data-section="inventory"
                                    data-section-label="Inventory"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'inventory' && (!itemCustom || !itemCustom.isSectionHidden('inventory')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('inventory', 2) : 2
                                    }}
                                >

                                    {/* Card 1: Stock Control */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Stock Control</h3>
                                                <p className="clp-section-desc">Base stock UOM, valuation method, and negative stock controls</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-inventory" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("stock_uom_id") && (
                                                <CustomFormField fieldname="stock_uom_id" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="stock_uom_id" style={{ order: getFieldOrder("stock_uom_id", 1) }}>
                                                        <label>{getFieldProperty("stock_uom_id").label || "Stock UOM"} {(isFieldRequired("stock_uom_id") || true) && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={uoms}
                                                            value={getUomName(formData.stock_uom_id)}
                                                            onChange={(val) => handleChange("stock_uom_id", getUomId(val))}
                                                            placeholder={getFieldProperty("stock_uom_id").placeholder || "Select stock UOM..."}
                                                            entityName="UOM"
                                                            onDropdownOpen={refreshUOMs}
                                                            onCreateNew={() => navigateAway('/uom/new', 'stock_uom')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => handleNavigateToUom(formData.stock_uom_id)}
                                                            required={true}
                                                            disabled={isFieldReadOnly("stock_uom_id")}
                                                        />
                                                        <div className="helper-text">Base unit for inventory valuation and stock management</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("valuation_method") && (
                                                <CustomFormField fieldname="valuation_method" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="valuation_method" style={{ order: getFieldOrder("valuation_method", 2) }}>
                                                        <label>{getFieldProperty("valuation_method").label || "Valuation Method"}{isFieldRequired("valuation_method") && <span className="required-star">*</span>}</label>
                                                        <select
                                                            className="searchable-input"
                                                            value={formData.valuation_method || "FIFO"}
                                                            onChange={e => handleChange("valuation_method", e.target.value)}
                                                            disabled={isFieldReadOnly("valuation_method")}
                                                        >
                                                            <option value="FIFO">FIFO (First In, First Out)</option>
                                                            <option value="Moving Average">Moving Average</option>
                                                            <option value="LIFO">LIFO (Last In, First Out)</option>
                                                        </select>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("allow_negative_stock") && (
                                                <CustomFormField fieldname="allow_negative_stock" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="allow_negative_stock" style={{ order: getFieldOrder("allow_negative_stock", 3) }}>
                                                        <label className="checkbox-wrapper">
                                                            <input type="checkbox" checked={formData.allow_negative_stock || false}
                                                                onChange={e => handleChange("allow_negative_stock", e.target.checked)}
                                                                disabled={isFieldReadOnly("allow_negative_stock")} />
                                                            <span>{getFieldProperty("allow_negative_stock").label || "Allow Negative Stock"}</span>
                                                        </label>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("allow_fractional_qty") && (
                                                <CustomFormField fieldname="allow_fractional_qty" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="allow_fractional_qty" style={{ order: getFieldOrder("allow_fractional_qty", 4) }}>
                                                        <label className="checkbox-wrapper">
                                                            <input type="checkbox" checked={formData.allow_fractional_qty} onChange={e => handleChange("allow_fractional_qty", e.target.checked)}
                                                                disabled={isFieldReadOnly("allow_fractional_qty")} />
                                                            <span>{getFieldProperty("allow_fractional_qty").label || "Allow Fractional Quantity"}</span>
                                                        </label>
                                                        <div className="helper-text">Enable decimal quantities for this item</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("decimal_precision") && (
                                                <CustomFormField fieldname="decimal_precision" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="decimal_precision" style={{ order: getFieldOrder("decimal_precision", 5) }}>
                                                        <label>{getFieldProperty("decimal_precision").label || "Decimal Precision"}{isFieldRequired("decimal_precision") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input" value={formData.decimal_precision || 2}
                                                            onChange={(e) => handleChange("decimal_precision", parseInt(e.target.value) || 2)} min="0" max="6"
                                                            disabled={isFieldReadOnly("decimal_precision")} />
                                                        <div className="helper-text">Number of decimal places for quantity</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card 2: Reordering & Safety */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Reordering & Safety</h3>
                                                <p className="clp-section-desc">Reorder level, reorder quantity, safety stock, and lead time</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            {!isFieldHidden("reorder_level") && (
                                                <CustomFormField fieldname="reorder_level" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="reorder_level" style={{ order: getFieldOrder("reorder_level", 6) }}>
                                                        <label>{getFieldProperty("reorder_level").label || "Reorder Level"}{isFieldRequired("reorder_level") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.reorder_level === 0 ? "" : formData.reorder_level}
                                                            onChange={e => handleChange("reorder_level", e.target.value)}
                                                            onBlur={() => handleNumberBlur("reorder_level")}
                                                            placeholder={getFieldProperty("reorder_level").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("reorder_level")} />
                                                        <div className="helper-text">Trigger reorder when stock falls below this level</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("reorder_qty") && (
                                                <CustomFormField fieldname="reorder_qty" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="reorder_qty" style={{ order: getFieldOrder("reorder_qty", 7) }}>
                                                        <label>{getFieldProperty("reorder_qty").label || "Reorder Quantity"}{isFieldRequired("reorder_qty") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.reorder_qty === 0 ? "" : formData.reorder_qty}
                                                            onChange={e => handleChange("reorder_qty", e.target.value)}
                                                            onBlur={() => handleNumberBlur("reorder_qty")}
                                                            placeholder={getFieldProperty("reorder_qty").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("reorder_qty")} />
                                                        <div className="helper-text">Quantity to reorder when triggered</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("safety_stock") && (
                                                <CustomFormField fieldname="safety_stock" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="safety_stock" style={{ order: getFieldOrder("safety_stock", 8) }}>
                                                        <label>{getFieldProperty("safety_stock").label || "Safety Stock"}{isFieldRequired("safety_stock") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.safety_stock === 0 ? "" : formData.safety_stock}
                                                            onChange={e => handleChange("safety_stock", e.target.value)}
                                                            onBlur={() => handleNumberBlur("safety_stock")}
                                                            placeholder={getFieldProperty("safety_stock").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("safety_stock")} />
                                                        <div className="helper-text">Minimum buffer stock to maintain</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("lead_time_days") && (
                                                <CustomFormField fieldname="lead_time_days" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="lead_time_days" style={{ order: getFieldOrder("lead_time_days", 9) }}>
                                                        <label>{getFieldProperty("lead_time_days").label || "Lead Time (Days)"}{isFieldRequired("lead_time_days") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.lead_time_days === 0 ? "" : formData.lead_time_days}
                                                            onChange={e => handleChange("lead_time_days", e.target.value)}
                                                            onBlur={() => handleNumberBlur("lead_time_days")}
                                                            placeholder={getFieldProperty("lead_time_days").placeholder || "0"}
                                                            disabled={isFieldReadOnly("lead_time_days")} />
                                                        <div className="helper-text">Average time to replenish stock</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("shelf_life_in_days") && !isFieldHidden("shelf_life") && (
                                                <CustomFormField fieldname="shelf_life_in_days" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="shelf_life_in_days" style={{ order: getFieldOrder("shelf_life_in_days", 10) }}>
                                                        <label>{getFieldProperty("shelf_life_in_days").label || "Shelf Life (Days)"}{isFieldRequired("shelf_life_in_days") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.shelf_life || ''}
                                                            onChange={e => handleChange("shelf_life", e.target.value)}
                                                            placeholder={getFieldProperty("shelf_life_in_days").placeholder || "Days"}
                                                            disabled={isFieldReadOnly("shelf_life_in_days")} />
                                                        <div className="helper-text">Number of days item remains usable</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("warranty_days") && (
                                                <CustomFormField fieldname="warranty_days" section="inventory" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="warranty_days" style={{ order: getFieldOrder("warranty_days", 11) }}>
                                                        <label>{getFieldProperty("warranty_days").label || "Warranty Days"}{isFieldRequired("warranty_days") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.warranty_days || ''}
                                                            onChange={e => handleChange("warranty_days", e.target.value)}
                                                            placeholder={getFieldProperty("warranty_days").placeholder || "Days"}
                                                            disabled={isFieldReadOnly("warranty_days")} />
                                                        <div className="helper-text">Default warranty period in days</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {/* Custom Fields in Inventory tab */}
                                            {(getSectionCustomFields('inventory') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Card 3: UOM Conversions */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">03</div>
                                            <h3>UOM Conversions</h3>
                                            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '400', marginLeft: 'auto' }}>
                                                All conversions are relative to Stock UOM
                                            </span>
                                        </div>
                                        <DataTable
                                            columns={[
                                                {
                                                    label: "UOM", field: "uom_id", type: "select", width: "30%", required: true,
                                                    options: uoms, entityName: "UOM",
                                                    getDisplayName: getUomName,
                                                    getValueFromDisplay: getUomId,
                                                    onCreateNew: (index) => navigateAway('/uom/new', 'uom_conversions', index),
                                                    onAdvancedSearch: () => { setPendingUomField('uom_conv'); openAdvSearch('uom'); },
                                                    canNavigate: true,
                                                    onNavigateToDetail: (row) => handleNavigateToUom(row.uom_id)
                                                },
                                                { label: "Conversion Factor", field: "conversion_factor", type: "number", width: "25%", required: true, placeholder: "1", step: "any" },
                                                { label: "Default Purchase", field: "is_default_purchase", type: "checkbox", width: "15%" },
                                                { label: "Default Sales", field: "is_default_sales", type: "checkbox", width: "15%" },
                                            ]}
                                            rows={formData.uom_conversions}
                                            onAdd={addUomConversionRow}
                                            onDelete={removeUomConversionRow}
                                            onRowChange={handleUomConversionChange}
                                            emptyMessage="No UOM conversions added yet. Add conversions for purchase and sales UOMs."
                                        />
                                        <div className="helper-text" style={{ marginTop: '12px' }}>
                                            Example: If Stock UOM = PCS, then 1 BOX = 12 PCS, 1 CARTON = 144 PCS
                                        </div>
                                    </div>

                                    {/* Card 4: Warehouse Defaults */}
                                    {!formData.is_service_item && (
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">04</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Warehouse Defaults</h3>
                                                    <p className="clp-section-desc">Basic details and specifications</p>
                                                </div>
                                            </div>
                                            <div className="two-col-grid">
                                                <div className="form-group">
                                                    <label>Default Warehouse</label>
                                                    <SearchableSelect
                                                        options={warehouses}
                                                        value={getWarehouseName(formData.default_warehouse)}
                                                        onChange={(val) => handleChange("default_warehouse", getWarehouseId(val))}
                                                        placeholder="Select default warehouse..."
                                                        entityName="Warehouse"
                                                        onCreateNew={() => navigateAway('/warehouses/new', 'default_warehouse')}
                                                        canNavigate={true}
                                                        onNavigateToDetail={() => handleNavigateToWarehouse(formData.default_warehouse)}
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label>Default Purchase Warehouse</label>
                                                    <SearchableSelect
                                                        options={warehouses}
                                                        value={getWarehouseName(formData.default_purchase_warehouse)}
                                                        onChange={(val) => handleChange("default_purchase_warehouse", getWarehouseId(val))}
                                                        placeholder="Select purchase warehouse..."
                                                        entityName="Warehouse"
                                                        onCreateNew={() => navigateAway('/warehouses/new', 'default_purchase_warehouse')}
                                                        canNavigate={true}
                                                        onNavigateToDetail={() => handleNavigateToWarehouse(formData.default_purchase_warehouse)}
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label>Default Sales Warehouse</label>
                                                    <SearchableSelect
                                                        options={warehouses}
                                                        value={getWarehouseName(formData.default_sales_warehouse)}
                                                        onChange={(val) => handleChange("default_sales_warehouse", getWarehouseId(val))}
                                                        placeholder="Select sales warehouse..."
                                                        entityName="Warehouse"
                                                        onCreateNew={() => navigateAway('/warehouses/new', 'default_sales_warehouse')}
                                                        canNavigate={true}
                                                        onNavigateToDetail={() => handleNavigateToWarehouse(formData.default_sales_warehouse)}
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label>Transit Warehouse</label>
                                                    <SearchableSelect
                                                        options={warehouses}
                                                        value={getWarehouseName(formData.transit_warehouse)}
                                                        onChange={(val) => handleChange("transit_warehouse", getWarehouseId(val))}
                                                        placeholder="Select transit warehouse..."
                                                        entityName="Warehouse"
                                                        onCreateNew={() => navigateAway('/warehouses/new', 'transit_warehouse')}
                                                        canNavigate={true}
                                                        onNavigateToDetail={() => handleNavigateToWarehouse(formData.transit_warehouse)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Card 5: Barcodes */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">05</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Barcodes</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <DataTable
                                            columns={[
                                                {
                                                    label: "Barcode",
                                                    field: "barcode",
                                                    width: "35%",
                                                    required: true,
                                                    placeholder: "Enter barcode"
                                                },
                                                {
                                                    label: "Barcode Type",
                                                    field: "barcode_type",
                                                    width: "30%",
                                                    type: "select",
                                                    options: barcodeTypes.map(t => t.type),
                                                    placeholder: "Select type..."
                                                },
                                                {
                                                    label: "UOM",
                                                    field: "uom",
                                                    width: "25%",
                                                    type: "select", // <--- CHANGED FROM "text" TO "select"
                                                    options: uoms,  // <--- PASSED YOUR UOMS ARRAY HERE
                                                    entityName: "UOM",
                                                    placeholder: "Search UOM..."
                                                },
                                            ]}
                                            rows={formData.barcodes}
                                            onAdd={addBarcodeRow}
                                            onDelete={removeBarcodeRow}
                                            onRowChange={handleBarcodeChange}
                                            emptyMessage="No barcodes added yet."
                                        />
                                    </div>

                                    {/* Card 6: Auto Reorder */}
                                    {!formData.is_service_item && (
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">06</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Auto Reorder</h3>
                                                    <p className="clp-section-desc">Basic details and specifications</p>
                                                </div>
                                            </div>
                                            <DataTable
                                                columns={[
                                                    {
                                                        label: "Warehouse",
                                                        field: "warehouse",
                                                        type: "select",
                                                        width: "20%",
                                                        required: true,
                                                        options: warehouses,
                                                        entityName: "Warehouse",
                                                        onCreateNew: (index) => navigateAway('/warehouses/new', 'auto_reorder_warehouse', index),
                                                        onAdvancedSearch: () => { setPendingWarehouseField('auto_reorder'); openAdvSearch('warehouse'); },
                                                        canNavigate: true,
                                                        onNavigateToDetail: (row) => handleNavigateToWarehouse(row.warehouse)
                                                    },
                                                    {
                                                        label: "Request For",
                                                        field: "request_for",
                                                        width: "20%",
                                                        type: "select",
                                                        options: warehouses,
                                                        entityName: "Warehouse",
                                                        placeholder: "Select warehouse...",
                                                        onCreateNew: (index) => navigateAway('/warehouses/new', 'auto_reorder_request_for', index),
                                                        onAdvancedSearch: () => { setPendingWarehouseField('auto_reorder'); openAdvSearch('warehouse'); },
                                                        canNavigate: true,
                                                        onNavigateToDetail: (row) => handleNavigateToWarehouse(row.request_for)
                                                    },
                                                    {
                                                        label: "Reorder Level",
                                                        field: "reorder_level",
                                                        type: "number",
                                                        width: "15%",
                                                        placeholder: "0"
                                                    },
                                                    {
                                                        label: "Reorder Qty",
                                                        field: "reorder_qty",
                                                        type: "number",
                                                        width: "15%",
                                                        placeholder: "0"
                                                    },
                                                    {
                                                        label: "Material Request Type",
                                                        field: "material_request_type",
                                                        type: "select",
                                                        width: "20%",
                                                        options: ["Purchase", "Transfer", "Manufacture"],
                                                        placeholder: "Select type..."
                                                    },
                                                ]}
                                                rows={formData.auto_reorder}
                                                onAdd={addAutoReorderRow}
                                                onDelete={removeAutoReorderRow}
                                                onRowChange={handleAutoReorderChange}
                                                emptyMessage="No auto reorder rules added yet."
                                            />
                                        </div>
                                    )}
                                    {renderCustomFieldsForSection("inventory")}
                                </div>


                                {/* VARIANTS TAB - Only rendered if has_variants is true */}
                                {Boolean(formData.has_variants) && (
                                    <div
                                        data-section="variants"
                                        data-section-label="Variants"
                                        data-section-columns="2"
                                        style={{
                                            display: activeTab === 'variants' && (!itemCustom || !itemCustom.isSectionHidden('variants')) ? 'block' : 'none',
                                            order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('variants', 3) : 3
                                        }}
                                    >

                                        <>
                                            {/* Card 1: Variant Settings */}
                                            <div className="form-section-card">
                                                <div className="section-title-wrapper">
                                                    <div className="section-number">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">Variant Settings</h3>
                                                        <p className="clp-section-desc">Basic details and specifications</p>
                                                    </div>
                                                </div>
                                                <div className="two-col-grid">
                                                    <div id="slot-section-variants" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <CustomFormField fieldname="variant_based_on" section="variants" customization={itemCustom} showLabel={false}>
                                                        <div className="form-group" data-fieldname="variant_based_on">
                                                            <label>Variant Based On</label>
                                                            <select
                                                                className="searchable-input"
                                                                value={formData.variant_based_on || getDoctypeAlias('Item Attribute')}
                                                                onChange={e => handleChange("variant_based_on", e.target.value)}
                                                            >
                                                                <option value="Item Attribute">Item Attribute</option>
                                                                <option value="Manufacturer">Manufacturer</option>
                                                            </select>
                                                        </div>
                                                    </CustomFormField>

                                                    {/* Only show Manufacturer field if "Manufacturer" is selected */}
                                                    {formData.variant_based_on === "Manufacturer" && (
                                                        <CustomFormField fieldname="manufacturer" section="variants" customization={itemCustom} showLabel={false}>
                                                            <div className="form-group" data-fieldname="manufacturer">
                                                                <label>Manufacturer</label>
                                                                <input
                                                                    type="text"
                                                                    className="searchable-input"
                                                                    value={formData.manufacturer || ''}
                                                                    onChange={e => handleChange("manufacturer", e.target.value)}
                                                                    placeholder="Enter manufacturer name"
                                                                />
                                                                <div className="helper-text">Variants will be generated based on this manufacturer.</div>
                                                            </div>
                                                        </CustomFormField>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Card 2: Variant Attributes Grid - ONLY SHOW IF "Item Attribute" IS SELECTED */}
                                            {formData.variant_based_on === "Item Attribute" && (
                                                <div className="form-section-card">
                                                    <div className="section-title-wrapper">
                                                        <div className="section-number">02</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Variant Attributes</h3>
                                                            <p className="clp-section-desc">Basic details and specifications</p>
                                                        </div>
                                                    </div>

                                                    <DataTable
                                                        columns={[
                                                            { label: "No.", field: "no", width: "8%", type: "text", placeholder: "1" },
                                                            {
                                                                label: "Attribute", field: "attribute", type: "select", width: "40%", required: true,
                                                                options: itemAttributes, entityName: "Item Attribute",
                                                                onCreateNew: (index) => navigateAway('/item-attributes/new', 'variant_attributes', index),
                                                                onAdvancedSearch: () => openAdvSearch('item_attribute'),
                                                            },
                                                            { label: "Attribute Value", field: "value", width: "40%", placeholder: "Value" },
                                                        ]}
                                                        rows={formData.variant_attributes}
                                                        onAdd={addVariantAttributeRow}
                                                        onDelete={removeVariantAttributeRow}
                                                        onRowChange={handleVariantAttributeChange}
                                                        emptyMessage="No variant attributes added yet. Add attributes to generate variants."
                                                    />
                                                    <div className="helper-text" style={{ marginTop: '12px' }}>
                                                        Select an attribute (e.g. Color, Size) to automatically generate variants.
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                        {renderCustomFieldsForSection("variants")}
                                    </div>
                                )}

                                {/* PURCHASING TAB */}
                                <div
                                    data-section="purchasing"
                                    data-section-label="Purchasing"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'purchasing' && (!itemCustom || !itemCustom.isSectionHidden('purchasing')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('purchasing', 4) : 4
                                    }}
                                >

                                    {/* Card 1: Purchasing Settings */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Purchasing Settings</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-purchasing" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("purchase_uom_id") && (
                                                <CustomFormField fieldname="purchase_uom_id" section="purchasing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="purchase_uom_id" style={{ order: getFieldOrder("purchase_uom_id", 1) }}>
                                                        <label>{getFieldProperty("purchase_uom_id").label || "Purchase UOM"} {isFieldRequired("purchase_uom_id") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={uoms}
                                                            value={getUomName(formData.purchase_uom_id)}
                                                            onChange={(val) => handleChange("purchase_uom_id", getUomId(val))}
                                                            placeholder={getFieldProperty("purchase_uom_id").placeholder || "Select purchase UOM..."}
                                                            entityName="UOM"
                                                            onDropdownOpen={refreshUOMs}
                                                            onCreateNew={() => navigateAway('/uom/new', 'purchase_uom')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => handleNavigateToUom(formData.purchase_uom_id)}
                                                            disabled={isFieldReadOnly("purchase_uom_id")}
                                                        />
                                                        <div className="helper-text">Default UOM for purchasing this item</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("preferred_supplier") && (
                                                <CustomFormField fieldname="preferred_supplier" section="purchasing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="preferred_supplier" style={{ order: getFieldOrder("preferred_supplier", 2) }}>
                                                        <label>{getFieldProperty("preferred_supplier").label || "Preferred Supplier"} {isFieldRequired("preferred_supplier") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={suppliers}
                                                            value={formData.preferred_supplier || ""}
                                                            onChange={(val) => handleChange("preferred_supplier", val)}
                                                            placeholder={getFieldProperty("preferred_supplier").placeholder || "Select preferred supplier..."}
                                                            entityName="Supplier"
                                                            onCreateNew={() => handleNavigateToCreateSupplier()}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => {
                                                                const found = suppliersData.find(s => s.supplier_name === formData.preferred_supplier);
                                                                if (found?.id) navigateAway(`/suppliers/${found.id}`);
                                                            }}
                                                            disabled={isFieldReadOnly("preferred_supplier")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("min_order_qty") && (
                                                <CustomFormField fieldname="min_order_qty" section="purchasing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="min_order_qty" style={{ order: getFieldOrder("min_order_qty", 3) }}>
                                                        <label>{getFieldProperty("min_order_qty").label || "Minimum Order Qty"} {isFieldRequired("min_order_qty") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.min_order_qty === 0 ? "" : formData.min_order_qty}
                                                            onChange={e => handleChange("min_order_qty", e.target.value)}
                                                            onBlur={() => handleNumberBlur("min_order_qty")}
                                                            placeholder={getFieldProperty("min_order_qty").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("min_order_qty")} />
                                                        <div className="helper-text">Minimum quantity that can be ordered</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("max_order_qty") && (
                                                <CustomFormField fieldname="max_order_qty" section="purchasing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="max_order_qty" style={{ order: getFieldOrder("max_order_qty", 4) }}>
                                                        <label>{getFieldProperty("max_order_qty").label || "Maximum Order Qty"} {isFieldRequired("max_order_qty") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.max_order_qty === 0 ? "" : formData.max_order_qty}
                                                            onChange={e => handleChange("max_order_qty", e.target.value)}
                                                            onBlur={() => handleNumberBlur("max_order_qty")}
                                                            placeholder={getFieldProperty("max_order_qty").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("max_order_qty")} />
                                                        <div className="helper-text">Maximum quantity that can be ordered</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("purchase_lead_time") && (
                                                <CustomFormField fieldname="purchase_lead_time" section="purchasing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="purchase_lead_time" style={{ order: getFieldOrder("purchase_lead_time", 5) }}>
                                                        <label>{getFieldProperty("purchase_lead_time").label || "Purchase Lead Time (Days)"} {isFieldRequired("purchase_lead_time") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.purchase_lead_time === 0 ? "" : formData.purchase_lead_time}
                                                            onChange={e => handleChange("purchase_lead_time", e.target.value)}
                                                            onBlur={() => handleNumberBlur("purchase_lead_time")}
                                                            placeholder={getFieldProperty("purchase_lead_time").placeholder || "0"}
                                                            disabled={isFieldReadOnly("purchase_lead_time")} />
                                                        <div className="helper-text">Average time to receive purchase orders</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("last_purchase_rate") && (
                                                <CustomFormField fieldname="last_purchase_rate" section="purchasing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="last_purchase_rate" style={{ order: getFieldOrder("last_purchase_rate", 6) }}>
                                                        <label>{getFieldProperty("last_purchase_rate").label || "Last Purchase Rate"} {isFieldRequired("last_purchase_rate") && <span className="required-star">*</span>}</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input"
                                                            value={formData.last_purchase_rate === 0 ? "" : formData.last_purchase_rate}
                                                            onChange={e => {
                                                                const val = e.target.value;
                                                                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                                                    setFormData(prev => ({ ...prev, last_purchase_rate: val }));
                                                                }
                                                            }}
                                                            onBlur={() => handleDecimalBlur("last_purchase_rate")}
                                                            placeholder={getFieldProperty("last_purchase_rate").placeholder || "0.00"}
                                                            style={{ textAlign: 'right' }}
                                                            disabled={isFieldReadOnly("last_purchase_rate")} />
                                                        <div className="helper-text">Most recent purchase price</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            <CustomFormField fieldname="allow_purchase" section="purchasing" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="allow_purchase" style={{ gridColumn: 'span 2' }}>
                                                    <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                                        {!isFieldHidden("allow_purchase") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.allow_purchase !== false}
                                                                    onChange={e => handleChange("allow_purchase", e.target.checked)}
                                                                    disabled={isFieldReadOnly("allow_purchase")} />
                                                                <span>{getFieldProperty("allow_purchase").label || "Allow Purchase"}</span>
                                                            </label>
                                                        )}
                                                        {!isFieldHidden("is_customer_provided_item") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.is_customer_provided_item || false}
                                                                    onChange={e => handleChange("is_customer_provided_item", e.target.checked)}
                                                                    disabled={isFieldReadOnly("is_customer_provided_item")} />
                                                                <span>{getFieldProperty("is_customer_provided_item").label || "Customer Provided Item"}</span>
                                                            </label>
                                                        )}
                                                        {!isFieldHidden("delivered_by_supplier") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.delivered_by_supplier || false}
                                                                    onChange={e => handleChange("delivered_by_supplier", e.target.checked)}
                                                                    disabled={isFieldReadOnly("delivered_by_supplier")} />
                                                                <span>{getFieldProperty("delivered_by_supplier").label || "Delivered by Supplier"}</span>
                                                            </label>
                                                        )}
                                                    </div>
                                                </div>
                                            </CustomFormField>
                                        </div>
                                    </div>

                                    {/* Card 2: {getDoctypeAlias('Supplier')} Details */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title"> {getDoctypeAlias('Supplier')} Details </h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <DataTable
                                            columns={[
                                                {
                                                    label: "Supplier", field: "supplier", type: "select", width: "25%", required: true,
                                                    options: suppliers, entityName: "Supplier",
                                                    onCreateNew: (index) => handleNavigateToCreateSupplier(index),
                                                    onAdvancedSearch: () => openAdvSearch('supplier'),
                                                    canNavigate: true,
                                                    onNavigateToDetail: (row) => {
                                                        const found = suppliersData.find(s => s.supplier_name === row.supplier);
                                                        if (found?.id) navigateAway(`/suppliers/${found.id}`);
                                                    }
                                                },
                                                { label: "Supplier Item Code", field: "supplier_item_code", width: "20%", placeholder: "Part #" },
                                                { label: "Lead Time", field: "lead_time", type: "number", width: "15%", placeholder: "Days" },
                                                {
                                                    label: "Purchase UOM", field: "purchase_uom", type: "select", width: "20%",
                                                    options: uoms, entityName: "UOM",
                                                    onCreateNew: (index) => navigateAway('/uom/new', 'supplier_items_uom', index),
                                                    onAdvancedSearch: () => openAdvSearch('uom')
                                                },
                                                { label: "Rate", field: "rate", type: "number", width: "20%", placeholder: "0.00", step: "any", inputAlign: "right" },
                                            ]}
                                            rows={formData.supplier_items}
                                            onAdd={addSupplierItemRow}
                                            onDelete={removeSupplierItemRow}
                                            onRowChange={handleSupplierItemChange}
                                            emptyMessage="No supplier details added yet."
                                        />
                                    </div>

                                    {/* Card 3: Foreign Trade */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">03</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Foreign Trade</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            {!isFieldHidden("country_of_origin") && (
                                                <CustomFormField fieldname="country_of_origin" section="purchasing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="country_of_origin" style={{ order: getFieldOrder("country_of_origin", 10) }}>
                                                        <label>{getFieldProperty("country_of_origin").label || "Country of Origin"}{isFieldRequired("country_of_origin") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={countries}
                                                            value={formData.country_of_origin || ''}
                                                            onChange={(val) => handleChange("country_of_origin", val)}
                                                            placeholder={getFieldProperty("country_of_origin").placeholder || "Search country..."}
                                                            entityName="Country"
                                                            disabled={isFieldReadOnly("country_of_origin")}
                                                        />
                                                        <div className="helper-text">Country where the item is manufactured</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {/* Custom Fields in Purchasing */}
                                            {(getSectionCustomFields('purchasing') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    {renderCustomFieldsForSection("purchasing")}
                                </div>

                                {/* SALES TAB */}
                                <div
                                    data-section="sales"
                                    data-section-label="Sales"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'sales' && (!itemCustom || !itemCustom.isSectionHidden('sales')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('sales', 5) : 5
                                    }}
                                >

                                    {/* Card 1: Sales Settings */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Sales Settings</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-sales" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("sales_uom_id") && (
                                                <CustomFormField fieldname="sales_uom_id" section="sales" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="sales_uom_id" style={{ order: getFieldOrder("sales_uom_id", 1) }}>
                                                        <label>{getFieldProperty("sales_uom_id").label || "Sales UOM"} {isFieldRequired("sales_uom_id") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={uoms}
                                                            value={getUomName(formData.sales_uom_id)}
                                                            onChange={(val) => handleChange("sales_uom_id", getUomId(val))}
                                                            placeholder={getFieldProperty("sales_uom_id").placeholder || "Select sales UOM..."}
                                                            entityName="UOM"
                                                            onDropdownOpen={refreshUOMs}
                                                            onCreateNew={() => navigateAway('/uom/new', 'sales_uom')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => handleNavigateToUom(formData.sales_uom_id)}
                                                            disabled={isFieldReadOnly("sales_uom_id")}
                                                        />
                                                        <div className="helper-text">Default UOM for selling this item</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("selling_price") && (
                                                <CustomFormField fieldname="selling_price" section="sales" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="selling_price" style={{ order: getFieldOrder("selling_price", 2) }}>
                                                        <label>{getFieldProperty("selling_price").label || "Selling Price"} {isFieldRequired("selling_price") && <span className="required-star">*</span>}</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input"
                                                            value={formData.selling_price === 0 ? "" : formData.selling_price}
                                                            onChange={e => {
                                                                const val = e.target.value;
                                                                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                                                    setFormData(prev => ({ ...prev, selling_price: val }));
                                                                }
                                                            }}
                                                            onBlur={() => handleDecimalBlur("selling_price")}
                                                            placeholder={getFieldProperty("selling_price").placeholder || "0.00"}
                                                            style={{ textAlign: 'right' }}
                                                            disabled={isFieldReadOnly("selling_price")} />
                                                        <div className="helper-text">Default selling price</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("min_selling_price") && (
                                                <CustomFormField fieldname="min_selling_price" section="sales" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="min_selling_price" style={{ order: getFieldOrder("min_selling_price", 3) }}>
                                                        <label>{getFieldProperty("min_selling_price").label || "Minimum Selling Price"} {isFieldRequired("min_selling_price") && <span className="required-star">*</span>}</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input"
                                                            value={formData.min_selling_price === 0 ? "" : formData.min_selling_price}
                                                            onChange={e => {
                                                                const val = e.target.value;
                                                                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                                                    setFormData(prev => ({ ...prev, min_selling_price: val }));
                                                                }
                                                            }}
                                                            onBlur={() => handleDecimalBlur("min_selling_price")}
                                                            placeholder={getFieldProperty("min_selling_price").placeholder || "0.00"}
                                                            style={{ textAlign: 'right' }}
                                                            disabled={isFieldReadOnly("min_selling_price")} />
                                                        <div className="helper-text">Minimum allowed selling price</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("max_discount") && (
                                                <CustomFormField fieldname="max_discount" section="sales" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="max_discount" style={{ order: getFieldOrder("max_discount", 4) }}>
                                                        <label>{getFieldProperty("max_discount").label || "Maximum Discount (%)"} {isFieldRequired("max_discount") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input"
                                                            value={formData.max_discount === 0 ? "" : formData.max_discount}
                                                            onChange={e => handleChange("max_discount", e.target.value)}
                                                            onBlur={() => handleNumberBlur("max_discount")}
                                                            placeholder={getFieldProperty("max_discount").placeholder || "0"}
                                                            disabled={isFieldReadOnly("max_discount")} />
                                                        <div className="helper-text">Maximum discount percentage allowed</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            <CustomFormField fieldname="allow_sales" section="sales" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="allow_sales" style={{ gridColumn: 'span 2' }}>
                                                    <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                                        {!isFieldHidden("allow_sales") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.allow_sales !== false}
                                                                    onChange={e => handleChange("allow_sales", e.target.checked)}
                                                                    disabled={isFieldReadOnly("allow_sales")} />
                                                                <span>{getFieldProperty("allow_sales").label || "Allow Sales"}</span>
                                                            </label>
                                                        )}
                                                        {!isFieldHidden("grant_commission") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.grant_commission || false}
                                                                    onChange={e => handleChange("grant_commission", e.target.checked)}
                                                                    disabled={isFieldReadOnly("grant_commission")} />
                                                                <span>{getFieldProperty("grant_commission").label || "Grant Commission"}</span>
                                                            </label>
                                                        )}
                                                    </div>
                                                </div>
                                            </CustomFormField>
                                            {/* Custom Fields in Sales */}
                                            {(getSectionCustomFields('sales') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Card 2: Customer Items */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Customer Items</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <DataTable
                                            columns={[
                                                {
                                                    label: "Customer", field: "customer", type: "select", width: "30%",
                                                    options: customerNames, entityName: "Customer",
                                                    onCreateNew: (index) => navigateAway('/customers/new', 'customer_items_customer', index),
                                                    onAdvancedSearch: () => openAdvSearch('customer'),
                                                    canNavigate: true,
                                                    onNavigateToDetail: (row) => {
                                                        const found = customerNamesData.find(c => c.customer_name === row.customer);
                                                        if (found?.id) navigateAway(`/customers/${found.id}`);
                                                    }
                                                },
                                                {
                                                    label: "Customer Group", field: "customer_group", type: "select", width: "25%",
                                                    options: customerItemGroups, entityName: "Customer Group",
                                                    onCreateNew: (index) => navigateAway('/customer-groups/new', 'customer_items_customer_group', index),
                                                    onAdvancedSearch: () => openAdvSearch('customer_group'),
                                                    canNavigate: true,
                                                    onNavigateToDetail: (row) => {
                                                        const found = customerItemGroupsData.find(g => g.group_name === row.customer_group);
                                                        if (found?.id) navigateAway(`/customer-groups/${found.id}`);
                                                    }
                                                },
                                                { label: "Reference Code", field: "ref_code", width: "25%", required: true, placeholder: "Ref code" },
                                            ]}
                                            rows={formData.customer_items}
                                            onAdd={addCustomerItemRow}
                                            onDelete={removeCustomerItemRow}
                                            onRowChange={handleCustomerItemChange}
                                            emptyMessage="No customer items added yet."
                                        />
                                    </div>
                                    {renderCustomFieldsForSection("sales")}
                                </div>

                                {/* PRICING TAB */}
                                <div
                                    data-section="pricing"
                                    data-section-label="Pricing"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'pricing' && (!itemCustom || !itemCustom.isSectionHidden('pricing')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('pricing', 6) : 6
                                    }}
                                >

                                    {/* Card 1: Price Management */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Price Management</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-pricing" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("purchase_price") && (
                                                <CustomFormField fieldname="purchase_price" section="pricing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="purchase_price" style={{ order: getFieldOrder("purchase_price", 1) }}>
                                                        <label>{getFieldProperty("purchase_price").label || "Purchase Price"} {isFieldRequired("purchase_price") && <span className="required-star">*</span>}</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input"
                                                            value={formData.purchase_price === 0 ? "" : formData.purchase_price}
                                                            onChange={e => {
                                                                const val = e.target.value;
                                                                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                                                    setFormData(prev => ({ ...prev, purchase_price: val }));
                                                                }
                                                            }}
                                                            onBlur={() => handleDecimalBlur("purchase_price")}
                                                            placeholder={getFieldProperty("purchase_price").placeholder || "0.00"}
                                                            style={{ textAlign: 'right' }}
                                                            disabled={isFieldReadOnly("purchase_price")} />
                                                        <div className="helper-text">Cost price for purchases</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("wholesale_price") && (
                                                <CustomFormField fieldname="wholesale_price" section="pricing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="wholesale_price" style={{ order: getFieldOrder("wholesale_price", 2) }}>
                                                        <label>{getFieldProperty("wholesale_price").label || "Wholesale Price"} {isFieldRequired("wholesale_price") && <span className="required-star">*</span>}</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input"
                                                            value={formData.wholesale_price === 0 ? "" : formData.wholesale_price}
                                                            onChange={e => {
                                                                const val = e.target.value;
                                                                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                                                    setFormData(prev => ({ ...prev, wholesale_price: val }));
                                                                }
                                                            }}
                                                            onBlur={() => handleDecimalBlur("wholesale_price")}
                                                            placeholder={getFieldProperty("wholesale_price").placeholder || "0.00"}
                                                            style={{ textAlign: 'right' }}
                                                            disabled={isFieldReadOnly("wholesale_price")} />
                                                        <div className="helper-text">Price for wholesale customers</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("retail_price") && (
                                                <CustomFormField fieldname="retail_price" section="pricing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="retail_price" style={{ order: getFieldOrder("retail_price", 3) }}>
                                                        <label>{getFieldProperty("retail_price").label || "Retail Price"} {isFieldRequired("retail_price") && <span className="required-star">*</span>}</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input"
                                                            value={formData.retail_price === 0 ? "" : formData.retail_price}
                                                            onChange={e => {
                                                                const val = e.target.value;
                                                                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                                                    setFormData(prev => ({ ...prev, retail_price: val }));
                                                                }
                                                            }}
                                                            onBlur={() => handleDecimalBlur("retail_price")}
                                                            placeholder={getFieldProperty("retail_price").placeholder || "0.00"}
                                                            style={{ textAlign: 'right' }}
                                                            disabled={isFieldReadOnly("retail_price")} />
                                                        <div className="helper-text">Recommended retail price</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("distributor_price") && (
                                                <CustomFormField fieldname="distributor_price" section="pricing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="distributor_price" style={{ order: getFieldOrder("distributor_price", 4) }}>
                                                        <label>{getFieldProperty("distributor_price").label || "Distributor Price"} {isFieldRequired("distributor_price") && <span className="required-star">*</span>}</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input"
                                                            value={formData.distributor_price === 0 ? "" : formData.distributor_price}
                                                            onChange={e => {
                                                                const val = e.target.value;
                                                                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                                                    setFormData(prev => ({ ...prev, distributor_price: val }));
                                                                }
                                                            }}
                                                            onBlur={() => handleDecimalBlur("distributor_price")}
                                                            placeholder={getFieldProperty("distributor_price").placeholder || "0.00"}
                                                            style={{ textAlign: 'right' }}
                                                            disabled={isFieldReadOnly("distributor_price")} />
                                                        <div className="helper-text">Price for distributors</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("currency") && (
                                                <CustomFormField fieldname="currency" section="pricing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="currency" style={{ order: getFieldOrder("currency", 5) }}>
                                                        <label>{getFieldProperty("currency").label || "Currency"} {isFieldRequired("currency") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={masterCurrencies}
                                                            value={currencySearchQuery}
                                                            onChange={(val) => {
                                                                setFormData(prev => ({ ...prev, currency: val }));
                                                                setCurrencySearchQuery(val);
                                                            }}
                                                            placeholder={getFieldProperty("currency").placeholder || "Search currencies..."}
                                                            entityName="Currency"
                                                            required={false}
                                                            disabled={isFieldReadOnly("currency")}
                                                        />
                                                        <div className="helper-text">Default currency for pricing</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {/* Custom Fields in Pricing */}
                                            {(getSectionCustomFields('pricing') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Card 2: Price Lists */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Price Lists</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <DataTable
                                            columns={[
                                                {
                                                    label: "Price List", field: "price_list", type: "select", width: "25%", required: true,
                                                    options: priceLists, entityName: "Price List",
                                                    onCreateNew: (index) => navigateAway('/price-lists/new', 'price_list_items', index),
                                                    onAdvancedSearch: () => openAdvSearch('price_list')
                                                },
                                                {
                                                    label: "Currency", field: "currency", type: "select", width: "15%",
                                                    options: masterCurrencies, entityName: "Currency",
                                                    onAdvancedSearch: () => openAdvSearch('currency')
                                                },
                                                { label: "Rate", field: "rate", type: "number", width: "20%", placeholder: "0.00", step: "any", inputAlign: "right" },
                                                { label: "Valid From", field: "valid_from", type: "date", width: "15%", placeholder: "From" },
                                                { label: "Valid To", field: "valid_to", type: "date", width: "15%", placeholder: "To" },
                                            ]}
                                            rows={formData.price_list_items}
                                            onAdd={addPriceListItemRow}
                                            onDelete={removePriceListItemRow}
                                            onRowChange={handlePriceListItemChange}
                                            emptyMessage="No price lists added yet."
                                        />
                                    </div>
                                    {renderCustomFieldsForSection("pricing")}
                                </div>

                                {/* TAX TAB */}
                                <div
                                    data-section="tax"
                                    data-section-label="Tax"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'tax' && (!itemCustom || !itemCustom.isSectionHidden('tax')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('tax', 7) : 7
                                    }}
                                >

                                    {/* Card 1: Tax Configuration */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Tax Configuration</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-tax" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("tax_category") && (
                                                <CustomFormField fieldname="tax_category" section="tax" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="tax_category" style={{ order: getFieldOrder("tax_category", 1) }}>
                                                        <label>{getFieldProperty("tax_category").label || "Tax Category"}{isFieldRequired("tax_category") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={taxCategories}
                                                            value={getTaxCategoryName(formData.tax_category)}
                                                            onChange={(val) => handleChange("tax_category", getTaxCategoryId(val))}
                                                            placeholder={getFieldProperty("tax_category").placeholder || "Select tax category..."}
                                                            entityName="Tax Category"
                                                            onCreateNew={() => navigateAway('/create-tax-category', 'tax_category')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => handleNavigateToTaxCategory(formData.tax_category)}
                                                            disabled={isFieldReadOnly("tax_category")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("gst_rate") && (
                                                <CustomFormField fieldname="gst_rate" section="tax" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="gst_rate" style={{ order: getFieldOrder("gst_rate", 2) }}>
                                                        <label>{getFieldProperty("gst_rate").label || "GST Rate (%)"}{isFieldRequired("gst_rate") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input" value={formData.gst_rate === 0 ? "" : formData.gst_rate}
                                                            onChange={e => handleChange("gst_rate", e.target.value)} onBlur={() => handleNumberBlur("gst_rate")}
                                                            placeholder={getFieldProperty("gst_rate").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("gst_rate")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("cgst") && (
                                                <CustomFormField fieldname="cgst" section="tax" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="cgst" style={{ order: getFieldOrder("cgst", 3) }}>
                                                        <label>{getFieldProperty("cgst").label || "CGST (%)"}{isFieldRequired("cgst") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input" value={formData.cgst === 0 ? "" : formData.cgst}
                                                            onChange={e => handleChange("cgst", e.target.value)} onBlur={() => handleNumberBlur("cgst")}
                                                            placeholder={getFieldProperty("cgst").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("cgst")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("sgst") && (
                                                <CustomFormField fieldname="sgst" section="tax" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="sgst" style={{ order: getFieldOrder("sgst", 4) }}>
                                                        <label>{getFieldProperty("sgst").label || "SGST (%)"}{isFieldRequired("sgst") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input" value={formData.sgst === 0 ? "" : formData.sgst}
                                                            onChange={e => handleChange("sgst", e.target.value)} onBlur={() => handleNumberBlur("sgst")}
                                                            placeholder={getFieldProperty("sgst").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("sgst")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("igst") && (
                                                <CustomFormField fieldname="igst" section="tax" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="igst" style={{ order: getFieldOrder("igst", 5) }}>
                                                        <label>{getFieldProperty("igst").label || "IGST (%)"}{isFieldRequired("igst") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input" value={formData.igst === 0 ? "" : formData.igst}
                                                            onChange={e => handleChange("igst", e.target.value)} onBlur={() => handleNumberBlur("igst")}
                                                            placeholder={getFieldProperty("igst").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("igst")} />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {/* Custom Fields in Tax */}
                                            {(getSectionCustomFields('tax') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Card 2: Tax Mappings */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Tax Mappings</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <DataTable
                                            columns={[
                                                {
                                                    label: "Tax Category", field: "tax_category", type: "select", width: "18%",
                                                    options: taxCategories, entityName: "Tax Category",
                                                    onCreateNew: (index) => navigateAway('/create-tax-category', 'tax_mappings', index),
                                                    onAdvancedSearch: () => openAdvSearch('tax_category'),
                                                    canNavigate: true,
                                                    onNavigateToDetail: (row) => handleNavigateToTaxCategory(row.tax_category)
                                                },
                                                { label: "Valid From", field: "valid_from", type: "date", width: "15%", placeholder: "From" },
                                                { label: "Valid To", field: "valid_to", type: "date", width: "15%", placeholder: "To" },
                                                { label: "Min Net Rate", field: "min_net_rate", type: "number", width: "12%", placeholder: "0", step: "any", inputAlign: "right" },
                                                { label: "Max Net Rate", field: "max_net_rate", type: "number", width: "12%", placeholder: "0", step: "any", inputAlign: "right" },
                                            ]}
                                            rows={formData.tax_mappings}
                                            onAdd={addTaxMappingRow}
                                            onDelete={removeTaxMappingRow}
                                            onRowChange={handleTaxMappingChange}
                                            emptyMessage="No tax mappings added yet."
                                        />
                                    </div>
                                    {renderCustomFieldsForSection("tax")}
                                </div>

                                {/* MANUFACTURING TAB */}
                                <div
                                    data-section="manufacturing"
                                    data-section-label="Manufacturing"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'manufacturing' && (!itemCustom || !itemCustom.isSectionHidden('manufacturing')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('manufacturing', 8) : 8
                                    }}
                                >

                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Manufacturing Settings</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-manufacturing" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("default_bom") && (
                                                <CustomFormField fieldname="default_bom" section="manufacturing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="default_bom" style={{ order: getFieldOrder("default_bom", 1) }}>
                                                        <label>{getFieldProperty("default_bom").label || "Default BOM"}{isFieldRequired("default_bom") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={boms}
                                                            value={formData.default_bom || ""}
                                                            onChange={(val) => handleChange("default_bom", val)}
                                                            placeholder={getFieldProperty("default_bom").placeholder || "Select Bill of Materials"}
                                                            entityName="BOM"
                                                            onDropdownOpen={refreshBOMs}
                                                            onCreateNew={() => navigateAway('/bom/new', 'default_bom')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => {
                                                                if (formData.default_bom) {
                                                                    navigate(`/bom/${encodeURIComponent(formData.default_bom)}`);
                                                                }
                                                            }}
                                                            disabled={isFieldReadOnly("default_bom")}
                                                        />
                                                        <div className="helper-text">Default Bill of Materials for manufacturing</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("routing") && (
                                                <CustomFormField fieldname="routing" section="manufacturing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="routing" style={{ order: getFieldOrder("routing", 2) }}>
                                                        <label>{getFieldProperty("routing").label || "Routing"}{isFieldRequired("routing") && <span className="required-star">*</span>}</label>
                                                        <input type="text" className="searchable-input" value={formData.routing || ''}
                                                            onChange={e => handleChange("routing", e.target.value)}
                                                            placeholder={getFieldProperty("routing").placeholder || "Production Routing"}
                                                            disabled={isFieldReadOnly("routing")} />
                                                        <div className="helper-text">Production routing/process flow</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("production_uom_id") && (
                                                <CustomFormField fieldname="production_uom_id" section="manufacturing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="production_uom_id" style={{ order: getFieldOrder("production_uom_id", 3) }}>
                                                        <label>{getFieldProperty("production_uom_id").label || "Production UOM"}{isFieldRequired("production_uom_id") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={uoms}
                                                            value={getUomName(formData.production_uom_id)}
                                                            onChange={(val) => handleChange("production_uom_id", getUomId(val))}
                                                            placeholder={getFieldProperty("production_uom_id").placeholder || "Select production UOM..."}
                                                            entityName="UOM"
                                                            onDropdownOpen={refreshUOMs}
                                                            onCreateNew={() => navigateAway('/uom/new', 'production_uom')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => handleNavigateToUom(formData.production_uom_id)}
                                                            disabled={isFieldReadOnly("production_uom_id")}
                                                        />
                                                        <div className="helper-text">UOM used in manufacturing processes</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("scrap_percentage") && (
                                                <CustomFormField fieldname="scrap_percentage" section="manufacturing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="scrap_percentage" style={{ order: getFieldOrder("scrap_percentage", 4) }}>
                                                        <label>{getFieldProperty("scrap_percentage").label || "Scrap Percentage (%)"}{isFieldRequired("scrap_percentage") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input" value={formData.scrap_percentage === 0 ? "" : formData.scrap_percentage}
                                                            onChange={e => handleChange("scrap_percentage", e.target.value)} onBlur={() => handleNumberBlur("scrap_percentage")}
                                                            placeholder={getFieldProperty("scrap_percentage").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("scrap_percentage")} />
                                                        <div className="helper-text">Expected scrap/waste during manufacturing</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("yield_percentage") && (
                                                <CustomFormField fieldname="yield_percentage" section="manufacturing" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="yield_percentage" style={{ order: getFieldOrder("yield_percentage", 5) }}>
                                                        <label>{getFieldProperty("yield_percentage").label || "Yield Percentage (%)"}{isFieldRequired("yield_percentage") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input" value={formData.yield_percentage === 0 ? "" : formData.yield_percentage}
                                                            onChange={e => handleChange("yield_percentage", e.target.value)} onBlur={() => handleNumberBlur("yield_percentage")}
                                                            placeholder={getFieldProperty("yield_percentage").placeholder || "0"} step="any"
                                                            disabled={isFieldReadOnly("yield_percentage")} />
                                                        <div className="helper-text">Expected yield from manufacturing process</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            <CustomFormField fieldname="make_to_stock" section="manufacturing" customization={itemCustom} showLabel={false}>
                                                <div className="form-group" data-fieldname="make_to_stock" style={{ gridColumn: 'span 2' }}>
                                                    <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                                        {!isFieldHidden("make_to_stock") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.make_to_stock} onChange={e => handleChange("make_to_stock", e.target.checked)}
                                                                    disabled={isFieldReadOnly("make_to_stock")} />
                                                                <span>{getFieldProperty("make_to_stock").label || "Make to Stock"}</span>
                                                            </label>
                                                        )}
                                                        {!isFieldHidden("make_to_order") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.make_to_order} onChange={e => handleChange("make_to_order", e.target.checked)}
                                                                    disabled={isFieldReadOnly("make_to_order")} />
                                                                <span>{getFieldProperty("make_to_order").label || "Make to Order"}</span>
                                                            </label>
                                                        )}
                                                        {!isFieldHidden("include_item_in_manufacturing") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.include_item_in_manufacturing !== false}
                                                                    onChange={e => handleChange("include_item_in_manufacturing", e.target.checked)}
                                                                    disabled={isFieldReadOnly("include_item_in_manufacturing")} />
                                                                <span>{getFieldProperty("include_item_in_manufacturing").label || "Include Item In Manufacturing"}</span>
                                                            </label>
                                                        )}
                                                        {!isFieldHidden("supply_raw_materials_for_purchase") && (
                                                            <label className="checkbox-wrapper">
                                                                <input type="checkbox" checked={formData.supply_raw_materials_for_purchase || false}
                                                                    onChange={e => handleChange("supply_raw_materials_for_purchase", e.target.checked)}
                                                                    disabled={isFieldReadOnly("supply_raw_materials_for_purchase")} />
                                                                <span>{getFieldProperty("supply_raw_materials_for_purchase").label || "Supply Raw Materials for Purchase"}</span>
                                                            </label>
                                                        )}
                                                    </div>
                                                </div>
                                            </CustomFormField>
                                            {/* Custom Fields in Manufacturing */}
                                            {(getSectionCustomFields('manufacturing') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    {renderCustomFieldsForSection("manufacturing")}
                                </div>

                                {/* QUALITY TAB */}
                                <div
                                    data-section="quality"
                                    data-section-label="Quality"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'quality' && (!itemCustom || !itemCustom.isSectionHidden('quality')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('quality', 9) : 9
                                    }}
                                >

                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Quality Settings</h3>
                                                <p className="clp-section-desc">Basic details and specifications</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-quality" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("quality_inspection_required") && (
                                                <CustomFormField fieldname="quality_inspection_required" section="quality" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="quality_inspection_required" style={{ order: getFieldOrder("quality_inspection_required", 1) }}>
                                                        <label className="checkbox-wrapper">
                                                            <input type="checkbox" checked={formData.quality_inspection_required || false}
                                                                onChange={e => handleChange("quality_inspection_required", e.target.checked)}
                                                                disabled={isFieldReadOnly("quality_inspection_required")} />
                                                            <span>{getFieldProperty("quality_inspection_required").label || "Quality Inspection Required"}</span>
                                                        </label>
                                                        <div className="helper-text">Enable quality inspection for this item</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("incoming_inspection") && (
                                                <CustomFormField fieldname="incoming_inspection" section="quality" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="incoming_inspection" style={{ order: getFieldOrder("incoming_inspection", 2) }}>
                                                        <label className="checkbox-wrapper">
                                                            <input type="checkbox" checked={formData.incoming_inspection || false}
                                                                onChange={e => handleChange("incoming_inspection", e.target.checked)}
                                                                disabled={isFieldReadOnly("incoming_inspection")} />
                                                            <span>{getFieldProperty("incoming_inspection").label || "Incoming Inspection"}</span>
                                                        </label>
                                                        <div className="helper-text">Inspect items when received</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("outgoing_inspection") && (
                                                <CustomFormField fieldname="outgoing_inspection" section="quality" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="outgoing_inspection" style={{ order: getFieldOrder("outgoing_inspection", 3) }}>
                                                        <label className="checkbox-wrapper">
                                                            <input type="checkbox" checked={formData.outgoing_inspection || false}
                                                                onChange={e => handleChange("outgoing_inspection", e.target.checked)}
                                                                disabled={isFieldReadOnly("outgoing_inspection")} />
                                                            <span>{getFieldProperty("outgoing_inspection").label || "Outgoing Inspection"}</span>
                                                        </label>
                                                        <div className="helper-text">Inspect items before dispatch</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {/* Custom Fields in Quality */}
                                            {(getSectionCustomFields('quality') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    {renderCustomFieldsForSection("quality")}
                                </div>

                                {/* ACCOUNTING TAB */}
                                <div
                                    data-section="accounting"
                                    data-section-label="Accounting"
                                    data-section-columns="2"
                                    style={{
                                        display: activeTab === 'accounting' && (!itemCustom || !itemCustom.isSectionHidden('accounting')) ? 'block' : 'none',
                                        order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder('accounting', 10) : 10
                                    }}
                                >

                                    {/* Card 1: Deferred Accounting */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Deferred Accounting</h3>
                                                <p className="clp-section-desc">Deferred revenue and deferred expense settings</p>
                                            </div>
                                        </div>
                                        <div className="checkbox-grid">
                                            {!isFieldHidden("enable_deferred_expense") && (
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={formData.enable_deferred_expense || false}
                                                        onChange={e => handleChange("enable_deferred_expense", e.target.checked)}
                                                        disabled={isFieldReadOnly("enable_deferred_expense")} />
                                                    <span>{getFieldProperty("enable_deferred_expense").label || "Deferred Expense"}</span>
                                                </label>
                                            )}
                                            {!isFieldHidden("enable_deferred_revenue") && (
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={formData.enable_deferred_revenue || false}
                                                        onChange={e => handleChange("enable_deferred_revenue", e.target.checked)}
                                                        disabled={isFieldReadOnly("enable_deferred_revenue")} />
                                                    <span>{getFieldProperty("enable_deferred_revenue").label || "Deferred Revenue"}</span>
                                                </label>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card 2: Default Accounts */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Default Accounts</h3>
                                                <p className="clp-section-desc">Income, expense, inventory accounts, and cost center</p>
                                            </div>
                                        </div>
                                        <div className="two-col-grid">
                                            <div id="slot-section-accounting" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            {!isFieldHidden("income_account") && (
                                                <CustomFormField fieldname="income_account" section="accounting" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="income_account" style={{ order: getFieldOrder("income_account", 1) }}>
                                                        <label>{getFieldProperty("income_account").label || "Income Account"}{isFieldRequired("income_account") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={accounts}
                                                            value={formData.income_account || ""}
                                                            onChange={(val) => handleChange("income_account", val)}
                                                            placeholder={getFieldProperty("income_account").placeholder || "Select income account..."}
                                                            entityName="Account"
                                                            onCreateNew={() => navigateAway('/accounts/new', 'income_account')}
                                                            disabled={isFieldReadOnly("income_account")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("expense_account") && (
                                                <CustomFormField fieldname="expense_account" section="accounting" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="expense_account" style={{ order: getFieldOrder("expense_account", 2) }}>
                                                        <label>{getFieldProperty("expense_account").label || "Expense Account"}{isFieldRequired("expense_account") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={accounts}
                                                            value={formData.expense_account || ""}
                                                            onChange={(val) => handleChange("expense_account", val)}
                                                            placeholder={getFieldProperty("expense_account").placeholder || "Select expense account..."}
                                                            entityName="Account"
                                                            onCreateNew={() => navigateAway('/accounts/new', 'expense_account')}
                                                            disabled={isFieldReadOnly("expense_account")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("inventory_account") && (
                                                <CustomFormField fieldname="inventory_account" section="accounting" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="inventory_account" style={{ order: getFieldOrder("inventory_account", 3) }}>
                                                        <label>{getFieldProperty("inventory_account").label || "Inventory Account"}{isFieldRequired("inventory_account") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={accounts}
                                                            value={formData.inventory_account || ""}
                                                            onChange={(val) => handleChange("inventory_account", val)}
                                                            placeholder={getFieldProperty("inventory_account").placeholder || "Select inventory account..."}
                                                            entityName="Account"
                                                            onCreateNew={() => navigateAway('/accounts/new', 'inventory_account')}
                                                            disabled={isFieldReadOnly("inventory_account")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("cost_center") && (
                                                <CustomFormField fieldname="cost_center" section="accounting" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="cost_center" style={{ order: getFieldOrder("cost_center", 4) }}>
                                                        <label>{getFieldProperty("cost_center").label || "Cost Center"}{isFieldRequired("cost_center") && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={costCenters}
                                                            value={formData.cost_center || ''}
                                                            onChange={(val) => handleChange("cost_center", val)}
                                                            placeholder={getFieldProperty("cost_center").placeholder || "Select cost center..."}
                                                            entityName="Cost Center"
                                                            onCreateNew={handleNavigateToCreateCostCenter}
                                                            disabled={isFieldReadOnly("cost_center")}
                                                        />
                                                        <div className="helper-text">Default cost center for accounting</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {!isFieldHidden("standard_cost") && (
                                                <CustomFormField fieldname="standard_cost" section="accounting" customization={itemCustom} showLabel={false}>
                                                    <div className="form-group" data-fieldname="standard_cost" style={{ order: getFieldOrder("standard_cost", 5) }}>
                                                        <label>{getFieldProperty("standard_cost").label || "Standard Cost"}{isFieldRequired("standard_cost") && <span className="required-star">*</span>}</label>
                                                        <input type="number" className="searchable-input" value={formData.standard_cost === 0 ? "" : formData.standard_cost}
                                                            onChange={e => handleChange("standard_cost", e.target.value)} onBlur={() => handleNumberBlur("standard_cost")}
                                                            placeholder={getFieldProperty("standard_cost").placeholder || "0.00"} step="any"
                                                            disabled={isFieldReadOnly("standard_cost")} />
                                                        <div className="helper-text">Standard cost for inventory valuation</div>
                                                    </div>
                                                </CustomFormField>
                                            )}
                                            {/* Custom Fields in Accounting */}
                                            {(getSectionCustomFields('accounting') || []).map(cf => (
                                                <DynamicCustomField
                                                    key={cf.fieldname}
                                                    field={cf}
                                                    value={getFieldValue(cf.fieldname)}
                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Card 3: Company Defaults */}
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">03</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Company Defaults</h3>
                                                <p className="clp-section-desc">Company-specific default accounts and warehouses</p>
                                            </div>
                                        </div>
                                        <DataTable
                                            columns={[
                                                {
                                                    label: "Company", field: "company", type: "select", width: "18%", required: true,
                                                    options: companies, entityName: "Company",
                                                    onCreateNew: (index) => navigateAway('/companies/new', 'company_defaults_company', index),
                                                    onAdvancedSearch: () => openAdvSearch('company'),
                                                    canNavigate: true,
                                                    onNavigateToDetail: (row) => handleNavigateToCompany(row.company)
                                                },
                                                {
                                                    label: "Default Warehouse", field: "default_warehouse", type: "select", width: "18%",
                                                    options: warehouses, entityName: "Warehouse",
                                                    onCreateNew: (index) => navigateAway('/warehouses/new', 'company_defaults_warehouse', index),
                                                    onAdvancedSearch: () => { setPendingWarehouseField('company_default'); openAdvSearch('warehouse'); },
                                                    canNavigate: true,
                                                    onNavigateToDetail: (row) => handleNavigateToWarehouse(row.default_warehouse)
                                                },
                                                {
                                                    label: "Default Price List", field: "default_price_list", type: "select", width: "18%",
                                                    options: priceLists, entityName: "Price List",
                                                    onCreateNew: (index) => navigateAway('/price-lists/new', 'company_defaults_price_list', index),
                                                    onAdvancedSearch: () => openAdvSearch('price_list')
                                                },
                                                {
                                                    label: "Income Account", field: "income_account", type: "select", width: "18%",
                                                    options: accounts, entityName: "Account",
                                                    onCreateNew: (index) => navigateAway('/accounts/new', 'company_defaults_income_account', index),
                                                    onAdvancedSearch: () => openAdvSearch('account')
                                                },
                                                {
                                                    label: "Expense Account", field: "expense_account", type: "select", width: "18%",
                                                    options: accounts, entityName: "Account",
                                                    onCreateNew: (index) => navigateAway('/accounts/new', 'company_defaults_expense_account', index),
                                                    onAdvancedSearch: () => openAdvSearch('account')
                                                },
                                            ]}
                                            rows={formData.company_defaults}
                                            onAdd={addCompanyDefaultRow}
                                            onDelete={removeCompanyDefaultRow}
                                            onRowChange={handleCompanyDefaultChange}
                                            emptyMessage="No company defaults added yet."
                                        />
                                    </div>
                                    {renderCustomFieldsForSection("accounting")}
                                </div>

                                {/* USER-DEFINED CUSTOM SECTIONS */}
                                {(itemCustom?.getCustomSections ? itemCustom.getCustomSections() : [])
                                    .filter(sec => !TABS.some(t => t.id === sec.key || t.label === sec.label) && sec.key !== 'variants')
                                    .map((sec, sIdx) => {
                                        const activeTabObj = visibleTabs.find(t => t.id === activeTab || t.key === activeTab || t.label === activeTab);
                                        const isActive =
                                            activeTab === sec.key ||
                                            activeTab === `custom-sec-${sec.key}` ||
                                            activeTab === sec.id ||
                                            Boolean(itemCustom?.doesSectionBelongToTab?.(sec, activeTabObj || activeTab));
                                        const isHidden = itemCustom.isSectionHidden(sec.key) || itemCustom.isSectionHidden(sec.label) || sec.hidden;
                                        const secCustomFields = Array.from(new Set([
                                            ...(itemCustom.getSectionCustomFields(sec.key) || []),
                                            ...(sec.label ? (itemCustom.getSectionCustomFields(sec.label) || []) : [])
                                        ].map(f => f.fieldname))).map(fn => {
                                            return (itemCustom.getSectionCustomFields(sec.key).find(f => f.fieldname === fn) ||
                                                itemCustom.getSectionCustomFields(sec.label).find(f => f.fieldname === fn));
                                        }).filter(Boolean);

                                        return (
                                            <div
                                                key={sec.key || `custom-sec-${sIdx}`}
                                                data-section={sec.key}
                                                data-section-label={sec.label || sec.title || `Custom Section ${sIdx + 1}`}
                                                data-section-columns={sec.columns || 2}
                                                style={{
                                                    display: isActive && !isHidden ? 'block' : 'none',
                                                    order: itemCustom && typeof itemCustom.getSectionOrder === 'function' ? itemCustom.getSectionOrder(sec.key, 11 + sIdx) : (11 + sIdx)
                                                }}
                                            >
                                                <div className="form-section-card">
                                                    <div className="section-title-wrapper">
                                                        <div className="section-number">{(11 + sIdx).toString().padStart(2, '0')}</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">{sec.label || `Custom Section ${sIdx + 1}`}</h3>
                                                            <p className="clp-section-desc">{sec.desc || 'Custom section configured for Item'}</p>
                                                        </div>
                                                    </div>
                                                    <div className="two-col-grid">
                                                        <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                        <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                        {sec.label && <div id={`slot-section-${toSnake(sec.label)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>}
                                                        <div id={`slot-section-custom-sec-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                        {secCustomFields.map(cf => (
                                                            <div key={cf.fieldname} className="form-group" data-fieldname={cf.fieldname}>
                                                                <DynamicCustomField
                                                                    field={cf}
                                                                    value={getFieldValue(cf.fieldname)}
                                                                    onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                                    disabled={isFieldReadOnly(cf.fieldname)}
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </form>
                        </div>
                    </div>

                    {/* FOOTER */}
                    <div className="modal-footer">
                        <span>
                            Fields marked <span style={{ color: '#ef4444' }}>*</span> are required
                        </span>
                    </div>

                    {/* Sub-modals */}
                    {activeSubModal === 'new-item-group' && createPortal(
                        <div className="sub-modal-overlay" onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                closeSubModal();
                            }
                        }}>
                            <div data-no-close="true" onClick={e => e.stopPropagation()}>
                                <ItemGroupCreate
                                    isOpen={true}
                                    onClose={closeSubModal}
                                    onSuccess={async (newGroup) => {
                                        await refreshItemGroups();
                                        if (newGroup?.name) handleChange("item_group_id", newGroup.id);
                                        closeSubModal();
                                    }}
                                    // Add navigation props if ItemGroupCreate supports them
                                    navigate={navigate}
                                />
                            </div>
                        </div>,
                        document.body
                    )}

                    {activeSubModal === 'new-uom' && createPortal(
                        <div
                            className="sub-modal-overlay"
                            onMouseDown={(e) => {
                                if (e.target === e.currentTarget) closeSubModal();
                            }}
                        >
                            <div
                                data-no-close="true"
                                onClick={e => e.stopPropagation()}
                                onMouseDown={e => e.stopPropagation()}
                            >
                                <UOMModal
                                    isOpen={true}
                                    onClose={closeSubModal}
                                    onSuccess={async (newUom) => {
                                        // newUom is the full response object from the server
                                        const newUomId = newUom?.id || null;
                                        const newUomName = newUom?.uom_name || "";

                                        // Fetch fresh list so dropdown has the new UOM
                                        const freshData = await refreshUOMs();

                                        // Double-check: find by name if ID lookup fails
                                        const foundUom = freshData?.find(u => u.id === newUomId)
                                            || freshData?.find(u => u.uom_name === newUomName);
                                        const resolvedId = foundUom?.id || newUomId;

                                        // Set the correct field
                                        if (pendingUomField === 'stock_uom') {
                                            handleChange("stock_uom_id", resolvedId);
                                        } else if (pendingUomField === 'purchase_uom') {
                                            handleChange("purchase_uom_id", resolvedId);
                                        } else if (pendingUomField === 'sales_uom') {
                                            handleChange("sales_uom_id", resolvedId);
                                        } else if (pendingUomField === 'manufacturing_uom') {
                                            handleChange("manufacturing_uom_id", resolvedId);
                                        } else if (pendingUomField === 'weight_uom') {
                                            handleChange("weight_uom_id", resolvedId);
                                        } else if (pendingUomField === 'production_uom') {
                                            handleChange("production_uom_id", resolvedId);
                                        } else if (pendingUomField === 'uom_conv') {
                                            setFormData(prev => ({
                                                ...prev,
                                                uom_conversions: [
                                                    ...(prev.uom_conversions || []),
                                                    {
                                                        uom_id: resolvedId,
                                                        conversion_factor: 1,
                                                        is_default_purchase: false,
                                                        is_default_sales: false
                                                    }
                                                ]
                                            }));
                                        }

                                        setPendingUomField(null);
                                        closeSubModal();
                                    }}
                                />
                            </div>
                        </div>,
                        document.body
                    )}

                    {activeSubModal === 'new-account' && createPortal(
                        <div
                            className="sub-modal-overlay"
                            onMouseDown={(e) => {
                                if (e.target === e.currentTarget) {
                                    closeSubModal();
                                }
                            }}
                        >
                            <div
                                data-no-close="true"
                                onClick={e => e.stopPropagation()}
                                onMouseDown={e => e.stopPropagation()}
                            >
                                <AccountModal
                                    isOpen={true}
                                    onClose={closeSubModal}
                                    onSuccess={async (newAccount) => {
                                        const freshData = await refreshAccounts();
                                        if (newAccount?.account_name && pendingAccountField) {
                                            handleChange(pendingAccountField, newAccount.account_name);
                                        }
                                        setPendingAccountField(null);
                                        closeSubModal();
                                    }}
                                />
                            </div>
                        </div>,
                        document.body
                    )}



                    {activeSubModal === 'new-company' && createPortal(
                        <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                            <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                                <CompanyCreateModal
                                    isOpen={true}
                                    onClose={closeSubModal}
                                    onSuccess={async (newCompany) => {
                                        await refreshCompanies();
                                        if (newCompany?.company_name && editingCompanyIndex !== null) {
                                            const found = companiesData.find(c => c.company_name === newCompany.company_name);
                                            if (found) {
                                                handleCompanyDefaultChange(editingCompanyIndex, "company", found.company_name);
                                                setEditingCompanyIndex(null);
                                            }
                                        }
                                        closeSubModal();
                                    }}
                                    isEditing={false}
                                />
                            </div>
                        </div>,
                        document.body
                    )}

                    {showPriceListModal && createPortal(
                        <PriceListModal
                            isOpen={true}
                            onClose={() => setShowPriceListModal(false)}
                            onSubmit={async (newPriceList) => {
                                const lists = await refreshPriceLists();
                                if (newPriceList?.price_list_name && pendingPriceListRowIndex !== null) {
                                    const found = lists?.find(pl => pl.price_list_name === newPriceList.price_list_name);
                                    if (found) {
                                        handlePriceListItemChange(pendingPriceListRowIndex, 'price_list', found.price_list_name);
                                        setPendingPriceListRowIndex(null);
                                    }
                                }
                                setShowPriceListModal(false);
                            }}
                            initialData={null}
                            isEditing={false}
                        />,
                        document.body
                    )}

                    {activeSubModal === 'new-tax-category' && createPortal(
                        <div
                            className="sub-modal-overlay"
                            onMouseDown={(e) => {
                                if (e.target === e.currentTarget) {
                                    closeSubModal();
                                }
                            }}
                        >
                            <div
                                data-no-close="true"
                                onClick={e => e.stopPropagation()}
                                onMouseDown={e => e.stopPropagation()}
                            >
                                <TaxCategoryModal
                                    isOpen={true}
                                    onClose={closeSubModal}
                                    onSubmit={async (newTaxCategory) => {
                                        await refreshTaxCategories();
                                        if (newTaxCategory?.title && pendingTaxCategoryField === 'tax_category') {
                                            handleChange("tax_category", newTaxCategory.id);
                                            setPendingTaxCategoryField(null);
                                        }
                                        closeSubModal();
                                    }}
                                />
                            </div>
                        </div>,
                        document.body
                    )}

                    {activeSubModal === 'new-item-attribute' && createPortal(
                        <div
                            className="sub-modal-overlay"
                            onMouseDown={(e) => {
                                // Only close if clicking the overlay itself, not its children
                                if (e.target === e.currentTarget) {
                                    closeSubModal();
                                }
                            }}
                        >
                            <div
                                data-no-close="true"
                                onClick={e => e.stopPropagation()}
                                onMouseDown={e => e.stopPropagation()} // ? ADD THIS LINE
                            >
                                <ItemAttributeModal
                                    isOpen={true}
                                    onClose={closeSubModal}
                                    onSuccess={async (newAttribute) => {
                                        const freshData = await refreshItemAttributes();
                                        if (newAttribute?.attribute_name && editingVariantAttributeIndex !== null) {
                                            const foundAttr = freshData?.find(a =>
                                                (a.attribute_name || a.name) === newAttribute.attribute_name
                                            );
                                            if (foundAttr) {
                                                handleVariantAttributeChange(
                                                    editingVariantAttributeIndex,
                                                    "attribute",
                                                    foundAttr.attribute_name || foundAttr.name
                                                );
                                                setEditingVariantAttributeIndex(null);
                                            }
                                        }
                                        closeSubModal();
                                    }}
                                    initialData={null}
                                    isEditing={false}
                                />
                            </div>
                        </div>,
                        document.body
                    )}

                    {showWarehouseModal && createPortal(
                        <WarehouseModal
                            isOpen={true}
                            onClose={() => setShowWarehouseModal(false)}
                            onSubmit={async (newWarehouse) => {  // ? CHANGED from onSuccess to onSubmit
                                await refreshWarehouses();
                                if (newWarehouse?.warehouse_name && pendingWarehouseField) {
                                    const newWarehouseId = getWarehouseId(newWarehouse.warehouse_name);
                                    if (pendingWarehouseField === 'default_warehouse') {
                                        handleChange("default_warehouse", newWarehouseId);
                                    } else if (pendingWarehouseField === 'purchase_warehouse') {
                                        handleChange("default_purchase_warehouse", newWarehouseId);
                                    } else if (pendingWarehouseField === 'sales_warehouse') {
                                        handleChange("default_sales_warehouse", newWarehouseId);
                                    } else if (pendingWarehouseField === 'transit_warehouse') {
                                        handleChange("transit_warehouse", newWarehouseId);
                                    } else if (pendingWarehouseField === 'auto_reorder') {
                                        const newReorders = [...(formData.auto_reorder || [])];
                                        newReorders.push({
                                            warehouse: newWarehouse.warehouse_name,
                                            request_for: "",
                                            reorder_level: 0,
                                            reorder_qty: 0,
                                            material_request_type: "Purchase"
                                        });
                                        setFormData(prev => ({ ...prev, auto_reorder: newReorders }));
                                    } else if (pendingWarehouseField === 'company_default') {
                                        // Handle company default warehouse
                                        if (editingCompanyIndex !== null) {
                                            handleCompanyDefaultChange(editingCompanyIndex, "default_warehouse", newWarehouseId);
                                            setEditingCompanyIndex(null);
                                        }
                                    }
                                    setPendingWarehouseField(null);
                                }
                                setShowWarehouseModal(false);
                            }}
                        />,
                        document.body
                    )}

                    {showCreateCustomerModal && createPortal(
                        <div className="sub-modal-overlay" onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setShowCreateCustomerModal(false);
                            }
                        }}>
                            <div data-no-close="true" onClick={e => e.stopPropagation()}>
                                <CustomerModal
                                    isOpen={true}
                                    onClose={() => setShowCreateCustomerModal(false)}
                                    onSuccess={async (newCustomer) => {
                                        await refreshCustomerItems();
                                        if (newCustomer?.customer_name && editingCustomerItemIndex !== null) {
                                            const found = customerNamesData.find(c => c.customer_name === newCustomer.customer_name);
                                            if (found) {
                                                handleCustomerItemChange(editingCustomerItemIndex, "customer", found.customer_name);
                                                setEditingCustomerItemIndex(null);
                                            }
                                        }
                                        setShowCreateCustomerModal(false);
                                    }}
                                    // Add navigation props
                                    navigate={navigate}
                                    location={location}
                                />
                            </div>
                        </div>,
                        document.body
                    )}

                    {showCreateCustomerGroupModal && createPortal(
                        <CustomerGroupModal
                            isOpen={true}
                            onClose={() => setShowCreateCustomerGroupModal(false)}
                            onSuccess={async (newGroup) => {
                                await refreshCustomerGroups();
                                if (newGroup?.group_name && editingCustomerItemIndex !== null) {
                                    const found = customerItemGroupsData.find(g => g.group_name === newGroup.group_name);
                                    if (found) {
                                        handleCustomerItemChange(editingCustomerItemIndex, "customer_group", found.group_name);
                                        setEditingCustomerItemIndex(null);
                                    }
                                }
                                setShowCreateCustomerGroupModal(false);
                            }}
                        />,
                        document.body
                    )}

                    {/* SINGLE VARIANT MODAL */}
                    {showSingleVariantModal && createPortal(
                        <div style={{
                            position: 'fixed', inset: 0, background: 'rgba(15,14,30,0.65)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            zIndex: 1200, backdropFilter: 'blur(6px)'
                        }} onClick={() => setShowSingleVariantModal(false)}>
                            <div onClick={e => e.stopPropagation()} style={{
                                background: 'var(--clp-card-bg, #ffffff)', borderRadius: '6px', width: '480px',
                                maxWidth: '90vw', boxShadow: 'var(--clp-card-elevated-shadow, 0 25px 60px rgba(0,0,0,0.2))',
                                border: '1px solid var(--clp-border, #e2e8f0)',
                                animation: 'slideUp 0.25s cubic-bezier(0.16,1,0.3,1)',
                                overflow: 'hidden'
                            }}>
                                {/* Header */}
                                <div style={{
                                    padding: '20px 24px', borderBottom: '1px solid var(--clp-border, #e2e8f0)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                                }}>
                                    <div>
                                        <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--clp-text-primary, #0f172a)' }}>Create Single Variant</div>
                                        <div style={{ fontSize: '13px', color: 'var(--clp-text-muted, #64748b)', marginTop: '2px' }}>Select a value for each attribute</div>
                                    </div>
                                    <button onClick={() => setShowSingleVariantModal(false)} style={{
                                        background: 'var(--clp-btn-ghost-bg, #f1f5f9)', border: 'none', borderRadius: '8px',
                                        width: '32px', height: '32px', cursor: 'pointer', fontSize: '18px',
                                        color: 'var(--clp-btn-ghost-text, #64748b)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}>—</button>
                                </div>

                                {/* body */}
                                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {(formData.variant_attributes || []).filter(a => a.attribute).map((attr, idx) => (
                                        <div key={idx} className="form-group">
                                            <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--clp-text-secondary, #334155)', marginBottom: '6px', display: 'block' }}>
                                                {attr.attribute} <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            {(attributeOptions[attr.attribute] || []).length > 0 ? (
                                                <select
                                                    className="searchable-input"
                                                    value={singleVariantValues[attr.attribute] || ''}
                                                    onChange={e => setSingleVariantValues(prev => ({ ...prev, [attr.attribute]: e.target.value }))}
                                                    style={{ width: '100%', height: '42px', padding: '0 14px', border: '1.5px solid var(--clp-input-border, #e2e8f0)', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', background: 'var(--clp-input-bg, #ffffff)', color: 'var(--clp-text-primary, #0f172a)' }}
                                                >
                                                    <option value="">Select {attr.attribute}...</option>
                                                    {(attributeOptions[attr.attribute] || []).map((val, vi) => (
                                                        <option key={vi} value={typeof val === 'string' ? val : val.value || val.name}>
                                                            {typeof val === 'string' ? val : val.value || val.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <input
                                                    type="text"
                                                    className="searchable-input"
                                                    value={singleVariantValues[attr.attribute] || ''}
                                                    onChange={e => setSingleVariantValues(prev => ({ ...prev, [attr.attribute]: e.target.value }))}
                                                    placeholder={`Enter ${attr.attribute} value...`}
                                                    style={{ width: '100%', height: '42px', padding: '0 14px', border: '1.5px solid var(--clp-input-border, #e2e8f0)', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', background: 'var(--clp-input-bg, #ffffff)', color: 'var(--clp-text-primary, #0f172a)' }}
                                                />
                                            )}
                                            {attr.value && (
                                                <div style={{ fontSize: '12px', color: 'var(--clp-text-muted, #94a3b8)', marginTop: '4px' }}>
                                                    Suggested: <span style={{ color: 'var(--clp-primary, #099268)', fontWeight: 500, cursor: 'pointer' }}
                                                        onClick={() => setSingleVariantValues(prev => ({ ...prev, [attr.attribute]: attr.value }))}>
                                                        {attr.value}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    ))}

                                    {/* Preview */}
                                    {Object.values(singleVariantValues).some(v => v) && (
                                        <div style={{
                                            background: 'rgba(0, 168, 120, 0.12)', border: '1px solid rgba(0, 168, 120, 0.3)', borderRadius: '8px',
                                            padding: '12px 14px', fontSize: '13px', color: 'var(--clp-primary, #166534)'
                                        }}>
                                            <span style={{ fontWeight: 600 }}>Preview: </span>
                                            {formData.item_code}-{Object.entries(singleVariantValues).filter(([, v]) => v).map(([, v]) => v).join('-')}
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div style={{
                                    padding: '16px 24px', borderTop: '1px solid var(--clp-border, #e2e8f0)',
                                    display: 'flex', justifyContent: 'flex-end', gap: '10px', background: 'var(--clp-card-header-bg, #f8fafc)'
                                }}>
                                    <button onClick={() => setShowSingleVariantModal(false)} className="btn btn-secondary"
                                        style={{ height: '38px', padding: '0 20px', fontSize: '14px' }}>
                                        Cancel
                                    </button>
                                    <button onClick={handleCreateSingleVariant} className="btn btn-primary"
                                        style={{ height: '38px', padding: '0 20px', fontSize: '14px' }}>
                                        Create Variant
                                    </button>
                                </div>
                            </div>
                        </div>,
                        document.body
                    )}

                    {/* MULTIPLE VARIANTS MODAL */}
                    {showMultiVariantModal && createPortal(
                        <div style={{
                            position: 'fixed', inset: 0, background: 'rgba(15,14,30,0.65)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            zIndex: 1200, backdropFilter: 'blur(6px)'
                        }} onClick={() => setShowMultiVariantModal(false)}>
                            <div onClick={e => e.stopPropagation()} style={{
                                background: 'var(--clp-card-bg, #ffffff)', borderRadius: '6px', width: '560px',
                                maxWidth: '90vw', maxHeight: '80vh', display: 'flex', flexDirection: 'column',
                                boxShadow: 'var(--clp-card-elevated-shadow, 0 25px 60px rgba(0,0,0,0.2))',
                                border: '1px solid var(--clp-border, #e2e8f0)',
                                animation: 'slideUp 0.25s cubic-bezier(0.16,1,0.3,1)', overflow: 'hidden'
                            }}>
                                {/* Header */}
                                <div style={{
                                    padding: '20px 24px', borderBottom: '1px solid var(--clp-border, #e2e8f0)', flexShrink: 0,
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                                }}>
                                    <div>
                                        <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--clp-text-primary, #0f172a)' }}>Create Multiple Variants</div>
                                        <div style={{ fontSize: '13px', color: 'var(--clp-text-muted, #64748b)', marginTop: '2px' }}>
                                            Select values — all combinations will be generated
                                        </div>
                                    </div>
                                    <button onClick={() => setShowMultiVariantModal(false)} style={{
                                        background: 'var(--clp-btn-ghost-bg, #f1f5f9)', border: 'none', borderRadius: '8px',
                                        width: '32px', height: '32px', cursor: 'pointer', fontSize: '18px',
                                        color: 'var(--clp-btn-ghost-text, #64748b)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}>—</button>
                                </div>

                                {/* body */}
                                <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                    {(formData.variant_attributes || []).filter(a => a.attribute).map((attr, idx) => {
                                        const options = attributeOptions[attr.attribute] || [];
                                        const selected = multiVariantValues[attr.attribute] || [];
                                        // If no options from API, use the suggested value from the table
                                        const displayOptions = options.length > 0
                                            ? options.map(v => typeof v === 'string' ? v : v.value || v.name)
                                            : attr.value ? attr.value.split(',').map(s => s.trim()).filter(Boolean) : [];

                                        return (
                                            <div key={idx}>
                                                <div style={{
                                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                    marginBottom: '12px'
                                                }}>
                                                    <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--clp-text-primary, #0f172a)' }}>
                                                        {attr.attribute}
                                                        <span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--clp-text-muted, #94a3b8)', marginLeft: '8px' }}>
                                                            {selected.length} selected
                                                        </span>
                                                    </div>
                                                    {displayOptions.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const allSelected = selected.length === displayOptions.length;
                                                                setMultiVariantValues(prev => ({
                                                                    ...prev,
                                                                    [attr.attribute]: allSelected ? [] : [...displayOptions]
                                                                }));
                                                            }}
                                                            style={{
                                                                background: 'none', border: 'none', cursor: 'pointer',
                                                                fontSize: '13px', color: 'var(--clp-primary, #099268)', fontWeight: 600,
                                                                fontFamily: 'Inter, sans-serif'
                                                            }}
                                                        >
                                                            {selected.length === displayOptions.length ? 'Deselect All' : 'Select All'}
                                                        </button>
                                                    )}
                                                </div>

                                                {displayOptions.length > 0 ? (
                                                    <div style={{
                                                        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                                                        gap: '8px'
                                                    }}>
                                                        {displayOptions.map((opt, oi) => {
                                                            const isChecked = selected.includes(opt);
                                                            return (
                                                                <label key={oi} style={{
                                                                    display: 'flex', alignItems: 'center', gap: '8px',
                                                                    padding: '10px 12px', borderRadius: '8px', cursor: 'pointer',
                                                                    border: `1.5px solid ${isChecked ? 'var(--clp-primary, #099268)' : 'var(--clp-border, #e2e8f0)'}`,
                                                                    background: isChecked ? 'var(--clp-primary-tint, #f0fdf4)' : 'var(--clp-card-bg, #ffffff)',
                                                                    transition: 'all 0.15s', fontSize: '14px',
                                                                    color: isChecked ? 'var(--clp-primary, #099268)' : 'var(--clp-text-primary, #1e293b)', fontWeight: isChecked ? 600 : 400
                                                                }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={isChecked}
                                                                        onChange={e => {
                                                                            setMultiVariantValues(prev => ({
                                                                                ...prev,
                                                                                [attr.attribute]: e.target.checked
                                                                                    ? [...(prev[attr.attribute] || []), opt]
                                                                                    : (prev[attr.attribute] || []).filter(v => v !== opt)
                                                                            }));
                                                                        }}
                                                                        style={{ accentColor: '#099268', width: '15px', height: '15px', margin: 0, flexShrink: 0 }}
                                                                    />
                                                                    {opt}
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    /* No predefined options — free text entry */
                                                    <div>
                                                        <input
                                                            type="text"
                                                            placeholder={`Type ${attr.attribute} values separated by commas (e.g. Red, Blue, Green)`}
                                                            style={{
                                                                width: '100%', height: '42px', padding: '0 14px',
                                                                border: '1.5px solid var(--clp-input-border, #e2e8f0)', borderRadius: '8px',
                                                                fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none',
                                                                background: 'var(--clp-input-bg, #ffffff)', color: 'var(--clp-text-primary, #0f172a)'
                                                            }}
                                                            onBlur={e => {
                                                                const vals = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                                                                setMultiVariantValues(prev => ({ ...prev, [attr.attribute]: vals }));
                                                            }}
                                                            onFocus={e => {
                                                                e.target.style.borderColor = 'var(--clp-primary, #099268)';
                                                                e.target.style.boxShadow = '0 0 0 3px rgba(9,146,104,0.12)';
                                                            }}
                                                            onBlurCapture={e => {
                                                                e.target.style.borderColor = 'var(--clp-input-border, #e2e8f0)';
                                                                e.target.style.boxShadow = 'none';
                                                            }}
                                                            defaultValue={(multiVariantValues[attr.attribute] || []).join(', ')}
                                                        />
                                                        <div style={{ fontSize: '12px', color: 'var(--clp-text-muted, #94a3b8)', marginTop: '4px' }}>
                                                            Separate multiple values with commas
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {/* Combinations preview */}
                                    {(() => {
                                        const attrs = (formData.variant_attributes || []).filter(a => a.attribute);
                                        const allHaveValues = attrs.every(a => (multiVariantValues[a.attribute] || []).length > 0);
                                        if (!allHaveValues) return null;

                                        const keys = attrs.map(a => a.attribute);
                                        const combos = keys.reduce((acc, key) => {
                                            const vals = multiVariantValues[key] || [];
                                            if (acc.length === 0) return vals.map(v => ({ [key]: v }));
                                            return acc.flatMap(existing => vals.map(v => ({ ...existing, [key]: v })));
                                        }, []);

                                        return (
                                            <div style={{
                                                background: 'rgba(0, 168, 120, 0.12)', border: '1px solid rgba(0, 168, 120, 0.3)',
                                                borderRadius: '10px', padding: '16px'
                                            }}>
                                                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--clp-primary, #166534)', marginBottom: '10px' }}>
                                                    {combos.length} variant{combos.length !== 1 ? 's' : ''} will be created:
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                    {combos.slice(0, 20).map((combody, ci) => (
                                                        <span key={ci} style={{
                                                            background: 'rgba(0, 168, 120, 0.2)', color: 'var(--clp-primary, #166534)', padding: '3px 10px',
                                                            borderRadius: '6px', fontSize: '12px', fontWeight: 500
                                                        }}>
                                                            {formData.item_code}-{Object.values(combody).join('-')}
                                                        </span>
                                                    ))}
                                                    {combos.length > 20 && (
                                                        <span style={{ fontSize: '12px', color: 'var(--clp-text-muted, #64748b)', padding: '3px 8px' }}>
                                                            +{combos.length - 20} more
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>

                                {/* Footer */}
                                <div style={{
                                    padding: '16px 24px', borderTop: '1px solid var(--clp-border, #e2e8f0)', flexShrink: 0,
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--clp-card-header-bg, #f8fafc)'
                                }}>
                                    <div style={{ fontSize: '13px', color: 'var(--clp-text-muted, #64748b)' }}>
                                        {(() => {
                                            const attrs = (formData.variant_attributes || []).filter(a => a.attribute);
                                            const total = attrs.reduce((acc, a) => acc * Math.max((multiVariantValues[a.attribute] || []).length, 1), 1);
                                            const hasAny = attrs.some(a => (multiVariantValues[a.attribute] || []).length > 0);
                                            return hasAny ? `${total} combination${total !== 1 ? 's' : ''}` : 'Select values above';
                                        })()}
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button onClick={() => setShowMultiVariantModal(false)} className="btn btn-secondary"
                                            style={{ height: '38px', padding: '0 20px', fontSize: '14px' }}>
                                            Cancel
                                        </button>
                                        <button onClick={handleCreateMultiVariants} className="btn btn-primary"
                                            style={{ height: '38px', padding: '0 20px', fontSize: '14px' }}>
                                            Create Variants
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>,
                        document.body
                    )}

                    {/* Advanced Search Modal */}
                    {activeAdvSearch && (
                        <AdvancedSearchModal
                            title={activeAdvSearch.replace(/_/g, " ")}
                            options={
                                activeAdvSearch === 'item_group' ? itemGroups :
                                    activeAdvSearch === 'uom' ? uoms :
                                        activeAdvSearch === 'warehouse' ? warehouses :
                                            activeAdvSearch === 'company' ? companies :
                                                activeAdvSearch === 'price_list' ? priceLists :
                                                    activeAdvSearch === 'tax_category' ? taxCategories :
                                                        activeAdvSearch === 'supplier' ? suppliers :
                                                            activeAdvSearch === 'account' ? accounts :
                                                                activeAdvSearch === 'item_attribute' ? itemAttributes :
                                                                    activeAdvSearch === 'currency' ? masterCurrencies :
                                                                        activeAdvSearch === 'customer' ? customerNames :
                                                                            activeAdvSearch === 'customer_group' ? customerItemGroups :
                                                                                activeAdvSearch === 'cost_center' ? costCenters : [] // <--- ADDED COST CENTER
                            }
                            onSelect={(val) => {
                                if (activeAdvSearch === 'item_group') {
                                    handleChange("item_group_id", getGroupId(val));
                                } else if (activeAdvSearch === 'warehouse') {
                                    if (pendingWarehouseField === 'default_warehouse') {
                                        handleChange("default_warehouse", getWarehouseId(val));
                                    } else if (pendingWarehouseField === 'purchase_warehouse') {
                                        handleChange("default_purchase_warehouse", getWarehouseId(val));
                                    } else if (pendingWarehouseField === 'sales_warehouse') {
                                        handleChange("default_sales_warehouse", getWarehouseId(val));
                                    } else if (pendingWarehouseField === 'transit_warehouse') {
                                        handleChange("transit_warehouse", getWarehouseId(val));
                                    } else if (pendingWarehouseField === 'auto_reorder') {
                                        const newReorders = [...(formData.auto_reorder || [])];
                                        newReorders.push({ warehouse: val, request_for: "", reorder_level: 0, reorder_qty: 0, material_request_type: "Purchase" });
                                        setFormData(prev => ({ ...prev, auto_reorder: newReorders }));
                                    }
                                    setPendingWarehouseField(null);
                                } else if (activeAdvSearch === 'company') {
                                    if (editingCompanyIndex !== null) {
                                        handleCompanyDefaultChange(editingCompanyIndex, "company", val);
                                        setEditingCompanyIndex(null);
                                    }
                                } else if (activeAdvSearch === 'tax_category') {
                                    handleChange("tax_category", getTaxCategoryId(val));
                                } else if (activeAdvSearch === 'uom') {
                                    if (pendingUomField === 'stock_uom') {
                                        handleChange("stock_uom_id", getUomId(val));
                                    } else if (pendingUomField === 'purchase_uom') {
                                        handleChange("purchase_uom_id", getUomId(val));
                                    } else if (pendingUomField === 'sales_uom') {
                                        handleChange("sales_uom_id", getUomId(val));
                                    } else if (pendingUomField === 'manufacturing_uom') {
                                        handleChange("manufacturing_uom_id", getUomId(val));
                                    } else if (pendingUomField === 'weight_uom') {
                                        handleChange("weight_uom_id", getUomId(val));
                                    } else if (pendingUomField === 'uom_conv') {
                                        const newConversions = [...(formData.uom_conversions || [])];
                                        newConversions.push({ uom_id: getUomId(val), conversion_factor: 1, is_default_purchase: false, is_default_sales: false });
                                        setFormData(prev => ({ ...prev, uom_conversions: newConversions }));
                                    }
                                    setPendingUomField(null);
                                } else if (activeAdvSearch === 'account') {
                                    // Account selection handled by specific fields
                                } else if (activeAdvSearch === 'item_attribute') {
                                    if (editingVariantAttributeIndex !== null) {
                                        handleVariantAttributeChange(editingVariantAttributeIndex, "attribute", val);
                                        setEditingVariantAttributeIndex(null);
                                    }
                                } else if (activeAdvSearch === 'currency') {
                                    setFormData(prev => ({ ...prev, currency: val }));
                                    setCurrencySearchQuery(val);
                                } else if (activeAdvSearch === 'customer') {
                                    if (editingCustomerItemIndex !== null) {
                                        handleCustomerItemChange(editingCustomerItemIndex, "customer", val);
                                        setEditingCustomerItemIndex(null);
                                    }
                                } else if (activeAdvSearch === 'customer_group') {
                                    if (editingCustomerItemIndex !== null) {
                                        handleCustomerItemChange(editingCustomerItemIndex, "customer_group", val);
                                        setEditingCustomerItemIndex(null);
                                    }
                                } else if (activeAdvSearch === 'cost_center') { // <--- ADDED HANDLER FOR COST CENTER
                                    handleChange("cost_center", val);
                                }
                                closeSubModal();
                            }}
                            onClose={closeSubModal}
                        />
                    )}
                </div>
            </div>

            {/* Customize Form Modal */}
            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="ItemMaster"
                defaultSections={discoveredSections}
                onSave={() => {
                    if (itemCustom && typeof itemCustom.refresh === 'function') {
                        itemCustom.refresh();
                    }
                }}
            />
        </>
    );
}