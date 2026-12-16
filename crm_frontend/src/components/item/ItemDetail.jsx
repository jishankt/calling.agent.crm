import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { getBOMs } from "../../services/bomService";
import {
    ChevronLeft, Save, Package, User, Tag, Share2,
    Heart, MessageCircle, Paperclip, Plus, MoreVertical,
    Box, Scale, Barcode, Truck, DollarSign,
    Upload, Trash2, Building2, Layers, Calendar, Settings,
    ShoppingCart, Shield, Bold, Italic, Underline,
    Strikethrough, AlignLeft, AlignCenter, AlignRight,
    Link as LinkIcon, Image as ImageIcon, Code, Palette,
    Quote, Clock, Globe, CheckCircle2, AlertCircle, UserPlus,
    Paperclip as PaperclipIcon
} from "lucide-react";
import { createPortal } from "react-dom";

// Import all the modals
import ItemGroupCreate from "../item/ItemGroupCreate";
import UOMModal from "../uom/UOMModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import AccountModal from "../accounts/AccountModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import AddToDoModal from "../lead/AddToDoModal";
import PriceListModal from "../priceList/PriceListModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import CustomFormField from "../common/CustomFormField";
import { isMatchingSection, toSnake } from "../../utils/metaEngine";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import CustomerModal from "../customer/CustomerModal";
import CustomerGroupModal from "../customer/CustomerGroupModal";
import ItemAttributeModal from "../item/ItemAttributeModal";
import BarcodePreview from "./BarcodePreview";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import RecordSidebar from "../common/RecordSidebar";
import PermissionGuard from "../PermissionGuard";
import { useDocTypePermissions } from "../../hooks/usePermissions";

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
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');

  :root {
    --pl-shell-bg: #f8fafc;
    --pl-header-bg: #ffffff;
    --pl-header-border: #e2e8f0;
    --pl-card-bg: #ffffff;
    --pl-card-border: #e2e8f0;
    --pl-card-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02);
    --pl-card-title-color: #0f172a;
    --pl-field-label: #334155;
    --pl-field-desc: #64748b;
    --pl-input-bg: #ffffff;
    --pl-input-border: #cbd5e1;
    --pl-input-text: #0f172a;
    --pl-btn-secondary-bg: #ffffff;
    --pl-btn-secondary-border: #cbd5e1;
    --pl-btn-secondary-text: #334155;
    --pl-btn-secondary-hover-bg: #f8fafc;
    --pl-scrollbar-thumb: #cbd5e1;
    --pl-checkbox-desc: #64748b;
  }

  html[data-theme="dark"],
  [data-theme="dark"],
  :root:not([data-theme="light"]) {
    --pl-shell-bg: #0b131e;
    --pl-header-bg: #111A24;
    --pl-header-border: #263445;
    --pl-card-bg: #111A24;
    --pl-card-border: #263445;
    --pl-card-shadow: 0 4px 20px rgba(0,0,0,0.4);
    --pl-card-title-color: #ffffff;
    --pl-field-label: #CBD5E1;
    --pl-field-desc: #94A3B8;
    --pl-input-bg: #1B2430;
    --pl-input-border: #263445;
    --pl-input-text: #ffffff;
    --pl-btn-secondary-bg: #1B2430;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #CBD5E1;
    --pl-btn-secondary-hover-bg: #222d3d;
    --pl-scrollbar-thumb: #263445;
    --pl-checkbox-desc: #94A3B8;
  }

  *, *::before, *::after { 
    box-sizing: border-box; 
    margin: 0; 
    padding: 0; 
  }

  .pl-form-shell {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    background: var(--pl-shell-bg);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 13.5px;
  }

  /* Sticky Top Header */
  .clp-header, .pl-header {
    height: 48px;
    min-height: 48px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }
  html[data-theme="dark"] .clp-header,
  [data-theme="dark"] .clp-header,
  html[data-theme="dark"] .pl-header,
  [data-theme="dark"] .pl-header {
    background: #0D141D;
    border-color: #263445;
  }

  .clp-header-left, .pl-header-left {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 12px !important;
    min-width: 0 !important;
    flex: 0 1 auto !important;
    width: auto !important;
  }

  /* Back Button (Exact Match DetailsEmployee) */
  .uiverse-back-btn {
    position: relative;
    height: 28px;
    width: 98px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 10px;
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
  .uiverse-back-btn:hover .green-box,
  .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 11px;
    height: 11px;
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11px;
    font-weight: 600;
    color: #1e293b;
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
    pointer-events: none;
    padding-left: 20px;
    font-family: 'DM Sans', sans-serif;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }
  html[data-theme="dark"] .uiverse-back-btn,
  [data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .uiverse-back-btn:hover .green-box,
  html[data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  [data-theme="dark"] .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }
  .clp-title, .pl-title {
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: #0f172a;
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif !important;
  }
  html[data-theme="dark"] .clp-title,
  [data-theme="dark"] .clp-title,
  html[data-theme="dark"] .pl-title,
  [data-theme="dark"] .pl-title {
    color: #ffffff !important;
  }

  .clp-status-pill, .pl-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 7px;
    border-radius: 6px;
    font-size: 9.5px;
    font-weight: 700;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .clp-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #f59e0b;
    flex-shrink: 0;
  }
  .clp-status-pill.status-submitted {
    background: #ecfdf5;
    color: #065f46;
    border-color: #a7f3d0;
  }
  .clp-status-dot.status-submitted {
    background: #10b981;
  }
  .clp-status-pill.status-cancelled {
    background: #fef2f2;
    color: #991b1b;
    border-color: #fecaca;
  }
  .clp-status-dot.status-cancelled {
    background: #ef4444;
  }

  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html[data-theme="dark"] .pl-status-pill,
  [data-theme="dark"] .pl-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }
  html[data-theme="dark"] .clp-status-pill.status-submitted {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.3);
  }
  html[data-theme="dark"] .clp-status-pill.status-cancelled {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.3);
  }

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 28px;
    min-height: 28px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--pl-btn-secondary-border, #cbd5e1);
    background: var(--pl-btn-secondary-bg, #ffffff);
    color: var(--pl-btn-secondary-text, #334155);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
    text-decoration: none;
    font-family: inherit;
    outline: none;
  }
  .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg, #f8fafc);
    border-color: #94a3b8;
  }
  html[data-theme="dark"] .pl-btn-secondary {
    background: #111A24;
    border-color: #263445;
    color: #CBD5E1;
  }
  html[data-theme="dark"] .pl-btn-secondary:hover:not(:disabled) {
    background: #1B2430;
    border-color: #3b82f6;
    color: #ffffff;
  }

  /* 3D Primary Button (Matching DetailsDeliveryTrip) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.35);
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06);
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
    opacity: 0.15;
    mix-blend-mode: multiply;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12);
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d .button-inner {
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
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
  }
  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px);
  }
  .primary-btn-3d .button-inner span {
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
  }
  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }
  .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

  .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
  }
  .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    font-weight: 600 !important;
  }

  /* Blue 3D in Light Mode */
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact,
  :root:not([data-theme="dark"]) .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.15) !important;
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 600 !important;
  }

  /* Stepper Bar / Horizontal Tabs */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto;
    flex-shrink: 0;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .clp-stepper-bar::-webkit-scrollbar { height: 4px; }
  .clp-stepper-bar::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 4px; }

  .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0 12px;
    border-radius: 9px;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transform: none !important;
    transition: all 0.15s ease;
    user-select: none;
    white-space: nowrap;
  }
  .clp-step-item:not(.active):hover {
    background: var(--pl-shell-bg) !important;
    border-color: #cbd5e1 !important;
  }
  .clp-step-item.active {
    background: #eff6ff !important;
    border: 1px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15) !important;
  }
  .clp-step-badge {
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
  }
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }
  .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex !important;
    flex-direction: column;
  }
  .clp-step-title {
    display: inline-block !important;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--pl-card-title-color);
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-step-item.active .clp-step-title {
    color: #1d4ed8 !important;
    font-weight: 700;
  }

  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-step-item,
  body[data-theme="dark"] .clp-step-item,
  .dark .clp-step-item {
    background: #111A24 !important;
    border: none !important;
    box-shadow: none !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover,
  [data-theme="dark"] .clp-step-item:not(.active):hover,
  body[data-theme="dark"] .clp-step-item:not(.active):hover,
  .dark .clp-step-item:not(.active):hover {
    background: #16202e !important;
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
    color: #34d399 !important;
    font-weight: 700 !important;
  }

  /* Form Body & 2-Column Workspace Layout */
  .pl-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;
  }
  .pl-body::-webkit-scrollbar { width: 6px; }
  .pl-body::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .pl-layout {
    display: flex;
    gap: 24px;
    width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
  }
  .pl-summary-column {
    flex: 0 0 310px;
    min-width: 290px;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column;
      gap: 20px;
    }
    .pl-summary-column {
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
      position: static;
    }
    .ls-panel {
      max-height: none !important;
    }
  }

  @media (max-width: 900px) {
    .clp-stepper-bar {
      flex-wrap: wrap;
      gap: 6px;
    }
    .clp-step-item {
      min-width: calc(33.333% - 6px);
      flex: 1 1 calc(33.333% - 6px);
      padding: 0 8px;
      height: 34px !important;
    }
    .clp-step-title { font-size: 11.5px; }
  }

  .pl-form-container {
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  /* Form Section Cards - Separate Territory-style cards */
  .form-section-card {
    background: var(--pl-card-bg) !important;
    border: 1px solid var(--pl-card-border) !important;
    border-radius: 12px !important;
    padding: 20px 24px !important;
    box-shadow: var(--pl-card-shadow) !important;
    margin-bottom: 0 !important;
    overflow: visible;
  }

  .section-title-wrapper {
    margin-bottom: 18px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--pl-card-border);
  }

  .section-number,
  .clp-section-number-badge {
    width: 22px;
    height: 22px;
    min-width: 24px;
    padding: 0 4px;
    border-radius: 5px;
    background: #eff6ff !important;
    color: #2563eb !important;
    font-size: 10.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }

  [data-theme="dark"] .section-number,
  html[data-theme="dark"] .section-number,
  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
    border: 1px solid rgba(0, 168, 120, 0.3) !important;
  }

  .section-title-wrapper h3,
  .pl-section-title {
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: var(--pl-card-title-color) !important;
    margin: 0 !important;
    font-family: 'DM Sans', sans-serif !important;
  }

  .pl-section-divider {
    border-top: 1px solid var(--pl-card-border);
    margin: 22px 0;
  }

  /* Grid Layouts (Exact BOM Detail spacing: 36px column gap, 16px row gap) */
  .two-col-grid,
  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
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
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    column-gap: 28px;
    row-gap: 16px;
  }

  .checkbox-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 12px;
  }

  @media (max-width: 768px) {
    .two-col-grid, .three-col-grid, .checkbox-grid, .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
    }
    .pl-body { padding: 12px !important; }
    .pl-form-container { padding: 0 !important; border-radius: 0 !important; }
    .form-section-card { padding: 16px 12px !important; border-radius: 10px !important; }
    .clp-header, .pl-header { padding: 0 14px !important; }
  }

  .pl-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .form-group,
  .pl-field-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .form-group label:not(.checkbox-wrapper):not(.pl-checkbox-label),
  .pl-field-label {
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--pl-field-label) !important;
    font-family: inherit !important;
    margin-bottom: 1px !important;
  }
  .required-star,
  .pl-field-label .req {
    color: #ef4444 !important;
    margin-left: 2px !important;
    font-weight: 700 !important;
    font-size: 12px !important;
  }

  .helper-text,
  .pl-field-help {
    font-size: 11px !important;
    color: var(--pl-checkbox-desc);
    line-height: 1.35;
    margin-top: 2px;
    font-family: inherit !important;
  }

  /* Input & Select Styling (Exact BOM / Employee Detail 32px height) */
  .form-group input:not([type="checkbox"]):not([type="radio"]),
  .form-group select,
  .form-group .searchable-input,
  .searchable-input,
  .pl-input,
  .pl-select {
    height: 32px !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    border-radius: 7px !important;
    padding: 0 10px !important;
    color: var(--pl-input-text) !important;
    font-size: 12px !important;
    outline: none !important;
    transition: border-color 0.2s, box-shadow 0.2s !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: inherit !important;
  }
  .form-group input:not([type="checkbox"]):not([type="radio"]):focus,
  .form-group select:focus,
  .form-group .searchable-input:focus,
  .searchable-input:focus,
  .pl-input:focus,
  .pl-select:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
  }
  .form-group input:disabled,
  .form-group input[readonly],
  .pl-input:disabled,
  .pl-input[readonly] {
    background: #f8fafc !important;
    color: #475569 !important;
    cursor: default !important;
    border-color: #e2e8f0 !important;
  }
  html[data-theme="dark"] .form-group input:disabled,
  html[data-theme="dark"] .form-group input[readonly],
  [data-theme="dark"] .form-group input:disabled,
  [data-theme="dark"] .form-group input[readonly] {
    background: #0b0e17 !important;
    color: #cbd5e1 !important;
    border-color: #1e293b !important;
  }

  /* Checkbox Row Styling (Exact Employee Detail Replica - 15px box, clean text) */
  .checkbox-wrapper,
  .pl-checkbox-label {
    display: inline-flex !important;
    align-items: center !important;
    gap: 8px !important;
    cursor: pointer !important;
    user-select: none !important;
    font-size: 12.5px !important;
    color: var(--pl-checkbox-title, var(--pl-field-label)) !important;
    font-weight: 500 !important;
    font-family: inherit !important;
    padding: 4px 0 !important;
    margin: 0 !important;
    width: fit-content !important;
  }
  .checkbox-wrapper input[type="checkbox"],
  .pl-checkbox,
  .pl-form-shell input[type="checkbox"] {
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
    cursor: pointer !important;
    margin: 0 !important;
    padding: 0 !important;
    flex-shrink: 0 !important;
    border: 1.2px solid #cbd5e1 !important;
    background: #e2e8f0 !important;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05) !important;
    box-sizing: border-box !important;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease !important;
    display: inline-block !important;
    vertical-align: middle !important;
  }
  .checkbox-wrapper input[type="checkbox"]::before,
  .pl-checkbox::before,
  .pl-form-shell input[type="checkbox"]::before {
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
  .checkbox-wrapper input[type="checkbox"]::after,
  .pl-checkbox::after,
  .pl-form-shell input[type="checkbox"]::after {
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
  .checkbox-wrapper input[type="checkbox"]:checked,
  .pl-checkbox:checked,
  .pl-form-shell input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28) !important;
  }
  .checkbox-wrapper input[type="checkbox"]:checked::before,
  .pl-checkbox:checked::before,
  .pl-form-shell input[type="checkbox"]:checked::before {
    transform: translateX(14.5px) !important;
  }
  .checkbox-wrapper input[type="checkbox"]:checked::after,
  .pl-checkbox:checked::after,
  .pl-form-shell input[type="checkbox"]:checked::after {
    content: "✓" !important;
    left: 3.5px !important;
    right: auto !important;
    color: #ffffff !important;
    font-size: 9px !important;
    font-weight: 800 !important;
  }
  .checkbox-wrapper input[type="checkbox"]:disabled,
  .pl-checkbox:disabled,
  .pl-form-shell input[type="checkbox"]:disabled {
    opacity: 0.6 !important;
    cursor: not-allowed !important;
  }
  html[data-theme="dark"] .checkbox-wrapper input[type="checkbox"]:not(:checked),
  [data-theme="dark"] .checkbox-wrapper input[type="checkbox"]:not(:checked),
  html[data-theme="dark"] .pl-checkbox:not(:checked),
  [data-theme="dark"] .pl-checkbox:not(:checked) {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3) !important;
  }
  html[data-theme="dark"] .checkbox-wrapper input[type="checkbox"]:checked,
  [data-theme="dark"] .checkbox-wrapper input[type="checkbox"]:checked,
  html[data-theme="dark"] .pl-checkbox:checked,
  [data-theme="dark"] .pl-checkbox:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4) !important;
  }
  .checkbox-wrapper span,
  .pl-checkbox-label span {
    white-space: nowrap !important;
    font-size: 12.5px !important;
    font-weight: 500 !important;
    color: var(--pl-checkbox-title, #0f172a) !important;
    font-family: inherit !important;
    line-height: 1.2 !important;
  }
  html[data-theme="dark"] .checkbox-wrapper span,
  [data-theme="dark"] .checkbox-wrapper span {
    color: #e2e8f0 !important;
  }

  /* Child Data Table Styling (Exact Employee Detail Replica) */
  .child-table-container {
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    overflow-x: auto;
    background: var(--pl-card-bg);
    margin-top: 8px;
  }
  .child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    font-family: inherit;
  }
  .child-table th {
    background: var(--pl-shell-bg);
    color: var(--pl-field-label);
    font-size: 10.5px !important;
    font-weight: 600 !important;
    padding: 8px 12px;
    text-align: left;
    border-bottom: 1px solid var(--pl-card-border);
    white-space: nowrap;
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }
  .child-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--pl-card-border);
    color: var(--pl-input-text);
    vertical-align: middle;
    font-size: 12px !important;
  }
  .child-table tr:last-child td {
    border-bottom: none;
  }
  .child-table td input,
  .child-table td select {
    height: 28px !important;
    font-size: 11.5px !important;
    padding: 0 8px !important;
    border-radius: 6px !important;
    font-family: inherit !important;
  }
  .add-row-btn {
    margin-top: 10px;
    height: 28px;
    padding: 0 12px;
    background: var(--pl-card-bg);
    border: 1px dashed #2563eb;
    border-radius: 6px;
    color: #2563eb;
    font-size: 11.5px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.15s ease;
  }
  .add-row-btn:hover {
    background: #eff6ff;
    border-color: #1d4ed8;
    color: #1d4ed8;
  }
  html[data-theme="dark"] .add-row-btn,
  [data-theme="dark"] .add-row-btn {
    border-color: #00A878;
    color: #34d399;
    background: #111A24;
  }
  html[data-theme="dark"] .add-row-btn:hover,
  [data-theme="dark"] .add-row-btn:hover {
    background: rgba(0, 168, 120, 0.15);
    color: #34d399;
  }
  .delete-row-btn {
    padding: 4px;
    background: none;
    border: none;
    cursor: pointer;
    color: #ef4444;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .delete-row-btn:hover {
    background: rgba(239, 68, 68, 0.1);
  }
  .child-table-empty {
    padding: 24px 16px;
    text-align: center;
    color: var(--pl-field-desc);
    font-size: 12px;
  }

  /* Rich Text Editor Styling */
  .rich-editor-container {
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    overflow: hidden;
    background: var(--pl-card-bg);
  }
  .rich-editor-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    padding: 6px 10px;
    background: var(--pl-shell-bg);
    border-bottom: 1px solid var(--pl-card-border);
  }
  .rich-editor-toolbar button {
    padding: 4px 8px;
    height: 26px;
    border: 1px solid var(--pl-card-border);
    background: var(--pl-card-bg);
    border-radius: 5px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: var(--pl-field-label);
    transition: all 0.15s;
  }
  .rich-editor-toolbar button:hover {
    background: var(--pl-shell-bg);
    color: #2563eb;
    border-color: #2563eb;
  }
  .toolbar-divider {
    width: 1px;
    height: 16px;
    background: var(--pl-card-border);
    margin: 0 4px;
  }
  .rich-editor-content {
    min-height: 120px;
    padding: 12px;
    outline: none;
    font-size: 12.5px;
    line-height: 1.6;
    color: var(--pl-input-text);
    background: var(--pl-card-bg);
    font-family: 'Inter', sans-serif;
  }
  .rich-editor-content:empty::before {
    content: attr(data-placeholder);
    color: var(--pl-field-desc);
    pointer-events: none;
  }

  /* Live Summary Accordion Panel (Matching DetailsDeliveryTrip) */
  .ls-panel {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    overflow-y: auto;
    max-height: calc(100vh - 120px);
    box-shadow: var(--pl-card-shadow);
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px 11px;
    border-bottom: 1px solid var(--pl-card-border);
  }
  .ls-panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .ls-panel-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    flex-shrink: 0;
    background: #eff6ff;
    color: #2563eb;
  }
  .ls-panel-heading {
    font-size: 11px;
    font-weight: 800;
    color: var(--pl-card-title-color);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-panel-id {
    font-size: 11px;
    font-weight: 600;
    color: var(--pl-field-desc);
    letter-spacing: 0.02em;
    font-family: monospace;
  }

  .ls-section {
    border-bottom: 1px solid var(--pl-card-border);
  }
  .ls-section:last-of-type,
  .ls-section:last-child {
    border-bottom: none;
  }
  .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    cursor: pointer;
    transition: background 0.15s ease;
    gap: 8px;
    user-select: none;
  }
  .ls-row:hover {
    background: var(--pl-shell-bg);
  }
  .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .ls-row-icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #eff6ff;
    color: #2563eb;
  }
  .ls-row-label {
    font-size: 12.5px !important;
    font-weight: 600 !important;
    color: var(--pl-btn-secondary-text) !important;
    font-family: 'DM Sans', sans-serif !important;
    white-space: nowrap;
  }
  .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .ls-row-preview {
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--pl-field-desc) !important;
    white-space: nowrap;
    max-width: 110px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ls-chevron {
    width: 14px;
    height: 14px;
    color: var(--pl-field-desc);
    flex-shrink: 0;
    transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-chevron.open {
    transform: rotate(90deg);
  }

  .ls-body {
    overflow: hidden;
    max-height: 0;
    transition: max-height 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-body.open {
    max-height: 600px;
  }
  .ls-body-inner {
    padding: 4px 16px 12px;
    border-top: none;
  }
  .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 5px 0;
    border-bottom: none !important;
    gap: 8px;
  }
  .ls-kv:last-child {
    border-bottom: none !important;
  }
  .ls-k {
    font-size: 11px !important;
    color: var(--pl-field-desc);
    font-weight: 500 !important;
    white-space: nowrap;
  }
  .ls-v {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--pl-card-title-color);
    text-align: right;
    word-break: break-word;
    max-width: 160px;
  }

  /* Record Actions in sidebar - Single Unified Layer */
  .ls-record-wrap {
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 0;
    border-top: 1px solid var(--pl-card-border);
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 13px 16px 8px;
    border-bottom: none;
  }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: var(--pl-card-title-color);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-record-body {
    padding: 0;
  }
  .ls-record-body .record-sidebar-root {
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
    padding: 0 16px 8px 16px !important;
  }
  .ls-record-body .record-sidebar-row {
    padding: 9px 0 !important;
    border-bottom: 1px solid var(--pl-card-border) !important;
  }
  .ls-record-body .record-sidebar-row:last-child {
    border-bottom: none !important;
  }

  html[data-theme="dark"] .ls-record-wrap, [data-theme="dark"] .ls-record-wrap { border-color: #1E293B; }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-root, [data-theme="dark"] .ls-record-body .record-sidebar-root { background: transparent !important; border: none !important; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row, [data-theme="dark"] .ls-record-body .record-sidebar-row { border-color: #1E293B !important; }

  html[data-theme="dark"] .ls-panel-icon,
  html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-panel-icon,
  [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #00A878 !important;
  }

  /* Dropdown styling */
  .dropdown-item {
    padding: 8px 12px !important;
    cursor: pointer;
    font-size: 12.5px !important;
    line-height: 1.4 !important;
    min-height: 34px !important;
    box-sizing: border-box !important;
    display: flex !important;
    align-items: center !important;
    font-family: inherit !important;
    color: var(--pl-input-text);
    transition: background 0.15s, color 0.15s;
    border-bottom: 1px solid var(--pl-card-border);
  }
  .dropdown-item:last-child {
    border-bottom: none;
  }
  .dropdown-item:hover {
    background: var(--pl-shell-bg);
    color: #2563eb;
  }
  html[data-theme="dark"] .dropdown-item:hover,
  [data-theme="dark"] .dropdown-item:hover {
    color: #38bdf8;
  }

  /* Image Upload Box in Form */
  .image-upload-container {
    border: 2px dashed var(--pl-input-border);
    border-radius: 10px;
    padding: 28px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
    background: var(--pl-card-bg);
  }
  .image-upload-container:hover {
    border-color: #2563eb;
    background: var(--pl-shell-bg);
  }
  .image-preview {
    max-width: 180px;
    max-height: 180px;
    object-fit: contain;
    border-radius: 8px;
    border: 1px solid var(--pl-card-border);
  }

  /* Submodal overlay */
  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    backdrop-filter: blur(4px);
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes dropdownFade {
    from { opacity: 0; transform: translateY(-6px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

// SearchableSelect component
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
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

    const dropdownRef = useRef(null);
    const inputRef = useRef(null);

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

        const handleScroll = () => updateDropdownPosition();
        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleScroll);
        };
    }, [isOpen]);

    const safeOptions = Array.isArray(options) ? options : [];
    const filteredOptions = safeOptions.filter(opt => {
        if (!opt) return false;
        return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
    });

    return (
        <div className="form-group">
            {label && (
                <label>
                    {label}
                    {required && <span className="required-star"> *</span>}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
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
                            }
                        }}
                        onChange={(e) => {
                            const newVal = e.target.value;
                            setSearchTerm(newVal);
                            if (!newVal) onChange(newVal);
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
                                background: 'var(--pl-card-bg, #ffffff)',
                                border: '1px solid var(--pl-card-border, #e2e8f0)',
                                borderRadius: '8px',
                                boxShadow: 'var(--pl-card-shadow, 0 10px 25px rgba(15, 14, 30, 0.08))',
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                maxHeight: '250px',
                                animation: 'dropdownFade 0.2s ease',
                                pointerEvents: 'auto'
                            }}
                        >
                            {/* -- SEARCH BAR REMOVED -- */}
                            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '200px' }}>
                                {filteredOptions.length > 0 ? (
                                    filteredOptions.slice(0, 20).map(opt => (
                                        <div
                                            key={opt}
                                            className="dropdown-item"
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
                                    <div className="dropdown-item" style={{ color: "var(--pl-field-desc, #94a3b8)", fontStyle: "italic" }}>
                                        {searchTerm.trim() ? "No results found" : "Type to search..."}
                                    </div>
                                )}
                            </div>
                            <div style={{ borderTop: '1px solid var(--pl-card-border, #e2e8f0)', margin: '2px 0' }} />
                            {onCreateNew && (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "#2563eb", fontWeight: 600 }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onCreateNew();
                                        setIsOpen(false);
                                    }}
                                >
                                    + Create {getDoctypeAlias('New')} {entityName}
                                </div>
                            )}
                            {onAdvancedSearch && (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "#2563eb", fontWeight: 600 }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onAdvancedSearch();
                                        setIsOpen(false);
                                    }}
                                >
                                    🔍 Advanced Search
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

// RichTextEditor component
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
        onChange(content);
    };

    const execCommand = (command, valueParam = null) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(command, false, valueParam);
        onChange(editorRef.current.innerHTML);
    };

    return (
        <div className="rich-editor-container">
            <div className="rich-editor-toolbar">
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}><Bold size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }}><Italic size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }}><Underline size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('strikeThrough'); }}><Strikethrough size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyLeft'); }}><AlignLeft size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyCenter'); }}><AlignCenter size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyRight'); }}><AlignRight size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('formatBlock', '<blockquote>'); }}><Quote size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('formatBlock', '<pre>'); }}><Code size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); }}><LinkIcon size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); }}><ImageIcon size={14} /></button>
                <div className="toolbar-divider" />
                <div className="color-picker-wrapper">
                    <button type="button" onMouseDown={(e) => { e.preventDefault(); setShowColorPicker(!showColorPicker); }}><Palette size={14} /></button>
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
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('removeFormat'); }}>Clear</button>
            </div>
            <div
                ref={editorRef}
                className="rich-editor-content"
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                data-placeholder={placeholder}
            />
        </div>
    );
}

// DateInput component
function DateInput({ value, onChange, placeholder, className = "" }) {
    const inputRef = useRef(null);

    const handleWrapperClick = () => {
        if (inputRef.current) {
            inputRef.current.focus();
            inputRef.current.showPicker?.();
        }
    };

    return (
        <div className={`date-input-wrapper ${className}`} onClick={handleWrapperClick} style={{ position: 'relative', width: '100%', cursor: 'pointer' }}>
            <input ref={inputRef} type="date" className="searchable-input" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={{ width: '100%', cursor: 'pointer' }} />
            <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }}>
                <Calendar size={16} />
            </span>
        </div>
    );
}

// DataTable component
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
                                                    onAdvancedSearch={col.onAdvancedSearch}
                                                    canNavigate={col.canNavigate}
                                                    onNavigateToDetail={col.onNavigateToDetail ? () => col.onNavigateToDetail(row) : undefined}
                                                />
                                            ) : col.type === 'checkbox' ? (
                                                <input type="checkbox" checked={row[col.field] || false} onChange={(e) => onRowChange(index, col.field, e.target.checked)} style={{ width: '15px', height: '15px' }} />
                                            ) : col.type === 'number' ? (
                                                <input type="number" className="searchable-input" value={row[col.field] || ""} onChange={(e) => onRowChange(index, col.field, e.target.value)} placeholder={col.placeholder || ""} step={col.step || "any"} style={col.inputAlign ? { textAlign: col.inputAlign } : undefined} />
                                            ) : col.type === 'date' ? (
                                                <DateInput value={row[col.field] || ""} onChange={(val) => onRowChange(index, col.field, val)} placeholder={col.placeholder || ""} />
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
                                        <button type="button" className="delete-row-btn" onClick={() => onDelete(index)}><Trash2 size={14} /></button>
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

// ActivityHeatmap component
function ActivityHeatmap({ activities = [] }) {
    const generateHeatmapData = () => {
        const today = new Date();
        const oneYearAgo = new Date(today);
        oneYearAgo.setFullYear(today.getFullYear() - 1);

        const days = [];
        const current = new Date(oneYearAgo);

        while (current <= today) {
            const dateStr = current.toISOString().split('T')[0];
            const count = activities.filter(a => {
                const activityDate = new Date(a.created_at).toISOString().split('T')[0];
                return activityDate === dateStr;
            }).length;

            days.push({ date: new Date(current), count, dayOfWeek: current.getDay(), week: Math.floor((current - oneYearAgo) / (7 * 24 * 60 * 60 * 1000)) });
            current.setDate(current.getDate() + 1);
        }
        return days;
    };

    const heatmapData = generateHeatmapData();
    const weeks = [];
    let currentWeek = [];
    let currentWeekIndex = 0;

    heatmapData.forEach((day, index) => {
        if (day.week !== currentWeekIndex) {
            if (currentWeek.length > 0) weeks.push(currentWeek);
            currentWeek = [];
            currentWeekIndex = day.week;
        }
        currentWeek.push(day);
        if (index === heatmapData.length - 1) weeks.push(currentWeek);
    });

    const getColor = (count) => {
        if (count === 0) return '#ebedf0';
        if (count === 1) return '#9be9a8';
        if (count === 2) return '#40c463';
        if (count === 3) return '#30a14e';
        return '#216e39';
    };

    return (
        <div style={{ background: 'white', borderRadius: '6px', border: '1px solid #e2e8f0', padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Activity</div>
            </div>
            <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', padding: '10px 0' }}>
                {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        {week.map((day, dayIndex) => (
                            <div key={dayIndex} style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: getColor(day.count) }} />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ActivityFeed component
function ActivityFeed({ activities = [], currentUserEmail = "" }) {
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
        } catch (e) { return ''; }
    };

    const getUserDisplayName = (email) => {
        if (!email) return 'Unknown User';
        if (email === currentUserEmail) return 'You';
        const namePart = email.split('@')[0];
        const nameParts = namePart.split(/[._-]/);
        return nameParts.map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(' ');
    };

    if (!activities || activities.length === 0) {
        return <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>No activity recorded for this item yet.</div>;
    }

    return (
        <div>
            {activities.map((activity, index) => {
                const displayName = getUserDisplayName(activity.user_email);
                const initials = displayName === 'You' ? 'YOU' : displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                let description = activity.description || activity.action || 'made a change';

                return (
                    <div key={activity.id || index} style={{ display: 'flex', gap: '12px', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#64748b', flexShrink: 0 }}>
                            {initials}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div>
                                <span style={{ fontWeight: 500, color: '#1e293b' }}>{displayName}</span>
                                {' '}
                                <span style={{ color: '#64748b' }}>{description}</span>
                                <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '4px' }}>— {timeAgo(activity.created_at)}</span>
                            </div>
                        </div>
                    </div>
                );
            })}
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

const INITIAL_FORM = {
    item_code: "", item_name: "", alternate_name: "", description: "", image: "", brand: "",
    item_group_id: "", model_number: "", hsn_sac_code: "", barcode: "", barcode_type: "CODE128", sku: "", tags: "",
    qr_code: "", status: "Active", end_of_life: "", disabled_for_purchase: false,
    disabled_for_sales: false, disabled_for_manufacturing: false, is_stock_item: true,
    is_service_item: false, is_asset_item: false, is_manufactured_item: false,
    is_subcontracted_item: false, has_batch_no: false, has_serial_no: false,
    has_expiry_date: false, warranty_tracking: false, warranty_period: null,
    stock_uom_id: "", purchase_uom_id: "", sales_uom_id: "", manufacturing_uom_id: "",
    weight_uom_id: "", allow_fractional_qty: false, decimal_precision: 2,
    uom_conversions: [], disabled: false, maintain_stock: true, has_variants: false,
    allow_alternative_item: false, is_zero_rated: false, is_exempt: false,
    is_fixed_asset: false, opening_stock: 0, valuation_rate: 0, standard_selling_rate: 0,
    reorder_level: 0, reorder_qty: 0, safety_stock: 0, lead_time_days: 0,
    default_warehouse: "", default_purchase_warehouse: "", default_sales_warehouse: "",
    transit_warehouse: "", valuation_method: "FIFO", allow_negative_stock: false,
    shelf_life: null, warranty_days: null, barcodes: [], auto_reorder: [],
    preferred_supplier: "", min_order_qty: 0, max_order_qty: 0, purchase_lead_time: 0,
    last_purchase_rate: 0, allow_purchase: true, is_customer_provided_item: false,
    delivered_by_supplier: false, supplier_items: [], country_of_origin: "",
    selling_price: 0, min_selling_price: 0, max_discount: 0, grant_commission: false,
    allow_sales: true, customer_items: [], purchase_price: 0, wholesale_price: 0,
    retail_price: 0, distributor_price: 0, currency: localStorage.getItem("company_currency") || "INR", price_list_items: [],
    tax_category: "", gst_rate: 0, cgst: 0, sgst: 0, igst: 0, tax_mappings: [],
    default_bom: "", routing: "", production_uom_id: "", scrap_percentage: 0,
    yield_percentage: 0, make_to_stock: false, make_to_order: false,
    include_item_in_manufacturing: true, supply_raw_materials_for_purchase: false,
    quality_inspection_required: false, incoming_inspection: false, outgoing_inspection: false,
    length: null, width: null, height: null, volume: null, net_weight: null,
    gross_weight: null, weight_per_unit: null, pack_size: "", units_per_box: 0,
    units_per_carton: 0, pallet_quantity: 0, income_account: "", expense_account: "",
    inventory_account: "", cost_center: "", standard_cost: 0, enable_deferred_expense: false,
    enable_deferred_revenue: false, company_defaults: [], variant_based_on: "Item Attribute",
    manufacturer: "", variant_attributes: [], generated_variants: [], item_attributes: [],
    attachments: [],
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
    } catch (e) { return ''; }
};

export default function ItemDetail() {
    const { item_code } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeSubModal = searchParams.get('modal');
    const companyCurrency = useCompanyCurrency();

    const [form, setForm] = useState(INITIAL_FORM);
    const [originalItem, setOriginalItem] = useState(null);

    useEffect(() => {
        if (companyCurrency && (!form.currency || form.currency === "USD")) {
            setForm(prev => ({ ...prev, currency: companyCurrency }));
        }
    }, [companyCurrency]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [activeTab, setActiveTab] = useState("basic");
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [actionMenuOpen, setActionMenuOpen] = useState(false);
    const actionMenuRef = useRef(null);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("item-detail-form") || document.querySelector(".pl-form-container") || document.querySelector(".pl-form-shell");
        if (formEl) {
            setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
        }
        setShowCustomizeModal(true);
    };

    // Central Global DocType Customisation Hook for ItemMaster
    const itemCustom = useDocTypeCustomization("ItemMaster");
    const { canWrite } = useDocTypePermissions("Item");

    useEffect(() => {
        if (showCustomizeModal && !itemCustom?.hasSavedLayout) {
            const formEl = document.getElementById("item-detail-form") || document.querySelector(".pl-form-container") || document.querySelector(".pl-form-shell");
            if (formEl) {
                setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
            }
        }
    }, [showCustomizeModal, itemCustom?.hasSavedLayout]);
    const {
        getFieldProperty,
        isFieldHidden,
        isFieldRequired,
        isFieldReadOnly,
        getFieldValue,
        setFieldValue,
        prepareCustomFieldsForSave,
        getSectionCustomFields,
        getCustomSections,
        getSectionOrder,
        getFieldOrder,
        isSectionHidden,
        capabilities,
        customFields
    } = itemCustom;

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
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // Reference data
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
    const [itemAttributes, setItemAttributes] = useState([]);
    const [itemAttributesData, setItemAttributesData] = useState([]);
    const [customerItemGroups, setCustomerItemGroups] = useState([]);
    const [customerItemGroupsData, setCustomerItemGroupsData] = useState([]);
    const [customerNames, setCustomerNames] = useState([]);
    const [customerNamesData, setCustomerNamesData] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [costCentersData, setCostCentersData] = useState([]);
    const [countries, setCountries] = useState([]);
    const [countriesData, setCountriesData] = useState([]);
    const [masterCurrencies, setMasterCurrencies] = useState([]);
    const [barcodeTypes, setBarcodeTypes] = useState(DEFAULT_BARCODE_TYPES);
    const [isGeneratingBarcode, setIsGeneratingBarcode] = useState(false);
    const [barcodeGenError, setBarcodeGenError] = useState(null);

    const [users, setUsers] = useState([]);
    const [activities, setActivities] = useState([]);
    const [currentUserEmail, setCurrentUserEmail] = useState("");

    // Modal states
    const [showCreateItemGroupModal, setShowCreateItemGroupModal] = useState(false);
    const [showCreateUomModal, setShowCreateUomModal] = useState(false);
    const [showCreateWarehouseModal, setShowCreateWarehouseModal] = useState(false);
    const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] = useState(false);
    const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);
    const [showCreateCustomerGroupModal, setShowCreateCustomerGroupModal] = useState(false);
    const [showCreateItemAttributeModal, setShowCreateItemAttributeModal] = useState(false);
    const [showAddToDoModal, setShowAddToDoModal] = useState(false);

    // Pending fields
    const [pendingUomField, setPendingUomField] = useState(null);
    const [pendingWarehouseField, setPendingWarehouseField] = useState(null);
    const [pendingCompanyField, setPendingCompanyField] = useState(null);
    const [pendingPriceListField, setPendingPriceListField] = useState(null);
    const [pendingTaxCategoryField, setPendingTaxCategoryField] = useState(null);
    const [pendingSupplierField, setPendingSupplierField] = useState(null);
    const [pendingAccountField, setPendingAccountField] = useState(null);
    const [editingCompanyIndex, setEditingCompanyIndex] = useState(null);
    const [editingPriceListIndex, setEditingPriceListIndex] = useState(null);
    const [editingVariantAttributeIndex, setEditingVariantAttributeIndex] = useState(null);
    const [editingCustomerItemIndex, setEditingCustomerItemIndex] = useState(null);

    // Variant creation states
    const [showCreateDropdown, setShowCreateDropdown] = useState(false);
    const createDropdownRef = useRef(null);
    const [showViewDropdown, setShowViewDropdown] = useState(false);
    const viewDropdownRef = useRef(null);
    const [showSingleVariantModal, setShowSingleVariantModal] = useState(false);
    const [showMultiVariantModal, setShowMultiVariantModal] = useState(false);
    const [singleVariantValues, setSingleVariantValues] = useState({});
    const [multiVariantValues, setMultiVariantValues] = useState({});
    const [attributeOptions, setAttributeOptions] = useState({});
    const [variantCreating, setVariantCreating] = useState(false);
    const [showPriceListModal, setShowPriceListModal] = useState(false);

    // Live Summary Accordion State
    const [openSections, setOpenSections] = useState({
        overview: true,
        pricing: false,
        inventory: false,
    });

    const toggleSidebarSection = (sectionKey) => {
        setOpenSections(prev => ({
            ...prev,
            [sectionKey]: !prev[sectionKey]
        }));
    };

    // Record Actions State (Matching BOMDetail Exactly)
    const [assignedTo, setAssignedTo] = useState("");
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [tags, setTags] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        fetch(`${API_BASE_URL}/api/users`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setOwnerOptions(data);
                else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
                else if (data && Array.isArray(data.users)) setOwnerOptions(data.users);
            })
            .catch(() => { });
    }, []);



    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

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
        const found = taxCategoriesData.find(t => (t.title || t.name) === name);
        return found?.id || name;
    };
    const getTaxCategoryName = (id) => {
        if (!id) return "";
        const found = taxCategoriesData.find(t => t.id === id || (t.title || t.name) === id);
        return found?.title || found?.name || id;
    };
    const getSupplierId = (name) => {
        if (!name) return "";
        const found = suppliersData.find(s => s.supplier_name === name);
        return found?.id || name;
    };
    const getSupplierName = (id) => {
        if (!id) return "";
        const found = suppliersData.find(s => s.id === id);
        return found?.supplier_name || id;
    };
    const getPriceListId = (name) => {
        if (!name) return "";
        const found = priceListsData.find(pl => pl.price_list_name === name);
        return found?.id || name;
    };
    const getPriceListName = (id) => {
        if (!id) return "";
        const found = priceListsData.find(pl => pl.id === id);
        return found?.price_list_name || id;
    };
    const getAccountName = (idOrName, fallbackName = "") => {
        if (!idOrName) return fallbackName || "";
        const found = accountsData.find(a => a.id === idOrName || a.account_name === idOrName);
        return found?.account_name || fallbackName || idOrName;
    };

    // Fetch functions
    const fetchReferenceData = async () => {
        try {
            const endpoints = [
                { url: `${API_BASE_URL}/items/groups/?limit=500`, setter: (data) => { setItemGroupsData(data); setItemGroups(data.map(g => g.name)); } },
                { url: `${API_BASE_URL}/uom?limit=500`, setter: (data) => { setUomsData(data); setUoms(data.map(u => u.uom_name)); } },
                { url: `${API_BASE_URL}/warehouses?limit=500`, setter: (data) => { setWarehousesData(data); setWarehouses(data.map(w => w.warehouse_name)); } },
                { url: `${API_BASE_URL}/accounts?limit=500&is_group=false`, setter: (data) => { setAccountsData(data); setAccounts(data.map(a => a.account_name)); } },
                { url: `${API_BASE_URL}/suppliers?limit=500`, setter: (data) => { setSuppliersData(data); setSuppliers(data.map(s => s.supplier_name)); } },
                { url: `${API_BASE_URL}/companies?limit=500`, setter: (data) => { setCompaniesData(data); setCompanies(data.map(c => c.company_name)); } },
                { url: `${API_BASE_URL}/price-lists?limit=500`, setter: (data) => { setPriceListsData(data); setPriceLists(data.map(pl => pl.price_list_name)); } },
                { url: `${API_BASE_URL}/tax-categories?limit=500`, setter: (data) => { setTaxCategoriesData(data); setTaxCategories(data.map(t => t.title || t.name).filter(Boolean)); } },
                { url: `${API_BASE_URL}/item-attributes?limit=500`, setter: (data) => { setItemAttributesData(data); setItemAttributes(data.map(a => a.attribute_name || a.name)); } },
                { url: `${API_BASE_URL}/customers?limit=500`, setter: (data) => { setCustomerNamesData(data); setCustomerNames(data.map(c => c.customer_name)); } },
                { url: `${API_BASE_URL}/customer-groups?limit=500`, setter: (data) => { setCustomerItemGroupsData(data); setCustomerItemGroups(data.map(g => g.group_name)); } },
                { url: `${API_BASE_URL}/cost-centers?limit=500`, setter: (data) => { setCostCentersData(data); setCostCenters(data.map(c => c.cost_center_name)); } },
                { url: `${API_BASE_URL}/countries`, setter: (data) => { setCountriesData(data); setCountries(data.map(c => c.country_name)); } },
                {
                    url: `${API_BASE_URL}/currencies`, setter: (data) => {
                        const apiCurrencies = Array.isArray(data) ? data : (data.data || data.currencies || []);
                        const currencyNames = apiCurrencies.map(c => c.currency_name || c.name);
                        const topCurrencies = [companyCurrency, "INR", "USD", "EUR", "GBP", "JPY", "AUD", "CAD", "AED", "SGD", "CNY"].filter(Boolean);
                        setMasterCurrencies([...new Set([...topCurrencies, ...currencyNames])]);
                    }
                },
                { url: `${API_BASE_URL}/users`, setter: (data) => { if (data.users) setUsers(data.users); } },
                { url: `${API_BASE_URL}/items/barcode-types`, setter: (data) => { if (Array.isArray(data) && data.length > 0) setBarcodeTypes(data); } },
                { url: `${API_BASE_URL}/bom/?limit=500`, setter: (data) => { const arr = Array.isArray(data) ? data : (data.data || []); setBoms(arr.map(b => b.id).filter(Boolean)); } },
                { url: `${API_BASE_URL}/brands/?limit=500`, setter: (data) => { setBrandsData(data); setBrands(data.map(b => b.brand_name || b.name).filter(Boolean)); } },
            ];

            await Promise.all(endpoints.map(async ({ url, setter }) => {
                try {
                    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
                    if (res.ok) {
                        const data = await res.json();
                        const dataArray = extractDataArray(data);
                        setter(dataArray);
                    }
                } catch (e) { console.error(`Error fetching ${url}:`, e); }
            }));
        } catch (error) {
            console.error("Error fetching reference data:", error);
        }
    };

    const fetchItem = async (isCancelled = () => false) => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/${item_code}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (isCancelled()) return;
            if (res.ok) {
                const data = await res.json();
                if (isCancelled()) return;
                setOriginalItem(data);
                const enrichedBarcodes = (data.barcodes || []).map(b => ({
                    ...b,
                    uom: b.uom || b.uom_name || ""
                }));
                const navigatingBack = sessionStorage.getItem('navigatingFromItemDetail') === 'true';
                const savedDetail = sessionStorage.getItem('itemDetailFormData');
                if (!(navigatingBack && savedDetail)) {
                    setForm({ ...INITIAL_FORM, ...data, barcodes: enrichedBarcodes });
                }
                if (data?.assigned_to) setAssignedTo(data.assigned_to);
                if (data?.tags) {
                    setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(t => t.trim()).filter(Boolean));
                }
                setImagePreview(data.image);
                await fetchReferenceData();
                if (isCancelled()) return;

                if (navigatingBack && savedDetail) {
                    try {
                        const parsedData = JSON.parse(savedDetail);
                        const pendingField = sessionStorage.getItem('itemDetailPendingField');
                        const pendingIndexStr = sessionStorage.getItem('itemDetailPendingIndex');
                        const pendingIndex = (pendingIndexStr !== null && pendingIndexStr !== undefined && pendingIndexStr !== '') ? parseInt(pendingIndexStr, 10) : null;
                        const savedTab = sessionStorage.getItem('itemDetailActiveTab');

                        const lastCC = sessionStorage.getItem('newlyCreatedCostCenter') || sessionStorage.getItem('lastCreatedCostCenter') || location.state?.newCostCenter || location.state?.newCostCenterValue;
                        if (lastCC) {
                            parsedData.cost_center = lastCC;
                            sessionStorage.removeItem('lastCreatedCostCenter');
                            sessionStorage.removeItem('newlyCreatedCostCenter');
                        }

                        const lastIG = sessionStorage.getItem('newlyCreatedItemGroup');
                        if (lastIG) {
                            try {
                                const ig = JSON.parse(lastIG);
                                if (ig?.id || ig?.name) parsedData.item_group_id = ig.id || ig.name;
                            } catch (_) {
                                parsedData.item_group_id = lastIG;
                            }
                            sessionStorage.removeItem('newlyCreatedItemGroup');
                        }

                        const lastTC = sessionStorage.getItem('newlyCreatedTaxCategory');
                        if (lastTC) {
                            if (pendingField === 'tax_mappings' && pendingIndex !== null) {
                                if (!parsedData.tax_mappings) parsedData.tax_mappings = [];
                                if (parsedData.tax_mappings[pendingIndex]) parsedData.tax_mappings[pendingIndex].tax_category = lastTC;
                                else parsedData.tax_mappings.push({ tax_category: lastTC, valid_from: "", valid_to: "", min_net_rate: 0, max_net_rate: 0 });
                            } else {
                                parsedData.tax_category = lastTC;
                            }
                            sessionStorage.removeItem('newlyCreatedTaxCategory');
                        }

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
                            } else if (pendingField === 'purchase_uom' || pendingField === 'purchase_uom_id') {
                                parsedData.purchase_uom_id = uomId;
                            } else if (pendingField === 'sales_uom' || pendingField === 'sales_uom_id') {
                                parsedData.sales_uom_id = uomId;
                            } else if (pendingField === 'production_uom' || pendingField === 'production_uom_id') {
                                parsedData.production_uom_id = uomId;
                            } else if (pendingField === 'uom_conversions' || pendingField === 'uom_conv') {
                                if (!parsedData.uom_conversions) parsedData.uom_conversions = [];
                                if (pendingIndex !== null && parsedData.uom_conversions[pendingIndex]) parsedData.uom_conversions[pendingIndex].uom_id = uomId;
                                else parsedData.uom_conversions.push({ uom_id: uomId, conversion_factor: 1, is_default_purchase: false, is_default_sales: false });
                            } else if (pendingField === 'supplier_items_uom' && pendingIndex !== null) {
                                if (!parsedData.supplier_items) parsedData.supplier_items = [];
                                if (parsedData.supplier_items[pendingIndex]) parsedData.supplier_items[pendingIndex].purchase_uom = uomName;
                            }
                            sessionStorage.removeItem('newlyCreatedUOM');
                            sessionStorage.removeItem('newlyCreatedUom');
                        }

                        const lastWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
                        if (lastWarehouse) {
                            if (pendingField === 'default_warehouse') parsedData.default_warehouse = lastWarehouse;
                            else if (pendingField === 'default_purchase_warehouse' || pendingField === 'purchase_warehouse') parsedData.default_purchase_warehouse = lastWarehouse;
                            else if (pendingField === 'default_sales_warehouse' || pendingField === 'sales_warehouse') parsedData.default_sales_warehouse = lastWarehouse;
                            else if (pendingField === 'transit_warehouse') parsedData.transit_warehouse = lastWarehouse;
                            else if ((pendingField === 'auto_reorder_warehouse' || pendingField === 'auto_reorder') && pendingIndex !== null) {
                                if (!parsedData.auto_reorder) parsedData.auto_reorder = [];
                                if (parsedData.auto_reorder[pendingIndex]) parsedData.auto_reorder[pendingIndex].warehouse = lastWarehouse;
                                else parsedData.auto_reorder.push({ warehouse: lastWarehouse, request_for: "", reorder_level: 0, reorder_qty: 0, material_request_type: "Purchase" });
                            } else if (pendingField === 'auto_reorder_request_for' && pendingIndex !== null) {
                                if (!parsedData.auto_reorder) parsedData.auto_reorder = [];
                                if (parsedData.auto_reorder[pendingIndex]) parsedData.auto_reorder[pendingIndex].request_for = lastWarehouse;
                            } else if (pendingField === 'company_defaults_warehouse' && pendingIndex !== null) {
                                if (!parsedData.company_defaults) parsedData.company_defaults = [];
                                if (parsedData.company_defaults[pendingIndex]) parsedData.company_defaults[pendingIndex].default_warehouse = lastWarehouse;
                                else parsedData.company_defaults.push({ company: "", default_warehouse: lastWarehouse, default_price_list: "", income_account: "", expense_account: "" });
                            }
                            sessionStorage.removeItem('newlyCreatedWarehouse');
                        }

                        const lastAccount = sessionStorage.getItem('newlyCreatedAccount') || location.state?.newAccount;
                        if (lastAccount) {
                            if (pendingField === 'income_account') parsedData.income_account = lastAccount;
                            else if (pendingField === 'expense_account') parsedData.expense_account = lastAccount;
                            else if (pendingField === 'inventory_account') parsedData.inventory_account = lastAccount;
                            else if (pendingField === 'company_defaults_income_account' && pendingIndex !== null) {
                                if (!parsedData.company_defaults) parsedData.company_defaults = [];
                                if (parsedData.company_defaults[pendingIndex]) parsedData.company_defaults[pendingIndex].income_account = lastAccount;
                                else parsedData.company_defaults.push({ company: "", default_warehouse: "", default_price_list: "", income_account: lastAccount, expense_account: "" });
                            } else if (pendingField === 'company_defaults_expense_account' && pendingIndex !== null) {
                                if (!parsedData.company_defaults) parsedData.company_defaults = [];
                                if (parsedData.company_defaults[pendingIndex]) parsedData.company_defaults[pendingIndex].expense_account = lastAccount;
                                else parsedData.company_defaults.push({ company: "", default_warehouse: "", default_price_list: "", income_account: "", expense_account: lastAccount });
                            }
                            sessionStorage.removeItem('newlyCreatedAccount');
                        }

                        const lastPriceList = sessionStorage.getItem('newlyCreatedPriceList');
                        if (lastPriceList) {
                            if (pendingField === 'price_list_items' && pendingIndex !== null) {
                                if (!parsedData.price_list_items) parsedData.price_list_items = [];
                                if (parsedData.price_list_items[pendingIndex]) parsedData.price_list_items[pendingIndex].price_list = lastPriceList;
                                else parsedData.price_list_items.push({ price_list: lastPriceList, currency: parsedData.currency || companyCurrency || "INR", rate: 0, valid_from: "", valid_to: "" });
                            } else if (pendingField === 'company_defaults_price_list' && pendingIndex !== null) {
                                if (!parsedData.company_defaults) parsedData.company_defaults = [];
                                if (parsedData.company_defaults[pendingIndex]) parsedData.company_defaults[pendingIndex].default_price_list = lastPriceList;
                                else parsedData.company_defaults.push({ company: "", default_warehouse: "", default_price_list: lastPriceList, income_account: "", expense_account: "" });
                            }
                            sessionStorage.removeItem('newlyCreatedPriceList');
                        }

                        const lastCompany = sessionStorage.getItem('newlyCreatedCompany');
                        if (lastCompany) {
                            if (pendingField === 'company_defaults_company' && pendingIndex !== null) {
                                if (!parsedData.company_defaults) parsedData.company_defaults = [];
                                if (parsedData.company_defaults[pendingIndex]) parsedData.company_defaults[pendingIndex].company = lastCompany;
                                else parsedData.company_defaults.push({ company: lastCompany, default_warehouse: "", default_price_list: "", income_account: "", expense_account: "" });
                            }
                            sessionStorage.removeItem('newlyCreatedCompany');
                        }

                        const lastBrand = sessionStorage.getItem('newlyCreatedBrand');
                        if (lastBrand) {
                            parsedData.brand = lastBrand;
                            setBrands(prev => (prev.includes(lastBrand) ? prev : [...prev, lastBrand]));
                            sessionStorage.removeItem('newlyCreatedBrand');
                        }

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
                                    if (parsedData.supplier_items[idx]) parsedData.supplier_items[idx].supplier = supName;
                                    else parsedData.supplier_items.push({ supplier: supName, supplier_item_code: "", lead_time: 0, purchase_uom: "", rate: 0 });
                                } else {
                                    parsedData.preferred_supplier = supName;
                                }
                            }
                            sessionStorage.removeItem('itemCreatedSupplier');
                            sessionStorage.removeItem('newlyCreatedSupplier');
                            sessionStorage.removeItem('itemCreatingSupplierRowIndex');
                        }

                        const lastCustomer = sessionStorage.getItem('newlyCreatedCustomer') || location.state?.newCustomer;
                        if (lastCustomer) {
                            if (pendingField === 'customer_items_customer' && pendingIndex !== null) {
                                if (!parsedData.customer_items) parsedData.customer_items = [];
                                if (parsedData.customer_items[pendingIndex]) parsedData.customer_items[pendingIndex].customer = lastCustomer;
                                else parsedData.customer_items.push({ customer: lastCustomer, customer_group: "", ref_code: "" });
                            }
                            sessionStorage.removeItem('newlyCreatedCustomer');
                        }

                        const lastCustGroup = sessionStorage.getItem('newlyCreatedCustomerGroup');
                        if (lastCustGroup) {
                            if (pendingField === 'customer_items_customer_group' && pendingIndex !== null) {
                                if (!parsedData.customer_items) parsedData.customer_items = [];
                                if (parsedData.customer_items[pendingIndex]) parsedData.customer_items[pendingIndex].customer_group = lastCustGroup;
                                else parsedData.customer_items.push({ customer: "", customer_group: lastCustGroup, ref_code: "" });
                            }
                            sessionStorage.removeItem('newlyCreatedCustomerGroup');
                        }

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

                        const lastBOM = sessionStorage.getItem('newlyCreatedBOM');
                        if (lastBOM && pendingField === 'default_bom') {
                            parsedData.default_bom = lastBOM;
                            sessionStorage.removeItem('newlyCreatedBOM');
                        }

                        setForm(parsedData);
                        setIsDirty(true);
                        if (savedTab) setActiveTab(savedTab);
                    } catch (err) {
                        console.error("Error restoring detail form data:", err);
                    } finally {
                        sessionStorage.removeItem('navigatingFromItemDetail');
                        sessionStorage.removeItem('itemDetailFormData');
                        sessionStorage.removeItem('itemDetailActiveTab');
                        sessionStorage.removeItem('itemDetailPendingField');
                        sessionStorage.removeItem('itemDetailPendingIndex');
                        sessionStorage.removeItem('itemModalReturnPath');
                        sessionStorage.removeItem('itemReturnUrl');
                    }
                }
            } else if (res.status === 404) {
                navigate('/items');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchActivities = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/${item_code}/activities`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setActivities(data);
            } else {
                setActivities([]);
            }
        } catch (error) {
            console.error("Error fetching activities:", error);
            setActivities([]);
        }
    };

    const fetchAttributeValuesForVariant = async (attributeName) => {
        try {
            const res = await fetch(`${API_BASE_URL}/item-attributes?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                const found = dataArray.find(a =>
                    (a.attribute_name || a.name) === attributeName
                );
                // Try common field names for values
                return found?.values || found?.attribute_values || found?.options || [];
            }
        } catch (e) { console.error("Error fetching attribute values:", e); }
        return [];
    };

    const openSingleVariant = async () => {
        setShowCreateDropdown(false);
        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
        if (attrs.length === 0) {
            alert('Please add variant attributes first in the Variants tab.');
            return;
        }
        const opts = {};
        for (const attr of attrs) {
            opts[attr.attribute] = await fetchAttributeValuesForVariant(attr.attribute);
        }
        setAttributeOptions(opts);
        const initVals = {};
        attrs.forEach(a => { initVals[a.attribute] = ''; });
        setSingleVariantValues(initVals);
        setShowSingleVariantModal(true);
    };

    const openMultiVariant = async () => {
        setShowCreateDropdown(false);
        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
        if (attrs.length === 0) {
            alert('Please add variant attributes first in the Variants tab.');
            return;
        }
        const opts = {};
        for (const attr of attrs) {
            opts[attr.attribute] = await fetchAttributeValuesForVariant(attr.attribute);
        }
        setAttributeOptions(opts);
        const initVals = {};
        attrs.forEach(a => { initVals[a.attribute] = []; });
        setMultiVariantValues(initVals);
        setShowMultiVariantModal(true);
    };

    const generateCartesian = (attrs, values) => {
        return attrs.reduce((acc, key) => {
            const vals = values[key] || [];
            if (acc.length === 0) return vals.map(v => ({ [key]: v }));
            return acc.flatMap(existing => vals.map(v => ({ ...existing, [key]: v })));
        }, []);
    };

    const getAbbreviationOrValue = (attributeName, value) => {
        const opts = attributeOptions[attributeName] || [];
        const found = opts.find(o => (typeof o === 'object' ? o.value === value : o === value));
        return (found && found.abbreviation) ? found.abbreviation : value;
    };

    const handleCreateSingleVariant = async () => {
        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
        const missing = attrs.filter(a => !singleVariantValues[a.attribute]?.trim());
        if (missing.length > 0) {
            alert(`Please select a value for: ${missing.map(a => a.attribute).join(', ')}`);
            return;
        }
        setVariantCreating(true);
        try {
            const suffix = attrs.map(a => getAbbreviationOrValue(a.attribute, singleVariantValues[a.attribute])).filter(v => v?.trim()).join('-');
            const variantCode = `${form.item_code}-${suffix}`;
            const variantAttrRows = attrs.map(a => ({
                attribute: a.attribute,
                value: singleVariantValues[a.attribute]
            }));
            const payload = {
                ...form,
                item_code: variantCode,
                item_name: `${form.item_name} - ${suffix}`,
                item_group_id: form.item_group_id,
                stock_uom_id: form.stock_uom_id,
                variant_of: form.item_code,
                has_variants: false,
                variant_attributes: variantAttrRows,
                id: undefined,
                created_at: undefined,
                updated_at: undefined
            };
            setShowSingleVariantModal(false);
            navigate('/items/new', { state: { initialData: payload } });
        } catch (e) {
            alert('Error preparing variant');
        } finally {
            setVariantCreating(false);
        }
    };

    const handleCreateMultiVariants = async () => {
        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
        const hasAll = attrs.every(a => (multiVariantValues[a.attribute] || []).length > 0);
        if (!hasAll) {
            alert('Please select at least one value for each attribute.');
            return;
        }
        setVariantCreating(true);
        const keys = attrs.map(a => a.attribute);
        const combos = generateCartesian(keys, multiVariantValues);
        let created = 0, failed = 0;
        for (const combody of combos) {
            try {
                const suffix = Object.entries(combody).map(([attr, val]) => getAbbreviationOrValue(attr, val)).filter(v => v?.trim()).join('-');
                const variantCode = `${form.item_code}-${suffix}`;
                const variantAttrRows = Object.entries(combody).map(([attr, val]) => ({
                    attribute: attr, value: val
                }));
                const payload = {
                    item_code: variantCode,
                    item_name: `${form.item_name} - ${suffix}`,
                    item_group_id: form.item_group_id,
                    stock_uom_id: form.stock_uom_id,
                    variant_of: form.item_code,
                    has_variants: false,
                    variant_attributes: variantAttrRows,
                };
                const res = await fetch(`${API_BASE_URL}/items/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify(payload)
                });
                if (res.ok) created++;
                else failed++;
            } catch { failed++; }
        }
        setVariantCreating(false);
        alert(`Done! ${created} variant(s) created${failed > 0 ? `, ${failed} failed (may already exist)` : ''}.`);
        setShowMultiVariantModal(false);
        fetchActivities();
    };

    const fetchCurrentUser = async () => {
        try {
            const token = localStorage.getItem('access_token');
            if (!token) return;
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const decoded = JSON.parse(atob(base64));
            const userEmail = decoded.sub;
            setCurrentUserEmail(userEmail);
        } catch (error) {
            console.error("Failed to get user from token:", error);
        }
    };

    useEffect(() => {
        let isCancelled = false;
        fetchItem(() => isCancelled);
        fetchActivities();
        fetchCurrentUser();
        return () => { isCancelled = true; };
    }, [item_code]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (createDropdownRef.current && !createDropdownRef.current.contains(e.target)) {
                setShowCreateDropdown(false);
            }
            if (viewDropdownRef.current && !viewDropdownRef.current.contains(e.target)) {
                setShowViewDropdown(false);
            }
            if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
                setActionMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Handle change
    const handleChange = (field, value) => {
        const numericFields = ['opening_stock', 'valuation_rate', 'standard_selling_rate', 'reorder_level',
            'reorder_qty', 'safety_stock', 'lead_time_days', 'min_order_qty', 'max_order_qty',
            'purchase_lead_time', 'last_purchase_rate', 'selling_price', 'min_selling_price',
            'max_discount', 'purchase_price', 'wholesale_price', 'retail_price', 'distributor_price',
            'gst_rate', 'cgst', 'sgst', 'igst', 'scrap_percentage', 'yield_percentage',
            'units_per_box', 'units_per_carton', 'pallet_quantity', 'standard_cost',
            'length', 'width', 'height', 'volume', 'net_weight', 'gross_weight', 'weight_per_unit',
            'warranty_period', 'decimal_precision', 'shelf_life', 'warranty_days'];

        if (numericFields.includes(field)) {
            if (value === "" || value === null || value === undefined) {
                setForm(prev => ({ ...prev, [field]: "" }));
            } else {
                const numValue = parseFloat(value);
                setForm(prev => ({ ...prev, [field]: isNaN(numValue) ? 0 : numValue }));
            }
        } else {
            setForm(prev => ({ ...prev, [field]: value }));
        }
        setIsDirty(true);
    };

    const refreshBOMs = async () => {
        try {
            const data = await getBOMs({ limit: 500 });
            const arr = Array.isArray(data) ? data : (data?.data || []);
            setBoms(arr.map(b => b.id).filter(Boolean));
        } catch (e) { console.error("Refresh BOMs error:", e); }
    };

    const handleNumberBlur = (field) => {
        if (form[field] === "" || form[field] === null || form[field] === undefined) {
            setForm(prev => ({ ...prev, [field]: 0 }));
        }
    };

    const handleDecimalBlur = (field) => {
        const val = form[field];
        if (val === "" || val === null || val === undefined || isNaN(parseFloat(val))) {
            setForm(prev => ({ ...prev, [field]: 0 }));
        } else {
            setForm(prev => ({ ...prev, [field]: parseFloat(val).toFixed(2) }));
        }
    };

    const handleNavigateToCreateSupplier = (rowIndex = null) => {
        if (rowIndex !== null && rowIndex !== undefined) {
            sessionStorage.setItem('itemCreatingSupplierRowIndex', String(rowIndex));
            navigateAway('/create-supplier', 'supplier_items_supplier', rowIndex);
        } else {
            sessionStorage.removeItem('itemCreatingSupplierRowIndex');
            navigateAway('/create-supplier', 'preferred_supplier');
        }
    };

    const handleCheckboxChange = (field) => {
        setForm(prev => ({ ...prev, [field]: !prev[field] }));
        setIsDirty(true);
    };

    // Image upload
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            e.target.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
            handleChange("image", reader.result);
        };
        reader.readAsDataURL(file);

        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await fetch(`${API_BASE_URL}/items/${item_code}/image`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                const imageUrl = data.url.startsWith('http') ? data.url : `${API_BASE_URL.replace('/api', '')}${data.url}`;
                setImagePreview(imageUrl);
                handleChange("image", imageUrl);
            } else {
                const error = await res.json();
                setImagePreview(originalItem?.image || null);
                alert(error.detail || 'Failed to upload image');
            }
        } catch (error) {
            console.error('Image upload failed:', error);
            setImagePreview(originalItem?.image || null);
            alert('Error uploading image');
        } finally {
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    // Save
    const handleSave = async () => {
        setSaving(true);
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
            const safeFloat = (val) => { const n = parseFloat(val); return isNaN(n) ? 0 : n; };
            const safeInt = (val) => { const n = parseInt(val); return isNaN(n) ? 0 : n; };

            // Build UOM conversions
            const rawUomConversions = (form.uom_conversions || [])
                .filter(u => u.uom_id)
                .map(u => ({
                    uom_id: u.uom_id,
                    conversion_factor: safeFloat(u.conversion_factor) || 1,
                    is_default_purchase: u.is_default_purchase || false,
                    is_default_sales: u.is_default_sales || false,
                }));

            const seenUoms = new Map();
            rawUomConversions.forEach(u => seenUoms.set(u.uom_id, u));
            if (form.stock_uom_id && !seenUoms.has(form.stock_uom_id)) {
                seenUoms.set(form.stock_uom_id, {
                    uom_id: form.stock_uom_id,
                    conversion_factor: 1,
                    is_default_purchase: false,
                    is_default_sales: false,
                });
            }
            const uom_conversions = Array.from(seenUoms.values());


            const payload = {
                // 1. Basic Information
                item_code: form.item_code.trim(),
                item_name: form.item_name || form.item_code,
                alternate_name: emptyToNull(form.alternate_name),
                description: emptyToNull(form.description),
                image: emptyToNull(form.image),
                brand: emptyToNull(form.brand),
                item_group_id: form.item_group_id,
                model_number: emptyToNull(form.model_number),
                hsn_sac_code: emptyToNull(form.hsn_sac_code),
                barcode: emptyToNull(form.barcode),
                barcode_type: emptyToNull(form.barcode_type),
                sku: emptyToNull(form.sku),
                tags: emptyToNull(form.tags),
                status: form.status || "Active",
                end_of_life: emptyToNull(form.end_of_life),

                // 2. Flags & Settings
                disabled: form.disabled || false,
                maintain_stock: form.maintain_stock ?? true,
                has_variants: form.has_variants || false,
                allow_alternative_item: form.allow_alternative_item || false,
                is_zero_rated: form.is_zero_rated || false,
                is_exempt: form.is_exempt || false,
                is_fixed_asset: form.is_fixed_asset || false,
                is_stock_item: form.is_stock_item ?? true,
                is_service_item: form.is_service_item || false,
                is_asset_item: form.is_asset_item || false,
                is_manufactured_item: form.is_manufactured_item || false,
                is_subcontracted_item: form.is_subcontracted_item || false,
                has_batch_no: form.has_batch_no || false,
                has_serial_no: form.has_serial_no || false,
                has_expiry_date: form.has_expiry_date || false,
                warranty_tracking: form.warranty_tracking || false,
                warranty_period: form.warranty_period ? safeInt(form.warranty_period) : null,

                // 3. Values
                opening_stock: safeFloat(form.opening_stock),
                valuation_rate: safeFloat(form.valuation_rate),
                standard_selling_rate: safeFloat(form.standard_selling_rate),

                // 4. UOM
                stock_uom_id: form.stock_uom_id,
                purchase_uom_id: emptyToNull(form.purchase_uom_id),
                sales_uom_id: emptyToNull(form.sales_uom_id),
                manufacturing_uom_id: emptyToNull(form.manufacturing_uom_id),
                weight_uom_id: emptyToNull(form.weight_uom_id),
                production_uom_id: emptyToNull(form.production_uom_id),
                allow_fractional_qty: form.allow_fractional_qty || false,
                decimal_precision: safeInt(form.decimal_precision) || 2,
                uom_conversions: uom_conversions,

                // 5. Inventory
                reorder_level: safeFloat(form.reorder_level),
                reorder_qty: safeFloat(form.reorder_qty),
                safety_stock: safeFloat(form.safety_stock),
                lead_time_days: safeInt(form.lead_time_days),
                default_warehouse: emptyToNull(form.default_warehouse),
                default_purchase_warehouse: emptyToNull(form.default_purchase_warehouse),
                default_sales_warehouse: emptyToNull(form.default_sales_warehouse),
                transit_warehouse: emptyToNull(form.transit_warehouse),
                valuation_method: form.valuation_method || "FIFO",
                allow_negative_stock: form.allow_negative_stock || false,
                shelf_life: form.shelf_life ? safeInt(form.shelf_life) : null,
                warranty_days: form.warranty_days ? safeInt(form.warranty_days) : null,

                // 6. Child Tables (The missing piece)
                barcodes: (form.barcodes || []).filter(b => b.barcode).map(b => ({
                    barcode: b.barcode,
                    barcode_type: emptyToNull(b.barcode_type),
                    uom: emptyToNull(b.uom)
                })),
                auto_reorder: (form.auto_reorder || []).filter(a => a.warehouse).map(a => ({
                    warehouse: a.warehouse,
                    request_for: emptyToNull(a.request_for),
                    reorder_level: safeFloat(a.reorder_level),
                    reorder_qty: safeFloat(a.reorder_qty),
                    material_request_type: a.material_request_type || "Purchase"
                })),
                supplier_items: (form.supplier_items || []).filter(s => s.supplier).map(s => ({
                    supplier: s.supplier,
                    supplier_item_code: emptyToNull(s.supplier_item_code),
                    lead_time: safeInt(s.lead_time),
                    purchase_uom: emptyToNull(s.purchase_uom),
                    rate: safeFloat(s.rate)
                })),
                customer_items: (form.customer_items || []).filter(c => c.ref_code).map(c => {
                    const found = customerNamesData.find(cust => cust.customer_name === c.customer);
                    return {
                        customer: found ? found.id : (c.customer || ""),
                        customer_group: emptyToNull(c.customer_group),
                        ref_code: c.ref_code
                    };
                }),
                price_list_items: (form.price_list_items || []).filter(p => p.price_list).map(p => ({
                    price_list: p.price_list,
                    currency: p.currency || form.currency || companyCurrency || "INR",
                    rate: safeFloat(p.rate),
                    valid_from: emptyToNull(p.valid_from),
                    valid_to: emptyToNull(p.valid_to)
                })),
                tax_mappings: (form.tax_mappings || []).filter(t => t.item_tax_template || t.tax_category).map(t => ({
                    item_tax_template: emptyToNull(t.item_tax_template),
                    tax_category: emptyToNull(t.tax_category),
                    valid_from: emptyToNull(t.valid_from),
                    valid_to: emptyToNull(t.valid_to),
                    min_net_rate: safeFloat(t.min_net_rate),
                    max_net_rate: safeFloat(t.max_net_rate)
                })),
                company_defaults: (form.company_defaults || []).filter(c => c.company).map(c => ({
                    company: c.company,
                    default_warehouse: emptyToNull(c.default_warehouse),
                    default_price_list: emptyToNull(c.default_price_list),
                    income_account: emptyToNull(c.income_account),
                    expense_account: emptyToNull(c.expense_account)
                })),
                variant_attributes: (form.variant_attributes || []).filter(a => a.attribute).map(a => ({
                    attribute: a.attribute,
                    value: emptyToNull(a.value)
                })),
                item_attributes: (form.item_attributes || []).filter(a => a.attribute).map(a => ({
                    attribute: a.attribute,
                    value: emptyToNull(a.value)
                })),

                // 7. Remaining Fields
                preferred_supplier: emptyToNull(form.preferred_supplier),
                min_order_qty: safeFloat(form.min_order_qty),
                max_order_qty: safeFloat(form.max_order_qty),
                purchase_lead_time: safeInt(form.purchase_lead_time),
                last_purchase_rate: safeFloat(form.last_purchase_rate),
                allow_purchase: form.allow_purchase ?? true,
                is_customer_provided_item: form.is_customer_provided_item || false,
                delivered_by_supplier: form.delivered_by_supplier || false,
                country_of_origin: emptyToNull(form.country_of_origin),
                selling_price: safeFloat(form.selling_price),
                min_selling_price: safeFloat(form.min_selling_price),
                max_discount: safeFloat(form.max_discount),
                grant_commission: form.grant_commission || false,
                allow_sales: form.allow_sales ?? true,
                purchase_price: safeFloat(form.purchase_price),
                wholesale_price: safeFloat(form.wholesale_price),
                retail_price: safeFloat(form.retail_price),
                distributor_price: safeFloat(form.distributor_price),
                currency: form.currency || companyCurrency || "INR",
                tax_category: emptyToNull(form.tax_category),
                gst_rate: safeFloat(form.gst_rate),
                cgst: safeFloat(form.cgst),
                sgst: safeFloat(form.sgst),
                igst: safeFloat(form.igst),
                default_bom: emptyToNull(form.default_bom),
                routing: emptyToNull(form.routing),
                scrap_percentage: safeFloat(form.scrap_percentage),
                yield_percentage: safeFloat(form.yield_percentage),
                make_to_stock: form.make_to_stock || false,
                make_to_order: form.make_to_order || false,
                include_item_in_manufacturing: form.include_item_in_manufacturing ?? true,
                supply_raw_materials_for_purchase: form.supply_raw_materials_for_purchase || false,
                quality_inspection_required: form.quality_inspection_required || false,
                incoming_inspection: form.incoming_inspection || false,
                outgoing_inspection: form.outgoing_inspection || false,
                length: form.length ? safeFloat(form.length) : null,
                width: form.width ? safeFloat(form.width) : null,
                height: form.height ? safeFloat(form.height) : null,
                volume: form.volume ? safeFloat(form.volume) : null,
                net_weight: form.net_weight ? safeFloat(form.net_weight) : null,
                gross_weight: form.gross_weight ? safeFloat(form.gross_weight) : null,
                weight_per_unit: form.weight_per_unit ? safeFloat(form.weight_per_unit) : null,
                pack_size: emptyToNull(form.pack_size),
                units_per_box: safeInt(form.units_per_box),
                units_per_carton: safeInt(form.units_per_carton),
                pallet_quantity: safeInt(form.pallet_quantity),
                income_account: emptyToNull(form.income_account),
                expense_account: emptyToNull(form.expense_account),
                inventory_account: emptyToNull(form.inventory_account),
                cost_center: emptyToNull(form.cost_center),
                standard_cost: safeFloat(form.standard_cost),
                enable_deferred_expense: form.enable_deferred_expense || false,
                enable_deferred_revenue: form.enable_deferred_revenue || false,
                variant_based_on: form.variant_based_on || getDoctypeAlias('Item Attribute'),
                manufacturer: emptyToNull(form.manufacturer)
            };

            const res = await fetch(`${API_BASE_URL}/items/${item_code}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const updated = await res.json();
                setOriginalItem(updated);
                setForm({ ...INITIAL_FORM, ...updated });
                setImagePreview(updated.image);
                setIsDirty(false);
                fetchActivities();
            } else {
                const err = await res.json();
                if (err.detail) {
                    if (Array.isArray(err.detail)) {
                        const errors = err.detail.map(e => `${e.loc?.join('.') || 'field'}: ${e.msg}`).join('\n');
                        alert(`Validation Error:\n${errors}`);
                    } else {
                        alert(String(err.detail));
                    }
                } else {
                    alert("Error saving item. Please try again.");
                }
            }
        } catch (error) {
            console.error("Submit error:", error);
            alert("Network error. Please check your connection and try again.");
        } finally {
            setSaving(false);
        }
    };

    // Table handlers
    const handleUomConversionChange = (index, field, value) => {
        const updated = [...(form.uom_conversions || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, uom_conversions: updated }));
        setIsDirty(true);
    };
    const addUomConversionRow = () => {
        setForm(prev => ({ ...prev, uom_conversions: [...(prev.uom_conversions || []), { uom_id: "", conversion_factor: 1, is_default_purchase: false, is_default_sales: false }] }));
        setIsDirty(true);
    };
    const removeUomConversionRow = (index) => {
        const updated = [...(form.uom_conversions || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, uom_conversions: updated }));
        setIsDirty(true);
    };

    const handleBarcodeChange = (index, field, value) => {
        const updated = [...(form.barcodes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, barcodes: updated }));
        setIsDirty(true);
    };
    const addBarcodeRow = () => {
        setForm(prev => ({ ...prev, barcodes: [...(prev.barcodes || []), { barcode: "", barcode_type: "", uom: "" }] }));
        setIsDirty(true);
    };
    const removeBarcodeRow = (index) => {
        const updated = [...(form.barcodes || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, barcodes: updated }));
        setIsDirty(true);
    };

    const handleGenerateBarcode = async () => {
        if (isGeneratingBarcode) return;

        const selectedType = form.barcode_type || "CODE128";
        const typeInfo = barcodeTypes.find(t => t.type === selectedType);
        if (typeInfo && !typeInfo.can_generate) {
            alert(`Selected format '${typeInfo.name || selectedType}' is manual-entry only. Only CODE128 can be generated internally.`);
            return;
        }

        if (form.barcode && form.barcode.trim()) {
            const confirmed = window.confirm(
                `Item already has primary barcode "${form.barcode}".\n\nGenerate and replace with a new Code 128 barcode?`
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
            setForm(prev => ({
                ...prev,
                barcode: data.barcode,
                barcode_type: data.barcode_type || selectedType
            }));
            setIsDirty(true);
        } catch (err) {
            console.error("Barcode generation error:", err);
            setBarcodeGenError(err.message || "Network error");
            alert("Network error while generating barcode.");
        } finally {
            setIsGeneratingBarcode(false);
        }
    };

    const handleAutoReorderChange = (index, field, value) => {
        const updated = [...(form.auto_reorder || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, auto_reorder: updated }));
        setIsDirty(true);
    };
    const addAutoReorderRow = () => {
        setForm(prev => ({ ...prev, auto_reorder: [...(prev.auto_reorder || []), { warehouse: "", request_for: "", reorder_level: 0, reorder_qty: 0, material_request_type: "Purchase" }] }));
        setIsDirty(true);
    };
    const removeAutoReorderRow = (index) => {
        const updated = [...(form.auto_reorder || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, auto_reorder: updated }));
        setIsDirty(true);
    };

    const handleSupplierItemChange = (index, field, value) => {
        const updated = [...(form.supplier_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, supplier_items: updated }));
        setIsDirty(true);
    };
    const addSupplierItemRow = () => {
        setForm(prev => ({ ...prev, supplier_items: [...(prev.supplier_items || []), { supplier: "", supplier_item_code: "", lead_time: 0, purchase_uom: "", rate: 0 }] }));
        setIsDirty(true);
    };
    const removeSupplierItemRow = (index) => {
        const updated = [...(form.supplier_items || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, supplier_items: updated }));
        setIsDirty(true);
    };

    const handleCustomerItemChange = (index, field, value) => {
        const updated = [...(form.customer_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, customer_items: updated }));
        setIsDirty(true);
    };
    const addCustomerItemRow = () => {
        setForm(prev => ({ ...prev, customer_items: [...(prev.customer_items || []), { customer: "", customer_group: "", ref_code: "" }] }));
        setIsDirty(true);
    };
    const removeCustomerItemRow = (index) => {
        const updated = [...(form.customer_items || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, customer_items: updated }));
        setIsDirty(true);
    };

    const handleCompanyDefaultChange = (index, field, value) => {
        setForm(prev => {
            const updated = [...(prev.company_defaults || [])];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, company_defaults: updated };
        });
        setIsDirty(true);
    };
    const addCompanyDefaultRow = () => {
        setForm(prev => ({ ...prev, company_defaults: [...(prev.company_defaults || []), { company: "", default_warehouse: "", default_price_list: "", income_account: "", expense_account: "" }] }));
        setIsDirty(true);
    };
    const removeCompanyDefaultRow = (index) => {
        const updated = [...(form.company_defaults || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, company_defaults: updated }));
        setIsDirty(true);
    };

    const handlePriceListItemChange = (index, field, value) => {
        const updated = [...(form.price_list_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, price_list_items: updated }));
        setIsDirty(true);
    };
    const addPriceListItemRow = () => {
        setForm(prev => ({ ...prev, price_list_items: [...(prev.price_list_items || []), { price_list: "", currency: form.currency || companyCurrency || "INR", rate: 0, valid_from: "", valid_to: "" }] }));
        setIsDirty(true);
    };
    const removePriceListItemRow = (index) => {
        const updated = [...(form.price_list_items || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, price_list_items: updated }));
        setIsDirty(true);
    };

    const handleTaxMappingChange = (index, field, value) => {
        const updated = [...(form.tax_mappings || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, tax_mappings: updated }));
        setIsDirty(true);
    };
    const addTaxMappingRow = () => {
        setForm(prev => ({ ...prev, tax_mappings: [...(prev.tax_mappings || []), { item_tax_template: "", tax_category: "", valid_from: "", valid_to: "", min_net_rate: 0, max_net_rate: 0 }] }));
        setIsDirty(true);
    };
    const removeTaxMappingRow = (index) => {
        const updated = [...(form.tax_mappings || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, tax_mappings: updated }));
        setIsDirty(true);
    };

    const handleVariantAttributeChange = (index, field, value) => {
        const updated = [...(form.variant_attributes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, variant_attributes: updated }));
        setIsDirty(true);
    };
    const addVariantAttributeRow = () => {
        setForm(prev => ({ ...prev, variant_attributes: [...(prev.variant_attributes || []), { attribute: "", value: "" }] }));
        setIsDirty(true);
    };
    const removeVariantAttributeRow = (index) => {
        const updated = [...(form.variant_attributes || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, variant_attributes: updated }));
        setIsDirty(true);
    };

    const handleItemAttributeChange = (index, field, value) => {
        const updated = [...(form.item_attributes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, item_attributes: updated }));
        setIsDirty(true);
    };
    const addItemAttributeRow = () => {
        setForm(prev => ({ ...prev, item_attributes: [...(prev.item_attributes || []), { attribute: "", value: "" }] }));
        setIsDirty(true);
    };
    const removeItemAttributeRow = (index) => {
        const updated = [...(form.item_attributes || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, item_attributes: updated }));
        setIsDirty(true);
    };

    // Refresh functions
    const refreshItemGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setItemGroupsData(dataArray); setItemGroups(dataArray.map(g => g.name)); }
        } catch (e) { console.error("Error refreshing item groups:", e); }
    };
    const refreshUOMs = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/uom?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setUomsData(dataArray); setUoms(dataArray.map(u => u.uom_name)); return dataArray; }
        } catch (e) { console.error("Error refreshing UOMs:", e); }
        return [];
    };
    const refreshWarehouses = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setWarehousesData(dataArray); setWarehouses(dataArray.map(w => w.warehouse_name)); }
        } catch (e) { console.error("Error refreshing warehouses:", e); }
    };
    const refreshSuppliers = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/suppliers?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setSuppliersData(dataArray); setSuppliers(dataArray.map(s => s.supplier_name)); }
        } catch (e) { console.error("Error refreshing suppliers:", e); }
    };
    const refreshCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setCompaniesData(dataArray); setCompanies(dataArray.map(c => c.company_name)); }
        } catch (e) { console.error("Error refreshing companies:", e); }
    };
    const refreshAccounts = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/accounts?limit=500&is_group=false`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                const dataArray = typeof extractDataArray === "function" ? extractDataArray(data) : (Array.isArray(data) ? data : (data.data || []));
                setAccountsData(dataArray);
                setAccounts(dataArray.map(a => a.account_name));
                return dataArray;
            }
        } catch (e) { console.error("Error refreshing accounts:", e); }
        return [];
    };
    const refreshPriceLists = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setPriceListsData(dataArray); setPriceLists(dataArray.map(pl => pl.price_list_name)); }
        } catch (e) { console.error("Error refreshing price lists:", e); }
    };
    const refreshTaxCategories = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/tax-categories?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setTaxCategoriesData(dataArray); setTaxCategories(dataArray.map(t => t.title || t.name).filter(Boolean)); }
        } catch (e) { console.error("Error refreshing tax categories:", e); }
    };
    const refreshItemAttributes = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/item-attributes?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setItemAttributesData(dataArray); setItemAttributes(dataArray.map(a => a.attribute_name || a.name)); return dataArray; }
        } catch (e) { console.error("Error refreshing item attributes:", e); }
        return [];
    };
    const refreshCustomers = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customers?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setCustomerNamesData(dataArray); setCustomerNames(dataArray.map(c => c.customer_name)); }
        } catch (e) { console.error("Error refreshing customers:", e); }
    };
    const refreshCustomerGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setCustomerItemGroupsData(dataArray); setCustomerItemGroups(dataArray.map(g => g.group_name)); }
        } catch (e) { console.error("Error refreshing customer groups:", e); }
    };

    // Modal handlers
    const openSubModal = (modalName) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('modal', modalName);
        setSearchParams(newParams);
    };
    const closeSubModal = () => {
        setPendingUomField(null); setPendingWarehouseField(null); setPendingCompanyField(null);
        setPendingPriceListField(null); setPendingTaxCategoryField(null); setPendingSupplierField(null);
        setEditingCompanyIndex(null); setEditingPriceListIndex(null); setEditingVariantAttributeIndex(null);
        setEditingCustomerItemIndex(null);
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('modal');
        setSearchParams(newParams, { replace: true });
    };
    const saveModalState = (pendingField = null, pendingIndex = null) => {
        sessionStorage.setItem('itemDetailFormData', JSON.stringify(form));
        sessionStorage.setItem('navigatingFromItemDetail', 'true');
        sessionStorage.setItem('itemDetailActiveTab', activeTab);
        const currentUrl = window.location.pathname + window.location.search;
        sessionStorage.setItem('itemModalReturnPath', currentUrl);
        sessionStorage.setItem('itemReturnUrl', currentUrl);
        if (pendingField) {
            sessionStorage.setItem('itemDetailPendingField', pendingField);
        }
        if (pendingIndex !== null && pendingIndex !== undefined) {
            sessionStorage.setItem('itemDetailPendingIndex', String(pendingIndex));
        }
    };
    const navigateAway = (path, pendingField = null, pendingIndex = null) => {
        saveModalState(pendingField, pendingIndex);
        const returnPath = window.location.pathname + window.location.search;
        navigate(path, {
            state: {
                returnUrl: returnPath,
                returnTo: returnPath,
                itemReturnUrl: returnPath
            },
            replace: false
        });
    };

    // Tabs configuration (dynamically ordered/filtered by DocType customization)
    const tabs = [
        { id: "basic", label: "Basic Info", icon: <Package size={16} /> },
        { id: "inventory", label: "Inventory", icon: <Box size={16} /> },
        { id: "purchasing", label: "Purchasing", icon: <Truck size={16} /> },
        { id: "sales", label: "Sales", icon: <ShoppingCart size={16} /> },
        { id: "pricing", label: "Pricing", icon: <DollarSign size={16} /> },
        { id: "tax", label: "Tax", icon: <Scale size={16} /> },
        ...(form.has_variants ? [{ id: "variants", label: "Variants", icon: <Layers size={16} /> }] : []),
        { id: "manufacturing", label: "Manufacturing", icon: <Settings size={16} /> },
        { id: "quality", label: "Quality", icon: <Shield size={16} /> },
        { id: "accounting", label: "Accounting", icon: <Building2 size={16} /> },
        { id: "activity", label: "Activity", icon: <Calendar size={16} /> },
    ];

    const visibleTabs = useMemo(() => {
        const baseTabs = [...tabs];
        if (itemCustom && typeof itemCustom.getDynamicStepConfig === 'function') {
            const dynamic = itemCustom.getDynamicStepConfig(baseTabs, { includeReview: false });
            if (dynamic && dynamic.length > 0) {
                const filtered = !form.has_variants
                    ? dynamic.filter(s => (s.id || s.key) !== 'variants' && (s.label || s.title) !== 'Variants')
                    : dynamic;
                return filtered.map((s) => ({
                    id: s.id || s.key,
                    key: s.key || s.id,
                    label: s.label || s.title,
                    icon: s.icon || <Layers size={16} />,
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
    }, [form.has_variants, itemCustom]);

    useEffect(() => {
        if (visibleTabs.length > 0 && !visibleTabs.some(t => t.id === activeTab)) {
            setActiveTab(visibleTabs[0].id);
        }
    }, [visibleTabs, activeTab]);

    if (loading) {
        return (
            <>
                <style dangerouslySetInnerHTML={{ __html: modalCss }} />
                <div className="pl-form-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--pl-field-label)' }}>
                        <div style={{ width: '20px', height: '20px', border: '2px solid rgba(37,99,235,0.2)', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                        <span style={{ fontSize: '13px', fontWeight: 600 }}>Loading Item Details...</span>
                    </div>
                </div>
            </>
        );
    }

    if (!originalItem) return null;

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: modalCss }} />
            <div className="pl-form-shell">
                {/* Header - Matching BOMDetail.jsx exact layout */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate('/items')}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-title pl-title" style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 1, minWidth: 0 }}>
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {form.item_name || form.item_code || getDoctypeAlias('Item')}
                            </span>
                            <span className={`pl-status-pill ${!form.disabled ? 'status-submitted' : 'status-cancelled'}`} style={{ flexShrink: 0 }}>
                                <span className="pl-status-dot" />
                                {!form.disabled ? 'Active' : 'Disabled'}
                            </span>
                            {isDirty && (
                                <span className="pl-status-pill" style={{ flexShrink: 0, borderColor: 'rgba(245,158,11,0.4)', color: '#d97706', background: 'rgba(245,158,11,0.1)' }}>
                                    <span className="pl-status-dot" style={{ background: '#f59e0b' }} />
                                    Unsaved
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        {/* VIEW BUTTON DROPDOWN */}
                        <div ref={viewDropdownRef} style={{ position: 'relative' }}>
                            <button
                                type="button"
                                className="pl-btn-secondary"
                                onClick={() => setShowViewDropdown(prev => !prev)}
                            >
                                View
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <polyline points="6 9 12 15 18 9" />
                                </svg>
                            </button>
                            {showViewDropdown && (
                                <div style={{
                                    position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                                    background: 'var(--pl-card-bg, #ffffff)', border: '1px solid var(--pl-card-border, #e2e8f0)',
                                    borderRadius: '8px', boxShadow: 'var(--pl-card-shadow, 0 12px 32px rgba(15,14,30,0.14))',
                                    zIndex: 9999, minWidth: '180px', overflow: 'hidden',
                                    padding: '4px 0'
                                }}>
                                    <div
                                        className="dropdown-item"
                                        onClick={() => { setShowViewDropdown(false); navigate(`/reports/view/Stock Balance?item=${form.item_code}`); }}
                                    >
                                        Stock Balance
                                    </div>
                                    <div
                                        className="dropdown-item"
                                        onClick={() => { setShowViewDropdown(false); navigate(`/reports/view/Stock Ledger?item_code=${form.item_code}`); }}
                                    >
                                        Stock Ledger
                                    </div>
                                    {form.has_variants && (
                                        <div
                                            className="dropdown-item"
                                            onClick={() => { setShowViewDropdown(false); navigate(`/items?variant_of=${form.item_code}`); }}
                                        >
                                            Show Variants
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* CREATE VARIANTS BUTTON */}
                        {form.has_variants && (form.variant_attributes || []).filter(a => a.attribute).length > 0 && (
                            <div ref={createDropdownRef} style={{ position: 'relative' }}>
                                <button
                                    type="button"
                                    className="pl-btn-secondary"
                                    onClick={() => setShowCreateDropdown(prev => !prev)}
                                >
                                    Create Variants
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <polyline points="6 9 12 15 18 9" />
                                    </svg>
                                </button>
                                {showCreateDropdown && (
                                    <div style={{
                                        position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                                        background: 'var(--pl-card-bg, #ffffff)', border: '1px solid var(--pl-card-border, #e2e8f0)',
                                        borderRadius: '8px', boxShadow: 'var(--pl-card-shadow, 0 12px 32px rgba(15,14,30,0.14))',
                                        zIndex: 9999, minWidth: '220px', overflow: 'hidden',
                                    }}>
                                        <div
                                            onClick={openSingleVariant}
                                            style={{
                                                padding: '10px 14px', cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                borderBottom: '1px solid var(--pl-card-border, #f1f5f9)', transition: 'background 0.15s'
                                            }}
                                            className="dropdown-item"
                                        >
                                            <div style={{
                                                width: '28px', height: '28px', borderRadius: '6px',
                                                background: 'rgba(37, 99, 235, 0.1)', display: 'flex', alignItems: 'center',
                                                justifyContent: 'center', flexShrink: 0
                                            }}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2">
                                                    <rect x="3" y="3" width="8" height="8" rx="1" />
                                                    <rect x="13" y="3" width="8" height="8" rx="1" />
                                                    <rect x="3" y="13" width="8" height="8" rx="1" />
                                                    <rect x="13" y="13" width="8" height="8" rx="1" opacity="0.4" />
                                                </svg>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--pl-card-title-color, #0f172a)' }}>Single Variant</div>
                                                <div style={{ fontSize: '11px', color: 'var(--pl-field-desc, #94a3b8)' }}>One specific combination</div>
                                            </div>
                                        </div>
                                        <div
                                            onClick={openMultiVariant}
                                            style={{
                                                padding: '10px 14px', cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                transition: 'background 0.15s'
                                            }}
                                            className="dropdown-item"
                                        >
                                            <div style={{
                                                width: '28px', height: '28px', borderRadius: '6px',
                                                background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center',
                                                justifyContent: 'center', flexShrink: 0
                                            }}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                                                    <rect x="3" y="3" width="8" height="8" rx="1" />
                                                    <rect x="13" y="3" width="8" height="8" rx="1" />
                                                    <rect x="3" y="13" width="8" height="8" rx="1" />
                                                    <rect x="13" y="13" width="8" height="8" rx="1" />
                                                </svg>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--pl-card-title-color, #0f172a)' }}>Multiple Variants</div>
                                                <div style={{ fontSize: '11px', color: 'var(--pl-field-desc, #94a3b8)' }}>Generate all combinations</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}




                        {/* 3D PRIMARY SAVE BUTTON */}
                        <PermissionGuard doctype="Item" action="write">
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <Save size={12} />
                                            {saving ? 'Saving...' : 'Save'}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </PermissionGuard>
                    </div>
                </div>

                {/* Form Body with Stepper Bar & 2-Column Workspace Layout */}
                <div className="pl-body">
                    {/* Stepper Tabs Bar */}
                    <div className="clp-stepper-bar">
                        {visibleTabs.map((tab, idx) => (
                            <div
                                key={tab.id}
                                className={`clp-step-item ${activeTab === tab.id ? "active" : ""}`}
                                onClick={() => setActiveTab(tab.id)}
                                role="tab"
                                aria-selected={activeTab === tab.id}
                            >
                                <div className="clp-step-badge">{String(idx + 1).padStart(2, "0")}</div>
                                <div className="clp-step-info">
                                    <span className="clp-step-title">{tab.label}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 2-Column Workspace Layout */}
                    <div className="pl-layout">
                        {/* Left Column: Form Details */}
                        <div className={`pl-main-column${itemCustom?.hasSavedLayout ? ' has-saved-layout' : ''}`}>
                            <fieldset disabled={!canWrite} style={{ border: 'none', padding: 0, margin: 0, minWidth: 0 }}>
                                <div id="item-detail-form" className="pl-form-container">
                                    {/* BASIC INFO TAB */}
                                    <div data-section="basic" data-section-label="Basic Info" data-section-columns="2" style={{ display: activeTab === "basic" && (!itemCustom || !itemCustom.isSectionHidden("basic")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("basic", 1) : 1 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Basic Information</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-basic" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="item_code" section="basic" customization={itemCustom} label="Item Code" required={true} showLabel={false} defaultOrder={1}>
                                                    <div className="form-group" data-fieldname="item_code" data-original-label="Item Code" data-original-required="true">
                                                        <label>{getFieldProperty("item_code").label || "Item Code"}{(isFieldRequired("item_code") !== false) && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={form.item_code || ''} onChange={e => handleChange("item_code", e.target.value)} placeholder={getFieldProperty("item_code").placeholder || "e.g., ITEM-001"} disabled={true} />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="item_name" section="basic" customization={itemCustom} label="Item Name" required={true} showLabel={false} defaultOrder={2}>
                                                    <div className="form-group" data-fieldname="item_name" data-original-label="Item Name" data-original-required="true">
                                                        <label>{getFieldProperty("item_name").label || "Item Name"}{(isFieldRequired("item_name") !== false) && <span className="required-star">*</span>}</label>
                                                        <input type="text" value={form.item_name || ''} onChange={e => handleChange("item_name", e.target.value)} placeholder={getFieldProperty("item_name").placeholder || "Product name"} disabled={isFieldReadOnly("item_name")} />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="alternate_name" section="basic" customization={itemCustom} label="Alternate Name" showLabel={false} defaultOrder={3}>
                                                    <div className="form-group" data-fieldname="alternate_name" data-original-label="Alternate Name">
                                                        <label>{getFieldProperty("alternate_name").label || "Alternate Name"}</label>
                                                        <input type="text" value={form.alternate_name || ''} onChange={e => handleChange("alternate_name", e.target.value)} placeholder={getFieldProperty("alternate_name").placeholder || "Alternative name or alias"} disabled={isFieldReadOnly("alternate_name")} />
                                                    </div>
                                                </CustomFormField>
                                                {form.variant_of && (
                                                    <div className="form-group" style={itemCustom?.hasSavedLayout ? { order: 4 } : undefined}>
                                                        <label>Variant Of (Template)</label>
                                                        <input type="text" value={form.variant_of} disabled={true} style={{ backgroundColor: '#f8fafc' }} />
                                                    </div>
                                                )}
                                                <CustomFormField fieldname="item_group_id" section="basic" customization={itemCustom} label="Item Group" required={true} showLabel={false} defaultOrder={4}>
                                                    <div className="form-group" data-fieldname="item_group_id" data-original-label="Item Group" data-original-required="true">
                                                        <label>{getFieldProperty("item_group_id").label || getFieldProperty("item_group").label || "Item Group"} <span className="required-star">*</span></label>
                                                        <SearchableSelect
                                                            options={itemGroups}
                                                            value={getGroupName(form.item_group_id)}
                                                            onChange={(val) => handleChange("item_group_id", getGroupId(val))}
                                                            placeholder={getFieldProperty("item_group_id").placeholder || getFieldProperty("item_group").placeholder || "Select item group..."}
                                                            entityName="Item Group"
                                                            onCreateNew={() => navigateAway('/items/groups/new', 'item_group_id')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => { if (form.item_group_id) { saveModalState(); navigate(`/items/groups/${form.item_group_id}`); } }}
                                                            required={true}
                                                            disabled={isFieldReadOnly("item_group_id") || isFieldReadOnly("item_group")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="brand" section="basic" customization={itemCustom} label="Brand" showLabel={false} defaultOrder={5}>
                                                    <div className="form-group" data-fieldname="brand" data-original-label="Brand">
                                                        <label>{getFieldProperty("brand").label || "Brand"}</label>
                                                        {/* [BRAND_DOCTYPE_EDIT] Linked Brand field */}
                                                        <SearchableSelect
                                                            options={brands}
                                                            value={form.brand || ''}
                                                            onChange={(val) => handleChange("brand", val)}
                                                            placeholder={getFieldProperty("brand").placeholder || "Select brand..."}
                                                            entityName="Brand"
                                                            onCreateNew={() => navigateAway('/brands/new', 'brand')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => {
                                                                const found = brandsData.find(b => b.brand_name === form.brand);
                                                                if (found) {
                                                                    saveModalState();
                                                                    navigate(`/brands/${found.id}`);
                                                                }
                                                            }}
                                                            disabled={isFieldReadOnly("brand")}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="model_number" section="basic" customization={itemCustom} label="Model Number" showLabel={false} defaultOrder={6}>
                                                    <div className="form-group" data-fieldname="model_number" data-original-label="Model Number">
                                                        <label>Model Number</label>
                                                        <input type="text" value={form.model_number || ''} onChange={e => handleChange("model_number", e.target.value)} placeholder="Model number" />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="hsn_sac_code" section="basic" customization={itemCustom} label="HSN/SAC Code" showLabel={false} defaultOrder={7}>
                                                    <div className="form-group" data-fieldname="hsn_sac_code" data-original-label="HSN/SAC Code">
                                                        <label>HSN/SAC Code</label>
                                                        <input type="text" value={form.hsn_sac_code || ''} onChange={e => handleChange("hsn_sac_code", e.target.value)} placeholder="e.g., 84713000" />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="barcode_type" section="basic" customization={itemCustom} label="Primary Barcode Type" showLabel={false} defaultOrder={8}>
                                                    <div className="form-group" data-fieldname="barcode_type" data-original-label="Primary Barcode Type">
                                                        <label>Primary Barcode Type</label>
                                                        <select
                                                            className="searchable-input"
                                                            value={form.barcode_type || "CODE128"}
                                                            onChange={e => handleChange("barcode_type", e.target.value)}
                                                        >
                                                            {barcodeTypes.map(t => (
                                                                <option key={t.type} value={t.type}>
                                                                    {t.name} {t.can_generate ? "(Auto-Generatable)" : "(Manual Entry)"}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="barcode" section="basic" customization={itemCustom} label="Primary Barcode" showLabel={false} defaultOrder={9}>
                                                    <div className="form-group" data-fieldname="barcode" data-original-label="Primary Barcode">
                                                        <label>Primary Barcode</label>
                                                        <div style={{ display: "flex", gap: "8px", alignItems: "stretch", width: "100%" }}>
                                                            <input
                                                                type="text"
                                                                value={form.barcode || ''}
                                                                onChange={e => handleChange("barcode", e.target.value)}
                                                                onKeyDown={e => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        e.target.blur();
                                                                    }
                                                                }}
                                                                placeholder="Primary barcode (scan, enter, or generate)"
                                                                style={{ flex: 1, minWidth: 0, margin: 0 }}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={handleGenerateBarcode}
                                                                disabled={isGeneratingBarcode || !(barcodeTypes.find(t => t.type === (form.barcode_type || "CODE128"))?.can_generate)}
                                                                title={
                                                                    !(barcodeTypes.find(t => t.type === (form.barcode_type || "CODE128"))?.can_generate)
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
                                                                    cursor: (isGeneratingBarcode || !(barcodeTypes.find(t => t.type === (form.barcode_type || "CODE128"))?.can_generate)) ? "not-allowed" : "pointer",
                                                                    opacity: !(barcodeTypes.find(t => t.type === (form.barcode_type || "CODE128"))?.can_generate) ? 0.6 : 1,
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
                                                            barcode={form.barcode}
                                                            barcodeType={form.barcode_type || "CODE128"}
                                                            itemName={form.item_name}
                                                            itemCode={form.item_code}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="qr_code" section="basic" customization={itemCustom} label="QR Code" showLabel={false} defaultOrder={10}>
                                                    <div className="form-group" data-fieldname="qr_code" data-original-label="QR Code">
                                                        <label>QR Code</label>
                                                        <input type="text" value={form.qr_code || ''} onChange={e => handleChange("qr_code", e.target.value)} placeholder="QR Code value" />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="sku" section="basic" customization={itemCustom} label="SKU" showLabel={false} defaultOrder={11}>
                                                    <div className="form-group" data-fieldname="sku" data-original-label="SKU">
                                                        <label>SKU</label>
                                                        <input type="text" value={form.sku || ''} onChange={e => handleChange("sku", e.target.value)} placeholder="Stock Keeping Unit" />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="tags" section="basic" customization={itemCustom} label="Tags / Keywords" showLabel={false} defaultOrder={12}>
                                                    <div className="form-group" data-fieldname="tags" data-original-label="Tags / Keywords">
                                                        <label>Tags / Keywords</label>
                                                        <input type="text" value={form.tags || ''} onChange={e => handleChange("tags", e.target.value)} placeholder="Comma separated tags" />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="status" section="basic" customization={itemCustom} label="Status" showLabel={false} defaultOrder={13}>
                                                    <div className="form-group" data-fieldname="status" data-original-label="Status">
                                                        <label>Status</label>
                                                        <select className="searchable-input" value={form.status || "Active"} onChange={e => handleChange("status", e.target.value)}>
                                                            <option value="Active">Active</option>
                                                            <option value="Inactive">Inactive</option>
                                                            <option value="Discontinued">Discontinued</option>
                                                            <option value="Under Review">Under Review</option>
                                                        </select>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="end_of_life" section="basic" customization={itemCustom} label="End of Life" showLabel={false} defaultOrder={14}>
                                                    <div className="form-group" data-fieldname="end_of_life" data-original-label="End of Life">
                                                        <label>End of Life</label>
                                                        <DateInput value={form.end_of_life || ''} onChange={(val) => handleChange("end_of_life", val)} placeholder="Select end of life date" />
                                                    </div>
                                                </CustomFormField>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">02</div>
                                                <h3>Item Type Settings</h3>
                                            </div>
                                            <div className="checkbox-grid">
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.is_stock_item} onChange={e => handleChange("is_stock_item", e.target.checked)} />
                                                    <span>Stock Item</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.is_service_item} onChange={e => handleChange("is_service_item", e.target.checked)} />
                                                    <span>Service Item</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.is_asset_item} onChange={e => handleChange("is_asset_item", e.target.checked)} />
                                                    <span>Asset Item</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.is_manufactured_item} onChange={e => handleChange("is_manufactured_item", e.target.checked)} />
                                                    <span>Manufactured Item</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.is_subcontracted_item} onChange={e => handleChange("is_subcontracted_item", e.target.checked)} />
                                                    <span>Subcontracted Item</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.has_variants} onChange={e => handleChange("has_variants", e.target.checked)} />
                                                    <span>Has Variants (Template)</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">03</div>
                                                <h3>Tracking & Lifespan</h3>
                                            </div>
                                            <div className="checkbox-grid">
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.has_batch_no} onChange={e => handleChange("has_batch_no", e.target.checked)} />
                                                    <span>Has Batch Number</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.has_serial_no} onChange={e => handleChange("has_serial_no", e.target.checked)} />
                                                    <span>Has Serial Number</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.has_expiry_date} onChange={e => handleChange("has_expiry_date", e.target.checked)} />
                                                    <span>Has Expiry Date</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.warranty_tracking} onChange={e => handleChange("warranty_tracking", e.target.checked)} />
                                                    <span>Enable Warranty Tracking</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">04</div>
                                                <h3>Item Options</h3>
                                            </div>
                                            <div className="checkbox-grid">
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.disabled || false} onChange={e => handleChange("disabled", e.target.checked)} />
                                                    <span>Disabled</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.maintain_stock} onChange={e => handleChange("maintain_stock", e.target.checked)} />
                                                    <span>Maintain Stock</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.has_variants || false} onChange={e => handleChange("has_variants", e.target.checked)} />
                                                    <span>Has Variants</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.allow_alternative_item || false} onChange={e => handleChange("allow_alternative_item", e.target.checked)} />
                                                    <span>Allow Alternative Item</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.is_zero_rated || false} onChange={e => handleChange("is_zero_rated", e.target.checked)} />
                                                    <span>Zero Rated</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.is_exempt || false} onChange={e => handleChange("is_exempt", e.target.checked)} />
                                                    <span>Exempt</span>
                                                </label>
                                                <label className="checkbox-wrapper">
                                                    <input type="checkbox" checked={form.is_fixed_asset || false} onChange={e => handleChange("is_fixed_asset", e.target.checked)} />
                                                    <span>Fixed Asset</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">05</div>
                                                <h3>Initial Values</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <CustomFormField fieldname="opening_stock" section="basic" customization={itemCustom} label="Opening Stock" showLabel={false} defaultOrder={15}>
                                                    <div className="form-group" data-fieldname="opening_stock" data-original-label="Opening Stock">
                                                        <label>Opening Stock</label>
                                                        <input type="number" className="searchable-input" value={form.opening_stock === 0 ? "" : form.opening_stock} onChange={(e) => handleChange("opening_stock", e.target.value)} onBlur={() => handleNumberBlur("opening_stock")} placeholder="0" step="any" />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="valuation_rate" section="basic" customization={itemCustom} label="Valuation Rate" showLabel={false} defaultOrder={16}>
                                                    <div className="form-group" data-fieldname="valuation_rate" data-original-label="Valuation Rate">
                                                        <label>Valuation Rate</label>
                                                        <input type="number" className="searchable-input" value={form.valuation_rate === 0 ? "" : form.valuation_rate} onChange={(e) => handleChange("valuation_rate", e.target.value)} onBlur={() => handleNumberBlur("valuation_rate")} placeholder="0.00" step="any" />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="standard_selling_rate" section="basic" customization={itemCustom} label="Standard Selling Rate" showLabel={false} style={{ gridColumn: 'span 2' }} defaultOrder={17}>
                                                    <div className="form-group" data-fieldname="standard_selling_rate" data-original-label="Standard Selling Rate" style={{ gridColumn: 'span 2' }}>
                                                        <label>Standard Selling Rate</label>
                                                        <input type="number" className="searchable-input" value={form.standard_selling_rate === 0 ? "" : form.standard_selling_rate} onChange={(e) => handleChange("standard_selling_rate", e.target.value)} onBlur={() => handleNumberBlur("standard_selling_rate")} placeholder="0.00" step="any" />
                                                    </div>
                                                </CustomFormField>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">06</div>
                                                <h3>Description</h3>
                                            </div>
                                            <RichTextEditor value={form.description} onChange={(val) => handleChange("description", val)} placeholder="Write a detailed description of the item..." />
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">07</div>
                                                <h3>Image</h3>
                                            </div>
                                            <div className="form-group">
                                                {imagePreview ? (
                                                    <div style={{ position: 'relative', display: 'inline-block' }}>
                                                        <img src={imagePreview} alt="Preview" className="image-preview" />
                                                        <button type="button" onClick={() => { setImagePreview(null); handleChange("image", ""); if (fileInputRef.current) fileInputRef.current.value = ''; }} style={{ position: 'absolute', top: '-10px', right: '-10px', width: '28px', height: '28px', borderRadius: '50%', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>—</button>
                                                    </div>
                                                ) : (
                                                    <div className="image-upload-container" onClick={() => fileInputRef.current?.click()} style={{ padding: '40px' }}>
                                                        <Upload size={32} color="#9ca3af" style={{ margin: '0 auto' }} />
                                                        <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '12px' }}>Click to upload image</div>
                                                        <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>JPG, PNG, GIF (Max 5MB)</div>
                                                    </div>
                                                )}
                                                <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                                            </div>
                                        </div>
                                        {renderCustomFieldsForSection("basic")}
                                    </div>

                                    {/* INVENTORY TAB */}
                                    <div data-section="inventory" data-section-label="Inventory" data-section-columns="2" style={{ display: activeTab === "inventory" && (!itemCustom || !itemCustom.isSectionHidden("inventory")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("inventory", 2) : 2 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Stock Control</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-inventory" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="stock_uom_id" section="inventory" customization={itemCustom} label="Default Unit of Measure (UOM)" required={true} showLabel={false} defaultOrder={1}>
                                                    <div className="form-group" data-fieldname="stock_uom_id" data-original-label="Default Unit of Measure (UOM)" data-original-required="true">
                                                        <label>{getFieldProperty("stock_uom_id").label || "Stock UOM"}{(isFieldRequired("stock_uom_id") !== false) && <span className="required-star">*</span>}</label>
                                                        <SearchableSelect
                                                            options={uoms}
                                                            value={getUomName(form.stock_uom_id)}
                                                            onChange={(val) => handleChange("stock_uom_id", getUomId(val))}
                                                            placeholder={getFieldProperty("stock_uom_id").placeholder || "Select stock UOM..."}
                                                            entityName="UOM"
                                                            onCreateNew={() => navigateAway('/uom/new', 'stock_uom')}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => { if (form.stock_uom_id) { saveModalState(); navigate(`/uom/${form.stock_uom_id}`); } }}
                                                            required={true}
                                                            disabled={isFieldReadOnly("stock_uom_id")}
                                                        />
                                                        <div className="helper-text">Base unit for inventory valuation and stock management</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="valuation_method" section="inventory" customization={itemCustom} label="Valuation Method" showLabel={false} defaultOrder={2}>
                                                    <div className="form-group" data-fieldname="valuation_method" data-original-label="Valuation Method">
                                                        <label>Valuation Method</label>
                                                        <select className="searchable-input" value={form.valuation_method || "FIFO"} onChange={e => handleChange("valuation_method", e.target.value)}>
                                                            <option value="FIFO">FIFO (First In, First Out)</option>
                                                            <option value="Moving Average">Moving Average</option>
                                                            <option value="LIFO">LIFO (Last In, First Out)</option>
                                                        </select>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="allow_negative_stock" section="inventory" customization={itemCustom} label="Allow Negative Stock" showLabel={false} defaultOrder={3}>
                                                    <div className="form-group" data-fieldname="allow_negative_stock" data-original-label="Allow Negative Stock">
                                                        <label className="checkbox-wrapper">
                                                            <input type="checkbox" checked={form.allow_negative_stock || false} onChange={e => handleChange("allow_negative_stock", e.target.checked)} />
                                                            <span>Allow Negative Stock</span>
                                                        </label>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="allow_fractional_qty" section="inventory" customization={itemCustom} label="Allow Fractional Quantity" showLabel={false} defaultOrder={4}>
                                                    <div className="form-group" data-fieldname="allow_fractional_qty" data-original-label="Allow Fractional Quantity">
                                                        <label className="checkbox-wrapper">
                                                            <input type="checkbox" checked={form.allow_fractional_qty} onChange={e => handleChange("allow_fractional_qty", e.target.checked)} />
                                                            <span>Allow Fractional Quantity</span>
                                                        </label>
                                                        <div className="helper-text">Enable decimal quantities for this item</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="decimal_precision" section="inventory" customization={itemCustom} label="Decimal Precision" showLabel={false} defaultOrder={5}>
                                                    <div className="form-group" data-fieldname="decimal_precision" data-original-label="Decimal Precision">
                                                        <label>Decimal Precision</label>
                                                        <input type="number" className="searchable-input" value={form.decimal_precision || 2} onChange={(e) => handleChange("decimal_precision", parseInt(e.target.value) || 2)} min="0" max="6" />
                                                        <div className="helper-text">Number of decimal places for quantity</div>
                                                    </div>
                                                </CustomFormField>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">02</div>
                                                <h3>Reordering & Safety</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <CustomFormField fieldname="reorder_level" section="inventory" customization={itemCustom} label="Reorder Level" showLabel={false} defaultOrder={6}>
                                                    <div className="form-group" data-fieldname="reorder_level" data-original-label="Reorder Level">
                                                        <label>Reorder Level</label>
                                                        <input type="number" className="searchable-input" value={form.reorder_level === 0 ? "" : form.reorder_level} onChange={e => handleChange("reorder_level", e.target.value)} onBlur={() => handleNumberBlur("reorder_level")} placeholder="0" step="any" />
                                                        <div className="helper-text">Trigger reorder when stock falls below this level</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="reorder_qty" section="inventory" customization={itemCustom} label="Reorder Quantity" showLabel={false} defaultOrder={7}>
                                                    <div className="form-group" data-fieldname="reorder_qty" data-original-label="Reorder Quantity">
                                                        <label>Reorder Quantity</label>
                                                        <input type="number" className="searchable-input" value={form.reorder_qty === 0 ? "" : form.reorder_qty} onChange={e => handleChange("reorder_qty", e.target.value)} onBlur={() => handleNumberBlur("reorder_qty")} placeholder="0" step="any" />
                                                        <div className="helper-text">Quantity to reorder when triggered</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="safety_stock" section="inventory" customization={itemCustom} label="Safety Stock" showLabel={false} defaultOrder={8}>
                                                    <div className="form-group" data-fieldname="safety_stock" data-original-label="Safety Stock">
                                                        <label>Safety Stock</label>
                                                        <input type="number" className="searchable-input" value={form.safety_stock === 0 ? "" : form.safety_stock} onChange={e => handleChange("safety_stock", e.target.value)} onBlur={() => handleNumberBlur("safety_stock")} placeholder="0" step="any" />
                                                        <div className="helper-text">Minimum buffer stock to maintain</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="lead_time_days" section="inventory" customization={itemCustom} label="Lead Time (Days)" showLabel={false} defaultOrder={9}>
                                                    <div className="form-group" data-fieldname="lead_time_days" data-original-label="Lead Time (Days)">
                                                        <label>Lead Time (Days)</label>
                                                        <input type="number" className="searchable-input" value={form.lead_time_days === 0 ? "" : form.lead_time_days} onChange={e => handleChange("lead_time_days", e.target.value)} onBlur={() => handleNumberBlur("lead_time_days")} placeholder="0" />
                                                        <div className="helper-text">Average time to replenish stock</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="shelf_life_in_days" section="inventory" customization={itemCustom} label="Shelf Life (Days)" showLabel={false} defaultOrder={10}>
                                                    <div className="form-group" data-fieldname="shelf_life_in_days" data-original-label="Shelf Life (Days)">
                                                        <label>Shelf Life (Days)</label>
                                                        <input type="number" className="searchable-input" value={form.shelf_life || ''} onChange={e => handleChange("shelf_life", e.target.value)} placeholder="Days" />
                                                        <div className="helper-text">Number of days item remains usable</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="warranty_days" section="inventory" customization={itemCustom} label="Warranty Days" showLabel={false} defaultOrder={11}>
                                                    <div className="form-group" data-fieldname="warranty_days" data-original-label="Warranty Days">
                                                        <label>Warranty Days</label>
                                                        <input type="number" className="searchable-input" value={form.warranty_days || ''} onChange={e => handleChange("warranty_days", e.target.value)} placeholder="Days" />
                                                        <div className="helper-text">Default warranty period in days</div>
                                                    </div>
                                                </CustomFormField>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">03</div>
                                                <h3>UOM Conversions</h3>
                                                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '400', marginLeft: 'auto' }}>All conversions are relative to Stock UOM</span>
                                            </div>
                                            <DataTable
                                                columns={[
                                                    {
                                                        label: "UOM",
                                                        field: "uom_id",
                                                        type: "select",
                                                        width: "30%",
                                                        required: true,
                                                        options: uoms,
                                                        entityName: "UOM",
                                                        getDisplayName: getUomName,
                                                        getValueFromDisplay: getUomId,
                                                        onCreateNew: (index) => navigateAway('/uom/new', 'uom_conversions', index),
                                                        canNavigate: true,
                                                        onNavigateToDetail: (row) => { if (row.uom_id) { saveModalState(); navigate(`/uom/${row.uom_id}`); } }
                                                    },
                                                    { label: "Conversion Factor", field: "conversion_factor", type: "number", width: "25%", required: true, placeholder: "1", step: "any" },
                                                    { label: "Default Purchase", field: "is_default_purchase", type: "checkbox", width: "15%" },
                                                    { label: "Default Sales", field: "is_default_sales", type: "checkbox", width: "15%" },
                                                ]}
                                                rows={form.uom_conversions}
                                                onAdd={addUomConversionRow}
                                                onDelete={removeUomConversionRow}
                                                onRowChange={handleUomConversionChange}
                                                emptyMessage="No UOM conversions added yet. Add conversions for purchase and sales UOMs."
                                            />
                                            <div className="helper-text" style={{ marginTop: '12px' }}>Example: If Stock UOM = PCS, then 1 BOX = 12 PCS, 1 CARTON = 144 PCS</div>
                                        </div>

                                        {!form.is_service_item && (
                                            <div className="form-section-card">
                                                <div className="section-title-wrapper">
                                                    <div className="section-number">04</div>
                                                    <h3>Warehouse Defaults</h3>
                                                </div>
                                                <div className="two-col-grid">
                                                    <CustomFormField fieldname="default_warehouse" section="inventory" customization={itemCustom} label="Default Warehouse" showLabel={false} defaultOrder={12}>
                                                        <SearchableSelect options={warehouses} value={getWarehouseName(form.default_warehouse)} onChange={(val) => handleChange("default_warehouse", getWarehouseId(val))} placeholder="Select default warehouse..." entityName="Warehouse" onCreateNew={() => navigateAway('/warehouses/new', 'default_warehouse')} canNavigate={true} onNavigateToDetail={() => { if (form.default_warehouse) { saveModalState(); navigate(`/warehouses/${form.default_warehouse}`); } }} label="Default Warehouse" />
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="default_purchase_warehouse" section="inventory" customization={itemCustom} label="Default Purchase Warehouse" showLabel={false} defaultOrder={13}>
                                                        <SearchableSelect options={warehouses} value={getWarehouseName(form.default_purchase_warehouse)} onChange={(val) => handleChange("default_purchase_warehouse", getWarehouseId(val))} placeholder="Select purchase warehouse..." entityName="Warehouse" onCreateNew={() => navigateAway('/warehouses/new', 'default_purchase_warehouse')} canNavigate={true} onNavigateToDetail={() => { if (form.default_purchase_warehouse) { saveModalState(); navigate(`/warehouses/${form.default_purchase_warehouse}`); } }} label="Default Purchase Warehouse" />
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="default_sales_warehouse" section="inventory" customization={itemCustom} label="Default Sales Warehouse" showLabel={false} defaultOrder={14}>
                                                        <SearchableSelect options={warehouses} value={getWarehouseName(form.default_sales_warehouse)} onChange={(val) => handleChange("default_sales_warehouse", getWarehouseId(val))} placeholder="Select sales warehouse..." entityName="Warehouse" onCreateNew={() => navigateAway('/warehouses/new', 'default_sales_warehouse')} canNavigate={true} onNavigateToDetail={() => { if (form.default_sales_warehouse) { saveModalState(); navigate(`/warehouses/${form.default_sales_warehouse}`); } }} label="Default Sales Warehouse" />
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="transit_warehouse" section="inventory" customization={itemCustom} label="Transit Warehouse" showLabel={false} defaultOrder={15}>
                                                        <SearchableSelect options={warehouses} value={getWarehouseName(form.transit_warehouse)} onChange={(val) => handleChange("transit_warehouse", getWarehouseId(val))} placeholder="Select transit warehouse..." entityName="Warehouse" onCreateNew={() => navigateAway('/warehouses/new', 'transit_warehouse')} canNavigate={true} onNavigateToDetail={() => { if (form.transit_warehouse) { saveModalState(); navigate(`/warehouses/${form.transit_warehouse}`); } }} label="Transit Warehouse" />
                                                    </CustomFormField>
                                                </div>
                                            </div>
                                        )}

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">05</div>
                                                <h3>Barcodes</h3>
                                            </div>
                                            <DataTable columns={[
                                                { label: "Barcode", field: "barcode", width: "35%", required: true, placeholder: "Enter barcode" },
                                                { label: "Barcode Type", field: "barcode_type", width: "30%", type: "select", options: barcodeTypes.map(t => t.type), placeholder: "Select type..." },
                                                { label: "UOM", field: "uom", width: "25%", type: "select", options: uoms, entityName: "UOM", placeholder: "Search UOM..." },
                                            ]} rows={form.barcodes} onAdd={addBarcodeRow} onDelete={removeBarcodeRow} onRowChange={handleBarcodeChange} emptyMessage="No barcodes added yet." />
                                        </div>

                                        {!form.is_service_item && (
                                            <div className="form-section-card">
                                                <div className="section-title-wrapper">
                                                    <div className="section-number">06</div>
                                                    <h3>Auto Reorder</h3>
                                                </div>
                                                <DataTable columns={[
                                                    { label: "Warehouse", field: "warehouse", type: "select", width: "20%", required: true, options: warehouses, entityName: "Warehouse", onCreateNew: (index) => navigateAway('/warehouses/new', 'auto_reorder_warehouse', index), canNavigate: true, onNavigateToDetail: (row) => { if (row.warehouse) { saveModalState(); navigate(`/warehouses/${row.warehouse}`); } } },
                                                    { label: "Request For", field: "request_for", type: "select", width: "20%", options: warehouses, entityName: "Warehouse", onCreateNew: (index) => navigateAway('/warehouses/new', 'auto_reorder_request_for', index), canNavigate: true, onNavigateToDetail: (row) => { if (row.request_for) { saveModalState(); navigate(`/warehouses/${row.request_for}`); } } },
                                                    { label: "Reorder Level", field: "reorder_level", type: "number", width: "15%", placeholder: "0" },
                                                    { label: "Reorder Qty", field: "reorder_qty", type: "number", width: "15%", placeholder: "0" },
                                                    { label: "Material Request Type", field: "material_request_type", type: "select", width: "20%", options: ["Purchase", "Transfer", "Manufacture"], placeholder: "Select type..." },
                                                ]} rows={form.auto_reorder} onAdd={addAutoReorderRow} onDelete={removeAutoReorderRow} onRowChange={handleAutoReorderChange} emptyMessage="No auto reorder rules added yet." />
                                            </div>
                                        )}
                                        {renderCustomFieldsForSection("inventory")}
                                    </div>

                                    {/* VARIANTS TAB */}
                                    <div data-section="variants" data-section-label="Variants" data-section-columns="2" style={{ display: activeTab === "variants" && (!itemCustom || !itemCustom.isSectionHidden("variants")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("variants", 3) : 3 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Variant Settings</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-variants" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="variant_based_on" section="variants" customization={itemCustom} label="Variant Based On" showLabel={false} defaultOrder={1}>
                                                    <div className="form-group" data-fieldname="variant_based_on" data-original-label="Variant Based On">
                                                        <label>Variant Based On</label>
                                                        <select className="searchable-input" value={form.variant_based_on || getDoctypeAlias('Item Attribute')} onChange={e => handleChange("variant_based_on", e.target.value)}>
                                                            <option value="Item Attribute">Item Attribute</option>
                                                            <option value="Manufacturer">Manufacturer</option>
                                                        </select>
                                                    </div>
                                                </CustomFormField>
                                                {form.variant_based_on === "Manufacturer" && (
                                                    <CustomFormField fieldname="manufacturer" section="variants" customization={itemCustom} label="Manufacturer" showLabel={false} defaultOrder={2}>
                                                        <div className="form-group" data-fieldname="manufacturer" data-original-label="Manufacturer">
                                                            <label>Manufacturer</label>
                                                            <input type="text" className="searchable-input" value={form.manufacturer || ''} onChange={e => handleChange("manufacturer", e.target.value)} placeholder="Enter manufacturer name" />
                                                            <div className="helper-text">Variants will be generated based on this manufacturer.</div>
                                                        </div>
                                                    </CustomFormField>
                                                )}
                                            </div>
                                        </div>
                                        {form.variant_based_on === "Item Attribute" && (
                                            <div className="form-section-card">
                                                <div className="section-title-wrapper">
                                                    <div className="section-number">02</div>
                                                    <h3>Variant Attributes</h3>
                                                </div>
                                                <DataTable columns={[
                                                    { label: "No.", field: "no", width: "8%", type: "text", placeholder: "1" },
                                                    { label: "Attribute", field: "attribute", type: "select", width: "40%", required: true, options: itemAttributes, entityName: "Item Attribute", onCreateNew: (index) => navigateAway('/item-attributes/new', 'variant_attributes', index) },
                                                    { label: "Attribute Value", field: "value", width: "40%", placeholder: "Value" },
                                                ]} rows={form.variant_attributes} onAdd={addVariantAttributeRow} onDelete={removeVariantAttributeRow} onRowChange={handleVariantAttributeChange} emptyMessage="No variant attributes added yet. Add attributes to generate variants." />
                                                <div className="helper-text" style={{ marginTop: '12px' }}>Select an attribute (e.g. Color, Size) to automatically generate variants.</div>
                                            </div>
                                        )}
                                        {renderCustomFieldsForSection("variants")}
                                    </div>

                                    {/* PURCHASING TAB */}
                                    <div data-section="purchasing" data-section-label="Purchasing" data-section-columns="2" style={{ display: activeTab === "purchasing" && (!itemCustom || !itemCustom.isSectionHidden("purchasing")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("purchasing", 4) : 4 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Purchasing Settings</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-purchasing" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="purchase_uom_id" section="purchasing" customization={itemCustom} label="Purchase UOM" showLabel={false} defaultOrder={1}>
                                                    <div className="form-group" data-fieldname="purchase_uom_id" data-original-label="Purchase UOM">
                                                        <label>Purchase UOM</label>
                                                        <SearchableSelect options={uoms} value={getUomName(form.purchase_uom_id)} onChange={(val) => handleChange("purchase_uom_id", getUomId(val))} placeholder="Select purchase UOM..." entityName="UOM" onCreateNew={() => navigateAway('/uom/new', 'purchase_uom')} canNavigate={true} onNavigateToDetail={() => { if (form.purchase_uom_id) { saveModalState(); navigate(`/uom/${form.purchase_uom_id}`); } }} />
                                                        <div className="helper-text">Default UOM for purchasing this item</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="preferred_supplier" section="purchasing" customization={itemCustom} label="Preferred Supplier" showLabel={false} defaultOrder={2}>
                                                    <div className="form-group" data-fieldname="preferred_supplier" data-original-label="Preferred Supplier">
                                                        <label>Preferred Supplier</label>
                                                        <SearchableSelect options={suppliers} value={form.preferred_supplier || ""} onChange={(val) => handleChange("preferred_supplier", val)} placeholder="Select preferred supplier..." entityName="Supplier" onCreateNew={() => handleNavigateToCreateSupplier()} canNavigate={true} onNavigateToDetail={() => { const found = suppliersData.find(s => s.supplier_name === form.preferred_supplier); if (found?.id) navigateAway(`/suppliers/${found.id}`); }} />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="min_order_qty" section="purchasing" customization={itemCustom} label="Minimum Order Qty" showLabel={false} defaultOrder={3}>
                                                    <div className="form-group" data-fieldname="min_order_qty" data-original-label="Minimum Order Qty">
                                                        <label>Minimum Order Qty</label>
                                                        <input type="number" className="searchable-input" value={form.min_order_qty === 0 ? "" : form.min_order_qty} onChange={e => handleChange("min_order_qty", e.target.value)} onBlur={() => handleNumberBlur("min_order_qty")} placeholder="0" step="any" />
                                                        <div className="helper-text">Minimum quantity that can be ordered</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="max_order_qty" section="purchasing" customization={itemCustom} label="Maximum Order Qty" showLabel={false} defaultOrder={4}>
                                                    <div className="form-group" data-fieldname="max_order_qty" data-original-label="Maximum Order Qty">
                                                        <label>Maximum Order Qty</label>
                                                        <input type="number" className="searchable-input" value={form.max_order_qty === 0 ? "" : form.max_order_qty} onChange={e => handleChange("max_order_qty", e.target.value)} onBlur={() => handleNumberBlur("max_order_qty")} placeholder="0" step="any" />
                                                        <div className="helper-text">Maximum quantity that can be ordered</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="purchase_lead_time" section="purchasing" customization={itemCustom} label="Purchase Lead Time (Days)" showLabel={false} defaultOrder={5}>
                                                    <div className="form-group" data-fieldname="purchase_lead_time" data-original-label="Purchase Lead Time (Days)">
                                                        <label>Purchase Lead Time (Days)</label>
                                                        <input type="number" className="searchable-input" value={form.purchase_lead_time === 0 ? "" : form.purchase_lead_time} onChange={e => handleChange("purchase_lead_time", e.target.value)} onBlur={() => handleNumberBlur("purchase_lead_time")} placeholder="0" />
                                                        <div className="helper-text">Average time to receive purchase orders</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="last_purchase_rate" section="purchasing" customization={itemCustom} label="Last Purchase Rate" showLabel={false} defaultOrder={6}>
                                                    <div className="form-group" data-fieldname="last_purchase_rate" data-original-label="Last Purchase Rate">
                                                        <label>Last Purchase Rate</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input" value={form.last_purchase_rate === 0 ? "" : form.last_purchase_rate} onChange={e => { const val = e.target.value; if (val === "" || /^\d*\.?\d*$/.test(val)) { handleChange("last_purchase_rate", val); } }} onBlur={() => handleDecimalBlur("last_purchase_rate")} placeholder="0.00" style={{ textAlign: 'right' }} />
                                                        <div className="helper-text">Most recent purchase price</div>
                                                    </div>
                                                </CustomFormField>
                                                <div className="form-group" style={{ gridColumn: 'span 2', ...(itemCustom?.hasSavedLayout ? { order: 99 } : {}) }}>
                                                    <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.allow_purchase !== false} onChange={e => handleChange("allow_purchase", e.target.checked)} /><span>Allow Purchase</span></label>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.is_customer_provided_item || false} onChange={e => handleChange("is_customer_provided_item", e.target.checked)} /><span>Customer Provided Item</span></label>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.delivered_by_supplier || false} onChange={e => handleChange("delivered_by_supplier", e.target.checked)} /><span>Delivered by Supplier</span></label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">02</div>
                                                <h3> {getDoctypeAlias('Supplier')} Details </h3>
                                            </div>
                                            <DataTable columns={[
                                                { label: "Supplier", field: "supplier", type: "select", width: "25%", required: true, options: suppliers, entityName: "Supplier", onCreateNew: (index) => handleNavigateToCreateSupplier(index), canNavigate: true, onNavigateToDetail: (row) => { const found = suppliersData.find(s => s.supplier_name === row.supplier); if (found?.id) navigateAway(`/suppliers/${found.id}`); } },
                                                { label: "Supplier Item Code", field: "supplier_item_code", width: "20%", placeholder: "Part #" },
                                                { label: "Lead Time", field: "lead_time", type: "number", width: "15%", placeholder: "Days" },
                                                { label: "Purchase UOM", field: "purchase_uom", type: "select", width: "20%", options: uoms, entityName: "UOM", onCreateNew: (index) => navigateAway('/uom/new', 'supplier_items_uom', index) },
                                                { label: "Rate", field: "rate", type: "number", width: "20%", placeholder: "0.00", step: "any", inputAlign: "right" },
                                            ]} rows={form.supplier_items} onAdd={addSupplierItemRow} onDelete={removeSupplierItemRow} onRowChange={handleSupplierItemChange} emptyMessage="No supplier details added yet." />
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">03</div>
                                                <h3>Foreign Trade</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <CustomFormField fieldname="country_of_origin" section="purchasing" customization={itemCustom} label="Country of Origin" showLabel={false} defaultOrder={7}>
                                                    <div className="form-group" data-fieldname="country_of_origin" data-original-label="Country of Origin">
                                                        <label>Country of Origin</label>
                                                        <SearchableSelect options={countries} value={form.country_of_origin || ''} onChange={(val) => handleChange("country_of_origin", val)} placeholder="Search country..." entityName="Country" />
                                                        <div className="helper-text">Country where the item is manufactured</div>
                                                    </div>
                                                </CustomFormField>
                                            </div>
                                        </div>
                                        {renderCustomFieldsForSection("purchasing")}
                                    </div>

                                    {/* SALES TAB */}
                                    <div data-section="sales" data-section-label="Sales" data-section-columns="2" style={{ display: activeTab === "sales" && (!itemCustom || !itemCustom.isSectionHidden("sales")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("sales", 5) : 5 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Sales Settings</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-sales" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="sales_uom_id" section="sales" customization={itemCustom} label="Sales UOM" showLabel={false} defaultOrder={1}>
                                                    <div className="form-group" data-fieldname="sales_uom_id" data-original-label="Sales UOM">
                                                        <label>Sales UOM</label>
                                                        <SearchableSelect options={uoms} value={getUomName(form.sales_uom_id)} onChange={(val) => handleChange("sales_uom_id", getUomId(val))} placeholder="Select sales UOM..." entityName="UOM" onCreateNew={() => navigateAway('/uom/new', 'sales_uom')} canNavigate={true} onNavigateToDetail={() => { if (form.sales_uom_id) { saveModalState(); navigate(`/uom/${form.sales_uom_id}`); } }} />
                                                        <div className="helper-text">Default UOM for selling this item</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="selling_price" section="sales" customization={itemCustom} label="Selling Price" showLabel={false} defaultOrder={2}>
                                                    <div className="form-group" data-fieldname="selling_price" data-original-label="Selling Price">
                                                        <label>Selling Price</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input" value={form.selling_price === 0 ? "" : form.selling_price} onChange={e => { const val = e.target.value; if (val === "" || /^\d*\.?\d*$/.test(val)) { handleChange("selling_price", val); } }} onBlur={() => handleDecimalBlur("selling_price")} placeholder="0.00" style={{ textAlign: 'right' }} />
                                                        <div className="helper-text">Default selling price</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="min_selling_price" section="sales" customization={itemCustom} label="Minimum Selling Price" showLabel={false} defaultOrder={3}>
                                                    <div className="form-group" data-fieldname="min_selling_price" data-original-label="Minimum Selling Price">
                                                        <label>Minimum Selling Price</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input" value={form.min_selling_price === 0 ? "" : form.min_selling_price} onChange={e => { const val = e.target.value; if (val === "" || /^\d*\.?\d*$/.test(val)) { handleChange("min_selling_price", val); } }} onBlur={() => handleDecimalBlur("min_selling_price")} placeholder="0.00" style={{ textAlign: 'right' }} />
                                                        <div className="helper-text">Minimum allowed selling price</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="max_discount" section="sales" customization={itemCustom} label="Maximum Discount (%)" showLabel={false} defaultOrder={4}>
                                                    <div className="form-group" data-fieldname="max_discount" data-original-label="Maximum Discount (%)">
                                                        <label>Maximum Discount (%)</label>
                                                        <input type="number" className="searchable-input" value={form.max_discount === 0 ? "" : form.max_discount} onChange={e => handleChange("max_discount", e.target.value)} onBlur={() => handleNumberBlur("max_discount")} placeholder="0" step="any" />
                                                        <div className="helper-text">Maximum discount percentage allowed</div>
                                                    </div>
                                                </CustomFormField>
                                                <div className="form-group" style={{ gridColumn: 'span 2', ...(itemCustom?.hasSavedLayout ? { order: 99 } : {}) }}>
                                                    <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.allow_sales !== false} onChange={e => handleChange("allow_sales", e.target.checked)} /><span>Allow Sales</span></label>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.grant_commission || false} onChange={e => handleChange("grant_commission", e.target.checked)} /><span>Grant Commission</span></label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">02</div>
                                                <h3>Customer Items</h3>
                                            </div>
                                            <DataTable columns={[
                                                { label: "Customer", field: "customer", type: "select", width: "30%", options: customerNames, entityName: "Customer", onCreateNew: (index) => navigateAway('/customers/new', 'customer_items_customer', index), canNavigate: true, onNavigateToDetail: (row) => { const found = customerNamesData.find(c => c.customer_name === row.customer); if (found?.id) navigateAway(`/customers/${found.id}`); } },
                                                { label: "Customer Group", field: "customer_group", type: "select", width: "25%", options: customerItemGroups, entityName: "Customer Group", onCreateNew: (index) => navigateAway('/customer-groups/new', 'customer_items_customer_group', index), canNavigate: true, onNavigateToDetail: (row) => { const found = customerItemGroupsData.find(g => g.group_name === row.customer_group); if (found?.id) navigateAway(`/customer-groups/${found.id}`); } },
                                                { label: "Reference Code", field: "ref_code", width: "25%", required: true, placeholder: "Ref code" },
                                            ]} rows={form.customer_items} onAdd={addCustomerItemRow} onDelete={removeCustomerItemRow} onRowChange={handleCustomerItemChange} emptyMessage="No customer items added yet." />
                                        </div>
                                        {renderCustomFieldsForSection("sales")}
                                    </div>

                                    {/* PRICING TAB */}
                                    <div data-section="pricing" data-section-label="Pricing" data-section-columns="2" style={{ display: activeTab === "pricing" && (!itemCustom || !itemCustom.isSectionHidden("pricing")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("pricing", 6) : 6 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Price Management</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-pricing" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="purchase_price" section="pricing" customization={itemCustom} label="Purchase Price" showLabel={false} defaultOrder={1}>
                                                    <div className="form-group" data-fieldname="purchase_price" data-original-label="Purchase Price">
                                                        <label>Purchase Price</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input" value={form.purchase_price === 0 ? "" : form.purchase_price} onChange={e => { const val = e.target.value; if (val === "" || /^\d*\.?\d*$/.test(val)) { handleChange("purchase_price", val); } }} onBlur={() => handleDecimalBlur("purchase_price")} placeholder="0.00" style={{ textAlign: 'right' }} />
                                                        <div className="helper-text">Cost price for purchases</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="wholesale_price" section="pricing" customization={itemCustom} label="Wholesale Price" showLabel={false} defaultOrder={2}>
                                                    <div className="form-group" data-fieldname="wholesale_price" data-original-label="Wholesale Price">
                                                        <label>Wholesale Price</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input" value={form.wholesale_price === 0 ? "" : form.wholesale_price} onChange={e => { const val = e.target.value; if (val === "" || /^\d*\.?\d*$/.test(val)) { handleChange("wholesale_price", val); } }} onBlur={() => handleDecimalBlur("wholesale_price")} placeholder="0.00" style={{ textAlign: 'right' }} />
                                                        <div className="helper-text">Price for wholesale customers</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="retail_price" section="pricing" customization={itemCustom} label="Retail Price" showLabel={false} defaultOrder={3}>
                                                    <div className="form-group" data-fieldname="retail_price" data-original-label="Retail Price">
                                                        <label>Retail Price</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input" value={form.retail_price === 0 ? "" : form.retail_price} onChange={e => { const val = e.target.value; if (val === "" || /^\d*\.?\d*$/.test(val)) { handleChange("retail_price", val); } }} onBlur={() => handleDecimalBlur("retail_price")} placeholder="0.00" style={{ textAlign: 'right' }} />
                                                        <div className="helper-text">Recommended retail price</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="distributor_price" section="pricing" customization={itemCustom} label="Distributor Price" showLabel={false} defaultOrder={4}>
                                                    <div className="form-group" data-fieldname="distributor_price" data-original-label="Distributor Price">
                                                        <label>Distributor Price</label>
                                                        <input type="text" inputMode="decimal" className="searchable-input" value={form.distributor_price === 0 ? "" : form.distributor_price} onChange={e => { const val = e.target.value; if (val === "" || /^\d*\.?\d*$/.test(val)) { handleChange("distributor_price", val); } }} onBlur={() => handleDecimalBlur("distributor_price")} placeholder="0.00" style={{ textAlign: 'right' }} />
                                                        <div className="helper-text">Price for distributors</div>
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="currency" section="pricing" customization={itemCustom} label="Currency" showLabel={false} defaultOrder={5}>
                                                    <div className="form-group" data-fieldname="currency" data-original-label="Currency">
                                                        <label>Currency</label>
                                                        <SearchableSelect options={masterCurrencies} value={form.currency || companyCurrency || "INR"} onChange={(val) => handleChange("currency", val)} placeholder="Search currencies..." entityName="Currency" required={false} />
                                                        <div className="helper-text">Default currency for pricing</div>
                                                    </div>
                                                </CustomFormField>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">02</div>
                                                <h3>Price Lists</h3>
                                            </div>
                                            <DataTable columns={[
                                                { label: "Price List", field: "price_list", type: "select", width: "25%", required: true, options: priceLists, entityName: "Price List", onCreateNew: (index) => navigateAway('/price-lists/new', 'price_list_items', index) },
                                                { label: "Currency", field: "currency", type: "select", width: "15%", options: masterCurrencies, entityName: "Currency" },
                                                { label: "Rate", field: "rate", type: "number", width: "20%", placeholder: "0.00", step: "any", inputAlign: "right" },
                                                { label: "Valid From", field: "valid_from", type: "date", width: "15%", placeholder: "From" },
                                                { label: "Valid To", field: "valid_to", type: "date", width: "15%", placeholder: "To" },
                                            ]} rows={form.price_list_items} onAdd={addPriceListItemRow} onDelete={removePriceListItemRow} onRowChange={handlePriceListItemChange} emptyMessage="No price lists added yet." />
                                        </div>
                                        {renderCustomFieldsForSection("pricing")}
                                    </div>

                                    {/* TAX TAB */}
                                    <div data-section="tax" data-section-label="Tax" data-section-columns="2" style={{ display: activeTab === "tax" && (!itemCustom || !itemCustom.isSectionHidden("tax")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("tax", 7) : 7 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Tax Configuration</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-tax" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="tax_category" section="tax" customization={itemCustom} label="Tax Category" showLabel={false} defaultOrder={1}>
                                                    <SearchableSelect options={taxCategories} value={getTaxCategoryName(form.tax_category)} onChange={(val) => handleChange("tax_category", getTaxCategoryId(val))} placeholder="Select tax category..." entityName="Tax Category" onCreateNew={() => navigateAway('/create-tax-category', 'tax_category')} canNavigate={true} onNavigateToDetail={() => { if (form.tax_category) { saveModalState(); navigate(`/tax-categories/${form.tax_category}`); } }} label="Tax Category" />
                                                </CustomFormField>
                                                <CustomFormField fieldname="gst_rate" section="tax" customization={itemCustom} label="GST Rate (%)" showLabel={false} defaultOrder={2}><div className="form-group" data-fieldname="gst_rate" data-original-label="GST Rate (%)"><label>GST Rate (%)</label><input type="number" className="searchable-input" value={form.gst_rate === 0 ? "" : form.gst_rate} onChange={e => handleChange("gst_rate", e.target.value)} onBlur={() => handleNumberBlur("gst_rate")} placeholder="0" step="any" /></div></CustomFormField>
                                                <CustomFormField fieldname="cgst" section="tax" customization={itemCustom} label="CGST (%)" showLabel={false} defaultOrder={3}><div className="form-group" data-fieldname="cgst" data-original-label="CGST (%)"><label>CGST (%)</label><input type="number" className="searchable-input" value={form.cgst === 0 ? "" : form.cgst} onChange={e => handleChange("cgst", e.target.value)} onBlur={() => handleNumberBlur("cgst")} placeholder="0" step="any" /></div></CustomFormField>
                                                <CustomFormField fieldname="sgst" section="tax" customization={itemCustom} label="SGST (%)" showLabel={false} defaultOrder={4}><div className="form-group" data-fieldname="sgst" data-original-label="SGST (%)"><label>SGST (%)</label><input type="number" className="searchable-input" value={form.sgst === 0 ? "" : form.sgst} onChange={e => handleChange("sgst", e.target.value)} onBlur={() => handleNumberBlur("sgst")} placeholder="0" step="any" /></div></CustomFormField>
                                                <CustomFormField fieldname="igst" section="tax" customization={itemCustom} label="IGST (%)" showLabel={false} defaultOrder={5}><div className="form-group" data-fieldname="igst" data-original-label="IGST (%)"><label>IGST (%)</label><input type="number" className="searchable-input" value={form.igst === 0 ? "" : form.igst} onChange={e => handleChange("igst", e.target.value)} onBlur={() => handleNumberBlur("igst")} placeholder="0" step="any" /></div></CustomFormField>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">02</div>
                                                <h3>Tax Mappings</h3>
                                            </div>
                                            <DataTable columns={[
                                                { label: "Tax Category", field: "tax_category", type: "select", width: "18%", options: taxCategories, entityName: "Tax Category", onCreateNew: (index) => navigateAway('/create-tax-category', 'tax_mappings', index), canNavigate: true, onNavigateToDetail: (row) => { if (row.tax_category) { saveModalState(); navigate(`/tax-categories/${row.tax_category}`); } } },
                                                { label: "Valid From", field: "valid_from", type: "date", width: "15%", placeholder: "From" },
                                                { label: "Valid To", field: "valid_to", type: "date", width: "15%", placeholder: "To" },
                                                { label: "Min Net Rate", field: "min_net_rate", type: "number", width: "12%", placeholder: "0", step: "any", inputAlign: "right" },
                                                { label: "Max Net Rate", field: "max_net_rate", type: "number", width: "12%", placeholder: "0", step: "any", inputAlign: "right" },
                                            ]} rows={form.tax_mappings} onAdd={addTaxMappingRow} onDelete={removeTaxMappingRow} onRowChange={handleTaxMappingChange} emptyMessage="No tax mappings added yet." />
                                        </div>
                                        {renderCustomFieldsForSection("tax")}
                                    </div>

                                    {/* MANUFACTURING TAB */}
                                    <div data-section="manufacturing" data-section-label="Manufacturing" data-section-columns="2" style={{ display: activeTab === "manufacturing" && (!itemCustom || !itemCustom.isSectionHidden("manufacturing")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("manufacturing", 8) : 8 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Manufacturing Settings</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-manufacturing" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="default_bom" section="manufacturing" customization={itemCustom} label="Default BOM" showLabel={false} defaultOrder={1}><div className="form-group" data-fieldname="default_bom" data-original-label="Default BOM"><label>Default BOM</label><SearchableSelect options={boms} value={form.default_bom || ''} onChange={(val) => handleChange("default_bom", val)} placeholder="Select Bill of Materials" entityName="BOM" onDropdownOpen={refreshBOMs} onCreateNew={() => navigateAway('/bom/new', 'default_bom')} canNavigate={true} onNavigateToDetail={() => { if (form.default_bom) { saveModalState(); navigate(`/bom/${encodeURIComponent(form.default_bom)}`); } }} /><div className="helper-text">Default Bill of Materials for manufacturing</div></div></CustomFormField>
                                                <CustomFormField fieldname="routing" section="manufacturing" customization={itemCustom} label="Routing" showLabel={false} defaultOrder={2}><div className="form-group" data-fieldname="routing" data-original-label="Routing"><label>Routing</label><input type="text" className="searchable-input" value={form.routing || ''} onChange={e => handleChange("routing", e.target.value)} placeholder="Production Routing" /><div className="helper-text">Production routing/process flow</div></div></CustomFormField>
                                                <CustomFormField fieldname="production_uom_id" section="manufacturing" customization={itemCustom} label="Production UOM" showLabel={false} defaultOrder={3}><div className="form-group" data-fieldname="production_uom_id" data-original-label="Production UOM"><label>Production UOM</label><SearchableSelect options={uoms} value={getUomName(form.production_uom_id)} onChange={(val) => handleChange("production_uom_id", getUomId(val))} placeholder="Select production UOM..." entityName="UOM" onCreateNew={() => navigateAway('/uom/new', 'production_uom')} canNavigate={true} onNavigateToDetail={() => { if (form.production_uom_id) { saveModalState(); navigate(`/uom/${form.production_uom_id}`); } }} /><div className="helper-text">UOM used in manufacturing processes</div></div></CustomFormField>
                                                <CustomFormField fieldname="scrap_percentage" section="manufacturing" customization={itemCustom} label="Scrap Percentage (%)" showLabel={false} defaultOrder={4}><div className="form-group" data-fieldname="scrap_percentage" data-original-label="Scrap Percentage (%)"><label>Scrap Percentage (%)</label><input type="number" className="searchable-input" value={form.scrap_percentage === 0 ? "" : form.scrap_percentage} onChange={e => handleChange("scrap_percentage", e.target.value)} onBlur={() => handleNumberBlur("scrap_percentage")} placeholder="0" step="any" /><div className="helper-text">Expected scrap/waste during manufacturing</div></div></CustomFormField>
                                                <CustomFormField fieldname="yield_percentage" section="manufacturing" customization={itemCustom} label="Yield Percentage (%)" showLabel={false} defaultOrder={5}><div className="form-group" data-fieldname="yield_percentage" data-original-label="Yield Percentage (%)"><label>Yield Percentage (%)</label><input type="number" className="searchable-input" value={form.yield_percentage === 0 ? "" : form.yield_percentage} onChange={e => handleChange("yield_percentage", e.target.value)} onBlur={() => handleNumberBlur("yield_percentage")} placeholder="0" step="any" /><div className="helper-text">Expected yield from manufacturing process</div></div></CustomFormField>
                                                <div className="form-group" style={{ gridColumn: 'span 2', ...(itemCustom?.hasSavedLayout ? { order: 99 } : {}) }}>
                                                    <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.make_to_stock} onChange={e => handleChange("make_to_stock", e.target.checked)} /><span>Make to Stock</span></label>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.make_to_order} onChange={e => handleChange("make_to_order", e.target.checked)} /><span>Make to Order</span></label>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.include_item_in_manufacturing !== false} onChange={e => handleChange("include_item_in_manufacturing", e.target.checked)} /><span>Include Item In Manufacturing</span></label>
                                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.supply_raw_materials_for_purchase || false} onChange={e => handleChange("supply_raw_materials_for_purchase", e.target.checked)} /><span>Supply Raw Materials for Purchase</span></label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        {renderCustomFieldsForSection("manufacturing")}
                                    </div>

                                    {/* QUALITY TAB */}
                                    <div data-section="quality" data-section-label="Quality" data-section-columns="2" style={{ display: activeTab === "quality" && (!itemCustom || !itemCustom.isSectionHidden("quality")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("quality", 9) : 9 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Quality Settings</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-quality" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="quality_inspection_required" section="quality" customization={itemCustom} label="Quality Inspection Required" showLabel={false} defaultOrder={1}><div className="form-group" data-fieldname="quality_inspection_required" data-original-label="Quality Inspection Required"><label className="checkbox-wrapper"><input type="checkbox" checked={form.quality_inspection_required || false} onChange={e => handleChange("quality_inspection_required", e.target.checked)} /><span>Quality Inspection Required</span></label><div className="helper-text">Enable quality inspection for this item</div></div></CustomFormField>
                                                <CustomFormField fieldname="incoming_inspection" section="quality" customization={itemCustom} label="Incoming Inspection" showLabel={false} defaultOrder={2}><div className="form-group" data-fieldname="incoming_inspection" data-original-label="Incoming Inspection"><label className="checkbox-wrapper"><input type="checkbox" checked={form.incoming_inspection || false} onChange={e => handleChange("incoming_inspection", e.target.checked)} /><span>Incoming Inspection</span></label><div className="helper-text">Inspect items when received</div></div></CustomFormField>
                                                <CustomFormField fieldname="outgoing_inspection" section="quality" customization={itemCustom} label="Outgoing Inspection" showLabel={false} defaultOrder={3}><div className="form-group" data-fieldname="outgoing_inspection" data-original-label="Outgoing Inspection"><label className="checkbox-wrapper"><input type="checkbox" checked={form.outgoing_inspection || false} onChange={e => handleChange("outgoing_inspection", e.target.checked)} /><span>Outgoing Inspection</span></label><div className="helper-text">Inspect items before dispatch</div></div></CustomFormField>
                                            </div>
                                        </div>
                                        {renderCustomFieldsForSection("quality")}
                                    </div>

                                    {/* ACCOUNTING TAB */}
                                    <div data-section="accounting" data-section-label="Accounting" data-section-columns="2" style={{ display: activeTab === "accounting" && (!itemCustom || !itemCustom.isSectionHidden("accounting")) ? "block" : "none", order: itemCustom && typeof itemCustom.getSectionOrder === "function" ? itemCustom.getSectionOrder("accounting", 10) : 10 }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Deferred Accounting</h3>
                                            </div>
                                            <div className="checkbox-grid">
                                                <label className="checkbox-wrapper"><input type="checkbox" checked={form.enable_deferred_expense || false} onChange={e => handleChange("enable_deferred_expense", e.target.checked)} /><span>Deferred Expense</span></label>
                                                <label className="checkbox-wrapper"><input type="checkbox" checked={form.enable_deferred_revenue || false} onChange={e => handleChange("enable_deferred_revenue", e.target.checked)} /><span>Deferred Revenue</span></label>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">02</div>
                                                <h3>Default Accounts</h3>
                                            </div>
                                            <div className="two-col-grid">
                                                <div id="slot-section-accounting" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="income_account" section="accounting" customization={itemCustom} label="Income Account" showLabel={false} defaultOrder={1}>
                                                    <SearchableSelect options={accounts} value={getAccountName(form.income_account, form.income_account_name)} onChange={(val) => { handleChange("income_account", val); handleChange("income_account_name", val); }} placeholder="Select income account..." entityName="Account" onCreateNew={() => navigateAway('/accounts/new', 'income_account')} label="Income Account" />
                                                </CustomFormField>
                                                <CustomFormField fieldname="expense_account" section="accounting" customization={itemCustom} label="Expense Account" showLabel={false} defaultOrder={2}>
                                                    <SearchableSelect options={accounts} value={getAccountName(form.expense_account, form.expense_account_name)} onChange={(val) => { handleChange("expense_account", val); handleChange("expense_account_name", val); }} placeholder="Select expense account..." entityName="Account" onCreateNew={() => navigateAway('/accounts/new', 'expense_account')} label="Expense Account" />
                                                </CustomFormField>
                                                <CustomFormField fieldname="inventory_account" section="accounting" customization={itemCustom} label="Inventory Account" showLabel={false} defaultOrder={3}>
                                                    <SearchableSelect options={accounts} value={getAccountName(form.inventory_account, form.inventory_account_name)} onChange={(val) => { handleChange("inventory_account", val); handleChange("inventory_account_name", val); }} placeholder="Select inventory account..." entityName="Account" onCreateNew={() => navigateAway('/accounts/new', 'inventory_account')} label="Inventory Account" />
                                                </CustomFormField>
                                                <CustomFormField fieldname="cost_center" section="accounting" customization={itemCustom} label="Cost Center" showLabel={false} defaultOrder={4}>
                                                    <SearchableSelect options={costCenters} value={form.cost_center || ''} onChange={(val) => handleChange("cost_center", val)} placeholder="Select cost center..." entityName="Cost Center" onCreateNew={() => navigateAway('/cost-centers/new', 'cost_center')} label="Cost Center" />
                                                </CustomFormField>
                                                <CustomFormField fieldname="standard_cost" section="accounting" customization={itemCustom} label="Standard Cost" showLabel={false} defaultOrder={5}>
                                                    <div className="form-group" data-fieldname="standard_cost" data-original-label="Standard Cost"><label>Standard Cost</label><input type="number" className="searchable-input" value={form.standard_cost === 0 ? "" : form.standard_cost} onChange={e => handleChange("standard_cost", e.target.value)} onBlur={() => handleNumberBlur("standard_cost")} placeholder="0.00" step="any" /><div className="helper-text">Standard cost for inventory valuation</div></div>
                                                </CustomFormField>
                                            </div>
                                        </div>

                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">03</div>
                                                <h3>Company Defaults</h3>
                                            </div>
                                            <DataTable columns={[
                                                { label: "Company", field: "company", type: "select", width: "18%", required: true, options: companies, entityName: "Company", onCreateNew: (index) => navigateAway('/companies/new', 'company_defaults_company', index), canNavigate: true, onNavigateToDetail: (row) => { if (row.company) { const found = companiesData.find(c => c.company_name === row.company); if (found?.id) navigateAway(`/companies/${found.id}`); } } },
                                                { label: "Default Warehouse", field: "default_warehouse", type: "select", width: "18%", options: warehouses, entityName: "Warehouse", onCreateNew: (index) => navigateAway('/warehouses/new', 'company_defaults_warehouse', index), canNavigate: true, onNavigateToDetail: (row) => { if (row.default_warehouse) { saveModalState(); navigate(`/warehouses/${row.default_warehouse}`); } } },
                                                { label: "Default Price List", field: "default_price_list", type: "select", width: "18%", options: priceLists, entityName: "Price List", onCreateNew: (index) => navigateAway('/price-lists/new', 'company_defaults_price_list', index) },
                                                { label: "Income Account", field: "income_account", type: "select", width: "18%", options: accounts, entityName: "Account", getDisplayName: getAccountName, onCreateNew: (index) => navigateAway('/accounts/new', 'company_defaults_income_account', index) },
                                                { label: "Expense Account", field: "expense_account", type: "select", width: "18%", options: accounts, entityName: "Account", getDisplayName: getAccountName, onCreateNew: (index) => navigateAway('/accounts/new', 'company_defaults_expense_account', index) },
                                            ]} rows={form.company_defaults} onAdd={addCompanyDefaultRow} onDelete={removeCompanyDefaultRow} onRowChange={handleCompanyDefaultChange} emptyMessage="No company defaults added yet." />
                                        </div>
                                        {renderCustomFieldsForSection("accounting")}
                                    </div>

                                    {/* ACTIVITY TAB */}
                                    <div style={{ display: activeTab === "activity" ? "block" : "none" }}>
                                        <div className="form-section-card">
                                            <div className="section-title-wrapper">
                                                <div className="section-number">01</div>
                                                <h3>Activity</h3>
                                            </div>
                                            <div className="section-body" style={{ padding: '0' }}>
                                                <ActivityHeatmap activities={activities || []} />
                                                <div style={{ marginTop: '24px' }}>
                                                    <ActivityFeed activities={activities || []} currentUserEmail={currentUserEmail} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* USER-DEFINED CUSTOM SECTIONS */}
                                    {(itemCustom?.getCustomSections ? itemCustom.getCustomSections() : [])
                                        .filter(sec => !tabs.some(t => t.id === sec.key || t.label === sec.label) && sec.key !== 'variants')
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
                                                            <h3>{sec.label || `Custom Section ${sIdx + 1}`}</h3>
                                                        </div>
                                                        <div className="two-col-grid">
                                                            <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                            <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                            {sec.label && <div id={`slot-section-${toSnake(sec.label)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>}
                                                            <div id={`slot-section-custom-sec-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                            {secCustomFields.map((cf, cfIdx) => (
                                                                <div
                                                                    key={cf.fieldname}
                                                                    className="form-group"
                                                                    data-fieldname={cf.fieldname}
                                                                    data-custom-column={cf.custom_column || undefined}
                                                                    style={itemCustom?.hasSavedLayout ? { order: itemCustom.getFieldOrder(cf.fieldname, 100 + cfIdx) } : undefined}
                                                                >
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
                                </div>
                            </fieldset>
                        </div>

                        {/* Right Column: Live Summary Sidebar (Exact BOM Detail Replica) */}
                        <aside className="pl-summary-column">
                            <div className="ls-panel">
                                <div className="ls-panel-head">
                                    <div className="ls-panel-title-wrap">
                                        <div className="ls-panel-icon">
                                            <Package size={13} strokeWidth={2.5} />
                                        </div>
                                        <span className="ls-panel-heading">Live Summary</span>
                                    </div>
                                    <span className="ls-panel-id">{form.item_code}</span>
                                </div>

                                {/* Accordion Section 1: Item Overview */}
                                <div className="ls-section">
                                    <div className="ls-row" onClick={() => toggleSidebarSection('overview')}>
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Box size={12} strokeWidth={2.2} />
                                            </div>
                                            <span className="ls-row-label">Item Overview</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className={`pl-status-pill ${!form.disabled ? 'status-submitted' : 'status-cancelled'}`} style={{ fontSize: '8.5px', padding: '1px 6px' }}>
                                                {!form.disabled ? 'Active' : 'Disabled'}
                                            </span>
                                            <svg className={`ls-chevron${openSections.overview ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className={`ls-body${openSections.overview ? ' open' : ''}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Status</span>
                                                <span className={`pl-status-pill ${!form.disabled ? 'status-submitted' : 'status-cancelled'}`} style={{ fontSize: '8.5px', padding: '1px 6px' }}>
                                                    {!form.disabled ? 'Active' : 'Disabled'}
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Item Name</span>
                                                <span className="ls-v">{form.item_name || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Item Group</span>
                                                <span className="ls-v">{getGroupName(form.item_group_id) || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Stock UOM</span>
                                                <span className="ls-v">{getUomName(form.stock_uom_id) || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Brand</span>
                                                <span className="ls-v">{form.brand || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Default Warehouse</span>
                                                <span className="ls-v">{getWarehouseName(form.default_warehouse) || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Maintain Stock</span>
                                                <span className="ls-v">{form.maintain_stock ? 'Yes' : 'No'}</span>
                                            </div>
                                            {form.has_variants && (
                                                <div className="ls-kv">
                                                    <span className="ls-k">Has Variants</span>
                                                    <span className="ls-v">Yes ({form.variant_attributes?.length || 0} attrs)</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Accordion Section 2: Valuation & Pricing */}
                                <div className="ls-section">
                                    <div className="ls-row" onClick={() => toggleSidebarSection('pricing')}>
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <DollarSign size={12} strokeWidth={2.2} />
                                            </div>
                                            <span className="ls-row-label">Valuation & Pricing</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{form.currency || companyCurrency || 'INR'} {form.standard_selling_rate || form.selling_price || 0}</span>
                                            <svg className={`ls-chevron${openSections.pricing ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className={`ls-body${openSections.pricing ? ' open' : ''}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Standard Selling Rate</span>
                                                <span className="ls-v">{form.currency || companyCurrency || 'INR'} {form.standard_selling_rate || 0}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Valuation Rate</span>
                                                <span className="ls-v">{form.currency || companyCurrency || 'INR'} {form.valuation_rate || 0}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Last Purchase Rate</span>
                                                <span className="ls-v">{form.currency || companyCurrency || 'INR'} {form.last_purchase_rate || 0}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Selling Price</span>
                                                <span className="ls-v">{form.currency || companyCurrency || 'INR'} {form.selling_price || 0}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Valuation Method</span>
                                                <span className="ls-v">{form.valuation_method || 'FIFO'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Accordion Section 3: Inventory Levels */}
                                <div className="ls-section">
                                    <div className="ls-row" onClick={() => toggleSidebarSection('inventory')}>
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Layers size={12} strokeWidth={2.2} />
                                            </div>
                                            <span className="ls-row-label">Inventory Levels</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{form.opening_stock || 0} {getUomName(form.stock_uom_id)}</span>
                                            <svg className={`ls-chevron${openSections.inventory ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className={`ls-body${openSections.inventory ? ' open' : ''}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Opening Stock</span>
                                                <span className="ls-v">{form.opening_stock || 0} {getUomName(form.stock_uom_id)}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Reorder Level</span>
                                                <span className="ls-v">{form.reorder_level || 0}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Reorder Qty</span>
                                                <span className="ls-v">{form.reorder_qty || 0}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Safety Stock</span>
                                                <span className="ls-v">{form.safety_stock || 0}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Lead Time</span>
                                                <span className="ls-v">{form.lead_time_days ? `${form.lead_time_days} days` : '—'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Record Actions (Matching BOMDetail Exactly) */}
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
                                            doctype="item"
                                            docId={form.item_code}
                                            assignedTo={assignedTo || ""}
                                            onAssignedTo={(email) => setAssignedTo(email)}
                                            ownerOptions={ownerOptions}
                                            tags={Array.isArray(tags) ? tags.join(", ") : (tags || form.tags || "")}
                                            onTagsChange={(newTags) => {
                                                setTags(typeof newTags === 'string' ? newTags.split(",").map(t => t.trim()).filter(Boolean) : newTags);
                                                handleChange("tags", Array.isArray(newTags) ? newTags.join(", ") : newTags);
                                            }}
                                        />
                                    </div>
                                </div>

                            </div>
                        </aside>
                    </div>
                </div>

                {/* Modals */}
                {activeSubModal === 'new-item-group' && createPortal(
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <ItemGroupCreate isOpen={true} onClose={closeSubModal} onSuccess={async (newGroup) => { await refreshItemGroups(); if (newGroup?.name) handleChange("item_group_id", newGroup.id); closeSubModal(); }} navigate={navigate} />
                        </div>
                    </div>,
                    document.body
                )}

                {activeSubModal === 'new-uom' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <UOMModal isOpen={true} onClose={closeSubModal} onSuccess={async (newUom) => { const freshData = await refreshUOMs(); const targetName = typeof newUom === "string" ? newUom : newUom?.uom_name; let foundUom = freshData?.find(u => u.uom_name === targetName); if (!foundUom && targetName) foundUom = freshData?.find(u => u.uom_name.toLowerCase() === targetName.toLowerCase()); const newUomId = foundUom?.id || newUom?.id || null; if (pendingUomField === 'stock_uom') handleChange("stock_uom_id", newUomId); else if (pendingUomField === 'purchase_uom') handleChange("purchase_uom_id", newUomId); else if (pendingUomField === 'sales_uom') handleChange("sales_uom_id", newUomId); else if (pendingUomField === 'manufacturing_uom') handleChange("manufacturing_uom_id", newUomId); else if (pendingUomField === 'weight_uom') handleChange("weight_uom_id", newUomId); else if (pendingUomField === 'uom_conv') { const newConversions = [...(form.uom_conversions || [])]; newConversions.push({ uom_id: newUomId, conversion_factor: 1, is_default_purchase: false, is_default_sales: false }); setForm(prev => ({ ...prev, uom_conversions: newConversions })); } setPendingUomField(null); closeSubModal(); }} />
                        </div>
                    </div>
                )}

                {activeSubModal === 'new-account' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <AccountModal isOpen={true} onClose={closeSubModal} onSuccess={async (newAccount) => {
                                const freshData = await refreshAccounts();
                                if (newAccount?.account_name && pendingAccountField) {
                                    handleChange(pendingAccountField, newAccount.account_name);
                                }
                                setPendingAccountField(null);
                                closeSubModal();
                            }} />
                        </div>
                    </div>
                )}


                {activeSubModal === 'new-company' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <CompanyCreateModal isOpen={true} onClose={closeSubModal} onSuccess={async (newCompany) => { await refreshCompanies(); if (newCompany?.company_name && editingCompanyIndex !== null) { const found = companiesData.find(c => c.company_name === newCompany.company_name); if (found) { handleCompanyDefaultChange(editingCompanyIndex, "company", found.company_name); setEditingCompanyIndex(null); } } closeSubModal(); }} isEditing={false} />
                        </div>
                    </div>
                )}

                {showPriceListModal && createPortal(
                    <PriceListModal isOpen={true} onClose={() => setShowPriceListModal(false)} onSubmit={async () => { await refreshPriceLists(); setShowPriceListModal(false); }} initialData={null} isEditing={false} />,
                    document.body
                )}

                {activeSubModal === 'new-tax-category' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <TaxCategoryModal
                                isOpen={true}
                                onClose={closeSubModal}
                                onSubmit={async (newTaxCategory) => {
                                    await refreshTaxCategories();
                                    const title = newTaxCategory?.title || newTaxCategory?.name;
                                    if (title) {
                                        if (pendingTaxCategoryField === 'tax_category') {
                                            handleChange("tax_category", newTaxCategory.id || title);
                                        } else if (pendingTaxCategoryField?.field === 'tax_mappings' && pendingTaxCategoryField.index !== undefined) {
                                            handleTaxMappingChange(pendingTaxCategoryField.index, "tax_category", title);
                                        }
                                    }
                                    setPendingTaxCategoryField(null);
                                    closeSubModal();
                                }}
                            />
                        </div>
                    </div>
                )}

                {activeSubModal === 'new-item-attribute' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <ItemAttributeModal isOpen={true} onClose={closeSubModal} onSuccess={async (newAttribute) => { const freshData = await refreshItemAttributes(); if (newAttribute?.attribute_name && editingVariantAttributeIndex !== null) { const foundAttr = freshData?.find(a => (a.attribute_name || a.name) === newAttribute.attribute_name); if (foundAttr) { handleVariantAttributeChange(editingVariantAttributeIndex, "attribute", foundAttr.attribute_name || foundAttr.name); setEditingVariantAttributeIndex(null); } } closeSubModal(); }} initialData={null} isEditing={false} />
                        </div>
                    </div>
                )}

                {activeSubModal === 'new-warehouse' && (
                    <WarehouseModal isOpen={true} onClose={closeSubModal} onSuccess={async (newWarehouse) => { await refreshWarehouses(); if (newWarehouse?.warehouse_name && pendingWarehouseField) { const newWarehouseId = getWarehouseId(newWarehouse.warehouse_name); if (pendingWarehouseField === 'default_warehouse') handleChange("default_warehouse", newWarehouseId); else if (pendingWarehouseField === 'purchase_warehouse') handleChange("default_purchase_warehouse", newWarehouseId); else if (pendingWarehouseField === 'sales_warehouse') handleChange("default_sales_warehouse", newWarehouseId); else if (pendingWarehouseField === 'transit_warehouse') handleChange("transit_warehouse", newWarehouseId); else if (pendingWarehouseField === 'auto_reorder') { const newReorders = [...(form.auto_reorder || [])]; newReorders.push({ warehouse: newWarehouse.warehouse_name, request_for: "", reorder_level: 0, reorder_qty: 0, material_request_type: "Purchase" }); setForm(prev => ({ ...prev, auto_reorder: newReorders })); } setPendingWarehouseField(null); } closeSubModal(); }} />
                )}

                {showCreateCustomerModal && createPortal(
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowCreateCustomerModal(false); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <CustomerModal isOpen={true} onClose={() => setShowCreateCustomerModal(false)} onSuccess={async (newCustomer) => { await refreshCustomers(); if (newCustomer?.customer_name && editingCustomerItemIndex !== null) { const found = customerNamesData.find(c => c.customer_name === newCustomer.customer_name); if (found) { handleCustomerItemChange(editingCustomerItemIndex, "customer", found.customer_name); setEditingCustomerItemIndex(null); } } setShowCreateCustomerModal(false); }} navigate={navigate} />
                        </div>
                    </div>,
                    document.body
                )}

                {showCreateCustomerGroupModal && (
                    <CustomerGroupModal isOpen={true} onClose={() => setShowCreateCustomerGroupModal(false)} onSuccess={async (newGroup) => { await refreshCustomerGroups(); if (newGroup?.group_name && editingCustomerItemIndex !== null) { const found = customerItemGroupsData.find(g => g.group_name === newGroup.group_name); if (found) { handleCustomerItemChange(editingCustomerItemIndex, "customer_group", found.group_name); setEditingCustomerItemIndex(null); } } setShowCreateCustomerGroupModal(false); }} />
                )}

                {showAddToDoModal && (
                    <AddToDoModal onClose={() => setShowAddToDoModal(false)} onSubmit={async (todoData) => { try { const token = localStorage.getItem('access_token'); const response = await fetch(`${API_BASE_URL}/items/${item_code}/todos`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ assigned_to: todoData.assignedTo, assigned_group: todoData.assignToGroup, due_date: todoData.completeBy, priority: todoData.priority, comment: todoData.comment, item_id: item_code }) }); if (response.ok) { setShowAddToDoModal(false); alert('ToDo added successfully!'); } else { const error = await response.json(); alert(error.detail || "Failed to create todo"); } } catch (error) { console.error("Error creating todo:", error); alert("Network error. Please try again."); } }} leadId={item_code} />
                )}

                {/* SINGLE VARIANT MODAL */}
                {showSingleVariantModal && createPortal(
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(15,14,30,0.55)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1200, backdropFilter: 'blur(6px)'
                    }} onClick={() => !variantCreating && setShowSingleVariantModal(false)}>
                        <div onClick={e => e.stopPropagation()} style={{
                            background: '#ffffff', borderRadius: '6px', width: '480px',
                            maxWidth: '90vw', boxShadow: '0 25px 60px rgba(0,0,0,0.2)', overflow: 'hidden',
                            fontFamily: 'Inter, sans-serif'
                        }}>
                            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Create Single Variant</div>
                                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>Select one value per attribute</div>
                                </div>
                                <button onClick={() => setShowSingleVariantModal(false)} disabled={variantCreating}
                                    style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer', fontSize: '18px', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>—</button>
                            </div>
                            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px', maxHeight: '60vh', overflowY: 'auto' }}>
                                {(form.variant_attributes || []).filter(a => a.attribute).map((attr, idx) => {
                                    const opts = (attributeOptions[attr.attribute] || [])
                                        .map(v => typeof v === 'string' ? v : v.value || v.name).filter(Boolean);
                                    const suggestedVals = attr.value
                                        ? attr.value.split(',').map(s => s.trim()).filter(Boolean) : [];
                                    const allOpts = [...new Set([...opts, ...suggestedVals])];
                                    return (
                                        <div key={idx}>
                                            <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                                                {attr.attribute} <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            {allOpts.length > 0 ? (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                    {allOpts.map((opt, oi) => {
                                                        const isSelected = singleVariantValues[attr.attribute] === opt;
                                                        return (
                                                            <button key={oi} type="button"
                                                                onClick={() => setSingleVariantValues(prev => ({ ...prev, [attr.attribute]: opt }))}
                                                                style={{
                                                                    padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
                                                                    fontFamily: 'Inter, sans-serif', fontWeight: isSelected ? 600 : 500,
                                                                    border: `1.5px solid ${isSelected ? '#099268' : '#e2e8f0'}`,
                                                                    background: isSelected ? '#f0fdf4' : '#ffffff',
                                                                    color: isSelected ? '#099268' : '#475569',
                                                                    transition: 'all 0.15s'
                                                                }}>
                                                                {opt}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <input type="text"
                                                    value={singleVariantValues[attr.attribute] || ''}
                                                    onChange={e => setSingleVariantValues(prev => ({ ...prev, [attr.attribute]: e.target.value }))}
                                                    placeholder={`Enter ${attr.attribute} value...`}
                                                    style={{ width: '100%', height: '42px', padding: '0 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                                                    onFocus={e => e.target.style.borderColor = '#099268'}
                                                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                                {Object.values(singleVariantValues).some(v => v?.trim()) && (
                                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 14px', fontSize: '13px', color: '#166534' }}>
                                        <span style={{ fontWeight: 600 }}>Preview: </span>
                                        {form.item_code}-{Object.entries(singleVariantValues).filter(([, v]) => v?.trim()).map(([attr, v]) => getAbbreviationOrValue(attr, v)).join('-')}
                                    </div>
                                )}
                            </div>
                            <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px', background: '#f8fafc' }}>
                                <button onClick={() => setShowSingleVariantModal(false)} disabled={variantCreating}
                                    style={{ height: '38px', padding: '0 20px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: '#ffffff', cursor: 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', color: '#475569' }}>
                                    Cancel
                                </button>
                                <button onClick={handleCreateSingleVariant} disabled={variantCreating}
                                    style={{ height: '38px', padding: '0 20px', borderRadius: '8px', border: 'none', background: variantCreating ? '#94a3b8' : '#099268', cursor: variantCreating ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {variantCreating ? '? Creating...' : 'Create Variant'}
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

                {/* MULTIPLE VARIANTS MODAL */}
                {showMultiVariantModal && createPortal(
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(15,14,30,0.55)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1200, backdropFilter: 'blur(6px)'
                    }} onClick={() => !variantCreating && setShowMultiVariantModal(false)}>
                        <div onClick={e => e.stopPropagation()} style={{
                            background: '#ffffff', borderRadius: '6px', width: '580px',
                            maxWidth: '92vw', maxHeight: '85vh', display: 'flex', flexDirection: 'column',
                            boxShadow: '0 25px 60px rgba(0,0,0,0.2)', fontFamily: 'Inter, sans-serif', overflow: 'hidden'
                        }}>
                            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Create Multiple Variants</div>
                                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>Select values — all combinations will be generated</div>
                                </div>
                                <button onClick={() => setShowMultiVariantModal(false)} disabled={variantCreating}
                                    style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer', fontSize: '18px', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>—</button>
                            </div>
                            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {(form.variant_attributes || []).filter(a => a.attribute).map((attr, idx) => {
                                    const opts = (attributeOptions[attr.attribute] || [])
                                        .map(v => typeof v === 'string' ? v : v.value || v.name).filter(Boolean);
                                    const suggestedVals = attr.value
                                        ? attr.value.split(',').map(s => s.trim()).filter(Boolean) : [];
                                    const allOpts = [...new Set([...opts, ...suggestedVals])];
                                    const selected = multiVariantValues[attr.attribute] || [];
                                    return (
                                        <div key={idx}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                                                    {attr.attribute}
                                                    <span style={{ fontSize: '12px', fontWeight: 400, color: '#94a3b8', marginLeft: '8px', textTransform: 'none' }}>
                                                        {selected.length} selected
                                                    </span>
                                                </div>
                                                {allOpts.length > 0 && (
                                                    <button type="button" onClick={() => {
                                                        const allSelected = selected.length === allOpts.length;
                                                        setMultiVariantValues(prev => ({ ...prev, [attr.attribute]: allSelected ? [] : [...allOpts] }));
                                                    }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', color: '#099268', fontWeight: 600, fontFamily: 'Inter, sans-serif' }}>
                                                        {selected.length === allOpts.length ? 'Deselect All' : 'Select All'}
                                                    </button>
                                                )}
                                            </div>
                                            {allOpts.length > 0 ? (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                    {allOpts.map((opt, oi) => {
                                                        const isChecked = selected.includes(opt);
                                                        return (
                                                            <label key={oi} style={{
                                                                display: 'flex', alignItems: 'center', gap: '8px',
                                                                padding: '8px 14px', borderRadius: '8px', cursor: 'pointer',
                                                                border: `1.5px solid ${isChecked ? '#099268' : '#e2e8f0'}`,
                                                                background: isChecked ? '#f0fdf4' : '#ffffff',
                                                                fontSize: '14px', fontFamily: 'Inter, sans-serif',
                                                                color: isChecked ? '#099268' : '#475569',
                                                                fontWeight: isChecked ? 600 : 400, transition: 'all 0.15s'
                                                            }}>
                                                                <input type="checkbox" checked={isChecked}
                                                                    onChange={e => setMultiVariantValues(prev => ({
                                                                        ...prev,
                                                                        [attr.attribute]: e.target.checked
                                                                            ? [...(prev[attr.attribute] || []), opt]
                                                                            : (prev[attr.attribute] || []).filter(v => v !== opt)
                                                                    }))}
                                                                    style={{ accentColor: '#099268', width: '15px', height: '15px', margin: 0 }} />
                                                                {opt}
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div>
                                                    <input type="text"
                                                        placeholder={`Type values separated by commas (e.g. Red, Blue, Green)`}
                                                        defaultValue={(multiVariantValues[attr.attribute] || []).join(', ')}
                                                        onBlur={e => {
                                                            const vals = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                                                            setMultiVariantValues(prev => ({ ...prev, [attr.attribute]: vals }));
                                                        }}
                                                        style={{ width: '100%', height: '42px', padding: '0 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                                                        onFocus={e => e.target.style.borderColor = '#099268'}
                                                        onBlurCapture={e => e.target.style.borderColor = '#e2e8f0'}
                                                    />
                                                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Separate values with commas</div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {(() => {
                                    const attrs = (form.variant_attributes || []).filter(a => a.attribute);
                                    const keys = attrs.map(a => a.attribute);
                                    const hasAny = attrs.some(a => (multiVariantValues[a.attribute] || []).length > 0);
                                    const hasAll = attrs.every(a => (multiVariantValues[a.attribute] || []).length > 0);
                                    if (!hasAny) return null;
                                    const combos = hasAll ? generateCartesian(keys, multiVariantValues) : [];
                                    return (
                                        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px' }}>
                                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#166534', marginBottom: hasAll && combos.length > 0 ? '10px' : '0' }}>
                                                {hasAll ? `${combos.length} variant${combos.length !== 1 ? 's' : ''} will be created` : 'Select values for all attributes to see preview'}
                                            </div>
                                            {hasAll && combos.length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                    {combos.slice(0, 24).map((combody, ci) => (
                                                        <span key={ci} style={{ background: '#dcfce7', color: '#166534', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 500 }}>
                                                            {form.item_code}-{Object.entries(combody).map(([attr, val]) => getAbbreviationOrValue(attr, val)).filter(v => v?.trim()).join('-')}
                                                        </span>
                                                    ))}
                                                    {combos.length > 24 && (
                                                        <span style={{ fontSize: '12px', color: '#64748b', padding: '3px 8px' }}>+{combos.length - 24} more</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}
                            </div>
                            <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                                <div style={{ fontSize: '13px', color: '#64748b' }}>
                                    {(() => {
                                        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
                                        const hasAll = attrs.every(a => (multiVariantValues[a.attribute] || []).length > 0);
                                        if (!hasAll) return 'Select values above';
                                        const combos = generateCartesian(attrs.map(a => a.attribute), multiVariantValues);
                                        return `${combos.length} combination${combos.length !== 1 ? 's' : ''}`;
                                    })()}
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => setShowMultiVariantModal(false)} disabled={variantCreating}
                                        style={{ height: '38px', padding: '0 20px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: '#ffffff', cursor: 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', color: '#475569' }}>
                                        Cancel
                                    </button>
                                    <button onClick={handleCreateMultiVariants} disabled={variantCreating}
                                        style={{ height: '38px', padding: '0 20px', borderRadius: '8px', border: 'none', background: variantCreating ? '#94a3b8' : '#099268', cursor: variantCreating ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {variantCreating ? '? Creating...' : 'Create Variants'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
            </div>
        </>
    );
}


