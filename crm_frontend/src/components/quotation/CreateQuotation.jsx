import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, MEDIA_URL } from '../../config';
import GlobalAddressSection from '../common/GlobalAddressSection';
import PaymentTermModal from '../modeOfPayment/PaymentTermModal';
import AccountModal from '../accounts/AccountModal';
import AddressModal from '../addressList/AddressModal';
import ItemTable from '../item/ItemTable';
import ItemModal from '../item/ItemModal';
import UOMModal from '../uom/UOMModal';
import { numberToWords } from '../../utils/numberToWords';
import CustomizeFormModal from '../CustomizeFormModal';
import { QUOTATION_DEFAULT_SECTIONS } from './QuotationDefaults';
import SalesTaxTable, { fetchAndApplyTaxTemplate } from '../salestaxtable/SalesTaxTable';
import PaymentScheduleTable from '../payment/PaymentScheduleTable';
import TermsandCondition from '../Terms/TermsandCondition';
import SearchableSelect from '../common/SearchableSelect';
import { useCompanyCurrency } from '../../hooks/useCompanyCurrency';
import { getExchangeRate } from '../../services/exchangeRateService';
import {
  Calendar as CalendarIcon, Check, ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  Building, MapPin, Phone, Mail, FileText, Sparkles, Plus, Edit3, Trash2,
  Info, User, Globe, Tag, DollarSign, Layers, Shield, Hash, ExternalLink,
  Save, Clock, Briefcase, X, CreditCard, Percent, ArrowRight, RefreshCw,
  MoreVertical, Settings
} from 'lucide-react';

const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── ROOT SCOPE DESIGN TOKENS ── */
  .clp-page {
    /* Default: Light Theme (Modern Blue SaaS Aesthetic) */
    --clp-bg: #F8FAFC;
    --clp-header-bg: #FFFFFF;
    --clp-card-bg: #FFFFFF;
    --clp-card-header-bg: #FFFFFF;
    --clp-card-hover: #FFFFFF;
    --clp-card-subtle: #F8FAFC;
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
    --clp-accent-blue: #3B82F6;
    --clp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
    --clp-card-elevated-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.06), 0 8px 10px -6px rgba(15, 23, 42, 0.04);
    --clp-stepper-bg: #FFFFFF;
    --clp-stepper-border: #E2E8F0;
    --clp-stepper-item-bg: #F8FAFC;
    --clp-stepper-item-active-bg: #EFF6FF;
    --clp-stepper-item-complete-bg: #EFF6FF;
    --clp-btn-ghost-bg: #F1F5F9;
    --clp-btn-ghost-text: #334155;
    --clp-btn-ghost-hover: #E2E8F0;
    --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    overflow: hidden;
  }

  /* ── DARK THEME OVERRIDES (Preserves emerald green strictly) ── */
  html[data-theme="dark"] .clp-page,
  [data-theme="dark"] .clp-page {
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
    --clp-accent-blue: #00A878;
    --clp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    --clp-card-elevated-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.35), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
    --clp-stepper-bg: #0D141D;
    --clp-stepper-border: #263445;
    --clp-stepper-item-bg: #111A24;
    --clp-stepper-item-active-bg: rgba(0, 168, 120, 0.14);
    --clp-stepper-item-complete-bg: rgba(0, 168, 120, 0.10);
    --clp-btn-ghost-bg: #182330;
    --clp-btn-ghost-text: #CBD5E1;
    --clp-btn-ghost-hover: #223042;
  }

  /* ── STICKY PAGE TOP HEADER ── */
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
    transition: height 0.2s ease, padding 0.2s ease;
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  @media (max-width: 1439px) and (min-width: 1024px) {
    .clp-header { padding: 0 20px; }
  }
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header { padding: 0 16px; gap: 12px; }
  }
  @media (max-width: 767px) {
    .clp-header {
      height: auto;
      min-height: 52px;
      padding: 10px 14px;
      flex-wrap: wrap;
      gap: 10px;
    }
    .clp-header-left {
      gap: 10px;
      width: 100%;
      justify-content: space-between;
    }
  }
  @media (max-width: 429px) {
    .clp-header { padding: 8px 12px; gap: 8px; }
    .clp-header-left { gap: 8px; }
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

  .clp-breadcrumb-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: var(--clp-text-muted);
  }
  .clp-breadcrumb-link {
    color: var(--clp-text-muted);
    text-decoration: none;
    cursor: pointer;
    transition: color 0.15s ease;
  }
  .clp-breadcrumb-link:hover {
    color: var(--clp-primary);
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  @media (max-width: 429px) {
    .clp-title-row { gap: 6px; }
    .clp-status-pill { font-size: 10px; padding: 1px 7px; }
  }

  .clp-title {
    font-family: var(--clp-font-family);
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary);
    letter-spacing: -0.02em;
    margin: 0;
    white-space: nowrap;
  }

  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 9999px;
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
    justify-content: flex-end;
    margin-left: auto;
    gap: 8px;
    flex-shrink: 0;
  }
  .clp-more-menu-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--clp-text-secondary);
    transition: all 0.15s ease;
  }
  .clp-more-menu-btn:hover {
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-text-primary);
    border-color: var(--clp-input-hover);
  }
  .clp-more-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    right: 0;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    box-shadow: var(--clp-card-elevated-shadow);
    z-index: 100;
    min-width: 170px;
    padding: 6px;
  }
  .clp-more-dropdown-item {
    padding: 8px 12px;
    font-size: 13px;
    cursor: pointer;
    border-radius: 6px;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--clp-text-primary);
    transition: background 0.15s ease;
  }
  .clp-more-dropdown-item:hover {
    background: var(--clp-btn-ghost-bg);
  }
  @media (max-width: 767px) {
    .clp-header-actions {
      width: 100%;
      justify-content: flex-end;
      gap: 8px;
    }
  }
  @media (max-width: 429px) {
    .clp-header-actions {
      justify-content: space-between;
      gap: 8px;
    }
    .clp-header-actions .clp-btn-ghost {
      flex: 1 1 auto;
    }
    .clp-header-actions .primary-btn-3d {
      flex: 1 1 auto;
      text-align: center;
    }
    .clp-more-menu-btn {
      flex-shrink: 0;
    }
  }

  .save-text-desktop {
    display: inline !important;
  }
  .save-text-mobile {
    display: none !important;
  }
  @media (max-width: 600px) {
    .save-text-desktop {
      display: none !important;
    }
    .save-text-mobile {
      display: inline !important;
    }
  }

  .clp-btn {
    height: 30px;
    min-height: 30px;
    padding: 0 14px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid transparent;
    outline: none;
    white-space: nowrap;
    font-family: inherit;
    user-select: none;
    box-sizing: border-box;
  }

  .clp-btn-ghost {
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-btn-ghost-text);
    border: 1px solid var(--clp-border);
  }
  .clp-btn-ghost:hover:not(:disabled) {
    background: var(--clp-btn-ghost-hover);
    color: var(--clp-text-primary);
    border-color: var(--clp-input-hover);
  }
  .clp-btn-ghost:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .clp-btn-primary {
    background: var(--clp-primary);
    color: #FFFFFF;
    border: 1px solid transparent;
    box-shadow: 0 2px 6px var(--clp-primary-glow);
  }
  .clp-btn-primary:hover:not(:disabled) {
    background: var(--clp-primary-hover);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px var(--clp-primary-glow);
  }
  .clp-btn-primary:active:not(:disabled) { transform: translateY(0); }
  .clp-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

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
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 16px !important;
    height: 34px !important;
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
  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em);
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: 'Inter', sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 13.5px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap !important;
    word-break: keep-all !important;
    flex-shrink: 0 !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
    user-select: none;
  }
  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

  /* Compact header Save button variant */
  .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 13px !important;
  }
  .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 5px !important;
  }

  /* Vibrant 3D Blue Theme ONLY in Light Mode */
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.45) !important;
    box-shadow:
      -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35),
      0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer {
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4),
      0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 14px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 2px 8px rgba(37, 99, 235, 0.35),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 6px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 700 !important;
  }

  /* Vibrant 3D Emerald Green Theme in Dark Mode - ONLY FOR BOTTOM SAVE BUTTON */
  html[data-theme="dark"] .clp-bottom-save-btn,
  [data-theme="dark"] .clp-bottom-save-btn,
  html[data-theme="dark"] .clp-section-footer .primary-btn-3d,
  [data-theme="dark"] .clp-section-footer .primary-btn-3d,
  body[data-theme="dark"] .clp-section-footer .primary-btn-3d {
    background-color: rgba(0, 168, 120, 0.45) !important;
    box-shadow:
      -0.12em -0.12em 0.12em -0.06em rgba(0, 168, 120, 0.35),
      0.0375em 0.0375em 0.0675em 0 rgba(0, 0, 0, 0.4) !important;
  }
  html[data-theme="dark"] .clp-bottom-save-btn .button-outer,
  [data-theme="dark"] .clp-bottom-save-btn .button-outer,
  html[data-theme="dark"] .clp-section-footer .primary-btn-3d .button-outer,
  [data-theme="dark"] .clp-section-footer .primary-btn-3d .button-outer,
  body[data-theme="dark"] .clp-section-footer .primary-btn-3d .button-outer {
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(6, 78, 59, 0.8),
      0 0.01em 0.01em -0.01em rgba(6, 78, 59, 0.6),
      0.12em 0.25em 0.1em -0.01em rgba(0, 168, 120, 0.35) !important;
  }
  html[data-theme="dark"] .clp-bottom-save-btn:hover .button-outer,
  [data-theme="dark"] .clp-bottom-save-btn:hover .button-outer,
  html[data-theme="dark"] .clp-section-footer .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .clp-section-footer .primary-btn-3d:hover .button-outer,
  body[data-theme="dark"] .clp-section-footer .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(6, 78, 59, 0.8), 0 0 0 0 rgba(6, 78, 59, 0.6), 0 0 0 0 rgba(0, 168, 120, 0.35) !important;
  }
  html[data-theme="dark"] .clp-bottom-save-btn .button-inner,
  [data-theme="dark"] .clp-bottom-save-btn .button-inner,
  html[data-theme="dark"] .clp-section-footer .primary-btn-3d .button-inner,
  [data-theme="dark"] .clp-section-footer .primary-btn-3d .button-inner,
  body[data-theme="dark"] .clp-section-footer .primary-btn-3d .button-inner {
    background-image: linear-gradient(135deg, #10B981 0%, #00A878 50%, #008F66 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.35) !important;
    box-shadow:
      0 2px 8px rgba(0, 168, 120, 0.45),
      inset 0 1px 1px rgba(255, 255, 255, 0.4),
      inset 0 -1px 2px rgba(6, 78, 59, 0.5) !important;
  }
  html[data-theme="dark"] .clp-bottom-save-btn .button-inner span,
  [data-theme="dark"] .clp-bottom-save-btn .button-inner span,
  html[data-theme="dark"] .clp-section-footer .primary-btn-3d .button-inner span,
  [data-theme="dark"] .clp-section-footer .primary-btn-3d .button-inner span,
  body[data-theme="dark"] .clp-section-footer .primary-btn-3d .button-inner span {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important;
    font-weight: 700 !important;
  }

  /* Explicitly preserve Old Dark 3D Design for Top Header Save Button in Dark Mode */
  html[data-theme="dark"] .clp-header .primary-btn-3d,
  [data-theme="dark"] .clp-header .primary-btn-3d {
    background-color: rgba(0, 0, 0, 0.75) !important;
    box-shadow:
      -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25),
      0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1) !important;
  }
  html[data-theme="dark"] .clp-header .primary-btn-3d .button-outer,
  [data-theme="dark"] .clp-header .primary-btn-3d .button-outer {
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1),
      0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5),
      0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25) !important;
  }
  html[data-theme="dark"] .clp-header .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .clp-header .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important;
  }
  html[data-theme="dark"] .clp-header .primary-btn-3d .button-inner,
  [data-theme="dark"] .clp-header .primary-btn-3d .button-inner {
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
  }
  html[data-theme="dark"] .clp-header .primary-btn-3d .button-inner span,
  [data-theme="dark"] .clp-header .primary-btn-3d .button-inner span {
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    font-weight: 700 !important;
  }

  /* ── MAIN SCROLLABLE WORKSPACE ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 20px 24px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }
  .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
    min-width: 0;
  }

  .clp-main-content-layout {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
  }

  /* ── LIVE SUMMARY SIDEBAR STYLES ── */
  .clp-live-summary-sidebar {
    position: sticky;
    top: 16px;
    margin-top: 0;
    height: fit-content;
    max-height: calc(100vh - 110px);
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 14px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: all 0.2s ease;
    box-sizing: border-box;
  }
  @media (max-width: 1100px) {
    .clp-live-summary-sidebar {
      margin-top: 0;
      max-height: none;
      height: auto;
    }
  }

  .clp-summary-header {
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    flex-shrink: 0;
  }
  .clp-summary-header-left {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }
  .clp-summary-sparkle-icon { color: #2563eb; }
  [data-theme="dark"] .clp-summary-sparkle-icon,
  html[data-theme="dark"] .clp-summary-sparkle-icon { color: #00A878; }

  .clp-summary-doctype-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 9999px;
    background: #eff6ff;
    color: #2563eb;
    border: 1px solid #bfdbfe;
    letter-spacing: 0.01em;
  }
  [data-theme="dark"] .clp-summary-doctype-badge,
  html[data-theme="dark"] .clp-summary-doctype-badge {
    background: rgba(0, 168, 120, 0.12);
    color: #34d399;
    border-color: rgba(0, 168, 120, 0.3);
  }

  .clp-summary-accordion-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px 14px;
    flex: 1 1 auto;
    min-height: 0;
    max-height: calc(100vh - 225px);
    overflow-y: auto !important;
    overflow-x: hidden;
    overscroll-behavior: contain;
  }

  .clp-summary-section-box {
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
    overflow: hidden;
    transition: border-color 0.18s ease;
  }
  .clp-summary-section-box.is-active-step {
    border-color: #93c5fd;
    box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.15);
  }
  [data-theme="dark"] .clp-summary-section-box.is-active-step,
  html[data-theme="dark"] .clp-summary-section-box.is-active-step {
    border-color: #00A878;
    box-shadow: 0 0 0 1px rgba(0, 168, 120, 0.2);
  }

  .clp-summary-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 12px;
    cursor: pointer;
    user-select: none;
    background: var(--clp-card-subtle);
    transition: background 0.15s ease;
  }
  .clp-summary-section-header:hover { background: var(--clp-card-hover); }

  .clp-summary-section-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }

  .clp-summary-count-badge {
    width: 19px;
    height: 19px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .clp-summary-count-badge.has-filled { background: #dbeafe; color: #1d4ed8; }
  [data-theme="dark"] .clp-summary-count-badge,
  html[data-theme="dark"] .clp-summary-count-badge { background: #1e293b; color: #94a3b8; }
  [data-theme="dark"] .clp-summary-count-badge.has-filled,
  html[data-theme="dark"] .clp-summary-count-badge.has-filled {
    background: rgba(0, 168, 120, 0.18);
    color: #34d399;
  }

  .clp-summary-section-body {
    padding: 8px 12px 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    border-top: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-bg);
  }

  .clp-summary-field-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    gap: 8px;
  }
  .clp-summary-field-label {
    color: var(--clp-text-muted);
    font-weight: 500;
    white-space: nowrap;
  }
  .clp-summary-field-val {
    font-weight: 600;
    color: var(--clp-text-primary);
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 140px;
  }
  .clp-summary-field-val.empty-val {
    color: var(--clp-text-muted);
    font-weight: 400;
  }

  /* ── RESPONSIVE HORIZONTAL STEPPER ── */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 0 0 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    position: relative;
    box-sizing: border-box;
    overflow-x: visible;
  }
  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-stepper-bar { gap: 8px; }
    .clp-step-item { padding: 7px 10px; }
  }
  @media (max-width: 1279px) {
    .clp-stepper-bar {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      gap: 8px;
      padding-bottom: 8px;
    }
    .clp-stepper-bar::-webkit-scrollbar { display: none; }
    .clp-step-item { flex: 0 0 auto; min-width: 135px; }
  }
  @media (max-width: 767px) {
    .clp-stepper-bar { gap: 8px; padding-bottom: 6px; }
    .clp-step-item { flex: 0 0 auto; min-width: 130px; padding: 8px 12px; min-height: 40px; }
  }
  @media (max-width: 429px) {
    .clp-step-item { min-width: 125px; padding: 8px 10px; min-height: 44px; }
  }

  .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 10px;
    background: #FFFFFF;
    border: 1px solid var(--clp-border);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    z-index: 1;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box;
    flex-shrink: 0;
  }
  [data-theme="dark"] .clp-step-item,
  html[data-theme="dark"] .clp-step-item { background: var(--clp-card-bg); }

  .clp-step-item:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
    box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06);
  }
  .clp-step-item.active {
    background: #eff6ff;
    border-color: #93c5fd;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15);
  }
  [data-theme="dark"] .clp-step-item.active,
  html[data-theme="dark"] .clp-step-item.active {
    background: linear-gradient(rgba(0, 168, 120, 0.18), rgba(0, 168, 120, 0.18)), var(--clp-card-bg);
    border-color: #00A878;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.2);
  }
  .clp-step-item.completed { background: #ffffff; border-color: #e2e8f0; }
  .clp-step-item.completed.active { background: #eff6ff; border-color: #93c5fd; }
  [data-theme="dark"] .clp-step-item.completed,
  html[data-theme="dark"] .clp-step-item.completed { background: var(--clp-card-bg); border-color: #263445; }

  .clp-step-badge {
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
  html[data-theme="dark"] .clp-step-badge { background: #1e293b; color: #94a3b8; }
  .clp-step-item.active .clp-step-badge { background: #2563eb; color: #FFFFFF; }
  [data-theme="dark"] .clp-step-item.active .clp-step-badge { background: #00A878; color: #FFFFFF; }
  .clp-step-item.completed .clp-step-badge { background: #2563eb; color: #FFFFFF; }
  [data-theme="dark"] .clp-step-item.completed .clp-step-badge { background: #00A878; color: #FFFFFF; }

  .clp-step-info { min-width: 0; overflow: hidden; display: flex; flex-direction: column; }
  .clp-step-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-step-item.active .clp-step-title { color: #1d4ed8; font-weight: 700; }
  [data-theme="dark"] .clp-step-item.active .clp-step-title { color: #34d399; }
  .clp-step-desc { display: none; }

  /* ── SECTION CARD CONTAINER ── */
  .clp-section-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    transition: all 0.2s ease;
    overflow: visible;
  }
  .clp-section-card.is-collapsed { overflow: hidden; border-radius: 10px; }
  .clp-section-card:hover { border-color: var(--clp-input-hover); }

  .clp-section-header {
    padding: 8px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: default;
    user-select: none;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    border-radius: 9px 9px 0 0;
  }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-section-header { padding: 8px 16px; } }
  @media (max-width: 1023px) and (min-width: 768px) { .clp-section-header { padding: 8px 16px; } }
  @media (max-width: 767px) { .clp-section-header { padding: 8px 14px; } }
  @media (max-width: 429px) {
    .clp-section-header { padding: 7px 12px; }
    .clp-section-title { font-size: 12px; }
    .clp-section-desc { font-size: 10.5px; }
  }

  .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none !important;
    border-radius: 9px !important;
  }
  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .clp-section-number-badge {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
    font-size: 10.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25);
    flex-shrink: 0;
  }
  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    background: var(--clp-primary-tint) !important;
    color: var(--clp-primary) !important;
    border: 1px solid rgba(0, 168, 120, 0.25) !important;
  }

  [data-theme="dark"] .so-card,
  html[data-theme="dark"] .so-card {
    background: var(--clp-card-bg) !important;
    border-color: var(--clp-border) !important;
    color: var(--clp-text-primary) !important;
  }
  [data-theme="dark"] .so-card-header,
  html[data-theme="dark"] .so-card-header {
    border-bottom-color: var(--clp-border-subtle) !important;
  }
  [data-theme="dark"] .so-card-title,
  html[data-theme="dark"] .so-card-title {
    color: var(--clp-text-primary) !important;
  }
  [data-theme="dark"] .so-table-wrap,
  html[data-theme="dark"] .so-table-wrap {
    background: var(--clp-card-bg) !important;
    border-color: var(--clp-border) !important;
  }
  [data-theme="dark"] .so-table,
  html[data-theme="dark"] .so-table,
  [data-theme="dark"] .so-table tbody,
  html[data-theme="dark"] .so-table tbody,
  [data-theme="dark"] .so-table tr,
  html[data-theme="dark"] .so-table tr,
  [data-theme="dark"] .so-table td,
  html[data-theme="dark"] .so-table td {
    background: transparent !important;
    border-bottom-color: var(--clp-border-subtle) !important;
    color: var(--clp-text-primary) !important;
  }
  [data-theme="dark"] .so-table th,
  html[data-theme="dark"] .so-table th {
    background: var(--clp-input-bg, #0D151F) !important;
    color: var(--clp-text-secondary, #94A3B8) !important;
    border-bottom-color: var(--clp-border, #263445) !important;
  }
  [data-theme="dark"] .so-select,
  html[data-theme="dark"] .so-select,
  [data-theme="dark"] .so-input,
  html[data-theme="dark"] .so-input {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-input-border, #2A3B4E) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .tc-toolbar,
  html[data-theme="dark"] .tc-toolbar {
    background: var(--clp-card-subtle, #151F2B) !important;
    border-color: var(--clp-border, #263445) !important;
    border-bottom-color: var(--clp-border-subtle, #1E293B) !important;
  }
  [data-theme="dark"] .tc-select,
  html[data-theme="dark"] .tc-select {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-border, #263445) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .tc-editor,
  html[data-theme="dark"] .tc-editor {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-border, #263445) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .tc-toolbar button,
  html[data-theme="dark"] .tc-toolbar button {
    color: var(--clp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .tc-toolbar button:hover,
  html[data-theme="dark"] .tc-toolbar button:hover {
    background: var(--clp-card-hover, #1E293B) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .clp-section-title {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    letter-spacing: -0.01em;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 7px;
    word-break: break-word;
  }
  .clp-section-desc {
    font-size: 11px;
    color: var(--clp-text-secondary);
    margin: 0;
    word-break: break-word;
  }
  .clp-section-toggle-btn {
    display: none !important;
  }

  .clp-section-body {
    padding: 13px 18px;
    box-sizing: border-box;
    width: 100%;
  }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-section-body { padding: 12px 16px 14px; } }
  @media (max-width: 1023px) and (min-width: 768px) { .clp-section-body { padding: 12px 16px 14px; } }
  @media (max-width: 767px) { .clp-section-body { padding: 12px 14px; } }
  @media (max-width: 429px) { .clp-section-body { padding: 10px 12px; } }

  .clp-section-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 10px;
    margin-top: 12px;
    border-top: 1px solid var(--clp-border-subtle);
    background: transparent;
    box-sizing: border-box;
    gap: 10px;
    width: 100%;
  }
  @media (max-width: 429px) {
    .clp-section-footer { flex-wrap: wrap; gap: 8px; }
    .clp-section-footer .clp-btn { flex: 1 1 120px; min-height: 36px; font-size: 12px; }
  }

  /* Explicit Theme Overrides for Nav Buttons (Light: Blue, Dark: Green) */
  .clp-section-footer .clp-btn:not(.primary-btn-3d) {
    background: #2563EB !important;
    border-color: #2563EB !important;
    color: #FFFFFF !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
    font-weight: 600;
    height: 30px;
    min-height: 30px;
    padding: 0 16px;
    font-size: 12px;
    border-radius: 6px;
  }
  .clp-section-footer .clp-btn:not(.primary-btn-3d):hover:not(:disabled) {
    background: #1D4ED8 !important;
    border-color: #1D4ED8 !important;
    color: #FFFFFF !important;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
  }
  .clp-section-footer .clp-btn:not(.primary-btn-3d):disabled {
    opacity: 0.5 !important;
    cursor: not-allowed !important;
    transform: none !important;
    box-shadow: none !important;
  }

  [data-theme="light"] .clp-section-footer .clp-btn:not(.primary-btn-3d),
  html[data-theme="light"] .clp-section-footer .clp-btn:not(.primary-btn-3d) {
    background: #2563EB !important;
    border-color: #2563EB !important;
    color: #FFFFFF !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
  }
  [data-theme="light"] .clp-section-footer .clp-btn:not(.primary-btn-3d):hover:not(:disabled),
  html[data-theme="light"] .clp-section-footer .clp-btn:not(.primary-btn-3d):hover:not(:disabled) {
    background: #1D4ED8 !important;
    border-color: #1D4ED8 !important;
    color: #FFFFFF !important;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
  }

  [data-theme="dark"] .clp-section-footer .clp-btn:not(.primary-btn-3d),
  html[data-theme="dark"] .clp-section-footer .clp-btn:not(.primary-btn-3d) {
    background: #00A878 !important;
    border-color: #00A878 !important;
    color: #FFFFFF !important;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.30);
  }
  [data-theme="dark"] .clp-section-footer .clp-btn:not(.primary-btn-3d):hover:not(:disabled),
  html[data-theme="dark"] .clp-section-footer .clp-btn:not(.primary-btn-3d):hover:not(:disabled) {
    background: #10B981 !important;
    border-color: #10B981 !important;
    color: #FFFFFF !important;
    box-shadow: 0 4px 12px rgba(0, 168, 120, 0.40);
  }

  /* ── RESPONSIVE 2-COLUMN & 3-COLUMN FIELD GRID ── */
  .clp-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 9px 16px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  @media (max-width: 420px) {
    .clp-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 8px 8px; }
  }

  .clp-grid-3 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 9px 16px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  @media (max-width: 1279px) and (min-width: 480px) {
    .clp-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 8px 12px; }
  }
  @media (max-width: 479px) {
    .clp-grid-3 {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px 8px;
    }
  }

  /* ── FORM GROUPS & CONTROLS ── */
  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .clp-form-group.col-span-2 { grid-column: span 2; }
  .clp-form-group.col-span-3 { grid-column: span 3; }
  @media (max-width: 1279px) { .clp-form-group.col-span-3 { grid-column: span 2; } }
  @media (max-width: 767px) {
    .clp-form-group.col-span-3 { grid-column: span 2; }
  }

  .clp-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 3px;
    margin-bottom: 0;
  }
  .clp-required-star { color: #EF4444; font-weight: 700; margin-left: 1px; }

  .clp-label .clp-label-compact-text {
    display: none;
  }
  .clp-label .clp-label-full-text {
    display: inline-block;
  }

  .clp-input,
  .clp-select,
  .searchable-input,
  .so-select {
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--clp-input-border);
    border-radius: 6px;
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 12px;
    font-family: inherit;
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-input:hover, .clp-select:hover, .searchable-input:hover, .so-select:hover { border-color: var(--clp-input-hover); }
  .clp-input:focus, .clp-select:focus, .searchable-input:focus, .so-select:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
  }
  .clp-input::placeholder, .searchable-input::placeholder, .so-select::placeholder { color: var(--clp-text-muted); }
  input[type="date"].clp-input {
    font-size: 12px;
    padding: 0 8px;
  }

  /* ── REVIEW & SAVE SUMMARY CARDS ── */
  .clp-review-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  @media (max-width: 767px) {
    .clp-review-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  }
  .clp-review-card {
    background: var(--clp-card-subtle);
    border: 1px solid var(--clp-border);
    border-radius: 9px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .clp-review-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--clp-border);
    padding-bottom: 6px;
  }
  .clp-review-card-title {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .clp-review-edit-btn {
    background: none;
    border: none;
    color: var(--clp-primary);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    border-radius: 4px;
  }
  .clp-review-edit-btn:hover { background: var(--clp-primary-tint); }

  .clp-review-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
  }
  .clp-review-label { color: var(--clp-text-muted); }
  .clp-review-value {
    color: var(--clp-text-primary);
    font-weight: 600;
    max-width: 60%;
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ── DROPDOWNS & PORTALS ── */
  .searchable-wrapper {
    position: relative;
    width: 100%;
    z-index: 20;
  }
  .dropdown-list {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--clp-header-bg);
    border: 1px solid var(--clp-border);
    border-radius: 7px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    max-height: 250px;
    overflow-y: auto;
    padding: 4px 0;
  }
  .dropdown-item {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 12.5px;
    color: var(--clp-text-primary);
    border-bottom: 1px solid var(--clp-border-subtle);
    transition: background 0.12s ease;
    min-height: 36px;
    display: flex;
    align-items: center;
    box-sizing: border-box;
  }
  .dropdown-item:last-child { border-bottom: none; }
  .dropdown-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* Submodal overlay */
  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.5);
    backdrop-filter: blur(4px);
    z-index: 99999;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* ── COUNTRY CODE SELECTOR ── */
  .country-code-trigger {
    width: 80px;
    height: 38px;
    border: 1px solid var(--clp-input-border);
    border-right: none;
    border-radius: 7px 0 0 7px;
    background: var(--clp-card-subtle);
    color: var(--clp-text-primary);
    font-size: 12.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    user-select: none;
    transition: all 0.15s ease;
  }
  .country-code-trigger:hover {
    background: var(--clp-card-hover, var(--clp-card-subtle));
  }

  .country-code-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 140px;
    background: var(--clp-header-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: var(--clp-card-elevated-shadow, 0 10px 25px -5px rgba(0,0,0,0.2));
  }

  .country-code-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 12px;
    outline: none;
  }

  .country-code-item {
    padding: 7px 10px;
    font-size: 12px;
    color: var(--clp-text-primary);
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .country-code-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* ── CURRENCY DROPDOWN (MATCHES COUNTRY CODE DROPDOWN DESIGN) ── */
  .currency-dropdown-trigger {
    width: 100%;
    height: 32px;
    border: 1px solid var(--clp-input-border);
    border-radius: 6px;
    background: var(--clp-card-subtle);
    color: var(--clp-text-primary);
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;
  }
  .currency-dropdown-trigger:hover {
    background: var(--clp-card-hover, var(--clp-card-subtle));
    border-color: var(--clp-primary, #00A878);
  }
  .currency-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    min-width: 140px;
    width: 100%;
    background: var(--clp-header-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: var(--clp-card-elevated-shadow, 0 10px 25px -5px rgba(0,0,0,0.2));
  }
  .currency-dropdown-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 12px;
    outline: none;
  }
  .currency-dropdown-item {
    padding: 7px 12px;
    font-size: 12px;
    color: var(--clp-text-primary);
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .currency-dropdown-item:hover, .currency-dropdown-item.is-selected {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* ── SEARCHABLE SELECT DROPDOWN (Dark & Light theme aware via Portal) ── */
  .searchable-wrapper {
    position: relative;
    width: 100%;
  }
  .searchable-dropdown-portal-menu {
    background: var(--clp-header-bg, #FFFFFF);
    border: 1px solid var(--clp-border, #CBD5E1);
    border-radius: 8px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    max-height: 280px;
    animation: clpFadeIn 0.12s ease-out;
  }
  @keyframes clpFadeIn {
    from { opacity: 0; transform: translateY(-3px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .searchable-dropdown-list-inner {
    overflow-y: auto;
    max-height: 190px;
    flex: 1;
  }
  .searchable-dropdown-item {
    padding: 9px 12px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--clp-text-primary);
    border-bottom: 1px solid var(--clp-border-subtle);
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .searchable-dropdown-item:last-child {
    border-bottom: none;
  }
  .searchable-dropdown-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }
  .searchable-dropdown-empty {
    padding: 10px 12px;
    font-size: 12.5px;
    font-style: italic;
    color: var(--clp-text-muted);
  }
  .searchable-dropdown-create {
    padding: 9px 12px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--clp-primary);
    border-top: 1px solid var(--clp-border);
    cursor: pointer;
    background: var(--clp-card-header-bg, var(--clp-header-bg));
    transition: background 0.15s ease;
    flex-shrink: 0;
  }
  .searchable-dropdown-create:hover {
    background: var(--clp-primary-tint);
  }
  .searchable-dropdown-adv {
    padding: 8px 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    cursor: pointer;
    background: var(--clp-card-header-bg, var(--clp-header-bg));
    border-top: 1px solid var(--clp-border-subtle);
    transition: background 0.15s ease;
    flex-shrink: 0;
  }
  .searchable-dropdown-adv:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* ── MODERN ON/OFF TOGGLE SWITCH ── */
  .clp-toggle-switch {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    user-select: none;
    padding: 3px 0;
  }
  .clp-switch-track {
    position: relative;
    display: inline-block;
    width: 36px;
    height: 20px;
    background: #CBD5E1;
    border-radius: 20px;
    transition: background 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
    flex-shrink: 0;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.15);
  }
  .clp-switch-thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    background: #FFFFFF;
    border-radius: 50%;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.2s ease;
  }
  .clp-switch-track.is-on {
    background: #2563EB;
    box-shadow: 0 0 10px rgba(37, 99, 235, 0.35);
  }
  .clp-switch-track.is-on .clp-switch-thumb {
    transform: translateX(16px);
  }
  .clp-toggle-switch:hover .clp-switch-track.is-off {
    background: #94A3B8;
  }
  .clp-toggle-switch:hover .clp-switch-track.is-on {
    opacity: 0.95;
  }

  /* Dark theme toggle track & thumb */
  [data-theme="dark"] .clp-switch-track,
  html[data-theme="dark"] .clp-switch-track {
    background: #263445;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  [data-theme="dark"] .clp-switch-track.is-on,
  html[data-theme="dark"] .clp-switch-track.is-on {
    background: #00A878;
    box-shadow: 0 0 12px rgba(0, 168, 120, 0.45);
    border-color: #00A878;
  }
  [data-theme="dark"] .clp-toggle-switch:hover .clp-switch-track.is-off,
  html[data-theme="dark"] .clp-toggle-switch:hover .clp-switch-track.is-off {
    background: #334155;
  }
  [data-theme="dark"] .clp-switch-thumb,
  html[data-theme="dark"] .clp-switch-thumb {
    background: #FFFFFF;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.5);
  }

  /* ON / OFF Badge status tag */
  .clp-switch-badge {
    font-size: 9.5px;
    font-weight: 700;
    padding: 1px 5px;
    border-radius: 4px;
    letter-spacing: 0.03em;
    transition: all 0.2s ease;
    text-transform: uppercase;
  }
  .clp-switch-badge.is-off {
    background: #E2E8F0;
    color: #64748B;
  }
  .clp-switch-badge.is-on {
    background: #DBEAFE;
    color: #1D4ED8;
  }
  [data-theme="dark"] .clp-switch-badge.is-off,
  html[data-theme="dark"] .clp-switch-badge.is-off {
    background: #1E293B;
    color: #94A3B8;
    border: 1px solid rgba(255, 255, 255, 0.06);
  }
  [data-theme="dark"] .clp-switch-badge.is-on,
  html[data-theme="dark"] .clp-switch-badge.is-on {
    background: rgba(0, 168, 120, 0.18);
    color: #34D399;
    border: 1px solid rgba(0, 168, 120, 0.3);
  }

  /* ── SMALL SCREEN / MOBILE RESPONSIVE OPTIMIZATIONS (<= 599px and <= 429px) ── */
  @media (max-width: 599px) {
    .clp-workspace {
      padding: 10px 10px 18px !important;
    }
    .clp-container {
      gap: 10px !important;
    }
    .clp-stepper-bar {
      gap: 6px !important;
      padding: 2px 0 6px !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      scrollbar-width: none !important;
      white-space: nowrap !important;
      display: flex !important;
      flex-wrap: nowrap !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: 34px !important;
      width: 34px !important;
      height: 34px !important;
      min-height: 34px !important;
      padding: 0 !important;
      border-radius: 8px !important;
      justify-content: center !important;
      box-sizing: border-box !important;
    }
    .clp-step-item .clp-step-info {
      display: none !important;
    }
    .clp-step-badge {
      width: 22px !important;
      height: 22px !important;
      font-size: 11px !important;
      margin: 0 !important;
    }
    .clp-section-header {
      padding: 7px 10px !important;
    }
    .clp-section-body {
      padding: 10px 10px !important;
    }
    .clp-grid-2, .clp-grid-3 {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px 8px !important;
    }
    .clp-label .clp-label-full-text {
      display: none !important;
    }
    .clp-label .clp-label-compact-text {
      display: inline-block !important;
    }
    .clp-label {
      font-size: 11px !important;
      gap: 2px !important;
    }
    .clp-form-group {
      gap: 3px !important;
    }
    .clp-input, .clp-select, .searchable-input, .so-select {
      height: 32px !important;
      font-size: 12px !important;
      padding: 0 8px !important;
      border-radius: 6px !important;
    }
    textarea.clp-input {
      min-height: 52px !important;
      height: 52px !important;
      font-size: 12px !important;
      padding: 6px 8px !important;
      border-radius: 6px !important;
    }
    .clp-section-footer {
      padding-top: 8px !important;
      margin-top: 10px !important;
      gap: 8px !important;
    }
    .clp-section-footer .clp-btn,
    .clp-section-footer .clp-btn-ghost,
    .clp-section-footer .clp-btn-primary {
      min-height: 32px !important;
      height: 32px !important;
      font-size: 12px !important;
      padding: 0 14px !important;
      border-radius: 6px !important;
      gap: 4px !important;
    }
    .clp-section-footer .primary-btn-3d .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .clp-section-footer .primary-btn-3d .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
    }
  }

  @media (max-width: 429px) {
    .clp-workspace {
      padding: 8px 6px 14px !important;
    }
    .clp-stepper-bar {
      gap: 5px !important;
      padding: 2px 0 4px !important;
    }
    .clp-step-item {
      min-width: 30px !important;
      width: 30px !important;
      height: 30px !important;
      min-height: 30px !important;
      border-radius: 6px !important;
    }
    .clp-step-badge {
      width: 20px !important;
      height: 20px !important;
      font-size: 10px !important;
    }
    .clp-section-header {
      padding: 6px 9px !important;
    }
    .clp-section-title {
      font-size: 12px !important;
    }
    .clp-section-desc {
      font-size: 10px !important;
    }
    .clp-section-number-badge {
      width: 19px !important;
      height: 19px !important;
      font-size: 9.5px !important;
    }
    .clp-section-body {
      padding: 8px 8px !important;
    }
    .clp-grid-2, .clp-grid-3 {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 7px 6px !important;
    }
    .clp-label {
      font-size: 10.5px !important;
      line-height: 1.2 !important;
    }
    .clp-form-group {
      gap: 2px !important;
    }
    .clp-input, .clp-select, .searchable-input, .so-select {
      height: 30px !important;
      font-size: 11.5px !important;
      padding: 0 6px !important;
      border-radius: 5px !important;
    }
    textarea.clp-input {
      min-height: 48px !important;
      height: 48px !important;
      font-size: 11.5px !important;
      padding: 5px 6px !important;
    }
    .clp-toggle-switch {
      gap: 6px !important;
      padding: 0 !important;
    }
    .clp-toggle-switch .clp-label {
      font-size: 11px !important;
    }
    .clp-switch-track {
      width: 32px !important;
      height: 18px !important;
    }
    .clp-switch-thumb {
      width: 14px !important;
      height: 14px !important;
    }
    .clp-switch-badge {
      font-size: 9.5px !important;
      padding: 1px 4px !important;
    }
    .clp-section-footer {
      flex-wrap: nowrap !important;
      padding-top: 6px !important;
      margin-top: 8px !important;
      gap: 6px !important;
    }
    .clp-section-footer .clp-btn,
    .clp-section-footer .clp-btn-ghost,
    .clp-section-footer .clp-btn-primary,
    .clp-section-footer .primary-btn-3d {
      flex: 1 1 0px !important;
      min-height: 32px !important;
      height: 32px !important;
      font-size: 11.5px !important;
      padding: 0 8px !important;
      border-radius: 6px !important;
    }
    .clp-section-footer .primary-btn-3d .button-inner {
      height: 32px !important;
      padding: 0 8px !important;
    }
    .clp-section-footer .primary-btn-3d .button-inner span {
      font-size: 11.5px !important;
      gap: 4px !important;
    }

    /* Small screen adjustments for SalesTaxTable, PaymentSchedule, and Terms */
    .so-table th, .so-table td {
      padding: 3px 4px !important;
      font-size: 11px !important;
    }
    .so-table th {
      font-size: 10px !important;
    }
    .so-table input, .so-table select, .so-ti {
      height: 26px !important;
      font-size: 11px !important;
      padding: 0 4px !important;
    }
    .so-btn-ghost {
      height: 25px !important;
      font-size: 10.5px !important;
      padding: 2px 7px !important;
    }
    .so-totals-panel {
      min-width: 170px !important;
      margin-top: 6px !important;
      gap: 4px !important;
    }
    .so-sum-label {
      font-size: 10.5px !important;
    }
    .so-sum-input {
      height: 28px !important;
      font-size: 11px !important;
      padding: 0 6px !important;
    }
    .currency-dropdown-trigger {
      height: 32px !important;
      font-size: 12px !important;
      padding: 0 8px !important;
    }
  }
`;

const DEFAULT_CURRENCY_CODES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "AED", "SGD", "CNY", "SAR", "QAR", "OMR", "KWD", "BHD"];

/* ── SUB-COMPONENT: SEARCHABLE CURRENCY SELECTOR (MATCHES OPPORTUNITY DESIGN) ── */
function SearchableCurrencyDropdown({ options = [], value, onChange, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normalizedOptions = Array.isArray(options)
    ? options.map(c => typeof c === 'string' ? c : (c.currency_name || c.name || '')).filter(Boolean)
    : [];

  const allCurrencies = Array.from(new Set([...normalizedOptions, ...DEFAULT_CURRENCY_CODES]));

  const filteredOptions = allCurrencies.filter(opt =>
    opt && opt.toString().toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%', height: '32px', flexShrink: 0 }}>
      <div
        className={`currency-dropdown-trigger ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={disabled ? { opacity: 0.7, cursor: 'not-allowed', background: 'var(--clp-card-subtle)' } : {}}
      >
        <span>{value || 'INR'}</span>
        <ChevronDown size={14} style={{ opacity: 0.7 }} />
      </div>
      {isOpen && !disabled && (
        <div className="currency-dropdown-menu">
          <input
            type="text"
            placeholder="Search currency..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="currency-dropdown-search-input"
            autoFocus
          />
          {filteredOptions.length > 0 ? (
            filteredOptions.map((curr) => (
              <div
                key={curr}
                className={`currency-dropdown-item ${curr === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(curr);
                  setIsOpen(false);
                  setSearchTerm('');
                }}
              >
                <span>{curr}</span>
              </div>
            ))
          ) : (
            <div style={{ padding: '8px 10px', fontSize: '11px', color: 'var(--clp-text-muted)' }}>No match</div>
          )}
        </div>
      )}
    </div>
  );
}

const CreateQuotation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const leadId = searchParams.get('lead_id');
  const opportunityId = searchParams.get('opportunity_id');
  const [hasRestored, setHasRestored] = useState(false);
  const companyCurrency = useCompanyCurrency();

  // ---------- Tab State ----------
  const [activeStep, setActiveStep] = useState('details');
  const [activeTab, setActiveTab] = useState('Details');
  const [collapsedSections, setCollapsedSections] = useState({});

  const toggleSectionCollapse = (key) => {
    setCollapsedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const STEP_CONFIG = [
    { id: 'details', num: 1, title: 'Details', desc: 'Party, series & date' },
    { id: 'items', num: 2, title: 'Items', desc: 'Products & pricing' },
    { id: 'taxes', num: 3, title: 'Taxes', desc: 'Tax category & charges' },
    { id: 'totals', num: 4, title: 'Totals', desc: 'Grand total & discounts' },
    { id: 'address', num: 5, title: 'Address', desc: 'Global mapped addresses' },
    { id: 'terms', num: 6, title: 'Terms & Schedule', desc: 'Payment terms & conditions' },
    { id: 'more_info', num: 7, title: 'More Info', desc: 'Opportunity & metadata' },
  ];

  const handleNextStep = () => {
    const curIdx = STEP_CONFIG.findIndex(s => s.id === activeStep);
    if (curIdx < STEP_CONFIG.length - 1) {
      setActiveStep(STEP_CONFIG[curIdx + 1].id);
      document.querySelector('.clp-workspace')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    const curIdx = STEP_CONFIG.findIndex(s => s.id === activeStep);
    if (curIdx > 0) {
      setActiveStep(STEP_CONFIG[curIdx - 1].id);
      document.querySelector('.clp-workspace')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ---------- Quotation To & Party ----------
  const [quotationTo, setQuotationTo] = useState('Customer');
  const [partyList, setPartyList] = useState([]);
  const [selectedParty, setSelectedParty] = useState('');
  const [showPartyMenu, setShowPartyMenu] = useState(false);
  const [partySearch, setPartySearch] = useState('');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

  // ---------- Currency & Price List ----------
  const [currencyList, setCurrencyList] = useState([]);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

  // ---------- Addresses ----------
  const [addresses, setAddresses] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [addressOptions, setAddressOptions] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const hasPrefilledAddresses = useRef(false);
  // Tracks whether the user manually changed "Quotation To" (Lead ↔ Customer).
  // When true, the address filter ignores the original opportunity-linked addresses
  // and only shows the newly selected party's own linked addresses.
  const userSwitchedPartyType = useRef(false);
  const lastAutofilledParty = useRef(null);

  useEffect(() => {
    if (!selectedParty && !opportunityId) {
      setAddresses([]);
      return;
    }

    const fetchAddressesForParty = async () => {
      try {
        const token = localStorage.getItem('access_token');
        let mappedCustAddrs = [];

        // ── CUSTOMER: fetch from dedicated CustomerAddress table ──
        if (quotationTo === 'Customer' && selectedParty) {
          const res = await fetch(`${API_BASE_URL}/customers/${selectedParty}/addresses`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const custAddrs = await res.json();
            // Map CustomerAddress fields → address row format used by the form
            mappedCustAddrs = (custAddrs || []).map(a => ({
              id: a.id,
              address_id: a.id,
              address_title: a.address_title || '',
              address_type: a.address_type || 'Billing',
              city: a.city || '',
              state: a.state || '',
              country: a.country || 'India',
              address_line1: a.street || a.building_name || '',
              address_line2: a.area || '',
              is_primary_address: a.is_primary_address || false,
              is_shipping_address: a.is_shipping_address || false,
              is_billing_address: a.is_billing_address || false,
              postal_code: a.postal_code || '',
            }));
          }
        }

        // ── LEAD / OPPORTUNITY PREFILL / CUSTOMER GENERIC LINK: use generic address pool ──
        const addrRes = await axios.get(`${API_BASE_URL}/addresses?limit=500`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const allAddrs = Array.isArray(addrRes.data) ? addrRes.data : (addrRes.data.data || []);
        const partyObj = partyList.find(p => String(p.id) === String(selectedParty));
        const partyNameStr = partyObj
          ? (partyObj.customer_name || partyObj.full_name ||
            (partyObj.first_name ? (partyObj.first_name + ' ' + (partyObj.last_name || '')) : '') ||
            (quotationTo !== 'Customer' ? partyObj.lead_name : null) || partyObj.name || '')
          : '';
        const partyObjNameStr = partyObj ? partyObj.name : '';
        const partyObjCustomerNameStr = partyObj
          ? (partyObj.customer_name || (quotationTo !== 'Customer' ? partyObj.lead_name : null) || partyObj.full_name)
          : '';

        const linkedAddresses = allAddrs.filter(a => {
          const aTitle = String(a.address_title || "").toLowerCase();
          const pNameStr = String(partyNameStr || "").toLowerCase();
          const pObjCustStr = String(partyObjCustomerNameStr || "").toLowerCase();

          // Fallback matching by exact address title (disable if user explicitly switched party type to avoid cross-party name collisions)
          const matchesTitle = !userSwitchedPartyType.current && ((pNameStr && aTitle === pNameStr) || (pObjCustStr && aTitle === pObjCustStr));

          const hasMatchingLink = a.links && a.links.some(l => {
            const lDoctype = String(l.link_doctype || "").toLowerCase();
            const lName = String(l.link_name || "").toLowerCase();
            const lTitle = String(l.link_title || "").toLowerCase();
            const qTo = String(quotationTo || "").toLowerCase();
            const pId = String(selectedParty || "").toLowerCase();
            const pObjNameStrToLower = String(partyObjNameStr || "").toLowerCase();
            const oppIdToLower = String(opportunityId || "").toLowerCase();

            if (userSwitchedPartyType.current) {
              if (!selectedParty) return false;
              return lDoctype === qTo && (
                (pId && (lName === pId || lTitle === pId)) ||
                (pNameStr && (lName === pNameStr || lTitle === pNameStr)) ||
                (pObjNameStrToLower && (lName === pObjNameStrToLower || lTitle === pObjNameStrToLower)) ||
                (pObjCustStr && (lName === pObjCustStr || lTitle === pObjCustStr))
              );
            }
            return (
              (lDoctype === qTo && (
                (pId && (lName === pId || lTitle === pId)) ||
                (pNameStr && (lName === pNameStr || lTitle === pNameStr)) ||
                (pObjNameStrToLower && (lName === pObjNameStrToLower || lTitle === pObjNameStrToLower)) ||
                (pObjCustStr && (lName === pObjCustStr || lTitle === pObjCustStr))
              ))
            );
          });

          return matchesTitle || hasMatchingLink;
        });

        setAddresses(prev => {
          let merged = [];

          if (hasPrefilledAddresses.current) {
            merged = [...prev];
          } else {
            // Include dedicated CustomerAddress records
            merged = [...mappedCustAddrs];
          }

          // Add any missing addresses from generic pool
          linkedAddresses.forEach(la => {
            if (!merged.find(pa => pa.id === la.id || pa.address_title === la.address_title)) {
              merged.push(la);
            }
          });

          return merged;
        });
      } catch (err) {
        console.error('Error fetching addresses for party:', err);
      }
    };

    fetchAddressesForParty();
  }, [selectedParty, opportunityId, partyList, quotationTo]);

  const fetchAddresses = async () => {
    setAddressLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.ok) {
        const data = await response.json();
        setAddressOptions(Array.isArray(data) ? data : (data.data || []));
      }
    } catch (err) { console.error("Error fetching addresses:", err); }
    finally { setAddressLoading(false); }
  };

  const filteredSearchOptions = addressOptions.filter(addr =>
    (addr.address_title || '').toLowerCase().includes(addressSearchQuery.toLowerCase()) ||
    (addr.city || '').toLowerCase().includes(addressSearchQuery.toLowerCase())
  );

  const selectExistingAddressRow = (selectedAddr) => {
    if (!addresses.some(a => a.id === selectedAddr.id || a.address_title === selectedAddr.address_title)) {
      setAddresses(prev => [...prev, {
        address_id: selectedAddr.id,
        address_title: selectedAddr.address_title,
        city: selectedAddr.city,
        country: selectedAddr.country,
        address_type: selectedAddr.address_type || "Office",
        is_primary_address: selectedAddr.is_primary_address || false,
        is_shipping_address: selectedAddr.is_shipping_address || false
      }]);
    }
    setAddressSearchQuery('');
    setShowAddressDropdown(false);
  };

  const updateAddressField = (index, field, value) => {
    setAddresses(prev => prev.map((addr, i) => (i === index ? { ...addr, [field]: value } : addr)));
  };

  const launchDirectAddressCreationForm = () => {
    setShowAddressDropdown(false);
    navigate("/addresses/new");
  };
  const [priceListOptions, setPriceListOptions] = useState([]);
  // --- Tax Category States ---
  const [taxCategoryList, setTaxCategoryList] = useState([]);

  // --- Sales Taxes Template States ---
  const [salesTaxTemplateList, setSalesTaxTemplateList] = useState([]);

  // --- Accounts Dropdown & Advanced Search States ---
  const [activeAccountIndex, setActiveAccountIndex] = useState(null);
  const [accountSearch, setAccountSearch] = useState('');
  const [showAdvancedAccountSearch, setShowAdvancedAccountSearch] = useState(false);
  const [modalAccountSearchTerm, setModalAccountSearchTerm] = useState('');
  const [showAccountModal, setShowAccountModal] = useState(false);

  // --- Accounts States ---
  const [accountsList, setAccountsList] = useState([]);


  // --- Payment Terms Template States ---
  const [paymentTermsTemplateList, setPaymentTermsTemplateList] = useState([]);
  // --- Payment Terms (Table Row) States ---
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [activePaymentTermIndex, setActivePaymentTermIndex] = useState(null);
  const [paymentTermSearch, setPaymentTermSearch] = useState('');
  const [showAdvancedPaymentTermSearch, setShowAdvancedPaymentTermSearch] = useState(false);
  const [modalPaymentTermSearchTerm, setModalPaymentTermSearchTerm] = useState('');

  const [showPaymentTermModal, setShowPaymentTermModal] = useState(false);
  const [namingSeriesOptions, setNamingSeriesOptions] = useState([]);

  // --- Terms and Conditions States ---
  const [termsList, setTermsList] = useState([]);
  const [showTermsMenu, setShowTermsMenu] = useState(false);
  const [termsSearch, setTermsSearch] = useState('');

  // ---------- Header State ----------
  const [header, setHeader] = useState({
    series: 'SAL-QTN-.YYYY.-.#####',
    date: new Date().toISOString().split('T')[0],
    order_type: 'Sales',
    quotation_to: 'Customer',
    valid_till: '',
    customer: '',
    scan_barcode: '',
    tax_category: '',
    shipping_rule: '',
    incoterm: '',
    tax_template: '',
    disable_rounded_total: false,
    currency: '',
    price_list: '',
    ignore_pricing_rule: false,
    exchange_rate: 1.000000000,
    base_currency: '',
    base_amount: 0.00,
    rate_date: '',
    rate_source: '',
    apply_additional_discount_on: 'Grand Total',
    coupon_code: '',
    additional_discount_percentage: '',
    additional_discount_amount: '',
    referral_sales_partner: '',
  });

  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

  // ---------- Items, Taxes, Terms, More Info ----------
  const [items, setItems] = useState([{ item_code: '', item_name: '', uom: '', stock_uom: '', conversion_factor: 1.0, warehouse: '', valuation_rate: 0, qty: 0, rate: 0, amount: 0 }]);
  const [itemMasterList, setItemMasterList] = useState([]);
  const [activeItemDropdownIndex, setActiveItemDropdownIndex] = useState(null);
  const [pendingItemRowIndex, setPendingItemRowIndex] = useState(null);
  const [itemSearchText, setItemSearchText] = useState('');
  const [uomList, setUomList] = useState([]);
  const [warehouseList, setWarehouseList] = useState([]);
  const [showColumnPicker, setShowColumnPicker] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState({
    item_name: false,
    uom: false,
    stock_uom: false,
    conversion_factor: false,
    warehouse: false,
    valuation_rate: false
  });
  const [showItemModal, setShowItemModal] = useState(false);
  const [showUomModal, setShowUomModal] = useState(false);
  const [taxes, setTaxes] = useState([]);
  const [termsData, setTermsData] = useState({
    payment_terms_template: '',
    terms: '',
    term_details: '',
  });
  const [paymentSchedules, setPaymentSchedules] = useState([]);
  const [moreInfoData, setMoreInfoData] = useState({
    auto_repeat: '',
    letter_head: '',
    print_heading: '',
    group_same_items: false,
    print_language: 'English',
    lost_reasons: '',
    competitors: '',
    source: '',
    campaign: '',
    medium: '',
    content: '',
    status: 'Draft',
    opportunity: '',
    territory: '',
    supplier_quotation: '',
  });

  const [opportunityList, setOpportunityList] = useState([]);
  const [showOpportunityMenu, setShowOpportunityMenu] = useState(false);
  const [opportunitySearch, setOpportunitySearch] = useState('');

  // ---------- Totals State ----------
  const [totals, setTotals] = useState({
    total_qty: 0,
    net_total: 0,
    total_taxes: 0,
    grand_total: 0,
    base_amount: 0,
    in_words: '',
  });

  const [showAdditionalDiscount, setShowAdditionalDiscount] = useState(false);

  // ---------- Fetch Data ----------


  const fetchPaymentTerms = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payment-terms`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPaymentTermsList(list);
    } catch (error) {
      console.error("Error fetching payment terms:", error);
    }
  };

  const fetchPaymentTermsTemplates = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payment-terms-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPaymentTermsTemplateList(list);
    } catch (error) {
      console.error("Error fetching payment terms templates:", error);
    }
  };

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/accounts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setAccountsList(list);
    } catch (error) {
      console.error("Error fetching accounts:", error);
    }
  };

  useEffect(() => {
    fetchPartyData(quotationTo);
  }, [quotationTo]);

  const fetchPartyData = async (type) => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const endpoint = type === 'Customer' ? '/customers' : '/leads';
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPartyList(list);
    } catch (error) {
      console.error(`Error fetching ${type}s:`, error);
      setPartyList([]);
    }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/currencies`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || response.data?.currencies || []);
      setCurrencyList(list);
    } catch (error) {
      console.error('Error fetching currencies:', error);
    }
  };

  const fetchPriceLists = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/price-lists`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPriceListOptions(list);
    } catch (error) {
      console.error('Error fetching price lists:', error);
    }
  };

  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setTaxCategoryList(list);
    } catch (error) {
      console.error("Error fetching tax categories:", error);
    }
  };

  const fetchSalesTaxTemplates = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/sales-taxes-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setSalesTaxTemplateList(list);
    } catch (error) {
      console.error("Error fetching sales taxes templates:", error);
    }
  };

  const fetchNamingSeriesPool = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/naming-series-setup/Quotation?t=${new Date().getTime()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data && response.data.series_list) {
        const seriesArray = response.data.series_list.split('\n').map(s => s.trim()).filter(s => s);
        if (!seriesArray.includes('SAL-QTN-.YYYY.-.#####')) {
          seriesArray.unshift('SAL-QTN-.YYYY.-.#####');
        }
        setNamingSeriesOptions(seriesArray);
        if (header.series === 'SAL-QTN-.YYYY.-.#####') {
          setHeader(prev => ({ ...prev, series: seriesArray[0] }));
        }
      }
    } catch (err) {
      console.error('Error fetching quotation naming series:', err);
    }
  };

  const getSelectedPartyName = () => {
    const partyObj = partyList.find(p => String(p.id) === String(selectedParty));
    if (!partyObj) return partySearch;
    return partyObj.customer_name || partyObj.full_name || (partyObj.first_name ? (partyObj.first_name + ' ' + (partyObj.last_name || '')) : '') || partyObj.lead_name || partyObj.name || '';
  };

  const fetchItemMaster = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/items`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setItemMasterList(list);
    } catch (error) {
      console.error('Error fetching item master:', error);
    }
  };

  const fetchUoms = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/uom`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setUomList(list);
    } catch (error) {
      console.error('Error fetching UOMs:', error);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/warehouses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setWarehouseList(list);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
    }
  };

  const fetchTerms = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/terms`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setTermsList(list);
    } catch (error) {
      console.error('Error fetching terms:', error);
    }
  };

  const fetchOpportunities = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/opportunities`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setOpportunityList(list);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
    }
  };

  // Call this also in the existing useEffect
  useEffect(() => {
    fetchTerms();
    fetchCurrencies();
    fetchPriceLists();
    fetchTaxCategories();
    fetchSalesTaxTemplates();
    fetchAccounts();
    fetchPaymentTermsTemplates();
    fetchPaymentTerms();
    fetchItemMaster();
    fetchUoms();
    fetchWarehouses();
    fetchNamingSeriesPool();
    fetchOpportunities();
  }, []);

  // Autosave create form state to sessionStorage
  useEffect(() => {
    if (!hasRestored) {
      return;
    }
    const state = {
      header,
      items,
      addresses,
      taxes,
      totals,
      termsData,
      paymentSchedules,
      moreInfoData,
      activeTab,
      selectedParty,
      quotationTo,
      partySearch,
    };
    sessionStorage.setItem('quotationCreateFormState', JSON.stringify(state));
  }, [header, items, addresses, taxes, totals, termsData, paymentSchedules, moreInfoData, activeTab, selectedParty, quotationTo, partySearch, hasRestored]);

  // Restore create form state on mount
  useEffect(() => {
    const cached = sessionStorage.getItem('quotationCreateFormState');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);

        const navLeadId = location.state?.leadId || leadId;
        const navOppId = location.state?.opportunityId || opportunityId;
        const navCust = location.state?.customer;

        if (navLeadId || navOppId || navCust) {
          if (
            (navLeadId && String(parsed.selectedParty) !== String(navLeadId)) ||
            (navOppId && String(parsed.moreInfoData?.opportunity) !== String(navOppId)) ||
            (navCust && String(parsed.selectedParty) !== String(navCust))
          ) {
            sessionStorage.removeItem('quotationCreateFormState');
            setHasRestored(true);
            return;
          }
        }

        let updatedParsed = false;

        if (parsed.header) setHeader(parsed.header);
        if (parsed.items) {
          let restoredItems = [...parsed.items];
          const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
          const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
          if (createdItemStr && rowIndexStr !== null) {
            try {
              let parsedItem = JSON.parse(createdItemStr);
              let createdItem = parsedItem.data || parsedItem.item || parsedItem.result || parsedItem;
              if (Array.isArray(createdItem) && createdItem.length > 0) createdItem = createdItem[0];
              const rowIndex = parseInt(rowIndexStr, 10);
              if (restoredItems[rowIndex]) {
                restoredItems[rowIndex] = {
                  ...restoredItems[rowIndex],
                  item_code: createdItem.item_code || createdItem.name || createdItem.id,
                  item_name: createdItem.item_name || createdItem.name || "",
                  description: createdItem.description || createdItem.item_name || createdItem.name || "",
                  uom: createdItem.stock_uom_name || createdItem.uom || "Nos",
                  rate: createdItem.selling_price || createdItem.standard_rate || 0
                };
                restoredItems[rowIndex].amount = (parseFloat(restoredItems[rowIndex].qty) || 0) * (parseFloat(restoredItems[rowIndex].rate) || 0);
              }
              parsed.items = restoredItems;
              updatedParsed = true;
            } catch (e) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
          }
          setItems(restoredItems);
        }
        if (parsed.addresses) {
          setAddresses(parsed.addresses);
          if (parsed.addresses.length > 0) hasPrefilledAddresses.current = true;
        }
        if (parsed.taxes) setTaxes(parsed.taxes);
        if (parsed.totals) setTotals(parsed.totals);
        if (parsed.termsData) setTermsData(parsed.termsData);
        if (parsed.paymentSchedules) setPaymentSchedules(parsed.paymentSchedules);
        if (parsed.moreInfoData) setMoreInfoData(parsed.moreInfoData);
        if (parsed.activeTab) setActiveTab(parsed.activeTab);
        if (parsed.quotationTo) setQuotationTo(parsed.quotationTo);
        if (parsed.selectedParty) {
          setSelectedParty(parsed.selectedParty);
          lastAutofilledParty.current = String(parsed.selectedParty);
        }
        if (parsed.partySearch !== undefined) setPartySearch(parsed.partySearch);

        const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
        if (newPriceList) {
          setHeader(prev => ({ ...prev, price_list: newPriceList }));
          if (parsed.header) { parsed.header.price_list = newPriceList; updatedParsed = true; }
          sessionStorage.removeItem('newlyCreatedPriceList');
        }

        const newCustomer = sessionStorage.getItem('newlyCreatedCustomer');
        if (newCustomer) {
          setSelectedParty(newCustomer);
          setHeader(prev => ({ ...prev, customer: newCustomer }));
          if (parsed.header) { parsed.header.customer = newCustomer; updatedParsed = true; }
          parsed.selectedParty = newCustomer;
          sessionStorage.removeItem('newlyCreatedCustomer');
        }

        const newPaymentTermsTemplate = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
        if (newPaymentTermsTemplate) {
          setTermsData(prev => ({ ...prev, payment_terms_template: newPaymentTermsTemplate }));
          if (!parsed.termsData) parsed.termsData = {};
          parsed.termsData.payment_terms_template = newPaymentTermsTemplate;
          updatedParsed = true;

          const token = localStorage.getItem('access_token');
          fetch(`${API_BASE_URL}/payment-terms-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
              const ptFull = data.find(t => t.template_name === newPaymentTermsTemplate);
              if (ptFull && ptFull.rows) {
                const newSchedules = ptFull.rows.map(row => ({
                  payment_term: row.payment_term?.term_name || '',
                  description: row.payment_term?.description || '',
                  due_date: '',
                  invoice_portion: parseFloat(row.invoice_portion) || 0,
                  payment_amount: 0
                }));
                setPaymentSchedules(newSchedules);
                // Also update the parsed state and save it
                parsed.paymentSchedules = newSchedules;
                sessionStorage.setItem('quotationCreateFormState', JSON.stringify(parsed));
              }
            });

          sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
        }

        const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
        if (newTaxCategory) {
          setHeader(prev => ({ ...prev, tax_category: newTaxCategory }));
          if (parsed.header) { parsed.header.tax_category = newTaxCategory; updatedParsed = true; }
          sessionStorage.removeItem('newlyCreatedTaxCategory');
        }

        const newSalesTaxTemplate = sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
        if (newSalesTaxTemplate) {
          setHeader(prev => ({ ...prev, tax_template: newSalesTaxTemplate }));
          if (parsed.header) { parsed.header.tax_template = newSalesTaxTemplate; updatedParsed = true; }
          sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');

          // Re-fetch the template list and apply tax rows
          const token = localStorage.getItem('access_token');
          fetch(`${API_BASE_URL}/sales-taxes-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(freshList => {
              setSalesTaxTemplateList(freshList);
              fetchAndApplyTaxTemplate(newSalesTaxTemplate, freshList, setTaxes);
            })
            .catch(err => console.error('Error fetching sales tax templates after creation:', err));
        }

        const newTerms = sessionStorage.getItem('newlyCreatedTerms');
        if (newTerms) {
          const token = localStorage.getItem('access_token');
          fetch(`${API_BASE_URL}/terms`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
              const matchedTerm = data.find(t => t.title === newTerms);
              if (matchedTerm) {
                setTermsData(prev => ({
                  ...prev,
                  terms: matchedTerm.title,
                  term_details: matchedTerm.terms_and_conditions
                }));
                if (!parsed.termsData) parsed.termsData = {};
                parsed.termsData.terms = matchedTerm.title;
                parsed.termsData.term_details = matchedTerm.terms_and_conditions;
                sessionStorage.setItem('quotationCreateFormState', JSON.stringify(parsed));

                // Also update the local termsList state so it appears in the dropdown immediately
                setTermsList(prev => {
                  if (!prev.some(t => t.id === matchedTerm.id)) {
                    return [...prev, matchedTerm];
                  }
                  return prev;
                });
              }
            });
          sessionStorage.removeItem('newlyCreatedTerms');
        }

        if (updatedParsed) {
          sessionStorage.setItem('quotationCreateFormState', JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Error restoring cached create state:", e);
      }
    } else {
      // If no cached state but we have a newly created price list (e.g. from an empty form)
      const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
      if (newPriceList) {
        setHeader(prev => ({ ...prev, price_list: newPriceList }));
        sessionStorage.removeItem('newlyCreatedPriceList');
      }

      const newCustomer = sessionStorage.getItem('newlyCreatedCustomer');
      if (newCustomer) {
        setSelectedParty(newCustomer);
        setHeader(prev => ({ ...prev, customer: newCustomer }));
        sessionStorage.removeItem('newlyCreatedCustomer');
      }

      const newPaymentTermsTemplate = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
      if (newPaymentTermsTemplate) {
        setTermsData(prev => ({ ...prev, payment_terms_template: newPaymentTermsTemplate }));

        // We might not have paymentTermsTemplateList populated yet, so we fetch it manually if needed,
        // or let a separate effect handle the population. It's safer to just set the name for now,
        // and rely on the user to manually trigger or let another effect handle it, but for a 
        // new template, we can just do a direct fetch.
        const token = localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/payment-terms-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
          .then(res => res.json())
          .then(data => {
            const ptFull = data.find(t => t.template_name === newPaymentTermsTemplate);
            if (ptFull && ptFull.rows) {
              setPaymentSchedules(ptFull.rows.map(row => ({
                payment_term: row.payment_term?.term_name || '',
                description: row.payment_term?.description || '',
                due_date: '',
                invoice_portion: parseFloat(row.invoice_portion) || 0,
                payment_amount: 0
              })));
            }
          });

        sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
      }

      const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
      if (newTaxCategory) {
        setHeader(prev => ({ ...prev, tax_category: newTaxCategory }));
        sessionStorage.removeItem('newlyCreatedTaxCategory');
      }

      const newSalesTaxTemplate = sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
      if (newSalesTaxTemplate) {
        setHeader(prev => ({ ...prev, tax_template: newSalesTaxTemplate }));
        sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');

        // Re-fetch the template list and apply tax rows
        const token = localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/sales-taxes-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
          .then(res => res.json())
          .then(freshList => {
            setSalesTaxTemplateList(freshList);
            fetchAndApplyTaxTemplate(newSalesTaxTemplate, freshList, setTaxes);
          })
          .catch(err => console.error('Error fetching sales tax templates after creation:', err));
      }


      const newTerms = sessionStorage.getItem('newlyCreatedTerms');
      if (newTerms) {
        const token = localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/terms`, { headers: { 'Authorization': `Bearer ${token}` } })
          .then(res => res.json())
          .then(data => {
            const matchedTerm = data.find(t => t.title === newTerms);
            if (matchedTerm) {
              setTermsData(prev => ({
                ...prev,
                terms: matchedTerm.title,
                term_details: matchedTerm.terms_and_conditions
              }));

              setTermsList(prev => {
                if (!prev.some(t => t.id === matchedTerm.id)) {
                  return [...prev, matchedTerm];
                }
                return prev;
              });
            }
          });
        sessionStorage.removeItem('newlyCreatedTerms');
      }
    }
    setHasRestored(true);
  }, []);

  // Set selected party after creation if redirected back
  useEffect(() => {
    const createdId = sessionStorage.getItem('selectedPartyAfterCreation');
    if (createdId) {
      sessionStorage.removeItem('selectedPartyAfterCreation');
      setSelectedParty(createdId);
      lastAutofilledParty.current = String(createdId);
      setHeader(prev => ({ ...prev, customer: createdId }));
    }
  }, []);

  // Autofill from location state (e.g. creating from Opportunity)
  useEffect(() => {
    const prefillDataStr = sessionStorage.getItem('quotationPrefillData');

    // Check if we already have valid cached state for this opportunity/lead
    const cached = sessionStorage.getItem('quotationCreateFormState');
    let hasLoadedOpp = false;
    let hasLoadedLead = false;
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (opportunityId && parsed.selectedParty === opportunityId && parsed.partySearch) hasLoadedOpp = true;
        if (leadId && parsed.selectedParty === leadId && parsed.partySearch) hasLoadedLead = true;
      } catch (e) { }
    }

    // Check opportunityId first, it has the most complete data fetch
    if (opportunityId && !hasLoadedOpp) {
      // ── STEP 1: IMMEDIATE PREFILL from sessionStorage (synchronous, before async call) ──
      // This ensures the form shows the correct party type & name instantly without
      // waiting for the async opportunity API fetch to complete.
      if (prefillDataStr) {
        try {
          const prefillData = JSON.parse(prefillDataStr);
          const isLead = !!(prefillData.lead_id);
          // Use customer_name for display (party holds the lead ID, not name)
          const displayName = prefillData.customer_name || prefillData.leadName || '';

          if (isLead) {
            setQuotationTo('Lead');
            setSelectedParty(String(prefillData.lead_id));
            setPartySearch(displayName);
            setHeader(prev => ({
              ...prev,
              customer: String(prefillData.lead_id),
              currency: prefillData.currency || prev.currency,
              quotation_to: 'Lead',
            }));
          } else {
            setQuotationTo('Customer');
            setPartySearch(displayName);
            setHeader(prev => ({
              ...prev,
              currency: prefillData.currency || prev.currency,
              quotation_to: 'Customer',
            }));
          }

          if (prefillData.territory) setMoreInfoData(prev => ({ ...prev, territory: prefillData.territory }));
          setMoreInfoData(prev => ({ ...prev, opportunity: opportunityId }));

          if (prefillData.addresses && prefillData.addresses.length > 0) {
            hasPrefilledAddresses.current = true;
            setAddresses(prefillData.addresses);
          }
        } catch (e) {
          console.error("Failed to apply immediate prefill:", e);
        }
      }

      // ── STEP 2: Async fetch to supplement/refine with full opportunity API data ──
      const fetchOpportunityData = async () => {
        try {
          const token = localStorage.getItem('access_token');
          const res = await fetch(`${API_BASE_URL}/opportunities/${opportunityId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const oppData = await res.json();
            let prefillData = null;
            if (prefillDataStr) {
              try { prefillData = JSON.parse(prefillDataStr); } catch (e) { }
            }

            // Use customer_name for display (not party, which is the lead ID)
            const companyName = prefillData?.customer_name
              || oppData.lead_name
              || oppData.company
              || '';

            // Try oppData.lead_id, fallback to prefillData.lead_id
            const partyId = oppData.lead_id || (prefillData ? prefillData.lead_id : '');
            // Determine type: use both API field and prefillData.lead_id as signals
            const oppFrom = (oppData.opportunity_from === 'Lead' || (prefillData && prefillData.lead_id))
              ? 'Lead'
              : 'Customer';

            if (partyId) {
              setQuotationTo(oppFrom);
              setSelectedParty(String(partyId));
              setPartySearch(companyName);
              setHeader(prev => ({ ...prev, customer: String(partyId), currency: oppData.currency || prev.currency, quotation_to: oppFrom }));
            } else {
              setQuotationTo(oppFrom);
              setPartySearch(companyName);
              setHeader(prev => ({ ...prev, currency: oppData.currency || prev.currency, quotation_to: oppFrom }));
            }

            setMoreInfoData(prev => ({
              ...prev,
              opportunity: opportunityId,
              territory: oppData.territory || prev.territory,
              source: oppData.source || prev.source,
            }));

            const itemsToUse = (prefillData && prefillData.items && prefillData.items.length > 0)
              ? prefillData.items
              : oppData.items;

            if (itemsToUse && itemsToUse.length > 0) {
              setItems(itemsToUse.map(item => ({
                item_code: item.item_code || '',
                item_name: item.description || item.item_name || '',
                description: item.description || '',
                qty: item.qty || 0,
                rate: item.rate || 0,
                amount: (item.qty || 0) * (item.rate || 0),
                uom: item.uom || '', stock_uom: item.stock_uom || '',
                conversion_factor: item.conversion_factor || 1.0,
                warehouse: item.warehouse || '',
                valuation_rate: item.valuation_rate || 0
              })));
            }

            // Prefill addresses from opportunity (only if not already set by immediate prefill)
            if (!hasPrefilledAddresses.current) {
              const addressesToUse = (prefillData && prefillData.addresses && prefillData.addresses.length > 0)
                ? prefillData.addresses
                : (oppData.addresses || []);
              if (addressesToUse.length > 0) {
                hasPrefilledAddresses.current = true;
                setAddresses(addressesToUse);
              }
            }
          }
        } catch (error) {
          console.error("Failed to fetch opportunity data:", error);
        }
      };
      fetchOpportunityData();
      sessionStorage.removeItem('quotationPrefillData'); // Clear it so it doesn't run again
    } else if (leadId && !hasLoadedLead) {
      const fetchLeadData = async () => {
        try {
          const token = localStorage.getItem('access_token');
          const res = await fetch(`${API_BASE_URL}/leads/${leadId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const leadData = await res.json();
            // Handle prefill data if present
            let prefillData = null;
            if (prefillDataStr) {
              try { prefillData = JSON.parse(prefillDataStr); } catch (e) { }
            }

            const partyName = leadData.full_name
              || leadData.first_name
              || leadData.organization_name
              || leadData.company_name
              || (prefillData && prefillData.customer_name)
              || 'Unknown Lead';

            setQuotationTo('Lead');
            setSelectedParty(leadId);
            setPartySearch(partyName);
            setHeader(prev => ({
              ...prev,
              customer: leadId,
              currency: (prefillData && prefillData.currency) ? prefillData.currency : (leadData.currency || prev.currency),
              quotation_to: 'Lead'
            }));

            setMoreInfoData(prev => ({
              ...prev,
              territory: (prefillData && prefillData.territory) ? prefillData.territory : (leadData.territory || prev.territory),
              source: (prefillData && prefillData.source) ? prefillData.source : (leadData.source || prev.source),
            }));

            if (leadData.address_line_1 || leadData.address_line_2 || leadData.city || leadData.country) {
              setAddresses([{
                id: "temp_lead_address",
                address_id: "temp_lead_address",
                address_title: partyName + " - Address",
                address_type: leadData.address_type || "Billing",
                address_line1: leadData.address_line_1 || "",
                address_line2: leadData.address_line_2 || "",
                city: leadData.city || "",
                state: leadData.state_province || leadData.state || "",
                country: leadData.country || "India",
                postal_code: leadData.postal_code || "",
                is_primary_address: true,
                is_billing_address: true,
                is_shipping_address: false
              }]);
              hasPrefilledAddresses.current = true;
            }

            const itemsToUse = (prefillData && prefillData.items && prefillData.items.length > 0) ? prefillData.items : null;
            if (itemsToUse) {
              setItems(itemsToUse.map(item => ({
                item_code: item.item_code || '',
                item_name: item.description || item.item_name || '',
                description: item.description || '',
                qty: item.qty || 0,
                rate: item.rate || 0,
                amount: (item.qty || 0) * (item.rate || 0),
                uom: item.uom || '', stock_uom: item.stock_uom || '',
                conversion_factor: item.conversion_factor || 1.0,
                warehouse: item.warehouse || '',
                valuation_rate: item.valuation_rate || 0
              })));
            }
          }
        } catch (error) {
          console.error("Failed to fetch lead data:", error);
        }
      };
      fetchLeadData();
      sessionStorage.removeItem('quotationPrefillData'); // Clear it so it doesn't run again
    } else if (prefillDataStr && !sessionStorage.getItem('quotationCreateFormState')) {
      try {
        const prefillData = JSON.parse(prefillDataStr);
        sessionStorage.removeItem('quotationPrefillData');

        if (prefillData.lead_id) {
          setQuotationTo('Lead');
        } else if (prefillData.opportunity_id) {
          setQuotationTo('Customer');
        }

        if (prefillData.territory) setMoreInfoData(prev => ({ ...prev, territory: prefillData.territory }));
        if (prefillData.opportunity_id) setMoreInfoData(prev => ({ ...prev, opportunity: prefillData.opportunity_id }));
        if (prefillData.addresses && prefillData.addresses.length > 0) {
          setAddresses(prefillData.addresses);
          hasPrefilledAddresses.current = true;
        }
        if (prefillData.source) setMoreInfoData(prev => ({ ...prev, source: prefillData.source }));

        setHeader(prev => ({
          ...prev,
          currency: prefillData.currency || prev.currency,
          customer: prefillData.lead_id || prefillData.party || prev.customer,
        }));
        setSelectedParty(prefillData.lead_id || prefillData.party || '');
        // Use customer_name for display (party may be the lead ID)
        setPartySearch(prefillData.customer_name || prefillData.party || '');

        if (prefillData.items && prefillData.items.length > 0) {
          setItems(prefillData.items.map(item => ({
            item_code: item.item_code || '',
            item_name: item.description || item.item_name || '',
            description: item.description || '',
            qty: item.qty || 0,
            rate: item.rate || 0,
            amount: (item.qty || 0) * (item.rate || 0),
            uom: item.uom || '', stock_uom: item.stock_uom || '',
            conversion_factor: item.conversion_factor || 1.0,
            warehouse: item.warehouse || '',
            valuation_rate: item.valuation_rate || 0
          })));
        }
      } catch (e) {
        console.error("Failed to parse quotationPrefillData", e);
      }
    } else if (location.state && !sessionStorage.getItem('quotationCreateFormState')) {
      const { customer, quotation_to, party_name, territory, currency, opportunity } = location.state;
      if (quotation_to) setQuotationTo(quotation_to);
      if (territory) setMoreInfoData(prev => ({ ...prev, territory }));
      if (opportunity) setMoreInfoData(prev => ({ ...prev, opportunity }));

      setHeader(prev => ({
        ...prev,
        currency: currency || prev.currency,
        customer: party_name || customer || prev.customer,
      }));
      setPartySearch(party_name || customer || '');
      // We rely on partyList to fetch and set selectedParty if possible
    }
  }, [location.state, opportunityId, leadId]);

  // Auto-match party if we have a text search but no selected ID
  useEffect(() => {
    if (!selectedParty && partySearch && partyList.length > 0) {
      const match = partyList.find(p =>
        (p.customer_name || p.full_name || p.lead_name || p.name || '').toLowerCase().trim() === partySearch.toLowerCase().trim()
      );
      if (match) {
        setSelectedParty(match.id);
        setHeader(prev => ({ ...prev, customer: match.id }));
      }
    }
  }, [partySearch, partyList, selectedParty]);

  // Autofill data when selectedParty changes
  useEffect(() => {
    if (selectedParty && partyList.length > 0) {
      if (lastAutofilledParty.current === String(selectedParty)) {
        return;
      }

      const party = partyList.find(p => String(p.id) === String(selectedParty));
      if (party) {
        setHeader(prev => ({
          ...prev,
          currency: party.currency || prev.currency,
          tax_category: party.tax_category || prev.tax_category,
          price_list: party.price_list || prev.price_list,
        }));
        setMoreInfoData(prev => ({
          ...prev,
          territory: party.territory || prev.territory
        }));

        // If it is a Lead, let's fetch full details
        if (quotationTo === 'Lead') {
          const fetchFullLead = async () => {
            try {
              const token = localStorage.getItem('access_token');
              const res = await fetch(`${API_BASE_URL}/leads/${selectedParty}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (res.ok) {
                const leadData = await res.json();
                if (leadData.addresses && leadData.addresses.length > 0) {
                  setAddresses(leadData.addresses);
                }
                setMoreInfoData(prev => ({
                  ...prev,
                  source: leadData.source || prev.source,
                }));
              }
            } catch (err) {
              console.error("Error fetching lead addresses:", err);
            }
          };
          fetchFullLead();
        }

        lastAutofilledParty.current = String(selectedParty);
      }
    }
  }, [selectedParty, partyList, quotationTo]);



  // ---------- Handlers ----------
  const fetchExchangeRate = async (selectedCurrency) => {
    if (!companyCurrency) {
      alert("Company Currency is not set. Please set it in System Settings.");
      return;
    }
    let baseCompanyCurrency = companyCurrency.trim().substring(0, 3);

    let targetCode = selectedCurrency ? selectedCurrency.trim().substring(0, 3) : "";

    if (!targetCode || targetCode === baseCompanyCurrency) {
      setHeader(prev => ({
        ...prev,
        exchange_rate: 1,
        base_currency: baseCompanyCurrency,
        rate_source: "System Default",
        rate_date: new Date().toISOString().split("T")[0]
      }));
      return;
    }

    try {
      const data = await getExchangeRate(baseCompanyCurrency, targetCode);
      if (data.rate) {
        setHeader(prev => ({
          ...prev,
          exchange_rate: data.rate,
          base_currency: data.to_currency,
          rate_date: data.rate_date || new Date().toISOString().split("T")[0],
          rate_source: data.source || "System"
        }));
      }
    } catch (error) {
      console.error("Error fetching exchange rate:", error);
      alert(`Could not fetch live exchange rate: ${error.message}.`);
    }
  };
  useEffect(() => {
    // If currency is pre-filled (e.g. from Opportunity) but exchange rate is not fetched yet
    if (header.currency && companyCurrency) {
      let baseCode = companyCurrency.trim().substring(0, 3);
      let targetCode = header.currency.trim().substring(0, 3);
      if (targetCode !== baseCode && (!header.exchange_rate || header.exchange_rate === 1)) {
        fetchExchangeRate(header.currency);
      }
    }
  }, [header.currency, companyCurrency]);

  useEffect(() => {
    if (!header.currency && companyCurrency) {
      setHeader(prev => ({
        ...prev,
        currency: companyCurrency,
        base_currency: companyCurrency,
        exchange_rate: 1.0
      }));
    }
  }, [companyCurrency, header.currency]);

  const handleHeaderChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setHeader(prev => ({ ...prev, [e.target.name]: value }));
    if (e.target.name === 'tax_template') {
      if (value === "") {
        setTaxes([]);
      } else {
        fetchAndApplyTaxTemplate(value, salesTaxTemplateList, setTaxes);
      }
    }
    if (e.target.name === 'currency' && value) {
      fetchExchangeRate(value);
    }
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;
    if (field === 'qty' || field === 'rate') {
      const qty = parseFloat(updatedItems[index].qty) || 0;
      const rate = parseFloat(updatedItems[index].rate) || 0;
      updatedItems[index].amount = qty * rate;
    }
    setItems(updatedItems);
  };

  const handleTaxChange = (index, field, value) => {
    const updatedTaxes = [...taxes];
    updatedTaxes[index][field] = value;
    setTaxes(updatedTaxes);
  };

  const handleTermsChange = (e) => {
    setTermsData(prev => ({ ...prev, [e.target.name]: e.target.value }));

    if (e.target.name === 'payment_terms_template' && e.target.value) {
      const templateName = e.target.value;
      const foundTemplate = paymentTermsTemplateList.find(t =>
        t.template_name === templateName || t.name === templateName || (t.id && t.id.toString() === templateName)
      );

      if (foundTemplate && foundTemplate.rows) {
        const netTotal = totals.grand_total || totals.net_total || 0;
        const newSchedules = foundTemplate.rows.map((row) => {
          const portion = parseFloat(row.invoice_portion) || 0;
          return {
            selected: false,
            payment_term: row.payment_term?.term_name || row.payment_term?.name || "",
            description: row.description || row.payment_term?.description || "",
            due_date: "",
            invoice_portion: portion,
            payment_amount: (netTotal * portion) / 100
          };
        });
        setPaymentSchedules(newSchedules);
      }
    }
  };

  const handlePaymentScheduleChange = (index, field, value) => {
    const updatedSchedules = [...paymentSchedules];
    updatedSchedules[index][field] = value;
    setPaymentSchedules(updatedSchedules);
  };

  const handleMoreInfoChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setMoreInfoData({ ...moreInfoData, [e.target.name]: value });
  };

  const addItemRow = () => setItems([...items, { item_code: '', item_name: '', uom: '', stock_uom: '', conversion_factor: 1.0, warehouse: '', valuation_rate: 0, qty: 0, rate: 0, amount: 0 }]);
  const addTaxRow = () => {
    setTaxes(prev => {
      const lastRow = prev.length > 0 ? prev[prev.length - 1] : { account_head: "", tax_rate: 0 };
      return [...prev, {
        id: Date.now() + Math.random(),
        type: "",
        account_head: lastRow.account_head || "",
        tax_rate: lastRow.tax_rate || 0,
        amount: 0,
        total: 0
      }];
    });
  };

  const applyPaymentTermsTemplate = (templateName, templateList) => {
    const ptFull = templateList.find(t => t.template_name === templateName || t.name === templateName);
    if (ptFull && ptFull.rows && ptFull.rows.length > 0) {
      const newSchedules = ptFull.rows.map(row => {
        const portion = parseFloat(row.invoice_portion) || 0;
        const termData = row.payment_term || {};
        return {
          id: Date.now() + Math.random(),
          payment_term: termData.term_name || termData.name || '',
          description: termData.description || '',
          due_date: row.due_date || null,
          invoice_portion: String(portion),
          payment_amount: (totals.grand_total * (portion / 100)).toFixed(2)
        };
      });
      setPaymentSchedules(newSchedules);
    }
  };

  // ---------- Calculations ----------
  useEffect(() => {
    const totalQty = items.reduce((sum, item) => sum + (parseFloat(item.qty) || 0), 0);
    const netTotal = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const totalTaxes = taxes.reduce((sum, tax) => sum + (parseFloat(tax.amount) || 0), 0);
    let grandTotal = netTotal + totalTaxes;
    if (!header.disable_rounded_total) grandTotal = Math.round(grandTotal);

    setTotals({
      total_qty: totalQty,
      net_total: netTotal,
      total_taxes: totalTaxes,
      grand_total: grandTotal,
      base_amount: grandTotal * (Number(header.exchange_rate) || 1),
      in_words: `${header.currency || companyCurrency} ${numberToWords(grandTotal)} Only`,
    });

    if (taxes.length > 0) {
      const updatedTaxes = taxes.map((tax) => {
        return { ...tax, net_amount: netTotal };
      });
      if (JSON.stringify(taxes) !== JSON.stringify(updatedTaxes)) setTaxes(updatedTaxes);
    }
  }, [items, header.disable_rounded_total, taxes, header.currency, companyCurrency, header.exchange_rate]);

  // Auto-calculate payment amounts based on portions and grand total
  useEffect(() => {
    if (paymentSchedules.length > 0 && totals.grand_total > 0) {
      const updatedSchedules = paymentSchedules.map(sch => {
        const portion = parseFloat(sch.invoice_portion) || 0;
        const expectedAmount = ((totals.grand_total * portion) / 100).toFixed(2);

        if (Math.abs((parseFloat(sch.payment_amount) || 0) - parseFloat(expectedAmount)) > 0.01) {
          return { ...sch, payment_amount: expectedAmount };
        }
        return sch;
      });

      if (updatedSchedules.some((sch, idx) => sch !== paymentSchedules[idx])) {
        setPaymentSchedules(updatedSchedules);
      }
    }
  }, [totals.grand_total, paymentSchedules]);

  // ---------- Submit ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('access_token');
    const cleanedItems = items.map(({ selected, ...rest }) => rest).filter(item => item.item_code && item.item_code.trim() !== '');
    const cleanedTaxes = taxes.map(({ selected, ...rest }) => rest);

    if (!selectedParty) {
      alert("Please select a " + quotationTo + " before saving.");
      return;
    }

    if (cleanedItems.length === 0) {
      alert("Please add at least one valid item before saving.");
      return;
    }

    const cleanedPaymentSchedules = paymentSchedules.map(({ selected, ...rest }) => {
      if (rest.due_date === "") rest.due_date = null;
      if (rest.invoice_portion !== undefined && rest.invoice_portion !== null) {
        rest.invoice_portion = String(rest.invoice_portion);
      }
      return rest;
    });

    if (!header.valid_till) {
      alert("Please enter a Valid Till date before saving.");
      return;
    }

    const finalHeader = { ...header };
    if (finalHeader.valid_till === "") finalHeader.valid_till = null;
    if (finalHeader.date === "") finalHeader.date = null;
    finalHeader.additional_discount_percentage = parseFloat(finalHeader.additional_discount_percentage) || 0;
    finalHeader.additional_discount_amount = parseFloat(finalHeader.additional_discount_amount) || 0;

    const finalData = {
      ...finalHeader,
      items: cleanedItems,
      taxes: cleanedTaxes,
      totals,
      termsData,
      paymentSchedules: cleanedPaymentSchedules,
      moreInfoData,
      customer: selectedParty,
      quotation_to: quotationTo,
      addresses: addresses
    };
    try {
      const response = await axios.post(`${API_BASE_URL}/quotations/`, finalData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (leadId) {
        try {
          await axios.put(`${API_BASE_URL}/leads/${leadId}/status`, { status: "Quotation" }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (e) {
          console.error("Failed to update lead status to Quotation:", e);
        }
      }
      alert(`Success! Quotation saved with ID: ${response.data.quotation_id}`);
      sessionStorage.removeItem('quotationCreateFormState');
      navigate(`/quotations/${response.data.quotation_id}`);
    } catch (error) {
      console.error('Error saving quotation:', error.response?.data || error);
      let errMsg = 'Failed to save quotation.';
      if (error.response?.data?.detail) {
        if (Array.isArray(error.response.data.detail)) {
          errMsg += '\n\nValidation Errors:\n' + error.response.data.detail.map(d => `- ${d.loc.join('.')}: ${d.msg}`).join('\n');
        } else {
          errMsg += '\n\n' + JSON.stringify(error.response.data.detail);
        }
      }
      alert(errMsg);
    }
  };

  // ---------- Styling (same as CreateLeadModal) ----------


  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => {
                sessionStorage.removeItem('quotationCreateFormState');
                navigate('/quotations');
              }}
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
                <h1 className="clp-title">New Quotation</h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  Draft
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => {
                sessionStorage.removeItem('quotationCreateFormState');
                navigate('/quotations');
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Check size={13} strokeWidth={2.5} />
                    <span className="save-text-desktop">Save Quotation</span>
                    <span className="save-text-mobile">Save</span>
                  </span>
                </div>
              </div>
            </button>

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
                      setShowCustomizeModal(true);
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
        <main className="clp-workspace">
          <div className="clp-container">

            {/* ── 5-STEP HORIZONTAL PROGRESS BAR ── */}
            <div className="clp-stepper-bar">
              {STEP_CONFIG.map(step => {
                const isActive = activeStep === step.id;
                const hasText = (val) => typeof val === 'string' && val.trim() !== '';
                let complete = false;

                if (step.id === 'details') {
                  complete = Boolean(
                    selectedParty &&
                    hasText(header.valid_till) &&
                    hasText(header.date) &&
                    hasText(header.series) &&
                    hasText(header.order_type) &&
                    hasText(header.currency)
                  );
                } else if (step.id === 'items') {
                  complete = items && items.some(i => hasText(i.item_code) && (parseFloat(i.qty) > 0 || Number(i.qty) > 0));
                } else if (step.id === 'taxes') {
                  complete = Boolean(hasText(header.tax_category) || hasText(header.tax_template) || (taxes && taxes.length > 0) || totals.net_total > 0);
                } else if (step.id === 'totals') {
                  complete = Boolean(totals.grand_total > 0 || totals.net_total > 0 || (items && items.some(i => parseFloat(i.qty) > 0)));
                } else if (step.id === 'address') {
                  complete = Boolean(addresses && addresses.length > 0);
                } else if (step.id === 'terms') {
                  complete = Boolean(
                    hasText(termsData.payment_terms_template) ||
                    hasText(termsData.terms) ||
                    hasText(termsData.term_details) ||
                    (paymentSchedules && paymentSchedules.length > 0)
                  );
                } else if (step.id === 'more_info') {
                  const hasMoreInfoData = Boolean(
                    hasText(moreInfoData.opportunity) ||
                    hasText(moreInfoData.lost_reasons) ||
                    hasText(moreInfoData.competitors) ||
                    hasText(moreInfoData.source) ||
                    hasText(moreInfoData.campaign) ||
                    hasText(moreInfoData.territory)
                  );
                  const mandatoryStepsComplete = Boolean(
                    selectedParty &&
                    hasText(header.valid_till) &&
                    items && items.some(i => hasText(i.item_code) && (parseFloat(i.qty) > 0 || Number(i.qty) > 0)) &&
                    addresses && addresses.length > 0
                  );
                  complete = hasMoreInfoData || mandatoryStepsComplete;
                }

                return (
                  <div
                    key={step.id}
                    className={`clp-step-item ${isActive ? 'active' : ''} ${complete ? 'completed' : ''}`}
                    onClick={() => {
                      setActiveStep(step.id);
                      document.querySelector('.clp-workspace')?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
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

            {/* ── 2-COLUMN WORKSPACE: FORM COLUMN + LIVE SUMMARY SIDEBAR ── */}
            <div className="clp-main-content-layout">

              {/* FORM AREA */}
              <div className="clp-form-column">

                {/* ═════════ STEP 1: DETAILS ═════════ */}
                {activeStep === 'details' && (
                  <section className="clp-section-card">
                    {/* Main Information Section Header */}
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Main Information</h2>
                          <p className="clp-section-desc">Series, Customer/Lead identification, order type &amp; dates</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-3">
                        {/* Naming Series */}
                        <div className="clp-form-group">
                          <label className="clp-label">Naming Series <span className="clp-required-star">*</span></label>
                          <select name="series" value={header.series} onChange={handleHeaderChange} className="clp-select">
                            {namingSeriesOptions.length > 0 ? (
                              namingSeriesOptions.map(option => (
                                <option key={option} value={option}>{option}</option>
                              ))
                            ) : (
                              <option value="SAL-QTN-.YYYY.-.#####">SAL-QTN-.YYYY.-.#####</option>
                            )}
                          </select>
                        </div>

                        {/* Quotation To */}
                        <div className="clp-form-group">
                          <label className="clp-label">Quotation To <span className="clp-required-star">*</span></label>
                          <select
                            className="clp-select"
                            value={quotationTo}
                            onChange={(e) => {
                              const val = e.target.value;
                              setQuotationTo(val);
                              setSelectedParty('');
                              setPartySearch('');
                              setAddresses([]);
                              userSwitchedPartyType.current = true;
                              hasPrefilledAddresses.current = false;
                              setHeader(prev => ({ ...prev, customer: '', quotation_to: val }));
                            }}
                          >
                            <option value="Customer">Customer</option>
                            <option value="Lead">Lead</option>
                          </select>
                        </div>

                        {/* Party Name */}
                        <div className="clp-form-group">
                          <label className="clp-label">{quotationTo} Name <span className="clp-required-star">*</span></label>
                          <SearchableSelect
                            className="clp-input"
                            value={selectedParty}
                            onChange={(val) => {
                              setSelectedParty(val);
                              const partyObj = partyList.find(p => String(p.id) === String(val));
                              setHeader(prev => ({
                                ...prev,
                                customer: val,
                                ...(partyObj?.currency ? { currency: partyObj.currency } : {})
                              }));
                              if (partyObj?.currency) {
                                fetchExchangeRate(partyObj.currency);
                              }
                              setPartySearch('');
                              hasPrefilledAddresses.current = false;
                            }}
                            options={partyList.map((party) => {
                              const displayName = party.customer_name || party.full_name || (party.first_name ? `${party.first_name} ${party.last_name || ''}`.trim() : '') || party.lead_name || party.name || '';
                              return {
                                value: party.id,
                                label: displayName
                              };
                            })}
                            placeholder={`Search ${quotationTo}...`}
                            onCreateNew={() => {
                              if (quotationTo === 'Customer') {
                                sessionStorage.setItem('fromQuotation', 'true');
                                sessionStorage.setItem('quotationReturnPath', window.location.pathname);
                                sessionStorage.setItem('openCreateCustomerModal', 'true');
                                navigate('/customers');
                              } else {
                                window.open('/lead/new', '_blank');
                              }
                            }}
                            createNewText={`+ Create a new ${quotationTo}`}
                          />
                        </div>

                        {/* Date */}
                        <div className="clp-form-group">
                          <label className="clp-label">Date <span className="clp-required-star">*</span></label>
                          <input
                            type="date"
                            name="date"
                            className="clp-input"
                            value={header.date}
                            onChange={handleHeaderChange}
                            onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                          />
                        </div>

                        {/* Order Type */}
                        <div className="clp-form-group">
                          <label className="clp-label">Order Type <span className="clp-required-star">*</span></label>
                          <select name="order_type" value={header.order_type} onChange={handleHeaderChange} className="clp-select">
                            <option value="Sales">Sales</option>
                            <option value="Maintenance">Maintenance</option>
                          </select>
                        </div>

                        {/* Valid Till */}
                        <div className="clp-form-group">
                          <label className="clp-label">Valid Till <span className="clp-required-star">*</span></label>
                          <input
                            type="date"
                            name="valid_till"
                            className="clp-input"
                            value={header.valid_till}
                            onChange={handleHeaderChange}
                            onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                            min={new Date().toISOString().split('T')[0]}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Currency Section Header */}
                    <div
                      className="clp-section-header"
                      style={{ borderTop: '1px solid var(--clp-border-subtle)', borderRadius: 0 }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Currency &amp; Exchange Rate</h2>
                          <p className="clp-section-desc">Quotation currency and multi-currency exchange rates</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-3">
                        {/* Currency */}
                        <div className="clp-form-group">
                          <label className="clp-label">Currency <span className="clp-required-star">*</span></label>
                          <SearchableCurrencyDropdown
                            options={currencyList}
                            value={header.currency}
                            onChange={(val) => handleHeaderChange({ target: { name: 'currency', value: val } })}
                          />
                        </div>

                        {/* Exchange Rate if different */}
                        {header.currency && companyCurrency && header.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                          <>
                            <div className="clp-form-group">
                              <label className="clp-label">Exchange Rate <span className="clp-required-star">*</span></label>
                              <input
                                type="number"
                                name="exchange_rate"
                                className="clp-input"
                                value={header.exchange_rate ?? ''}
                                onChange={handleHeaderChange}
                                step="any"
                                placeholder="1.000000000"
                              />
                              <span style={{ fontSize: '11px', color: 'var(--clp-text-muted)', marginTop: '2px' }}>
                                1 {header.currency} = {header.exchange_rate || 0} {companyCurrency}
                              </span>
                            </div>
                            <div className="clp-form-group">
                              <label className="clp-label">Base Currency</label>
                              <input
                                type="text"
                                name="base_currency"
                                className="clp-input"
                                value={header.base_currency || ''}
                                readOnly
                                style={{ background: 'var(--clp-card-subtle)' }}
                              />
                            </div>
                          </>
                        )}

                        {/* Scan Barcode */}
                        <div className="clp-form-group">
                          <label className="clp-label">Scan Barcode</label>
                          <input
                            type="text"
                            name="scan_barcode"
                            className="clp-input"
                            value={header.scan_barcode}
                            onChange={handleHeaderChange}
                            placeholder="Scan barcode..."
                          />
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="clp-section-footer" style={{ marginTop: '12px' }}>
                        <div />
                        <button
                          type="button"
                          className="clp-btn clp-btn-primary"
                          onClick={handleNextStep}
                        >
                          Next <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* ═════════ STEP 2: ITEMS ═════════ */}
                {activeStep === 'items' && (
                  <ItemTable
                    items={items}
                    setItems={setItems}
                    currency={header.currency || ""}
                    sectionNumber={1}
                  >
                    {/* Step Navigation Footer inside card */}
                    <div className="clp-section-footer" style={{ marginTop: '20px' }}>
                      <button
                        type="button"
                        className="clp-btn clp-btn-ghost"
                        onClick={handlePrevStep}
                      >
                        <ChevronLeft size={14} /> Previous
                      </button>
                      <button
                        type="button"
                        className="clp-btn clp-btn-primary"
                        onClick={handleNextStep}
                      >
                        Next <ChevronRight size={14} />
                      </button>
                    </div>
                  </ItemTable>
                )}

                {/* ═════════ STEP 3: TAXES ═════════ */}
                {activeStep === 'taxes' && (
                  <section className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Taxes and Charges</h2>
                          <p className="clp-section-desc">Tax category, shipping rules, tax templates and calculation table</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-3">
                        <div className="clp-form-group">
                          <label className="clp-label">Tax Category</label>
                          <SearchableSelect
                            className="clp-input"
                            value={header.tax_category}
                            onChange={(val) => handleHeaderChange({ target: { name: 'tax_category', value: val } })}
                            options={taxCategoryList.map(tc => ({ value: tc.tax_category_name || tc.name || tc.title, label: tc.tax_category_name || tc.name || tc.title }))}
                            placeholder="Search Tax Category..."
                            onCreateNew={() => {
                              navigate('/create-tax-category', { state: { returnUrl: '/quotations/new' + (location.search || '') } });
                            }}
                            createNewText="+ Create a new Tax Category"
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">Shipping Rule</label>
                          <input
                            type="text"
                            name="shipping_rule"
                            className="clp-input"
                            value={header.shipping_rule}
                            onChange={handleHeaderChange}
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">Incoterm</label>
                          <input
                            type="text"
                            name="incoterm"
                            className="clp-input"
                            value={header.incoterm}
                            onChange={handleHeaderChange}
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">Sales Taxes Template</label>
                          <SearchableSelect
                            className="clp-input"
                            value={header.tax_template}
                            onChange={(val) => handleHeaderChange({ target: { name: 'tax_template', value: val } })}
                            options={salesTaxTemplateList.map(st => ({ value: st.title || st.name, label: st.title || st.name }))}
                            placeholder="Search Template..."
                            onCreateNew={() => {
                              navigate('/sales-taxes-templates/new', { state: { returnUrl: '/quotations/new' + (location.search || '') } });
                            }}
                            createNewText="+ Create a new Template"
                          />
                        </div>
                      </div>

                      {/* Tax Table */}
                      <div style={{ marginTop: '16px' }}>
                        <label className="clp-label" style={{ marginBottom: '8px' }}>Sales Taxes &amp; Charges Table</label>
                        <SalesTaxTable
                          taxes={taxes.map((t, idx) => ({ ...t, id: t.id || idx + Date.now() }))}
                          accounts={accountsList}
                          navigate={navigate}
                          onTableChange={(id, field, value) => {
                            const idx = taxes.findIndex(t => (t.id === id || (t.id == null && taxes.indexOf(t) + Date.now() === id)));
                            if (idx !== -1) handleTaxChange(idx, field, value);
                          }}
                          onAddRow={addTaxRow}
                          onRemoveRow={(id) => {
                            const idx = taxes.findIndex(t => t.id === id);
                            if (idx !== -1) {
                              const newTaxes = [...taxes];
                              newTaxes.splice(idx, 1);
                              setTaxes(newTaxes);
                            }
                          }}
                          subtotal={totals.net_total || 0}
                          totalQuantity={totals.total_qty || 0}
                          totalTaxes={totals.total_taxes.toFixed(2)}
                          isReadOnly={false}
                        />
                      </div>

                      {/* Step Navigation Footer */}
                      <div className="clp-section-footer" style={{ marginTop: '20px' }}>
                        <button
                          type="button"
                          className="clp-btn clp-btn-ghost"
                          onClick={handlePrevStep}
                        >
                          <ChevronLeft size={14} /> Previous
                        </button>
                        <button
                          type="button"
                          className="clp-btn clp-btn-primary"
                          onClick={handleNextStep}
                        >
                          Next <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* ═════════ STEP 4: TOTALS ═════════ */}
                {activeStep === 'totals' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <section className="clp-section-card">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">01</div>
                          <div className="clp-section-title-wrap">
                            <h2 className="clp-section-title">Quotation Totals</h2>
                            <p className="clp-section-desc">Grand total, rounded options, and in-words verification</p>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-body">
                        <div className="clp-grid-2">
                          <div className="clp-form-group">
                            <label className="clp-label">Net Total ({header.currency || companyCurrency})</label>
                            <input
                              type="text"
                              className="clp-input"
                              readOnly
                              value={totals.net_total.toFixed(2)}
                              style={{ background: 'var(--clp-card-subtle)', fontWeight: 600 }}
                            />
                          </div>

                          <div className="clp-form-group">
                            <label className="clp-label">Total Taxes ({header.currency || companyCurrency})</label>
                            <input
                              type="text"
                              className="clp-input"
                              readOnly
                              value={totals.total_taxes.toFixed(2)}
                              style={{ background: 'var(--clp-card-subtle)', fontWeight: 600 }}
                            />
                          </div>

                          <div className="clp-form-group">
                            <label className="clp-label">Grand Total ({header.currency || companyCurrency})</label>
                            <input
                              type="text"
                              className="clp-input"
                              readOnly
                              value={totals.grand_total.toFixed(2)}
                              style={{ background: 'var(--clp-card-subtle)', fontWeight: 700, fontSize: '13px', color: 'var(--clp-primary)' }}
                            />
                          </div>

                          <div className="clp-form-group">
                            <label className="clp-label">Rounding</label>
                            <div
                              className="clp-input"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                padding: '0 10px'
                              }}
                            >
                              <label className="clp-toggle-switch" style={{ margin: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', userSelect: 'none', width: '100%' }}>
                                <input
                                  type="checkbox"
                                  name="disable_rounded_total"
                                  checked={!!header.disable_rounded_total}
                                  onChange={handleHeaderChange}
                                  style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
                                />
                                <span className={`clp-switch-track ${header.disable_rounded_total ? 'is-on' : 'is-off'}`} style={{ flexShrink: 0 }}>
                                  <span className="clp-switch-thumb" />
                                </span>
                                <span className="clp-label" style={{ margin: 0, cursor: 'pointer', fontSize: '11.5px', fontWeight: 600, flex: 1, whiteSpace: 'nowrap' }}>
                                  <span className="clp-label-full-text">Disable Rounded Total</span>
                                  <span className="clp-label-compact-text">Disable Rounded</span>
                                </span>
                                <span className={`clp-switch-badge ${header.disable_rounded_total ? 'is-on' : 'is-off'}`} style={{ fontSize: '9.5px', padding: '1px 5px', flexShrink: 0 }}>
                                  {header.disable_rounded_total ? 'ON' : 'OFF'}
                                </span>
                              </label>
                            </div>
                          </div>

                          <div className="clp-form-group" style={{ gridColumn: '1 / -1' }}>
                            <label className="clp-label">In Words ({header.currency || companyCurrency})</label>
                            <input
                              type="text"
                              className="clp-input"
                              readOnly
                              value={totals.in_words}
                              style={{ background: 'var(--clp-card-subtle)', color: 'var(--clp-text-secondary)' }}
                            />
                          </div>
                        </div>

                        {/* Additional Discount collapsible trigger */}
                        <div style={{ marginTop: '16px', borderTop: '1px solid var(--clp-border-subtle)', paddingTop: '12px' }}>
                          <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={() => setShowAdditionalDiscount(!showAdditionalDiscount)}
                            style={{ width: '100%', justifyContent: 'space-between' }}
                          >
                            <span>Additional Discount Options</span>
                            {showAdditionalDiscount ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </button>

                          {showAdditionalDiscount && (
                            <div className="clp-grid-2" style={{ marginTop: '12px' }}>
                              <div className="clp-form-group">
                                <label className="clp-label">Apply Discount On</label>
                                <select
                                  name="apply_additional_discount_on"
                                  className="clp-select"
                                  value={header.apply_additional_discount_on || 'Grand Total'}
                                  onChange={handleHeaderChange}
                                >
                                  <option value="Grand Total">Grand Total</option>
                                  <option value="Net Total">Net Total</option>
                                </select>
                              </div>
                              <div className="clp-form-group">
                                <label className="clp-label">Discount Percentage (%)</label>
                                <input
                                  type="number"
                                  name="additional_discount_percentage"
                                  className="clp-input"
                                  value={header.additional_discount_percentage || ''}
                                  onChange={handleHeaderChange}
                                  placeholder="0.00"
                                />
                              </div>
                              <div className="clp-form-group">
                                <label className="clp-label">Coupon Code</label>
                                <input
                                  type="text"
                                  name="coupon_code"
                                  className="clp-input"
                                  value={header.coupon_code || ''}
                                  onChange={handleHeaderChange}
                                />
                              </div>
                              <div className="clp-form-group">
                                <label className="clp-label">Discount Amount ({header.currency || companyCurrency})</label>
                                <input
                                  type="number"
                                  name="additional_discount_amount"
                                  className="clp-input"
                                  value={header.additional_discount_amount || ''}
                                  onChange={handleHeaderChange}
                                  placeholder="0.00"
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Step Navigation Footer */}
                        <div className="clp-section-footer" style={{ marginTop: '20px' }}>
                          <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={handlePrevStep}
                          >
                            <ChevronLeft size={14} /> Previous
                          </button>
                          <button
                            type="button"
                            className="clp-btn clp-btn-primary"
                            onClick={handleNextStep}
                          >
                            Next <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    </section>
                  </div>
                )}

                {/* ═════════ STEP 4: ADDRESS ═════════ */}
                {activeStep === 'address' && (
                  <section className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Dynamic Mapped Office &amp; Billing Locations</h2>
                          <p className="clp-section-desc">Configure billing and shipping addresses linked to this quotation</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />

                      <div className="clp-section-footer" style={{ marginTop: '20px' }}>
                        <button
                          type="button"
                          className="clp-btn clp-btn-ghost"
                          onClick={handlePrevStep}
                        >
                          <ChevronLeft size={14} /> Previous
                        </button>
                        <button
                          type="button"
                          className="clp-btn clp-btn-primary"
                          onClick={handleNextStep}
                        >
                          Next <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* ═════════ STEP 5: TERMS & CONDITIONS ═════════ */}
                {activeStep === 'terms' && (
                  <section className="clp-section-card">
                    {/* Header 1: Payment Terms & Schedule */}
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Payment Terms &amp; Schedule</h2>
                          <p className="clp-section-desc">Select payment terms template and schedule portions</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        <div className="clp-form-group">
                          <label className="clp-label">Payment Terms Template</label>
                          <SearchableSelect
                            className="clp-input"
                            value={termsData.payment_terms_template}
                            onChange={(val) => {
                              handleTermsChange({ target: { name: 'payment_terms_template', value: val } });
                              if (val) applyPaymentTermsTemplate(val, paymentTermsTemplateList);
                            }}
                            options={paymentTermsTemplateList.map(pt => ({ value: pt.template_name || pt.name, label: pt.template_name || pt.name }))}
                            placeholder="Search Template..."
                            onCreateNew={() => {
                              navigate('/create-payment-terms-template', { state: { returnUrl: '/quotations/new' + (location.search || '') } });
                            }}
                            createNewText="+ Create a new Template"
                          />
                        </div>
                      </div>

                      <div style={{ marginTop: '10px' }}>
                        <PaymentScheduleTable
                          payment_schedule={paymentSchedules}
                          setPaymentSchedule={setPaymentSchedules}
                          paymentTermsList={paymentTermsList}
                        />
                      </div>
                    </div>

                    {/* Header 2: Terms & Conditions Details */}
                    <div
                      className="clp-section-header"
                      style={{ borderTop: '1px solid var(--clp-border-subtle)', borderRadius: 0 }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Terms &amp; Conditions Details</h2>
                          <p className="clp-section-desc">Commercial contract clauses and customer agreements</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <TermsandCondition
                        tcName={termsData.terms}
                        onTcNameChange={(val) => handleTermsChange({ target: { name: 'terms', value: val } })}
                        tcDetails={termsData.term_details}
                        onTcDetailsChange={(val) => handleTermsChange({ target: { name: 'term_details', value: val } })}
                        termsList={termsList}
                        isReadOnly={false}
                      />

                      <div className="clp-section-footer" style={{ marginTop: '20px' }}>
                        <button
                          type="button"
                          className="clp-btn clp-btn-ghost"
                          onClick={handlePrevStep}
                        >
                          <ChevronLeft size={14} /> Previous
                        </button>
                        <button
                          type="button"
                          className="clp-btn clp-btn-primary"
                          onClick={handleNextStep}
                        >
                          Next <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* ═════════ STEP 7: MORE INFO ═════════ */}
                {activeStep === 'more_info' && (
                  <section className="clp-section-card">
                    {/* Header 1: Lost Reasons & Competitors */}
                    <div className="clp-section-header">
                      <div className="clp-section-header-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            Lost Reasons &amp; Competitors
                          </h2>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        <div className="clp-form-group">
                          <label className="clp-label">Lost Reasons</label>
                          <textarea
                            name="lost_reasons"
                            className="clp-input"
                            style={{ height: '70px', padding: '8px 12px' }}
                            value={moreInfoData.lost_reasons}
                            onChange={handleMoreInfoChange}
                            rows={2}
                            placeholder=""
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">Competitors</label>
                          <textarea
                            name="competitors"
                            className="clp-input"
                            style={{ height: '70px', padding: '8px 12px' }}
                            value={moreInfoData.competitors}
                            onChange={handleMoreInfoChange}
                            rows={2}
                            placeholder=""
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">Status <span className="clp-required-star">*</span></label>
                          <input
                            type="text"
                            name="status"
                            value="Draft"
                            readOnly
                            className="clp-input"
                            style={{ background: 'var(--clp-card-subtle)', color: 'var(--clp-text-secondary)', fontWeight: 600 }}
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">Opportunity</label>
                          <SearchableSelect
                            className="clp-input"
                            value={moreInfoData.opportunity}
                            onChange={(val) => handleMoreInfoChange({ target: { name: 'opportunity', type: 'text', value: val } })}
                            options={opportunityList.map((opp) => ({
                              value: opp.id,
                              label: opp.series || opp.title || opp.name || String(opp.id)
                            }))}
                            placeholder="Search Opportunity..."
                          />
                        </div>
                      </div>
                    </div>

                    {/* Header 2: Additional Info */}
                    <div
                      className="clp-section-header"
                      style={{ borderTop: '1px solid var(--clp-border-subtle)', borderRadius: 0 }}
                    >
                      <div className="clp-section-header-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            Additional Info
                          </h2>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        <div className="clp-form-group">
                          <label className="clp-label">Territory</label>
                          <input
                            type="text"
                            name="territory"
                            className="clp-input"
                            value={moreInfoData.territory}
                            onChange={handleMoreInfoChange}
                            placeholder=""
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">Supplier Quotation</label>
                          <input
                            type="text"
                            name="supplier_quotation"
                            className="clp-input"
                            value={moreInfoData.supplier_quotation}
                            onChange={handleMoreInfoChange}
                            placeholder=""
                          />
                        </div>
                      </div>

                      {/* Step Navigation Footer inside card */}
                      <div className="clp-section-footer" style={{ marginTop: '20px' }}>
                        <button
                          type="button"
                          className="clp-btn clp-btn-ghost"
                          onClick={handlePrevStep}
                        >
                          <ChevronLeft size={14} /> Previous
                        </button>
                        <button
                          type="button"
                          className="primary-btn-3d clp-save-btn-compact clp-bottom-save-btn"
                          onClick={handleSubmit}
                        >
                          <div className="button-outer">
                            <div className="button-inner">
                              <span>
                                <Check size={14} strokeWidth={2.5} />
                                Save Quotation
                              </span>
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </section>
                )}

              </div>

            </div>

          </div>
        </main>
      </div>

      {/* Submodals preserved verbatim */}
      {showAccountModal && (
        <AccountModal
          onClose={() => setShowAccountModal(false)}
          onSuccess={() => {
            setShowAccountModal(false);
            fetchAccounts();
          }}
        />
      )}

      {/* Payment Term Modal */}
      {showPaymentTermModal && (
        <PaymentTermModal
          isOpen={showPaymentTermModal}
          onClose={() => setShowPaymentTermModal(false)}
          onSuccess={() => {
            setShowPaymentTermModal(false);
            fetchPaymentTerms(); // 👈 to update the list after creating a new one
          }}
        />
      )}

      {/* Payment Term (Table Row) Advanced Search Modal */}
      {showAdvancedPaymentTermSearch && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
              <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h6 className="modal-title fw-bold text-dark mb-0">Select Payment Term</h6>
                  <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedPaymentTermSearch(false)}>&times;</button>
                </div>
                <div className="modal-body p-3" style={{ padding: '24px' }}>
                  <input
                    type="text"
                    className="form-control form-control-sm mb-3"
                    placeholder="Search Payment Term..."
                    value={modalPaymentTermSearchTerm}
                    onChange={(e) => setModalPaymentTermSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '12px', border: '1px solid #dee2e6' }}
                  />
                  <div className="table-responsive border rounded-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <table className="table table-hover table-borderless align-middle mb-0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead className="table-light text-secondary" style={{ fontSize: '12px', background: '#f8fafc' }}>
                        <tr>
                          <th className="ps-3" style={{ padding: '12px', textAlign: 'left' }}>Term Name</th>
                          <th className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentTermsList
                          .filter(pt => (pt.term_name || pt.name || '').toLowerCase().includes(modalPaymentTermSearchTerm.toLowerCase()))
                          .map((pt) => {
                            const displayName = pt.term_name || pt.name;
                            return (
                              <tr key={pt.id} className="border-bottom" style={{ borderBottom: '1px solid #eee' }}>
                                <td className="ps-3" style={{ padding: '12px' }}>{displayName}</td>
                                <td className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>
                                  <button className="btn btn-sm btn-light border" style={{ padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', background: 'white', border: '1px solid #dee2e6' }} onClick={() => {

                                    handlePaymentScheduleChange(paymentSchedules.length - 1, 'payment_term', displayName);
                                    setShowAdvancedPaymentTermSearch(false);
                                    setModalPaymentTermSearchTerm('');
                                  }}>Select</button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}





      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Quotation"
          defaultSections={QUOTATION_DEFAULT_SECTIONS}
          onSave={() => {
            // handle refresh or success toast if needed
          }}
        />
      )}

    </>
  );
};

export default CreateQuotation;







