import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { API_BASE_URL } from '../../config';
import AccountNode from './AccountNode';
import AccountModal from '../accounts/AccountModal';
import {
  Settings,
  Plus,
  RotateCcw,
  Search,
  ChevronDown,
  RefreshCw,
  FolderTree
} from 'lucide-react';

const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

    /* --- KyleCRM Dark Theme Default (Matching ShippingRuleList) --- */
    .coa-app-container {
      display: flex;
      height: calc(100vh - 72px);
      background: #0b0e17;
      color: #f8fafc;
      overflow: hidden;
      font-family: 'Inter', sans-serif;
    }

    /* Main Layout */
    .coa-main-content {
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

    html[data-theme="light"] .coa-app-container,
    [data-theme="light"] .coa-app-container,
    html[data-theme="light"] .coa-main-content,
    [data-theme="light"] .coa-main-content {
      background: #f4f5fa;
      color: #0f172a;
    }

    /* Page Header */
    .page-action-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: transparent;
      padding: 0;
      min-height: 48px;
      gap: 12px;
      flex-wrap: wrap;
    }

    .header-titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .page-title {
      font-family: 'Sora', sans-serif;
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.02em;
      margin: 0;
    }

    .page-subtitle {
      font-size: 13px;
      color: #94a3b8;
      font-weight: 500;
      margin: 0;
    }

    html[data-theme="light"] .page-title,
    [data-theme="light"] .page-title {
      color: #0f172a;
    }

    html[data-theme="light"] .page-subtitle,
    [data-theme="light"] .page-subtitle {
      color: #64748b;
    }

    .action-group {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
    }

    /* Icon Button (Exact Match from ShippingRuleList) */
    .icon-btn {
      width: 28px;
      height: 28px;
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
    .icon-btn:hover {
      background: #1e293b;
      color: #ffffff;
      border-color: #3b4d6e;
    }

    html[data-theme="light"] .icon-btn,
    [data-theme="light"] .icon-btn {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #64748b;
    }
    html[data-theme="light"] .icon-btn:hover,
    [data-theme="light"] .icon-btn:hover {
      background: #f8fafc;
      color: #0f172a;
      border-color: #94a3b8;
    }

    .spin {
      animation: coaSpin 0.7s linear infinite;
    }

    /* CRM Action Buttons (Matching ShippingRuleList) */
    .coa-action-btn {
      height: 28px;
      padding: 0 12px;
      background: #151b2b;
      border: 1px solid #263044;
      border-radius: 6px;
      color: #cbd5e1;
      font-size: 12px;
      font-weight: 600;
      font-family: 'Inter', sans-serif;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
      white-space: nowrap;
      box-sizing: border-box;
      user-select: none;
    }
    .coa-action-btn:hover {
      background: #1e293b;
      border-color: #3b4d6e;
      color: #ffffff;
    }
    html[data-theme="light"] .coa-action-btn,
    [data-theme="light"] .coa-action-btn {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #475569;
    }
    html[data-theme="light"] .coa-action-btn:hover,
    [data-theme="light"] .coa-action-btn:hover {
      background: #f8fafc;
      border-color: #94a3b8;
      color: #0f172a;
    }

    .coa-danger-btn {
      height: 28px;
      padding: 0 12px;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.35);
      border-radius: 6px;
      color: #f87171;
      font-size: 12px;
      font-weight: 600;
      font-family: 'Inter', sans-serif;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
      white-space: nowrap;
      box-sizing: border-box;
      user-select: none;
    }
    .coa-danger-btn:hover {
      background: rgba(239, 68, 68, 0.2);
      border-color: #ef4444;
      color: #ffffff;
    }
    html[data-theme="light"] .coa-danger-btn,
    [data-theme="light"] .coa-danger-btn {
      background: #fef2f2;
      border-color: #fca5a5;
      color: #dc2626;
    }
    html[data-theme="light"] .coa-danger-btn:hover,
    [data-theme="light"] .coa-danger-btn:hover {
      background: #fee2e2;
      border-color: #ef4444;
      color: #b91c1c;
    }

    /* 3D Primary Button (Exact Match from ShippingRuleList) */
    .primary-btn-3d {
      all: unset;
      cursor: pointer;
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
      position: relative;
      border-radius: 6px;
      background-color: rgba(0, 0, 0, 0.5);
      box-shadow:
        -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18),
        0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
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
      background: linear-gradient(
        -135deg,
        rgba(5, 5, 5, 0.5),
        transparent 20%,
        transparent 100%
      );
      filter: blur(0.0125em);
      opacity: 0.15;
      mix-blend-mode: multiply;
    }

    .primary-btn-3d .button-outer {
      position: relative;
      z-index: 1;
      border-radius: inherit;
      transition: box-shadow 300ms ease;
      will-change: box-shadow;
      box-shadow:
        0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7),
        0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35),
        0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
    }

    .primary-btn-3d:hover .button-outer {
      box-shadow:
        0 0 0 0 rgba(5, 5, 5, 0.7),
        0 0 0 0 rgba(5, 5, 5, 0.35),
        0 0 0 0 rgba(5, 5, 5, 0.18);
    }

    .primary-btn-3d .button-inner {
      --inset: 0.035em;
      position: relative;
      z-index: 1;
      border-radius: inherit;
      padding: 0 12px !important;
      height: 28px !important;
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
      clip-path: inset(0 0 0 0 round 6px);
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
      clip-path: inset(
        clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
          clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px
      );
    }

    .primary-btn-3d .button-inner span {
      position: relative;
      z-index: 4;
      font-family: "Inter", sans-serif;
      letter-spacing: -0.02em;
      font-weight: 700;
      font-size: 11.5px !important;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 5px !important;
      white-space: nowrap !important;
      word-break: keep-all !important;
      flex-shrink: 0 !important;
      transition: transform 250ms ease;
      will-change: transform;
      text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
      user-select: none;
    }

    .primary-btn-3d:hover .button-inner span {
      transform: scale(0.975);
    }

    .primary-btn-3d:active .button-inner {
      transform: scale(0.975);
    }

    html[data-theme="light"] .primary-btn-3d,
    [data-theme="light"] .primary-btn-3d {
      background-color: rgba(37, 99, 235, 0.25) !important;
      box-shadow:
        -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2),
        0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
    }

    html[data-theme="light"] .primary-btn-3d .button-outer,
    [data-theme="light"] .primary-btn-3d .button-outer {
      box-shadow:
        0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35),
        0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25),
        0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
    }

    html[data-theme="light"] .primary-btn-3d:hover .button-outer,
    [data-theme="light"] .primary-btn-3d:hover .button-outer {
      box-shadow:
        0 0 0 0 rgba(30, 58, 138, 0.35),
        0 0 0 0 rgba(30, 58, 138, 0.25),
        0 0 0 0 rgba(37, 99, 235, 0.15) !important;
    }

    html[data-theme="light"] .primary-btn-3d .button-inner,
    [data-theme="light"] .primary-btn-3d .button-inner {
      height: 28px !important;
      padding: 0 12px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow:
        0 1px 4px rgba(37, 99, 235, 0.22),
        inset 0 1px 1px rgba(255, 255, 255, 0.5),
        inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
    }

    html[data-theme="light"] .primary-btn-3d .button-inner span,
    [data-theme="light"] .primary-btn-3d .button-inner span {
      font-size: 11.5px !important;
      gap: 5px !important;
      color: #ffffff !important;
      text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
      font-weight: 700 !important;
    }

    /* Floating Dropdown Menu */
    .coa-dropdown-menu {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      background: #151b2b;
      border: 1px solid #263044;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      min-width: 220px;
      z-index: 1000;
      padding: 6px 0;
      overflow: hidden;
    }
    html[data-theme="light"] .coa-dropdown-menu,
    [data-theme="light"] .coa-dropdown-menu {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    }
    .coa-dropdown-item {
      padding: 9px 14px;
      font-size: 12.5px;
      font-weight: 500;
      color: #cbd5e1;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: background 0.15s, color 0.15s;
    }
    .coa-dropdown-item:hover {
      background: #1e293b;
      color: #ffffff;
    }
    html[data-theme="light"] .coa-dropdown-item,
    [data-theme="light"] .coa-dropdown-item {
      color: #334155;
    }
    html[data-theme="light"] .coa-dropdown-item:hover,
    [data-theme="light"] .coa-dropdown-item:hover {
      background: #f1f5f9;
      color: #0f172a;
    }

    /* Filter Bar (Matching ShippingRuleList) */
    .filter-bar {
      background: #151d27;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 8px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      min-height: 52px;
    }
    html[data-theme="light"] .filter-bar,
    [data-theme="light"] .filter-bar {
      background: #ffffff !important;
      border: 1px solid #e2e8f0 !important;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
    }
    .filter-group-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      flex: 1;
    }
    .filter-group-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .coa-company-select {
      height: 36px;
      border: 1px solid #263044;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      background: #0b0e17;
      color: #f8fafc;
      outline: none;
      padding: 0 12px;
      min-width: 250px;
      cursor: pointer;
      box-sizing: border-box;
      transition: all 0.2s;
      font-family: 'Inter', sans-serif;
    }
    .coa-company-select:focus {
      border-color: #3b82f6 !important;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2) !important;
    }
    html[data-theme="light"] .coa-company-select,
    [data-theme="light"] .coa-company-select {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
    }

    .coa-search-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }
    .coa-search-wrap svg {
      position: absolute;
      left: 10px;
      color: #64748b;
      pointer-events: none;
    }
    .coa-search-input {
      height: 36px;
      border: 1px solid #263044;
      border-radius: 8px;
      font-size: 12.5px;
      font-weight: 500;
      background: #0b0e17;
      color: #f8fafc;
      outline: none;
      padding: 0 12px 0 32px;
      width: 220px;
      box-sizing: border-box;
      transition: all 0.2s;
      font-family: 'Inter', sans-serif;
    }
    .coa-search-input:focus {
      border-color: #3b82f6 !important;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2) !important;
    }
    html[data-theme="light"] .coa-search-input,
    [data-theme="light"] .coa-search-input {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
    }

    /* Table Container (Matching ShippingRuleList) */
    .table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }

    .table-card {
      background: #131827;
      border: 1px solid #1e2638;
      border-radius: 14px;
      box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    html[data-theme="light"] .table-card,
    [data-theme="light"] .table-card {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
    }

    .table-scroll-container {
      overflow-y: auto;
      overflow-x: auto;
      flex: 1;
      min-height: 0;
      position: relative;
      display: flex;
      flex-direction: column;
      padding: 14px 18px;
    }
    .table-scroll-container::-webkit-scrollbar { width: 6px; height: 6px; }
    .table-scroll-container::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
    html[data-theme="light"] .table-scroll-container::-webkit-scrollbar-thumb,
    [data-theme="light"] .table-scroll-container::-webkit-scrollbar-thumb { background: #cbd5e1; }

    /* Sticky Tree Column Header */
    .coa-tree-header {
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 18px;
      background: #0f1422;
      border-bottom: 1px solid #1e2638;
      font-size: 11px;
      font-weight: 800;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      flex-shrink: 0;
      user-select: none;
    }
    html[data-theme="light"] .coa-tree-header,
    [data-theme="light"] .coa-tree-header {
      background: #f8fafc;
      border-bottom-color: #e2e8f0;
      color: #64748b;
    }

    /* Account Node Styles */
    .coa-node-wrapper {
      position: relative;
      transition: all 0.15s ease;
    }
    .coa-node-level-nested {
      border-left: 1px dashed #1e2638;
      margin-left: 20px;
      padding-left: 4px;
    }
    html[data-theme="light"] .coa-node-level-nested,
    [data-theme="light"] .coa-node-level-nested {
      border-left-color: #e2e8f0;
    }

    .coa-node-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 10px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.15s ease;
      min-height: 36px;
      box-sizing: border-box;
      user-select: none;
      gap: 8px;
      border: 1px solid transparent;
    }
    .coa-node-row:hover {
      background: #171e30;
    }
    html[data-theme="light"] .coa-node-row:hover,
    [data-theme="light"] .coa-node-row:hover {
      background: #f8fafc;
    }
    .coa-node-row.active-root {
      background: rgba(56, 189, 248, 0.08);
      border-color: rgba(56, 189, 248, 0.2);
    }
    html[data-theme="light"] .coa-node-row.active-root,
    [data-theme="light"] .coa-node-row.active-root {
      background: rgba(37, 99, 235, 0.05);
      border-color: rgba(37, 99, 235, 0.15);
    }

    .coa-node-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .coa-node-chevron {
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .coa-node-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .coa-node-title {
      font-size: 13.5px;
      font-family: 'Inter', sans-serif;
      color: #e2e8f0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .coa-node-title.is-root {
      font-size: 14px;
      font-weight: 700;
      color: #ffffff;
      font-family: 'DM Sans', sans-serif;
    }
    .coa-node-title.is-group {
      font-weight: 600;
      color: #f1f5f9;
    }
    .coa-node-title.is-ledger {
      font-weight: 500;
      color: #cbd5e1;
    }
    .coa-node-title.is-disabled {
      text-decoration: line-through;
      color: #64748b;
      opacity: 0.6;
    }
    html[data-theme="light"] .coa-node-title,
    [data-theme="light"] .coa-node-title {
      color: #334155;
    }
    html[data-theme="light"] .coa-node-title.is-root,
    [data-theme="light"] .coa-node-title.is-root {
      color: #0f172a;
    }
    html[data-theme="light"] .coa-node-title.is-group,
    [data-theme="light"] .coa-node-title.is-group {
      color: #1e293b;
    }

    .coa-node-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      margin-left: auto;
    }

    .coa-currency-badge {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 5px;
      background: rgba(56, 189, 248, 0.12);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.25);
      white-space: nowrap;
    }
    html[data-theme="light"] .coa-currency-badge,
    [data-theme="light"] .coa-currency-badge {
      background: #e0f2fe;
      color: #0284c7;
      border-color: #bae6fd;
    }

    .coa-type-badge {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 2px 6px;
      border-radius: 4px;
      background: rgba(100, 116, 139, 0.18);
      color: #94a3b8;
      border: 1px solid rgba(100, 116, 139, 0.25);
      white-space: nowrap;
    }
    html[data-theme="light"] .coa-type-badge,
    [data-theme="light"] .coa-type-badge {
      background: #f1f5f9;
      color: #64748b;
      border-color: #e2e8f0;
    }

    .coa-menu-btn {
      width: 26px;
      height: 26px;
      background: #151b2b;
      border: 1px solid #263044;
      border-radius: 6px;
      color: #94a3b8;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.15s;
      padding: 0;
    }
    .coa-menu-btn:hover {
      background: #1e293b;
      color: #ffffff;
      border-color: #3b4d6e;
    }
    html[data-theme="light"] .coa-menu-btn,
    [data-theme="light"] .coa-menu-btn {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #64748b;
    }
    html[data-theme="light"] .coa-menu-btn:hover,
    [data-theme="light"] .coa-menu-btn:hover {
      background: #f8fafc;
      color: #0f172a;
      border-color: #94a3b8;
    }

    .coa-node-input {
      height: 26px;
      padding: 0 8px;
      border-radius: 5px;
      border: 1px solid #3b82f6;
      background: #0b0e17;
      color: #ffffff;
      font-size: 13px;
      font-family: 'Inter', sans-serif;
      outline: none;
      min-width: 180px;
    }
    html[data-theme="light"] .coa-node-input,
    [data-theme="light"] .coa-node-input {
      background: #ffffff;
      color: #0f172a;
    }

    /* Loading Spinner */
    .coa-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      gap: 12px;
      color: #94a3b8;
      font-size: 13px;
      font-weight: 500;
    }
    .coa-spinner {
      width: 28px;
      height: 28px;
      border: 3px solid rgba(59, 130, 246, 0.2);
      border-top-color: #3b82f6;
      border-radius: 50%;
      animation: coaSpin 0.7s linear infinite;
    }
    @keyframes coaSpin {
      to { transform: rotate(360deg); }
    }

    /* Empty State (Matching ShippingRuleList) */
    .coa-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      gap: 8px;
      text-align: center;
    }
    .coa-empty-title {
      font-size: 15px;
      font-weight: 700;
      color: #f8fafc;
      font-family: 'DM Sans', sans-serif;
    }
    html[data-theme="light"] .coa-empty-title,
    [data-theme="light"] .coa-empty-title {
      color: #0f172a;
    }
    .coa-empty-desc {
      font-size: 13px;
      color: #94a3b8;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .coa-main-content {
        padding: 14px 12px;
        gap: 12px;
      }
      .page-action-bar {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
      }
      .page-title {
        font-size: 20px;
      }
      .action-group {
        width: 100%;
        justify-content: flex-start;
      }
      .filter-bar {
        flex-direction: column;
        align-items: stretch;
        padding: 10px;
      }
      .filter-group-left, .filter-group-right {
        width: 100%;
      }
      .coa-company-select, .coa-search-wrap, .coa-search-input {
        width: 100%;
        min-width: 0;
      }
      .coa-tree-header {
        padding: 0 12px;
      }
      .table-scroll-container {
        padding: 10px 12px;
      }
    }
`;

const ChartOfAccountsTreeView = () => {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [treeData, setTreeData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandAll, setExpandAll] = useState(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit'
  const [selectedParent, setSelectedParent] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [resetConsentOpen, setResetConsentOpen] = useState(false);
  const [resetConsentChecked, setResetConsentChecked] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [resettingAccounts, setResettingAccounts] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch Companies
  const fetchCompanies = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const comps = Array.isArray(data) ? data : data.data || [];
        setCompanies(comps);
        if (comps.length > 0 && !selectedCompany) {
          setSelectedCompany(comps[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to fetch companies", error);
    }
  }, [selectedCompany]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  // Fetch Tree Data
  const fetchTreeData = useCallback(async (companyId) => {
    if (!companyId) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/accounts/tree?company=${companyId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTreeData(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Failed to fetch COA tree", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCompany) {
      fetchTreeData(selectedCompany);
    }
  }, [selectedCompany, fetchTreeData]);

  // Close Financial Statements dropdown on click outside
  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  const handleAddChild = (parentAccount) => {
    setModalMode('add');
    setSelectedParent(parentAccount);
    setSelectedAccount(null);
    setIsModalOpen(true);
  };

  const handleEditAccount = (account) => {
    setModalMode('edit');
    setSelectedParent(null);
    setSelectedAccount(account);
    setIsModalOpen(true);
  };

  const handleDeleteAccount = async (account) => {
    if (!window.confirm(`Are you sure you want to delete the account "${account.account_name}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/accounts/${account.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchTreeData(selectedCompany);
      } else {
        const data = await res.json();
        alert(`Error: ${data.detail || 'Could not delete account'}`);
      }
    } catch (error) {
      console.error("Failed to delete account", error);
      alert("Network error occurred while deleting account.");
    }
  };

  const handleRenameAccount = async (node, newName) => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/accounts/${node.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ account_name: newName })
      });
      if (res.ok) {
        fetchTreeData(selectedCompany);
      } else {
        const data = await res.json();
        alert(`Error: ${data.detail || 'Could not rename account'}`);
      }
    } catch (error) {
      console.error("Failed to rename account", error);
      alert("Network error occurred while renaming account.");
    }
  };

  const handleModalSuccess = () => {
    setIsModalOpen(false);
    fetchTreeData(selectedCompany);
  };

  const handleResetAccounts = () => {
    setResetConsentChecked(false);
    setResetConfirmText('');
    setResetConsentOpen(true);
  };

  const handleConfirmResetAccounts = async () => {
    if (!resetConsentChecked || resetConfirmText.trim() !== 'RESET' || resettingAccounts) {
      return;
    }
    setResettingAccounts(true);
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/accounts/reset?company=${selectedCompany}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ consent_accepted: true })
      });
      if (res.ok) {
        setResetConsentOpen(false);
        alert("Accounts reset successfully!");
        fetchTreeData(selectedCompany);
      } else {
        const data = await res.json();
        alert(`Error: ${data.detail || 'Could not reset accounts'}`);
      }
    } catch (error) {
      console.error("Failed to reset accounts", error);
      alert("Network error occurred while resetting accounts.");
    } finally {
      setResettingAccounts(false);
    }
  };

  // Calculate total count
  const totalCount = useMemo(() => {
    const countNodes = (nodes) => {
      let count = 0;
      for (const n of nodes) {
        count += 1;
        if (n.children && n.children.length > 0) {
          count += countNodes(n.children);
        }
      }
      return count;
    };
    return countNodes(treeData);
  }, [treeData]);

  const financialStatementsList = [
    'Trial Balance',
    'General Ledger',
    'Balance Sheet',
    'Profit and Loss Statement',
    'Cash Flow',
    'Accounts Payable',
    'Accounts Receivable'
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="coa-app-container">
        <div className="coa-main-content">
          {/* Page Header (Matching ShippingRuleList layout) */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">Chart of Accounts</h1>
              <p className="page-subtitle">Manage company account hierarchy, ledgers, and financial structure</p>
            </div>

            <div className="action-group">
              {/* Refresh Button */}
              <button
                type="button"
                className="icon-btn"
                onClick={() => fetchTreeData(selectedCompany)}
                title="Refresh Tree"
              >
                <RefreshCw size={13} className={loading ? "spin" : ""} />
              </button>

              {/* Financial Statements Dropdown Button */}
              <div style={{ position: 'relative' }} ref={dropdownRef}>
                <button
                  type="button"
                  className="coa-action-btn"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  title="View Financial Statements"
                >
                  <Settings size={14} style={{ color: '#38bdf8' }} />
                  <span>Financial Statements</span>
                  <ChevronDown size={13} style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
                </button>

                {isDropdownOpen && (
                  <div className="coa-dropdown-menu">
                    {financialStatementsList.map(item => (
                      <div
                        key={item}
                        className="coa-dropdown-item"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reset Accounts Button */}
              <button
                type="button"
                className="coa-danger-btn"
                onClick={handleResetAccounts}
                title="Reset to country defaults"
              >
                <RotateCcw size={13} />
                <span>Reset Accounts</span>
              </button>

              {/* New Account 3D Button (Matching ShippingRuleList) */}
              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => {
                  setModalMode('add');
                  setSelectedParent(null);
                  setSelectedAccount(null);
                  setIsModalOpen(true);
                }}
                title="Create New Account"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={13} strokeWidth={3} />
                      New Account
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar (Company Selector & Search) */}
          <div className="filter-bar">
            <div className="filter-group-left">
              {/* Company Selector */}
              <select
                className="coa-company-select"
                value={selectedCompany}
                onChange={e => setSelectedCompany(e.target.value)}
              >
                {companies.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.company_name}
                  </option>
                ))}
              </select>

              {/* Search accounts */}
              <div className="coa-search-wrap">
                <Search size={14} />
                <input
                  type="text"
                  className="coa-search-input"
                  placeholder="Search accounts..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Table Card (Matching ShippingRuleList layout) */}
          <div className="table-wrapper">
            <div className="table-card">
              {/* Tree Header Row */}
              <div className="coa-tree-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>Account Hierarchy</span>
                  {totalCount > 0 && (
                    <span style={{
                      background: 'rgba(56, 189, 248, 0.15)',
                      color: '#38bdf8',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      fontSize: '10px'
                    }}>
                      {totalCount} total
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '24px' }}>
                  <span style={{ width: '100px', textAlign: 'right' }}>Type</span>
                </div>
              </div>

              {/* Scroll Container with Account Tree */}
              <div className="table-scroll-container">
                {loading ? (
                  <div className="coa-loading">
                    <div className="coa-spinner" />
                    <span>Loading Chart of Accounts...</span>
                  </div>
                ) : treeData.length > 0 ? (
                  <div>
                    {treeData.map(node => (
                      <AccountNode
                        key={node.id}
                        node={node}
                        onAddChild={handleAddChild}
                        onEdit={handleEditAccount}
                        onDelete={handleDeleteAccount}
                        onRename={handleRenameAccount}
                        level={0}
                        searchTerm={searchTerm}
                        expandAll={expandAll}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="coa-empty">
                    <FolderTree size={36} style={{ color: '#64748b', opacity: 0.5, marginBottom: '6px' }} />
                    <div className="coa-empty-title">No accounts found</div>
                    <div className="coa-empty-desc">
                      No accounts configured for this company. Click "New Account" or "Reset Accounts" to setup default accounts.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Account Modal (Existing functionality preserved) */}
        {isModalOpen && (
          <AccountModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            isEditing={modalMode === 'edit'}
            initialData={
              modalMode === 'edit'
                ? selectedAccount
                : { parent_account: selectedParent?.id, company: selectedCompany }
            }
            onSuccess={handleModalSuccess}
          />
        )}

        {/* Reset Accounts Consent Letter Modal */}
        {resetConsentOpen && (
          <div
            onClick={(e) => { if (e.target === e.currentTarget && !resettingAccounts) setResetConsentOpen(false); }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.6)',
              zIndex: 100050,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              boxSizing: 'border-box'
            }}
          >
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '540px',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.28)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                  Chart of Accounts Reset — Consent Letter
                </h3>
                <button
                  type="button"
                  disabled={resettingAccounts}
                  onClick={() => setResetConsentOpen(false)}
                  style={{ background: 'none', border: 'none', fontSize: '20px', lineHeight: 1, cursor: 'pointer', color: '#64748b' }}
                >
                  ×
                </button>
              </div>
              <div style={{ padding: '20px', fontSize: '13.5px', lineHeight: 1.6, color: '#334155', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 14px', color: '#991b1b' }}>
                  <strong>Consent &amp; Acknowledgment:</strong> By proceeding, you authorize the system to permanently delete all existing Chart of Accounts entries for the selected company and re-seed the default country-based template. This action cannot be undone (and is blocked if journal transactions already exist).
                </div>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontWeight: 500, color: '#0f172a' }}>
                  <input
                    type="checkbox"
                    checked={resetConsentChecked}
                    onChange={(e) => setResetConsentChecked(e.target.checked)}
                    style={{ marginTop: '3px' }}
                  />
                  <span>I have read and agree to the consent letter above and confirm resetting the Chart of Accounts.</span>
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#475569' }}>
                    Type <code>RESET</code> to confirm
                  </label>
                  <input
                    type="text"
                    value={resetConfirmText}
                    onChange={(e) => setResetConfirmText(e.target.value)}
                    placeholder="RESET"
                    style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>
              <div style={{ padding: '14px 20px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px', background: '#f8fafc' }}>
                <button
                  type="button"
                  disabled={resettingAccounts}
                  onClick={() => setResetConsentOpen(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#334155' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!resetConsentChecked || resetConfirmText.trim() !== 'RESET' || resettingAccounts}
                  onClick={handleConfirmResetAccounts}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    background: (!resetConsentChecked || resetConfirmText.trim() !== 'RESET' || resettingAccounts) ? '#fca5a5' : '#dc2626',
                    color: '#fff',
                    cursor: (!resetConsentChecked || resetConfirmText.trim() !== 'RESET' || resettingAccounts) ? 'not-allowed' : 'pointer',
                    fontSize: '13px',
                    fontWeight: 600
                  }}
                >
                  {resettingAccounts ? 'Resetting...' : 'Confirm Reset Accounts'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ChartOfAccountsTreeView;