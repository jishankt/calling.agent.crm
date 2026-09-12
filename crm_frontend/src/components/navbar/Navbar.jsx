import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";

const navbarCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  .navbar {
    position: sticky;
    top: 0;
    z-index: 2000;
    background: #2563eb;
    border-bottom: 1px solid #e5e7eb;
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    padding: 0 24px;
    height: 64px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    transition: background 0.3s, border-color 0.3s;
  }

  .navbar-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
    gap: 40px;
    width: 100%;
  }

  /* Left: Logo + Path */
  .navbar-left {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-shrink: 0;
  }

  .navbar-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .navbar-logo:hover {
    transform: translateY(-1px);
    opacity: 0.95;
  }

  .logo-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Sora', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: white;
    box-shadow: 0 4px 10px rgba(79, 70, 229, 0.2);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .navbar-logo:hover .logo-icon {
    box-shadow: 0 10px 24px rgba(79, 70, 229, 0.35);
    background: linear-gradient(135deg, #4338ca 0%, #4f46e5 100%);
  }

  .logo-text {
    font-family: 'Sora', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: #c2c5caff;
  }

  .page-path {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-left: 16px;
    height: 32px;
  }

  .path-arrow {
    color: #f9fcffff;
    display: flex;
    align-items: center;
  }

  .path-arrow svg {
    stroke-width: 2.5;
  }

  .path-item {
    font-size: 13.5px;
    font-weight: 500;
    color: hsla(0, 3%, 75%, 1.00);
    cursor: pointer;
    padding: 6px 14px;
    border-radius: 10px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .path-item:hover {
    color: #4f46e5;
    background: rgba(79, 70, 229, 0.06);
  }

  .path-item.active {
    color: #0f172a;
    font-weight: 700;
    background: transparent;
    cursor: default;
  }

  .path-item.active:hover {
    color: #0f172a;
    background: transparent;
  }

  .nav-divider {
    width: 1px;
    height: 24px;
    background-color: #cbd5e1;
    margin: 0 12px;
  }

  /* Right Section */
  .navbar-right {
    display: flex;
    align-items: center;
    gap: 28px;
    flex: 1;
    justify-content: flex-end;
  }

  /* Search Section */
  .nav-search-container {
    position: relative;
    width: 100%;
    max-width: 380px;
  }

  .nav-search-wrapper {
    display: flex;
    align-items: center;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 0 12px;
    height: 36px;
    gap: 8px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-sizing: border-box;
  }

  .nav-search-wrapper:focus-within {
    background: #ffffff;
    border-color: #cbd5e1;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
  }

  .nav-search-icon {
    color: #94a3b8;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    flex-shrink: 0;
  }

  .nav-search-wrapper:focus-within .nav-search-icon {
    color: #4f46e5;
  }

  .nav-search-input {
    flex: 1;
    border: none !important;
    border-width: 0 !important;
    background: transparent !important;
    background-color: transparent !important;
    font-size: 13.5px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-weight: 500;
    outline: none !important;
    box-shadow: none !important;
    color: #0f172a;
    height: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
    width: 100%;
    -webkit-appearance: none;
    appearance: none;
  }

  .nav-search-input::placeholder {
    color: #94a3b8;
  }

  .nav-search-shortcut {
    display: flex;
    align-items: center;
    gap: 2px;
    background: #e5e7eb;
    border-radius: 4px;
    padding: 2px 6px;
  }
  .nav-search-shortcut kbd {
    font-size: 10px;
    color: #9ca3af;
    font-family: inherit;
    font-weight: 500;
  }

  .nav-clear-search {
    background: #e2e8f0;
    border: none;
    cursor: pointer;
    color: #475569;
    width: 22px;
    height: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-size: 9px;
    font-weight: 800;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .nav-clear-search:hover {
    background: #cbd5e1;
    color: #0f172a;
    transform: scale(1.05);
  }

  /* Search Dropdown */
  .nav-search-dropdown {
    position: absolute;
    top: calc(100% + 12px);
    left: 0;
    right: 0;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1.5px solid rgba(226, 232, 240, 0.8);
    border-radius: 20px;
    box-shadow: 0 20px 40px rgba(15, 23, 42, 0.08);
    max-height: 480px;
    overflow-y: auto;
    z-index: 1100;
    padding: 8px;
    animation: slideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes slideUp {
    from { transform: translateY(12px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  .nav-search-section { padding: 8px 0; }

  .nav-search-section-title {
    padding: 8px 16px;
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #94a3b8;
  }

  .nav-search-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 10px 16px;
    cursor: pointer;
    border-radius: 12px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    margin: 2px 4px;
  }

  .nav-search-item:hover {
    background: rgba(79, 70, 229, 0.05);
  }

  .nav-search-item-icon {
    width: 36px;
    height: 36px;
    background: #f1f5f9;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #4f46e5;
    font-size: 15px;
    font-weight: 700;
    flex-shrink: 0;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .nav-search-item:hover .nav-search-item-icon {
    background: #4f46e5;
    color: white;
    transform: scale(1.05);
  }

  .nav-search-item-info {
    flex: 1;
  }

  .nav-search-item-title {
    font-size: 13.5px;
    font-weight: 600;
    color: #0f172a;
  }

  .nav-search-item-path {
    font-size: 11.5px;
    color: #64748b;
    margin-top: 1px;
  }

  /* User Profile */
  .user-profile {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    padding: 6px;
    padding-left: 12px;
    border-radius: 16px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    background: transparent;
    border: 1.5px solid transparent;
  }

  .user-profile:hover {
    background: white;
    border-color: #e2e8f0;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
  }

  .user-avatar {
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 700;
    font-size: 15px;
    font-family: 'Sora', sans-serif;
    flex-shrink: 0;
    box-shadow: 0 4px 10px rgba(79, 70, 229, 0.2);
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .user-profile:hover .user-avatar {
    transform: translateY(-0.5px);
    box-shadow: 0 6px 12px rgba(79, 70, 229, 0.25);
  }

  .user-info-text {
    text-align: left;
  }

  .user-name {
    font-size: 12.5px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.1px;
  }

  .user-role {
    font-size: 9px;
    color: #64748b;
    margin-top: 1px;
    text-transform: uppercase;
    font-weight: 700;
    display: block;
    letter-spacing: 0.5px;
  }

  .dropdown-arrow {
    color: #94a3b8;
    font-size: 10px;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    margin-right: 8px;
    display: flex;
    align-items: center;
  }

  .dropdown-arrow.open {
    transform: rotate(180deg);
    color: #4f46e5;
  }

  /* User Dropdown */
  .user-dropdown {
    position: absolute;
    top: calc(100% + 12px);
    right: 0;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1.5px solid rgba(226, 232, 240, 0.8);
    border-radius: 20px;
    box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.12);
    min-width: 290px;
    overflow: hidden;
    z-index: 1100;
    animation: slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .user-dropdown-header {
    padding: 24px;
    background: linear-gradient(to bottom, #f8fafc, white);
    border-bottom: 1.5px solid #f1f5f9;
    text-align: center;
  }

  .user-dropdown-avatar {
    width: 60px;
    height: 60px;
    background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 700;
    font-size: 22px;
    font-family: 'Sora', sans-serif;
    margin: 0 auto 12px;
    box-shadow: 0 10px 20px rgba(79, 70, 229, 0.18);
  }

  .user-dropdown-name {
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.2px;
  }

  .user-dropdown-email {
    font-size: 12.5px;
    color: #64748b;
    margin-top: 4px;
  }

  .user-dropdown-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 20px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    color: #334155;
    font-size: 13.5px;
    font-weight: 600;
    margin: 4px 8px;
    border-radius: 12px;
  }

  .user-dropdown-item:hover {
    background: rgba(79, 70, 229, 0.05);
    color: #4f46e5;
  }

  .user-dropdown-item svg {
    color: #94a3b8;
    transition: color 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .user-dropdown-item:hover svg {
    color: #4f46e5;
  }

  .user-dropdown-divider {
    height: 1.5px;
    background: #f1f5f9;
    margin: 4px 0;
  }

  .logout-item {
    color: #ef4444;
  }

  .logout-item:hover {
    background: #fef2f2;
    color: #ef4444;
  }

  .logout-item:hover svg {
    color: #ef4444;
  }

  /* ── GLOBAL THEME TOGGLE (NEUMORPHIC 3D BUTTON) ── */
  .neumorphic-toggle-wrapper {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .toggle {
    display: inline-block;
    position: relative;
    height: 40px;
    width: 40px;
  }

  .toggle:before {
    box-shadow: 0;
    border-radius: 84.5px;
    background: #fff;
    position: absolute;
    margin-left: -18px;
    margin-top: -18px;
    opacity: 0.15;
    height: 36px;
    width: 36px;
    left: 50%;
    top: 50%;
    content: '';
  }

  /* Light Theme Toggle Button Styling */
  [data-theme="light"] .toggle .button {
    background: #eaeaea;
    box-shadow: 0 6px 12px -2px rgba(0, 0, 0, 0.3), inset 0 -2px 3px -1px rgba(0, 0, 0, 0.2), 0 -4px 8px -1px rgba(255, 255, 255, 0.6), inset 0 2px 3px -1px rgba(255, 255, 255, 0.2), inset 0 0 4px 1px rgba(255, 255, 255, 0.8), inset 0 10px 15px 0 rgba(255, 255, 255, 0.2);
  }

  [data-theme="light"] .toggle .label {
    color: rgba(217, 70, 239, 0.9);
  }

  /* Dark Theme Toggle Button Styling */
  .toggle .button {
    transition: all 300ms cubic-bezier(0.23, 1, 0.32, 1);
    box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.8), inset 0 1px 2px rgba(255, 255, 255, 0.15), inset 0 -3px 6px rgba(0, 0, 0, 0.5);
    border-radius: 68.8px;
    position: absolute;
    background: #1e293b;
    margin-left: -17px;
    margin-top: -17px;
    display: block;
    height: 34px;
    width: 34px;
    left: 50%;
    top: 50%;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .toggle .label {
    transition: color 300ms ease-out, transform 300ms ease-out;
    line-height: 40px;
    text-align: center;
    position: absolute;
    font-weight: 700;
    font-size: 16px;
    display: block;
    opacity: 0.9;
    height: 100%;
    width: 100%;
    color: #ffffff;
    pointer-events: none;
    user-select: none;
    left: 0;
    top: 0;
  }

  .toggle input {
    opacity: 0;
    position: absolute;
    cursor: pointer;
    z-index: 5;
    height: 100%;
    width: 100%;
    left: 0;
    top: 0;
    margin: 0;
  }

  .toggle input:active ~ .button {
    filter: blur(0.5px);
    box-shadow: 0 4px 10px -2px rgba(0, 0, 0, 0.6), inset 0 2px 8px rgba(0, 0, 0, 0.8);
  }

  .toggle input:active ~ .label {
    font-size: 15px;
    opacity: 0.7;
  }

  @media (max-width: 1024px) {
    .navbar { padding: 0 24px; }
    .navbar-search { max-width: 300px; }
    .logo-text { font-size: 17px; }
  }

  @media (max-width: 768px) {
    .navbar-search { max-width: 220px; }
    .search-shortcut { display: none; }
    .user-name, .user-role { display: none; }
    .page-path { display: none; }
  }

  @media (max-width: 640px) {
    .navbar-search { display: none; }
    .logo-text { display: none; }
  }
`;

export const PAGES = [
  { title: "Dashboard", path: "/dashboard", icon: "D", keywords: ["home", "main"] },
  { title: "Leads", path: "/leadlist", icon: "L", keywords: ["lead", "customer", "client"] },
  { title: "Opportunities", path: "/opportunity", icon: "O", keywords: ["deal", "sales", "opp"] },
  { title: "Users", path: "/users", icon: "U", keywords: ["team", "staff", "employee"] },
  { title: "Companies", path: "/companies", icon: "C", keywords: ["company", "organization", "business", "group"] },
  { title: "Genders", path: "/genders", icon: "G", keywords: ["gender", "master", "gender list", "all genders"] },
  { title: "Salutations", path: "/salutations", icon: "S", keywords: ["title", "master", "salutation list", "all salutations"] },
  { title: "Sources", path: "/sources/new", icon: "S", keywords: ["lead source", "master"] },
  { title: "Countries", path: "/countries", icon: "C", keywords: ["country", "nation", "master"] },
  { title: "Sources", path: "/sources", icon: "S", keywords: ["source", "sources", "lead source", "list"] },
  { title: "Currencies", path: "/currencies", icon: "C", keywords: ["currency", "money", "master"] },
  { title: "Territories", path: "/territories", icon: "T", keywords: ["territory", "area", "region", "sales territory"] },
  { title: "Market Segments", path: "/market-segments", icon: "M", keywords: ["market", "segment", "income", "lower income", "middle income", "upper income"] },
  { title: "Industries", path: "/industries", icon: "I", keywords: ["industry", "sectors", "business", "master"] },
  { title: "Campaigns", path: "/campaigns", icon: "C", keywords: ["campaign", "marketing", "promotion"] },
  { title: "States", path: "/states", icon: "S", keywords: ["state", "province", "master"] },
  { title: "Opportunity Types", path: "/opportunity-types", icon: "OT", keywords: ["opportunity type", "opportunity types", "opp type", "opp types", "deal type", "sales type", "classification", "category"] },
  { title: "Sales Stages", path: "/sales-stages", icon: "SS", keywords: ["sales stage", "sales stages", "pipeline stage", "deal stage", "sales pipeline", "prospecting", "qualification", "negotiation", "closing"] },
  { title: "Customer List", path: "/customers", icon: "C", keywords: ["customer", "customers", "client", "clients", "buyer", "consumer", "accounts"] },
  { title: "Customer Groups", path: "/customer-groups", icon: "CG", keywords: ["customer group", "customer groups", "group", "segment", "category", "classification", "hierarchy", "folder", "leaf"] },
  { title: "Price Lists", path: "/price-lists", icon: "P", keywords: ["price", "pricing", "list", "price list"] },
  { title: "Tax Categories", path: "/tax-categories", icon: "TC", keywords: ["tax", "category", "tax category", "gst", "vat"] },
  { title: "Mode of Payment", path: "/mode-of-payment", icon: "MP", keywords: ["mode of payment", "payment method", "payment term"] },
  { title: "Payment Terms", path: "/payment-terms", icon: "PT", keywords: ["payment term", "payment terms", "due date", "credit period"] },
  { title: "Payment Terms Templates", path: "/payment-terms-templates", icon: "PTT", keywords: ["payment terms template", "payment terms templates", "template", "templates"] },
  { title: "Addresses", path: "/addresses", icon: "A", keywords: ["address", "addresses", "location", "geo"] },
  { title: "Accounts", path: "/accounts", icon: "A", keywords: ["account", "accounts", "customer account", "client account"] },
  { title: "Chart of Accounts", path: "/chart-of-accounts", icon: "COA", keywords: ["chart of accounts", "coa", "accounting tree", "ledgers"] },
  { title: "Warehouses", path: "/warehouses", icon: "W", keywords: ["warehouse", "warehouses", "storage", "inventory"] },
  { title: "Contact", path: "/contact-list", icon: "C", keywords: ["contacts", "contacts"] },
  { title: "Item Groups", path: "/items/groups", icon: "IG", keywords: ["item group", "item groups", "group", "category"] },
  { title: "Items", path: "/items", icon: "I", keywords: ["item", "products", "inventory"] },
  { title: "Quotations", path: "/quotations", icon: "Q", keywords: ["quotation list", "quotes", "sales offers", "all quotations"] },
  { title: "UOM List", path: "/uom", icon: "U", keywords: ["unit", "units", "measure", "uom"] },
  { title: "UOM Conversion List", path: "/uom/conversions", icon: "UC", keywords: ["conversion", "uom conversion", "unit conversion"] },
  { title: "Supplier", path: "/Supplier-list", icon: "S", keywords: ["supplier", "suppliers"] },
  { title: "Naming Series", path: "/naming-series", icon: "N", keywords: ["naming series"] },
  { title: "Item Attributes", path: "/item-attributes", icon: "IA", keywords: ["item attribute", "attributes", "variants", "properties"] },
  { title: "Cost Centers", path: "/cost-centers", icon: "CC", keywords: ["cost center", "cost centers", "accounting", "finance", "budget", "department"] },
  { title: "Sales Orders", path: "/sales-orders", icon: "SO", keywords: ["sales order", "sales orders", "order list", "so"] },
  { title: "Purchase Orders", path: "/purchase-orders", icon: "PO", keywords: ["purchase order", "purchase orders", "order list", "po"] },
  { title: "Journal Entries", path: "/journal-entries", icon: "JE", keywords: ["journal entry", "journal entries", "accounting", "je"] },
  { title: "Journal Entry Templates", path: "/journal-entry-templates", icon: "JET", keywords: ["journal entry template", "templates", "accounting", "jet"] },
  { title: "Purchase Receipts", path: "/purchase-receipts", icon: "PRE", keywords: ["purchase receipt", "purchase receipts", "receipt list", "pre", "pr"] },
  { title: "Purchase Invoices", path: "/purchase-invoices", icon: "PI", keywords: ["purchase invoice", "purchase invoices", "invoice list", "pi"] },
  { title: "Purchase Register", path: "/reports/view/Purchase%20Register", icon: "PR", keywords: ["purchase register", "purchase", "register", "report", "buying"] },
  { title: "Project List", path: "/projects", icon: "PR", keywords: ["project", "projects", "project list", "pr", "proj"] },
  { title: "Project Template", path: "/project-templates", icon: "PT", keywords: ["project", "template", "tem", "pt", "projecttemplate"] },
  { title: "Terms", path: "/terms", icon: "TR", keywords: ["terms", "trm", "term", "tm", "terms and conditions"] },
  { title: "Sales Taxes and Charges Template", path: "/sales-taxes-templates", icon: "S", keywords: ["tax template", "sales tax", "charges template", "accounting taxes"] },
  { title: "Purchase Taxes and Charges Template", path: "/purchase-taxes-templates", icon: "P", keywords: ["tax template", "purchase tax", "charges template", "accounting taxes"] },
  { title: "Print Format", path: "/print-format-list", icon: "P", keywords: ["print", "print format"] },
  { title: "Project Type", path: "/project-types", icon: "PT", keywords: ["project", "type", "pt", "projecttype"] },
  { title: "Departments", path: "/departments", icon: "DP", keywords: ["department", "departments", "dept", "dp"] },
  { title: "Leave Block List", path: "/leave-block-lists", icon: "LBL", keywords: ["leave", "block", "list", "lbl", "leaveblocklist"] },
  { title: "Sales Person List", path: "/salesperson", icon: "SP", keywords: ["salesperson", "salesperson list"] },
  { title: "System Settings", path: "/system-settings", icon: "SS", keywords: ["system", "settings", "email server", "email servers", "server", "servers"] },
  { title: "Email Server", path: "/system-settings", icon: "ES", keywords: ["email server", "email servers", "server", "servers"] },
  { title: "Sales Invoices", path: "/sales-invoices", icon: "SI", keywords: ["sales invoice", "sales invoices", "invoice", "invoices"] },
  { title: "Sales Register", path: "/reports/view/Sales%20Register", icon: "SR", keywords: ["sales register", "sales", "register", "report", "selling"] },
  { title: "Delivery Notes", path: "/delivery-notes", icon: "DN", keywords: ["delivery note", "delivery notes", "note", "notes"] },
  { title: "Fiscal Year List", path: "/fiscal-year", icon: "FY", keywords: ["fiscal", "year", "fiscal year", "financial"] },

  { title: "Payment Entries", path: "/payment-entries", icon: "PE", keywords: ["payment", "payment entry", "payment entries"] },
  { title: "Bank Accounts List", path: "/bank-accounts", icon: "BA", keywords: ["bank account", "bank accounts", "account", "accounts"] },
  { title: "Banks List", path: "/banks", icon: "B", keywords: ["bank", "bank list", "list"] },
  { title: "Bank Account Types List", path: "/bank-account-types", icon: "BAT", keywords: ["bank account type", "bank account types", "account type", "account types"] },
  { title: "Bank Account Subtypes List", path: "/bank-account-subtypes", icon: "BAST", keywords: ["bank account subtype", "bank account subtypes", "account subtype", "account subtypes"] },
  { title: "Employees List", path: "/employee-list", icon: "E", keywords: ["employee", "employees", "staff", "team"] },
  { title: "Lead Settings", path: "/lead-settings", icon: "LS", keywords: ["lead", "leads", "settings", "lead settings"] },
  { title: "Delivery Trips", path: "/delivery-trips", icon: "DT", keywords: ["delivery trip", "delivery trips", "trip", "trips"] },
  { title: "Drivers List", path: "/drivers", icon: "D", keywords: ["driver", "drivers", "driver list", "dr", "drv"] },
  { title: "Vehicles List", path: "/vehicles", icon: "V", keywords: ["vehicle", "vehicles", "vehicle list", "vh"] },
  { title: "Supplier Quotations", path: "/supplier-quotations", icon: "SQ", keywords: ["supplier quotation", "supplier quotations", "sq"] },
  { title: "User Group", path: "/user-groups", icon: "UG", keywords: ["user", "group", "user group"] },
  { title: "Estimations", path: "/estimations", icon: "E", keywords: ["estimation", "estimations", "quotes", "estimates"] },
  { title: "Estimation Based On", path: "/estimation-based-on", icon: "EB", keywords: ["estimation based on", "based on", "estimation types"] },
  { title: "Reports", path: "/reports", icon: "RP", keywords: ["report", "reports", "report builder", "analytics"] },
  { title: "Admin Settings", path: "app/admin/settings", icon: "AS", keywords: ["admin", "settings", "admin settings"] },
  { title: "Doctypes", path: "/doctypes", icon: "DT", keywords: ["doctype", "doctypes", "customization", "configuration"] },
  { title: "Currency Exchange", path: "/exchange-rates", icon: "CE", keywords: ["currency", "exchange", "rate", "currency exchange", "exchange rates"] },
  { title: "Modules", path: "/modules", icon: "M", keywords: ["module", "modules", "list", "system modules"] },
  { title: "Custom Dashboards", path: "/custom-dashboards", icon: "CD", keywords: ["custom", "dashboard"] },
  { title: "Dashboard Charts", path: "/dashboard-charts", icon: "DC", keywords: ["dashboard", "chart"] },
  { title: "Number Cards", path: "/number-cards", icon: "NC", keywords: ["number", "card"] },
];

// getPages() is called at render time so getDoctypeAlias() values reflect the loaded aliases
const getPages = () => [
  { title: "Dashboard", path: "/dashboard", icon: "D", keywords: ["home", "main"] },
  { title: pluralize(getDoctypeAlias('Lead')), path: "/leadlist", icon: "L", keywords: ["lead", "customer", "client"] },
  { title: pluralize(getDoctypeAlias('Opportunity')), path: "/opportunity", icon: "O", keywords: ["deal", "sales", "opp"] },
  { title: "Users", path: "/users", icon: "U", keywords: ["team", "staff", "employee"] },
  { title: "Companies", path: "/companies", icon: "C", keywords: ["company", "organization"] },
  { title: "Genders", path: "/genders", icon: "G", keywords: ["gender", "master"] },
  { title: "Salutations", path: "/salutations", icon: "S", keywords: ["title", "master"] },
  { title: "Sources", path: "/sources", icon: "S", keywords: ["lead source", "master"] },
  { title: "Countries", path: "/countries", icon: "C", keywords: ["country", "nation"] },
  { title: "Currencies", path: "/currencies", icon: "C", keywords: ["currency", "money"] },
  { title: "Territories", path: "/territories", icon: "T", keywords: ["territory", "area"] },
  { title: "Market Segments", path: "/market-segments", icon: "M", keywords: ["market", "segment"] },
  { title: "Industries", path: "/industries", icon: "I", keywords: ["industry", "sectors"] },
  { title: "Campaigns", path: "/campaigns", icon: "C", keywords: ["campaign", "marketing"] },
  { title: "States", path: "/states", icon: "S", keywords: ["state", "province"] },
  { title: getDoctypeAlias('Opportunity') + " Types", path: "/opportunity-types", icon: "OT", keywords: ["opportunity type"] },
  { title: "Sales Stages", path: "/sales-stages", icon: "SS", keywords: ["sales stage", "pipeline"] },
  { title: getDoctypeAlias('Customer') + " List", path: "/customers", icon: "C", keywords: ["customer", "client"] },
  { title: getDoctypeAlias('Customer') + " Groups", path: "/customer-groups", icon: "CG", keywords: ["customer group"] },
  { title: "Price Lists", path: "/price-lists", icon: "P", keywords: ["price", "pricing"] },
  { title: "Tax Categories", path: "/tax-categories", icon: "TC", keywords: ["tax", "category"] },
  { title: "Mode of Payment", path: "/mode-of-payment", icon: "MP", keywords: ["payment method"] },
  { title: "Payment Terms", path: "/payment-terms", icon: "PT", keywords: ["payment term"] },
  { title: "Payment Terms Templates", path: "/payment-terms-templates", icon: "PTT", keywords: ["payment terms template"] },
  { title: "Addresses", path: "/addresses", icon: "A", keywords: ["address", "location"] },
  { title: "Accounts", path: "/accounts", icon: "A", keywords: ["account"] },
  { title: "Chart of Accounts", path: "/chart-of-accounts", icon: "COA", keywords: ["chart of accounts", "ledgers"] },
  { title: "Warehouses", path: "/warehouses", icon: "W", keywords: ["warehouse", "storage"] },
  { title: pluralize(getDoctypeAlias('Contact')), path: "/contact-list", icon: "C", keywords: ["contacts"] },
  { title: getDoctypeAlias('Item') + " Groups", path: "/items/groups", icon: "IG", keywords: ["item group"] },
  { title: pluralize(getDoctypeAlias('Item')), path: "/items", icon: "I", keywords: ["item", "products", "inventory"] },
  { title: pluralize(getDoctypeAlias('Quotation')), path: "/quotations", icon: "Q", keywords: ["quotation", "quotes"] },
  { title: "UOM List", path: "/uom", icon: "U", keywords: ["unit", "measure", "uom"] },
  { title: "UOM Conversion List", path: "/uom/conversions", icon: "UC", keywords: ["uom conversion"] },
  { title: pluralize(getDoctypeAlias('Supplier')), path: "/Supplier-list", icon: "S", keywords: ["supplier"] },
  { title: "Naming Series", path: "/naming-series", icon: "N", keywords: ["naming series"] },
  { title: getDoctypeAlias('Item') + " Attributes", path: "/item-attributes", icon: "IA", keywords: ["item attribute"] },
  { title: "Cost Centers", path: "/cost-centers", icon: "CC", keywords: ["cost center"] },
  { title: pluralize(getDoctypeAlias('Sales Order')), path: "/sales-orders", icon: "SO", keywords: ["sales order", "so"] },
  { title: pluralize(getDoctypeAlias('Purchase Order')), path: "/purchase-orders", icon: "PO", keywords: ["purchase order", "po"] },
  { title: pluralize(getDoctypeAlias('Journal Entry')), path: "/journal-entries", icon: "JE", keywords: ["journal entry", "je"] },
  { title: getDoctypeAlias('Journal Entry') + " Templates", path: "/journal-entry-templates", icon: "JET", keywords: ["journal entry template"] },
  { title: pluralize(getDoctypeAlias('Purchase Receipt')), path: "/purchase-receipts", icon: "PRE", keywords: ["purchase receipt"] },
  { title: pluralize(getDoctypeAlias('Purchase Invoice')), path: "/purchase-invoices", icon: "PI", keywords: ["purchase invoice"] },
  { title: "Purchase Register", path: "/reports/view/Purchase%20Register", icon: "PR", keywords: ["purchase register", "report"] },
  { title: "Project List", path: "/projects", icon: "PR", keywords: ["project", "projects"] },
  { title: "Project Template", path: "/project-templates", icon: "PT", keywords: ["project template"] },
  { title: "Terms", path: "/terms", icon: "TR", keywords: ["terms"] },
  { title: "Sales Taxes and Charges Template", path: "/sales-taxes-templates", icon: "S", keywords: ["tax template", "sales tax"] },
  { title: "Purchase Taxes and Charges Template", path: "/purchase-taxes-templates", icon: "P", keywords: ["tax template", "purchase tax"] },
  { title: "Print Format", path: "/print-format-list", icon: "P", keywords: ["print", "print format"] },
  { title: "Project Type", path: "/project-types", icon: "PT", keywords: ["project type"] },
  { title: "Departments", path: "/departments", icon: "DP", keywords: ["department"] },
  { title: "Leave Block List", path: "/leave-block-lists", icon: "LBL", keywords: ["leave block"] },
  { title: "Sales Person List", path: "/salesperson", icon: "SP", keywords: ["salesperson"] },
  { title: "System Settings", path: "/system-settings", icon: "SS", keywords: ["system", "settings"] },
  { title: "Email Server", path: "/system-settings", icon: "ES", keywords: ["email server"] },
  { title: pluralize(getDoctypeAlias('Sales Invoice')), path: "/sales-invoices", icon: "SI", keywords: ["sales invoice", "invoice"] },
  { title: "Sales Register", path: "/reports/view/Sales%20Register", icon: "SR", keywords: ["sales register", "report"] },
  { title: pluralize(getDoctypeAlias('Delivery Note')), path: "/delivery-notes", icon: "DN", keywords: ["delivery note"] },
  { title: "Fiscal Year List", path: "/fiscal-year", icon: "FY", keywords: ["fiscal year"] },
  { title: pluralize(getDoctypeAlias('Payment Entry')), path: "/payment-entries", icon: "PE", keywords: ["payment entry"] },
  { title: "Bank Accounts List", path: "/bank-accounts", icon: "BA", keywords: ["bank account"] },
  { title: "Banks List", path: "/banks", icon: "B", keywords: ["bank"] },
  { title: "Bank Account Types List", path: "/bank-account-types", icon: "BAT", keywords: ["bank account type"] },
  { title: "Bank Account Subtypes List", path: "/bank-account-subtypes", icon: "BAST", keywords: ["bank account subtype"] },
  { title: "Employees List", path: "/employee-list", icon: "E", keywords: ["employee", "staff"] },
  { title: "Lead Settings", path: "/lead-settings", icon: "LS", keywords: ["lead settings"] },
  { title: pluralize(getDoctypeAlias('Delivery Trip')), path: "/delivery-trips", icon: "DT", keywords: ["delivery trip"] },
  { title: "Drivers List", path: "/drivers", icon: "D", keywords: ["driver"] },
  { title: "Vehicles List", path: "/vehicles", icon: "V", keywords: ["vehicle"] },
  { title: pluralize(getDoctypeAlias('Supplier Quotation')), path: "/supplier-quotations", icon: "SQ", keywords: ["supplier quotation"] },
  { title: "User Group", path: "/user-groups", icon: "UG", keywords: ["user group"] },
  { title: "Estimations", path: "/estimations", icon: "E", keywords: ["estimation", "estimates"] },
  { title: "Estimation Based On", path: "/estimation-based-on", icon: "EB", keywords: ["estimation based on"] },
  { title: "Reports", path: "/reports", icon: "RP", keywords: ["report", "analytics"] },
  { title: "Admin Settings", path: "app/admin/settings", icon: "AS", keywords: ["admin", "settings"] },
  { title: "Doctypes", path: "/doctypes", icon: "DT", keywords: ["doctype", "doctypes", "customization"] },
  { title: "Currency Exchange", path: "/exchange-rates", icon: "CE", keywords: ["currency exchange"] },
  { title: "Modules", path: "/modules", icon: "M", keywords: ["module", "modules"] },
  { title: "Custom Dashboards", path: "/custom-dashboards", icon: "CD", keywords: ["custom", "dashboard"] },
  { title: "Dashboard Charts", path: "/dashboard-charts", icon: "DC", keywords: ["dashboard", "chart"] },
  { title: "Number Cards", path: "/number-cards", icon: "NC", keywords: ["number", "card"] },
];

const STORAGE_KEY = "search_history";
const MAX_HISTORY = 5;

const getPageTitle = (pathname) => {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/leadlist") return pluralize(getDoctypeAlias('Lead'));
  if (pathname === "/opportunity") return pluralize(getDoctypeAlias('Opportunity'));
  if (pathname === "/users") return "Users";
  if (pathname === "/companies") return "Companies";
  if (pathname === "/salutations") return "Salutations";
  if (pathname === "/salutations/new") return "Create Salutation";
  if (pathname === "/genders/new") return "Genders";
  if (pathname === "/sources") return "Source List";
  if (pathname === "/sources/new") return "Sources";
  if (pathname === "/lead/new") return "Create " + getDoctypeAlias('Lead');
  if (pathname === "/opportunity/new") return "Create " + getDoctypeAlias('Opportunity');
  if (pathname === "/countries") return "Countries";
  if (pathname === "/genders") return "Genders";
  if (pathname === "/currencies") return "Currencies";
  if (pathname === "/currencies/new") return "New Currency";
  if (pathname === "/territories") return "Territories";
  if (pathname === "/territories/new") return "New Territory";
  if (pathname === "/market-segments") return "Market Segments";
  if (pathname === "/industries") return "Industries";
  if (pathname === "/campaigns") return "Campaigns";
  if (pathname === "/campaigns/new") return "New Campaign";
  if (pathname.includes("/campaigns/") && pathname !== "/campaigns" && pathname !== "/campaigns/new") return "Campaign Details";
  if (pathname === "/opportunity-types") return getDoctypeAlias('Opportunity') + " Types";
  if (pathname === "/sales-stages") return "Sales Stages";
  if (pathname === "/customer-groups") return getDoctypeAlias('Customer') + " Groups";
  if (pathname === "/mode-of-payment") return "Mode of Payment";
  if (pathname === "/payment-terms") return "Payment Terms";
  if (pathname === "/payment-terms-templates") return "Payment Terms Templates";
  if (pathname === "/addresses") return "Addresses";
  if (pathname === "/accounts") return "Accounts";
  if (pathname === "/warehouses") return "Warehouses";
  if (pathname === "/create-contact") return getDoctypeAlias('Contact');
  if (pathname === "/contact-list") return pluralize(getDoctypeAlias('Contact'));
  if (pathname === "/items/groups") return getDoctypeAlias('Item') + " Groups";
  if (pathname === "/items") return pluralize(getDoctypeAlias('Item'));
  if (pathname === "/quotations") return pluralize(getDoctypeAlias('Quotation'));
  if (pathname === "/uom") return "UOM List";
  if (pathname === "/uom/conversions") return "UOM Conversion List";
  if (pathname === "/supplier-list" || pathname.toLowerCase().includes("/supplier list") || pathname.toLowerCase().includes("/supplier-list")) return getDoctypeAlias('Supplier') + " Master Directory";
  if (pathname === "/create-supplier" || pathname.toLowerCase().includes("/create-supplier")) return "Create " + getDoctypeAlias('Supplier');
  if (pathname === "/create-supplier-group" || pathname.toLowerCase().includes("/create-supplier-group")) return "Create " + getDoctypeAlias('Supplier') + " Group";
  if (pathname === "/supplier-group-list" || pathname.toLowerCase().includes("/supplier-group-list")) return getDoctypeAlias('Supplier Group') + " List";
  if (pathname === "/supplier-quotations") return pluralize(getDoctypeAlias('Supplier Quotation'));
  if (pathname === "/supplier-quotations/new") return "Create " + getDoctypeAlias('Supplier Quotation');
  if (pathname === "/naming-series") return "Naming Series";
  if (pathname === "/estimations") return "Estimations";
  if (pathname === "/estimations/new") return "Create Estimation";
  if (pathname === "/estimation-based-on") return "Estimation Based On";
  if (pathname === "/item-attributes") return getDoctypeAlias('Item') + " Attributes";
  if (pathname === "/cost-centers") return "Cost Centers";
  if (pathname === "/delivery-notes") return pluralize(getDoctypeAlias('Delivery Note'));
  if (pathname === "/delivery-notes/new") return "Create " + getDoctypeAlias('Delivery Note');
  if (pathname === "/sales-orders") return pluralize(getDoctypeAlias('Sales Order'));
  if (pathname === "/sales-orders/new") return "Create " + getDoctypeAlias('Sales Order');
  if (pathname === "/sales-invoices") return pluralize(getDoctypeAlias('Sales Invoice'));
  if (pathname === "/sales-invoices/new") return "Create " + getDoctypeAlias('Sales Invoice');
  if (pathname === "/purchase-orders") return pluralize(getDoctypeAlias('Purchase Order'));
  if (pathname === "/purchase-orders/new") return "Create " + getDoctypeAlias('Purchase Order');
  if (pathname === "/purchase-receipts") return pluralize(getDoctypeAlias('Purchase Receipt'));
  if (pathname === "/purchase-receipts/new") return "Create " + getDoctypeAlias('Purchase Receipt');
  if (pathname === "/journal-entries") return pluralize(getDoctypeAlias('Journal Entry'));
  if (pathname === "/journal-entries/new") return "Create " + getDoctypeAlias('Journal Entry');
  if (pathname === "/chart-of-accounts") return "Chart of Accounts";
  if (pathname === "/journal-entry-templates") return getDoctypeAlias('Journal Entry') + " Templates";
  if (pathname === "/journal-entry-templates/new") return "Create " + getDoctypeAlias('Journal Entry') + " Template";
  if (pathname === "/purchase-invoices") return pluralize(getDoctypeAlias('Purchase Invoice'));
  if (pathname === "/purchase-invoices/new") return "Create " + getDoctypeAlias('Purchase Invoice');
  if (pathname === "/payment-entries") return pluralize(getDoctypeAlias('Payment Entry'));
  if (pathname === "/payment-entries/new") return "Create " + getDoctypeAlias('Payment Entry');
  if (pathname === "/sales-taxes-templates") return "Sales Taxes and Charges Template";
  if (pathname === "/purchase-taxes-templates") return "Purchase Taxes and Charges Template";
  if (pathname === "/print-format-list") return "Print Format";
  if (pathname === "/delivery-trips") return "Delivery Trips";
  if (pathname === "/delivery-trips/new") return "Create Delivery Trip";
  if (pathname === "/drivers") return "Drivers";
  if (pathname === "/drivers/new") return "Create Driver";
  if (pathname === "/vehicles") return "Vehicles";
  if (pathname === "/vehicles/new") return "Create Vehicle";
  if (pathname === "/leave-block-lists") return "Leave Block Lists";
  if (pathname === "/leave-block-lists/new") return "Create Leave Block List";
  if (pathname === "/project-types") return "Project Types";
  if (pathname === "/project-types/new") return "Create Project Type";
  if (pathname === "/user-groups") return "User Groups";
  if (pathname === "/user-groups/new") return "Create User Group";
  if (pathname === "/project-templates") return "Project Templates";
  if (pathname === "/customers") return "Customers";
  if (pathname === "/customers/new" || pathname === "/create-customer") return "Create Customer";
  if (pathname === "/items/new" || pathname === "/create-item") return "Create Item";
  if (pathname === "/create-project") return "Create Project";
  if (pathname === "/create-payment-terms-template") return "Create Payment Terms Template";
  if (pathname === "/system-settings") return "System Settings";
  if (pathname === "/admin/settings") return "Admin Settings";
  if (pathname === "/lead-settings") return "Lead Settings";
  if (pathname === "/employee-list") return "Employee List";
  if (pathname === "/employee-create") return "Create Employee";
  if (pathname === "/reports") return "Reports";
  if (pathname === "/reports/new") return "Create Report";
  if (pathname === "/modules") return "Modules";
  if (pathname === "/custom-dashboards") return "Custom Dashboards";
  if (pathname === "/custom-dashboards/new") return "Create Custom Dashboard";
  if (pathname.includes("/custom-dashboards/") && pathname !== "/custom-dashboards" && pathname !== "/custom-dashboards/new") return "Custom Dashboard Details";
  if (pathname === "/dashboard-charts") return "Dashboard Charts";
  if (pathname === "/dashboard-charts/new") return "Create Dashboard Chart";
  if (pathname.includes("/dashboard-charts/") && pathname !== "/dashboard-charts" && pathname !== "/dashboard-charts/new") return "Dashboard Chart Details";
  if (pathname === "/number-cards") return "Number Cards";
  if (pathname === "/number-cards/new") return "Create Number Card";
  if (pathname.includes("/number-cards/") && pathname !== "/number-cards" && pathname !== "/number-cards/new") return "Number Card Details";
  if (pathname.includes("/modules/") && pathname !== "/modules") return "Edit Module";
  if (pathname === "/exchange-rates") return "Currency Exchange";
  if (pathname === "/create-exchange-rate") return "Create Currency Exchange";
  if (pathname.includes("/exchange-rates/") && pathname !== "/exchange-rates") return "Currency Exchange Details";
  if (pathname === "/price-lists") return "Price Lists";
  if (pathname === "/price-lists/new") return "Create Price List";
  if (pathname.includes("/price-lists/") && pathname !== "/price-lists" && pathname !== "/price-lists/new") return "Price List Details";
  if (pathname === "/tax-categories") return "Tax Categories";
  if (pathname === "/tax-categories/new") return "Create Tax Category";
  if (pathname.includes("/tax-categories/") && pathname !== "/tax-categories" && pathname !== "/tax-categories/new") return "Tax Category Details";


  if (pathname === "/salesperson") return "Sales Person";
  if (pathname === "/salesperson/new") return "Create Sales Person";

  if (pathname.includes("/lead/") && pathname !== "/leadlist" && pathname !== "/lead/new") return `${getDoctypeAlias('Lead')} Details`;
  if (pathname.includes("/opportunity/") && pathname !== "/opportunity" && pathname !== "/opportunity/new") return `${getDoctypeAlias('Opportunity')} Details`;
  if (pathname.includes("/users/") && pathname !== "/users") return `${getDoctypeAlias('User')} Details`;
  if (pathname.includes("/company/") && pathname !== "/companies") return `${getDoctypeAlias('Company')} Details`;
  if (pathname.includes("/customers/") && pathname !== "/customers" && pathname !== "/customers/new") return `${getDoctypeAlias('Customer')} Details`;
  if (pathname.includes("/salutations/") && pathname !== "/salutations" && pathname !== "/salutations/new") return "Salutation Details";
  if (pathname.includes("/sources/") && pathname !== "/sources" && pathname !== "/sources") return "Source Details";
  if (pathname.includes("/currencies/") && pathname !== "/currencies" && pathname !== "/currencies/new") return "Currency Details";
  if (pathname.includes("/opportunity-types/") && pathname !== "/opportunity-types") return `${getDoctypeAlias('Opportunity Type')} Details`;
  if (pathname.includes("/sales-stages/") && pathname !== "/sales-stages") return `${getDoctypeAlias('Sales Stage')} Details`;
  if (pathname.includes("/customer-groups/") && pathname !== "/customer-groups") return `${getDoctypeAlias('Customer Group')} Details`;
  if (pathname.includes("/mode-of-payment/") && pathname !== "/mode-of-payment") return "Mode of Payment Details";
  if (pathname.includes("/payment-terms/") && pathname !== "/payment-terms") return "Payment Term Details";
  if (pathname.includes("/payment-terms-templates/") && pathname !== "/payment-terms-templates") return `${getDoctypeAlias('Payment Terms Template')} Details`;
  if (pathname.includes("/addresses/") && pathname !== "/addresses") return "Address Details";
  if (pathname.includes("/accounts/") && pathname !== "/accounts") return "Account Details";
  if (pathname.includes("/warehouses/") && pathname !== "/warehouses") return `${getDoctypeAlias('Warehouse')} Details`;
  if (pathname.includes("/items/groups/") && pathname !== "/items/groups") return `${getDoctypeAlias('Item Group')} Details`;
  if (pathname.includes("/items/") && pathname !== "/items") return `${getDoctypeAlias('Item')} Details`;
  if (pathname.includes("/quotations/") && pathname !== "/quotations" && pathname !== "/quotations/new") return `${getDoctypeAlias('Quotation')} Details`;
  if (pathname.includes("/estimations/") && pathname !== "/estimations" && pathname !== "/estimations/new") return "Estimation Details";
  if (pathname.includes("/uom/") && pathname !== "/uom") return "Unit of Measure Details";
  if (pathname.includes("/uom/conversions/") && pathname !== "/uom/conversions") return "UOM Conversion Details";
  if (pathname.includes("/opportunity/") && pathname !== "/opportunity" && pathname !== "/opportunity/new") return `${getDoctypeAlias('Opportunity')} Details`;
  if (pathname.includes("/item-attributes/") && pathname !== "/item-attributes") return `${getDoctypeAlias('Item Attribute')} Details`;
  if (pathname.includes("/cost-centers/") && pathname !== "/cost-centers") return `${getDoctypeAlias('Cost Center')} Details`;
  if (pathname.includes("/sales-orders/") && pathname !== "/sales-orders" && pathname !== "/sales-orders/new") return `${getDoctypeAlias('Sales Order')} Details`;
  if (pathname.includes("/salesperson/") && pathname !== "/salesperson" && pathname !== "/salesperson/new") return `${getDoctypeAlias('Sales Person')} Details`;
  if (pathname.includes("/journal-entries/") && pathname !== "/journal-entries" && pathname !== "/journal-entries/new") return `${getDoctypeAlias('Journal Entry')} Details`;
  if (pathname.includes("/journal-entry-templates/") && pathname !== "/journal-entry-templates" && pathname !== "/journal-entry-templates/new") return "Journal Entry Template Details";
  if (pathname.includes("/sales-invoices/") && pathname !== "/sales-invoices" && pathname !== "/sales-invoices/new") return `${getDoctypeAlias('Sales Invoice')} Details`;
  if (pathname.includes("/delivery-notes/") && pathname !== "/delivery-notes" && pathname !== "/delivery-notes/new") return `${getDoctypeAlias('Delivery Note')} Details`;
  if (pathname.includes("/purchase-orders/") && pathname !== "/purchase-orders" && pathname !== "/purchase-orders/new") return `${getDoctypeAlias('Purchase Order')} Details`;
  if (pathname.includes("/purchase-receipts/") && pathname !== "/purchase-receipts" && pathname !== "/purchase-receipts/new") return `${getDoctypeAlias('Purchase Receipt')} Details`;
  if (pathname.includes("/purchase-invoices/") && pathname !== "/purchase-invoices" && pathname !== "/purchase-invoices/new") return `${getDoctypeAlias('Purchase Invoice')} Details`;
  if (pathname.includes("/payment-entries/") && pathname !== "/payment-entries" && pathname !== "/payment-entries/new") return `${getDoctypeAlias('Payment Entry')} Details`;
  if (pathname.includes("/supplier-details/") || pathname.includes("/suppliers/edit/")) return `${getDoctypeAlias('Supplier')} Details`;
  if (pathname.includes("/supplier-group-list/") && pathname !== "/supplier-group-list") return `${getDoctypeAlias('Supplier Group')} Details`;
  if (pathname.includes("/supplier-quotations/") && pathname !== "/supplier-quotations" && pathname !== "/supplier-quotations/new") return `${getDoctypeAlias('Supplier Quotation')} Details`;
  if (pathname.includes("/projects/") && pathname !== "/projects" && pathname !== "/projects/new") return `${getDoctypeAlias('Project')} Details`;
  if (pathname.includes("/project-templates/") && pathname !== "/project-templates" && pathname !== "/project-templates/new") return `${getDoctypeAlias('Project Template')} Details`;
  if (pathname.includes("/employee-details/") && pathname !== "/employee-details" && pathname !== "/employee-details/new") return `${getDoctypeAlias('Employee')} Details`;
  if (pathname.includes("/banks/") && pathname !== "/banks" && pathname !== "/banks/new") return `${getDoctypeAlias('Bank')} Details`;
  if (pathname.includes("/bank-accounts/") && pathname !== "/bank-accounts" && pathname !== "/bank-accounts/new") return `${getDoctypeAlias('Bank Account')} Details`;
  if (pathname.includes("/bank-account-types/") && pathname !== "/bank-account-types" && pathname !== "/bank-account-types/new") return "Bank Account Type Details";
  if (pathname.includes("/bank-account-subtypes/") && pathname !== "/bank-account-subtypes" && pathname !== "/bank-account-subtypes/new") return "Bank Account Subtype Details";
  if (pathname.includes("/fiscal-year/") && pathname !== "/fiscal-year" && pathname !== "/fiscal-year/new") return "Fiscal Year Details";
  if (pathname.includes("/sales-taxes-templates/") && pathname !== "/sales-taxes-templates" && pathname !== "/sales-taxes-templates/new") return "Sales Taxes Template Details";
  if (pathname.includes("/purchase-taxes-templates/") && pathname !== "/purchase-taxes-templates" && pathname !== "/purchase-taxes-templates/new") return "Purchase Taxes Template Details";
  if (pathname.includes("/departments/") && pathname !== "/departments" && pathname !== "/departments/new") return `${getDoctypeAlias('Department')} Details`;
  if (pathname.includes("/terms/") && pathname !== "/terms" && pathname !== "/terms/new") return "Terms Details";
  if (pathname.includes("/delivery-trips/") && pathname !== "/delivery-trips" && pathname !== "/delivery-trips/new") return `${getDoctypeAlias('Delivery Trip')} Details`;
  if (pathname.includes("/drivers/") && pathname !== "/drivers" && pathname !== "/drivers/new") return `${getDoctypeAlias('Driver')} Details`;
  if (pathname.includes("/vehicles/") && pathname !== "/vehicles" && pathname !== "/vehicles/new") return `${getDoctypeAlias('Vehicle')} Details`;
  if (pathname.includes("/leave-block-lists/") && pathname !== "/leave-block-lists" && pathname !== "/leave-block-lists/new") return "Leave Block List Details";
  if (pathname.includes("/project-types/") && pathname !== "/project-types" && pathname !== "/project-types/new") return "Project Type Details";
  if (pathname.includes("/user-groups/") && pathname !== "/user-groups" && pathname !== "/user-groups/new") return "User Group Details";
  if (pathname.includes("/reports/") && pathname !== "/reports" && pathname !== "/reports/new") return "Report Details";


  return "";
};


const getParentBreadcrumb = (pageTitle) => {
  const a = getDoctypeAlias;
  const map = {
    [`${a('Lead')} Details`]: { title: a('Lead') + "s", path: "/leadlist" },
    ["Create " + a('Lead')]: { title: a('Lead') + "s", path: "/leadlist" },
    [`${a('Opportunity')} Details`]: { title: a('Opportunity') + "s", path: "/opportunity" },
    ["Create " + a('Opportunity')]: { title: a('Opportunity') + "s", path: "/opportunity" },
    [`${a('User')} Details`]: { title: "Users", path: "/users" },
    [`${a('Company')} Details`]: { title: "Companies", path: "/companies" },
    "Salutation Details": { title: "Salutations", path: "/salutations" },
    "Source Details": { title: "Sources", path: "/sources" },
    "Currency Details": { title: "Currencies", path: "/currencies" },
    [`${a('Opportunity Type')} Details`]: { title: a('Opportunity') + " Types", path: "/opportunity-types" },
    [`${a('Sales Stage')} Details`]: { title: "Sales Stages", path: "/sales-stages" },
    [`${a('Customer Group')} Details`]: { title: a('Customer') + " Groups", path: "/customer-groups" },
    "Mode of Payment Details": { title: "Mode of Payment", path: "/mode-of-payment" },
    "Payment Term Details": { title: "Payment Terms", path: "/payment-terms" },
    [`${a('Payment Terms Template')} Details`]: { title: "Payment Terms Templates", path: "/payment-terms-templates" },
    "Address Details": { title: "Addresses", path: "/addresses" },
    "Account Details": { title: "Accounts", path: "/accounts" },
    [`${a('Warehouse')} Details`]: { title: "Warehouses", path: "/warehouses" },
    [`${a('Item Group')} Details`]: { title: a('Item') + " Groups", path: "/items/groups" },
    [`${a('Item')} Details`]: { title: a('Item') + "s", path: "/items" },
    ["Create " + a('Item')]: { title: a('Item') + "s", path: "/items" },
    [`${a('Quotation')} Details`]: { title: a('Quotation') + "s", path: "/quotations" },
    "Estimation Details": { title: "Estimations", path: "/estimations" },
    "Unit of Measure Details": { title: "UOM List", path: "/uom" },
    "UOM Conversion Details": { title: "UOM Conversion List", path: "/uom/conversions" },
    [`${a('Item Attribute')} Details`]: { title: a('Item') + " Attributes", path: "/item-attributes" },
    [`${a('Cost Center')} Details`]: { title: "Cost Centers", path: "/cost-centers" },
    [`${a('Sales Order')} Details`]: { title: a('Sales Order') + "s", path: "/sales-orders" },
    ["Create " + a('Sales Order')]: { title: a('Sales Order') + "s", path: "/sales-orders" },
    [`${a('Sales Invoice')} Details`]: { title: a('Sales Invoice') + "s", path: "/sales-invoices" },
    ["Create " + a('Sales Invoice')]: { title: a('Sales Invoice') + "s", path: "/sales-invoices" },
    [`${a('Delivery Note')} Details`]: { title: a('Delivery Note') + "s", path: "/delivery-notes" },
    ["Create " + a('Delivery Note')]: { title: a('Delivery Note') + "s", path: "/delivery-notes" },
    [`${a('Purchase Order')} Details`]: { title: a('Purchase Order') + "s", path: "/purchase-orders" },
    ["Create " + a('Purchase Order')]: { title: a('Purchase Order') + "s", path: "/purchase-orders" },
    [`${a('Purchase Receipt')} Details`]: { title: a('Purchase Receipt') + "s", path: "/purchase-receipts" },
    ["Create " + a('Purchase Receipt')]: { title: a('Purchase Receipt') + "s", path: "/purchase-receipts" },
    [`${a('Purchase Invoice')} Details`]: { title: a('Purchase Invoice') + "s", path: "/purchase-invoices" },
    ["Create " + a('Purchase Invoice')]: { title: a('Purchase Invoice') + "s", path: "/purchase-invoices" },
    [`${a('Sales Person')} Details`]: { title: "Sales Person", path: "/salesperson" },
    [`${a('Journal Entry')} Details`]: { title: a('Journal Entry') + "s", path: "/journal-entries" },
    ["Create " + a('Journal Entry')]: { title: a('Journal Entry') + "s", path: "/journal-entries" },
    "Journal Entry Template Details": { title: a('Journal Entry') + " Templates", path: "/journal-entry-templates" },
    [`${a('Payment Entry')} Details`]: { title: a('Payment Entry') + "s", path: "/payment-entries" },
    ["Create " + a('Payment Entry')]: { title: a('Payment Entry') + "s", path: "/payment-entries" },
    [`${a('Project')} Details`]: { title: "Projects", path: "/projects" },
    [`${a('Project Template')} Details`]: { title: "Project Templates", path: "/project-templates" },
    [`${a('Employee')} Details`]: { title: "Employees", path: "/employee-list" },
    [`${a('Bank')} Details`]: { title: "Banks", path: "/banks" },
    [`${a('Bank Account')} Details`]: { title: "Bank Accounts", path: "/bank-accounts" },
    "Bank Account Type Details": { title: "Bank Account Types", path: "/bank-account-types" },
    "Bank Account Subtype Details": { title: "Bank Account Subtypes", path: "/bank-account-subtypes" },
    "Fiscal Year Details": { title: "Fiscal Years", path: "/fiscal-year" },
    "Sales Taxes Template Details": { title: "Sales Taxes Templates", path: "/sales-taxes-templates" },
    "Purchase Taxes Template Details": { title: "Purchase Taxes Templates", path: "/purchase-taxes-templates" },
    [`${a('Department')} Details`]: { title: "Departments", path: "/departments" },
    "Terms Details": { title: "Terms", path: "/terms" },
    ["Create " + a('Supplier')]: { title: a('Supplier') + " Master Directory", path: "/supplier-list" },
    [a('Supplier') + " Details"]: { title: a('Supplier') + " Master Directory", path: "/supplier-list" },
    ["Create " + a('Supplier') + " Group"]: { title: a('Supplier') + " Group List", path: "/supplier-group-list" },
    [a('Supplier') + " Group Details"]: { title: a('Supplier') + " Group List", path: "/supplier-group-list" },
    ["Create " + a('Supplier Quotation')]: { title: pluralize(a('Supplier Quotation')), path: "/supplier-quotations" },
    [`${a('Supplier Quotation')} Details`]: { title: pluralize(a('Supplier Quotation')), path: "/supplier-quotations" },
    [`${a('Delivery Trip')} Details`]: { title: a('Delivery Trip') + "s", path: "/delivery-trips" },
    ["Create " + a('Delivery Trip')]: { title: a('Delivery Trip') + "s", path: "/delivery-trips" },
    [`${a('Driver')} Details`]: { title: "Drivers", path: "/drivers" },
    "Create Driver": { title: "Drivers", path: "/drivers" },
    [`${a('Vehicle')} Details`]: { title: "Vehicles", path: "/vehicles" },
    "Create Vehicle": { title: "Vehicles", path: "/vehicles" },
    "Leave Block List Details": { title: "Leave Block Lists", path: "/leave-block-lists" },
    "Create Leave Block List": { title: "Leave Block Lists", path: "/leave-block-lists" },
    "Project Type Details": { title: "Project Types", path: "/project-types" },
    "Create Project Type": { title: "Project Types", path: "/project-types" },
    "User Group Details": { title: "User Groups", path: "/user-groups" },
    "Create User Group": { title: "User Groups", path: "/user-groups" },
    "Project Templates": { title: "Projects", path: "/projects" },
    [a('Customer') + " Details"]: { title: a('Customer') + "s", path: "/customers" },
    ["Create " + a('Customer')]: { title: a('Customer') + "s", path: "/customers" },
    "Create Project": { title: "Projects", path: "/projects" },
    "Create Payment Terms Template": { title: "Payment Terms Templates", path: "/payment-terms-templates" },
    "Create Employee": { title: "Employees", path: "/employee-list" },
    "Reports": { title: "Reports", path: "/reports" },
    "Create Report": { title: "Reports", path: "/reports" },
    "Edit Module": { title: "Modules", path: "/modules" },
    "Report Details": { title: "Reports", path: "/reports" },
    "Create Currency Exchange": { title: "Currency Exchange", path: "/exchange-rates" },
    "Currency Exchange Details": { title: "Currency Exchange", path: "/exchange-rates" },
    "Create Price List": { title: "Price Lists", path: "/price-lists" },
    "Price List Details": { title: "Price Lists", path: "/price-lists" },
    "Create Tax Category": { title: "Tax Categories", path: "/tax-categories" },
    "Tax Category Details": { title: "Tax Categories", path: "/tax-categories" },
    "New Campaign": { title: "Campaigns", path: "/campaigns" },
    "Campaign Details": { title: "Campaigns", path: "/campaigns" },
    "Custom Dashboard Details": { title: "Custom Dashboards", path: "/custom-dashboards" },
    "Create Custom Dashboard": { title: "Custom Dashboards", path: "/custom-dashboards" },
    "Dashboard Chart Details": { title: "Dashboard Charts", path: "/dashboard-charts" },
    "Create Dashboard Chart": { title: "Dashboard Charts", path: "/dashboard-charts" },
    "Number Card Details": { title: "Number Cards", path: "/number-cards" },
    "Create Number Card": { title: "Number Cards", path: "/number-cards" },
  };
  return map[pageTitle] || null;
};

export default function Navbar() {
  const [theme, setTheme] = useState(() => localStorage.getItem("crm_theme") || "dark");
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [user, setUser] = useState(null);
  const [DynamicPages, setDynamicPages] = useState([]);
  const searchRef = useRef(null);
  const userRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [daysLeft, setDaysLeft] = useState(null)
  const [showWarning, setShowWarning] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("crm_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };



  useEffect(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));

        console.log("Decoded Token Data:", decoded);

        if (decoded.trial_ends_at) {
          const trialEndsAt = new Date(decoded.trial_ends_at);
          const today = new Date();
          const diffTime = trialEndsAt - today;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          setDaysLeft(diffDays > 0 ? diffDays : 0);
        } else {
          console.log("Trial date is missing in token!");
        }
      } catch (err) {
        console.error("Error decoding token:", err);
      }
    }
  }, []);


  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        let history = JSON.parse(saved);
        // Filter out buggy D B suffixes that may have been cached
        history = history.filter(h => !h.title.includes(" D B"));
        setSearchHistory(history);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      } catch { }
    }
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const decodedToken = JSON.parse(atob(token.split('.')[1]));
        const currentUserEmail = decodedToken.sub;

        let currentUser;

        if (currentUserEmail === "admin") {
          currentUser = { first_name: "Super", role: "super_admin", id: "0" };
        } else {
          const usersRes = await axios.get(`${API_BASE_URL}/users`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          currentUser = usersRes.data.users?.find(u => u.email === currentUserEmail);
        }

        if (!currentUser) {
          currentUser = {
            first_name: "User",
            role: decodedToken.role || "admin",
            email: currentUserEmail,
            id: decodedToken.user_id
          };
        } else {
          currentUser.id = currentUser.id || decodedToken.user_id;
        }

        setUser(currentUser);

      } catch (err) {
        console.error("User fetch error:", err);
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('access_token');
          window.location.href = '/login';
        }
      }
    };
    fetchUser();
  }, [navigate]);


  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchDynamicDoctypes = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        if (!token) return;
        const res = await axios.get(`${API_BASE_URL}/system/doctypes?fetch_type=Dynamic`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data && res.data.doctypes) {
          const newPages = res.data.doctypes
            .filter(dt => !dt.includes(" D B"))
            .filter(dt => !PAGES.some(p => p.title.toLowerCase() === dt.toLowerCase() || p.title.toLowerCase() === dt.toLowerCase() + "s" || p.title.toLowerCase() === dt.toLowerCase() + " list"))
            .map(dt => ({
              title: dt,
              path: `/app/Dynamic/${dt.replace(/\s+/g, '').toLowerCase()}`,
              icon: dt.charAt(0).toUpperCase(),
              keywords: [dt.toLowerCase(), "custom", "doctype", "list", dt]
            }));
          setDynamicPages(newPages);
        }
      } catch (err) {
        console.error("Error fetching doctypes for search:", err);
      }
    };
    fetchDynamicDoctypes();
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "g") {
        e.preventDefault();
        searchRef.current?.querySelector("input")?.focus();
        setShowResults(true);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  const isAuthPage = ["/", "/onboarding", "/login", "/forgot-password", "/reset-password"].includes(location.pathname);
  if (isAuthPage) return null;

  const allPages = [...getPages(), ...DynamicPages];
  const filteredPages = allPages.filter(page => {
    const term = searchTerm.toLowerCase();
    return (
      page.title.toLowerCase().includes(term) ||
      page.path.toLowerCase().includes(term) ||
      page.keywords.some(k => k.toLowerCase().includes(term))
    );
  });

  const saveToHistory = (page) => {
    const newHistory = [page, ...searchHistory.filter(h => h.path !== page.path)].slice(0, MAX_HISTORY);
    setSearchHistory(newHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  };

  const handleNavigate = (page) => {
    saveToHistory(page);
    setSearchTerm("");
    setShowResults(false);
    // Ensure the path is absolute to prevent relative navigation errors from old cached history
    const targetPath = page.path.startsWith('/') ? page.path : '/' + page.path;
    navigate(targetPath);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_email");
    localStorage.removeItem("login_provider");
    navigate("/login");
  };

  const getUserInitials = () => {
    if (!user) return "U";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    if (firstName && lastName) return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    if (firstName) return firstName.charAt(0).toUpperCase();
    return "U";
  };

  const currentPageTitle = getPageTitle(location.pathname);
  const showPath = currentPageTitle !== "Login" && currentPageTitle !== "";
  const parentPath = getParentBreadcrumb(currentPageTitle);

  return (
    <>
      <style>{navbarCss}</style>
      <nav className="navbar">
        <div className="navbar-container">

          {/* Left: Logo + Path */}
          <div className="navbar-left">
            <div className="navbar-logo" onClick={() => navigate("/dashboard")} style={{ marginRight: '16px' }}>
              <img src="/kylecrm.svg" alt="KyleCRM" style={{ height: '32px' }} />
              <span className="logo-text">KyleCRM</span>
            </div>

            {showPath && (
              <div className="page-path">
                <Link to="/dashboard" className="path-item" style={{ color: currentPageTitle === "Dashboard" ? '#111827' : '#64748b', padding: '0 4px', fontWeight: currentPageTitle === "Dashboard" ? '600' : '500', textDecoration: 'none' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '-2px' }}>
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                  Dashboard
                </Link>

                {currentPageTitle !== "Dashboard" && (
                  <>
                    <span className="path-arrow" style={{ padding: '0 6px', fontSize: '13px' }}>/</span>
                    {parentPath && (
                      <>
                        <Link to={parentPath.path} className="path-item" style={{ color: '#64748b', padding: '0 4px', fontWeight: '500', textDecoration: 'none' }}>{parentPath.title}</Link>
                        <span className="path-arrow" style={{ padding: '0 6px', fontSize: '13px' }}>/</span>
                      </>
                    )}
                    <Link to={location.pathname} className="path-item active" style={{ color: '#111827', padding: '0 4px', fontWeight: '600', textDecoration: 'none' }}>{currentPageTitle}</Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right Section */}
          <div className="navbar-right">

            {daysLeft !== null && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '16px',
                fontSize: '11px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                letterSpacing: '0.01em',
                lineHeight: '1',
                cursor: 'default',
                background: '#dcfce7',
                color: '#166534',
                border: '1px solid #bbf7d0',
              }}>
                <span style={{ position: 'relative', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                  <span style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: '#16a34a',
                    display: 'block',
                    position: 'relative',
                    zIndex: 1,
                  }} />
                </span>
                {daysLeft > 0 ? `${daysLeft} days trial left` : 'Trial expired'}
              </div>
            )}



            {/* Search Bar */}
            <div className="nav-search-container" ref={searchRef}>
              <div className="nav-search-wrapper">
                <span className="nav-search-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </span>
                <input
                  type="text"
                  className="nav-search-input"
                  placeholder="Quick search... (Ctrl + G)"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setShowResults(true); }}
                  onFocus={() => setShowResults(true)}
                  onKeyDown={(e) => { if (e.key === "Escape") setShowResults(false); }}
                />
                {searchTerm ? (
                  <button className="nav-clear-search" onClick={() => setSearchTerm("")}>✕</button>
                ) : (
                  <div className="nav-search-shortcut">
                    <kbd>✕</kbd>
                    <kbd>G</kbd>
                  </div>
                )}
              </div>

              {showResults && (searchTerm || searchHistory.length > 0) && (
                <div className="nav-search-dropdown">
                  {searchTerm && filteredPages.length > 0 && (
                    <div className="nav-search-section">
                      <div className="nav-search-section-title">Search Results</div>
                      {filteredPages.map(page => (
                        <div key={page.path} className="nav-search-item" onClick={() => handleNavigate(page)}>
                          <div className="nav-search-item-icon">{page.icon}</div>
                          <div className="nav-search-item-info">
                            <div className="nav-search-item-title">{page.title}</div>
                            <div className="nav-search-item-path">{page.path}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {searchTerm && filteredPages.length === 0 && (
                    <div className="nav-search-section">
                      <div className="nav-search-item" style={{ justifyContent: "center", color: "#94a3b8", fontSize: "13px" }}>
                        No matches found
                      </div>
                    </div>
                  )}
                  {!searchTerm && searchHistory.length > 0 && (
                    <div className="nav-search-section">
                      <div className="nav-search-section-title">Recent Pages</div>
                      {searchHistory.map(page => (
                        <div key={page.path} className="nav-search-item" onClick={() => handleNavigate(page)}>
                          <div className="nav-search-item-icon">{page.icon}</div>
                          <div className="nav-search-item-info">
                            <div className="nav-search-item-title">{page.title}</div>
                            <div className="nav-search-item-path">{page.path}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Global Dark/Light Theme Switcher (3D Neumorphic Button) */}
            <div className="neumorphic-toggle-wrapper">
              <div className="toggle">
                <input
                  type="checkbox"
                  checked={theme === "light"}
                  onChange={toggleTheme}
                  title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                />
                <span className="button"></span>
                <span className="label">{theme === "light" ? "☼" : "🌙"}</span>
              </div>
            </div>

            <div className="nav-divider"></div>

            {/* User Profile */}
            {user && (
              <div className="user-profile" ref={userRef} onClick={() => setShowUserMenu(!showUserMenu)}>
                <div className="user-avatar">{getUserInitials()}</div>
                <div className="user-info-text">
                  <div className="user-name">{user.first_name}</div>
                  <div className="user-role">
                    {user.role === "super_admin" ? "ADMINISTRATOR" :
                      user.role === "admin" ? "ADMINISTRATOR" :
                        (user.role ? user.role.toUpperCase() : "USER")}
                  </div>
                </div>
                <span className={`dropdown-arrow ${showUserMenu ? "open" : ""}`}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>

                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <div className="user-dropdown-avatar">{getUserInitials()}</div>
                      <div className="user-dropdown-name">{user.first_name} {user.last_name || ""}</div>
                      <div className="user-dropdown-email">{user.email}</div>
                    </div>
                    <div className="user-dropdown-item" onClick={() => { navigate(`/users/${user.id}`); setShowUserMenu(false); }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      Account Settings
                    </div>
                    <div className="user-dropdown-divider" />
                    <div className="user-dropdown-item logout-item" onClick={handleLogout}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      Sign Out
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </nav>


      {daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && showWarning && (
        <div style={{
          backgroundColor: '#fffbeb',
          borderBottom: '1px solid #fde68a',
          color: '#92400e',
          padding: '10px 24px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '12px',
          fontSize: '13px',
          fontWeight: '600',
          position: 'relative',
          zIndex: 999,
          animation: 'slideDown 0.3s ease-out'
        }}>
          <span style={{ fontSize: '16px' }}>⚠️</span>
          <span>
            Your trial expires in <strong>{daysLeft} days</strong>. To avoid interruption in your sales workflow, please upgrade your plan.
          </span>
          <button
            onClick={() => {/*  */ }}
            style={{
              backgroundColor: '#d97706',
              color: 'white',
              border: 'none',
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              marginLeft: '10px',
              transition: 'all 0.2s'
            }}
          >
            Upgrade Now
          </button>

          {/* Close Button */}
          <button
            onClick={() => setShowWarning(false)}
            style={{
              position: 'absolute',
              right: '20px',
              background: 'transparent',
              border: 'none',
              color: '#b45309',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold'
            }}
          >
            ✕
          </button>
        </div>
      )}


    </>
  );
}