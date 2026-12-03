import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Building2,
  User,
  Eye,
  MoreHorizontal,
  MoreVertical,
  RotateCcw,
  Trash2,
  FileSpreadsheet,
  Plus
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomerModal from "./CustomerModal";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@500;600&display=swap');

/* ==========================================================================
   Customer List Page Styles (KyleCRM Design System - Pick List UI Pattern)
   ========================================================================== */

/* Main Containers */
.customer-list-page.app-container {
  display: flex;
  flex: 1;
  min-height: 0;
  height: calc(100vh - 72px);
  max-height: calc(100vh - 72px);
  background: #0b0e17;
  color: #f8fafc;
  overflow: hidden;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.customer-list-page .main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #0b0e17;
  padding: 20px 24px;
  gap: 14px;
  min-width: 0;
  height: 100%;
  box-sizing: border-box;
}

/* Light Theme Support */
html[data-theme="light"] .customer-list-page.app-container,
[data-theme="light"] .customer-list-page.app-container,
html[data-theme="light"] .customer-list-page .main-content,
[data-theme="light"] .customer-list-page .main-content {
  background: #f4f5fa;
  color: #0f172a;
}

/* Page Header - Exactly like Pick List */
.customer-list-page .page-action-bar {
  display: flex !important;
  justify-content: space-between !important;
  align-items: flex-end !important;
  background: transparent !important;
  padding: 0 !important;
  min-height: 48px !important;
  width: 100% !important;
  flex-direction: row !important;
}

.customer-list-page .header-titles {
  display: flex !important;
  flex-direction: column !important;
  gap: 2px !important;
  align-items: flex-start !important;
  text-align: left !important;
}

.customer-list-page .page-subtitle,
.customer-list-page .page-breadcrumb {
  font-size: 13px !important;
  color: #94a3b8 !important;
  font-weight: 500 !important;
  text-align: left !important;
  margin: 0 !important;
}

html[data-theme="light"] .customer-list-page .page-subtitle,
[data-theme="light"] .customer-list-page .page-subtitle,
html[data-theme="light"] .customer-list-page .page-breadcrumb,
[data-theme="light"] .customer-list-page .page-breadcrumb {
  color: #64748b !important;
}

.customer-list-page .page-title {
  font-family: 'Sora', sans-serif !important;
  font-size: 26px !important;
  font-weight: 800 !important;
  color: #ffffff !important;
  letter-spacing: -0.02em !important;
  margin: 0 !important;
  line-height: 1.15 !important;
  text-align: left !important;
}

html[data-theme="light"] .customer-list-page .page-title,
[data-theme="light"] .customer-list-page .page-title {
  color: #0f172a !important;
}

.customer-list-page .action-group {
  display: flex !important;
  gap: 6px !important;
  align-items: center !important;
  width: auto !important;
  flex-direction: row !important;
}

/* Action Icon Buttons */
.customer-list-page .icon-btn {
  width: 26px;
  height: 26px;
  background: #151b2b;
  border: 1px solid #263044;
  cursor: pointer;
  color: #94a3b8;
  padding: 0;
  border-radius: 6px;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex-shrink: 0;
}

.customer-list-page .icon-btn:hover {
  background: #1e293b;
  color: #ffffff;
  border-color: #3b4d6e;
}

html[data-theme="light"] .customer-list-page .icon-btn,
[data-theme="light"] .customer-list-page .icon-btn {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #64748b;
}

html[data-theme="light"] .customer-list-page .icon-btn:hover,
[data-theme="light"] .customer-list-page .icon-btn:hover {
  background: #f8fafc;
  color: #0f172a;
  border-color: #94a3b8;
}

/* View Selector Dropdown */
.customer-list-page .view-dropdown {
  height: 26px;
  background: #151b2b;
  border: 1px solid #263044;
  border-radius: 6px;
  padding: 0 8px;
  font-size: 11px;
  font-weight: 600;
  color: #f8fafc;
  cursor: pointer;
  outline: none;
  transition: all 0.2s;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
}

.customer-list-page .view-dropdown:hover {
  border-color: #d946ef;
  background: #1a2236;
}

.customer-list-page .view-dropdown option {
  background: #131827;
  color: #ffffff;
}

html[data-theme="light"] .customer-list-page .view-dropdown,
[data-theme="light"] .customer-list-page .view-dropdown {
  background: #ffffff !important;
  border-color: #cbd5e1 !important;
  color: #334155 !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
}

html[data-theme="light"] .customer-list-page .view-dropdown:hover,
[data-theme="light"] .customer-list-page .view-dropdown:hover {
  background: #f8fafc !important;
  border-color: #d946ef !important;
}

html[data-theme="light"] .customer-list-page .view-dropdown option,
[data-theme="light"] .customer-list-page .view-dropdown option {
  background: #ffffff !important;
  color: #0f172a !important;
}

/* Signature 3D Primary Button */
.customer-list-page .primary-btn-3d {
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

.customer-list-page .primary-btn-3d::after {
  content: "";
  position: absolute;
  z-index: 0;
  width: calc(100% + 0.3em);
  height: calc(100% + 0.3em);
  top: -0.15em;
  left: -0.15em;
  border-radius: inherit;
  background: linear-gradient(
    -135deg,
    rgba(5, 5, 5, 0.5),
    transparent 20%,
    transparent 100%
  );
  filter: blur(0.0125em);
  opacity: 0.25;
  mix-blend-mode: multiply;
}

.customer-list-page .primary-btn-3d .button-outer {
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

.customer-list-page .primary-btn-3d:hover .button-outer {
  box-shadow:
    0 0 0 0 rgba(5, 5, 5, 1),
    0 0 0 0 rgba(5, 5, 5, 0.5),
    0 0 0 0 rgba(5, 5, 5, 0.25);
}

.customer-list-page .primary-btn-3d .button-inner {
  --inset: 0.035em;
  position: relative;
  z-index: 1;
  border-radius: inherit;
  padding: 0 10px !important;
  height: 26px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-sizing: border-box !important;
  white-space: nowrap !important;
  background-image: linear-gradient(
    135deg,
    #1e293b,
    #0f172a
  );
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition:
    box-shadow 300ms ease,
    clip-path 250ms ease,
    background-image 250ms ease,
    transform 250ms ease;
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

.customer-list-page .primary-btn-3d:hover .button-inner {
  clip-path: inset(
    clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
      clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em
  );
}

.customer-list-page .primary-btn-3d .button-inner span {
  position: relative;
  z-index: 4;
  font-family: "Inter", sans-serif;
  letter-spacing: -0.02em;
  font-weight: 700;
  font-size: 11px !important;
  color: #ffffff;
  display: flex;
  align-items: center;
  gap: 4px !important;
  white-space: nowrap !important;
  word-break: keep-all !important;
  flex-shrink: 0 !important;
  transition: transform 250ms ease;
  will-change: transform;
  text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
  user-select: none;
}

.customer-list-page .primary-btn-3d:hover .button-inner span,
.customer-list-page .primary-btn-3d:active .button-inner span {
  transform: scale(0.975);
}

html[data-theme="light"] .customer-list-page .primary-btn-3d:hover .button-outer,
[data-theme="light"] .customer-list-page .primary-btn-3d:hover .button-outer {
  box-shadow:
    0 0 0 0 rgba(30, 58, 138, 0.6),
    0 0 0 0 rgba(30, 58, 138, 0.4),
    0 0 0 0 rgba(37, 99, 235, 0.25) !important;
}

html[data-theme="light"] .customer-list-page .primary-btn-3d .button-inner,
[data-theme="light"] .customer-list-page .primary-btn-3d .button-inner {
  height: 26px !important;
  padding: 0 10px !important;
  background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.45) !important;
  box-shadow:
    0 1px 4px rgba(37, 99, 235, 0.3),
    inset 0 1px 1px rgba(255, 255, 255, 0.5),
    inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
}

html[data-theme="light"] .customer-list-page .primary-btn-3d .button-inner span,
[data-theme="light"] .customer-list-page .primary-btn-3d .button-inner span {
  font-size: 11px !important;
  gap: 4px !important;
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
  font-weight: 700 !important;
}

/* Bulk Delete Button */
.customer-list-page .bulk-delete-btn {
  background-color: #e3242b;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0 10px;
  height: 26px;
  font-weight: 500;
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.customer-list-page .bulk-delete-btn:hover {
  background-color: rgba(227, 36, 43, 0.85);
  transform: scale(0.98);
}

/* Checkbox Styles */
.customer-list-page .row-checkbox {
  appearance: none;
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  background-color: #151b28;
  border: 1.5px solid #2d3748;
  border-radius: 4px;
  cursor: pointer;
  vertical-align: middle;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.15s ease;
  margin: 0;
}

.customer-list-page .row-checkbox:hover {
  border-color: #2563eb;
  background-color: #1e2638;
}

.customer-list-page .row-checkbox:checked {
  background-color: #2563eb;
  border-color: #2563eb;
}

.customer-list-page .row-checkbox:checked::after {
  content: '';
  display: block;
  width: 4px;
  height: 8px;
  border: solid #ffffff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  position: absolute;
  top: 1px;
  left: 4.5px;
}

.customer-list-page .row-checkbox:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
}

html[data-theme="light"] .customer-list-page .row-checkbox,
[data-theme="light"] .customer-list-page .row-checkbox {
  background-color: #ffffff;
  border-color: #cbd5e1;
}

html[data-theme="light"] .customer-list-page .row-checkbox:hover,
[data-theme="light"] .customer-list-page .row-checkbox:hover {
  background-color: #f8fafc;
  border-color: #2563eb;
}

html[data-theme="light"] .customer-list-page .row-checkbox:checked,
[data-theme="light"] .customer-list-page .row-checkbox:checked {
  background-color: #2563eb;
  border-color: #2563eb;
}

.customer-list-page .data-table th.col-checkbox,
.customer-list-page .data-table td.col-checkbox {
  width: 44px !important;
  min-width: 44px !important;
  max-width: 44px !important;
  padding: 0 !important;
  text-align: center !important;
  vertical-align: middle !important;
  overflow: visible !important;
  text-overflow: clip !important;
  white-space: nowrap !important;
}

.customer-list-page .col-checkbox .row-checkbox {
  display: inline-block;
  vertical-align: middle;
  margin: 0 auto;
}

/* Filter Bar & Inputs */
.customer-list-page .filter-bar {
  background: #151d27;
  border: 1px solid #1e2638;
  border-radius: 12px;
  padding: 8px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: nowrap;
  gap: 10px;
  min-height: 52px;
}

[data-theme="light"] .customer-list-page .filter-bar,
html[data-theme="light"] .customer-list-page .filter-bar,
body[data-theme="light"] .customer-list-page .filter-bar {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
}

.customer-list-page .filter-group-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
  flex: 1;
  min-width: 0;
}

.customer-list-page .filter-group-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  margin-left: auto;
}

.customer-list-page .filter-input {
  height: 36px;
  border: 1px solid #263044;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  background: #0b0e17;
  color: #f8fafc;
  outline: none;
  transition: all 0.2s;
  box-sizing: border-box;
  padding: 0 12px;
}

[data-theme="light"] .customer-list-page .filter-input,
html[data-theme="light"] .customer-list-page .filter-input {
  background: #ffffff;
  color: #0f172a;
  border-color: #cbd5e1;
}

.customer-list-page .filter-input::placeholder {
  color: #64748b;
}

/* Violet focus for text inputs */
.customer-list-page .filter-input:focus, 
.customer-list-page .filter-input:focus-visible { 
  border-color: #d946ef !important; 
  box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important; 
  outline: none;
}

[data-theme="light"] .customer-list-page .filter-input:focus,
[data-theme="light"] .customer-list-page .filter-input:focus-visible,
html[data-theme="light"] .customer-list-page .filter-input:focus,
html[data-theme="light"] .customer-list-page .filter-input:focus-visible {
  border-color: #d946ef !important;
  box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
  outline: none;
}

.customer-list-page .filter-input.id {
  width: 120px;
  flex-shrink: 0;
}

.customer-list-page .filter-input.name {
  width: 170px;
  flex-shrink: 0;
}

/* Custom Floating Dropdown Styles */
.customer-list-page .status-dropdown-trigger { 
  width: 100%; 
  height: 36px; 
  padding: 0 12px; 
  border: 1px solid #263044; 
  border-radius: 8px; 
  font-size: 13px; 
  background: #0b0e17; 
  display: flex; 
  align-items: center; 
  justify-content: space-between; 
  cursor: pointer; 
  box-sizing: border-box; 
  transition: border-color 0.2s, box-shadow 0.2s; 
  user-select: none;
}

.customer-list-page .status-dropdown-trigger:hover {
  border-color: #3b4d6e;
}

.customer-list-page .status-dropdown-trigger.open { 
  border-color: #d946ef !important; 
  box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
  background: #0b0e17 !important; 
  outline: none;
}

.customer-list-page .status-dropdown-trigger svg { 
  color: #94a3b8; 
  flex-shrink: 0; 
  margin-left: 6px; 
  transition: transform 0.15s ease;
}

.customer-list-page .status-dropdown-trigger.open svg { 
  transform: rotate(180deg);
}

.customer-list-page .status-dropdown-text { 
  color: #f8fafc; 
  font-weight: 500; 
  white-space: nowrap; 
  overflow: hidden; 
  text-overflow: ellipsis; 
}

.customer-list-page .status-dropdown-menu { 
  position: absolute; 
  top: 100%; 
  z-index: 9999; 
  background: #151b2b; 
  border: 1px solid #263044; 
  border-radius: 8px; 
  box-shadow: 0 4px 16px rgba(0,0,0,0.5); 
  margin-top: 4px; 
  overflow-y: auto; 
  max-height: 260px;
  display: flex; 
  flex-direction: column; 
  min-width: 100%; 
  width: max-content; 
}

.customer-list-page .more-dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 9999;
  background: #151b2b;
  border: 1px solid #263044;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.5);
  margin-top: 4px;
  min-width: 140px;
  width: max-content;
  display: flex;
  flex-direction: column;
  padding: 4px;
}

.customer-list-page .status-dropdown-menu::-webkit-scrollbar {
  width: 5px;
}

.customer-list-page .status-dropdown-menu::-webkit-scrollbar-thumb {
  background: #334155;
  border-radius: 4px;
}

.customer-list-page .status-dropdown-option { 
  padding: 10px 14px; 
  font-size: 13px; 
  cursor: pointer; 
  color: #cbd5e1; 
  transition: background 0.15s; 
  background: transparent; 
  white-space: nowrap; 
  text-align: left;
}

.customer-list-page .status-dropdown-option:hover { 
  background: #1e293b; 
  color: #ffffff;
}

.customer-list-page .status-dropdown-option.selected { 
  background: #263445; 
  color: #ffffff;
  font-weight: 600;
}

.customer-list-page .status-dropdown-option.selected:hover { 
  background: #334155; 
}

/* Light Theme Support for Dropdowns */
html[data-theme="light"] .customer-list-page .status-dropdown-trigger,
[data-theme="light"] .customer-list-page .status-dropdown-trigger { 
  background: #ffffff; 
  border-color: #cbd5e1; 
}

html[data-theme="light"] .customer-list-page .status-dropdown-trigger:hover,
[data-theme="light"] .customer-list-page .status-dropdown-trigger:hover { 
  border-color: #94a3b8; 
}

html[data-theme="light"] .customer-list-page .status-dropdown-trigger.open,
[data-theme="light"] .customer-list-page .status-dropdown-trigger.open { 
  border-color: #d946ef !important; 
  box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
  background: #ffffff !important; 
  outline: none;
}

html[data-theme="light"] .customer-list-page .status-dropdown-text,
[data-theme="light"] .customer-list-page .status-dropdown-text { 
  color: #0f172a; 
}

html[data-theme="light"] .customer-list-page .status-dropdown-trigger svg,
[data-theme="light"] .customer-list-page .status-dropdown-trigger svg { 
  color: #64748b; 
}

html[data-theme="light"] .customer-list-page .status-dropdown-menu,
[data-theme="light"] .customer-list-page .status-dropdown-menu { 
  background: #ffffff; 
  border-color: #e2e8f0; 
  box-shadow: 0 4px 16px rgba(0,0,0,0.12); 
}

html[data-theme="light"] .customer-list-page .more-dropdown-menu,
[data-theme="light"] .customer-list-page .more-dropdown-menu { 
  background: #ffffff; 
  border-color: #e2e8f0; 
  box-shadow: 0 4px 16px rgba(0,0,0,0.12); 
}

html[data-theme="light"] .customer-list-page .status-dropdown-menu::-webkit-scrollbar-thumb,
[data-theme="light"] .customer-list-page .status-dropdown-menu::-webkit-scrollbar-thumb { 
  background: #cbd5e1; 
  border-radius: 4px; 
}

html[data-theme="light"] .customer-list-page .status-dropdown-option,
[data-theme="light"] .customer-list-page .status-dropdown-option { 
  color: #334155; 
}

html[data-theme="light"] .customer-list-page .status-dropdown-option:hover,
[data-theme="light"] .customer-list-page .status-dropdown-option:hover { 
  background: #f1f5f9; 
  color: #0f172a;
}

html[data-theme="light"] .customer-list-page .status-dropdown-option.selected,
[data-theme="light"] .customer-list-page .status-dropdown-option.selected { 
  background: #e2e8f0; 
  color: #0f172a;
  font-weight: 600;
}

/* Table Wrapper, Card & Data Table */
.customer-list-page .table-wrapper {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.customer-list-page .table-card {
  background: #131827;
  border: 1px solid #1e2638;
  border-radius: 14px;
  box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  flex: 1;
}

[data-theme="light"] .customer-list-page .table-card {
  background: #ffffff;
  border-color: #e2e8f0;
  box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
}

.customer-list-page .table-scroll-container {
  overflow-y: auto;
  overflow-x: auto;
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
}

.customer-list-page .table-scroll-container::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.customer-list-page .table-scroll-container::-webkit-scrollbar-thumb {
  background: #94a3b8;
  border-radius: 3px;
}

.customer-list-page .data-table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
  table-layout: fixed;
}

.customer-list-page .data-table thead {
  background: #0f1422;
  border-bottom: 1px solid #1e2638;
  height: 44px;
  position: sticky;
  top: 0;
  z-index: 10;
}

[data-theme="light"] .customer-list-page .data-table thead {
  background: #f8fafc;
  border-bottom-color: #e2e8f0;
}

.customer-list-page .data-table th {
  position: sticky;
  top: 0;
  background: #0f1422;
  z-index: 10;
  padding: 10px 14px;
  font-size: 11px;
  font-weight: 800;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

[data-theme="light"] .customer-list-page .data-table th {
  background: #f8fafc;
  color: #64748b;
}

.customer-list-page .data-table tbody tr {
  border-bottom: 1px solid #1a2234;
  transition: all 0.15s ease;
  cursor: pointer;
  background: #131827;
  height: 52px;
}

[data-theme="light"] .customer-list-page .data-table tbody tr {
  background: #ffffff;
  border-bottom-color: #f1f5f9;
}

.customer-list-page .data-table tbody tr:hover {
  background: #171e30;
}

[data-theme="light"] .customer-list-page .data-table tbody tr:hover {
  background: #f8fafc;
}

.customer-list-page .data-table td {
  padding: 10px 14px;
  font-size: 13px;
  color: #e2e8f0;
  vertical-align: middle;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

[data-theme="light"] .customer-list-page .data-table td {
  color: #334155;
}

/* ID Code Badge */
.customer-list-page .lead-id-code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
  background: #0b0e17;
  padding: 2px 7px;
  border-radius: 6px;
  border: 1px solid #1e2638;
  display: inline-block;
}

[data-theme="light"] .customer-list-page .lead-id-code {
  background: #f1f5f9;
  border-color: #e2e8f0;
  color: #475569;
}

/* Customer Identity in Cell */
.customer-list-page .customer-cell-identity {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.customer-list-page .customer-avatar-box {
  width: 32px;
  height: 32px;
  background: #151b2b;
  border: 1px solid #263044;
  border-radius: 8px;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

[data-theme="light"] .customer-list-page .customer-avatar-box {
  background: #f1f5f9;
  border-color: #e2e8f0;
  color: #475569;
}

.customer-list-page .customer-name-wrapper {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.customer-list-page .customer-moniker {
  font-weight: 600;
  color: #ffffff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

[data-theme="light"] .customer-list-page .customer-moniker {
  color: #0f172a;
}

.customer-list-page .customer-contact-subtext {
  font-size: 11px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Customer Type Badge */
.customer-list-page .customer-type-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  background: #1e2638;
  color: #94a3b8;
  border: 1px solid #2d3748;
}

[data-theme="light"] .customer-list-page .customer-type-badge {
  background: #f1f5f9;
  border-color: #e2e8f0;
  color: #475569;
}

/* Status Badges - Consistent Pill Design */
.customer-list-page .status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 26px;
  padding: 0 10px;
  border-radius: 9999px;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
}

.customer-list-page .status-active {
  background: rgba(34, 197, 94, 0.15);
  color: #4ade80;
  border: 1px solid rgba(34, 197, 94, 0.3);
}

.customer-list-page .status-draft {
  background: rgba(100, 116, 139, 0.2);
  color: #94a3b8;
  border: 1px solid rgba(100, 116, 139, 0.3);
}

.customer-list-page .status-pending-verification {
  background: rgba(245, 158, 11, 0.15);
  color: #fbbf24;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.customer-list-page .status-pending-approval {
  background: rgba(59, 130, 246, 0.15);
  color: #60a5fa;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.customer-list-page .status-on-hold {
  background: rgba(249, 115, 22, 0.15);
  color: #fb923c;
  border: 1px solid rgba(249, 115, 22, 0.3);
}

.customer-list-page .status-blacklisted,
.customer-list-page .status-disabled {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

/* Light Theme Status Badges */
[data-theme="light"] .customer-list-page .status-active {
  background: #dcfce7;
  color: #16a34a;
  border: 1px solid #bbf7d0;
}

[data-theme="light"] .customer-list-page .status-draft {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

[data-theme="light"] .customer-list-page .status-pending-verification {
  background: #fef3c7;
  color: #d97706;
  border: 1px solid #fde68a;
}

[data-theme="light"] .customer-list-page .status-pending-approval {
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
}

[data-theme="light"] .customer-list-page .status-on-hold {
  background: #ffedd5;
  color: #ea580c;
  border: 1px solid #fed7aa;
}

[data-theme="light"] .customer-list-page .status-blacklisted,
[data-theme="light"] .customer-list-page .status-disabled {
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

/* Action Buttons (Row Actions) */
.customer-list-page .row-action-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #94a3b8;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.customer-list-page .row-action-btn:hover {
  color: #ffffff;
  background: #1e293b;
}

html[data-theme="light"] .customer-list-page .row-action-btn,
[data-theme="light"] .customer-list-page .row-action-btn {
  color: #94a3b8;
}

html[data-theme="light"] .customer-list-page .row-action-btn:hover,
[data-theme="light"] .customer-list-page .row-action-btn:hover {
  color: #0f172a;
  background: #f1f5f9;
}

.customer-list-page .trash-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #94a3b8;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.customer-list-page .trash-btn:hover {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.15);
}

html[data-theme="light"] .customer-list-page .trash-btn:hover,
[data-theme="light"] .customer-list-page .trash-btn:hover {
  color: #ef4444;
  background: #fee2e2;
}

/* Loaders & Empty State */
.customer-list-page .loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 250px;
}

.customer-list-page .spinner {
  border: 3px solid #1e2638;
  border-top: 3px solid #d946ef;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  animation: customer-spin 1s linear infinite;
}

@keyframes customer-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

[data-theme="light"] .customer-list-page .spinner {
  border-color: #e2e8f0;
  border-top-color: #d946ef;
}

.customer-list-page .empty-state {
  padding: 60px 20px;
  text-align: center;
  color: #64748b;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.customer-list-page .empty-icon {
  width: 48px;
  height: 48px;
  color: #334155;
  margin-bottom: 4px;
}

[data-theme="light"] .customer-list-page .empty-icon {
  color: #94a3b8;
}

.customer-list-page .empty-title {
  font-size: 15px;
  font-weight: 700;
  color: #ffffff;
}

[data-theme="light"] .customer-list-page .empty-title {
  color: #0f172a;
}

.customer-list-page .empty-subtitle {
  font-size: 12.5px;
  color: #64748b;
}

/* Pagination */
.customer-list-page .pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-top: 1px solid #1e2638;
  background: #0f1422;
  font-size: 12px;
  color: #94a3b8;
}

[data-theme="light"] .customer-list-page .pagination {
  background: #ffffff;
  border-top-color: #e2e8f0;
  color: #64748b;
}

.customer-list-page .page-btn {
  padding: 5px 12px;
  border: 1px solid #263044;
  background: #131827;
  border-radius: 6px;
  color: #94a3b8;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.2s;
}

.customer-list-page .page-btn:hover:not(:disabled) {
  background: #1e293b;
  color: #ffffff;
  border-color: #d946ef;
}

[data-theme="light"] .customer-list-page .page-btn {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #334155;
}

[data-theme="light"] .customer-list-page .page-btn:hover:not(:disabled) {
  background: #f8fafc;
  color: #0f172a;
  border-color: #d946ef;
}

.customer-list-page .page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Card View Styles (Matching Pick List) */
.customer-list-page .card-view-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  padding: 16px;
  width: 100%;
  box-sizing: border-box;
}

.customer-list-page .order-card {
  background: #151b2b;
  border: 1px solid #1e2638;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.customer-list-page .order-card:hover {
  transform: translateY(-2px);
  border-color: #3b82f6;
  box-shadow: 0 8px 20px rgba(0,0,0,0.2);
}

html[data-theme="light"] .customer-list-page .order-card,
[data-theme="light"] .customer-list-page .order-card {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05) !important;
}

html[data-theme="light"] .customer-list-page .order-card:hover,
[data-theme="light"] .customer-list-page .order-card:hover {
  border-color: #3b82f6 !important;
  box-shadow: 0 6px 16px rgba(0,0,0,0.1) !important;
}

.customer-list-page .order-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.customer-list-page .order-card-id {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: #94a3b8;
  font-weight: 600;
}

.customer-list-page .order-card-customer {
  font-size: 15px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 4px;
}

html[data-theme="light"] .customer-list-page .order-card-customer,
[data-theme="light"] .customer-list-page .order-card-customer {
  color: #0f172a !important;
}

.customer-list-page .order-card-detail {
  font-size: 12px;
  color: #94a3b8;
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

html[data-theme="light"] .customer-list-page .order-card-detail,
[data-theme="light"] .customer-list-page .order-card-detail {
  color: #64748b !important;
}

.customer-list-page .order-card-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #1e2638;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

html[data-theme="light"] .customer-list-page .order-card-footer,
[data-theme="light"] .customer-list-page .order-card-footer {
  border-top-color: #e2e8f0 !important;
}

/* Kanban View Styles (Matching Pick List) */
.customer-list-page .kanban-board {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 16px;
  flex: 1;
  min-height: 0;
}

.customer-list-page .kanban-column {
  flex: 0 0 300px;
  background: #131827;
  border: 1px solid #1e2638;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  max-height: 100%;
  overflow: hidden;
}

html[data-theme="light"] .customer-list-page .kanban-column,
[data-theme="light"] .customer-list-page .kanban-column {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
}

.customer-list-page .column-header {
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  font-size: 13px;
  border-bottom: 1px solid #1e2638;
  color: #ffffff;
}

html[data-theme="light"] .customer-list-page .column-header,
[data-theme="light"] .customer-list-page .column-header {
  border-bottom: 1px solid #e2e8f0 !important;
  color: #0f172a !important;
  background: #f8fafc !important;
}

.customer-list-page .column-count {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  color: #94a3b8;
}

html[data-theme="light"] .customer-list-page .column-count,
[data-theme="light"] .customer-list-page .column-count {
  background: #e2e8f0 !important;
  color: #475569 !important;
}

.customer-list-page .column-cards {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  flex: 1;
}

.customer-list-page .kanban-card {
  background: #182032;
  border: 1px solid #232d42;
  border-radius: 10px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.customer-list-page .kanban-card:hover {
  transform: translateY(-2px);
  border-color: #d946ef;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}

html[data-theme="light"] .customer-list-page .kanban-card,
[data-theme="light"] .customer-list-page .kanban-card {
  background: #f8fafc !important;
  border: 1px solid #e2e8f0 !important;
}

html[data-theme="light"] .customer-list-page .kanban-card:hover,
[data-theme="light"] .customer-list-page .kanban-card:hover {
  background: #ffffff !important;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08) !important;
}

.customer-list-page .kanban-card-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 4px;
}

html[data-theme="light"] .customer-list-page .kanban-card-title,
[data-theme="light"] .customer-list-page .kanban-card-title {
  color: #0f172a !important;
}

.customer-list-page .kanban-card-company {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 6px;
}

html[data-theme="light"] .customer-list-page .kanban-card-company,
[data-theme="light"] .customer-list-page .kanban-card-company {
  color: #64748b !important;
}

.customer-list-page .delete-btn-small {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 4px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.customer-list-page .delete-btn-small:hover {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.15);
}

.customer-list-page .kanban-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.customer-list-page .kanban-card-content {
  flex: 1;
  min-width: 0;
}

/* Report View Styles (Matching Pick List) */
.customer-list-page .report-view-container {
  background: #151b2b;
  border: 1px solid #1e2638;
  border-radius: 12px;
  padding: 16px;
  overflow-x: auto;
  width: 100%;
  box-sizing: border-box;
  flex: 1;
}

html[data-theme="light"] .customer-list-page .report-view-container,
[data-theme="light"] .customer-list-page .report-view-container {
  background: #ffffff !important;
  border-color: #e2e8f0 !important;
}

.customer-list-page .report-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}

.customer-list-page .report-table th,
.customer-list-page .report-table td {
  padding: 10px 14px;
  text-align: left;
  border-bottom: 1px solid #1e2638;
  color: #94a3b8;
}

html[data-theme="light"] .customer-list-page .report-table th,
html[data-theme="light"] .customer-list-page .report-table td,
[data-theme="light"] .customer-list-page .report-table th,
[data-theme="light"] .customer-list-page .report-table td {
  border-bottom-color: #e2e8f0 !important;
  color: #475569 !important;
}

.customer-list-page .report-table th {
  font-weight: 700;
  color: #ffffff;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.05em;
}

html[data-theme="light"] .customer-list-page .report-table th,
[data-theme="light"] .customer-list-page .report-table th {
  color: #0f172a !important;
}

.customer-list-page .report-table tr:hover td {
  background: rgba(255, 255, 255, 0.02);
}

html[data-theme="light"] .customer-list-page .report-table tr:hover td,
[data-theme="light"] .customer-list-page .report-table tr:hover td {
  background: #f8fafc !important;
}

/* Responsive Breakpoints */
@media (max-width: 1023px) {
  .customer-list-page .filter-bar {
    padding: 12px;
    gap: 10px;
    border-radius: 10px;
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    height: auto;
  }
  .customer-list-page .filter-group-left,
  .customer-list-page .filter-group-right {
    display: contents !important;
  }
  .customer-list-page .filter-input.id,
  .customer-list-page .filter-input.name,
  .customer-list-page .filter-dropdown-wrapper {
    width: 100% !important;
    min-width: 0 !important;
    grid-column: span 1 !important;
  }
  .customer-list-page .status-dropdown-menu {
    width: 100% !important;
  }
}

@media (max-width: 768px) {
  .customer-list-page .desktop-only { display: none !important; }
  .customer-list-page .main-content { padding: 14px; gap: 12px; }
  .customer-list-page .page-action-bar { 
    flex-direction: row !important; 
    align-items: center !important; 
    justify-content: space-between !important; 
    gap: 10px; 
  }
  .customer-list-page .page-title { font-size: 20px; }
  .customer-list-page .page-subtitle { font-size: 12px; }
}

@media (max-width: 599px) {
  .customer-list-page .main-content { padding: 10px 8px; gap: 10px; }
  .customer-list-page .page-title { font-size: 17px; }
  .customer-list-page .primary-btn-3d .button-inner { height: 26px !important; padding: 0 9px !important; }
  .customer-list-page .primary-btn-3d .button-inner span { font-size: 11px !important; gap: 4px !important; }
  .customer-list-page .filter-bar { 
    grid-template-columns: 1fr !important;
    padding: 10px; 
    gap: 8px; 
  }
}
`;

/**
 * Custom Floating Dropdown component matching the exact Pick List UI pattern
 */
function FilterDropdown({ value, options, onChange, minWidth = "140px", align = "left", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find((o) => o.value === value) || options[0] || { label: value, value };

  return (
    <div ref={ref} className={`filter-dropdown-wrapper ${className}`} style={{ position: "relative", minWidth }}>
      <div
        onClick={() => setOpen((v) => !v)}
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
      >
        <span className="status-dropdown-text">{selected.label}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {open && (
        <div
          className="status-dropdown-menu"
          style={align === "right" ? { right: 0, left: "auto" } : { left: 0, right: "auto" }}
        >
          {options.map((o) => (
            <div
              key={o.value}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className={`status-dropdown-option ${o.value === value ? "selected" : ""}`}
            >
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CustomerListScreen({ currentModule, onModuleChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const oppIdParam = queryParams.get("opportunity_id");
  const leadIdParam = queryParams.get("lead_id");
  const searchParam = queryParams.get("search");

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [idFilter, setIdFilter] = useState("");
  const [nameFilter, setNameFilter] = useState(searchParam || "");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");

  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [viewMode, setViewMode] = useState("list"); // list, card, kanban
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  // Fetch customers with opportunity parameter support
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token");
      const url = leadIdParam
        ? `${API_BASE_URL}/customers?lead_id=${encodeURIComponent(leadIdParam)}`
        : `${API_BASE_URL}/customers`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        let data = await response.json();

        if (oppIdParam) {
          const oppRes = await fetch(`${API_BASE_URL}/opportunities/${oppIdParam}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const oppData = oppRes.ok ? await oppRes.json() : null;
          data = data.filter((c) =>
            String(c.custom_fields?.opportunity_id || '') === String(oppIdParam) ||
            (oppData?.opportunity_from === "Customer" && oppData?.lead_name && (c.customer_name === oppData.lead_name || c.id === oppData.lead_name))
          );
        }

        setCustomers([...data].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)));
      } else {
        setError("Failed to fetch customers");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  }, [oppIdParam, leadIdParam]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Session storage check for reopening CustomerModal
  useEffect(() => {
    const shouldReopen = sessionStorage.getItem("navigatingFromCustomerModal") === "true";
    const fromQuotation = sessionStorage.getItem("openCreateCustomerModal") === "true";
    if (shouldReopen || fromQuotation) {
      setIsEditing(false);
      setShowCreateModal(true);
      if (fromQuotation) {
        sessionStorage.removeItem("openCreateCustomerModal");
      }
    }
  }, []);

  // Close 3-dots dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Delete single customer
  const handleDelete = async (id, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this customer?")) return;

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        setSelectedCustomers((prev) => prev.filter((item) => item !== id));
        fetchCustomers();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to delete");
      }
    } catch (err) {
      console.error(err);
      setError("Error deleting customer");
    }
  };

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedCustomers(currentItems.map((c) => c.id));
    } else {
      setSelectedCustomers([]);
    }
  };

  const handleSelectRow = (id, e) => {
    e.stopPropagation();
    setSelectedCustomers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Bulk Delete
  const handleDeleteSelected = async () => {
    if (selectedCustomers.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedCustomers.length} selected customer(s)?`)) {
      return;
    }

    try {
      const token = localStorage.getItem("access_token");
      await Promise.all(
        selectedCustomers.map((id) =>
          fetch(`${API_BASE_URL}/customers/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
          })
        )
      );
      setSelectedCustomers([]);
      fetchCustomers();
    } catch (err) {
      console.error("Bulk delete error:", err);
      setError("Failed to delete selected customers");
    }
  };

  // Filter dropdown options
  const typeOptions = [
    { label: "All Types", value: "all" },
    { label: "Individual", value: "Individual" },
    { label: "Company", value: "Company" }
  ];

  const statusOptions = [
    { label: "All Status", value: "all" },
    { label: "Draft", value: "Draft" },
    { label: "Pending Verification", value: "Pending Verification" },
    { label: "Pending Approval", value: "Pending Approval" },
    { label: "Active", value: "Active" },
    { label: "On Hold", value: "On Hold" },
    { label: "Blacklisted", value: "Blacklisted" }
  ];

  // Filter logic
  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      // 1. ID Filter
      if (idFilter.trim()) {
        const term = idFilter.trim().toLowerCase();
        const code = String(customer.customer_code || "").toLowerCase();
        const cid = String(customer.id || "").toLowerCase();
        if (!code.includes(term) && !cid.includes(term)) {
          return false;
        }
      }

      // 2. Name Filter
      if (nameFilter.trim()) {
        const term = nameFilter.trim().toLowerCase();
        const name = String(customer.customer_name || "").toLowerCase();
        const email = String(customer.email_id || "").toLowerCase();
        const phone = String(customer.mobile_no || "").toLowerCase();
        if (!name.includes(term) && !email.includes(term) && !phone.includes(term)) {
          return false;
        }
      }

      // 3. Type Filter
      const matchesType = filterType === "all" || customer.customer_type === filterType;

      // 4. Status Filter
      const matchesStatus = filterStatus === "all" || customer.status === filterStatus;

      return matchesType && matchesStatus;
    });
  }, [customers, idFilter, nameFilter, filterType, filterStatus]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = useMemo(() => {
    return filteredCustomers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredCustomers, startIndex, itemsPerPage]);

  // CSV Export logic
  const handleExport = () => {
    const headers = [
      "Customer Name",
      "Customer Code",
      "Type",
      "Email",
      "Mobile",
      "Status",
      "Created Date",
      "Territory",
      "Customer Group"
    ];
    const rows = filteredCustomers.map((c) => [
      c.customer_name,
      c.customer_code || "",
      c.customer_type || "Individual",
      c.email_id || "",
      c.mobile_no || "",
      c.disabled ? "Disabled" : c.status || "Draft",
      c.created_at ? new Date(c.created_at).toLocaleDateString() : "",
      c.territory || "",
      c.customer_group || ""
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customers_export_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  // Helper mapping customer status to pill badge class
  const getStatusBadgeClass = (status, disabled) => {
    if (disabled) return "status-disabled";
    if (!status) return "status-draft";
    const s = String(status).toLowerCase();
    if (s.includes("active")) return "status-active";
    if (s.includes("draft")) return "status-draft";
    if (s.includes("verification")) return "status-pending-verification";
    if (s.includes("approval")) return "status-pending-approval";
    if (s.includes("hold")) return "status-on-hold";
    if (s.includes("black")) return "status-blacklisted";
    return "status-draft";
  };

  // Kanban groupings
  const kanbanGroups = useMemo(() => {
    const groups = {
      Draft: [],
      "Pending Verification": [],
      "Pending Approval": [],
      Active: [],
      "On Hold": [],
      Blacklisted: []
    };
    filteredCustomers.forEach((customer) => {
      const status = customer.disabled ? "Blacklisted" : customer.status || "Draft";
      if (groups[status]) {
        groups[status].push(customer);
      } else {
        groups.Draft.push(customer);
      }
    });
    return groups;
  }, [filteredCustomers]);

  return (
    <div className="app-container customer-list-page">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="main-content">
        {/* ==================== 1. PAGE HEADER ==================== */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">Customers</h1>
            <span className="page-subtitle">Customer accounts & contact directory</span>
          </div>

          <div className="action-group">
            {/* View Selector Dropdown */}
            <select
              className="view-dropdown desktop-only"
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
              title="Select View"
            >
              <option value="list">List View</option>
              <option value="card">Card View</option>
              <option value="kanban">Kanban View</option>
              <option value="report">Report View</option>
            </select>

            {/* 3-Dots Action Menu (Refresh, Export) */}
            <div ref={moreMenuRef} style={{ position: "relative" }}>
              <button
                type="button"
                className={`icon-btn ${showMoreMenu ? "active" : ""}`}
                onClick={() => setShowMoreMenu((v) => !v)}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>

              {showMoreMenu && (
                <div className="more-dropdown-menu">
                  <div
                    className="status-dropdown-option"
                    onClick={() => {
                      setShowMoreMenu(false);
                      fetchCustomers();
                    }}
                    style={{ display: "flex", alignItems: "center", gap: "8px", borderRadius: "6px" }}
                  >
                    <RotateCcw size={14} />
                    <span>Refresh</span>
                  </div>
                  <div
                    className="status-dropdown-option"
                    onClick={() => {
                      setShowMoreMenu(false);
                      handleExport();
                    }}
                    style={{ display: "flex", alignItems: "center", gap: "8px", borderRadius: "6px" }}
                  >
                    <FileSpreadsheet size={14} />
                    <span>Export</span>
                  </div>
                </div>
              )}
            </div>

            {/* Bulk Delete Button */}
            {selectedCustomers.length > 0 && (
              <button
                type="button"
                title="Delete Selected"
                onClick={handleDeleteSelected}
                className="bulk-delete-btn"
              >
                Delete ({selectedCustomers.length})
              </button>
            )}

            {/* Signature 3D Primary Button */}
            <button
              type="button"
              className="primary-btn-3d"
              onClick={() => {
                setIsEditing(false);
                setEditData(null);
                setShowCreateModal(true);
              }}
              title="Add New Customer"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={11} strokeWidth={2.5} />
                    New Customer
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* ==================== 2. FILTER BAR ==================== */}
        <div className="filter-bar">
          <div className="filter-group-left">
            {/* 1. ID Filter */}
            <input
              type="text"
              placeholder="ID..."
              className="filter-input id"
              value={idFilter}
              onChange={(e) => {
                setIdFilter(e.target.value);
                setCurrentPage(1);
              }}
            />

            {/* 2. Name Filter */}
            <input
              type="text"
              placeholder="Name..."
              className="filter-input name"
              value={nameFilter}
              onChange={(e) => {
                setNameFilter(e.target.value);
                setCurrentPage(1);
              }}
            />

            {/* Type Dropdown Filter */}
            <FilterDropdown
              value={filterType}
              options={typeOptions}
              onChange={(val) => {
                setFilterType(val);
                setCurrentPage(1);
              }}
              minWidth="140px"
              align="left"
              className="type-dropdown"
            />
          </div>

          <div className="filter-group-right">
            {/* Status Dropdown Filter */}
            <FilterDropdown
              value={filterStatus}
              options={statusOptions}
              onChange={(val) => {
                setFilterStatus(val);
                setCurrentPage(1);
              }}
              minWidth="150px"
              align="right"
              className="status-dropdown"
            />
          </div>
        </div>

        {/* Error Alert Banner */}
        {error && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "8px",
              padding: "10px 14px",
              color: "#f87171",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "13px"
            }}
          >
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              style={{
                background: "#ef4444",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                padding: "3px 8px",
                cursor: "pointer",
                fontSize: "11px",
                fontWeight: 600
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ==================== 3. TABLE CARD & DATA MATRIX ==================== */}
        <div className="table-wrapper">
          <div className="table-card">
            <div className="table-scroll-container">
              {loading ? (
                <div className="loading-container">
                  <div className="spinner" />
                </div>
              ) : (
                <>
                  {/* 1. TABLE / LIST VIEW */}
                  {viewMode === "list" && (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th className="col-checkbox">
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              onChange={handleSelectAll}
                              checked={
                                currentItems.length > 0 &&
                                currentItems.every((c) => selectedCustomers.includes(c.id))
                              }
                            />
                          </th>
                          <th style={{ width: "16%" }}>ID</th>
                          <th style={{ width: "28%" }}>Customer Name</th>
                          <th style={{ width: "15%" }}>Type</th>
                          <th style={{ width: "15%" }}>Status</th>
                          <th style={{ width: "14%" }}>Created</th>
                          <th style={{ width: "12%", minWidth: "90px", textAlign: "center" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems.length === 0 ? (
                          <tr>
                            <td colSpan="7">
                              <div className="empty-state">
                                <svg
                                  className="empty-icon"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                  <circle cx="9" cy="7" r="4" />
                                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                                <span className="empty-title">No customers found</span>
                                <span className="empty-subtitle">
                                  {idFilter || nameFilter || filterType !== "all" || filterStatus !== "all"
                                    ? "No matching Customer records found for the current filters."
                                    : 'Click "New Customer" to add your first customer.'}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          currentItems.map((customer) => {
                            const statusClass = getStatusBadgeClass(customer.status, customer.disabled);
                            const statusLabel = customer.disabled ? "Disabled" : customer.status || "Draft";
                            return (
                              <tr
                                key={customer.id}
                                onClick={() => navigate(`/customers/${customer.id}`)}
                              >
                                {/* Checkbox */}
                                <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                  <input
                                    type="checkbox"
                                    className="row-checkbox"
                                    checked={selectedCustomers.includes(customer.id)}
                                    onChange={(e) => handleSelectRow(customer.id, e)}
                                  />
                                </td>

                                {/* Code */}
                                <td>
                                  <span className="lead-id-code">
                                    {customer.customer_code || customer.id || "—"}
                                  </span>
                                </td>

                                {/* Customer Name & Details */}
                                <td>
                                  <div className="customer-cell-identity">
                                    <div className="customer-avatar-box">
                                      {customer.customer_type === "Company" ? (
                                        <Building2 size={16} />
                                      ) : (
                                        <User size={16} />
                                      )}
                                    </div>
                                    <div className="customer-name-wrapper">
                                      <span className="customer-moniker">{customer.customer_name}</span>
                                      {(customer.email_id || customer.mobile_no) && (
                                        <span className="customer-contact-subtext">
                                          {customer.email_id || customer.mobile_no}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </td>

                                {/* Type */}
                                <td>
                                  <span
                                    className={`customer-type-badge ${customer.customer_type === "Company" ? "company" : "individual"
                                      }`}
                                  >
                                    {customer.customer_type === "Company" ? (
                                      <Building2 size={12} />
                                    ) : (
                                      <User size={12} />
                                    )}
                                    {customer.customer_type || "Individual"}
                                  </span>
                                </td>

                                {/* Status */}
                                <td>
                                  <span className={`status-badge ${statusClass}`}>{statusLabel}</span>
                                </td>

                                {/* Created Date */}
                                <td style={{ color: "#94a3b8" }}>{formatDate(customer.created_at)}</td>

                                {/* Row Actions */}
                                <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                  <button
                                    type="button"
                                    className="trash-btn"
                                    title="Delete Customer"
                                    onClick={(e) => handleDelete(customer.id, e)}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  )}

                  {/* 2. CARD VIEW */}
                  {viewMode === "card" && (
                    <div className="card-view-grid">
                      {currentItems.length === 0 ? (
                        <div className="empty-state" style={{ gridColumn: "1 / -1" }}>
                          <svg
                            className="empty-icon"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                          </svg>
                          <span className="empty-title">No customers found</span>
                          <span className="empty-subtitle">
                            {idFilter || nameFilter || filterType !== "all" || filterStatus !== "all"
                              ? "No matching Customer records found for the current filters."
                              : 'Click "New Customer" to add your first customer.'}
                          </span>
                        </div>
                      ) : (
                        currentItems.map((customer) => {
                          const statusClass = getStatusBadgeClass(customer.status, customer.disabled);
                          const statusLabel = customer.disabled ? "Disabled" : customer.status || "Draft";
                          return (
                            <div
                              key={customer.id}
                              className="order-card customer-card"
                              onClick={() => navigate(`/customers/${customer.id}`)}
                            >
                              <div className="order-card-header">
                                <div>
                                  <div className="order-card-id lead-id-code">
                                    {customer.customer_code || customer.id}
                                  </div>
                                  <div className="order-card-customer" style={{ marginTop: "6px" }}>
                                    {customer.customer_name}
                                  </div>
                                </div>
                                <span className={`status-badge ${statusClass}`}>{statusLabel}</span>
                              </div>
                              <div className="order-card-detail">
                                <span>Type:</span>
                                <span style={{ fontWeight: 600 }}>
                                  {customer.customer_type || "Individual"}
                                </span>
                              </div>
                              {customer.email_id && (
                                <div className="order-card-detail">
                                  <span>Email:</span>
                                  <span style={{ textOverflow: "ellipsis", overflow: "hidden" }}>
                                    {customer.email_id}
                                  </span>
                                </div>
                              )}
                              {customer.mobile_no && (
                                <div className="order-card-detail">
                                  <span>Phone:</span>
                                  <span>{customer.mobile_no}</span>
                                </div>
                              )}
                              <div className="order-card-footer">
                                <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                                  Created: {formatDate(customer.created_at)}
                                </span>
                                <div
                                  style={{ display: "flex", gap: "4px" }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    className="trash-btn"
                                    title="Delete"
                                    onClick={(e) => handleDelete(customer.id, e)}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {/* 3. KANBAN VIEW */}
                  {viewMode === "kanban" && (
                    <div className="kanban-board">
                      {Object.entries(kanbanGroups).map(([status, customersInStatus]) => (
                        <div key={status} className="kanban-column">
                          <div className="column-header">
                            <span>{status}</span>
                            <span className="column-count">{customersInStatus.length}</span>
                          </div>
                          <div className="column-cards">
                            {customersInStatus.length === 0 ? (
                              <div
                                style={{
                                  padding: "24px 12px",
                                  textAlign: "center",
                                  color: "#64748b",
                                  fontSize: "12px"
                                }}
                              >
                                No customers
                              </div>
                            ) : (
                              customersInStatus.map((customer) => (
                                <div
                                  key={customer.id}
                                  className="kanban-card"
                                  onClick={() => navigate(`/customers/${customer.id}`)}
                                >
                                  <div className="kanban-card-header">
                                    <div className="kanban-card-content">
                                      <div
                                        className="lead-id-code"
                                        style={{ marginBottom: "4px" }}
                                      >
                                        {customer.customer_code || customer.id}
                                      </div>
                                      <div className="kanban-card-title">
                                        {customer.customer_name}
                                      </div>
                                      <div className="kanban-card-company">
                                        {customer.customer_type || "Individual"}
                                      </div>
                                    </div>
                                    <div
                                      style={{ display: "flex", gap: "2px" }}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <button
                                        type="button"
                                        className="delete-btn-small"
                                        title="Delete"
                                        onClick={(e) => handleDelete(customer.id, e)}
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>
                                  {(customer.email_id || customer.mobile_no) && (
                                    <div
                                      style={{
                                        fontSize: "11px",
                                        color: "#94a3b8",
                                        marginTop: "4px"
                                      }}
                                    >
                                      {customer.email_id || customer.mobile_no}
                                    </div>
                                  )}
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                      marginTop: "8px",
                                      paddingTop: "8px",
                                      borderTop: "1px solid rgba(255,255,255,0.05)",
                                      fontSize: "11px",
                                      color: "#64748b"
                                    }}
                                  >
                                    <span>Created: {formatDate(customer.created_at)}</span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 4. REPORT VIEW (Matching Pick List) */}
                  {viewMode === "report" && (
                    filteredCustomers.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <svg
                          className="empty-icon"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                        <span className="empty-title">No customers found</span>
                        <span className="empty-subtitle">
                          {idFilter || nameFilter || filterType !== "all" || filterStatus !== "all"
                            ? "No matching Customer records found for the current filters."
                            : 'Click "New Customer" to add your first customer.'}
                        </span>
                      </div>
                    ) : (
                      <div className="report-view-container">
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Customer Name</th>
                              <th>Type</th>
                              <th>Status</th>
                              <th>Email</th>
                              <th>Mobile Phone</th>
                              <th>Customer Group</th>
                              <th>Territory</th>
                              <th>Created Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredCustomers.map((customer) => {
                              const statusClass = getStatusBadgeClass(customer.status, customer.disabled);
                              const statusLabel = customer.disabled ? "Disabled" : customer.status || "Draft";
                              return (
                                <tr
                                  key={customer.id}
                                  onClick={() => navigate(`/customers/${customer.id}`)}
                                  style={{ cursor: "pointer" }}
                                >
                                  <td>
                                    <span className="lead-id-code">
                                      {customer.customer_code || customer.id || "—"}
                                    </span>
                                  </td>
                                  <td style={{ fontWeight: 600 }}>
                                    {customer.customer_name}
                                  </td>
                                  <td>{customer.customer_type || "Individual"}</td>
                                  <td>
                                    <span className={`status-badge ${statusClass}`}>{statusLabel}</span>
                                  </td>
                                  <td>{customer.email_id || "—"}</td>
                                  <td>{customer.mobile_no || "—"}</td>
                                  <td>{customer.customer_group || "—"}</td>
                                  <td>{customer.territory || "—"}</td>
                                  <td style={{ color: "#94a3b8", fontSize: "11px" }}>
                                    {formatDate(customer.created_at)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )
                  )}
                </>
              )}
            </div>

            {/* Pagination Bar (only in list and card views) */}
            {filteredCustomers.length > 0 && viewMode !== "kanban" && viewMode !== "report" && (
              <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                <span>
                  Showing {startIndex + 1} -{" "}
                  {Math.min(startIndex + itemsPerPage, filteredCustomers.length)} of{" "}
                  {filteredCustomers.length} entries (Page {currentPage} of {totalPages})
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    className="page-btn"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="page-btn"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Modal Integration */}
      {showCreateModal && (
        <CustomerModal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            sessionStorage.removeItem("customerModalIsOpen");
            sessionStorage.removeItem("customerModalFormData");
            sessionStorage.removeItem("navigatingFromCustomerModal");
          }}
          isEditing={isEditing}
          editingCustomer={editData}
          onSuccess={(resData) => {
            setShowCreateModal(false);
            sessionStorage.removeItem("customerModalIsOpen");
            sessionStorage.removeItem("customerModalFormData");
            sessionStorage.removeItem("navigatingFromCustomerModal");
            fetchCustomers();
            const fromQuotation = sessionStorage.getItem("fromQuotation") === "true";
            if (fromQuotation) {
              if (resData && resData.id) {
                sessionStorage.setItem("newlyCreatedCustomer", resData.id);
              } else if (resData && resData.customer_id) {
                sessionStorage.setItem("newlyCreatedCustomer", resData.customer_id);
              } else {
                const maybeId = resData?.data?.id || resData?.data?.customer_id;
                if (maybeId) {
                  sessionStorage.setItem("newlyCreatedCustomer", maybeId);
                }
              }
              const returnPath =
                sessionStorage.getItem("quotationReturnPath") || "/quotations/new";
              sessionStorage.removeItem("fromQuotation");
              sessionStorage.removeItem("quotationReturnPath");

              setTimeout(() => {
                navigate(returnPath, { replace: true });
              }, 100);
            }
          }}
        />
      )}
    </div>
  );
}
