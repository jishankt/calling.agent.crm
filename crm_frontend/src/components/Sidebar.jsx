import { useNavigate, useLocation, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { API_BASE_URL } from "../config";
import { ChevronRight, ChevronLeft, ChevronDown } from "lucide-react";
import { IconMap } from "../utils/IconMap";
import { getDoctypeAlias } from "../utils/doctypeAliases";
import { usePermissions } from "../hooks/usePermissions";
import OctopusEyeTracker from "./common/OctopusEyeTracker";
import octopusWordmark from "../assets/octopus_suites_wordmark.png";

import { PAGES } from "./navbar/Navbar";

const sidebarStyles = `
  .sidebar {
    width: 76px;
    height: 100%;
    background: #0b0f19;
    color: #9ca3af;
    display: flex;
    flex-direction: column;
    align-items: center;
    border-right: 1px solid #1f2937;
    transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    flex-shrink: 0;
    z-index: 100;
    font-family: 'Inter', sans-serif;
    position: relative;
    overflow: visible !important;
    touch-action: pan-y !important;
  }

  .sidebar.expanded {
    width: 240px;
    align-items: stretch;
  }

  .sidebar-header {
    height: 72px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    border-bottom: 1px solid #1f2937;
    position: relative;
  }

  .brand-logo-container {
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    text-decoration: none !important;
    transition: transform 0.2s ease;
  }

  .brand-logo-container:hover {
    transform: scale(1.05);
  }

  .brand-logo-k {
    font-family: 'Inter', sans-serif;
    font-weight: 800;
    font-size: 16px;
    color: #ec4899;
    line-height: 1;
  }

  .brand-logo-sub {
    font-size: 7px;
    font-weight: 800;
    color: #ec4899;
    letter-spacing: 0.5px;
    margin-top: 1px;
  }

  .brand-expanded-text {
    display: flex;
    flex-direction: column;
    margin-left: 12px;
  }
  .brand-expanded-text h1 {
    font-size: 17px;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
    white-space: nowrap;
  }
  .brand-wordmark-img {
    height: 24px;
    width: auto;
    max-width: 145px;
    object-fit: contain;
    display: block;
    filter: brightness(0) invert(1);
    user-select: none;
    pointer-events: none;
  }
  .brand-expanded-text span {
    font-size: 11px;
    color: #ec4899;
    font-weight: 600;
  }

  .toggle-btn {
    position: absolute;
    right: -12px;
    top: 24px;
    width: 24px;
    height: 24px;
    background: #1f2937;
    border: 1px solid #374151;
    border-radius: 50%;
    color: #9ca3af;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 1000 !important;
    transition: color 0.15s, background-color 0.15s;
  }
  .toggle-btn:hover {
    color: #ffffff;
    background: #374151;
  }

  .sidebar *::-webkit-scrollbar,
  .sidebar::-webkit-scrollbar,
  .nav-items-container::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
    background: transparent !important;
  }

  .nav-items-container {
    flex: 1;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    padding: 12px 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: center;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    touch-action: pan-y !important;
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
  }

  .sidebar.expanded .nav-items-container {
    padding: 12px 10px;
    align-items: stretch;
  }

  .category-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100% !important;
    max-width: 100% !important;
    overflow: visible !important;
    box-sizing: border-box !important;
  }

  .category-header {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #6b7280;
    padding: 12px 14px 4px 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: all 0.15s ease;
  }

  .category-header.drag-over-module {
    border-top: 2px solid #ec4899 !important;
    background: rgba(236, 72, 153, 0.1) !important;
    border-radius: 6px;
  }

  .category-header.is-dragging {
    opacity: 0.4;
  }

  .category-divider {
    height: 1px;
    background: #1f2937;
    width: 32px;
    margin: 6px auto;
  }

  .nav-item-box {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100% !important;
    max-width: 100% !important;
    overflow: visible !important;
    box-sizing: border-box !important;
  }

  .nav-item {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #9ca3af;
    text-decoration: none !important;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    background: transparent;
    border: 1px solid transparent;
  }

  .sidebar.expanded .nav-item {
    width: 100%;
    height: 38px;
    justify-content: flex-start;
    padding: 0 14px;
    gap: 12px;
    border-radius: 10px;
  }

  .nav-item:hover {
    background: rgba(255, 255, 255, 0.06);
    color: #ffffff;
  }

  .nav-item.drag-over-doctype {
    border-top: 2px solid #ec4899 !important;
    background: rgba(236, 72, 153, 0.12) !important;
  }

  .nav-item.is-dragging {
    opacity: 0.35;
  }

  .nav-item.active {
    background-image: url('/sidebar-dark-active-bg.webp') !important;
    background-size: cover !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
    color: #ffffff;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    border-color: rgba(255, 255, 255, 0.2);
  }

  .sidebar.expanded .nav-item.active {
    border-radius: 9999px;
    padding: 4px 14px 4px 5px;
    gap: 10px;
  }

  .nav-item.active:hover {
    filter: brightness(1.1);
  }

  .nav-icon-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  /* White Perfect Circle for Active Icon in Dark Theme */
  .nav-item.active .nav-icon-wrapper {
    background-color: #ffffff;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .nav-item.active .nav-icon-wrapper svg {
    color: #0b0f19;
    stroke: #0b0f19;
    width: 16px;
    height: 16px;
  }

  .nav-item svg {
    width: 20px;
    height: 20px;
    stroke-width: 2;
    transition: transform 0.2s ease;
  }

  .nav-item:hover svg {
    transform: scale(1.1);
  }

  .nav-item-label {
    font-size: 13.5px;
    font-weight: 500;
    white-space: nowrap;
  }

  /* Tooltip for Collapsed Sidebar */
  .tooltip {
    position: absolute;
    left: calc(100% + 12px);
    top: 50%;
    transform: translateY(-50%);
    background: #1f2937;
    color: #ffffff;
    font-size: 12px;
    font-weight: 600;
    padding: 6px 12px;
    border-radius: 6px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
    border: 1px solid #374151;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.15s ease, visibility 0.15s ease;
    z-index: 1000;
  }

  .tooltip::before {
    content: '';
    position: absolute;
    right: 100%;
    top: 50%;
    transform: translateY(-50%);
    border-width: 5px;
    border-style: solid;
    border-color: transparent #1f2937 transparent transparent;
  }

  .nav-item-box:hover .tooltip {
    opacity: 1;
    visibility: visible;
  }

  .module-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100% !important;
    box-sizing: border-box !important;
    margin-top: 6px;
  }
  
  .module-label {
    padding: 8px 14px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #6b7280;
    letter-spacing: 0.5px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: color 0.2s, background-color 0.2s;
    border-radius: 8px;
    user-select: none;
  }
  
  .module-label:hover {
    color: #f9fafb;
    background-color: rgba(255, 255, 255, 0.04);
  }

  .module-label svg {
    transition: transform 0.2s ease;
  }

  .module-doctypes {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 100%;
    box-sizing: border-box;
  }

  /* Sub-item (doctype item inside module group) */
  .sidebar.expanded .module-doctypes .nav-item {
    padding-left: 20px;
    height: 36px;
  }

  .sidebar-footer {
    padding: 14px 18px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top: 1px solid #1f2937;
    font-size: 11px;
    color: #6b7280;
    font-weight: 600;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  .sidebar.expanded .sidebar-footer {
    justify-content: space-between;
  }

  .sidebar-footer-text {
    display: none;
    letter-spacing: 0.5px;
  }

  .sidebar.expanded .sidebar-footer-text {
    display: inline-block;
  }

  .sidebar-footer .edit-icon {
    cursor: pointer;
    transition: color 0.2s, transform 0.2s;
    color: #6b7280;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .sidebar-footer .edit-icon:hover {
    color: #f9fafb;
    transform: scale(1.1);
  }

  /* Tablet & Medium Screen — 600px to 1023px: compact icon sidebar in flow, overlay drawer when expanded */
  @media (min-width: 600px) and (max-width: 1023px) {
    .sidebar {
      width: 76px !important;
    }

    .sidebar.expanded {
      position: fixed !important;
      left: 0 !important;
      top: 0 !important;
      bottom: 0 !important;
      height: 100vh !important;
      width: 240px !important;
      z-index: 1001 !important;
      box-shadow: 8px 0 25px rgba(0, 0, 0, 0.45) !important;
    }

    .sidebar-backdrop {
      display: block;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(2px);
      -webkit-backdrop-filter: blur(2px);
      z-index: 1000;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .sidebar-backdrop.active {
      opacity: 1;
      pointer-events: auto;
    }
  }

  .sidebar-backdrop {
    display: none;
  }

  /* Mobile — Below 600px: Off-canvas navigation */
  @media (max-width: 599px) {
    .sidebar-backdrop {
      display: block;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(2px);
      -webkit-backdrop-filter: blur(2px);
      z-index: 998;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .sidebar-backdrop.active {
      opacity: 1;
      pointer-events: auto;
    }

    .sidebar {
      position: fixed;
      left: 0;
      top: 50px;
      bottom: 0;
      height: calc(100vh - 50px) !important;
      z-index: 999;
      transform: translateX(-100%);
      transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s ease;
      box-shadow: 8px 0 25px rgba(0, 0, 0, 0.45);
      border-right: 1px solid #1f2937;
    }

    .sidebar.expanded {
      transform: translateX(0);
      width: 175px;
    }

    .sidebar-header {
      height: 52px;
      padding: 0 10px;
    }

    .brand-expanded-text {
      margin-left: 8px;
    }

    .brand-expanded-text h1 {
      font-size: 14px;
    }

    .brand-expanded-text span {
      font-size: 9.5px;
    }

    .sidebar.expanded .nav-items-container {
      padding: 8px 6px;
    }

    .sidebar.expanded .nav-item {
      height: 34px;
      padding: 0 8px;
      gap: 8px;
    }

    .sidebar.expanded .nav-item.active {
      padding: 2px 10px 2px 3px;
      gap: 6px;
    }

    .nav-item.active .nav-icon-wrapper {
      width: 28px !important;
      height: 28px !important;
    }

    .nav-item.active .nav-icon-wrapper svg {
      width: 14px !important;
      height: 14px !important;
    }

    .nav-item-label {
      font-size: 11.5px;
    }

    .category-header {
      font-size: 9.5px;
      padding: 6px 8px 2px 8px;
    }

    .toggle-btn {
      right: -22px;
      top: 15px;
      width: 20px;
      height: 20px;
      background: #1f2937;
      border: 1px solid #374151;
      box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.35);
    }

    html[data-theme="light"] .sidebar.expanded .nav-item.active,
    [data-theme="light"] .sidebar.expanded .nav-item.active {
      padding: 2px 10px 2px 3px !important;
      gap: 6px !important;
    }

    html[data-theme="light"] .nav-item.active .nav-icon-wrapper,
    [data-theme="light"] .nav-item.active .nav-icon-wrapper {
      width: 28px !important;
      height: 28px !important;
    }

    html[data-theme="light"] .nav-item.active .nav-icon-wrapper svg,
    [data-theme="light"] .nav-item.active .nav-icon-wrapper svg {
      width: 14px !important;
      height: 14px !important;
    }
  }

  @media (max-width: 380px) {
    .sidebar.expanded {
      width: 165px;
    }

    .sidebar.expanded .nav-item {
      height: 32px;
      padding: 0 6px;
      gap: 6px;
    }

    .nav-item-label {
      font-size: 11px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     KYLECRM SELF-CONTAINED LIGHT THEME OVERRIDES FOR SIDEBAR
     (Ensures Sidebar looks stunning in Light Theme even if isolated)
  ───────────────────────────────────────────────────────────── */
  html[data-theme="light"] .sidebar,
  [data-theme="light"] .sidebar {
    background-color: #ffffff !important;
    color: #475569 !important;
    border-right: 1px solid #e2e8f0 !important;
    box-shadow: 1px 0 6px rgba(0, 0, 0, 0.02) !important;
  }

  html[data-theme="light"] .sidebar-header,
  [data-theme="light"] .sidebar-header {
    background-color: #ffffff !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .brand-expanded-text h1,
  [data-theme="light"] .brand-expanded-text h1 {
    color: #08296e !important;
  }

  html[data-theme="light"] .brand-wordmark-img,
  [data-theme="light"] .brand-wordmark-img {
    filter: none !important;
  }

  html[data-theme="light"] .brand-expanded-text span,
  [data-theme="light"] .brand-expanded-text span {
    color: #64748b !important;
  }

  html[data-theme="light"] .toggle-btn,
  [data-theme="light"] .toggle-btn {
    background-color: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #475569 !important;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05) !important;
  }

  html[data-theme="light"] .toggle-btn:hover,
  [data-theme="light"] .toggle-btn:hover {
    background-color: #f1f5f9 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .category-header,
  [data-theme="light"] .category-header {
    color: #64748b !important;
  }

  html[data-theme="light"] .category-divider,
  [data-theme="light"] .category-divider {
    background-color: #e2e8f0 !important;
  }

  html[data-theme="light"] .nav-item,
  [data-theme="light"] .nav-item {
    color: #475569 !important;
    font-weight: 500 !important;
  }

  html[data-theme="light"] .nav-item:hover,
  [data-theme="light"] .nav-item:hover {
    background-color: #f1f5f9 !important;
    color: #0f172a !important;
  }

  /* Compact Black Active Pill + White Rounded Icon Container in Light Mode */
  html[data-theme="light"] .nav-item.active,
  [data-theme="light"] .nav-item.active {
    background: #0f172a !important;
    background-image: none !important;
    color: #ffffff !important;
    border-radius: 9999px !important;
    box-shadow: 0 6px 16px -2px rgba(15, 23, 42, 0.25) !important;
    border: 1px solid transparent !important;
  }

  html[data-theme="light"] .sidebar.expanded .nav-item.active,
  [data-theme="light"] .sidebar.expanded .nav-item.active {
    border-radius: 9999px !important;
    padding: 4px 14px 4px 5px !important;
    gap: 10px !important;
  }

  html[data-theme="light"] .nav-item.active:hover,
  [data-theme="light"] .nav-item.active:hover {
    background: #020617 !important;
    color: #ffffff !important;
  }

  /* Small White Perfect Circle Container for Active Icon */
  html[data-theme="light"] .nav-item.active .nav-icon-wrapper,
  [data-theme="light"] .nav-item.active .nav-icon-wrapper {
    background-color: #ffffff !important;
    width: 32px !important;
    height: 32px !important;
    border-radius: 50% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    flex-shrink: 0 !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12) !important;
  }

  /* Dark/Black Icon inside White Container */
  html[data-theme="light"] .nav-item.active .nav-icon-wrapper svg,
  html[data-theme="light"] .nav-item.active .nav-icon-wrapper svg path,
  html[data-theme="light"] .nav-item.active .nav-icon-wrapper svg circle,
  html[data-theme="light"] .nav-item.active .nav-icon-wrapper svg polyline,
  html[data-theme="light"] .nav-item.active .nav-icon-wrapper svg line,
  html[data-theme="light"] .nav-item.active .nav-icon-wrapper svg rect,
  [data-theme="light"] .nav-item.active .nav-icon-wrapper svg,
  [data-theme="light"] .nav-item.active .nav-icon-wrapper svg path,
  [data-theme="light"] .nav-item.active .nav-icon-wrapper svg circle,
  [data-theme="light"] .nav-item.active .nav-icon-wrapper svg polyline,
  [data-theme="light"] .nav-item.active .nav-icon-wrapper svg line,
  [data-theme="light"] .nav-item.active .nav-icon-wrapper svg rect {
    color: #0f172a !important;
    stroke: #0f172a !important;
    width: 16px !important;
    height: 16px !important;
  }

  /* Pure White Label Text for Active Item */
  html[data-theme="light"] .nav-item.active .nav-item-label,
  [data-theme="light"] .nav-item.active .nav-item-label {
    color: #ffffff !important;
    font-weight: 600 !important;
  }

  html[data-theme="light"] .tooltip,
  [data-theme="light"] .tooltip {
    background-color: #0f172a !important;
    color: #ffffff !important;
    border-color: #334155 !important;
  }

  @media (max-width: 1023px) {
    html[data-theme="light"] .sidebar,
    [data-theme="light"] .sidebar {
      background-color: #ffffff !important;
      border-right: 1px solid #e2e8f0 !important;
      box-shadow: 8px 0 25px rgba(0, 0, 0, 0.08) !important;
    }

    html[data-theme="light"] .toggle-btn,
    [data-theme="light"] .toggle-btn {
      background: #ffffff !important;
      border: 1px solid #cbd5e1 !important;
      box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.1) !important;
    }
  }
`;

const CATEGORIES = [
  {
    title: "MAIN",
    items: [
      {
        id: 'dashboard',
        name: 'Dashboard',
        path: '/dashboard',
        icon: (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        )
      },
      {
        id: 'calendar',
        name: 'Calendar',
        path: '/calendar',
        icon: (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        )
      },
    ]
  }
];

// Helper to provide appropriate individual icons for each doctype/item
const getDoctypeIcon = (dt, mod) => {
  if (dt?.icon && IconMap[dt.icon]) {
    const CustomIcon = IconMap[dt.icon];
    return <CustomIcon size={18} strokeWidth={2} />;
  }

  const name = (dt?.name || '').toLowerCase();
  const label = (dt?.label || '').toLowerCase();

  // Lead
  if (name === 'lead' || label === 'lead') {
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <line x1="19" y1="8" x2="19" y2="14" />
        <line x1="22" y1="11" x2="16" y2="11" />
      </svg>
    );
  }

  // Opportunity / Deal
  if (name.includes('opportunity') || label.includes('opportunity') || name.includes('deal') || label.includes('deal')) {
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    );
  }

  // Customer
  if (name.includes('customer') || label.includes('customer')) {
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    );
  }

  // Quotation
  if (name.includes('quotation') || label.includes('quotation')) {
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    );
  }

  // Sales Order / Order
  if (name.includes('order') || label.includes('order')) {
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    );
  }

  // Invoice / Payment / Accounts
  if (name.includes('invoice') || label.includes('invoice') || name.includes('payment') || label.includes('payment')) {
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    );
  }

  // Supplier
  if (name.includes('supplier') || label.includes('supplier')) {
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    );
  }

  // User / Employee
  if (name.includes('user') || label.includes('user') || name.includes('employee') || label.includes('employee')) {
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }

  // Generic document / fallback
  return (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
};

const Sidebar = ({ currentModule }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { hasPermission, loaded: permissionsLoaded, isAdmin } = usePermissions();
  const [sidebarData, setSidebarData] = useState([]);
  const [expandedModules, setExpandedModules] = useState({});
  const [isExpanded, setIsExpanded] = useState(false);
  const [dragItem, setDragItem] = useState(null);
  const [dragOverItem, setDragOverItem] = useState(null);

  const handleDragStart = (e, type, item, parentId = null) => {
    setDragItem({ type, id: item.id, parentId });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", item.id);
  };

  const handleDragOver = (e, type, item, parentId = null) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragItem) return;
    if (dragItem.type !== type) return;
    if (type === 'doctype' && dragItem.parentId !== parentId) return;

    if (!dragOverItem || dragOverItem.id !== item.id) {
      setDragOverItem({ type, id: item.id, parentId });
    }
  };

  const handleDrop = async (e, type, item, parentId = null) => {
    e.preventDefault();
    e.stopPropagation();

    if (!dragItem || dragItem.id === item.id) {
      setDragItem(null);
      setDragOverItem(null);
      return;
    }

    if (dragItem.type !== type) {
      setDragItem(null);
      setDragOverItem(null);
      return;
    }

    const newSidebarData = [...sidebarData];

    if (type === 'module') {
      const draggedIndex = newSidebarData.findIndex(m => m.id === dragItem.id);
      const targetIndex = newSidebarData.findIndex(m => m.id === item.id);

      if (draggedIndex > -1 && targetIndex > -1) {
        const [movedItem] = newSidebarData.splice(draggedIndex, 1);
        newSidebarData.splice(targetIndex, 0, movedItem);
        setSidebarData(newSidebarData);
        localStorage.setItem('sidebar_customized', 'true');

        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        const headers = { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) };
        try {
          await fetch(`${API_BASE_URL}/modules/reorder`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ module_ids: newSidebarData.map(m => m.id) })
          });
        } catch (err) {
          console.error("Reorder modules failed", err);
        }
      }
    } else if (type === 'doctype') {
      if (dragItem.parentId !== parentId) {
        setDragItem(null);
        setDragOverItem(null);
        return;
      }
      const moduleIndex = newSidebarData.findIndex(m => m.id === parentId);
      if (moduleIndex > -1) {
        const mod = { ...newSidebarData[moduleIndex] };
        const newDoctypes = [...mod.doctypes];
        const draggedIndex = newDoctypes.findIndex(d => d.id === dragItem.id);
        const targetIndex = newDoctypes.findIndex(d => d.id === item.id);

        if (draggedIndex > -1 && targetIndex > -1) {
          const [movedItem] = newDoctypes.splice(draggedIndex, 1);
          newDoctypes.splice(targetIndex, 0, movedItem);
          mod.doctypes = newDoctypes;
          newSidebarData[moduleIndex] = mod;
          setSidebarData(newSidebarData);
          localStorage.setItem('sidebar_customized', 'true');

          const token = localStorage.getItem('token') || localStorage.getItem('access_token');
          const headers = { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) };
          try {
            await fetch(`${API_BASE_URL}/modules/reorder-doctypes`, {
              method: 'POST',
              headers,
              body: JSON.stringify({ doctype_ids: newDoctypes.map(d => d.id) })
            });
          } catch (err) {
            console.error("Reorder doctypes failed", err);
          }
        }
      }
    }

    setDragItem(null);
    setDragOverItem(null);
  };

  const handleDragEnd = () => {
    setDragItem(null);
    setDragOverItem(null);
  };

  useEffect(() => {
    const fetchSidebar = async () => {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      try {
        const res = await fetch(`${API_BASE_URL}/modules/sidebar`, { headers });
        if (res.ok) {
          const response = await res.json();
          const rawData = Array.isArray(response) ? response : (response.data || []);
          const finalData = rawData;
          setSidebarData(finalData || []);

          // Expand all by default initially
          const initialExpanded = {};
          (finalData || []).forEach(mod => {
            initialExpanded[mod.id] = true;
          });
          setExpandedModules(initialExpanded);
        }
      } catch (err) {
        console.error("Failed to fetch sidebar", err);
      }
    };
    fetchSidebar();
  }, []);

  // Automatically collapse sidebar on mobile & medium screens when route changes
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setIsExpanded(false);
    }
  }, [location.pathname]);

  const toggleModule = (id) => {
    setExpandedModules(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const resolveRoute = (modName, dt) => {
    if (dt.route) return dt.route;

    const match = PAGES.find(p => {
      const pTitle = p.title.toLowerCase();
      const dtName = dt.name.toLowerCase();
      return pTitle === dtName || pTitle === dtName + 's' || pTitle === dtName + ' list';
    });

    if (match) return match.path;
    return `/app/${modName}/${dt.name}`;
  };

  const isPathActive = (item) => {
    if (currentModule) return currentModule === item.id;
    const currentPath = location.pathname;
    if (item.path === '/dashboard') return currentPath === '/dashboard';
    return currentPath.startsWith(item.path);
  };

  return (
    <>
      <style>{sidebarStyles}</style>
      <div
        className={`sidebar-backdrop ${isExpanded ? 'active' : ''}`}
        onClick={() => setIsExpanded(false)}
      />
      <div className={`sidebar ${isExpanded ? 'expanded' : ''}`}>
        <button className="toggle-btn" onClick={() => setIsExpanded(!isExpanded)} title={isExpanded ? "Collapse Sidebar" : "Expand Sidebar"}>
          {isExpanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>

        <div className="sidebar-header">
          <Link to="/dashboard" className="brand-logo-container">
            <OctopusEyeTracker variant="icon-only" size="sm" maxWidth="38px" />
          </Link>
          {isExpanded && (
            <div className="brand-expanded-text">
              <img src={octopusWordmark} alt="Octopus Suites" className="brand-wordmark-img" />
            </div>
          )}
        </div>

        <div className="nav-items-container" onScroll={(e) => { e.currentTarget.scrollLeft = 0; }}>
          {/* Always render default CATEGORIES (MAIN, SALES, MANAGEMENT) */}
          {CATEGORIES.map((category, catIdx) => (
            <div key={category.title} className="category-group">
              {isExpanded ? (
                <div className="category-header">{category.title}</div>
              ) : (
                catIdx > 0 && <div className="category-divider" />
              )}
              {category.items.map((item) => {
                const active = isPathActive(item);
                return (
                  <div key={item.id} className="nav-item-box">
                    <Link
                      to={item.path}
                      className={`nav-item ${active ? 'active' : ''}`}
                    >
                      <span className="nav-icon-wrapper">{item.icon}</span>
                      {isExpanded && <span className="nav-item-label">{item.name}</span>}
                    </Link>
                    {!isExpanded && <div className="tooltip">{item.name}</div>}
                  </div>
                );
              })}
            </div>
          ))}

          {/* Dynamic Module Groups (if any exist from /api/modules/sidebar) */}
          {sidebarData && sidebarData.length > 0 && sidebarData.map((mod) => (
            <div key={mod.id} className="category-group" style={{ marginTop: '10px' }}>
              {isExpanded ? (
                <div
                  className={`category-header ${dragOverItem && dragOverItem.type === 'module' && dragOverItem.id === mod.id ? 'drag-over-module' : ''} ${dragItem && dragItem.type === 'module' && dragItem.id === mod.id ? 'is-dragging' : ''}`}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'grab' }}
                  onClick={() => toggleModule(mod.id)}
                  draggable
                  onDragStart={(e) => handleDragStart(e, 'module', mod)}
                  onDragOver={(e) => handleDragOver(e, 'module', mod)}
                  onDrop={(e) => handleDrop(e, 'module', mod)}
                  onDragEnd={handleDragEnd}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {(() => {
                      let IconComponent = IconMap.Grid;
                      if (mod.icon && IconMap[mod.icon]) {
                        IconComponent = IconMap[mod.icon];
                      } else if (mod.name.toLowerCase() === 'crm') {
                        IconComponent = IconMap.Briefcase;
                      } else if (mod.name.toLowerCase() === 'sales') {
                        IconComponent = IconMap.TrendingUp;
                      } else if (mod.name.toLowerCase() === 'purchase') {
                        IconComponent = IconMap.ShoppingCart;
                      } else if (mod.name.toLowerCase() === 'team') {
                        IconComponent = IconMap.Users;
                      }
                      return <IconComponent size={14} strokeWidth={2} />;
                    })()}
                    <span>{mod.label}</span>
                  </div>
                  <ChevronDown
                    size={13}
                    style={{ transform: expandedModules[mod.id] ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 0.2s ease' }}
                  />
                </div>
              ) : (
                <div className="category-divider" />
              )}

              {(!isExpanded || expandedModules[mod.id]) && (mod.doctypes || [])
                .filter((dt) => {
                  if (!permissionsLoaded || isAdmin) return true;
                  return hasPermission(dt.name, 'read');
                })
                .map((dt) => {
                const route = resolveRoute(mod.name, dt);
                const active = currentModule === dt.id || location.pathname.startsWith(route);
                const displayName = getDoctypeAlias(dt.name) || dt.label || dt.name;
                const isOver = dragOverItem && dragOverItem.type === 'doctype' && dragOverItem.id === dt.id;
                const isDrag = dragItem && dragItem.type === 'doctype' && dragItem.id === dt.id;

                return (
                  <div key={dt.id} className="nav-item-box">
                    <Link
                      to={route}
                      className={`nav-item ${active ? 'active' : ''} ${isOver ? 'drag-over-doctype' : ''} ${isDrag ? 'is-dragging' : ''}`}
                      draggable={isExpanded}
                      onDragStart={(e) => { e.stopPropagation(); handleDragStart(e, 'doctype', dt, mod.id); }}
                      onDragOver={(e) => handleDragOver(e, 'doctype', dt, mod.id)}
                      onDrop={(e) => handleDrop(e, 'doctype', dt, mod.id)}
                      onDragEnd={handleDragEnd}
                    >
                      <span className="nav-icon-wrapper">
                        {getDoctypeIcon(dt, mod)}
                      </span>
                      {isExpanded && <span className="nav-item-label">{displayName}</span>}
                    </Link>
                    {!isExpanded && <div className="tooltip">{displayName}</div>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <span className="sidebar-footer-text">v1.2.0</span>
          <Link to="/modules" title="Manage Modules" style={{ color: 'inherit', display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <svg
              className="edit-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ width: '16px', height: '16px' }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </Link>
        </div>
      </div>
    </>
  );
};

export default Sidebar;


