import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from 'react-router-dom';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  Eye,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { API_BASE_URL } from "../../config";

// Sub-modals
import CompanyCreateModal from "../company/CompanyCreateModal";
import PriceListModal from "../priceList/PriceListModal";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import TaxTemplateModal from "../tax/TaxTemplateModal";
import WarehouseModal from "../warehouse/WarehouseModal";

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

  .igc-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100005;
    backdrop-filter: blur(4px);
    animation: fadeIn 0.25s ease-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .igc-modal-container {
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

  /* Header (Matching ItemModal Standards) */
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

  /* Back Button (Exact from ItemModal / CreateEmployee) */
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

  /* 3D Primary Button (Exact from ItemModal / CreateEmployee) */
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

  .modal-body-wrapper {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: var(--clp-bg, #f8fafc);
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

  .dropdown-item {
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

  .dropdown-item:hover {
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

  .igc-sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100010;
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

  .section-number {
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
    display: inline-flex;
    align-items: center;
    justify-content: center;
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

  .helper-text {
    font-size: 11px !important;
    line-height: 1.35 !important;
    color: var(--clp-text-muted, #94a3b8);
    margin-top: 2px !important;
    font-weight: 400;
    font-family: inherit !important;
  }

  .cc-spinner {
    width: 13px;
    height: 13px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: #ffffff;
    animation: spin 0.8s linear infinite;
  }

  .adv-search-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100010;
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

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  /* Responsive Rules */
  @media (max-width: 1024px) {
    .clp-header, .modal-header { padding: 0 16px !important; }
    .modal-content-area { padding: 16px 16px 36px !important; }
    .two-col-grid { column-gap: 24px !important; }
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
      gap: 8px !important;
    }
    .clp-header-left {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-title-row {
      gap: 8px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      width: 90px !important;
      min-width: 90px !important;
      height: 28px !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10.5px !important;
      padding-left: 18px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 20px !important;
      height: 20px !important;
    }
    .clp-title, .modal-header h2 {
      font-size: 13px !important;
      max-width: 130px !important;
    }
    .two-col-grid {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
    }
    .modal-content-area {
      padding: 12px 10px 32px !important;
    }
  }

  /* ═════════════════════════════════════════════════════════
     EXPLICIT DARK THEME OVERRIDES (Exact from ItemModal)
     ═════════════════════════════════════════════════════════ */
  html[data-theme="dark"] .igc-modal-overlay,
  [data-theme="dark"] .igc-modal-overlay,
  html[data-theme="dark"] .igc-sub-modal-overlay,
  [data-theme="dark"] .igc-sub-modal-overlay,
  html[data-theme="dark"] .adv-search-overlay,
  [data-theme="dark"] .adv-search-overlay {
    background: rgba(0, 0, 0, 0.75);
  }

  html[data-theme="dark"] .igc-modal-container,
  [data-theme="dark"] .igc-modal-container {
    background: #0B1118 !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .modal-header,
  [data-theme="dark"] .modal-header,
  html[data-theme="dark"] .clp-header,
  [data-theme="dark"] .clp-header {
    background: #0D141D !important;
    border-bottom: 1px solid #263445 !important;
  }

  html[data-theme="dark"] .modal-header h2,
  [data-theme="dark"] .modal-header h2,
  html[data-theme="dark"] .clp-title,
  [data-theme="dark"] .clp-title {
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .modal-body-wrapper,
  [data-theme="dark"] .modal-body-wrapper,
  html[data-theme="dark"] .modal-content-area,
  [data-theme="dark"] .modal-content-area {
    background: #0B1118 !important;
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

  html[data-theme="dark"] .form-group label,
  [data-theme="dark"] .form-group label {
    color: #94A3B8 !important;
  }

  html[data-theme="dark"] .form-group input,
  html[data-theme="dark"] .form-group select,
  html[data-theme="dark"] .form-group .searchable-input,
  html[data-theme="dark"] .form-group textarea,
  [data-theme="dark"] .form-group input,
  [data-theme="dark"] .form-group select,
  [data-theme="dark"] .form-group .searchable-input,
  [data-theme="dark"] .form-group textarea {
    background: #0D151F !important;
    border: 1px solid #2A3B4E !important;
    color: #F1F5F9 !important;
  }

  html[data-theme="dark"] .form-group input:focus,
  html[data-theme="dark"] .form-group select:focus,
  html[data-theme="dark"] .form-group .searchable-input:focus,
  html[data-theme="dark"] .form-group textarea:focus,
  [data-theme="dark"] .form-group input:focus,
  [data-theme="dark"] .form-group select:focus,
  [data-theme="dark"] .form-group .searchable-input:focus,
  [data-theme="dark"] .form-group textarea:focus {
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

  html[data-theme="dark"] .checkbox-wrapper,
  [data-theme="dark"] .checkbox-wrapper {
    color: #F1F5F9 !important;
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
    background: #0D151F !important;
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

  html[data-theme="dark"] .modal-footer,
  [data-theme="dark"] .modal-footer {
    background: #0D141D !important;
    border-top: 1px solid #263445 !important;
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
    background: #0D151F !important;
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

  html[data-theme="dark"] .adv-search-empty,
  [data-theme="dark"] .adv-search-empty {
    color: #64748B !important;
  }
`;

const INITIAL_FORM = {
  name: "",
  description: "",
  parent_group_id: "",
  is_group: false,
  is_active: true,
  defaults: [],
  taxes: []
};

// SearchableSelect component (Exact replica of ItemModal SearchableSelect with portal dropdown)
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
    if (!opt && opt !== 0) return false;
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
      <div ref={wrapperRef} style={{ display: "flex", gap: "6px", alignItems: "center", width: "100%" }}>
        <div className="searchable-wrapper" style={{ flex: 1, position: 'relative', width: "100%" }}>
          <input
            ref={inputRef}
            type="text"
            className="searchable-input"
            value={isOpen ? searchTerm : (value || searchTerm)}
            onMouseDown={() => {
              if (!loading) {
                setSearchTerm('');
                updateDropdownPosition();
                setIsOpen(true);
              }
            }}
            onClick={() => {
              if (!loading) {
                setSearchTerm('');
                setIsOpen(true);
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
                border: '1px solid var(--clp-border, #e2e8f0)',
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

              {(onCreateNew || onAdvancedSearch) && (
                <div style={{ borderTop: '1px solid var(--clp-border-subtle, #e2e8f0)', margin: '2px 0 0 0' }}>
                  {onCreateNew && (
                    <div
                      className="dropdown-item"
                      style={{ color: "var(--clp-primary, #2563eb)", fontWeight: 600, textAlign: 'left', alignItems: 'flex-start', width: '100%', boxSizing: 'border-box' }}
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
                      style={{ color: "var(--clp-primary, #2563eb)", fontWeight: 600, textAlign: 'left', alignItems: 'flex-start', width: '100%', boxSizing: 'border-box' }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onAdvancedSearch();
                        setIsOpen(false);
                      }}
                    >
                      🔍 Advanced Search
                    </div>
                  )}
                </div>
              )}
            </div>,
            document.body
          )}
        </div>

        {canNavigate && onNavigateToDetail && value && (
          <button
            type="button"
            onClick={onNavigateToDetail}
            style={{
              height: "28px",
              width: "28px",
              minWidth: "28px",
              padding: 0,
              border: "1px solid var(--clp-border, #cbd5e1)",
              borderRadius: "6px",
              background: "var(--clp-card-bg, #ffffff)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              color: "var(--clp-text-muted, #64748b)"
            }}
            title={`View ${value} details`}
          >
            <Eye size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

// AdvancedSearchModal Component (Exact replica of ItemModal)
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
          <button className="adv-search-close" onClick={onClose}>✕</button>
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
                  <span>{opt}</span>
                  <span style={{ color: 'var(--clp-primary, #2563eb)' }}>✕</span>
                </div>
              ))
            ) : (
              <div className="adv-search-empty">
                <div>No results found</div>
              </div>
            )}
          </div>
          <div className="adv-search-footer">
            <button type="button" onClick={onClose} className="clp-btn clp-btn-ghost">Cancel</button>
            <button type="button" onClick={onClose} className="clp-btn btn-primary">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// CollapsibleSection Component (Styled with ItemModal Form Section Card tokens)
function CollapsibleSection({ number, title, children, defaultExpanded = true }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="form-section-card">
      <div
        className="section-title-wrapper"
        onClick={() => setExpanded(!expanded)}
        style={{ cursor: "pointer", userSelect: "none", display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div className="section-number">{number}</div>
          <div className="clp-section-title-wrap">
            <h3 className="clp-section-title">{title}</h3>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", color: "var(--clp-text-muted, #64748b)" }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>
      {expanded && (
        <div className="section-body-content">
          {children}
        </div>
      )}
    </div>
  );
}

export { modalCss, INITIAL_FORM, SearchableSelect, AdvancedSearchModal, CollapsibleSection };

export default function ItemGroupCreate({ isOpen, onClose, onSuccess, initialData, isEditing, navigate: propNavigate }) {
  const nav = useNavigate();
  const navigate = propNavigate || nav;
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
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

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

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  // Helper functions
  const getGroupName = (id) => {
    if (!id) return "";
    const found = groupsData.find(g => g.id === id);
    return found?.name || id;
  };

  const getCompanyName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && companies.includes(id)) return id;
    const found = companiesData.find(c => c.id === id || c.company_name === id);
    return found?.company_name || id;
  };

  const getWarehouseName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && warehouses.includes(id)) return id;
    const found = warehousesData.find(w => w.id === id || w.warehouse_name === id);
    return found?.warehouse_name || id;
  };

  const getPriceListName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && priceLists.includes(id)) return id;
    const found = priceListsData.find(pl => pl.id === id || pl.price_list_name === id);
    return found?.price_list_name || id;
  };

  const getTaxTemplateName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && taxTemplates.includes(id)) return id;
    const found = taxTemplatesData.find(t => t.id === id || t.name === id);
    return found?.name || id;
  };

  const getTaxCategoryName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && taxCategories.includes(id)) return id;
    const found = taxCategoriesData.find(tc => tc.id === id || (tc.title || tc.name) === id);
    return found?.title || found?.tax_category_name || found?.name || id;
  };

  // Save modal state for navigation
  const saveModalState = () => {
    const dataToSave = {
      ...formData,
      defaults: formData.defaults.map(d => ({
        ...d,
        company_id: getCompanyName(d.company_id),
        warehouse_id: getWarehouseName(d.warehouse_id),
        price_list_id: getPriceListName(d.price_list_id)
      })),
      taxes: formData.taxes.map(t => ({
        ...t,
        item_tax_template_id: getTaxTemplateName(t.item_tax_template_id),
        tax_category: getTaxCategoryName(t.tax_category)
      }))
    };
    sessionStorage.setItem('itemGroupModalFormData', JSON.stringify(dataToSave));
    sessionStorage.setItem('itemGroupModalIsOpen', 'true');
    sessionStorage.setItem('navigatingFromItemGroupModal', 'true');
  };

  // Sync IDs when data is loaded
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

      if (JSON.stringify(syncedDefaults) !== JSON.stringify(formData.defaults) ||
        JSON.stringify(syncedTaxes) !== JSON.stringify(formData.taxes)) {
        setFormData(prev => ({
          ...prev,
          defaults: syncedDefaults,
          taxes: syncedTaxes
        }));
      }
    }
  }, [groupsData, companiesData, warehousesData, priceListsData, taxTemplatesData, taxCategoriesData, isDataLoaded]);

  useEffect(() => {
    if (isOpen) {
      const navigatingBack = sessionStorage.getItem('navigatingFromItemGroupModal') === 'true';
      const savedFormData = sessionStorage.getItem('itemGroupModalFormData');

      if (navigatingBack && savedFormData) {
        try {
          const parsedData = JSON.parse(savedFormData);
          const newTaxTemplate = sessionStorage.getItem('newlyCreatedItemTaxTemplate');
          const newTaxRowIdxStr = sessionStorage.getItem('newlyCreatedItemTaxTemplateRowIndex');
          if (newTaxTemplate && Array.isArray(parsedData.taxes)) {
            const rowIdx = newTaxRowIdxStr !== null ? parseInt(newTaxRowIdxStr, 10) : 0;
            if (!isNaN(rowIdx) && parsedData.taxes[rowIdx]) {
              parsedData.taxes[rowIdx].item_tax_template_id = newTaxTemplate;
            }
          }
          const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
          const newTaxCatRowIdxStr = sessionStorage.getItem('newlyCreatedItemGroupTaxCategoryRowIndex');
          if (newTaxCategory && Array.isArray(parsedData.taxes)) {
            const rowIdx = newTaxCatRowIdxStr !== null ? parseInt(newTaxCatRowIdxStr, 10) : 0;
            if (!isNaN(rowIdx) && parsedData.taxes[rowIdx]) {
              parsedData.taxes[rowIdx].tax_category = newTaxCategory;
            }
          }
          const newCompany = sessionStorage.getItem('newlyCreatedCompany');
          const newCompanyRowIdxStr = sessionStorage.getItem('newlyCreatedItemGroupCompanyRowIndex');
          if (newCompany && Array.isArray(parsedData.defaults)) {
            const rowIdx = newCompanyRowIdxStr !== null ? parseInt(newCompanyRowIdxStr, 10) : 0;
            if (!isNaN(rowIdx) && parsedData.defaults[rowIdx]) {
              parsedData.defaults[rowIdx].company_id = newCompany;
            }
          }
          const newWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
          const newWarehouseRowIdxStr = sessionStorage.getItem('newlyCreatedItemGroupWarehouseRowIndex');
          if (newWarehouse) {
            if (!Array.isArray(parsedData.defaults) || parsedData.defaults.length === 0) {
              parsedData.defaults = [{ company_id: "", warehouse_id: "", price_list_id: "" }];
            }
            const rowIdx = newWarehouseRowIdxStr !== null ? parseInt(newWarehouseRowIdxStr, 10) : 0;
            if (!isNaN(rowIdx) && parsedData.defaults[rowIdx]) {
              parsedData.defaults[rowIdx].warehouse_id = newWarehouse;
            }
          }
          const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
          const newPriceListRowIdxStr = sessionStorage.getItem('newlyCreatedItemGroupPriceListRowIndex');
          if (newPriceList) {
            if (!Array.isArray(parsedData.defaults) || parsedData.defaults.length === 0) {
              parsedData.defaults = [{ company_id: "", warehouse_id: "", price_list_id: "" }];
            }
            const rowIdx = newPriceListRowIdxStr !== null ? parseInt(newPriceListRowIdxStr, 10) : 0;
            if (!isNaN(rowIdx) && parsedData.defaults[rowIdx]) {
              parsedData.defaults[rowIdx].price_list_id = newPriceList;
            }
          }
          setFormData(parsedData);
          setTimeout(() => {
            sessionStorage.removeItem('newlyCreatedItemTaxTemplate');
            sessionStorage.removeItem('newlyCreatedItemTaxTemplateRowIndex');
            sessionStorage.removeItem('newlyCreatedTaxCategory');
            sessionStorage.removeItem('newlyCreatedItemGroupTaxCategoryRowIndex');
            sessionStorage.removeItem('newlyCreatedCompany');
            sessionStorage.removeItem('newlyCreatedItemGroupCompanyRowIndex');
            sessionStorage.removeItem('newlyCreatedWarehouse');
            sessionStorage.removeItem('newlyCreatedItemGroupWarehouseRowIndex');
            sessionStorage.removeItem('newlyCreatedPriceList');
            sessionStorage.removeItem('newlyCreatedItemGroupPriceListRowIndex');
            sessionStorage.removeItem('navigatingFromItemGroupModal');
            sessionStorage.removeItem('itemGroupModalFormData');
            sessionStorage.removeItem('itemGroupModalIsOpen');
          }, 1000);

          fetchData();
        } catch (err) {
          console.error("Error restoring form data:", err);
        }
      } else {
        if (initialData && isEditing) {
          setFormData({
            name: initialData.name || "",
            description: initialData.description || "",
            parent_group_id: initialData.parent_group_id || "",
            is_group: initialData.is_group || false,
            is_active: initialData.is_active !== false,
            defaults: initialData.defaults?.length ? initialData.defaults : [],
            taxes: initialData.taxes?.length ? initialData.taxes : []
          });
        } else {
          setFormData(INITIAL_FORM);
        }
        fetchData();
      }
    }
  }, [isOpen, initialData, isEditing]);

  const fetchData = async () => {
    setLoading(true);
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
        const names = data.map(c => c.company_name);
        setCompanies(names);
        if (names.length === 1 && names[0]) {
          setFormData(prev => ({
            ...prev,
            defaults: (prev.defaults || []).map(row => row.company ? row : { ...row, company: names[0] })
          }));
        }
      }
      if (warehousesRes.ok) {
        const data = await warehousesRes.json();
        setWarehousesData(data);
        setWarehouses(data.map(w => w.warehouse_name));
        const pendingWh = sessionStorage.getItem('newlyCreatedWarehouse');
        const pendingWhIdxStr = sessionStorage.getItem('newlyCreatedItemGroupWarehouseRowIndex');
        if (pendingWh) {
          const matched = data.find(w => w.warehouse_name === pendingWh || w.name === pendingWh || w.id === pendingWh);
          const rowIdx = pendingWhIdxStr !== null ? parseInt(pendingWhIdxStr, 10) : 0;
          if (!isNaN(rowIdx)) {
            setFormData(prev => {
              const updatedDefaults = Array.isArray(prev.defaults) && prev.defaults.length > 0
                ? [...prev.defaults]
                : [{ company_id: "", warehouse_id: "", price_list_id: "" }];
              if (updatedDefaults[rowIdx]) {
                updatedDefaults[rowIdx] = {
                  ...updatedDefaults[rowIdx],
                  warehouse_id: matched ? matched.id : pendingWh
                };
              }
              return { ...prev, defaults: updatedDefaults };
            });
          }
        }
      }
      if (priceListsRes.ok) {
        const data = await priceListsRes.json();
        setPriceListsData(data);
        setPriceLists(data.map(pl => pl.price_list_name));
        const pendingPl = sessionStorage.getItem('newlyCreatedPriceList');
        const pendingPlIdxStr = sessionStorage.getItem('newlyCreatedItemGroupPriceListRowIndex');
        if (pendingPl) {
          const matched = data.find(pl => pl.price_list_name === pendingPl || pl.name === pendingPl || pl.id === pendingPl);
          const rowIdx = pendingPlIdxStr !== null ? parseInt(pendingPlIdxStr, 10) : 0;
          if (!isNaN(rowIdx)) {
            setFormData(prev => {
              const updatedDefaults = Array.isArray(prev.defaults) && prev.defaults.length > 0
                ? [...prev.defaults]
                : [{ company_id: "", warehouse_id: "", price_list_id: "" }];
              if (updatedDefaults[rowIdx]) {
                updatedDefaults[rowIdx] = {
                  ...updatedDefaults[rowIdx],
                  price_list_id: matched ? matched.id : pendingPl
                };
              }
              return { ...prev, defaults: updatedDefaults };
            });
          }
        }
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
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Refresh functions
  const refreshCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompaniesData(data);
        const names = data.map(c => c.company_name);
        setCompanies(names);
        if (names.length === 1 && names[0]) {
          setFormData(prev => ({
            ...prev,
            defaults: (prev.defaults || []).map(row => row.company ? row : { ...row, company: names[0] })
          }));
        }
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshWarehouses = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/warehouses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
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
      const res = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { Authorization: `Bearer ${token}` }
      });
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
      const res = await fetch(`${API_BASE_URL}/tax-templates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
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
      const res = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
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
    const defaultCompanyId = companiesData.length === 1 ? (companiesData[0]?.id || "") : "";
    const defaultCompanyName = companies.length === 1 ? (companies[0] || "") : "";
    setFormData(prev => ({
      ...prev,
      defaults: [...prev.defaults, { company_id: defaultCompanyId, company: defaultCompanyName, warehouse_id: "", price_list_id: "" }]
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

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (saving) return;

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

    const resolvedTaxes = formData.taxes.map(t => {
      const resolvedTaxCategory = getTaxCategoryName(t.tax_category);
      return {
        ...t,
        item_tax_template_id: taxTemplatesData.find(tm => tm.name === t.item_tax_template_id || tm.id === t.item_tax_template_id)?.id || t.item_tax_template_id,
        tax_category: resolvedTaxCategory ? String(resolvedTaxCategory) : "",
      };
    });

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
      const url = isEditing
        ? `${API_BASE_URL}/items/groups/${initialData.id}`
        : `${API_BASE_URL}/items/groups/`;
      const method = isEditing ? 'PUT' : 'POST';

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
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const result = await response.json();

        sessionStorage.removeItem('itemGroupModalFormData');
        sessionStorage.removeItem('navigatingFromItemGroupModal');
        sessionStorage.removeItem('itemGroupModalIsOpen');

        alert(isEditing ? "Item group updated successfully!" : "Item group created successfully!");
        onSuccess && onSuccess(result);
        onClose();
      } else {
        const err = await response.json();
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

  if (!isOpen) return null;

  return createPortal(
    <>
      <style>{modalCss}</style>

      <div className="igc-modal-overlay" onClick={onClose}>
        <div className="igc-modal-container clp-page" onClick={e => e.stopPropagation()}>
          {/* HEADER (Matching ItemModal standards) */}
          <div className="clp-header">
            <div className="clp-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={onClose}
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
                    {isEditing ? `Edit ${getDoctypeAlias('Item Group') || 'Item Group'}` : `New ${getDoctypeAlias('Item Group') || 'Item Group'}`}
                  </h1>
                  <span className="clp-status-pill">
                    <span className="clp-status-dot" />
                    {isEditing ? "Editing" : "Not Saved"}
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
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} strokeWidth={2.5} />
                          <span>{isEditing ? "Update Group" : "Save Group"}</span>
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
                          options={groups}
                          value={getGroupName(formData.parent_group_id)}
                          onChange={(val) => {
                            const found = groupsData.find(g => g.name === val);
                            handleChange("parent_group_id", found?.id || val);
                          }}
                          placeholder="Select parent group..."
                          entityName="Item Group"
                          onAdvancedSearch={() => {
                            setAdvSearchOptions(groups);
                            setActiveAdvSearch("parent_group");
                          }}
                          canNavigate={true}
                          onNavigateToDetail={() => {
                            if (formData.parent_group_id && groupsData.length > 0) {
                              const found = groupsData.find(g => g.id === formData.parent_group_id);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/items/groups/${found.id}`);
                              }
                            }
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
                                      saveModalState();
                                      sessionStorage.setItem('newlyCreatedItemGroupCompanyRowIndex', String(index));
                                      navigate('/companies/new', {
                                        state: {
                                          returnUrl: window.location.pathname + (window.location.search || '')
                                        }
                                      });
                                    }}
                                    onAdvancedSearch={() => {
                                      setAdvSearchOptions(companies);
                                      setActiveAdvSearch("company");
                                    }}
                                    canNavigate={true}
                                    onNavigateToDetail={() => {
                                      if (defaultRow.company_id) {
                                        saveModalState();
                                        navigate(`/companies/${defaultRow.company_id}`);
                                      }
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
                                      saveModalState();
                                      sessionStorage.setItem('newlyCreatedItemGroupWarehouseRowIndex', String(index));
                                      navigate('/warehouses/new', {
                                        state: {
                                          returnUrl: window.location.pathname + (window.location.search || '')
                                        }
                                      });
                                    }}
                                    onAdvancedSearch={() => {
                                      setAdvSearchOptions(warehouses);
                                      setActiveAdvSearch("warehouse");
                                    }}
                                    canNavigate={true}
                                    onNavigateToDetail={() => {
                                      if (defaultRow.warehouse_id) {
                                        saveModalState();
                                        navigate(`/warehouses/${defaultRow.warehouse_id}`);
                                      }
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
                                      saveModalState();
                                      sessionStorage.setItem('newlyCreatedItemGroupPriceListRowIndex', String(index));
                                      navigate('/price-lists/new', {
                                        state: {
                                          returnUrl: window.location.pathname + (window.location.search || '')
                                        }
                                      });
                                    }}
                                    onAdvancedSearch={() => {
                                      setAdvSearchOptions(priceLists);
                                      setActiveAdvSearch("price_list");
                                    }}
                                    canNavigate={true}
                                    onNavigateToDetail={() => {
                                      if (defaultRow.price_list_id) {
                                        saveModalState();
                                        navigate(`/price-lists/${defaultRow.price_list_id}`);
                                      }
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
                                      saveModalState();
                                      navigate('/tax-templates/new', {
                                        state: {
                                          returnUrl: window.location.pathname + (window.location.search || ''),
                                          rowIndex: index
                                        }
                                      });
                                    }}
                                    onAdvancedSearch={() => {
                                      setAdvSearchOptions(taxTemplates);
                                      setActiveAdvSearch("tax_template");
                                    }}
                                    canNavigate={true}
                                    onNavigateToDetail={() => {
                                      if (taxRow.item_tax_template_id) {
                                        saveModalState();
                                        navigate(`/tax-templates/${taxRow.item_tax_template_id}`);
                                      }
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
                                      saveModalState();
                                      sessionStorage.setItem('newlyCreatedItemGroupTaxCategoryRowIndex', String(index));
                                      navigate('/create-tax-category', {
                                        state: {
                                          returnUrl: window.location.pathname + (window.location.search || '')
                                        }
                                      });
                                    }}
                                    onAdvancedSearch={() => {
                                      setAdvSearchOptions(taxCategories);
                                      setActiveAdvSearch("tax_category");
                                    }}
                                    canNavigate={true}
                                    onNavigateToDetail={() => {
                                      if (taxRow.tax_category) {
                                        saveModalState();
                                        navigate(`/tax-categories/${taxRow.tax_category}`);
                                      }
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
      </div>

      {/* Sub-modals */}
      {showCreateCompanyModal && (
        <div className="igc-sub-modal-overlay" onClick={() => setShowCreateCompanyModal(false)}>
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
        <div className="igc-sub-modal-overlay" onClick={() => setShowCreateWarehouseModal(false)}>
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
        <div className="igc-sub-modal-overlay" onClick={() => setShowCreateTaxTemplateModal(false)}>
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

      {/* Advanced Search Modal */}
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
    </>,
    document.body
  );
}