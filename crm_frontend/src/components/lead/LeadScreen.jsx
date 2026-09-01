// import { useState, useEffect, useRef } from "react";
// import { mergeMetadata } from "../../utils/metaEngine";
// import { useParams, useNavigate, useLocation, useSearchParams } from "react-router-dom";
// import { API_BASE_URL, MEDIA_URL } from "../../config";
// import DatePicker from "react-datepicker";
// import {
//   ChevronDown, ChevronLeft, ChevronRight, Search, Bell, User, Contact, MoreVertical, Menu, Plus,
//   Phone, Mail, Briefcase, MapPin, Calendar, DollarSign, CheckCircle,
//   Clock, Globe, Filter, X, Printer, Paperclip, Tag, Share2, Heart, MessageSquare, Video, Calendar as CalendarIcon, RefreshCw, Download,
//   Trash2,
//   Image as ImageIcon,
//   FileText,
//   Pencil,
//   Camera,
//   ArrowLeft,
//   ArrowRight,
//   UploadCloud, Grid,
//   LayoutDashboard, Info, Users, Link, Activity, GitBranch, History, GripVertical, Settings, Check
// } from "lucide-react";
// import "react-datepicker/dist/react-datepicker.css";
// import { useGoogleLogin } from "@react-oauth/google";
// import ErrorBoundary from "../common/ErrorBoundary";

// import CreateUserModal from "../user/CreateUserModal";
// import NewSourcePage from "../subModals/NewSourcePage";
// import CustomizeFormModal from "../CustomizeFormModal";
// import NewGenderPage from "../subModals/NewGenderPage";
// import AddSalutation from "../subModals/AddSalutation";
// import CountryCreateForm from "../country/CountryCreateForm";
// import NewTerritoryPage from "../territory/NewTerritoryPage";
// import IndustryModal from "../industry/IndustryModal";
// import NewMarketSegmentPage from "../marketSegments/NewMarketSegmentPage";
// import StateCreatePage from "../state/StateCreatePage";
// import AddToDoModal from "../lead/AddToDoModal";
// import ShareModal from "../lead/ShareModal";
// import CurrencyCreateForm from "../currency/CurrencyCreateForm";
// import CustomerModal from "../customer/CustomerModal";

// const css = `
//   @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

//   :root {
//     --primary-color: #099268;
//     --primary-hover: #087f5b;
//     --bg-main: #f8f9fc;
//     --card-bg: rgba(255, 255, 255, 0.9);
//     --border-color: #e2e8f0;
//     --text-main: #1e293b;
//     --text-muted: #64748b;
//     --glass-bg: rgba(255, 255, 255, 0.7);
//     --glass-border: rgba(255, 255, 255, 0.3);
//     --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
//     --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
//     --radius-md: 12px;
//     --radius-lg: 16px;
//       --font-family: 'Inter', sans-serif;
//   --font-size-base: 14px;
//   --line-height-base: 1.5;
//   }

//   * { margin: 0; padding: 0; box-sizing: border-box; }

//   Body, .lead-page, input, button, select, textarea {
//   font-family: var(--font-family);
//   font-size: var(--font-size-base);
//   line-height: var(--line-height-base);
// }

//   Body {
//     font-family: 'Inter', sans-serif;
//     background: var(--bg-main);
//     color: var(--text-main);
//   }

//   .lead-page {
//     display: flex;
//     flex-direction: column;
//     height: 100vh;
//     overflow: hidden;
//   }

//   /* Stepper */
//   .stepper-wrapper {
//     display: flex;
//     width: 100%;
//     margin: 8px 0 4px; /* Use margin instead of padding */
//     border-radius: 8px; /* Curve the clipping boundary itself */
//     overflow-x: auto;
//     -webkit-overflow-scrolling: touch;
//     scrollbar-width: none; /* Hide scrollbar for Firefox */
//   }
//   .stepper-wrapper::-webkit-scrollbar {
//     display: none; /* Hide scrollbar for Chrome/Safari/Opera */
//   }
//   .step-btn {
//     flex: 1 1 auto;
//     min-width: 0;
//     overflow: hidden;
//     text-overflow: ellipsis;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     padding: 10px 8px 10px 14px;
//     font-size: 12px;
//     font-weight: 600;
//     color: #fff;
//     margin-right: -6px;
//     cursor: pointer;
//     text-decoration: none;
//     clip-path: polygon(0% 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 0% 100%, 8px 50%);
//     white-space: nowrap;
//     transition: all 0.2s ease;
//   }
//   .step-btn:first-child {
//     clip-path: polygon(
//       8px 0%, 
//       calc(100% - 8px) 0%, 
//       100% 50%, 
//       calc(100% - 8px) 100%, 
//       8px 100%, 
//       5.5px calc(100% - 0.5px), 
//       3.3px calc(100% - 1.4px), 
//       1.4px calc(100% - 3.3px), 
//       0.5px calc(100% - 5.5px), 
//       0% calc(100% - 8px), 
//       0% 8px, 
//       0.5px 5.5px, 
//       1.4px 3.3px, 
//       3.3px 1.4px, 
//       5.5px 0.5px
//     );
//     border-radius: 8px 0 0 8px;
//     padding-left: 10px;
//   }
//   .step-btn:last-child {
//     clip-path: polygon(
//       0% 0%, 
//       calc(100% - 8px) 0%, 
//       calc(100% - 5.5px) 0.5px, 
//       calc(100% - 3.3px) 1.4px, 
//       calc(100% - 1.4px) 3.3px, 
//       calc(100% - 0.5px) 5.5px, 
//       100% 8px, 
//       100% calc(100% - 8px), 
//       calc(100% - 0.5px) calc(100% - 5.5px), 
//       calc(100% - 1.4px) calc(100% - 3.3px), 
//       calc(100% - 3.3px) calc(100% - 1.4px), 
//       calc(100% - 5.5px) calc(100% - 0.5px), 
//       calc(100% - 8px) 100%, 
//       0% 100%, 
//       8px 50%
//     );
//     border-radius: 0 8px 8px 0;
//     margin-right: 0;
//     padding-right: 10px;
//   }
//   .step-btn.completed {
//     background: #d1fae5;
//     color: #065f46;
//   }
//   .step-btn.active {
//     background: #099268;
//     color: #fff;
//     box-shadow: inset 0 -3px 0 rgba(255,255,255,0.3);
//   }
//   .step-btn.inactive {
//     background: #e5e7eb;
//     color: #4b5563;
//   }
//   .step-btn i, .step-btn svg {
//     margin-right: 6px;
//     font-size: 12px;
//     flex-shrink: 0;
//   }

// /* Section toggle switch */
// .switch-wrapper { display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 500; color: #6b7280; cursor: pointer; }
// .switch { position: relative; display: inline-block; width: 30px; height: 16px; flex-shrink: 0; }
// .switch input { opacity: 0; width: 0; height: 0; }
// .slider { position: absolute; inset: 0; background: #ccc; transition: .4s; border-radius: 34px; cursor: pointer; }
// .slider:before { content: ""; position: absolute; height: 12px; width: 12px; left: 2px; bottom: 2px; background: #fff; transition: .4s; border-radius: 50%; }
// input:checked + .slider { background: #099268; }
// input:checked + .slider:before { transform: translateX(14px); }

// /* Collapsible sidebars */
// .left-panel.collapsed { width: 0; overflow: hidden; border-right: none; padding: 0; }
// .right-sidebar.collapsed { width: 0; min-width: 0; padding: 0; overflow: hidden; border-left: none; }
// .sidebar-toggle-btn {
//   position: absolute; z-index: 100; background: #fff; border: 1px solid #e5e7eb;
//   color: #6b7280; width: 24px; height: 24px; border-radius: 50%;
//   display: flex; align-items: center; justify-content: center; cursor: pointer;
//   box-shadow: 0 1px 2px rgba(0,0,0,.08);
// }

//   /* DatePicker Full Width */
//   .react-datepicker-wrapper { width: 100%; }

//   /* G——G—— Top bar G——G—— */
//   .topbar {
//     height: 72px;
//     background: #fff;
//     border-bottom: 1px solid var(--border-color);
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     padding: 0 32px;
//     flex-shrink: 0;
//     z-index: 100;
//   }

//   .topbar-left {
//     display: flex;
//     align-items: center;
//     gap: 16px;
//   }

//   .menu-icon {
//     background: #f1f5f9;
//     border: none;
//     cursor: pointer;
//     color: var(--text-muted);
//     width: 40px;
//     height: 40px;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     border-radius: 10px;
//     transition: all 0.2s;
//   }
//   .menu-icon:hover { background: #e2e8f0; color: var(--text-main); }

//   .lead-title {
//     font-size: 24px;
//     font-weight: 700;
//     color: var(--text-main);
//     letter-spacing: -0.02em;
//   }

//   .not-saved-badge {
//     font-size: 12px;
//     color: #d97706;
//     background: #fffbeb;
//     border: 1px solid #fef3c7;
//     border-radius: 20px;
//     padding: 4px 12px;
//     font-weight: 600;
//   }

//   .topbar-right {
//     display: flex;
//     align-items: center;
//     gap: 12px;
//   }

//   .tb-btn {
//     display: flex;
//     align-items: center;
//     gap: 8px;
//     padding: 10px 18px;
//     border: 1px solid var(--border-color);
//     border-radius: 10px;
//     background: white;
//     font-size: 14px;
//     font-weight: 600;
//     cursor: pointer;
//     color: var(--text-main);
//     transition: all 0.2s;
//   }
//   .tb-btn:hover { border-color: var(--primary-color); color: var(--primary-color); }

//   .tb-btn-icon {
//     width: 34px;
//     height: 34px;
//     border: 1px solid var(--border-color);
//     border-radius: 10px;
//     background: white;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     cursor: pointer;
//     color: var(--text-muted);
//     transition: all 0.2s;
//   }
//   .tb-btn-icon:hover { border-color: var(--primary-color); color: var(--primary-color); }

//   .save-btn {
//     padding: 8px 16px;
//     background: var(--primary-color);
//     color: white;
//     border: none;
//     border-radius: 10px;
//     font-size: 14px;
//     font-weight: 700;
//     cursor: pointer;
//     transition: all 0.2s;
//     box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
//   }
//   .save-btn:hover { background: var(--primary-hover); transform: translateY(-1px); }
//   .save-btn:disabled { background: #94a3b8; cursor: not-allowed; transform: none; }

//   /* G——G—— body layout G——G—— */
// .body-wrap {
//     display: flex;
//     flex: 1;
//     overflow: hidden;
//     position: relative;
// }

//   .left-panel {
//     width: 280px;
//     background: white;
//     border-right: 1px solid var(--border-color);
//     display: flex;
//     flex-direction: column;
//     overflow-y: auto;
//   }

  

//   .avatar-box {
//     padding: 40px 24px 32px;
//     display: flex;
//     flex-direction: column;
//     align-items: center;
//     gap: 16px;
//     border-bottom: 1px solid var(--border-color);
//   }

//   .avatar-circle {
//     width: 120px;
//     height: 120px;
//     background: linear-gradient(135deg, #4361ee, #4cc9f0);
//     border-radius: 24px;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     font-size: 42px;
//     font-weight: 700;
//     color: white;
//     box-shadow: 0 10px 25px rgba(67, 97, 238, 0.2);
//   }

//   .meta-items {
//     padding: 24px 0;
//     flex: 1;
//   }

//   .meta-row {
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     padding: 8px 24px;
//     cursor: pointer;
//     transition: all 0.2s;
//     color: var(--text-main);
//     font-size: 14px;
//     font-weight: 500;
//   }
//   .meta-row:hover { background: #f8fafc; color: var(--primary-color); }

//   .meta-row-left {
//     display: flex;
//     align-items: center;
//     gap: 12px;
//   }

//   .meta-add {
//     background: #f1f5f9;
//     border: none;
//     cursor: pointer;
//     color: var(--text-muted);
//     width: 28px;
//     height: 28px;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     border-radius: 8px;
//     transition: all 0.2s;
//   }
//   .meta-add:hover { background: var(--primary-color); color: white; }

//   .meta-divider {
//     height: 1px;
//     background: #f1f3f5;
//     margin: 10px 24px;
//   }

//   .meta-footer {
//     padding: 24px;
//     background: #f8fafc;
//     border-top: 1px solid var(--border-color);
//   }

//   .follow-btn {
//     width: 100%;
//     margin-top: 16px;
//     padding: 10px;
//     background: white;
//     border: 1px solid var(--border-color);
//     border-radius: 10px;
//     font-size: 13px;
//     font-weight: 700;
//     color: var(--text-main);
//     cursor: pointer;
//     transition: all 0.2s;
//   }
//   .follow-btn:hover { border-color: var(--primary-color); color: var(--primary-color); }

//   /* G——G—— Right content area G——G—— */
// .right-area {
//     flex: 1;
//     min-width: 0;
//     overflow: hidden;
//     padding: 0;
//     background: var(--bg-main);
//     display: flex;
//     flex-direction: column;
// }
//     .right-sidebar {
//   width: 320px;
//   background: white;
//   border-left: 1px solid var(--border-color);
//   overflow-y: auto;
//   flex-shrink: 0;
//   padding: 24px;
// }
// .right-area {
//   flex: 1;
//   min-width: 0;
//   overflow-y: auto;
// }
//   .sidebar-section-title {
//   display: flex;
//   align-items: center;
//   gap: 6px;
//   font-size: 13px;
//   font-weight: 600;
//   color: #64748b;
//   text-transform: uppercase;
//   letter-spacing: 0.5px;
//   margin: 20px 0 12px;
//   cursor: pointer;
// }
//   .sidebar-field-row {
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   padding: 8px 0;
//   font-size: 13px;
// }

// .sidebar-field-label { color: #94a3b8; }

// .sidebar-field-value {
//   color: #1e293b;
//   cursor: pointer;
//   padding: 4px 8px;
//   border-radius: 6px;
//   max-width: 180px;
//   text-align: right;
//   overflow: hidden;
//   text-overflow: ellipsis;
// }
// .sidebar-field-value:hover { background: #f1f5f9; }
// .sidebar-field-value.empty { color: #cbd5e1; font-style: italic; }

// .sidebar-field-input {
//   height: 32px;
//   font-size: 13px;
//   padding: 0 8px;
//   border: 1.5px solid #099268;
//   border-radius: 6px;
//   outline: none;
//   text-align: right;
//   max-width: 180px;
// }

// @media (max-width: 1200px) { .right-sidebar { display: none; } }

//   .tabs-bar {
//     background: rgba(255, 255, 255, 0.8);
//     backdrop-filter: blur(10px);
//     border-bottom: 1px solid var(--border-color);
//     padding: 0 40px;
//     display: flex;
//     gap: 8px;
//     position: sticky;
//     top: 0;
//     z-index: 50;
//   }

//   .crm-panel-breadcrumb {
//   font-size: 11px;
//   color: #94a3b8;
//   margin-bottom: 16px;
//   font-weight: 500;
// }
// .crm-panel-header {
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   text-align: center;
//   padding-bottom: 20px;
//   border-bottom: 1px solid #f1f5f9;
//   margin-bottom: 8px;
// }
// .crm-panel-avatar {
//   width: 56px;
//   height: 56px;
//   border-radius: 50%;
//   background: linear-gradient(135deg, #4f46e5, #6366f1);
//   color: white;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   font-size: 20px;
//   font-weight: 700;
//   margin-bottom: 10px;
// }
// .crm-panel-name {
//   font-size: 15px;
//   font-weight: 700;
//   color: #0f172a;
//   margin-bottom: 12px;
// }
// .crm-panel-icon-row {
//   display: flex;
//   gap: 8px;
// }
// .crm-icon-btn {
//   width: 32px;
//   height: 32px;
//   border-radius: 8px;
//   border: 1px solid #e2e8f0;
//   background: #fff;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   color: #64748b;
//   cursor: pointer;
//   transition: all 0.15s;
// }
// .crm-icon-btn:hover { background: #f1f5f9; color: #0f172a; }
// .crm-icon-btn.danger:hover { background: #fef2f2; color: #ef4444; border-color: #fecaca; }

// .crm-section-toggle {
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   padding: 10px 0;
//   cursor: pointer;
//   margin-top: 8px;
// }
// .crm-section-toggle-left {
//   display: flex;
//   align-items: center;
//   gap: 6px;
//   font-size: 13px;
//   font-weight: 600;
//   color: #1e293b;
// }
// .crm-section-toggle .chevron {
//   transition: transform 0.2s;
//   color: #94a3b8;
// }
// .crm-section-toggle .chevron.collapsed { transform: rotate(-90deg); }
// .crm-section-edit-icon { color: #94a3b8; cursor: pointer; }
// .crm-section-edit-icon:hover { color: #099268; }

//   .number-cell, .financial-amount, .annual-revenue {
//   font-variant-numeric: tabular-nums;
// }

//   .tab {
//     padding: 20px 24px;
//     font-size: 14px;
//     font-weight: 600;
//     color: var(--text-muted);
//     cursor: pointer;
//     background: none;
//     border: none;
//     border-bottom: 3px solid transparent;
//     transition: all 0.2s;
//   }
//   .tab:hover { color: var(--text-main); }
//   .tab.active { color: var(--primary-color); border-bottom-color: var(--primary-color); }

//   .form-content {
//     padding: 32px 40px 24px;
//     display: flex;
//     flex-direction: column;
//     gap: 24px;
//   }

//   /* G——G—— Section G——G—— */
//   .form-section-card {
//     background: #ffffff;
//     border: 1px solid #e9ecf2;
//     border-radius: 16px;
//     padding: 28px;
//     box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
//     transition: transform 0.2s ease, box-shadow 0.2s ease;
//     position: relative;
//   }
//   .form-section-card:hover {
//     box-shadow: 0 12px 30px rgba(15, 14, 30, 0.04);
//   }

//   .section-header-row {
//     padding: 20px 28px;
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     cursor: pointer;
//     background: #fcfcfd;
//     border-bottom: 1px solid var(--border-color);
//     border-radius: var(--radius-lg) var(--radius-lg) 0 0;
//   }

//   .section-title {
//     font-size: 18px;
//   font-weight: 600;
//     color: var(--text-main);
//   }

//   .card-title {
//   font-size: 16px;
//   font-weight: 600;
// }

//   .section-body {
//     padding: 28px;
//   }

//   .four-col-grid {
//     display: grid;
//     grid-template-columns: repeat(2, 1fr);
//     gap: 20px 24px;
//   }

//   .form-group {
//     display: flex;
//     flex-direction: column;
//     gap: 6px;
//     min-width: 0;
//   }
//   .form-group-full-width {
//     grid-column: span 2;
//   }

// .field-label {
//   font-size: 14px;
//   font-weight: 500;
//   color: #475569;
//   text-transform: none;
//   letter-spacing: normal;
//   margin-bottom: 6px;
// }

// .field-input, .field-select {
//     height: 40px;
//     padding: 0 14px;
//     border: 1.5px solid #e2e8f0;
//     border-radius: 10px;
//     font-size: 14px;
//     font-weight: 400;
//     font-family: 'Inter', sans-serif;
//     color: #1e293b;
//     background: #ffffff;
//     transition: all 0.2s ease;
//     outline: none;
//     width: 100%;
//   }
//     .table-header {
//   font-size: 14px;
//   font-weight: 600;
// }
//   .table-data {
//   font-size: 13px;
//   font-weight: 400;
// }


//   .field-input:focus, .field-select:focus {
//     border-color: #099268;
//     box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
//   }

//   .field-checkbox-row {
//     display: flex;
//     align-items: center;
//     gap: 8px;
//     padding: 4px 0;
//     font-size: 14px;
//     color: #374151;
//     cursor: pointer;
//   }

//   .field-checkbox-row input[type="checkbox"] {
//     width: 16px;
//     height: 16px;
//     accent-color: #099268;
//     cursor: pointer;
//     margin: 0;
//   }

//   /* Searchable Dropdown */
//  /* Improved Dropdown Styles */
// .searchable-wrapper {
//   position: relative;
//   width: 100%;
// }

// .dropdown-list {
//   position: absolute;
//   top: 100%;
//   left: 0;
//   right: 0;
//   background: #fff;
//   border: 1.5px solid #dee2e6;
//   border-radius: 12px;
//   margin-top: 8px;
//   max-height: 320px;
//   overflow-y: auto;
//   z-index: 1000;
//   box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
// }

// .dropdown-item {
//   padding: 12px 16px;
//   cursor: pointer;
//   font-size: 14px;
//   font-weight: 400;
//   transition: background 0.15s;
//   border-bottom: 1px solid #f1f3f5;
// }
// .dropdown-item:hover { background: #f8f9fa; }

// .dropdown-item:last-child {
//   border-bottom: none;
// }

// .dropdown-divider {
//   height: 1px;
//   background: #e9ecef;
//   margin: 8px 0;
// }

// .create-new-link {
//   padding: 12px 16px;
//   cursor: pointer;
//   font-size: 14px;
//   color: #099268;
//   font-weight: 600;
//   transition: background 0.15s;
// }
// .create-new-link:hover { background: #f8f9fa; }

// .advanced-search-link {
//   padding: 12px 16px;
//   cursor: pointer;
//   font-size: 14px;
//   color: #6b7280;
//   font-weight: 500;
//   transition: background 0.15s;
//   border-top: 1px solid #e9ecef;
// }
// .advanced-search-link:hover { background: #f8f9fa; color: #099268; }

//   .center {
//     display: flex;
//     height: 100vh;
//     align-items: center;
//     justify-content: center;
//     background: white;
//   }

//   .spinner {
//     width: 48px;
//     height: 48px;
//     border: 4px solid #f1f5f9;
//     border-top-color: var(--primary-color);
//     border-radius: 50%;
//     animation: spin 1s linear infinite;
//   }
//     .sub-modal-overlay {
//   position: fixed;
//   inset: 0;
//   background: rgba(15, 14, 30, 0.5);
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   z-index: 1100;
//   backdrop-filter: blur(4px);
// }

// .sub-modal {
//   background: white;
//   border-radius: 20px;
//   width: 600px;
//   max-width: 90vw;
//   max-height: 80vh;
//   overflow: hidden;
//   display: flex;
//   flex-direction: column;
//   box-shadow: 0 25px 50px rgba(0,0,0,0.25);
// }

// .modal-overlay {
//   position: fixed;
//   inset: 0;
//   background: rgba(15, 14, 30, 0.35);
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   z-index: 1000;
//   backdrop-filter: blur(8px);
// }

// .btn {
//   height: 44px;
//   padding: 0 24px;
//   border-radius: 8px;
//   font-size: 14px;
//   font-weight: 600;
//   cursor: pointer;
//   font-family: 'Inter', sans-serif;
//   transition: all 0.2s;
//   border: none;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   gap: 8px;
//   outline: none;
// }

// .btn-secondary {
//   background: #ffffff;
//   border: 1px solid #cbd5e1;
//   color: #475569;
// }

// .btn-secondary:hover {
//   background: #f8fafc;
//   border-color: #94a3b8;
// }

// /* Add this to your CSS */
// .sidebar-section-title {
//   display: flex;
//   align-items: center;
//   gap: 6px;
//   font-size: 12px;
//   font-weight: 700;
//   color: #64748b;
//   text-transform: uppercase;
//   letter-spacing: 0.5px;
//   margin: 20px 0 12px;
//   cursor: pointer;
//   padding-bottom: 8px;
//   border-bottom: 1px solid #e2e8f0;
// }

// .sidebar-field-row {
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   padding: 8px 0;
//   font-size: 13px;
//   border-bottom: 1px solid #f1f5f9;
//   transition: all 0.2s;
// }

// .sidebar-field-row:hover {
//   background: #f8fafc;
// }

// .sidebar-field-label {
//   color: #64748b;
//   font-size: 12px;
//   font-weight: 500;
// }

// .sidebar-field-value {
//   color: #1e293b;
//   cursor: pointer;
//   padding: 4px 8px;
//   border-radius: 6px;
//   max-width: 180px;
//   text-align: right;
//   overflow: hidden;
//   text-overflow: ellipsis;
//   font-size: 13px;
//   transition: all 0.2s;
// }

// .sidebar-field-value:hover {
//   background: #f1f5f9;
// }

// .sidebar-field-value.empty {
//   color: #94a3b8;
//   font-style: italic;
// }

// .sidebar-field-input {
//   height: 36px;
//   font-size: 13px;
//   padding: 0 12px;
//   border: 1.5px solid #099268;
//   border-radius: 8px;
//   outline: none;
//   background: #f8fafc;
//   width: 100%;
//   color: #1e293b;
//   font-family: 'Inter', sans-serif;
// }

// .sidebar-field-input:focus {
//   box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
// }

// .sidebar-field-value-wrapper:hover {
//   cursor: pointer;
// }

// .sidebar-field-value-wrapper:hover .edit-icon { opacity: 1; }

// .btn-primary {
//   background: #099268;
//   color: #ffffff;
//   box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2);
// }

// .btn-primary:hover {
//   background: #087f5b;
// }
//   /* G——G—— Left panel G——G—— */
// .left-panel {
//   width: 280px;
//   background: white;
//   border-right: 1px solid var(--border-color);
//   display: flex;
//   flex-direction: column;
//   overflow-y: auto;
//   flex-shrink: 0;
// }

// .avatar-box {
//   padding: 40px 24px 32px;
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   gap: 16px;
//   border-bottom: 1px solid var(--border-color);
// }

// .avatar-circle {
//   width: 120px;
//   height: 120px;
//   background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
//   border-radius: 24px;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   font-size: 48px;
//   font-weight: 700;
//   color: #64748b;
//   box-shadow: 0 4px 12px rgba(0,0,0,0.08);
// }

// .meta-items {
//   padding: 16px 0;
//   flex: 1;
// }

// .tb-btn, .save-btn, .btn, button {
//   font-size: 14px;
//   font-weight: 600;
// }

// .helper-text, .small-note, .not-saved-badge {
//   font-size: 12px;
//   font-weight: 400;
// }

// .meta-row {
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   padding: 8px 24px;
//   cursor: pointer;
//   transition: all 0.2s;
//   color: var(--text-main);
//   font-size: 14px;
//   font-weight: 500;
// }

// .meta-row:hover {
//   background: #f8fafc;
// }

// .meta-row-left {
//   display: flex;
//   align-items: center;
//   gap: 12px;
// }

// .meta-add {
//   background: #f1f5f9;
//   border: none;
//   cursor: pointer;
//   color: var(--text-muted);
//   width: 28px;
//   height: 28px;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   border-radius: 8px;
//   transition: all 0.2s;
// }



// .meta-add:hover {
//   background: var(--primary-color);
//   color: white;
// }

// .meta-divider {
//   height: 1px;
//   background: #f1f3f5;
//   margin: 8px 24px;
// }

// .meta-footer {
//   padding: 20px 24px;
//   background: #f8fafc;
//   border-top: 1px solid var(--border-color);
// }

// .follow-btn {
//   width: 100%;
//   margin-top: 16px;
//   padding: 10px;
//   background: white;
//   border: 1px solid var(--border-color);
//   border-radius: 10px;
//   font-size: 13px;
//   font-weight: 700;
//   color: var(--text-main);
//   cursor: pointer;
//   transition: all 0.2s;
// }

// .follow-btn:hover {
//   border-color: var(--primary-color);
//   color: var(--primary-color);
// }

// /* G——G—— Responsive G——G—— */
// @media (max-width: 768px) {
//   .left-panel { display: none; }
// }

//   @keyframes spin { to { transform: rotate(360deg); } }

//   @media (max-width: 1400px) { .four-col-grid { grid-template-columns: repeat(3, 1fr); } }
//   @media (max-width: 1100px) { .four-col-grid { grid-template-columns: repeat(2, 1fr); } }
//   @media (max-width: 768px) { .four-col-grid { grid-template-columns: 1fr; } .left-panel { display: none; } }

//   .draggable-field-container {
//     transition: all 0.2s ease;
//   }
//   .draggable-field-container:hover {
//     border-color: #099268 !important;
//     background: #f0fdf4 !important;
//     box-shadow: 0 4px 12px rgba(9, 146, 104, 0.08);
//   }
//     /* ===== INLINE EDITABLE FIELD STYLES ===== */
// .inline-input {
//   width: 100%;
//   padding: 6px 10px;
//   border: 2px solid #099268;
//   border-radius: 6px;
//   font-size: 14px;
//   outline: none;
//   height: 36px;
//   background: #f8fafc;
//   color: #1e293b;
//   transition: all 0.2s;
//   box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
//   font-family: 'Inter', sans-serif;
// }

// .inline-input:focus {
//   border-color: #099268;
//   box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
// }

// .inline-dropdown {
//   width: 100%;
//   padding: 6px 10px;
//   border: 2px solid #099268;
//   border-radius: 6px;
//   font-size: 14px;
//   outline: none;
//   height: 36px;
//   background: #f8fafc;
//   color: #1e293b;
//   cursor: pointer;
//   transition: all 0.2s;
//   box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
//   font-family: 'Inter', sans-serif;
//   appearance: none;
//   background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
//   background-repeat: no-repeat;
//   background-position: right 10px center;
//   padding-right: 30px;
// }

// .inline-dropdown:focus {
//   border-color: #099268;
//   box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
// }

// .view-field-container {
//   cursor: pointer;
//   padding: 4px 8px;
//   min-height: 32px;
//   border-radius: 6px;
//   display: flex;
//   align-items: center;
//   width: 100%;
//   transition: all 0.2s ease;
//   background-color: transparent;
//   border: 1px solid transparent;
//   color: #1e293b;
//   font-size: 14px;
//   font-weight: 400;
// }

// .view-field-container:hover {
//   background-color: #f0fdf4;
//   border-color: #bbf7d0;
// }

// .view-field-content {
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   width: 100%;
// }

// .view-field-value {
//   color: #1e293b;
//   font-weight: 400;
// }

// .view-field-placeholder {
//   color: #94a3b8;
//   font-style: italic;
// }

// .view-field-edit-icon {
//   font-size: 10px;
//   color: #94a3b8;
//   opacity: 0;
//   transition: opacity 0.2s;
// }

// .view-field-container:hover .view-field-edit-icon {
//   opacity: 1;
// }


// /* ===== DETAILS VIEW LAYOUT ===== */
// .details-section {
//   background: white;
//   border-radius: 12px;
//   border: 1px solid #e9ecf2;
//   padding: 10px 14px;      
//   margin-bottom: 6px;      
// }

// .details-section-title {
//   font-size: 16px;          
//   font-weight: 600;
//   margin-bottom: 6px;       
//   display: flex;
//   align-items: center;
//   gap: 6px;
//   color: #0f172a;
// }

// .details-grid {
//   display: grid;
//   grid-template-columns: repeat(3, minmax(0, 1fr));
//   gap: 4px 16px;
// }

// .details-field {
//   display: flex;
//   flex-direction: column;
//   gap: 1px;                 
//   min-width: 0;
// }

// .details-field-label {
//   font-size: 14px;           
//   color: #64748b;
//   font-weight: 500;
//   margin-bottom: 0px;        
//   padding-left: 2px;
// }
  

// /* ===== CHECKBOX FIELDS ===== */
// .checkbox-field-row {
//   display: flex;
//   align-items: center;
//   gap: 12px;
//   padding: 6px 12px;
//   background: #f8fafc;
//   border-radius: 8px;
//   border: 1px solid #e2e8f0;
//   height: 44px;
// }

// .checkbox-field-label {
//   font-size: 13px;
//   font-weight: 500;
//   color: #475569;
//   white-space: nowrap;
//   min-width: 100px;
// }

// .checkbox-field-value {
//   flex: 1;
//   max-width: 120px;
// }

// /* ===== RESPONSIVE ===== */
// @media (max-width: 1400px) {
//   .details-grid {
//     grid-template-columns: repeat(3, minmax(0, 1fr));
//   }
// }

// @media (max-width: 1200px) {
//   .details-grid {
//     grid-template-columns: repeat(2, minmax(0, 1fr));
//   }
// }

// @media (max-width: 992px) {
//   .details-grid {
//     grid-template-columns: repeat(2, minmax(0, 1fr));
//   }
// }

// @media (max-width: 600px) {
//   .details-grid {
//     grid-template-columns: minmax(0, 1fr);
//   }
// }

// /* ===== TABBED LAYOUT STYLES ===== */
// .tab-header-container {
//   display: flex;
//   align-items: center;
//   gap: 12px;
//   border-bottom: 1.5px solid #f1f5f9;
//   padding-bottom: 8px;
//   margin-bottom: 14px;
// }
// .tab-icon-wrapper {
//   color: #64748b;
//   display: flex;
//   align-items: center;
// }
// .tab-pills-wrapper {
//   display: inline-flex;
//   background: #f1f5f9;
//   border-radius: 8px;
//   padding: 3px;
//   gap: 2px;
// }
// .tab-pill-btn {
//   border: none;
//   background: transparent;
//   padding: 5px 14px;
//   font-size: 14px;
//   font-weight: 500;
//   color: #475569;
//   border-radius: 6px;
//   cursor: pointer;
//   transition: all 0.2s ease;
// }
// .tab-pill-btn:hover {
//   color: #0f172a;
// }
// .tab-pill-btn.active {
//   background: #e0f2fe;
//   color: #0284c7;
//   font-weight: 600;
// }
// `;


// const parseUTCDate = (dateString) => {
//   if (!dateString) return null;

//   // If it's already a Date object
//   if (dateString instanceof Date) return dateString;

//   // If the string doesn't have Z or timezone, add Z to treat as UTC
//   let dateStr = dateString;
//   if (!dateStr.includes('Z') && !dateStr.includes('+') && !dateStr.includes('-')) {
//     dateStr = dateStr + 'Z';
//   }

//   const date = new Date(dateStr);
//   if (isNaN(date.getTime())) {
//     console.warn('Invalid date:', dateString);
//     return null;
//   }
//   return date;
// };

// const timeAgo = (dateString) => {
//   if (!dateString) return '';

//   try {
//     // Handle all formats by letting Date parse it directly
//     // This handles: "2026-06-02T10:30:00+00:00", "2026-06-02T10:30:00Z", 
//     // "2026-06-02 10:30:00" (SQLite format)
//     let normalized = dateString;

//     // SQLite format "2026-06-01 11:39:00" - add Z to treat as UTC
//     if (typeof dateString === 'string' &&
//       dateString.includes(' ') &&
//       !dateString.includes('T') &&
//       !dateString.includes('+')) {
//       normalized = dateString.replace(' ', 'T') + 'Z';
//     }

//     const date = new Date(normalized);

//     if (isNaN(date.getTime())) {
//       console.warn('timeAgo: invalid date:', dateString);
//       return '';
//     }

//     const now = new Date();
//     const diffMs = now - date;
//     const diffMinutes = Math.floor(diffMs / 60000);
//     const diffHours = Math.floor(diffMinutes / 60);
//     const diffDays = Math.floor(diffHours / 24);

//     if (diffMinutes < 1) return 'just now';
//     if (diffMinutes === 1) return '1 minute ago';
//     if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
//     if (diffHours === 1) return '1 hour ago';
//     if (diffHours < 24) return `${diffHours} hours ago`;
//     if (diffDays === 1) return 'yesterday';
//     if (diffDays < 30) return `${diffDays} days ago`;
//     if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
//     return `${Math.floor(diffDays / 365)} years ago`;

//   } catch (e) {
//     console.error('timeAgo error:', e, dateString);
//     return '';
//   }
// };

// // Helper function to format date to DD/MM/YYYY
// const formatDate = (dateString) => {
//   if (!dateString) return '';

//   try {
//     // Get user's timezone from localStorage
//     const userTimezone = localStorage.getItem('user_timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone;

//     // Parse the UTC date string
//     const utcDate = new Date(dateString);

//     // Convert to user's local timezone
//     const localDate = new Date(utcDate.toLocaleString('en-US', { timeZone: userTimezone }));

//     if (isNaN(localDate.getTime())) return '';

//     const day = localDate.getDate().toString().padStart(2, '0');
//     const month = (localDate.getMonth() + 1).toString().padStart(2, '0');
//     const year = localDate.getFullYear();
//     return `${day}/${month}/${year}`;
//   } catch (e) {
//     return '';
//   }
// };

// // Helper function to format date and time to DD/MM/YYYY at HH:MM
// const formatDateTime = (dateString) => {
//   if (!dateString) return '';

//   try {
//     const date = new Date(dateString);
//     if (isNaN(date.getTime())) return '';

//     // If time is 00:00:00, show only date
//     const hours = date.getHours();
//     const minutes = date.getMinutes();
//     const seconds = date.getSeconds();

//     const day = date.getDate().toString().padStart(2, '0');
//     const month = (date.getMonth() + 1).toString().padStart(2, '0');
//     const year = date.getFullYear();

//     // If time is midnight (00:00:00), show only date
//     if (hours === 0 && minutes === 0 && seconds === 0) {
//       return `${day}/${month}/${year}`;
//     }

//     const hoursStr = hours.toString().padStart(2, '0');
//     const minutesStr = minutes.toString().padStart(2, '0');

//     return `${day}/${month}/${year} at ${hoursStr}:${minutesStr}`;
//   } catch (e) {
//     return '';
//   }
// };

// const SECTIONS = ['Details', 'Activities', 'Notes'];
// const STATUS_OPTIONS = ["Lead", "Open", "Replied", "Opportunity", "Quotation", "Lost Quotation", "Interested", "Converted", "Do Not Contact"];
// const DISPOSITION_OPTIONS = ["Do Not Contact", "Contacted", "Virtual", "Unqualified", "Junk"];
// const LEAD_TYPE_OPTIONS = ["", "Client", "Channel Partner", "Consultant"];
// const REQUEST_TYPE_OPTIONS = ["", "Product Enquiry", "Request for Information", "Suggestions", "Other"];
// const EMPLOYEE_COUNT_OPTIONS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
// const QUALIFICATION_OPTIONS = ["Unqualified", "In Process", "Qualified"];
// const LEAD_CATEGORY_OPTIONS = ["Individual", "Corporate", "Sales", "Business"];
// const TOP_CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "AED", "SGD", "CNY"];
// const TOP_COUNTRIES = ["India", "United States", "United Kingdom", "United Arab Emirates", "Australia", "Canada", "Singapore", "Germany", "China", "Saudi Arabia"];



// function AdvancedSearchableDropdown({
//   options = [],
//   value,
//   onChange,
//   placeholder,
//   entityName,
//   onCreateNew,
//   onAddNew,
//   onAdvancedSearch,
//   onNavigateToDetail,
//   canNavigate = false,
//   loading = false,
// }) {
//   const [isOpen, setIsOpen] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");
//   const dropdownRef = useRef(null);
//   const inputRef = useRef(null);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
//         inputRef.current && !inputRef.current.contains(event.target)) {
//         setIsOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const getDisplayValue = () => {
//     if (searchTerm) return searchTerm;
//     if (!value) return "";
//     // Find the option name from value
//     const selected = options.find(opt => opt === value);
//     return selected || value;
//   };

//   const getFilteredOptions = () => {
//     if (!searchTerm.trim()) return options.slice(0, 20);
//     return options.filter(opt =>
//       opt.toLowerCase().includes(searchTerm.toLowerCase())
//     ).slice(0, 20);
//   };

//   const displayValue = getDisplayValue();
//   const filteredOptions = getFilteredOptions();
//   const hasNoMatch = searchTerm && filteredOptions.length === 0;

//   return (
//     <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
//       <div className="searchable-wrapper" ref={dropdownRef} style={{ flex: 1, position: 'relative' }}>
//         <input
//           ref={inputRef}
//           type="text"
//           className="field-input"
//           value={displayValue}
//           onClick={() => !loading && setIsOpen(true)}
//           onChange={(e) => {
//             setSearchTerm(e.target.value);
//             setIsOpen(true);
//             if (e.target.value === "") {
//               onChange("");
//             }
//           }}
//           placeholder={loading ? `Loading ${entityName}...` : placeholder}
//           disabled={loading}
//         />
//         {isOpen && !loading && (
//           <div className="dropdown-list">
//             <input
//               type="text"
//               className="field-input"
//               style={{ margin: "8px", width: "calc(100% - 16px)", height: "40px", fontSize: "14px" }}
//               placeholder="Search..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               onClick={(e) => e.stopPropagation()}
//             />
//             <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
//               {filteredOptions.length > 0 ? (
//                 filteredOptions.map((opt, idx) => (
//                   <div
//                     key={idx}
//                     className="dropdown-item"
//                     onClick={() => {
//                       onChange(opt);
//                       setIsOpen(false);
//                       setSearchTerm("");
//                     }}
//                     style={{
//                       padding: "10px 16px",
//                       cursor: "pointer",
//                       borderBottom: "1px solid #f1f3f5",
//                       fontSize: "14px"
//                     }}
//                   >
//                     {opt}
//                   </div>
//                 ))
//               ) : (
//                 <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic" }}>
//                   No results found
//                 </div>
//               )}
//             </div>
//             <div style={{ height: "1px", background: "#e9ecef", margin: "8px 0" }} />

//             {/* Create new from search term - appears when no match found */}
//             {hasNoMatch && onAddNew && (
//               <div
//                 className="dropdown-item"
//                 style={{ color: "#099268", fontWeight: 600, cursor: "pointer" }}
//                 onClick={() => {
//                   onAddNew(searchTerm);
//                   setIsOpen(false);
//                   setSearchTerm("");
//                 }}
//               >
//                 + Create new {entityName}: "{searchTerm}"
//               </div>
//             )}


//             {/* In SearchableDropdown, wrap the create new item: */}
//             {onCreateNew && (
//               <div
//                 className="dropdown-item"
//                 style={{ color: "#099268", fontWeight: 600 }}
//                 onClick={() => {
//                   onCreateNew();
//                   setIsOpen(false);
//                 }}
//               >
//                 + Create New {entityName}
//               </div>
//             )}

//             {/* Advanced search option */}
//             <div
//               className="dropdown-item"
//               style={{ color: "#6b7280", fontWeight: 500, borderTop: "1px solid #e9ecef", cursor: "pointer" }}
//               onClick={() => {
//                 if (onAdvancedSearch) {
//                   onAdvancedSearch();
//                 }
//                 setIsOpen(false);
//                 setSearchTerm("");
//               }}
//             >
//               =——— Advanced Search
//             </div>
//           </div>
//         )}
//       </div>
//       {canNavigate && onNavigateToDetail && value && (
//         <button
//           type="button"
//           onClick={onNavigateToDetail}
//           style={{
//             height: "40px",
//             width: "40px",
//             padding: "0",
//             border: "1.5px solid #dee2e6",
//             borderRadius: "8px",
//             background: "#fff",
//             cursor: "pointer",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             transition: "all 0.2s",
//             flexShrink: 0,
//           }}
//           title={`View ${value} details`}
//         >
//           <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
//             <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
//             <path d="M12 12V16" />
//             <path d="M12 8H12.01" />
//           </svg>
//         </button>
//       )}
//     </div>
//   );
// }

// function AdvancedSearchModal({ title, options, onSelect, onClose }) {
//   const [pattern, setPattern] = useState("");

//   const filtered = (options || []).filter(opt => {
//     if (!pattern.trim()) return true;
//     const p = pattern.toLowerCase();
//     const clean = p.replace(/%/g, "");
//     const isStart = p.startsWith("%");
//     const isEnd = p.endsWith("%");
//     const s = opt.toString().toLowerCase();
//     if (isStart && isEnd) return s.includes(clean);
//     if (isStart) return s.endsWith(clean);
//     if (isEnd) return s.startsWith(clean);
//     return s.includes(clean);
//   });

//   return (
//     <div className="sub-modal-overlay" onClick={onClose}>
//       <div onClick={e => e.stopPropagation()} style={{
//         background: "white",
//         borderRadius: "20px",
//         width: "600px",
//         maxWidth: "90vw",
//         maxHeight: "80vh",
//         overflow: "hidden",
//         display: "flex",
//         flexDirection: "column",
//         boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
//       }}>
//         <div style={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           padding: "20px 24px",
//           borderBottom: "1px solid #e2e8f0"
//         }}>
//           <h4 style={{
//             margin: 0,
//             fontFamily: "Sora, sans-serif",
//             fontSize: "18px",
//             fontWeight: 600
//           }}>
//             Advanced Search - {title}
//           </h4>
//           <button
//             onClick={onClose}
//             style={{
//               background: "none",
//               border: "none",
//               fontSize: "24px",
//               cursor: "pointer",
//               color: "#64748b"
//             }}
//           ><X size={20} /></button>
//         </div>

//         <div style={{
//           padding: "24px",
//           flex: 1,
//           overflow: "hidden",
//           display: "flex",
//           flexDirection: "column"
//         }}>
//           <div style={{ marginBottom: "16px" }}>
//             <label style={{
//               fontSize: "12px",
//               fontWeight: 600,
//               color: "#475569",
//               textTransform: "uppercase",
//               letterSpacing: "0.5px",
//               display: "block",
//               marginBottom: "8px"
//             }}>
//               Search Pattern (use % for wildcard)
//             </label>
//             <input
//               autoFocus
//               type="text"
//               className="searchable-input"
//               value={pattern}
//               onChange={e => setPattern(e.target.value)}
//               placeholder="Examples: Tech, Corp, Solutions"
//               style={{
//                 width: "100%",
//                 height: "46px",
//                 padding: "0 18px",
//                 border: "1.5px solid #e2e8f0",
//                 borderRadius: "12px",
//                 fontSize: "15px",
//                 fontFamily: "DM Sans, sans-serif",
//                 outline: "none"
//               }}
//             />
//             <div style={{
//               fontSize: "11px",
//               color: "#9ca3af",
//               marginTop: "6px"
//             }}>
//               Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
//             </div>
//           </div>

//           <div style={{
//             flex: 1,
//             overflowY: "auto",
//             border: "1px solid #e2e8f0",
//             borderRadius: "12px",
//             marginBottom: "16px"
//           }}>
//             {filtered.length > 0 ? (
//               filtered.map(opt => (
//                 <div
//                   key={opt}
//                   onClick={() => {
//                     onSelect(opt);
//                     onClose();
//                   }}
//                   style={{
//                     padding: "12px 16px",
//                     cursor: "pointer",
//                     borderBottom: "1px solid #f1f5f9",
//                     fontSize: "14px",
//                     transition: "background 0.15s"
//                   }}
//                   onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
//                   onMouseLeave={e => e.currentTarget.style.background = "white"}
//                 >
//                   {opt}
//                 </div>
//               ))
//             ) : (
//               <div style={{
//                 padding: "40px",
//                 textAlign: "center",
//                 color: "#9ca3af"
//               }}>
//                 No results found
//               </div>
//             )}
//           </div>

//           <div style={{
//             display: "flex",
//             gap: "12px",
//             justifyContent: "flex-end"
//           }}>
//             <button
//               onClick={onClose}
//               className="btn btn-secondary"
//               style={{
//                 padding: "10px 20px",
//                 borderRadius: "10px",
//                 fontSize: "13px",
//                 fontWeight: 600
//               }}
//             >
//               Cancel
//             </button>
//             <button
//               onClick={onClose}
//               className="btn btn-primary"
//               style={{
//                 padding: "10px 20px",
//                 borderRadius: "10px",
//                 fontSize: "13px",
//                 fontWeight: 600
//               }}
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // add this before leadscreen function
// function NewTaskModal({ onClose, onSubmit, users = [], onRefreshUsers, usersLoading, timezone = "Asia/Kolkata", leadId, onUploadSuccess }) {
//   const [taskDate, setTaskDate] = useState("");
//   const [assignedTo, setAssignedTo] = useState("");
//   const [description, setDescription] = useState("");
//   const [attachments, setAttachments] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
//   const [showCreateUserModal, setShowCreateUserModal] = useState(false);
//   const editorRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const dateInputRef = useRef(null);
//   const dropdownRef = useRef(null);
//   const inputRef = useRef(null);
//   const [taskTitle, setTaskTitle] = useState("");
//   const navigate = useNavigate();

//   const toolbarActions = [
//     { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
//     { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
//     { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
//     { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
//   ];

//   const exec = (cmd) => {
//     editorRef.current?.focus();
//     document.execCommand(cmd, false, null);
//   };

//   const handleFileChange = async (e) => {
//     const files = Array.from(e.target.files);
//     if (files.length === 0) return;

//     for (const file of files) {
//       const formData = new FormData();
//       formData.append('file', file);
//       const token = localStorage.getItem('access_token');

//       try {
//         const response = await fetch(`${API_BASE_URL}/leads/${leadId}/attachments`, {
//           method: 'POST',
//           headers: { 'Authorization': `Bearer ${token}` },
//           body: formData
//         });

//         if (response.ok) {
//           const newAtt = await response.json();
//           setAttachments(prev => [...prev, newAtt.file_name]);
//           if (onUploadSuccess) onUploadSuccess();
//         }
//       } catch (err) {
//         console.error("Upload failed", err);
//       }
//     }
//   };

//   // Filter users based on search term
//   const filteredUsers = users.filter(user =>
//     user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     (user.first_name + " " + user.last_name)?.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   // Close dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
//         inputRef.current && !inputRef.current.contains(event.target)) {
//         setIsUserDropdownOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);



//   const handleOpenCreateUser = () => {
//     window.history.pushState({ modal: 'createUserInTask' }, '');
//     setShowCreateUserModal(true);
//   };



//   const handleSelectUser = (user) => {
//     setAssignedTo(user.email);
//     setSearchTerm("");
//     setIsUserDropdownOpen(false);
//   };

//   const handleUserCreated = async (newUser) => {
//     if (onRefreshUsers) {
//       await onRefreshUsers();
//     }
//     setAssignedTo(newUser.email);
//     setSearchTerm("");
//     setShowCreateUserModal(false);
//     setIsUserDropdownOpen(false);
//   };

//   const handleSubmit = () => {
//     if (!taskTitle.trim()) {
//       alert("Please enter a task title");
//       return;
//     }
//     const content = editorRef.current?.innerHTML || "";
//     // Send the date exactly as from the datetime-local input
//     onSubmit({
//       title: taskTitle.trim(),
//       due: taskDate, // This is "YYYY-MM-DDThh:mm" format
//       assignedTo: assignedTo,
//       description: content,
//       attachments: attachments.join(','),
//       done: false,
//     });
//   };

//   const selectedUser = users.find(u => u.email === assignedTo);

//   return (
//     <>
//       <div
//         onClick={onClose}
//         style={{
//           position: "fixed", inset: 0,
//           background: "rgba(0,0,0,0.5)",
//           display: "flex", alignItems: "center", justifyContent: "center",
//           zIndex: 1200,
//         }}
//       >
//         <div
//           onClick={e => e.stopPropagation()}
//           style={{
//             background: "white",
//             borderRadius: "20px",
//             width: "900px",
//             maxWidth: "95%",
//             maxHeight: "85vh",
//             overflowY: "auto",
//             fontFamily: "Inter, sans-serif",
//           }}
//         >
//           {/* Header */}
//           <div style={{
//             display: "flex", alignItems: "center", justifyContent: "space-between",
//             padding: "24px 32px 20px",
//             borderBottom: "1px solid #f1f3f5",
//             position: "sticky",
//             top: 0,
//             background: "white",
//             zIndex: 10,
//           }}>
//             <span style={{ fontSize: "22px", fontWeight: 600, color: "#111827" }}>New Task</span>
//             <button
//               onClick={onClose}
//               style={{
//                 background: "none", border: "none", cursor: "pointer",
//                 color: "#6b7280", fontSize: "24px", lineHeight: 1,
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 width: "36px", height: "36px", borderRadius: "8px",
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//             ><X size={20} /></button>
//           </div>

//           {/* body */}
//           <div style={{ padding: "28px 32px" }}>

//             {/* Title */}
//             <div style={{ marginBottom: "20px" }}>
//               <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                 Title <span style={{ color: "#e53e3e" }}>*</span>
//               </label>
//               <input
//                 type="text"
//                 value={taskTitle}
//                 onChange={e => setTaskTitle(e.target.value)}
//                 placeholder="Enter task title..."
//                 style={{
//                   width: "100%", height: "44px", padding: "0 16px",
//                   border: "1.5px solid #e2e6ea", borderRadius: "10px",
//                   fontSize: "14px", fontFamily: "inherit", outline: "none",
//                   color: "#111827", background: "white",
//                 }}
//                 onFocus={e => e.target.style.borderColor = "#099268"}
//                 onBlur={e => e.target.style.borderColor = "#e2e6ea"}
//                 autoFocus
//               />
//             </div>

//             {/* Two column layout for Date and Assigned To */}
//             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
//               {/* Date - Changed to datetime-local */}
//               <div>
//                 <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                   Date & Time
//                 </label>
//                 <input
//                   type="datetime-local"
//                   value={taskDate}
//                   onChange={(e) => {
//                     setTaskDate(e.target.value);
//                     e.target.blur();
//                   }}
//                   onClick={(e) => {
//                     e.target.showPicker(); // Opens the picker on click anywhere
//                   }}
//                   style={{
//                     width: "100%",
//                     height: "44px",
//                     padding: "0 16px",
//                     border: "1.5px solid #e2e6ea",
//                     borderRadius: "10px",
//                     fontSize: "14px",
//                     fontFamily: "inherit",
//                     outline: "none",
//                     color: "#111827",
//                     background: "white",
//                     // Hide the calendar icon
//                     WebkitAppearance: "none",
//                     MozAppearance: "none",
//                     appearance: "none",
//                     // Add custom arrow/icon if needed
//                     backgroundImage: "none",
//                   }}
//                 />

//               </div>
//               {/* Assigned To - Searchable Dropdown */}
//               <div style={{ position: "relative" }}>
//                 <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                   Assigned To
//                 </label>
//                 <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
//                   <div style={{ flex: 1, position: "relative" }}>
//                     <input
//                       ref={inputRef}
//                       type="text"
//                       value={searchTerm || assignedTo || ""}
//                       onChange={(e) => { setSearchTerm(e.target.value); setIsUserDropdownOpen(true); }}
//                       onFocus={() => setIsUserDropdownOpen(true)}
//                       placeholder={usersLoading ? "Loading users..." : "Type to search or select user..."}
//                       style={{
//                         width: "100%", height: "44px", padding: "0 16px",
//                         border: "1.5px solid #e2e6ea", borderRadius: "10px",
//                         fontSize: "14px", fontFamily: "inherit", outline: "none",
//                         color: "#111827", background: "white",
//                       }}
//                       disabled={usersLoading}
//                     />
//                     {isUserDropdownOpen && !usersLoading && (
//                       <div ref={dropdownRef} style={{
//                         position: "absolute", top: "100%", left: 0, right: 0,
//                         background: "white", border: "1.5px solid #dee2e6",
//                         borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
//                         overflowY: "auto", zIndex: 100, boxShadow: "0 8px 20px rgba(0,0,0,0.12)"
//                       }}>
//                         <input
//                           type="text"
//                           placeholder="Search users..."
//                           value={searchTerm}
//                           onChange={(e) => setSearchTerm(e.target.value)}
//                           style={{
//                             margin: "8px", width: "calc(100% - 16px)", height: "38px",
//                             padding: "0 12px", border: "1.5px solid #e2e6ea",
//                             borderRadius: "8px", fontSize: "13px", outline: "none"
//                           }}
//                           onClick={(e) => e.stopPropagation()}
//                         />
//                         {filteredUsers.length > 0 ? (
//                           filteredUsers.map(user => (
//                             <div
//                               key={user.id}
//                               onClick={() => handleSelectUser(user)}
//                               style={{
//                                 padding: "12px 16px", cursor: "pointer", fontSize: "14px",
//                                 borderBottom: "1px solid #f1f3f5", transition: "background 0.15s"
//                               }}
//                               onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
//                               onMouseLeave={e => e.currentTarget.style.background = "white"}
//                             >
//                               <div style={{ fontWeight: 500 }}>{user.email}</div>
//                               <div style={{ fontSize: "12px", color: "#868e96" }}>
//                                 {user.first_name} {user.last_name || ''}  {user.role || user.employee_type || 'User'}
//                               </div>
//                             </div>
//                           ))
//                         ) : (
//                           <div style={{ padding: "12px 16px", color: "#9ca3af", fontSize: "14px" }}>
//                             No users found matching "{searchTerm}"
//                           </div>
//                         )}
//                         <div style={{ height: "1px", background: "#e9ecef", margin: "8px 0" }} />
//                         <div
//                           onClick={handleOpenCreateUser}
//                           style={{
//                             padding: "12px 16px", cursor: "pointer", fontSize: "14px",
//                             color: "#099268", fontWeight: 600, transition: "background 0.15s"
//                           }}
//                           onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
//                           onMouseLeave={e => e.currentTarget.style.background = "white"}
//                         >
//                           + Create New User
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                   {/* Info/View button */}
//                   {selectedUser && selectedUser.id > 0 && (
//                     <button
//                       type="button"
//                       onClick={() => {
//                         sessionStorage.setItem('returnToLeadScreen', 'true');
//                         sessionStorage.setItem('activeTab', 'Activities');
//                         sessionStorage.setItem('taskModalWasOpen', 'true');
//                         sessionStorage.setItem('taskModalState', JSON.stringify({
//                           taskTitle,
//                           taskDate,
//                           assignedTo,
//                           description,
//                           attachments,
//                           searchTerm,
//                         }));
//                         navigate(`/users/${selectedUser.id}`);
//                       }}
//                       style={{
//                         height: "44px", width: "44px", padding: "0",
//                         border: "1.5px solid #dee2e6", borderRadius: "10px",
//                         background: "#fff", cursor: "pointer",
//                         display: "flex", alignItems: "center", justifyContent: "center",
//                         transition: "all 0.2s", flexShrink: 0,
//                       }}
//                       title={`View ${selectedUser.email} details`}
//                     >
//                       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
//                         <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
//                         <path d="M12 12V16" />
//                         <path d="M12 8H12.01" />
//                       </svg>
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Divider */}
//             <div style={{ height: "1px", background: "#f1f3f5", margin: "24px 0" }} />

//             {/* Rich Text Editor */}
//             <div style={{ marginBottom: "24px" }}>
//               <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                 Description
//               </label>
//               <div style={{
//                 border: "1.5px solid #e2e6ea", borderRadius: "12px", overflow: "hidden",
//               }}>
//                 {/* Toolbar row */}
//                 <div style={{
//                   display: "flex", alignItems: "center", gap: "4px",
//                   padding: "10px 14px", borderBottom: "1px solid #e2e6ea",
//                   background: "#f9fafb", flexWrap: "wrap",
//                 }}>
//                   <select
//                     onChange={e => { exec("formatBlock"); document.execCommand("formatBlock", false, e.target.value); }}
//                     style={{
//                       height: "32px", padding: "0 10px", border: "1px solid #e2e6ea",
//                       borderRadius: "6px", fontSize: "12px", fontFamily: "inherit",
//                       background: "white", cursor: "pointer", marginRight: "4px",
//                     }}
//                   >
//                     <option value="p">Normal</option>
//                     <option value="h1">Heading 1</option>
//                     <option value="h2">Heading 2</option>
//                     <option value="h3">Heading 3</option>
//                   </select>

//                   <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />

//                   {toolbarActions.map(({ label, cmd, style: btnStyle }) => (
//                     <button
//                       key={cmd}
//                       onMouseDown={e => { e.preventDefault(); exec(cmd); }}
//                       title={cmd}
//                       style={{
//                         background: "none", border: "none", borderRadius: "6px",
//                         padding: "6px 10px", cursor: "pointer", fontSize: "13px",
//                         color: "#374151", height: "32px", minWidth: "32px",
//                         display: "flex", alignItems: "center", justifyContent: "center",
//                         ...btnStyle,
//                       }}
//                       onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                       onMouseLeave={e => e.currentTarget.style.background = "none"}
//                     >
//                       {label}
//                     </button>
//                   ))}

//                   <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />

//                   <button
//                     onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
//                     title="Bullet List"
//                     style={{
//                       background: "none", border: "none", borderRadius: "6px",
//                       padding: "6px 9px", cursor: "pointer", height: "32px",
//                       display: "flex", alignItems: "center", color: "#374151",
//                     }}
//                     onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                     onMouseLeave={e => e.currentTarget.style.background = "none"}
//                   >
//                     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                       <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
//                       <circle cx="4" cy="6" r="1.5" fill="currentColor" /><circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="4" cy="18" r="1.5" fill="currentColor" />
//                     </svg>
//                   </button>
//                   <button
//                     onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
//                     title="Numbered List"
//                     style={{
//                       background: "none", border: "none", borderRadius: "6px",
//                       padding: "6px 9px", cursor: "pointer", height: "32px",
//                       display: "flex", alignItems: "center", color: "#374151",
//                     }}
//                     onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                     onMouseLeave={e => e.currentTarget.style.background = "none"}
//                   >
//                     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                       <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
//                       <path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
//                     </svg>
//                   </button>

//                   <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />

//                   {[
//                     { title: "Align Left", cmd: "justifyLeft", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" /></svg> },
//                     { title: "Align Center", cmd: "justifyCenter", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="6" y1="12" x2="18" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></svg> },
//                     { title: "Align Right", cmd: "justifyRight", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="9" y1="12" x2="21" y2="12" /><line x1="6" y1="18" x2="21" y2="18" /></svg> },
//                   ].map(({ title, cmd, icon }) => (
//                     <button
//                       key={cmd}
//                       onMouseDown={e => { e.preventDefault(); exec(cmd); }}
//                       title={title}
//                       style={{
//                         background: "none", border: "none", borderRadius: "6px",
//                         padding: "6px 9px", cursor: "pointer", height: "32px",
//                         display: "flex", alignItems: "center", color: "#374151",
//                       }}
//                       onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                       onMouseLeave={e => e.currentTarget.style.background = "none"}
//                     >
//                       {icon}
//                     </button>
//                   ))}

//                   <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />

//                   <button
//                     onMouseDown={e => { e.preventDefault(); exec("formatBlock"); document.execCommand("formatBlock", false, "blockquote"); }}
//                     title="Blockquote"
//                     style={{
//                       background: "none", border: "none", borderRadius: "6px",
//                       padding: "6px 10px", cursor: "pointer", height: "32px",
//                       display: "flex", alignItems: "center", color: "#374151", fontSize: "14px",
//                     }}
//                     onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                     onMouseLeave={e => e.currentTarget.style.background = "none"}
//                   >
//                     "
//                   </button>

//                   <button
//                     onMouseDown={e => { e.preventDefault(); exec("formatBlock"); document.execCommand("formatBlock", false, "pre"); }}
//                     title="Code"
//                     style={{
//                       background: "none", border: "none", borderRadius: "6px",
//                       padding: "6px 10px", cursor: "pointer", height: "32px",
//                       display: "flex", alignItems: "center", color: "#374151", fontSize: "12px",
//                       fontFamily: "monospace",
//                     }}
//                     onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                     onMouseLeave={e => e.currentTarget.style.background = "none"}
//                   >
//                     {"</>"}
//                   </button>
//                 </div>

//                 {/* Editor area */}
//                 <div
//                   ref={editorRef}
//                   contentEditable
//                   suppressContentEditableWarning
//                   onInput={e => setDescription(e.currentTarget.innerHTML)}
//                   style={{
//                     minHeight: "220px",
//                     padding: "16px 18px",
//                     fontSize: "14px",
//                     fontFamily: "Inter, sans-serif",
//                     color: "#111827",
//                     outline: "none",
//                     lineHeight: "1.6",
//                   }}
//                 />
//               </div>
//             </div>

//             {/* Attachments */}
//             <div style={{ marginTop: "24px" }}>
//               <div style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", marginBottom: "10px", display: 'flex', justifyContent: 'space-between' }}>
//                 <span>Select Attachments</span>
//                 {attachments.length > 0 && <span style={{ color: '#099268' }}>{attachments.length} selected</span>}
//               </div>
//               {attachments.length > 0 && (
//                 <div style={{ marginBottom: "12px" }}>
//                   {attachments.map((name, i) => (
//                     <div key={i} style={{
//                       display: "inline-flex", alignItems: "center", gap: "8px",
//                       background: "#f3f4f6", borderRadius: "8px",
//                       padding: "6px 12px", fontSize: "13px", color: "#374151",
//                       marginRight: "10px", marginBottom: "8px",
//                     }}>
//                       <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
//                       </svg>
//                       {name}
//                       <button
//                         onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
//                         style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: "16px", lineHeight: 1, padding: "0 4px" }}
//                       ><X size={18} /></button>
//                     </div>
//                   ))}
//                 </div>
//               )}
//               <input
//                 type="file"
//                 ref={fileInputRef}
//                 multiple
//                 onChange={handleFileChange}
//                 style={{ display: "none" }}
//               />
//               <button
//                 onClick={() => fileInputRef.current?.click()}
//                 style={{
//                   display: "flex", alignItems: "center", gap: "8px",
//                   background: "none", border: "none", cursor: "pointer",
//                   color: "#099268", fontSize: "14px", fontFamily: "inherit",
//                   fontWeight: 500, padding: 0,
//                 }}
//               >
//                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
//                 </svg>
//                 Add Attachment
//               </button>
//             </div>
//           </div>

//           {/* Footer */}
//           <div style={{
//             display: "flex", justifyContent: "flex-end",
//             padding: "20px 32px 28px",
//             borderTop: "1px solid #f1f3f5",
//             position: "sticky",
//             bottom: 0,
//             background: "white",
//           }}>
//             <button
//               onClick={handleSubmit}
//               style={{
//                 padding: "12px 36px",
//                 background: "#111827", color: "white",
//                 border: "none", borderRadius: "10px",
//                 fontSize: "15px", fontWeight: 600,
//                 cursor: "pointer", fontFamily: "inherit",
//                 transition: "background 0.12s",
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#1f2937"}
//               onMouseLeave={e => e.currentTarget.style.background = "#111827"}
//             >
//               Create Task
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Create User Modal */}
//       {showCreateUserModal && (
//         <CreateUserModal
//           isOpen={showCreateUserModal}
//           onClose={() => setShowCreateUserModal(false)}
//           onSubmit={async (newUser) => {
//             await fetchUsers();
//             handleChange('leadOwner', newUser.email);
//             setShowCreateUserModal(false);
//           }}
//           isEditing={false}
//           initialData={null}
//         />
//       )}

//     </>
//   );
// }

// // add this before leadscreen function
// function NewEventModal({ onClose, onSubmit, users = [], onRefreshUsers, usersLoading, timezone = "Asia/Kolkata", leadId, onUploadSuccess }) {
//   const [eventDate, setEventDate] = useState("");
//   const [eventCategory, setEventCategory] = useState("Event");
//   const [isPublic, setIsPublic] = useState(false);
//   const [assignedTo, setAssignedTo] = useState("");
//   const [summary, setSummary] = useState("");
//   const [description, setDescription] = useState("");
//   const [attachments, setAttachments] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
//   const [showCreateUserModal, setShowCreateUserModal] = useState(false);
//   const editorRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const dropdownRef = useRef(null);
//   const inputRef = useRef(null);
//   const navigate = useNavigate();

//   const eventCategories = ["Event", "Meeting", "Call", "Sent/Received Email", "Other"];

//   const toolbarActions = [
//     { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
//     { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
//     { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
//     { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
//   ];

//   const exec = (cmd) => {
//     editorRef.current?.focus();
//     document.execCommand(cmd, false, null);
//   };

//   const handleFileChange = (e) => {
//     const files = Array.from(e.target.files);
//     setAttachments(prev => [...prev, ...files.map(f => f.name)]);
//   };

//   const filteredUsers = users.filter(user =>
//     user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     (user.first_name + " " + user.last_name)?.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
//         inputRef.current && !inputRef.current.contains(event.target)) {
//         setIsUserDropdownOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Restore modal state when returning from user page (same as Task modal)
//   useEffect(() => {
//     const savedState = sessionStorage.getItem('restoreEventModal');
//     if (savedState) {
//       try {
//         const state = JSON.parse(savedState);
//         if (state.eventCategory) setEventCategory(state.eventCategory);
//         if (state.isPublic !== undefined) setIsPublic(state.isPublic);
//         if (state.assignedTo) setAssignedTo(state.assignedTo);
//         if (state.summary) setSummary(state.summary);
//         if (state.description) setDescription(state.description);
//         if (state.attachments) setAttachments(state.attachments);
//         if (state.eventDate) setEventDate(state.eventDate);
//         sessionStorage.removeItem('restoreEventModal');
//       } catch (e) { }
//     }
//   }, []);

//   useEffect(() => {
//     const handlePopState = () => {
//       if (showCreateUserModal) {
//         setShowCreateUserModal(false);
//         return;
//       }
//     };
//     window.addEventListener('popstate', handlePopState);
//     return () => window.removeEventListener('popstate', handlePopState);
//   }, [showCreateUserModal]);

//   const handleOpenCreateUser = () => {
//     window.history.pushState({ modal: 'createUserInEvent' }, '');
//     setShowCreateUserModal(true);
//   };

//   const handleSelectUser = (user) => {
//     setAssignedTo(user.email);
//     setSearchTerm("");
//     setIsUserDropdownOpen(false);
//   };

//   const handleUserCreated = async (newUser) => {
//     if (onRefreshUsers) {
//       await onRefreshUsers();
//     }
//     setAssignedTo(newUser.email);
//     setSearchTerm("");
//     setShowCreateUserModal(false);
//     setIsUserDropdownOpen(false);
//   };

//   const handleSubmit = () => {
//     if (!summary.trim()) {
//       alert("Please enter an event subject");
//       return;
//     }
//     if (!eventDate) {
//       alert("Please select a date");
//       return;
//     }
//     const content = editorRef.current?.innerHTML || "";

//     // DON'T convert to UTC - send local datetime string
//     // The backend will handle conversion using user's timezone
//     onSubmit({
//       category: eventCategory,
//       summary: summary.trim(),
//       date: eventDate, // Send local datetime string "2026-04-28T14:39"
//       assignedTo: assignedTo,
//       description: content,
//       attachments: attachments,
//       isPublic: isPublic
//     });
//   };

//   const selectedUser = users.find(u => u.email === assignedTo);

//   return (
//     <>
//       <div
//         onClick={onClose}
//         style={{
//           position: "fixed", inset: 0,
//           background: "rgba(0,0,0,0.5)",
//           display: "flex", alignItems: "center", justifyContent: "center",
//           zIndex: 1200,
//         }}
//       >
//         <div
//           onClick={e => e.stopPropagation()}
//           style={{
//             background: "white",
//             borderRadius: "20px",
//             width: "900px",
//             maxWidth: "95%",
//             maxHeight: "85vh",
//             overflowY: "auto",
//             fontFamily: "Inter, sans-serif",
//           }}
//         >
//           {/* Header */}
//           <div style={{
//             display: "flex", alignItems: "center", justifyContent: "space-between",
//             padding: "24px 32px 20px",
//             borderBottom: "1px solid #f1f3f5",
//             position: "sticky",
//             top: 0,
//             background: "white",
//             zIndex: 10,
//           }}>
//             <span style={{ fontSize: "22px", fontWeight: 600, color: "#111827" }}>New Event</span>
//             <button
//               onClick={onClose}
//               style={{
//                 background: "none", border: "none", cursor: "pointer",
//                 color: "#6b7280", fontSize: "24px", lineHeight: 1,
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 width: "36px", height: "36px", borderRadius: "8px",
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//             ><X size={20} /></button>
//           </div>

//           {/* body */}
//           <div style={{ padding: "28px 32px" }}>
//             {/* Category Dropdown */}
//             <div style={{ marginBottom: "20px" }}>
//               <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                 Category
//               </label>
//               <select
//                 value={eventCategory}
//                 onChange={e => setEventCategory(e.target.value)}
//                 style={{
//                   width: "100%",
//                   height: "44px",
//                   padding: "0 16px",
//                   border: "1.5px solid #e2e6ea",
//                   borderRadius: "10px",
//                   fontSize: "14px",
//                   fontFamily: "inherit",
//                   outline: "none",
//                   color: "#111827",
//                   background: "white",
//                   cursor: "pointer"
//                 }}
//               >
//                 {eventCategories.map(cat => (
//                   <option key={cat} value={cat}>{cat}</option>
//                 ))}
//               </select>

//               {/* Public Checkbox */}
//               <label style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 marginTop: "12px",
//                 fontSize: "14px",
//                 color: "#374151",
//                 cursor: "pointer"
//               }}>
//                 <input
//                   type="checkbox"
//                   checked={isPublic}
//                   onChange={e => setIsPublic(e.target.checked)}
//                   style={{
//                     width: "16px",
//                     height: "16px",
//                     accentColor: "#099268",
//                     cursor: "pointer"
//                   }}
//                 />
//                 Public
//               </label>
//             </div>

//             {/* Summary and Date Row */}
//             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
//               <div>
//                 <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                   Subject <span style={{ color: "#e53e3e" }}>*</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={summary}
//                   onChange={e => setSummary(e.target.value)}
//                   placeholder="Enter event subject..."
//                   style={{
//                     width: "100%", height: "44px", padding: "0 16px",
//                     border: "1.5px solid #e2e6ea", borderRadius: "10px",
//                     fontSize: "14px", fontFamily: "inherit", outline: "none",
//                     color: "#111827", background: "white",
//                   }}
//                   autoFocus
//                 />
//               </div>
//               <div>
//                 <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                   Date <span style={{ color: "#e53e3e" }}>*</span>
//                 </label>
//                 <input
//                   type="datetime-local"
//                   value={eventDate}
//                   onChange={(e) => {
//                     setEventDate(e.target.value);
//                     e.target.blur();
//                   }}
//                   onClick={(e) => {
//                     e.target.showPicker(); // Opens the picker on click anywhere
//                   }}
//                   style={{
//                     width: "100%",
//                     height: "44px",
//                     padding: "0 16px",
//                     border: "1.5px solid #e2e6ea",
//                     borderRadius: "10px",
//                     fontSize: "14px",
//                     fontFamily: "inherit",
//                     outline: "none",
//                     color: "#111827",
//                     background: "white",
//                     // Hide the calendar icon
//                     WebkitAppearance: "none",
//                     MozAppearance: "none",
//                     appearance: "none",
//                     // Add custom arrow/icon if needed
//                     backgroundImage: "none",
//                   }}
//                 />

//               </div>
//             </div>

//             {/* Assigned To */}
//             <div style={{ marginBottom: "24px" }}>
//               <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                 Assigned To
//               </label>
//               <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
//                 <div style={{ flex: 1, position: "relative" }}>
//                   <input
//                     ref={inputRef}
//                     type="text"
//                     value={searchTerm || assignedTo || ""}
//                     onChange={(e) => { setSearchTerm(e.target.value); setIsUserDropdownOpen(true); }}
//                     onFocus={() => setIsUserDropdownOpen(true)}
//                     placeholder={usersLoading ? "Loading users..." : "Type to search or select user..."}
//                     style={{
//                       width: "100%", height: "44px", padding: "0 16px",
//                       border: "1.5px solid #e2e6ea", borderRadius: "10px",
//                       fontSize: "14px", fontFamily: "inherit", outline: "none",
//                       color: "#111827", background: "white",
//                     }}
//                     disabled={usersLoading}
//                   />
//                   {isUserDropdownOpen && !usersLoading && (
//                     <div ref={dropdownRef} style={{
//                       position: "absolute", top: "100%", left: 0, right: 0,
//                       background: "white", border: "1.5px solid #dee2e6",
//                       borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
//                       overflowY: "auto", zIndex: 100, boxShadow: "0 8px 20px rgba(0,0,0,0.12)"
//                     }}>
//                       <input
//                         type="text"
//                         placeholder="Search users..."
//                         value={searchTerm}
//                         onChange={(e) => setSearchTerm(e.target.value)}
//                         style={{
//                           margin: "8px", width: "calc(100% - 16px)", height: "38px",
//                           padding: "0 12px", border: "1.5px solid #e2e6ea",
//                           borderRadius: "8px", fontSize: "13px", outline: "none"
//                         }}
//                         onClick={(e) => e.stopPropagation()}
//                       />
//                       {filteredUsers.length > 0 ? (
//                         filteredUsers.map(user => (
//                           <div
//                             key={user.id}
//                             onClick={() => handleSelectUser(user)}
//                             style={{
//                               padding: "12px 16px", cursor: "pointer", fontSize: "14px",
//                               borderBottom: "1px solid #f1f3f5"
//                             }}
//                             onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
//                             onMouseLeave={e => e.currentTarget.style.background = "white"}
//                           >
//                             <div style={{ fontWeight: 500 }}>{user.email}</div>
//                             <div style={{ fontSize: "12px", color: "#868e96" }}>
//                               {user.first_name} {user.last_name || ''}  {user.role || user.employee_type || 'User'}
//                             </div>
//                           </div>
//                         ))
//                       ) : (
//                         <div style={{ padding: "12px 16px", color: "#9ca3af", fontSize: "14px" }}>
//                           No users found matching "{searchTerm}"
//                         </div>
//                       )}
//                       <div style={{ height: "1px", background: "#e9ecef", margin: "8px 0" }} />
//                       <div
//                         onClick={handleOpenCreateUser}
//                         style={{
//                           padding: "12px 16px", cursor: "pointer", fontSize: "14px",
//                           color: "#099268", fontWeight: 600
//                         }}
//                         onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
//                         onMouseLeave={e => e.currentTarget.style.background = "white"}
//                       >
//                         + Create New User
//                       </div>
//                     </div>
//                   )}
//                 </div>
//                 {selectedUser && selectedUser.id > 0 && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       sessionStorage.setItem('returnToLeadScreen', 'true');
//                       sessionStorage.setItem('activeTab', 'Activities');
//                       sessionStorage.setItem('eventModalWasOpen', 'true');
//                       sessionStorage.setItem('eventModalState', JSON.stringify({
//                         eventCategory,
//                         isPublic,
//                         assignedTo,
//                         summary,
//                         description,
//                         attachments,
//                         searchTerm,
//                         eventDate,
//                       }));
//                       navigate(`/users/${selectedUser.id}`);
//                     }}
//                     style={{
//                       height: "44px", width: "44px", padding: "0",
//                       border: "1.5px solid #dee2e6", borderRadius: "10px",
//                       background: "#fff", cursor: "pointer",
//                       display: "flex", alignItems: "center", justifyContent: "center",
//                       flexShrink: 0,
//                     }}
//                     title={`View ${selectedUser.email} details`}
//                   >
//                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
//                       <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
//                       <path d="M12 12V16" />
//                       <path d="M12 8H12.01" />
//                     </svg>
//                   </button>
//                 )}
//               </div>
//             </div>

//             {/* Divider */}
//             <div style={{ height: "1px", background: "#f1f3f5", margin: "24px 0" }} />

//             {/* Rich Text Editor */}
//             <div style={{ marginBottom: "24px" }}>
//               <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
//                 Description
//               </label>
//               <div style={{ border: "1.5px solid #e2e6ea", borderRadius: "12px", overflow: "hidden" }}>
//                 <div style={{
//                   display: "flex", alignItems: "center", gap: "4px",
//                   padding: "10px 14px", borderBottom: "1px solid #e2e6ea",
//                   background: "#f9fafb", flexWrap: "wrap",
//                 }}>
//                   <select
//                     onChange={e => { exec("formatBlock"); document.execCommand("formatBlock", false, e.target.value); }}
//                     style={{
//                       height: "32px", padding: "0 10px", border: "1px solid #e2e6ea",
//                       borderRadius: "6px", fontSize: "12px", background: "white", cursor: "pointer"
//                     }}
//                   >
//                     <option value="p">Normal</option>
//                     <option value="h1">Heading 1</option>
//                     <option value="h2">Heading 2</option>
//                     <option value="h3">Heading 3</option>
//                   </select>
//                   <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />
//                   {toolbarActions.map(({ label, cmd }) => (
//                     <button
//                       key={cmd}
//                       onMouseDown={e => { e.preventDefault(); exec(cmd); }}
//                       style={{
//                         background: "none", border: "none", borderRadius: "6px",
//                         padding: "6px 10px", cursor: "pointer", fontSize: "13px",
//                         height: "32px", minWidth: "32px"
//                       }}
//                     >
//                       {label}
//                     </button>
//                   ))}
//                 </div>
//                 <div
//                   ref={editorRef}
//                   contentEditable
//                   suppressContentEditableWarning
//                   onInput={e => setDescription(e.currentTarget.innerHTML)}
//                   style={{
//                     minHeight: "220px",
//                     padding: "16px 18px",
//                     fontSize: "14px",
//                     fontFamily: "Inter, sans-serif",
//                     color: "#111827",
//                     outline: "none",
//                     lineHeight: "1.6",
//                   }}
//                 />
//               </div>
//             </div>

//             {/* Attachments */}
//             <div style={{ marginTop: "24px" }}>
//               <div style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", marginBottom: "10px", display: 'flex', justifyContent: 'space-between' }}>
//                 <span>Select Attachments</span>
//                 {attachments.length > 0 && <span style={{ color: '#099268' }}>{attachments.length} selected</span>}
//               </div>
//               {attachments.length > 0 && (
//                 <div style={{ marginBottom: "12px" }}>
//                   {attachments.map((name, i) => (
//                     <div key={i} style={{
//                       display: "inline-flex", alignItems: "center", gap: "8px",
//                       background: "#f3f4f6", borderRadius: "8px",
//                       padding: "6px 12px", fontSize: "13px", marginRight: "10px", marginBottom: "8px"
//                     }}>
//                       <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
//                       </svg>
//                       {name}
//                       <button style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", display: "flex", alignItems: "center" }} onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}><X size={14} /></button>
//                     </div>
//                   ))}
//                 </div>
//               )}
//               <input type="file" ref={fileInputRef} multiple onChange={handleFileChange} style={{ display: "none" }} />
//               <button onClick={() => fileInputRef.current?.click()} style={{
//                 display: "flex", alignItems: "center", gap: "8px",
//                 background: "none", border: "none", cursor: "pointer",
//                 color: "#099268", fontSize: "14px", fontWeight: 500
//               }}>
//                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
//                 </svg>
//                 Add Attachment
//               </button>
//             </div>
//           </div>

//           {/* Footer */}
//           <div style={{
//             display: "flex", justifyContent: "flex-end",
//             padding: "20px 32px 28px",
//             borderTop: "1px solid #f1f3f5",
//             position: "sticky", bottom: 0, background: "white"
//           }}>
//             <button
//               onClick={handleSubmit}
//               style={{
//                 padding: "12px 36px",
//                 background: "#111827", color: "white",
//                 border: "none", borderRadius: "10px",
//                 fontSize: "15px", fontWeight: 600, cursor: "pointer"
//               }}
//             >
//               Create Event
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Create User Modal */}
//       {showCreateUserModal && (
//         <div className="modal-overlay" onClick={() => {
//           setShowCreateUserModal(false);
//           sessionStorage.removeItem('eventModalWasOpen');
//           sessionStorage.removeItem('eventModalState');
//         }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300 }}>
//           <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
//             <CreateUserModal
//               isOpen={showCreateUserModal}
//               onClose={() => {
//                 setShowCreateUserModal(false);
//                 sessionStorage.removeItem('eventModalWasOpen');
//                 sessionStorage.removeItem('eventModalState');
//               }}
//               onSubmit={handleUserCreated}
//               isEditing={false}
//               initialData={null}
//             />
//           </div>
//         </div>
//       )}
//     </>
//   );
// }


// const INITIAL_LAYOUT = [
//   {
//     key: "main_info",
//     label: "Main Information",
//     fields: [
//       { fieldname: "salutation", label: "Salutation", fieldtype: "Select", is_default: true },
//       { fieldname: "firstName", label: "First Name", fieldtype: "Data", is_default: true },
//       { fieldname: "middleName", label: "Middle Name", fieldtype: "Data", is_default: true },
//       { fieldname: "lastName", label: "Last Name", fieldtype: "Data", is_default: true },
//       { fieldname: "leadOwner", label: "Lead Owner", fieldtype: "Link", is_default: true },
//       { fieldname: "jobTitle", label: "Job Title", fieldtype: "Data", is_default: true },
//       { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
//       { fieldname: "gender", label: "Gender", fieldtype: "Select", is_default: true },
//       { fieldname: "leadCategory", label: "Lead Category", fieldtype: "Select", is_default: true },
//       { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
//       { fieldname: "nextFollowUp", label: "Next Follow-Up", fieldtype: "Date", is_default: true },
//       { fieldname: "requestType", label: "Request Type", fieldtype: "Select", is_default: true }
//     ]
//   }, {
//     key: "organization",
//     label: "Organization",
//     fields: [
//       { fieldname: "organizationName", label: "Organization Name", fieldtype: "Data", is_default: true },
//       { fieldname: "annualRevenue", label: "Annual Revenue", fieldtype: "Data", is_default: true },
//       { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
//       { fieldname: "noOfEmployees", label: "No of Employees", fieldtype: "Select", is_default: true },
//       { fieldname: "industry", label: "Industry", fieldtype: "Select", is_default: true },
//       { fieldname: "marketSegment", label: "Market Segment", fieldtype: "Select", is_default: true },
//       { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true },
//     ]
//   }, {
//     key: "address_contacts",
//     label: "Address & Contacts",
//     fields: [
//       { fieldname: "addressLine1", label: "Address Line 1", fieldtype: "Data", is_default: true },
//       { fieldname: "addressLine2", label: "Address Line 2", fieldtype: "Data", is_default: true },
//       { fieldname: "landmark", label: "Landmark", fieldtype: "Data", is_default: true },
//       { fieldname: "city", label: "City", fieldtype: "Data", is_default: true },
//       { fieldname: "stateProvince", label: "State/Province", fieldtype: "Data", is_default: true },
//       { fieldname: "postalCode", label: "Postal Code", fieldtype: "Data", is_default: true },
//       { fieldname: "country", label: "Country", fieldtype: "Select", is_default: true },
//       { fieldname: "addressType", label: "Address Type", fieldtype: "Select", is_default: true }
//     ]
//   },
//   {
//     key: "contact_info",
//     label: "Contact Information",
//     fields: [
//       { fieldname: "email", label: "Email", fieldtype: "Data", is_default: true },
//       { fieldname: "mobileNo", label: "Mobile No", fieldtype: "Data", is_default: true },
//       { fieldname: "primaryContactNumber", label: "Primary Contact Number", fieldtype: "Data", is_default: true },
//       { fieldname: "phone", label: "Phone", fieldtype: "Data", is_default: true },
//       { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
//       { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
//       { fieldname: "phoneExt", label: "Phone Ext.", fieldtype: "Data", is_default: true }
//     ]
//   },
//   // {
//   //   key: "qualification",
//   //   label: "Qualification",
//   //   fields: [
//   //     { fieldname: "qualificationStatus", label: "Qualification Status", fieldtype: "Select", is_default: true },
//   //     { fieldname: "qualifiedBy", label: "Qualified By", fieldtype: "Data", is_default: true },
//   //     { fieldname: "qualifiedOn", label: "Qualified On", fieldtype: "Date", is_default: true }
//   //   ]
//   // },
//   {
//     key: "additional_info",
//     label: "Additional Information",
//     fields: [
//       { fieldname: "campaignName", label: "Campaign Name", fieldtype: "Select", is_default: true },
//       { fieldname: "printLanguage", label: "Print Language", fieldtype: "Select", is_default: true },
//       { fieldname: "disabled", label: "Disabled", fieldtype: "Check", is_default: true },
//       { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check", is_default: true },
//       { fieldname: "blogSubscriber", label: "Blog Subscriber", fieldtype: "Check", is_default: true },
//       { fieldname: "company", label: "Company", fieldtype: "Data", is_default: true }
//     ]
//   }
// ];

// function LeadStageStepper({ status, form, onChange, opportunityCount = 0 }) {
//   const stages = STATUS_OPTIONS;
//   const actualStatusIdx = stages.findIndex(s => s.toLowerCase() === (status || "").toLowerCase());

//   let visited = form?.custom_fields?.visited_stages;
//   if (!visited) {
//     visited = actualStatusIdx >= 0 ? stages.slice(0, actualStatusIdx + 1) : ["Lead"];
//   }

//   // If there's no opportunity, remove it from visited stages so it appears inactive (greyed out)
//   if (opportunityCount === 0) {
//     visited = visited.filter(s => s !== "Opportunity");
//   }

//   return (
//     <div className="stepper-wrapper">
//       {stages.map((s, i) => {
//         const isVisited = visited.some(v => v.toLowerCase() === s.toLowerCase());
//         const isCurrent = i === actualStatusIdx;

//         let cls = "inactive";
//         if (isCurrent) {
//           cls = "active";
//         } else if (isVisited) {
//           cls = "completed";
//         }

//         return (
//           <div key={s} className={`step-btn ${cls}`} onClick={() => onChange && onChange(s)} style={{ cursor: onChange ? 'pointer' : 'default' }}>
//             {cls !== "inactive" && <CheckCircle size={12} />} {s}
//           </div>
//         );
//       })}
//     </div>
//   );
// }

// const INITIAL_SIDEBAR_LAYOUT = [
//   {
//     key: "sidebarOverview",
//     label: "Overview",
//     fields: [
//       { fieldname: "status", label: "Status" },
//       { fieldname: "leadCategory", label: "Lead Category" },
//       { fieldname: "source", label: "Source" },
//       { fieldname: "salutation", label: "Salutation" },
//       { fieldname: "firstName", label: "First Name" },
//       { fieldname: "middleName", label: "Middle Name" },
//       { fieldname: "lastName", label: "Last Name" },
//       { fieldname: "jobTitle", label: "Job Title" },
//       { fieldname: "gender", label: "Gender" },
//     ]
//   },
//   {
//     key: "sidebarTeam",
//     label: "Team",
//     fields: [
//       { fieldname: "leadOwner", label: "Lead Owner" },
//     ]
//   },
//   {
//     key: "sidebarContact",
//     label: "Contact & Address",
//     fields: [
//       { fieldname: "mobileNo", label: "Mobile No." },
//       { fieldname: "primaryContactNumber", label: "Primary Contact Number" },
//       { fieldname: "email", label: "Email" },
//       { fieldname: "phone", label: "Phone" },
//       { fieldname: "whatsapp", label: "WhatsApp" },
//       { fieldname: "phoneExt", label: "Phone Ext." },
//       { fieldname: "website", label: "Website" },
//       { fieldname: "addressLine1", label: "Address Line 1" },
//       { fieldname: "addressLine2", label: "Address Line 2" },
//       { fieldname: "landmark", label: "Landmark" },
//       { fieldname: "city", label: "City" },
//       { fieldname: "stateProvince", label: "State/Province" },
//       { fieldname: "postalCode", label: "Postal Code" },
//       { fieldname: "country", label: "Country" },
//       { fieldname: "addressType", label: "Address Type" },
//     ]
//   },
//   {
//     key: "sidebarOrg",
//     label: "Organization",
//     fields: [
//       { fieldname: "organizationName", label: "Organization Name" },
//       { fieldname: "annualRevenue", label: "Annual Revenue" },
//       { fieldname: "territory", label: "Territory" },
//       { fieldname: "noOfEmployees", label: "No of Employees" },
//       { fieldname: "industry", label: "Industry" },
//       { fieldname: "marketSegment", label: "Market Segment" },
//       { fieldname: "currency", label: "Currency" },
//     ]
//   },
//   // {
//   //   key: "sidebarQualification",
//   //   label: "Qualification",
//   //   fields: [
//   //     { fieldname: "qualificationStatus", label: "Qualification Status" },
//   //     { fieldname: "qualifiedBy", label: "Qualified By" },
//   //     { fieldname: "qualifiedOn", label: "Qualified On" },
//   //   ]
//   // },
//   {
//     key: "sidebarAdditional",
//     label: "Additional Information",
//     fields: [
//       { fieldname: "requestType", label: "Request Type" },
//       { fieldname: "campaignName", label: "Campaign Name" },
//       { fieldname: "printLanguage", label: "Print Language" },
//       { fieldname: "company", label: "Company" },
//       { fieldname: "disabled", label: "Disabled" },
//       { fieldname: "unsubscribed", label: "Unsubscribed" },
//       { fieldname: "blogSubscriber", label: "Blog Subscriber" },
//     ]
//   }
// ];





// const DEFAULT_SIDEBAR_FIELDS_SET = new Set(
//   INITIAL_SIDEBAR_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
// );
// const isDefaultSidebarField = (fieldname) => DEFAULT_SIDEBAR_FIELDS_SET.has(fieldname);

// function AddNoteModal({ onClose, onSave, initialContent = "" }) {
//   const editorRef = useRef(null);
//   const modalContentRef = useRef(null);

//   useEffect(() => {
//     if (editorRef.current) {
//       editorRef.current.innerHTML = initialContent || "";
//     }
//   }, []);

//   // Prevent click inside modal from closing
//   const handleModalClick = (e) => {
//     e.stopPropagation();
//   };

//   // Handle mouse down on overlay - only close if clicking directly on overlay
//   const handleOverlayClick = (e) => {
//     if (e.target === e.currentTarget) {
//       onClose();
//     }
//   };

//   const exec = (cmd, value = null) => {
//     editorRef.current?.focus();
//     document.execCommand(cmd, false, value);
//   };

//   const handleAdd = () => {
//     const content = editorRef.current?.innerHTML || "";
//     if (!content.trim() || content === "<br>") {
//       alert("Please enter a note");
//       return;
//     }
//     onSave(content);
//   };

//   const insertTable = () => {
//     const rows = 3, cols = 3;
//     let html = '<table style="border-collapse:collapse;width:100%">';
//     for (let r = 0; r < rows; r++) {
//       html += '<tr>';
//       for (let c = 0; c < cols; c++) {
//         html += `<td style="border:1px solid #e2e8f0;padding:6px 10px;min-width:60px">&nbsp;<\/td>`;
//       }
//       html += '</tr>';
//     }
//     html += '</table><p><br></p>';
//     document.execCommand('insertHTML', false, html);
//   };

//   return (
//     <div
//       onClick={handleOverlayClick}
//       style={{
//         position: "fixed", inset: 0,
//         background: "rgba(0,0,0,0.45)",
//         display: "flex", alignItems: "center", justifyContent: "center",
//         zIndex: 1300, backdropFilter: "blur(4px)"
//       }}
//     >
//       <div
//         ref={modalContentRef}
//         onClick={handleModalClick}
//         onMouseDown={(e) => e.stopPropagation()}
//         onMouseUp={(e) => e.stopPropagation()}
//         style={{
//           background: "white", borderRadius: "16px",
//           width: "1080px", maxWidth: "96vw",
//           boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
//           display: "flex", flexDirection: "column",
//           maxHeight: "92vh", overflow: "hidden"
//         }}
//       >
//         {/* Header */}
//         <div style={{
//           display: "flex", alignItems: "center", justifyContent: "space-between",
//           padding: "22px 28px 18px",
//           borderBottom: "1px solid #f1f3f5"
//         }}>
//           <span style={{ fontSize: "20px", fontWeight: 600, color: "#111827" }}>Add a Note</span>
//           <button
//             onClick={onClose}
//             style={{
//               background: "none", border: "none", cursor: "pointer",
//               color: "#6b7280", fontSize: "24px", lineHeight: 1,
//               width: "36px", height: "36px", borderRadius: "8px",
//               display: "flex", alignItems: "center", justifyContent: "center"
//             }}
//             onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
//             onMouseLeave={e => e.currentTarget.style.background = "none"}
//           ><X size={18} /></button>
//         </div>

//         {/* Label */}
//         <div style={{ padding: "18px 28px 10px" }}>
//           <label style={{ fontSize: "14px", fontWeight: 600, color: "#374151" }}>
//             Note <span style={{ color: "#ef4444" }}>*</span>
//           </label>
//         </div>

//         {/* Editor Box */}
//         <div style={{
//           margin: "0 28px 20px",
//           border: "1.5px solid #e2e8f0",
//           borderRadius: "10px",
//           overflow: "hidden",
//           flex: 1,
//           display: "flex",
//           flexDirection: "column"
//         }}>

//           {/* Toolbar Row 1 */}
//           <div style={{
//             display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
//             borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
//           }}>

//             {/* Block format */}
//             <select
//               onChange={e => { exec("formatBlock", e.target.value); e.target.value = "p"; }}
//               style={{
//                 height: "36px", padding: "0 10px", border: "1px solid #e2e8f0",
//                 borderRadius: "7px", fontSize: "13px", background: "white",
//                 cursor: "pointer", marginRight: "4px", fontFamily: "inherit",
//                 color: "#374151"
//               }}
//             >
//               <option value="p">Normal</option>
//               <option value="h1">Heading 1</option>
//               <option value="h2">Heading 2</option>
//               <option value="h3">Heading 3</option>
//             </select>

//             {/* Divider */}
//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             {/* Font size select */}
//             <select
//               onChange={e => { exec("fontSize", e.target.value); }}
//               style={{
//                 height: "36px", padding: "0 8px", border: "1px solid #e2e8f0",
//                 borderRadius: "7px", fontSize: "13px", background: "white",
//                 cursor: "pointer", marginRight: "4px", color: "#374151"
//               }}
//             >
//               <option value="">---</option>
//               <option value="1">8</option>
//               <option value="2">10</option>
//               <option value="3">12</option>
//               <option value="4">14</option>
//               <option value="5">18</option>
//               <option value="6">24</option>
//             </select>

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             {/* B I U S */}
//             {[
//               { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
//               { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
//               { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
//               { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
//             ].map(({ label, cmd, style: s }) => (
//               <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
//                 style={{
//                   ...s, background: "none", border: "none", borderRadius: "6px",
//                   padding: "0 10px", cursor: "pointer", fontSize: "15px",
//                   height: "36px", display: "flex", alignItems: "center",
//                   justifyContent: "center", color: "#374151", minWidth: "36px"
//                 }}
//                 onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                 onMouseLeave={e => e.currentTarget.style.background = "none"}
//               >{label}</button>
//             ))}

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             {/* Font color */}
//             <label title="Text Color" style={{
//               width: "36px", height: "36px", display: "flex", alignItems: "center",
//               justifyContent: "center", borderRadius: "6px", cursor: "pointer",
//               position: "relative"
//             }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//             >
//               <span style={{ fontSize: "15px", fontWeight: 700, color: "#374151", borderBottom: "3px solid #ef4444" }}>A</span>
//               <input type="color" defaultValue="#000000"
//                 onChange={e => exec("foreColor", e.target.value)}
//                 style={{ position: "absolute", opacity: 0, width: "100%", height: "100%", cursor: "pointer" }} />
//             </label>

//             {/* Highlight */}
//             <label title="Highlight" style={{
//               width: "36px", height: "36px", display: "flex", alignItems: "center",
//               justifyContent: "center", borderRadius: "6px", cursor: "pointer",
//               position: "relative"
//             }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//             >
//               <span style={{ fontSize: "13px", background: "#fbbf24", padding: "2px 5px", borderRadius: "3px", color: "#374151", fontWeight: 600 }}>ab</span>
//               <input type="color" defaultValue="#fbbf24"
//                 onChange={e => exec("hiliteColor", e.target.value)}
//                 style={{ position: "absolute", opacity: 0, width: "100%", height: "100%", cursor: "pointer" }} />
//             </label>

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             {/* Quote */}
//             <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "blockquote"); }}
//               style={{
//                 background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//                 cursor: "pointer", fontSize: "20px", height: "36px", color: "#374151",
//                 display: "flex", alignItems: "center", justifyContent: "center"
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Blockquote"
//             >"</button>

//             {/* Code */}
//             <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "pre"); }}
//               style={{
//                 background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//                 cursor: "pointer", fontSize: "13px", height: "36px", color: "#374151",
//                 fontFamily: "monospace", display: "flex", alignItems: "center", justifyContent: "center"
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Code"
//             >&lt;/&gt;</button>

//             {/* Paragraph */}
//             <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "p"); }}
//               style={{
//                 background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//                 cursor: "pointer", height: "36px", color: "#374151", fontSize: "17px",
//                 display: "flex", alignItems: "center", justifyContent: "center"
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Paragraph"
//             >-—</button>
//           </div>

//           {/* Toolbar Row 2 */}
//           <div style={{
//             display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
//             borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
//           }}>

//             {/* Link */}
//             <button onMouseDown={e => {
//               e.preventDefault();
//               const url = prompt("Enter URL:");
//               if (url) exec("createLink", url);
//             }}
//               style={{
//                 background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//                 cursor: "pointer", height: "36px", color: "#374151",
//                 display: "flex", alignItems: "center", justifyContent: "center"
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Insert Link"
//             >
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
//                 <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
//               </svg>
//             </button>

//             {/* Image */}
//             <label style={{
//               background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//               cursor: "pointer", height: "36px", color: "#374151",
//               display: "flex", alignItems: "center", justifyContent: "center"
//             }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Insert Image"
//             >
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <rect x="3" y="3" width="18" height="18" rx="2" />
//                 <circle cx="8.5" cy="8.5" r="1.5" />
//                 <polyline points="21 15 16 10 5 21" />
//               </svg>
//               <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
//                 const file = e.target.files[0];
//                 if (!file) return;
//                 const reader = new FileReader();
//                 reader.onload = ev => exec("insertImage", ev.target.result);
//                 reader.readAsDataURL(file);
//               }} />
//             </label>

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             {/* OL */}
//             <button onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
//               style={{
//                 background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//                 cursor: "pointer", height: "36px", color: "#374151",
//                 display: "flex", alignItems: "center", justifyContent: "center"
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Ordered List"
//             >
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <line x1="10" y1="6" x2="21" y2="6" />
//                 <line x1="10" y1="12" x2="21" y2="12" />
//                 <line x1="10" y1="18" x2="21" y2="18" />
//                 <path d="M4 6h1v4" /><path d="M4 10h2" />
//                 <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
//               </svg>
//             </button>

//             {/* UL */}
//             <button onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
//               style={{
//                 background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//                 cursor: "pointer", height: "36px", color: "#374151",
//                 display: "flex", alignItems: "center", justifyContent: "center"
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Unordered List"
//             >
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <line x1="9" y1="6" x2="20" y2="6" />
//                 <line x1="9" y1="12" x2="20" y2="12" />
//                 <line x1="9" y1="18" x2="20" y2="18" />
//                 <circle cx="4" cy="6" r="1.5" fill="currentColor" />
//                 <circle cx="4" cy="12" r="1.5" fill="currentColor" />
//                 <circle cx="4" cy="18" r="1.5" fill="currentColor" />
//               </svg>
//             </button>

//             {/* Checklist */}
//             <button onMouseDown={e => {
//               e.preventDefault();
//               exec("insertHTML", '<ul style="list-style:none;padding-left:4px"><li><input type="checkbox" style="margin-right:6px">&nbsp;</li></ul>');
//             }}
//               style={{
//                 background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//                 cursor: "pointer", height: "36px", color: "#374151",
//                 display: "flex", alignItems: "center", justifyContent: "center"
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Checklist"
//             >
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <polyline points="9 11 12 14 22 4" />
//                 <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
//               </svg>
//             </button>

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             {/* Align Left, Center, Right */}
//             {[
//               {
//                 title: "Align Left", cmd: "justifyLeft",
//                 icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <line x1="3" y1="6" x2="21" y2="6" />
//                   <line x1="3" y1="12" x2="15" y2="12" />
//                   <line x1="3" y1="18" x2="18" y2="18" />
//                 </svg>
//               },
//               {
//                 title: "Align Center", cmd: "justifyCenter",
//                 icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <line x1="3" y1="6" x2="21" y2="6" />
//                   <line x1="6" y1="12" x2="18" y2="12" />
//                   <line x1="4" y1="18" x2="20" y2="18" />
//                 </svg>
//               },
//               {
//                 title: "Align Right", cmd: "justifyRight",
//                 icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <line x1="3" y1="6" x2="21" y2="6" />
//                   <line x1="9" y1="12" x2="21" y2="12" />
//                   <line x1="6" y1="18" x2="21" y2="18" />
//                 </svg>
//               },
//             ].map(({ title, cmd, icon }) => (
//               <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
//                 style={{
//                   background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
//                   cursor: "pointer", height: "36px", color: "#374151",
//                   display: "flex", alignItems: "center", justifyContent: "center"
//                 }}
//                 onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                 onMouseLeave={e => e.currentTarget.style.background = "none"}
//                 title={title}
//               >{icon}</button>
//             ))}

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             {/* Table */}
//             <button onMouseDown={e => { e.preventDefault(); insertTable(); }}
//               style={{
//                 background: "none", border: "none", borderRadius: "6px", padding: "0 12px",
//                 cursor: "pointer", height: "36px", color: "#374151", fontSize: "14px",
//                 fontWeight: 500, display: "flex", alignItems: "center", gap: "6px"
//               }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Insert Table"
//             >
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <rect x="3" y="3" width="18" height="18" rx="2" />
//                 <line x1="3" y1="9" x2="21" y2="9" />
//                 <line x1="3" y1="15" x2="21" y2="15" />
//                 <line x1="9" y1="3" x2="9" y2="21" />
//                 <line x1="15" y1="3" x2="15" y2="21" />
//               </svg>
//               Table
//             </button>
//           </div>

//           {/* Content Editable area */}
//           <div
//             ref={editorRef}
//             contentEditable
//             suppressContentEditableWarning
//             style={{
//               minHeight: "380px", maxHeight: "520px",
//               padding: "16px 20px", fontSize: "15px",
//               fontFamily: "Inter, sans-serif", color: "#111827",
//               outline: "none", lineHeight: "1.7", overflowY: "auto",
//               background: "white", flex: 1
//             }}
//           />
//         </div>

//         {/* Footer */}
//         <div style={{
//           display: "flex", justifyContent: "flex-end",
//           padding: "12px 28px 24px"
//         }}>
//           <button
//             onClick={handleAdd}
//             style={{
//               padding: "11px 48px",
//               background: "#111827", color: "white",
//               border: "none", borderRadius: "10px",
//               fontSize: "15px", fontWeight: 600,
//               cursor: "pointer", fontFamily: "inherit",
//               transition: "background 0.15s"
//             }}
//             onMouseEnter={e => e.currentTarget.style.background = "#1f2937"}
//             onMouseLeave={e => e.currentTarget.style.background = "#111827"}
//           >Add</button>
//         </div>
//       </div>
//     </div>
//   );
// }

// function SendEmailModal({ onClose, onSend, defaultTo = "", defaultSubject = "" }) {
//   const [to, setTo] = useState(defaultTo);
//   const [subject, setSubject] = useState(defaultSubject);
//   const [sending, setSending] = useState(false);
//   const editorRef = useRef(null);
//   const modalContentRef = useRef(null);

//   const handleModalClick = (e) => e.stopPropagation();
//   const handleOverlayClick = (e) => { if (e.target === e.currentTarget) onClose(); };

//   const exec = (cmd, value = null) => {
//     editorRef.current?.focus();
//     document.execCommand(cmd, false, value);
//   };

//   const handleSend = async () => {
//     if (!to.trim()) { alert("Please enter a recipient email"); return; }
//     if (!subject.trim()) { alert("Please enter a subject"); return; }
//     const content = editorRef.current?.innerHTML || "";
//     if (!content.trim() || content === "<br>") { alert("Please write a message"); return; }

//     setSending(true);
//     const ok = await onSend({ to: to.trim(), subject: subject.trim(), body: content });
//     setSending(false);
//     if (ok) onClose();
//   };

//   return (
//     <div
//       onClick={handleOverlayClick}
//       style={{
//         position: "fixed", inset: 0,
//         background: "rgba(0,0,0,0.45)",
//         display: "flex", alignItems: "center", justifyContent: "center",
//         zIndex: 1300, backdropFilter: "blur(4px)"
//       }}
//     >
//       <div
//         ref={modalContentRef}
//         onClick={handleModalClick}
//         onMouseDown={(e) => e.stopPropagation()}
//         onMouseUp={(e) => e.stopPropagation()}
//         style={{
//           background: "white", borderRadius: "16px",
//           width: "900px", maxWidth: "95vw",
//           boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
//           display: "flex", flexDirection: "column",
//           maxHeight: "90vh", overflow: "hidden"
//         }}
//       >
//         {/* Header */}
//         <div style={{
//           display: "flex", alignItems: "center", justifyContent: "space-between",
//           padding: "22px 28px 18px", borderBottom: "1px solid #f1f3f5"
//         }}>
//           <span style={{ fontSize: "20px", fontWeight: 600, color: "#111827" }}>New Email</span>
//           <button
//             onClick={onClose}
//             style={{
//               background: "none", border: "none", cursor: "pointer",
//               color: "#6b7280", fontSize: "24px", lineHeight: 1,
//               width: "36px", height: "36px", borderRadius: "8px",
//               display: "flex", alignItems: "center", justifyContent: "center"
//             }}
//             onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
//             onMouseLeave={e => e.currentTarget.style.background = "none"}
//           ><X size={18} /></button>
//         </div>

//         {/* To + Subject */}
//         <div style={{ padding: "18px 28px 0" }}>
//           <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid #f1f3f5", padding: "10px 0" }}>
//             <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", width: "70px" }}>To</label>
//             <input
//               type="email"
//               value={to}
//               onChange={(e) => setTo(e.target.value)}
//               placeholder="recipient@example.com"
//               style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", color: "#111827", fontFamily: "inherit" }}
//             />
//           </div>
//           <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid #f1f3f5", padding: "10px 0" }}>
//             <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", width: "70px" }}>Subject</label>
//             <input
//               type="text"
//               value={subject}
//               onChange={(e) => setSubject(e.target.value)}
//               placeholder="Email subject"
//               style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", color: "#111827", fontFamily: "inherit" }}
//             />
//           </div>
//         </div>

//         {/* Editor Box */}
//         <div style={{
//           margin: "18px 28px 20px",
//           border: "1.5px solid #e2e8f0",
//           borderRadius: "10px",
//           overflow: "hidden",
//           flex: 1,
//           display: "flex",
//           flexDirection: "column"
//         }}>
//           {/* Toolbar */}
//           <div style={{
//             display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
//             borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
//           }}>
//             <select
//               onChange={e => { exec("formatBlock", e.target.value); e.target.value = "p"; }}
//               style={{
//                 height: "36px", padding: "0 10px", border: "1px solid #e2e8f0",
//                 borderRadius: "7px", fontSize: "13px", background: "white",
//                 cursor: "pointer", marginRight: "4px", fontFamily: "inherit", color: "#374151"
//               }}
//             >
//               <option value="p">Normal</option>
//               <option value="h1">Heading 1</option>
//               <option value="h2">Heading 2</option>
//               <option value="h3">Heading 3</option>
//             </select>

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             {[
//               { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
//               { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
//               { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
//               { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
//             ].map(({ label, cmd, style: s }) => (
//               <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
//                 style={{
//                   ...s, background: "none", border: "none", borderRadius: "6px",
//                   padding: "0 10px", cursor: "pointer", fontSize: "15px",
//                   height: "36px", display: "flex", alignItems: "center",
//                   justifyContent: "center", color: "#374151", minWidth: "36px"
//                 }}
//                 onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//                 onMouseLeave={e => e.currentTarget.style.background = "none"}
//               >{label}</button>
//             ))}

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             <button onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
//               style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Bullet List"
//             >
//               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
//                 <circle cx="4" cy="6" r="1.5" fill="currentColor" /><circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="4" cy="18" r="1.5" fill="currentColor" />
//               </svg>
//             </button>
//             <button onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
//               style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Numbered List"
//             >
//               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
//                 <path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
//               </svg>
//             </button>

//             <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

//             <button onMouseDown={e => {
//               e.preventDefault();
//               const url = prompt("Enter URL:");
//               if (url) exec("createLink", url);
//             }}
//               style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
//               onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
//               onMouseLeave={e => e.currentTarget.style.background = "none"}
//               title="Insert Link"
//             >
//               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
//                 <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
//               </svg>
//             </button>
//           </div>

//           {/* Editor */}
//           <div
//             ref={editorRef}
//             contentEditable
//             suppressContentEditableWarning
//             style={{
//               minHeight: "260px", maxHeight: "420px",
//               padding: "16px 20px", fontSize: "14px",
//               fontFamily: "Inter, sans-serif", color: "#111827",
//               outline: "none", lineHeight: "1.7", overflowY: "auto",
//               background: "white", flex: 1
//             }}
//           />
//         </div>

//         {/* Footer */}
//         <div style={{
//           display: "flex", justifyContent: "flex-end",
//           padding: "12px 28px 24px"
//         }}>
//           <button
//             onClick={handleSend}
//             disabled={sending}
//             style={{
//               padding: "11px 36px",
//               background: sending ? "#94a3b8" : "#111827", color: "white",
//               border: "none", borderRadius: "10px",
//               fontSize: "15px", fontWeight: 600,
//               cursor: sending ? "not-allowed" : "pointer", fontFamily: "inherit",
//               transition: "background 0.15s"
//             }}
//             onMouseEnter={e => { if (!sending) e.currentTarget.style.background = "#1f2937"; }}
//             onMouseLeave={e => { if (!sending) e.currentTarget.style.background = "#111827"; }}
//           >
//             {sending ? "Sending..." : "Send"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// function InlineEditableField({
//   value,
//   onSave,
//   fieldName,
//   type = "text",
//   options = null,
//   placeholder = "-",
//   isRequired = false
// }) {
//   const formatDateValue = (val) => {
//     if (!val) return "";
//     const d = new Date(val);
//     if (isNaN(d.getTime())) return val;
//     // Format using local time instead of UTC to avoid date shifting
//     const year = d.getFullYear();
//     const month = String(d.getMonth() + 1).padStart(2, '0');
//     const day = String(d.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
//   };

//   const [isEditing, setIsEditing] = useState(false);
//   const [tempValue, setTempValue] = useState(type === 'date' ? formatDateValue(value) : (value || ""));
//   const inputRef = useRef(null);

//   useEffect(() => {
//     if (!isEditing) {
//       setTempValue(type === 'date' ? formatDateValue(value) : (value || ""));
//     }
//   }, [value, isEditing, type]);

//   useEffect(() => {
//     if (isEditing && inputRef.current) {
//       inputRef.current.focus();
//       if (type === 'date' && inputRef.current.showPicker) {
//         try {
//           inputRef.current.showPicker();
//         } catch (err) {
//           // Ignore error if browser requires stricter user gesture
//         }
//       }
//     }
//   }, [isEditing, type]);

//   const handleSave = () => {
//     if (isRequired && !tempValue.trim()) {
//       alert(`${fieldName} is required`);
//       return;
//     }
//     onSave(fieldName, tempValue);
//     setIsEditing(false);
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter') {
//       e.preventDefault();
//       handleSave();
//     } else if (e.key === 'Escape') {
//       setTempValue(value || "");
//       setIsEditing(false);
//     }
//   };

//   if (isEditing) {
//     if (options) {
//       return (
//         <select
//           ref={inputRef}
//           value={tempValue}
//           onChange={e => setTempValue(e.target.value)}
//           onBlur={handleSave}
//           onKeyDown={handleKeyDown}
//           style={{
//             width: '100%',
//             padding: '6px 10px',
//             border: '2px solid #099268',
//             borderRadius: '6px',
//             fontSize: '14px',
//             outline: 'none',
//             height: '36px',
//             background: '#f8fafc',
//             color: '#1e293b',
//             cursor: 'pointer',
//             boxShadow: '0 0 0 3px rgba(9, 146, 104, 0.1)',
//             fontFamily: 'Inter, sans-serif',
//             appearance: 'none',
//             backgroundImage: 'none',
//             paddingRight: '10px'
//           }}
//           autoFocus
//         >
//           <option value="">Select...</option>
//           {options.map(o => <option key={o} value={o}>{o}</option>)}
//         </select>
//       );
//     }

//     return (
//       <input
//         ref={inputRef}
//         type={type}
//         value={tempValue}
//         onChange={e => setTempValue(e.target.value)}
//         onBlur={handleSave}
//         onKeyDown={handleKeyDown}
//         onClick={(e) => {
//           if (type === 'date' && e.target.showPicker) {
//             try {
//               e.target.showPicker();
//             } catch (err) { }
//           }
//         }}
//         style={{
//           width: '100%',
//           padding: '6px 10px',
//           border: '2px solid #099268',
//           borderRadius: '6px',
//           fontSize: '14px',
//           outline: 'none',
//           height: '36px',
//           background: '#f8fafc',
//           color: '#1e293b',
//           boxShadow: '0 0 0 3px rgba(9, 146, 104, 0.1)',
//           fontFamily: 'Inter, sans-serif'
//         }}
//         autoFocus
//       />
//     );
//   }

//   return (
//     <div
//       onClick={() => setIsEditing(true)}
//       style={{
//         cursor: 'pointer',
//         padding: '6px 10px',
//         height: '36px',
//         borderRadius: '6px',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         width: '100%',
//         transition: 'all 0.2s ease',
//         backgroundColor: '#fff',
//         border: '1px solid #e2e8f0',
//         color: '#1e293b',
//         fontSize: '14px',
//         fontWeight: 500,
//         boxSizing: 'border-box'
//       }}
//       onMouseEnter={(e) => {
//         e.currentTarget.style.borderColor = '#099268';
//         e.currentTarget.style.boxShadow = '0 0 0 1px #099268';
//       }}
//       onMouseLeave={(e) => {
//         e.currentTarget.style.borderColor = '#e2e8f0';
//         e.currentTarget.style.boxShadow = 'none';
//       }}
//     >
//       <span style={{ color: value ? '#1e293b' : '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
//         {(type === 'date' ? formatDateValue(value) : value) || <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>{placeholder}</span>}
//       </span>

//       {type === 'date' && !options && (
//         <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginLeft: '8px' }}>
//           <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
//           <line x1="16" y1="2" x2="16" y2="6"></line>
//           <line x1="8" y1="2" x2="8" y2="6"></line>
//           <line x1="3" y1="10" x2="21" y2="10"></line>
//         </svg>
//       )}
//     </div>
//   );
// }

// function EditableField({ label, value, onChange, type = "text", options = null, placeholder = "Add..." }) {
//   const [editing, setEditing] = useState(false);
//   const [tempValue, setTempValue] = useState(value || "");
//   const inputRef = useRef(null);

//   useEffect(() => {
//     if (!editing) {
//       setTempValue(value || "");
//     }
//   }, [value, editing])

//   useEffect(() => {
//     if (editing && inputRef.current) inputRef.current.focus();
//   }, [editing]);

//   const commit = () => {
//     setEditing(false);
//     if (tempValue !== value) onChange(tempValue);
//   };

//   if (editing) {
//     if (options) {
//       return (
//         <div className="sidebar-field-row" style={{ alignItems: 'center' }}>
//           <span className="sidebar-field-label" style={{
//             fontSize: '12px', fontWeight: 500, color: '#64748b', flexShrink: 0, marginRight: '8px'
//           }}>
//             {label}
//           </span>
//           <select
//             ref={inputRef}
//             className="sidebar-field-input"
//             value={tempValue}
//             onChange={e => setTempValue(e.target.value)}
//             onBlur={commit}
//             onKeyDown={e => e.key === "Enter" && commit()}
//             style={{
//               height: '32px',
//               fontSize: '13px',
//               padding: '0 10px',
//               border: '1.5px solid #099268',
//               borderRadius: '6px',
//               outline: 'none',
//               background: '#f8fafc',
//               maxWidth: '180px',
//               width: 'auto',
//               color: '#1e293b',
//               textAlign: 'right'
//             }}
//           >
//             <option value="">Select...</option>
//             {options.map(o => <option key={o} value={o}>{o}</option>)}
//           </select>
//         </div>
//       );
//     }
//     return (
//       <div className="sidebar-field-row" style={{ alignItems: 'center' }}>
//         <span className="sidebar-field-label" style={{
//           fontSize: '12px', fontWeight: 500, color: '#64748b', flexShrink: 0, marginRight: '8px'
//         }}>
//           {label}
//         </span>
//         <input
//           ref={inputRef}
//           className="sidebar-field-input"
//           type={type}
//           value={tempValue}
//           onChange={e => setTempValue(e.target.value)}
//           onBlur={commit}
//           onKeyDown={e => e.key === "Enter" && commit()}
//           style={{
//             height: '32px',
//             fontSize: '13px',
//             padding: '0 10px',
//             border: '1.5px solid #099268',
//             borderRadius: '6px',
//             outline: 'none',
//             background: '#f8fafc',
//             maxWidth: '180px',
//             width: 'auto',
//             color: '#1e293b',
//             textAlign: 'right'
//           }}
//         />
//       </div>
//     );
//   }
//   return (
//     <div className="sidebar-field-row" style={{
//       padding: '6px 0',
//       borderBottom: '1px solid #f1f5f9',
//       display: 'flex',
//       justifyContent: 'space-between',
//       alignItems: 'center'
//     }}>
//       <span className="sidebar-field-label" style={{
//         fontSize: '12px',
//         fontWeight: 500,
//         color: '#64748b',
//         flexShrink: 0,
//         marginRight: '8px'
//       }}>
//         {label}
//       </span>
//       <div
//         className="sidebar-field-value-wrapper"
//         onClick={() => { setTempValue(value || ""); setEditing(true); }}
//         style={{
//           display: "flex",
//           alignItems: "center",
//           gap: "6px",
//           cursor: "pointer",
//           flex: 1,
//           justifyContent: 'flex-end'
//         }}
//       >
//         <span className={`sidebar-field-value ${!value ? "empty" : ""}`} style={label === 'Status' ? {
//           fontSize: '12px',
//           fontWeight: 600,
//           color: '#fff',
//           backgroundColor: '#099268',
//           padding: '4px 10px',
//           borderRadius: '12px',
//           transition: 'all 0.2s',
//           maxWidth: '180px',
//           overflow: 'hidden',
//           textOverflow: 'ellipsis',
//           whiteSpace: 'nowrap'
//         } : {
//           fontSize: '13px',
//           color: value ? '#1e293b' : '#94a3b8',
//           fontStyle: value ? 'normal' : 'italic',
//           padding: '4px 8px',
//           borderRadius: '6px',
//           transition: 'all 0.2s',
//           maxWidth: '180px',
//           overflow: 'hidden',
//           textOverflow: 'ellipsis',
//           whiteSpace: 'nowrap'
//         }}>
//           {value || placeholder}
//         </span>
//       </div>
//     </div>
//   );
// }



// function SidebarFormBuilderModal({ isOpen, onClose, initialLayout, onSave, customFieldsList, onAddCustomField, onDeleteCustomField }) {
//   const [localLayout, setLocalLayout] = useState([]);
//   const [draggedItem, setDraggedItem] = useState(null); // { sectionIdx, fieldIdx }
//   const [editingLabel, setEditingLabel] = useState(null); // { sectionIdx, fieldIdx }
//   const [tempLabel, setTempLabel] = useState("");
//   const [addingToSection, setAddingToSection] = useState(null);
//   const [newFieldName, setNewFieldName] = useState("");
//   const [newFieldType, setNewFieldType] = useState("Data");
//   const [newFieldOptions, setNewFieldOptions] = useState("");
//   const [saving, setSaving] = useState(false);

//   useEffect(() => {
//     if (isOpen) {
//       setLocalLayout(JSON.parse(JSON.stringify(initialLayout)));
//       setEditingLabel(null);
//       setAddingToSection(null);
//     }
//   }, [isOpen, initialLayout]);

//   if (!isOpen) return null;

//   const handleDragStart = (sectionIdx, fieldIdx) => setDraggedItem({ sectionIdx, fieldIdx });

//   const handleDropOnField = (targetSectionIdx, targetFieldIdx) => {
//     if (!draggedItem) return;
//     setLocalLayout(prev => {
//       const layout = JSON.parse(JSON.stringify(prev));
//       const { sectionIdx: srcSec, fieldIdx: srcFld } = draggedItem;
//       if (srcSec === targetSectionIdx) {
//         const fields = [...layout[srcSec].fields];
//         const [moved] = fields.splice(srcFld, 1);
//         fields.splice(targetFieldIdx, 0, moved);
//         layout[srcSec].fields = fields;
//       } else {
//         const [moved] = layout[srcSec].fields.splice(srcFld, 1);
//         layout[targetSectionIdx].fields.splice(targetFieldIdx, 0, moved);
//       }
//       return layout;
//     });
//     setDraggedItem(null);
//   };

//   const handleDropOnSectionEnd = (targetSectionIdx) => {
//     if (!draggedItem) return;
//     setLocalLayout(prev => {
//       const layout = JSON.parse(JSON.stringify(prev));
//       const { sectionIdx: srcSec, fieldIdx: srcFld } = draggedItem;
//       if (srcSec === targetSectionIdx) {
//         const fields = [...layout[srcSec].fields];
//         const [moved] = fields.splice(srcFld, 1);
//         fields.push(moved);
//         layout[srcSec].fields = fields;
//       } else {
//         const [moved] = layout[srcSec].fields.splice(srcFld, 1);
//         layout[targetSectionIdx].fields.push(moved);
//       }
//       return layout;
//     });
//     setDraggedItem(null);
//   };

//   const startEditLabel = (sectionIdx, fieldIdx, currentLabel) => {
//     setEditingLabel({ sectionIdx, fieldIdx });
//     setTempLabel(currentLabel);
//   };

//   const commitLabelEdit = () => {
//     if (!editingLabel || !tempLabel.trim()) { setEditingLabel(null); return; }
//     setLocalLayout(prev => {
//       const layout = JSON.parse(JSON.stringify(prev));
//       layout[editingLabel.sectionIdx].fields[editingLabel.fieldIdx].label = tempLabel.trim();
//       return layout;
//     });
//     setEditingLabel(null);
//   };

//   const handleDeleteField = async (sectionIdx, fieldIdx, field) => {
//     if (!window.confirm(`Remove "${field.label}" from sidebar? ${field.is_custom ? "This will also delete the custom field everywhere." : ""}`)) return;
//     if (field.is_custom && onDeleteCustomField) {
//       await onDeleteCustomField(field.fieldname);
//     }
//     setLocalLayout(prev => {
//       const layout = JSON.parse(JSON.stringify(prev));
//       layout[sectionIdx].fields.splice(fieldIdx, 1);
//       return layout;
//     });
//   };

//   const handleAddField = async (sectionIdx) => {
//     if (!newFieldName.trim()) return;
//     const slug = "custom_" + newFieldName.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
//     const section = localLayout[sectionIdx];

//     if (onAddCustomField) {
//       await onAddCustomField({
//         label: newFieldName.trim(),
//         fieldname: slug,
//         fieldtype: newFieldType,
//         options: newFieldType === "Select" ? newFieldOptions : null,
//         section: section.label,
//       });
//     }

//     setLocalLayout(prev => {
//       const layout = JSON.parse(JSON.stringify(prev));
//       layout[sectionIdx].fields.push({
//         fieldname: slug, label: newFieldName.trim(), is_custom: true,
//         fieldtype: newFieldType, options: newFieldType === "Select" ? newFieldOptions : ""
//       });
//       return layout;
//     });

//     setNewFieldName(""); setNewFieldOptions(""); setNewFieldType("Data");
//     setAddingToSection(null);
//   };

//   const handleSaveAll = async () => {
//     setSaving(true);
//     const ok = await onSave(localLayout);
//     setSaving(false);
//     if (ok) onClose();
//   };

//   return (
//     <div
//       onClick={onClose}
//       style={{
//         position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
//         display: 'flex', alignItems: 'center', justifyContent: 'center',
//         zIndex: 1300, backdropFilter: 'blur(4px)'
//       }}
//     >
//       <div
//         onClick={e => e.stopPropagation()}
//         style={{
//           background: 'white', borderRadius: '20px', width: '640px', maxWidth: '95%',
//           maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
//           boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
//         }}
//       >
//         {/* Header */}
//         <div style={{
//           display: 'flex', alignItems: 'center', justifyContent: 'space-between',
//           padding: '22px 28px 18px', borderBottom: '1px solid #f1f3f5'
//         }}>
//           <div>
//             <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
//               Customize Sidebar Fields
//             </h3>
//             <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
//               Drag fields to reorder, rename, add, or remove them
//             </p>
//           </div>
//           <button onClick={onClose} style={{
//             background: 'none', border: 'none', cursor: 'pointer', color: '#64748b',
//             fontSize: '22px', lineHeight: 1, width: '34px', height: '34px', borderRadius: '8px',
//             display: 'flex', alignItems: 'center', justifyContent: 'center'
//           }}
//             onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
//             onMouseLeave={e => e.currentTarget.style.background = 'none'}
//           ><X size={18} /></button>
//         </div>

//         {/* body */}
//         <div style={{ flex: 1, overflowY: 'auto', padding: '20px 28px' }}>
//           {localLayout.map((section, sectionIdx) => (
//             <div
//               key={section.key}
//               onDragOver={(e) => e.preventDefault()}
//               onDrop={() => { if (section.fields.length === 0) handleDropOnSectionEnd(sectionIdx); }}
//               style={{ marginBottom: '22px' }}
//             >
//               <div style={{
//                 fontSize: '12px', fontWeight: 700, color: '#099268', textTransform: 'uppercase',
//                 letterSpacing: '0.5px', marginBottom: '10px', paddingBottom: '6px',
//                 borderBottom: '1px solid #e2e8f0'
//               }}>
//                 {section.label}
//               </div>

//               <div
//                 onDragOver={(e) => e.preventDefault()}
//                 onDrop={() => { if (section.fields.length === 0) handleDropOnSectionEnd(sectionIdx); }}
//                 style={{ display: 'flex', flexDirection: 'column', gap: '6px', minHeight: '8px' }}
//               >
//                 {section.fields.map((field, fieldIdx) => {
//                   const isEditingThis = editingLabel &&
//                     editingLabel.sectionIdx === sectionIdx && editingLabel.fieldIdx === fieldIdx;
//                   const isDragging = draggedItem &&
//                     draggedItem.sectionIdx === sectionIdx && draggedItem.fieldIdx === fieldIdx;

//                   return (
//                     <div
//                       key={field.fieldname}
//                       draggable
//                       onDragStart={() => handleDragStart(sectionIdx, fieldIdx)}
//                       onDragOver={(e) => e.preventDefault()}
//                       onDrop={(e) => { e.stopPropagation(); handleDropOnField(sectionIdx, fieldIdx); }}
//                       onDragEnd={() => setDraggedItem(null)}
//                       style={{
//                         display: 'flex', alignItems: 'center', justifyContent: 'space-between',
//                         padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px',
//                         background: isDragging ? '#f0fdf4' : 'white', cursor: 'grab',
//                         opacity: isDragging ? 0.4 : 1, transition: 'background 0.15s'
//                       }}
//                     >
//                       <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
//                         <span style={{ cursor: 'grab', display: 'flex', alignItems: 'center' }}><GripVertical size={14} color="#cbd5e1" /></span>
//                         {isEditingThis ? (
//                           <input
//                             type="text"
//                             value={tempLabel}
//                             onChange={(e) => setTempLabel(e.target.value)}
//                             onBlur={commitLabelEdit}
//                             onKeyDown={(e) => { if (e.key === 'Enter') commitLabelEdit(); }}
//                             autoFocus
//                             style={{
//                               height: '30px', fontSize: '13px', padding: '0 8px', flex: 1,
//                               border: '1.5px solid #099268', borderRadius: '6px', outline: 'none'
//                             }}
//                           />
//                         ) : (
//                           <span style={{ fontSize: '14px', fontWeight: 500, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
//                             {field.label}
//                           </span>
//                         )}
//                         {field.is_custom && (
//                           <span style={{
//                             fontSize: '10px', fontWeight: 700, color: '#099268', background: '#ebfbee',
//                             padding: '2px 6px', borderRadius: '6px', flexShrink: 0
//                           }}>
//                             Custom
//                           </span>
//                         )}
//                       </div>
//                       <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
//                         {!isEditingThis && (
//                           <button type="button" onClick={() => startEditLabel(sectionIdx, fieldIdx, field.label)}
//                             style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', color: '#64748b' }}
//                             title="Rename"><Pencil size={14} /></button>
//                         )}
//                         <button type="button" onClick={() => handleDeleteField(sectionIdx, fieldIdx, field)}
//                           style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', color: '#64748b' }}
//                           title="Remove from sidebar"><Trash2 size={14} /></button>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {/* Add field row */}
//               {addingToSection === section.key ? (
//                 <div style={{ marginTop: '10px', background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
//                   <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
//                     <input type="text" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)}
//                       placeholder="Field label" style={{ height: '36px', fontSize: '13px', padding: '0 10px', border: '1.5px solid #e2e8f0', borderRadius: '8px', outline: 'none' }} />
//                     <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}
//                       style={{ height: '36px', fontSize: '13px', padding: '0 10px', border: '1.5px solid #e2e8f0', borderRadius: '8px', outline: 'none' }}>
//                       <option value="Data">Data (Text)</option>
//                       <option value="Select">Select (Dropdown)</option>
//                       <option value="Check">Check (Checkbox)</option>
//                     </select>
//                   </div>
//                   {newFieldType === "Select" && (
//                     <input type="text" value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)}
//                       placeholder="Option 1, Option 2" style={{ height: '36px', fontSize: '13px', padding: '0 10px', width: '100%', marginBottom: '10px', border: '1.5px solid #e2e8f0', borderRadius: '8px', outline: 'none', boxSizing: 'border-box' }} />
//                   )}
//                   <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
//                     <button type="button" onClick={() => setAddingToSection(null)}
//                       style={{ padding: '6px 14px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer', background: 'white', border: '1px solid #e2e8f0' }}>
//                       Cancel
//                     </button>
//                     <button type="button" onClick={() => handleAddField(sectionIdx)}
//                       style={{ padding: '6px 14px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer', background: '#099268', color: 'white', border: 'none', fontWeight: 600 }}>
//                       Add
//                     </button>
//                   </div>
//                 </div>
//               ) : (
//                 <button type="button" onClick={() => setAddingToSection(section.key)}
//                   style={{
//                     marginTop: '10px', width: '100%', border: '1.5px dashed #cbd5e1', background: 'transparent',
//                     color: '#64748b', padding: '8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer'
//                   }}
//                   onMouseEnter={e => { e.currentTarget.style.borderColor = '#099268'; e.currentTarget.style.color = '#099268'; }}
//                   onMouseLeave={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.color = '#64748b'; }}
//                 >
//                   + Add Field to {section.label}
//                 </button>
//               )}
//             </div>
//           ))}
//         </div>

//         {/* Footer */}
//         <div style={{
//           display: 'flex', justifyContent: 'flex-end', gap: '12px',
//           padding: '16px 28px 22px', borderTop: '1px solid #f1f3f5'
//         }}>
//           <button onClick={onClose} style={{
//             padding: '9px 22px', borderRadius: '8px', border: '1px solid #e2e8f0',
//             background: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: 500
//           }}>
//             Cancel
//           </button>
//           <button onClick={handleSaveAll} disabled={saving} style={{
//             padding: '9px 22px', borderRadius: '8px', border: 'none',
//             background: saving ? '#94a3b8' : '#0f172a', color: 'white',
//             cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600
//           }}>
//             {saving ? 'Saving...' : 'Save Changes'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// const DEFAULT_FIELDS_SET = new Set(
//   INITIAL_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
// );

// const isDefaultField = (fieldname) => DEFAULT_FIELDS_SET.has(fieldname);

// export default function LeadScreen() {
//   const { id } = useParams();
//   const [searchParams] = useSearchParams();
//   const companySchema = searchParams.get("schema");

//   const navigate = useNavigate();
//   const location = useLocation();
//   const [lead, setLead] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [activeTab, setActiveTab] = useState("Details");
//   const [saving, setSaving] = useState(false);
//   const [isDirty, setIsDirty] = useState(false);
//   const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
//   const [form, setForm] = useState(null);
//   // Interactive Customization Mode States
//   const [isCustomizeMode, setIsCustomizeMode] = useState(false);
//   const [customLayout, setCustomLayout] = useState(null);
//   const [draggedField, setDraggedField] = useState(null); // { sectionIdx, fieldIdx }
//   const [editingLabelField, setEditingLabelField] = useState(null); // { sectionIdx, fieldIdx }
//   const [tempLabelValue, setTempLabelValue] = useState("");

//   // Inline Custom Field Addition States
//   const [addingFieldToSection, setAddingFieldToSection] = useState(null); // section key
//   const [newFieldName, setNewFieldName] = useState("");
//   const [newFieldType, setNewFieldType] = useState("Data");
//   const [newFieldOptions, setNewFieldOptions] = useState("");
//   const [activeAdvSearch, setActiveAdvSearch] = useState(null);

//   const [sidebarCustomLayout, setSidebarCustomLayout] = useState(null);


//   const [currencyOptions, setCurrencyOptions] = useState([]);
//   const [currenciesLoading, setCurrenciesLoading] = useState(false);
//   const [currencyIdMap, setCurrencyIdMap] = useState({});
//   const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);
//   const [showAddNoteModal, setShowAddNoteModal] = useState(false);
//   const [showDispositionDropdown, setShowDispositionDropdown] = useState(false);

//   const [collapsed, setCollapsed] = useState({
//     main: false,
//     contact: false,
//     organization: false,
//     address: true,
//     qualification: true,
//     additional: false,
//     sidebarOverview: false,
//     sidebarContact: true,
//     sidebarOrg: true,
//     sidebarQualification: true,
//     sidebarAdditional: true,
//   });

//   // Dropdown options state
//   const [salutationOptions, setSalutationOptions] = useState([]);
//   const [salutationsLoading, setSalutationsLoading] = useState(false);
//   const [genderOptions, setGenderOptions] = useState([]);
//   const [gendersLoading, setGendersLoading] = useState(false);
//   const [sourceOptions, setSourceOptions] = useState([]);
//   const [sourcesLoading, setSourcesLoading] = useState(false);
//   const [showCreateGenderModal, setShowCreateGenderModal] = useState(false);
//   const [showCreateSalutationModal, setShowCreateSalutationModal] = useState(false);
//   const [showCreateSourceModal, setShowCreateSourceModal] = useState(false);

//   // Add these states with your other states
//   const [users, setUsers] = useState([]);
//   const [usersLoading, setUsersLoading] = useState(true);
//   const [showCreateUserModal, setShowCreateUserModal] = useState(false);
//   const [showUserAdvSearch, setShowUserAdvSearch] = useState(false);
//   const [userAdvSearch, setUserAdvSearch] = useState("");
//   const [showAssignColleagueModal, setShowAssignColleagueModal] = useState(false);
//   const [colleagueSearch, setColleagueSearch] = useState("");
//   const [showGenderAdvSearch, setShowGenderAdvSearch] = useState(false);
//   const [genderAdvSearch, setGenderAdvSearch] = useState("");
//   const [showSalutationAdvSearch, setShowSalutationAdvSearch] = useState(false);
//   const [salutationAdvSearch, setSalutationAdvSearch] = useState("");
//   const [showSourceAdvSearch, setShowSourceAdvSearch] = useState(false);
//   const [sourceAdvSearch, setSourceAdvSearch] = useState("");
//   const [salutationIdMap, setSalutationIdMap] = useState({});
//   const [genderIdMap, setGenderIdMap] = useState({});

//   const [territoryOptions, setTerritoryOptions] = useState([]);
//   const [territoriesLoading, setTerritoriesLoading] = useState(false);
//   const [showTerritoryAdvSearch, setShowTerritoryAdvSearch] = useState(false);
//   const [territoryAdvSearch, setTerritoryAdvSearch] = useState("");
//   const [showCreateTerritoryModal, setShowCreateTerritoryModal] = useState(false);
//   const [territoryIdMap, setTerritoryIdMap] = useState({});

//   const [showCustomizeModal, setShowCustomizeModal] = useState(false);
//   const [customFields, setCustomFields] = useState([]);
//   const [propertySetters, setPropertySetters] = useState([]);
//   const [activities, setActivities] = useState([]);
//   const [isUploadingDocument, setIsUploadingDocument] = useState(false);
//   const fileInputRef = useRef(null);
//   const [showActionDropdown, setShowActionDropdown] = useState(false);
//   const [showStatusDropdown, setShowStatusDropdown] = useState(false);
//   const statusDropdownRef = useRef(null);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
//         setShowStatusDropdown(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const [showTeamRoleDropdown, setShowTeamRoleDropdown] = useState(null);
//   const [showConnectionsDropdown, setShowConnectionsDropdown] = useState(false);
//   const connectionsDropdownRef = useRef(null);

//   const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
//   const [marketSegmentIdMap, setMarketSegmentIdMap] = useState({});
//   const [marketSegmentsLoading, setMarketSegmentsLoading] = useState(false);

//   const [countryOptions, setCountryOptions] = useState([]);
//   const [countriesLoading, setCountriesLoading] = useState(false);
//   const [countriesRawData, setCountriesRawData] = useState([]);

//   const [industryOptions, setIndustryOptions] = useState([]);
//   const [industriesLoading, setIndustriesLoading] = useState(false);
//   const [industryIdMap, setIndustryIdMap] = useState({});

//   const [campaignOptions, setCampaignOptions] = useState([]);
//   const [campaignsLoading, setCampaignsLoading] = useState(false);
//   const [campaignIdMap, setCampaignIdMap] = useState({});

//   const [tasks, setTasks] = useState([]);
//   const [tasksLoading, setTasksLoading] = useState(false);
//   const [showAllActivity, setShowAllActivity] = useState(false);
//   const [showNewTaskModal, setShowNewTaskModal] = useState(false);
//   const [showNewEventModal, setShowNewEventModal] = useState(false);
//   const [newEmail, setNewEmail] = useState("");
//   const [showNewEmailBox, setShowNewEmailBox] = useState(false);
//   const [events, setEvents] = useState([]);
//   const [eventsLoading, setEventsLoading] = useState(false);

//   // Google Calendar state
//   const [gcalToken, setGcalToken] = useState(() => localStorage.getItem('gcalToken') || null);
//   const [gcalEvents, setGcalEvents] = useState([]);
//   const [gcalLoading, setGcalLoading] = useState(false);

//   const [notes, setNotes] = useState([]);
//   const [isAddingNote, setIsAddingNote] = useState(false);
//   const [noteInput, setNoteInput] = useState("");
//   const [editingNoteId, setEditingNoteId] = useState(null);

//   const [currentUserEmail, setCurrentUserEmail] = useState("");
//   const [activitiesLoading, setActivitiesLoading] = useState(false);
//   const [attachments, setAttachments] = useState([]);
//   const [attachmentsLoading, setAttachmentsLoading] = useState(false);

//   const [stateOptions, setStateOptions] = useState([]);
//   const [statesLoading, setStatesLoading] = useState(false);
//   const [showCreateStateModal, setShowCreateStateModal] = useState(false);
//   const [showCreateOpportunityModal, setShowCreateOpportunityModal] = useState(false);
//   const [showCreateDropdown, setShowCreateDropdown] = useState(false);
//   const [convertModalData, setConvertModalData] = useState(null);
//   const [opportunityCount, setOpportunityCount] = useState(0);
//   const [quotationCount, setQuotationCount] = useState(0);
//   const [recentOpportunities, setRecentOpportunities] = useState([]);
//   const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
//   const [showCreateMarketSegmentModal, setShowCreateMarketSegmentModal] = useState(false);
//   const [showIndustryModal, setShowIndustryModal] = useState(false);

//   const [showAddToDoModal, setShowAddToDoModal] = useState(false);
//   const [showShareModal, setShowShareModal] = useState(false);
//   const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);
//   const [viewMode, setViewMode] = useState('view'); // 'view' or 'edit'

//   const [showAttachmentsDropdown, setShowAttachmentsDropdown] = useState(false);
//   const attachmentsDropdownRef = useRef(null);

//   const [tags, setTags] = useState([]);
//   const [tagsLoading, setTagsLoading] = useState(false);
//   const [showTagsDropdown, setShowTagsDropdown] = useState(false);
//   const [showAssignedToDropdown, setShowAssignedToDropdown] = useState(false);
//   const [assignedToSearch, setAssignedToSearch] = useState('');
//   const [newTagInput, setNewTagInput] = useState("");
//   const tagsDropdownRef = useRef(null);
//   const notesTagsDropdownRef = useRef(null);
//   const assignedToDropdownRef = useRef(null);
//   const [showSendEmailModal, setShowSendEmailModal] = useState(false);

//   const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
//   const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
//   const [showQualificationInsteadOfContact, setShowQualificationInsteadOfContact] = useState(false);
//   const [showAdditionalInsteadOfOrg, setShowAdditionalInsteadOfOrg] = useState(false);
//   const [activeTopTab, setActiveTopTab] = useState("overview"); // "overview", "organization", "additional"
//   const [activeBottomTab, setActiveBottomTab] = useState("contact"); // "contact", "address", "qualification"

//   const [showFormBuilder, setShowFormBuilder] = useState(false);
//   const [formBuilderMode, setFormBuilderMode] = useState('view'); // 'view', 'edit', 'add'
//   const [editingFieldData, setEditingFieldData] = useState(null);
//   const [formBuilderFields, setFormBuilderFields] = useState([]);
//   const [newFieldData, setNewFieldData] = useState({
//     label: '',
//     fieldname: '',
//     fieldtype: 'Data',
//     options: '',
//     section: 'main_info'
//   });






//   const getUserTimezone = () => {
//     // Get from localStorage if stored
//     const storedTimezone = localStorage.getItem('user_timezone');
//     if (storedTimezone) return storedTimezone;

//     // Fallback to browser timezone
//     return Intl.DateTimeFormat().resolvedOptions().timeZone;
//   };

//   const fetchCurrentUser = async () => {
//     try {
//       const token = localStorage.getItem('access_token');
//       if (!token) return;
//       const base64Url = token.split('.')[1];
//       const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
//       const decoded = JSON.parse(atob(base64));
//       const userEmail = decoded.sub;

//       setCurrentUserEmail(userEmail);
//       localStorage.setItem("user_email", userEmail);

//     } catch (error) {
//       console.error("Failed to get user from token:", error);
//       const storedEmail = localStorage.getItem("user_email");
//       if (storedEmail) setCurrentUserEmail(storedEmail);
//     }
//   };

//   const fetchCurrencyOptions = async () => {
//     setCurrenciesLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/currencies`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         setCurrencyOptions(data.map(c => c.currency_name || c.name));
//         const idMap = {};
//         data.forEach(c => { idMap[c.currency_name || c.name] = c.id; });
//         setCurrencyIdMap(idMap);
//       }
//     } catch (err) { console.error(err); }
//     finally { setCurrenciesLoading(false); }
//   };




//   const fetchOpportunityCount = async () => {
//     if (!id || id === 'new') return;
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/opportunities?lead_id=${id}`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         setOpportunityCount(Array.isArray(data) ? data.length : 0);
//       }
//     } catch (error) {
//       console.error("Failed to fetch opportunity count:", error);
//     }
//   };

//   // REMOVE the sessionStorage.setItem lines from fetchQuotationCount:
//   const fetchQuotationCount = async () => {
//     if (!id || id === 'new') return;
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/quotations?lead_id=${id}`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         setQuotationCount(Array.isArray(data) ? data.length : 0);
//       }
//     } catch (error) {
//       console.error("Failed to fetch quotation count:", error);
//     }
//   };

//   const fetchAttachments = async () => {
//     if (!id || id === 'new') return;
//     setAttachmentsLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/leads/${id}/attachments`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         console.log('Fetched attachments:', data);

//         // Fix the URLs - remove /api prefix if present
//         const fixedAttachments = data.map(att => ({
//           ...att,
//           url: att.url.replace('/api', '') // Remove /api from URL
//         }));

//         setAttachments(fixedAttachments);
//       } else {
//         console.error('Failed to fetch attachments:', response.status);
//         setAttachments([]);
//       }
//     } catch (error) {
//       console.error("Failed to fetch attachments:", error);
//       setAttachments([]);
//     } finally {
//       setAttachmentsLoading(false);
//     }
//   };

//   const fetchTags = async () => {
//     if (!id || id === 'new') return;
//     setTagsLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/leads/${id}/tags`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       if (res.ok) {
//         setTags(await res.json());
//       }
//     } catch (e) {
//       console.error("Failed to fetch tags", e);
//     } finally {
//       setTagsLoading(false);
//     }
//   };

//   const handleAddTag = async () => {
//     const tagName = newTagInput;
//     if (!tagName || !tagName.trim()) return;
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/leads/${id}/tags`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${token}`
//         },
//         body: JSON.stringify({ tag_name: tagName.trim() })
//       });
//       if (res.ok) {
//         const newTag = await res.json();
//         setTags(prev => [...prev, newTag]);
//         setNewTagInput("");
//         fetchActivities();
//       } else {
//         const err = await res.json();
//         alert(err.detail || "Failed to add tag");
//       }
//     } catch (e) {
//       console.error("Failed to add tag", e);
//       alert("Network error while adding tag");
//     }
//   };

//   const handleDeleteTag = async (tagId) => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/leads/${id}/tags/${tagId}`, {
//         method: 'DELETE',
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       if (res.ok) {
//         setTags(prev => prev.filter(t => t.id !== tagId));
//         fetchActivities();
//       }
//     } catch (e) {
//       console.error("Failed to delete tag", e);
//     }
//   };

//   const handleFileUpload = async (event) => {
//     const files = event.target.files;
//     if (!files || files.length === 0) return;

//     const token = localStorage.getItem('access_token');
//     const formData = new FormData();
//     formData.append('file', files[0]);

//     setAttachmentsLoading(true);
//     try {
//       const response = await fetch(`${API_BASE_URL}/leads/${id}/attachments`, {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${token}`
//         },
//         body: formData
//       });

//       if (response.ok) {
//         const newAttachment = await response.json();
//         console.log('Upload response:', newAttachment);

//         // Fix the URL - remove /api prefix
//         const fixedAttachment = {
//           ...newAttachment,
//           url: newAttachment.url.replace('/api', '')
//         };

//         // Add to attachments list
//         setAttachments(prev => [...prev, fixedAttachment]);

//         // Refresh activities
//         fetchActivities();

//         // Add local synthetic activity to display immediately
//         const uploadActivity = {
//           action: 'DOCUMENT_UPLOAD',
//           created_at: new Date().toISOString(),
//           user_email: currentUserEmail || localStorage.getItem('user_email') || 'You',
//           details: files[0].name
//         };
//         setActivities(prev => [uploadActivity, ...prev]);

//         // Clear the file input
//         event.target.value = '';

//         alert('File uploaded successfully!');
//       } else {
//         const error = await response.json();
//         console.error('Upload failed:', error);
//         alert(error.detail || "Upload failed");
//       }
//     } catch (error) {
//       console.error("Upload error:", error);
//       alert("Network error during upload");
//     } finally {
//       setAttachmentsLoading(false);
//     }
//   };

//   const handleDeleteAttachment = async (attachmentId) => {
//     console.log('Deleting attachment with ID:', attachmentId);

//     if (!window.confirm("Are you sure you want to delete this attachment?")) return;

//     try {
//       const token = localStorage.getItem('access_token');

//       // Use the correct endpoint (without lead_id in path for now)
//       const response = await fetch(`${API_BASE_URL}/leads/attachments/${attachmentId}`, {
//         method: 'DELETE',
//         headers: { 'Authorization': `Bearer ${token}` }
//       });

//       console.log('Delete response status:', response.status);

//       if (response.ok) {
//         const result = await response.json();
//         console.log('Delete successful:', result);

//         // Remove the attachment from the list
//         setAttachments(prev => prev.filter(a => a.id !== attachmentId));

//         // Also refresh activities to show delete activity
//         fetchActivities();

//         alert('Attachment deleted successfully');
//       } else {
//         const error = await response.json();
//         console.error('Delete failed:', error);
//         alert(error.detail || "Failed to delete attachment");
//       }
//     } catch (error) {
//       console.error("Delete error:", error);
//       alert("Network error during delete");
//     }
//   };

//   const fetchNotes = async () => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/notes/Lead/${id}`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         setNotes(data);
//       }
//     } catch (e) { console.error("Error fetching notes", e); }
//   };

//   const handleSaveNote = async () => {
//     if (!noteInput.trim()) return;

//     try {
//       const token = localStorage.getItem('access_token');
//       // If editingNoteId exists, we update; otherwise, we create new.
//       const method = editingNoteId ? "PUT" : "POST";
//       const url = editingNoteId
//         ? `${API_BASE_URL}/notes/${editingNoteId}`
//         : `${API_BASE_URL}/notes/Lead/${id}`;

//       const res = await fetch(url, {
//         method,
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`
//         },
//         body: JSON.stringify({ content: noteInput })
//       });

//       if (res.ok) {
//         setNoteInput("");
//         setIsAddingNote(false);
//         setEditingNoteId(null);
//         fetchNotes(); // Refresh the list from backend
//         fetchActivities();  // G—— ADD THIS
//       } else {
//         const errorData = await res.json();
//         alert(`Error: ${errorData.detail || "Failed to save note"}`);
//       }
//     } catch (e) {
//       console.error("Note save error:", e);
//       alert("Network error: Could not save note");
//     }
//   };

//   useEffect(() => {
//     if (form?.country) {
//       fetchStatesForCountry(form.country);
//     }
//   }, [form?.country]);

//   const handleNavigateToState = async () => {
//     if (!form?.stateProvince) {
//       alert("Please select a state first");
//       return;
//     }
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(form.country)}`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         const foundState = data.find(s => (s.state_name || s.name) === form.stateProvince);
//         if (foundState && foundState.id) {
//           saveCurrentState();
//           navigate(`/states/${foundState.id}`);
//         } else {
//           alert("State details not found in database.");
//         }
//       }
//     } catch (err) {
//       console.error("Navigation error", err);
//     }
//   };

//   const startEditNote = (note) => {
//     setEditingNoteId(note.id);
//     setNoteInput(note.content);
//     setShowAddNoteModal(true);
//   };

//   const deleteNote = async (noteId) => {
//     if (!window.confirm("Are you sure you want to delete this note?")) return;

//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
//         method: "DELETE",
//         headers: { 'Authorization': `Bearer ${token}` }
//       });

//       if (res.ok) {
//         setNotes(notes.filter(n => n.id !== noteId));
//         fetchActivities();
//       }
//     } catch (e) {
//       alert("Delete failed");
//     }
//   };

//   // Fetch tasks from backend
//   const fetchTasks = async () => {
//     if (!id || id === 'new') return;
//     setTasksLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         console.log('Tasks fetched:', data);
//         setTasks(data);
//       }
//     } catch (error) {
//       console.error("Failed to fetch tasks:", error);
//     } finally {
//       setTasksLoading(false);
//     }
//   };

//   // Create task in backend
//   const createTask = async (taskData) => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

//       // Always use browser timezone directly, same as createEvent
//       const timezoneToSend = browserTimezone;
//       const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`
//         },
//         body: JSON.stringify({
//           title: taskData.title,
//           description: taskData.description,
//           due_date: taskData.due || null,
//           assigned_to: taskData.assignedTo || null,
//           status: "Pending",
//           timezone: timezoneToSend   // G—— always use browserTimezone directly
//         })
//       });
//       if (response.ok) {
//         const newTask = await response.json();
//         setTasks(prev => [newTask, ...prev]);
//         return true;
//       } else {
//         const error = await response.json();
//         console.error("Failed to create task:", error);
//         alert(error.detail || "Failed to create task");
//         return false;
//       }
//     } catch (error) {
//       console.error("Error creating task:", error);
//       alert("Network error. Please try again.");
//       return false;
//     }
//   };



//   // Update task status
//   const updateTaskStatus = async (taskId, newStatus) => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/tasks/${taskId}status?status=${newStatus}`, {
//         method: 'PATCH',
//         headers: { 'Authorization': `Bearer ${token}` }
//       });

//       if (response.ok) {
//         setTasks(prev => prev.map(task =>
//           task.id === taskId ? { ...task, status: newStatus } : task
//         ));
//         return true;
//       }
//     } catch (error) {
//       console.error("Failed to update task status:", error);
//     }
//     return false;
//   };

//   // Delete task
//   const deleteTask = async (taskId) => {
//     if (!confirm("Are you sure you want to delete this task?")) return false;

//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks/${taskId}`, {
//         method: 'DELETE',
//         headers: { 'Authorization': `Bearer ${token}` }
//       });

//       if (response.ok) {
//         setTasks(prev => prev.filter(task => task.id !== taskId));
//         return true;
//       } else {
//         const error = await response.json();
//         alert(error.detail || "Failed to delete task");
//         return false;
//       }
//     } catch (error) {
//       console.error("Failed to delete task:", error);
//       alert("Network error. Please try again.");
//       return false;
//     }
//   };

//   const handleSendEmail = async ({ to, subject, body }) => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/leads/${id}/send-email`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`
//         },
//         body: JSON.stringify({ to, subject, body })
//       });

//       if (response.ok) {
//         fetchActivities();
//         alert("Email sent successfully!");
//         return true;
//       } else {
//         const error = await response.json();
//         alert(error.detail || "Failed to send email");
//         return false;
//       }
//     } catch (err) {
//       console.error("Error sending email:", err);
//       alert("Network error. Please try again.");
//       return false;
//     }
//   };

//   // G——G—— Google Calendar G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——
//   const fetchGCalEvents = async (token) => {
//     if (!token) return;
//     setGcalLoading(true);
//     try {
//       const now = new Date().toISOString();
//       const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
//       const res = await fetch(
//         `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${now}&timeMax=${future}&singleEvents=true&orderBy=startTime&maxResults=20`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       if (res.ok) {
//         const data = await res.json();
//         setGcalEvents(data.items || []);
//       } else {
//         localStorage.removeItem('gcalToken');
//         setGcalToken(null);
//         setGcalEvents([]);
//       }
//     } catch (e) {
//       console.error("GCal fetch error:", e);
//     } finally {
//       setGcalLoading(false);
//     }
//   };



//   const googleLogin = useGoogleLogin({
//     scope: "https://www.googleapis.com/auth/calendar.events",
//     onSuccess: (tokenResponse) => {
//       const token = tokenResponse.access_token;
//       localStorage.setItem('gcalToken', token);
//       setGcalToken(token);
//       fetchGCalEvents(token);
//     },
//     onError: () => alert("Google sign-in failed. Please try again."),
//   });

//   useEffect(() => {
//     if (gcalToken) fetchGCalEvents(gcalToken);
//   }, [gcalToken]);
//   // G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——G——


//   // Fetch events from backend
//   const fetchEvents = async () => {
//     if (!id || id === 'new') {
//       console.log("No lead ID, skipping fetchEvents");
//       return;
//     }

//     console.log("Fetching events for lead:", id);
//     setEventsLoading(true);

//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/leads/${id}/events`, {
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         }
//       });

//       console.log("Fetch events response status:", response.status);

//       if (response.ok) {
//         const data = await response.json();
//         console.log("Fetched events:", data);
//         setEvents(data);
//       } else {
//         const error = await response.text();
//         console.error("Failed to fetch events:", error);
//       }
//     } catch (error) {
//       console.error("Error fetching events:", error);
//     } finally {
//       setEventsLoading(false);
//     }
//   };

//   // Create event in backend
//   const createEvent = async (eventData) => {
//     console.log("Sending event data:", eventData);

//     try {
//       const token = localStorage.getItem('access_token');

//       // G—— Get the browser's actual timezone
//       const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
//       console.log("Sending with timezone:", browserTimezone); // Should show "Asia/Dubai"

//       const payload = {
//         category: eventData.category || "Event",
//         summary: eventData.summary,
//         date: eventData.date,
//         timezone: browserTimezone, // G—— ADD THIS LINE
//         assigned_to: eventData.assignedTo || null,
//         description: eventData.description || null,
//         attachments: eventData.attachments && eventData.attachments.length > 0 ? eventData.attachments : null,
//         is_public: eventData.isPublic || false
//       };

//       // Remove null/undefined values
//       Object.keys(payload).forEach(key => {
//         if (payload[key] === null || payload[key] === undefined) {
//           delete payload[key];
//         }
//       });

//       console.log("Final payload:", payload);

//       const response = await fetch(`${API_BASE_URL}/leads/${id}/events`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`
//         },
//         body: JSON.stringify(payload)
//       });

//       console.log("Response status:", response.status);

//       if (response.ok) {
//         const newEvent = await response.json();
//         console.log("Created event in CRM:", newEvent);

//         // G—— PUSH TO GOOGLE CALENDAR if token exists
//         const gcalToken = localStorage.getItem('gcalToken');
//         if (gcalToken) {
//           try {
//             console.log("Syncing to Google Calendar with Google Meet...");
//             const gcalResponse = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1', {
//               method: 'POST',
//               headers: {
//                 'Authorization': `Bearer ${gcalToken}`,
//                 'Content-Type': 'application/json'
//               },
//               body: JSON.stringify({
//                 summary: payload.summary,
//                 description: `CRM Lead Event: ${payload.description || ''}\nLead ID: ${id}`,
//                 start: {
//                   dateTime: new Date(payload.date).toISOString(),
//                   timeZone: browserTimezone
//                 },
//                 end: {
//                   dateTime: new Date(new Date(payload.date).getTime() + 3600000).toISOString(),
//                   timeZone: browserTimezone
//                 },
//                 conferenceData: {
//                   createRequest: {
//                     requestId: `crm-${Date.now()}`,
//                     conferenceSolutionKey: { type: 'hangoutsMeet' }
//                   }
//                 }
//               })
//             });

//             if (gcalResponse.ok) {
//               const gcalData = await gcalResponse.json();
//               console.log("Successfully synced to Google Calendar!", gcalData);

//               // If GMeet link was generated, update the CRM event description
//               if (gcalData.hangoutLink) {
//                 console.log("GMeet Link generated:", gcalData.hangoutLink);
//                 // Optionally update the local event state so it shows immediately
//                 newEvent.description = (newEvent.description || '') + `\n\n=——— Google Meet: ${gcalData.hangoutLink}`;
//               }
//             } else {
//               const gcalError = await gcalResponse.json();
//               console.error("Google Calendar sync failed:", gcalError);
//             }
//           } catch (gcalErr) {
//             console.error("Error during Google sync:", gcalErr);
//           }
//         }

//         setEvents(prev => [newEvent, ...prev]);
//         return true;
//       } else {
//         const error = await response.json();
//         console.error("Failed to create event - full error:", error);
//         alert(error.detail || "Failed to create event");
//         return false;
//       }
//     } catch (error) {
//       console.error("Error creating event:", error);
//       alert("Network error. Please try again.");
//       return false;
//     }
//   };

//   // Delete event
//   const deleteEvent = async (eventId) => {
//     if (!confirm("Are you sure you want to delete this event?")) return false;

//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
//         method: 'DELETE',
//         headers: { 'Authorization': `Bearer ${token}` }
//       });

//       if (response.ok) {
//         setEvents(prev => prev.filter(event => event.id !== eventId));
//         return true;
//       }
//     } catch (error) {
//       console.error("Failed to delete event:", error);
//       alert("Failed to delete event");
//     }
//     return false;
//   };

//   // Fetch tasks when lead loads
//   useEffect(() => {
//     if (id && id !== 'new') {
//       fetchOpportunityCount();
//       fetchQuotationCount();
//       fetchTasks();
//       fetchAttachments();
//       fetchEvents();
//     }
//   }, [id]);

//   // Fetch events when lead loads
//   useEffect(() => {
//     if (id && id !== 'new') {
//       fetchEvents();
//     }
//   }, [id]);

//   // Close dropdowns when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (showCreateDropdown) {
//         const dropdownContainer = document.querySelector('.create-dropdown-container');
//         if (dropdownContainer && !dropdownContainer.contains(event.target)) {
//           setShowCreateDropdown(false);
//         }
//       }
//       if (showActionDropdown) {
//         const dropdownContainer = document.querySelector('.action-dropdown-container');
//         if (dropdownContainer && !dropdownContainer.contains(event.target)) {
//           setShowActionDropdown(false);
//         }
//       }
//       if (showDispositionDropdown) {
//         const dropdownContainer = document.querySelector('.disposition-dropdown-container');
//         if (dropdownContainer && !dropdownContainer.contains(event.target)) {
//           setShowDispositionDropdown(false);
//         }
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, [showCreateDropdown, showActionDropdown, showDispositionDropdown]);



//   const handleNavigateToIndustry = () => {
//     const selected = form?.industry;
//     if (selected && industryIdMap[selected]) {
//       saveCurrentState();
//       navigate(`/industries/${industryIdMap[selected]}`);
//     } else {
//       alert("Please select valid industry");
//     }
//   };

//   const handleNavigateToCampaign = () => {
//     const selected = form?.campaignName;
//     if (selected && campaignIdMap[selected]) {
//       navigate(`/campaigns/${campaignIdMap[selected]}`);
//     }
//   };

//   const fetchStatesForCountry = async (countryName) => {
//     if (!countryName) {
//       setStateOptions([]);
//       return;
//     }
//     setStatesLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(countryName)}`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         setStateOptions(data.map(s => s.state_name || s.name));
//       } else {
//         setStateOptions([]);
//       }
//     } catch (err) {
//       console.error("State fetch error", err);
//       setStateOptions([]);
//     } finally {
//       setStatesLoading(false);
//     }
//   };

//   const session_storage_logic = () => {
//     sessionStorage.setItem('returnToLeadScreen', 'true');
//     sessionStorage.setItem('activeTab', activeTab);
//     sessionStorage.setItem('leadFormData', JSON.stringify(form));
//     sessionStorage.setItem('leadId', id);
//   };

//   const fetchCountryOptions = async () => {
//     setCountriesLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/countries`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const rawData = await res.json();
//         const data = Array.isArray(rawData[0]) ? rawData.flat() : rawData;
//         setCountryOptions(data.map(c => c.country_name));
//         setCountriesRawData(data);
//       }
//     } catch (err) { console.error("Country fetch error", err); }
//     finally { setCountriesLoading(false); }
//   };

//   useEffect(() => {
//     if (form?.country && countriesRawData.length > 0) {
//       const selectedCountry = countriesRawData.find(
//         c => c.country_name.toLowerCase() === form.country.toLowerCase()
//       );

//       if (selectedCountry?.date_format && form.countryDateFormat !== selectedCountry.date_format) {
//         setForm(prev => ({ ...prev, countryDateFormat: selectedCountry.date_format }));
//       }
//     }
//   }, [form?.country, countriesRawData]);

//   const handleNavigateToCountry = () => {
//     const selectedCountryName = form?.country;
//     if (!selectedCountryName) {
//       alert("Please select a country first");
//       return;
//     }
//     const foundCountry = countriesRawData.find(
//       c => c.country_name.toLowerCase() === selectedCountryName.toLowerCase()
//     );
//     if (foundCountry && foundCountry.id) {
//       saveCurrentState();
//       navigate(`/countries/${foundCountry.id}`);
//     } else {
//       alert("This country is not registered in the system. Please add it first.");
//     }
//   };

//   const fetchIndustryOptions = async () => {
//     setIndustriesLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/industries`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         // Changed i.name to i.industry_name
//         setIndustryOptions(data.map(i => i.industry_name));
//         const idMap = {};
//         // Changed i.name to i.industry_name
//         data.forEach(i => { idMap[i.industry_name] = i.id; });
//         setIndustryIdMap(idMap);
//       }
//     } catch (err) { console.error("Industry fetch error", err); }
//     finally { setIndustriesLoading(false); }
//   };

//   const fetchCampaignOptions = async () => {
//     setCampaignsLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/campaigns`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         // Changed c.name to c.campaign_name
//         setCampaignOptions(data.map(c => c.campaign_name));
//         const idMap = {};
//         // Changed c.name to c.campaign_name
//         data.forEach(c => { idMap[c.campaign_name] = c.id; });
//         setCampaignIdMap(idMap);
//       }
//     } catch (err) { console.error("Campaign fetch error", err); }
//     finally { setCampaignsLoading(false); }
//   };

//   const saveCurrentState = () => {
//     sessionStorage.setItem('returnToLeadScreen', 'true');
//     sessionStorage.setItem('activeTab', activeTab);
//     sessionStorage.setItem('leadFormData', JSON.stringify(form));
//     sessionStorage.setItem('leadId', id);
//   };

//   const fetchMarketSegmentOptions = async () => {
//     setMarketSegmentsLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/market-segments/details`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         setMarketSegmentOptions(data.map(item => item.name));
//         const idMap = {};
//         data.forEach(item => { idMap[item.name] = item.id; });
//         setMarketSegmentIdMap(idMap);
//       }
//     } catch (err) { console.error(err); }
//     finally { setMarketSegmentsLoading(false); }
//   };


//   useEffect(() => {
//     const newTerritory = sessionStorage.getItem('newTerritoryCreated');
//     if (newTerritory) {
//       handleChange('territory', newTerritory);
//       sessionStorage.removeItem('newTerritoryCreated');
//       fetchTerritoryOptions();
//     }
//   }, [location.pathname]); // This will trigger when returning from territory page



//   useEffect(() => {
//     const handlePopState = (event) => {
//       // If any modal is open, close it and stay on page (don't navigate)
//       if (showNewTaskModal || showNewEventModal || showCreateUserModal ||
//         showCreateGenderModal || showCreateSalutationModal || showCreateSourceModal ||
//         showCreateTerritoryModal || showCreateCountryModal || showCreateCurrencyModal ||
//         showIndustryModal || isConvertModalOpen || showShareModal || showAddToDoModal ||
//         showCreateCustomerModal) {

//         // Close all modals
//         setShowNewTaskModal(false);
//         setShowNewEventModal(false);
//         setShowCreateUserModal(false);
//         setShowCreateGenderModal(false);
//         setShowCreateSalutationModal(false);
//         setShowCreateSourceModal(false);
//         setShowCreateTerritoryModal(false);
//         setShowCreateCountryModal(false);
//         setShowCreateCurrencyModal(false);
//         setShowIndustryModal(false);
//         setIsConvertModalOpen(false);
//         setShowShareModal(false);
//         setShowAddToDoModal(false);
//         setShowCreateCustomerModal(false);

//         // Replace current history to remove the modal state
//         const currentPath = window.location.pathname + window.location.search;
//         window.history.replaceState(null, '', currentPath);

//         // Prevent default back navigation
//         event.preventDefault();
//       }
//     };

//     window.addEventListener('popstate', handlePopState);
//     return () => window.removeEventListener('popstate', handlePopState);
//   }, [showNewTaskModal, showNewEventModal, showCreateUserModal, showCreateGenderModal,
//     showCreateSalutationModal, showCreateSourceModal, showCreateTerritoryModal,
//     showCreateCountryModal, showCreateCurrencyModal, showIndustryModal,
//     isConvertModalOpen, showShareModal, showAddToDoModal, showCreateCustomerModal]);







//   const fetchTerritoryOptions = async () => {
//     setTerritoriesLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/territories`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         const territoryNames = data.map(item => item.territory_name);
//         setTerritoryOptions(territoryNames);

//         // Create mapping from name to ID
//         const idMap = {};
//         data.forEach(item => {
//           idMap[item.territory_name] = item.id;
//         });
//         setTerritoryIdMap(idMap);
//       }
//     } catch (err) { console.error(err); }
//     finally { setTerritoriesLoading(false); }
//   };

//   const handleNavigateToTerritory = () => {
//     const selectedTerritory = form?.territory;
//     if (selectedTerritory && territoryIdMap[selectedTerritory]) {
//       saveCurrentState();
//       navigate(`/territories/${territoryIdMap[selectedTerritory]}`);
//     } else {
//       alert("Please select a valid territory first");
//     }
//   };

//   const handleOpenTerritoryModal = () => {
//     sessionStorage.setItem('leadModalOpen', 'true');
//     sessionStorage.setItem('navigatingFromModal', 'true');
//     sessionStorage.setItem('leadFormData', JSON.stringify(form));
//     sessionStorage.setItem('leadId', id);
//     navigate('/territories/new');
//   };

//   const handleAdvancedTerritorySearch = () => {
//     setShowTerritoryAdvSearch(true);
//     setTerritoryAdvSearch("");
//   };

//   const fetchUsers = async () => {
//     setUsersLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/users`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         if (data.users) {
//           setUsers(data.users);
//         }
//       }
//     } catch (err) {
//       console.error("Failed to fetch users:", err);
//     } finally {
//       setUsersLoading(false);
//     }
//   };

//   // Fetch dropdown options
//   const fetchSalutationOptions = async () => {
//     setSalutationsLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/salutations`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         setSalutationOptions(data.map(item => item.name));

//         // Create mapping from name to ID
//         const idMap = {};
//         data.forEach(item => {
//           idMap[item.name] = item.id;
//         });
//         setSalutationIdMap(idMap);
//       }
//     } catch (err) { console.error(err); }
//     finally { setSalutationsLoading(false); }
//   };

//   const fetchGenderOptions = async () => {
//     setGendersLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/genders/details`, {  // Change to /details endpoint
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         const genderNames = data.map(item => item.name);
//         setGenderOptions(genderNames);

//         // Create mapping from name to ID
//         const idMap = {};
//         data.forEach(item => {
//           idMap[item.name] = item.id;
//         });
//         setGenderIdMap(idMap);
//       }
//     } catch (err) { console.error(err); }
//     finally { setGendersLoading(false); }
//   };


//   const fetchSourceOptions = async () => {
//     setSourcesLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const response = await fetch(`${API_BASE_URL}/sources`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (response.ok) {
//         const data = await response.json();
//         setSourceOptions(data);
//       }
//     } catch (err) { console.error(err); }
//     finally { setSourcesLoading(false); }
//   };

//   const handleNavigateToUser = () => {
//     const selectedUser = users.find(u => u.email === form?.leadOwner);
//     if (selectedUser && selectedUser.id && selectedUser.id > 0) {
//       saveCurrentState(); // Use this instead of manual sessionStorage
//       navigate(`/users/${selectedUser.id}`);
//     } else {
//       alert("Please select a valid user first");
//     }
//   };

//   const handleNavigateToSalutation = () => {
//     const selectedSalutation = form?.salutation;
//     if (selectedSalutation && salutationIdMap[selectedSalutation]) {
//       saveCurrentState();
//       navigate(`/salutations/${salutationIdMap[selectedSalutation]}`);
//     } else {
//       alert("Please select a valid salutation first");
//     }
//   };

//   const handleNavigateToGender = () => {
//     const selectedGender = form?.gender;
//     if (selectedGender && genderIdMap[selectedGender]) {
//       saveCurrentState();
//       navigate(`/genders/${genderIdMap[selectedGender]}`);
//     } else {
//       alert("Please select a valid gender first");
//     }
//   };

//   const handleNavigateToSource = () => {
//     const selectedSource = form?.source;
//     if (selectedSource) {
//       saveCurrentState();
//       navigate(`/sources/${encodeURIComponent(selectedSource)}`);
//     } else {
//       alert("Please select a valid source first");
//     }
//   };

//   const getActiveSidebarLayout = () => {
//     const layout = sidebarCustomLayout || INITIAL_SIDEBAR_LAYOUT;
//     const dbCustomFields = customFields.filter(f => f.doctype === "Lead");

//     const represented = new Set();
//     const updatedLayout = layout.map(sec => {
//       const secFields = sec.fields.map(f => {
//         represented.add(f.fieldname);
//         const foundDb = dbCustomFields.find(db => db.fieldname === f.fieldname);
//         if (foundDb) {
//           return {
//             fieldname: f.fieldname,
//             label: f.label || foundDb.label,
//             is_custom: true,
//             fieldtype: foundDb.fieldtype,
//             options: foundDb.options
//           };
//         }
//         return { ...f, is_custom: isDefaultSidebarField(f.fieldname) ? false : true };
//       });
//       return { ...sec, fields: secFields };
//     });

//     const gapFields = dbCustomFields.filter(f => !represented.has(f.fieldname));
//     if (gapFields.length > 0) {
//       updatedLayout[0].fields = [...updatedLayout[0].fields, ...gapFields.map(f => ({
//         fieldname: f.fieldname, label: f.label, is_custom: true, fieldtype: f.fieldtype, options: f.options
//       }))];
//     }

//     return updatedLayout;
//   };


//   useEffect(() => {
//     const shouldReturn = sessionStorage.getItem('returnToLeadScreen');
//     if (shouldReturn === 'true') {
//       sessionStorage.removeItem('returnToLeadScreen');

//       // Restore active tab
//       const savedTab = sessionStorage.getItem('activeTab');
//       if (savedTab) {
//         setActiveTab(savedTab);
//         sessionStorage.removeItem('activeTab');
//       }

//       // Restore lead form data
//       const savedFormData = sessionStorage.getItem('leadFormData');
//       const savedLeadId = sessionStorage.getItem('leadId');
//       if (savedFormData && savedLeadId === id) {
//         setForm(JSON.parse(savedFormData));
//         sessionStorage.removeItem('leadFormData');
//         sessionStorage.removeItem('leadId');
//       }

//       // Restore task modal
//       const taskModalWasOpen = sessionStorage.getItem('taskModalWasOpen');
//       if (taskModalWasOpen === 'true') {
//         sessionStorage.removeItem('taskModalWasOpen');
//         const savedState = sessionStorage.getItem('taskModalState');
//         if (savedState) {
//           sessionStorage.setItem('restoreTaskModal', savedState);
//           sessionStorage.removeItem('taskModalState');
//         }
//         setShowNewTaskModal(true);
//       }

//       // Restore event modal
//       const eventModalWasOpen = sessionStorage.getItem('eventModalWasOpen');
//       if (eventModalWasOpen === 'true') {
//         sessionStorage.removeItem('eventModalWasOpen');
//         const savedState = sessionStorage.getItem('eventModalState');
//         if (savedState) {
//           sessionStorage.setItem('restoreEventModal', savedState);
//           sessionStorage.removeItem('eventModalState');
//         }
//         setShowNewEventModal(true);
//       }

//       // Restore opportunity modal
//       const opportunityModalWasOpen = sessionStorage.getItem('opportunityModalWasOpen');
//       if (opportunityModalWasOpen === 'true') {
//         sessionStorage.removeItem('opportunityModalWasOpen');
//         setIsConvertModalOpen(true);
//       }

//       // Refetch counts when returning
//       fetchOpportunityCount();
//       fetchQuotationCount();

//       fetchLead();
//       fetchSalutationOptions();
//       fetchGenderOptions();
//       fetchSourceOptions();
//       fetchUsers();
//       fetchTerritoryOptions();
//       fetchMarketSegmentOptions();
//       fetchCountryOptions();
//       fetchIndustryOptions();
//       fetchCampaignOptions();
//       fetchCurrencyOptions();
//     }
//   }, [location?.pathname]);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       const clickedInHeader = tagsDropdownRef.current && tagsDropdownRef.current.contains(event.target);
//       const clickedInNotes = notesTagsDropdownRef.current && notesTagsDropdownRef.current.contains(event.target);
//       if (!clickedInHeader && !clickedInNotes) {
//         setShowTagsDropdown(false);
//       }
//       if (assignedToDropdownRef.current && !assignedToDropdownRef.current.contains(event.target)) {
//         setShowAssignedToDropdown(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (connectionsDropdownRef.current && !connectionsDropdownRef.current.contains(event.target)) {
//         setShowConnectionsDropdown(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   useEffect(() => {
//     fetchLead();
//     fetchSalutationOptions();
//     fetchGenderOptions();
//     fetchSourceOptions();
//     fetchUsers();
//     fetchTerritoryOptions();
//     fetchMarketSegmentOptions();
//     fetchCustomFields();
//     fetchPropertySetters();
//     fetchCustomLayout();
//     fetchCountryOptions();
//     fetchIndustryOptions();
//     fetchCampaignOptions();
//     fetchCurrencyOptions();
//     fetchNotes();
//     fetchCurrentUser();
//     fetchActivities();
//     fetchTags();
//     fetchSidebarLayout();
//   }, [id]);




//   useEffect(() => {
//     if (!showNewTaskModal && !showNewEventModal && !showCreateUserModal &&
//       !showCreateGenderModal && !showCreateSalutationModal && !showCreateSourceModal &&
//       !showCreateTerritoryModal && !showCreateCountryModal && !showCreateCurrencyModal &&
//       !showIndustryModal && !isConvertModalOpen && !showShareModal && !showAddToDoModal &&
//       !showCreateCustomerModal) {

//       // When all modals are closed, replace the current history state
//       // This removes the modal's pushState from history
//       const currentPath = window.location.pathname + window.location.search;
//       window.history.replaceState(null, '', currentPath);
//     }
//   }, [showNewTaskModal, showNewEventModal, showCreateUserModal, showCreateGenderModal,
//     showCreateSalutationModal, showCreateSourceModal, showCreateTerritoryModal,
//     showCreateCountryModal, showCreateCurrencyModal, showIndustryModal,
//     isConvertModalOpen, showShareModal, showAddToDoModal, showCreateCustomerModal]);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (attachmentsDropdownRef.current && !attachmentsDropdownRef.current.contains(event.target)) {
//         setShowAttachmentsDropdown(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);



//   const fetchLead = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const token = localStorage.getItem('access_token');

//       let url = `${API_BASE_URL}/leads/${id}`;
//       if (companySchema) {
//         url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
//       }

//       const res = await fetch(url, {
//         headers: { 'Authorization': token ? `Bearer ${token}` : {} }
//       });
//       if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
//       const raw = await res.json();
//       setLead(raw);

//       // Improved mobile number parsing
//       const parsePhoneString = (rawStr) => {
//         let parsedCode = "+91";
//         let parsedNumber = "";
//         if (!rawStr || typeof rawStr !== 'string') return { code: parsedCode, number: rawStr || "" };
//         let mobileStr = rawStr;
//         mobileStr = mobileStr.replace(/(\+\d{1,4})+/, (match) => {
//           const matches = match.match(/\+(\d{1,4})/g);
//           return matches ? matches[0] : match;
//         });
//         if (mobileStr.startsWith('+')) {
//           if (mobileStr.includes(" ")) {
//             const parts = mobileStr.split(" ");
//             parsedCode = parts[0];
//             parsedNumber = parts.slice(1).join(" ").replace(/[^\d\s]/g, "");
//           } else {
//             if (mobileStr.startsWith('+91')) {
//               parsedCode = '+91';
//               parsedNumber = mobileStr.substring(3).replace(/[^\d\s]/g, '');
//             } else {
//               const match = mobileStr.match(/^\+(\d{1,4})(.*)$/);
//               if (match) {
//                 parsedCode = '+' + match[1];
//                 parsedNumber = match[2].replace(/[^\d\s]/g, '');
//               } else {
//                 parsedNumber = mobileStr.replace(/[^\d\s]/g, '');
//               }
//             }
//           }
//         } else if (mobileStr.includes(" ")) {
//           const parts = mobileStr.split(" ");
//           parsedCode = parts[0];
//           parsedNumber = parts.slice(1).join(" ").replace(/[^\d\s]/g, '');
//         } else {
//           parsedNumber = mobileStr.replace(/[^\d\s]/g, '');
//         }
//         return { code: parsedCode, number: parsedNumber };
//       };

//       const mobileParsed = parsePhoneString(raw.mobile_no);
//       const whatsappParsed = parsePhoneString(raw.whatsapp);
//       const primaryContactParsed = parsePhoneString(raw.custom_fields?.primary_contact_number);

//       setForm({
//         image: raw.image || "",
//         series: raw.series || "",
//         salutation: raw.salutation || "",
//         firstName: raw.first_name || "",
//         middleName: raw.middle_name || "",
//         lastName: raw.last_name || "",
//         gender: raw.gender || "",
//         status: raw.status || "Lead",
//         nextFollowUp: (raw.custom_fields && raw.custom_fields.next_follow_up) || raw.next_follow_up || "",
//         jobTitle: raw.job_title || "",
//         leadOwner: raw.lead_owner || "",
//         assigned_to: raw.assigned_to || "",
//         leadCategory: raw.lead_category || "",
//         leadType: raw.lead_type || "",
//         requestType: raw.request_type || "",
//         source: raw.source || "",
//         email: raw.email || "",
//         phone: raw.phone || "",
//         website: raw.website || "",
//         whatsappCode: whatsappParsed.code,
//         whatsapp: whatsappParsed.number,
//         phoneExt: raw.phone_ext || "",
//         organizationName: raw.organization_name || raw.company || "",
//         company: raw.company || "",
//         annualRevenue: raw.annual_revenue || "",
//         territory: raw.territory || "",
//         noOfEmployees: raw.employee_count || raw.no_of_employees || "1-10",
//         industry: raw.industry || "",
//         fax: raw.fax || "",
//         marketSegment: raw.market_segment || "",
//         currency: raw.currency || "",
//         city: raw.city || "",
//         stateProvince: raw.state_province || "",
//         country: raw.country || "India",
//         qualificationStatus: raw.qualification_status || "Unqualified",
//         qualifiedBy: raw.qualified_by || "",
//         qualifiedOn: raw.qualified_on || "",
//         campaignName: raw.campaign_name || "",
//         printLanguage: raw.print_language || "English",
//         disabled: raw.disabled || false,
//         unsubscribed: raw.unsubscribed || false,
//         blogSubscriber: raw.blog_subscriber || false,
//         custom_fields: raw.custom_fields || {},
//         estimatedValue: raw.custom_fields?.estimated_value || "",
//         date: raw.custom_fields?.date || "",
//         mobileNo: mobileParsed.number,
//         countryCode: raw.country_code || mobileParsed.code,
//         primaryContactNumber: primaryContactParsed.number,
//         primaryContactCode: primaryContactParsed.code,
//         addressLine1: raw.address_line_1 || "",
//         addressLine2: raw.address_line_2 || "",
//         landmark: raw.landmark || "",
//         postalCode: raw.postal_code || "",
//         addressType: raw.address_type || "Office",
//         countryDateFormat: "dd-mm-yyyy",
//         disposition: raw.disposition || "",
//       });
//       setIsDirty(false);
//     } catch(err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchCustomFields = async () => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/custom-fields/Lead`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (res.ok) setCustomFields(await res.json());
//     } catch (e) { console.error("Error fetching custom fields", e); }
//   };

//   const fetchPropertySetters = async () => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/property-setters/Lead`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       if (res.ok) setPropertySetters(await res.json());
//     } catch (e) {
//       console.error(e);
//     }
//   };

//   const fetchActivities = async () => {
//     if (id === 'new') return;
//     setActivitiesLoading(true);
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/activities/Lead/${id}`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         setActivities(data);
//       }
//     } catch (e) {
//       console.error("Error fetching activities", e);
//     } finally {
//       setActivitiesLoading(false);
//     }
//   };

//   const handleCustomChange = (fieldname, value) => {
//     setForm(prev => ({
//       ...prev,
//       custom_fields: { ...prev.custom_fields, [fieldname]: value }
//     }));
//     setIsDirty(true);
//   };

//   const formatIndianNumber = (value) => {
//     if (!value) return '';
//     const numericValue = value.toString().replace(/[^0-9]/g, '');
//     if (!numericValue) return '';
//     return new Intl.NumberFormat('en-IN').format(numericValue);
//   };

//   const getStateFieldLabel = (country) => {
//     return country === "United Arab Emirates" ? "Emirate" : "State/Province";
//   };

//   const handleChange = (field, value) => {
//     setForm(prev => {
//       let updated = { ...prev, [field]: value };

//       // Clean mobile number if it's being updated
//       if (field === "mobileNo" && value) {
//         const valStr = value.toString().trim();
//         if (valStr.startsWith('+')) {
//           if (valStr.includes(" ")) {
//             const parts = valStr.split(" ");
//             updated.countryCode = parts[0];
//             updated.mobileNo = parts.slice(1).join(" ").replace(/[^\d\s]/g, "");
//           } else {
//             if (valStr.startsWith('+91')) {
//               updated.countryCode = '+91';
//               updated.mobileNo = valStr.substring(3).replace(/[^\d\s]/g, "");
//             } else {
//               const match = valStr.match(/^\+(\d{1,4})(.*)$/);
//               if (match) {
//                 updated.countryCode = '+' + match[1];
//                 updated.mobileNo = match[2].replace(/[^\d\s]/g, "");
//               } else {
//                 updated.mobileNo = valStr.replace(/[^\d\s]/g, "");
//               }
//             }
//           }
//         } else {
//           updated.mobileNo = valStr.replace(/[^\d\s]/g, "");
//         }
//       }

//       if (field === "gender" && value) {
//         const valLower = value.toLowerCase();
//         if (valLower === "female") {
//           updated.salutation = "Miss";
//         } else if (valLower === "male") {
//           updated.salutation = "Mr.";
//         }
//       }
//       if (field === "status") {
//         const stages = ["Lead", "Open", "Replied", "Opportunity", "Quotation", "Lost Quotation", "Interested", "Converted", "Do Not Contact"];
//         let visited = updated.custom_fields?.visited_stages;
//         if (!visited) {
//           // If no history, assume they reached prev.status legally
//           const prevIdx = stages.findIndex(s => s.toLowerCase() === (prev.status || "").toLowerCase());
//           visited = prevIdx >= 0 ? stages.slice(0, prevIdx + 1) : ["Lead"];
//         }
//         if (!visited.includes(value)) {
//           visited = [...visited, value];
//         }
//         updated.custom_fields = { ...(updated.custom_fields || {}), visited_stages: visited };
//       }

//       return updated;
//     });
//     setIsDirty(true);
//   };


//   const handleSave = async () => {
//     setSaving(true);
//     let changedFields = [];
//     if (lead) {
//       if ((form.firstName || "") !== (lead.first_name || "") || (form.lastName || "") !== (lead.last_name || "")) changedFields.push('name');
//       if ((form.jobTitle || "") !== (lead.job_title || "")) changedFields.push('job title');
//       const formStatus = form.status || "Lead";
//       const leadStatus = lead.status || "Lead";
//       if (formStatus.toLowerCase() !== leadStatus.toLowerCase()) changedFields.push('status');

//       if ((form.email || "") !== (lead.email || "")) changedFields.push('email');

//       const formMobileStr = form.mobileNo ? (form.countryCode || "") + form.mobileNo : "";
//       const formMobileDigits = formMobileStr.replace(/\D/g, '');
//       const leadMobileDigits = (lead.mobile_no || "").replace(/\D/g, '');

//       if ((form.phone || "") !== (lead.phone || "") || formMobileDigits !== leadMobileDigits) changedFields.push('phone');
//       if ((form.organizationName || "") !== (lead.organization_name || "")) changedFields.push('organization');
//       if ((form.leadOwner || "") !== (lead.lead_owner || "")) changedFields.push('lead owner');
//     }

//     try {
//       const leadData = {
//         series: form.series,
//         salutation: form.salutation,
//         first_name: form.firstName,
//         middle_name: form.middleName || null,
//         last_name: form.lastName || null,
//         gender: form.gender,
//         status: form.status,
//         job_title: form.jobTitle,
//         lead_owner: form.leadOwner,
//         assigned_to: form.assigned_to || null,
//         lead_category: form.leadCategory || null,
//         request_type: form.requestType,
//         source: form.source,
//         email: form.email || null,
//         phone: form.phone || null,
//         website: form.website || null,
//         whatsapp: form.whatsapp ? (form.whatsappCode || "+91") + " " + form.whatsapp : null,
//         whatsapp_code: form.whatsappCode || null,
//         phone_ext: form.phoneExt || null,
//         currency: form.currency || null,
//         organization_name: form.organizationName,
//         company: form.company || null,
//         annual_revenue: form.annualRevenue || null,
//         territory: form.territory || null,
//         employee_count: form.noOfEmployees,
//         industry: form.industry || null,
//         fax: form.fax || null,
//         market_segment: form.marketSegment || null,
//         city: form.city || null,
//         state_province: form.stateProvince || null,
//         country: form.country,
//         qualification_status: form.qualificationStatus,
//         qualified_by: form.qualifiedBy || null,
//         qualified_on: form.qualifiedOn || null,
//         campaign_name: form.campaignName || null,
//         print_language: form.printLanguage,
//         disabled: form.disabled,
//         unsubscribed: form.unsubscribed,
//         blog_subscriber: form.blogSubscriber,
//         image: form.image || null,
//         custom_fields: {
//           ...form.custom_fields,
//           estimated_value: form.estimatedValue ? parseFloat(form.estimatedValue) : null,
//           next_follow_up: form.nextFollowUp || null,
//           date: form.date || null,
//           primary_contact_number: form.primaryContactNumber
//             ? (form.primaryContactCode || "+91") + " " + form.primaryContactNumber
//             : null,
//           primary_contact_code: form.primaryContactCode || null,
//         },

//         mobile_no: form.mobileNo
//           ? (form.countryCode || "") + " " + form.mobileNo
//           : null,
//         country_code: form.countryCode || null,

//         address_line_1: form.addressLine1 || null,
//         address_line_2: form.addressLine2 || null,
//         landmark: form.landmark || null,
//         postal_code: form.postalCode || null,
//         address_type: form.addressType || "Office",
//         disposition: form.disposition || null,
//       };

//       const token = localStorage.getItem('access_token');

//       let url = `${API_BASE_URL}/leads/${id}`;
//       if (companySchema) {
//         url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
//       }

//       const res = await fetch(url, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           'Authorization': token ? `Bearer ${token}` : {}
//         },
//         body: JSON.stringify(leadData),
//       });

//       if (!res.ok) {
//         const err = await res.json();
//         throw new Error(err.detail || "Failed to save");
//       }

//       // Fetch updated lead data
//       await fetchLead();
//       setIsDirty(false);

//       // Add local synthetic activity to display immediately
//       const updateDetails = changedFields.length > 0 ? changedFields.join(', ') : 'details';
//       const updateActivity = {
//         action: 'UPDATE',
//         created_at: new Date().toISOString(),
//         user_email: currentUserEmail || localStorage.getItem('user_email') || 'You',
//         details: updateDetails
//       };
//       setActivities(prev => [updateActivity, ...prev]);


//       // Switch back to view mode after successful save
//       setViewMode('view');

//     } catch (err) {
//       alert("Save failed: " + err.message);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const SIDEBAR_FIELD_CONFIG = {
//     leadOwner: { options: users.map(u => u.email) },
//     status: { options: STATUS_OPTIONS },
//     leadCategory: { options: LEAD_CATEGORY_OPTIONS },
//     source: { options: sourceOptions },
//     salutation: { options: salutationOptions },
//     gender: { options: genderOptions },
//     stateProvince: { options: stateOptions },
//     country: { options: countryOptions },
//     addressType: { options: ["Office", "Home", "Business", "Other"] },
//     noOfEmployees: { options: EMPLOYEE_COUNT_OPTIONS },
//     industry: { options: industryOptions },
//     marketSegment: { options: ["Lower Income", "Middle Income", "Upper Income"] },
//     currency: { options: TOP_CURRENCIES },
//     qualificationStatus: { options: QUALIFICATION_OPTIONS },
//     qualifiedOn: { type: "date" },
//     requestType: { options: REQUEST_TYPE_OPTIONS.filter(Boolean) },
//     campaignName: { options: campaignOptions },
//     territory: { options: territoryOptions },
//     annualRevenue: { transform: formatIndianNumber },
//     disabled: { boolField: true },
//     unsubscribed: { boolField: true },
//     blogSubscriber: { boolField: true },
//   };

//   const fetchSidebarLayout = async () => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/custom-fields/Lead_sidebar_layout`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         const layoutRecord = data.find(f => f.fieldname === "lead_sidebar_layout");
//         if (layoutRecord && layoutRecord.options) {
//           try {
//             const parsed = JSON.parse(layoutRecord.options);
//             if (Array.isArray(parsed) && parsed.length > 0) {
//               setSidebarCustomLayout(parsed);
//               return;
//             }
//           } catch (e) { console.error("Failed to parse sidebar layout JSON", e); }
//         }
//       }
//       setSidebarCustomLayout(null);
//     } catch (e) { console.error("Failed to fetch sidebar layout", e); }
//   };

//   const saveSidebarLayout = async (layoutToSave) => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const checkRes = await fetch(`${API_BASE_URL}/custom-fields/Lead_sidebar_layout`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       let existingRecord = null;
//       if (checkRes.ok) {
//         const data = await checkRes.json();
//         existingRecord = data.find(f => f.fieldname === "lead_sidebar_layout");
//       }

//       const payload = {
//         doctype: "Lead_sidebar_layout",
//         section: "Layout",
//         label: "Lead Sidebar Layout",
//         fieldname: "lead_sidebar_layout",
//         fieldtype: "Text",
//         options: JSON.stringify(layoutToSave)
//       };

//       let res;
//       if (existingRecord && existingRecord.id) {
//         res = await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
//           body: JSON.stringify(payload)
//         });
//       } else {
//         res = await fetch(`${API_BASE_URL}/custom-fields`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
//           body: JSON.stringify(payload)
//         });
//       }

//       if (res.ok) {
//         setSidebarCustomLayout(layoutToSave);
//         return true;
//       }
//       console.error("Failed to persist sidebar layout");
//       return false;
//     } catch (e) {
//       console.error("Error saving sidebar layout", e);
//       return false;
//     }
//   };



//   const handleConvertToOpportunity = () => {
//     window.history.pushState({ modal: 'opportunity' }, '');
//     // Save current lead data to session storage for restoration
//     sessionStorage.setItem('leadModalFormData', JSON.stringify(form));
//     sessionStorage.setItem('leadModalOpen', 'true');
//     sessionStorage.setItem('navigatingFromModal', 'true');

//     const partyName = form?.organizationName || fullName || form?.firstName;

//     // Prepare the data for the opportunity modal
//     const opportunityData = {
//       title: "",
//       party: partyName,  // This should be the lead's name
//       leadName: partyName,
//       party_id: id,  // Store the lead ID
//       company: form?.organizationName || form?.company,  // This will use organizationName
//       source: form?.source,
//       leadSource: form?.source,
//       opportunityOwner: form?.leadOwner,
//       assignedTo: "",
//       assigned_to: "",
//       tags: "",
//       lead_id: id,
//       industry: form?.industry,
//       marketSegment: form?.marketSegment,  // Make sure this is correctly mapped
//       territory: form?.territory,
//       country: form?.country,
//       stateProvince: form?.stateProvince,
//       city: form?.city,
//       website: form?.website,
//       annualRevenue: form?.annualRevenue,
//       noOfEmployees: form?.noOfEmployees,
//       currency: form?.currency, // Pass the Lead's currency
//       jobTitle: form?.jobTitle, // Pass the Lead's Job Title
//       opportunity_from: "Lead",
//       status: "Open",
//       probability: 50,
//       email: form?.email,
//       contactEmail: form?.email,
//       contactPhone: form?.mobileNo,
//       contactPhoneCode: form?.countryCode,
//       primaryContactNumber: form?.primaryContactNumber,
//       primaryContactCode: form?.primaryContactCode,
//       whatsapp: form?.whatsapp,
//       whatsappCode: form?.whatsappCode,
//       alternativeNumber: form?.phone,
//       phoneExt: form?.phoneExt,
//       contactPerson: fullName || form?.firstName || "",
//       // Add these for better mapping
//       market_segment: form?.marketSegment,  // Alternative field name
//       organization_name: form?.organizationName,  // For company fallback
//       // Address fields from Lead
//       addressLine1: form?.addressLine1,
//       addressLine2: form?.addressLine2,
//       addressType: form?.addressType || "Office",
//       city: form?.city,
//       stateProvince: form?.stateProvince,
//       country: form?.country,
//       postalCode: form?.postalCode,
//     };

//     console.log("Converting lead with data:", opportunityData);

//     // Clear any stale opportunity form data from previous drafts
//     // to ensure the new opportunity starts fresh with this Lead's data.
//     sessionStorage.removeItem('oppFormData');
//     sessionStorage.removeItem('oppItemsData');
//     sessionStorage.removeItem('oppAddressesData');
//     navigate('/opportunities/new', { state: { initialData: opportunityData } });
//   };

//   useEffect(() => {
//     if (activeTab === 'Activities') {
//       fetchActivities();
//     }
//   }, [activeTab]);

//   const toggleSection = (key) => {
//     setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));
//   };

//   const createdTime = lead?.created_at ? timeAgo(lead.created_at) : '';
//   const updatedTime = lead?.updated_at ? timeAgo(lead.updated_at) : '';
//   const userEmail = currentUserEmail || localStorage.getItem("user_email") || "Loading...";

//   const fullName = form ? [form.salutation, form.firstName, form.middleName, form.lastName].filter(Boolean).join(' ') : '';
//   const initials = form ? ((form.firstName?.[0] || '') + (form.lastName?.[0] || '')).toUpperCase() : '?';


//   const fetchCustomLayout = async () => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const res = await fetch(`${API_BASE_URL}/custom-fields/Lead_form_layout`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       if (res.ok) {
//         const data = await res.json();
//         const layoutRecord = data.find(f => f.fieldname === "lead_form_layout");
//         if (layoutRecord && layoutRecord.options) {
//           try {
//             const parsed = JSON.parse(layoutRecord.options);
//             if (Array.isArray(parsed) && parsed.length > 0) {
//               // Ensure Next Follow-Up is present in custom layouts
//               const mainInfoSection = parsed.find(s => s.key === 'main_info');
//               if (mainInfoSection && !mainInfoSection.fields.some(f => f.fieldname === 'nextFollowUp')) {
//                 const sourceIndex = mainInfoSection.fields.findIndex(f => f.fieldname === 'source');
//                 const insertIndex = sourceIndex !== -1 ? sourceIndex + 1 : mainInfoSection.fields.length;
//                 mainInfoSection.fields.splice(insertIndex, 0, { fieldname: 'nextFollowUp', label: 'Next Follow-Up' });
//               }
//               setCustomLayout(parsed);
//               return;
//             }
//           } catch (e) {
//             console.error("Failed to parse saved layout options JSON", e);
//           }
//         }
//       }
//       setCustomLayout(null);
//     } catch (e) {
//       console.error("Failed to fetch custom layout", e);
//     }
//   };

//   const saveCustomLayout = async (layoutToSave) => {
//     try {
//       const token = localStorage.getItem('access_token');
//       const checkRes = await fetch(`${API_BASE_URL}/custom-fields/Lead_form_layout`, {
//         headers: { 'Authorization': `Bearer ${token}` }
//       });
//       let existingRecord = null;
//       if (checkRes.ok) {
//         const data = await checkRes.json();
//         existingRecord = data.find(f => f.fieldname === "lead_form_layout");
//       }

//       const payload = {
//         doctype: "Lead_form_layout",
//         section: "Layout",
//         label: "Lead Form Layout",
//         fieldname: "lead_form_layout",
//         fieldtype: "Text",
//         options: JSON.stringify(layoutToSave)
//       };

//       let res;
//       if (existingRecord && existingRecord.id) {
//         res = await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${token}`
//           },
//           body: JSON.stringify(payload)
//         });
//       } else {
//         res = await fetch(`${API_BASE_URL}/custom-fields`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${token}`
//           },
//           body: JSON.stringify(payload)
//         });
//       }

//       if (res.ok) {
//         setCustomLayout(layoutToSave);
//       } else {
//         console.error("Failed to persist custom layout to database");
//       }
//     } catch (e) {
//       console.error("Error saving custom layout", e);
//     }
//   };

//   const getActiveLayout = () => {
//     return mergeMetadata(INITIAL_LAYOUT, customFields, propertySetters);
//   };



//   const handleDragStart = (e, sectionIdx, fieldIdx) => {
//     setDraggedField({ sectionIdx, fieldIdx });
//     if (e.dataTransfer) {
//       e.dataTransfer.effectAllowed = "move";
//       e.dataTransfer.setData("text/plain", "");
//     }
//   };

//   const handleDragOver = (e, sectionIdx, fieldIdx) => {
//     e.preventDefault();
//     e.stopPropagation();
//   };

//   const handleDropOnSection = async (e, targetSectionIdx) => {
//     e.preventDefault();
//     e.stopPropagation();
//     if (!draggedField) return;

//     const sourceSecIdx = draggedField.sectionIdx;
//     const sourceFldIdx = draggedField.fieldIdx;

//     const layout = JSON.parse(JSON.stringify(getActiveLayout()));

//     if (sourceSecIdx === targetSectionIdx) {
//       // Reordering to the end of the same section
//       const fields = [...layout[sourceSecIdx].fields];
//       const [movedField] = fields.splice(sourceFldIdx, 1);
//       fields.push(movedField);
//       layout[sourceSecIdx].fields = fields;
//     } else {
//       // Moving to the end of another section
//       const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
//       layout[targetSectionIdx].fields.push(movedField);
//     }

//     setDraggedField(null);
//     await saveCustomLayout(layout);
//   };

//   const handleDrop = async (e, targetSectionIdx, targetFieldIdx) => {
//     e.preventDefault();
//     e.stopPropagation();
//     if (!draggedField) return;

//     const sourceSecIdx = draggedField.sectionIdx;
//     const sourceFldIdx = draggedField.fieldIdx;

//     const layout = JSON.parse(JSON.stringify(getActiveLayout()));

//     if (sourceSecIdx === targetSectionIdx) {
//       // Reordering within the same section
//       const fields = [...layout[sourceSecIdx].fields];
//       const [movedField] = fields.splice(sourceFldIdx, 1);
//       fields.splice(targetFieldIdx, 0, movedField);
//       layout[sourceSecIdx].fields = fields;
//     } else {
//       // Moving from one section to another
//       const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
//       layout[targetSectionIdx].fields.splice(targetFieldIdx, 0, movedField);
//     }

//     setDraggedField(null);
//     await saveCustomLayout(layout);
//   };

//   const startEditingLabel = (sectionIdx, fieldIdx, currentLabel) => {
//     setEditingLabelField({ sectionIdx, fieldIdx });
//     setTempLabelValue(currentLabel);
//   };

//   const saveLabelEdit = async () => {
//     if (!editingLabelField || !tempLabelValue.trim()) {
//       setEditingLabelField(null);
//       return;
//     }

//     const { sectionIdx, fieldIdx } = editingLabelField;
//     const layout = JSON.parse(JSON.stringify(getActiveLayout()));
//     layout[sectionIdx].fields[fieldIdx].label = tempLabelValue.trim();

//     setEditingLabelField(null);
//     await saveCustomLayout(layout);
//   };

//   const renderCustomField = (cf) => {
//     const value = form.custom_fields?.[cf.fieldname] || "";
//     const setValue = (v) => handleCustomChange(cf.fieldname, v);

//     if (cf.fieldtype === "Select") {
//       return (
//         <div className="form-group" key={cf.fieldname}>
//           <div className="field-label">{cf.label}</div>
//           <select className="field-select" value={value} onChange={e => setValue(e.target.value)}>
//             <option value="">Select...</option>
//             {(cf.options || "").split("\n").filter(Boolean).map(opt => (
//               <option key={opt.trim()}>{opt.trim()}</option>
//             ))}
//           </select>
//         </div>
//       );
//     }
//     if (cf.fieldtype === "Check") {
//       return (
//         <div className="form-group" key={cf.fieldname} style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
//           <label className="field-checkbox-row" style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
//             <input type="checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#099268" }} />
//             {cf.label}
//           </label>
//         </div>
//       );
//     }
//     if (cf.fieldtype === "Date") {
//       return (
//         <div className="form-group" key={cf.fieldname}>
//           <div className="field-label">{cf.label}</div>
//           <input type="date" className="field-input" value={value} onChange={e => setValue(e.target.value)} />
//         </div>
//       );
//     }
//     if (cf.fieldtype === "Text") {
//       return (
//         <div className="form-group" key={cf.fieldname}>
//           <div className="field-label">{cf.label}</div>
//           <textarea className="field-input" value={value} onChange={e => setValue(e.target.value)} rows={3}
//             style={{ padding: "10px 18px", border: "1.5px solid #dee2e6", borderRadius: 12, fontSize: 16, fontFamily: "Inter, sans-serif", outline: "none", resize: "vertical" }} />
//         </div>
//       );
//     }
//     return (
//       <div className="form-group" key={cf.fieldname}>
//         <div className="field-label">{cf.label}</div>
//         <input
//           className="field-input"
//           type={cf.fieldtype === "Int" || cf.fieldtype === "Float" ? "number" : "text"}
//           value={value}
//           onChange={e => setValue(e.target.value)}
//           placeholder={cf.label}
//         />
//       </div>
//     );
//   };

//   const renderDefaultField = (fieldname, label) => {
//     switch (fieldname) {
//       case 'salutation':
//         return (
//           <div className="form-group" key="salutation">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={salutationOptions}
//               value={form.salutation}
//               onChange={(val) => handleChange('salutation', val)}
//               placeholder="Select salutation..."
//               entityName="Salutation"
//               onCreateNew={() => {
//                 window.history.pushState({ modal: 'salutation' }, '');
//                 setShowCreateSalutationModal(true);
//               }}
//               onAdvancedSearch={() => setActiveAdvSearch("salutation")}
//               onNavigateToDetail={handleNavigateToSalutation}
//               canNavigate={true}
//               loading={salutationsLoading}
//             />
//           </div>
//         );
//       case 'firstName':
//         return (
//           <div className="form-group" key="firstName">
//             <div className="field-label">{label} <span className="required-star">*</span></div>
//             <input className="field-input" value={form.firstName} onChange={e => handleChange('firstName', e.target.value)} />
//           </div>
//         );
//       case 'middleName':
//         return (
//           <div className="form-group" key="middleName">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.middleName} onChange={e => handleChange('middleName', e.target.value)} />
//           </div>
//         );
//       case 'lastName':
//         return (
//           <div className="form-group" key="lastName">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.lastName} onChange={e => handleChange('lastName', e.target.value)} />
//           </div>
//         );
//       case 'leadOwner':
//         return (
//           <div className="form-group" key="leadOwner">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={users.map(u => u.email)}
//               value={form.leadOwner}
//               onChange={(val) => handleChange('leadOwner', val)}
//               placeholder="Select lead owner..."
//               entityName="User"
//               onCreateNew={() => {
//                 setShowCreateUserModal(true);
//                 window.history.pushState({ modal: 'user' }, '');
//               }}
//               onAdvancedSearch={() => setActiveAdvSearch("leadOwner")}
//               onNavigateToDetail={handleNavigateToUser}
//               canNavigate={true}
//               loading={usersLoading}
//             />
//           </div>
//         );
//       case 'leadCategory':
//         return (
//           <div className="form-group" key="leadCategory">
//             <div className="field-label">{label}</div>
//             <select
//               className="field-select"
//               value={form.leadCategory || ""}
//               onChange={e => handleChange('leadCategory', e.target.value)}
//             >
//               <option value="">Select Lead Category</option>
//               {LEAD_CATEGORY_OPTIONS.map(opt => (
//                 <option key={opt} value={opt}>{opt}</option>
//               ))}
//             </select>
//           </div>
//         );
//       case 'jobTitle':
//         return (
//           <div className="form-group" key="jobTitle">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.jobTitle} onChange={e => handleChange('jobTitle', e.target.value)} />
//           </div>
//         );
//       case 'status':
//         return (
//           <div className="form-group" key="status">
//             <div className="field-label">{label} <span className="required-star">*</span></div>
//             <select className="field-select" value={form.status} onChange={e => handleChange('status', e.target.value)}>
//               {STATUS_OPTIONS.map(o => <option key={o}>{o}</option>)}
//             </select>
//           </div>
//         );
//       case 'gender':
//         return (
//           <div className="form-group" key="gender">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={genderOptions}
//               value={form.gender}
//               onChange={(val) => handleChange('gender', val)}
//               placeholder="Select gender..."
//               entityName="Gender"
//               onCreateNew={() => {
//                 window.history.pushState({ modal: 'gender' }, '');
//                 setShowCreateGenderModal(true);
//               }}
//               onAdvancedSearch={() => setActiveAdvSearch("gender")}
//               onNavigateToDetail={handleNavigateToGender}
//               canNavigate={true}
//               loading={gendersLoading}
//             />
//           </div>
//         );
//       case 'source':
//         return (
//           <div className="form-group" key="source">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={sourceOptions}
//               value={form.source}
//               onChange={(val) => handleChange('source', val)}
//               placeholder="Select source..."
//               entityName="Source"
//               onCreateNew={() => {
//                 window.history.pushState({ modal: 'source' }, '');
//                 setShowCreateSourceModal(true);
//               }}
//               onAdvancedSearch={() => setActiveAdvSearch("source")}
//               onNavigateToDetail={handleNavigateToSource}
//               canNavigate={true}
//               loading={sourcesLoading}
//             />
//           </div>
//         );
//       case 'requestType':
//         return (
//           <div className="form-group" key="requestType">
//             <div className="field-label">{label}</div>
//             <select className="field-select" value={form.requestType} onChange={e => handleChange('requestType', e.target.value)}>
//               {REQUEST_TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
//             </select>
//           </div>
//         );
//       case 'email':
//         return (
//           <div className="form-group" key="email">
//             <div className="field-label">{label}</div>
//             <input className="field-input" type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} />
//           </div>
//         );
//       case 'mobileNo':
//         return (
//           <div className="form-group" key="mobileNo">
//             <div className="field-label">{label}</div>
//             <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
//               <SearchableCountryCodeDropdown
//                 options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
//                 value={form.countryCode || "+91"}
//                 onChange={(val) => handleChange("countryCode", val)}
//               />
//               <input
//                 className="field-input"
//                 type="tel"
//                 value={form.mobileNo || ""}
//                 onChange={(e) => {
//                   const val = e.target.value.replace(/\D/g, "");
//                   if (val.length <= 15) {
//                     handleChange("mobileNo", val);
//                   }
//                 }}
//                 placeholder=""
//                 style={{
//                   flex: 1,
//                   height: "40px",
//                   borderRadius: "0 8px 8px 0",
//                   borderLeft: "1px solid #e2e6ea"
//                 }}
//               />
//             </div>
//           </div>
//         );
//       case 'primaryContactNumber':
//         return (
//           <div className="form-group" key="primaryContactNumber">
//             <div className="field-label">{label}</div>
//             <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
//               <SearchableCountryCodeDropdown
//                 options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
//                 value={form.primaryContactCode || "+91"}
//                 onChange={(val) => handleChange("primaryContactCode", val)}
//               />
//               <input
//                 className="field-input"
//                 type="tel"
//                 value={form.primaryContactNumber || ""}
//                 onChange={(e) => {
//                   const val = e.target.value.replace(/\D/g, "");
//                   if (val.length <= 15) {
//                     handleChange("primaryContactNumber", val);
//                   }
//                 }}
//                 placeholder=""
//                 style={{
//                   flex: 1,
//                   height: "40px",
//                   borderRadius: "0 8px 8px 0",
//                   borderLeft: "1px solid #e2e6ea"
//                 }}
//               />
//             </div>
//           </div>
//         );
//       case 'phone':
//         return (
//           <div className="form-group" key="phone">
//             <div className="field-label">{label}</div>
//             <input
//               className="field-input"
//               value={form.phone || ""}
//               onChange={(e) => {
//                 console.log("Phone input changed:", e.target.value);
//                 handleChange('phone', e.target.value);
//               }}
//               onFocus={() => console.log("Phone field focused")}
//             />
//           </div>
//         );
//       case 'website':
//         return (
//           <div className="form-group" key="website">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.website} onChange={e => handleChange('website', e.target.value)} />
//           </div>
//         );
//       case 'whatsapp':
//         return (
//           <div className="form-group" key="whatsapp">
//             <div className="field-label">{label}</div>
//             <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
//               <SearchableCountryCodeDropdown
//                 options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
//                 value={form.whatsappCode || "+91"}
//                 onChange={(val) => handleChange("whatsappCode", val)}
//               />
//               <input
//                 className="field-input"
//                 type="tel"
//                 value={form.whatsapp || ""}
//                 onChange={(e) => {
//                   const val = e.target.value.replace(/\D/g, "");
//                   handleChange("whatsapp", val);
//                 }}
//                 style={{
//                   flex: 1,
//                   height: "40px",
//                   borderRadius: "0 8px 8px 0",
//                   borderLeft: "none"
//                 }}
//               />
//             </div>
//           </div>
//         );
//       case 'phoneExt':
//         return (
//           <div className="form-group" key="phoneExt">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.phoneExt} onChange={e => handleChange('phoneExt', e.target.value)} />
//           </div>
//         );
//       case 'organizationName':
//         return (
//           <div className="form-group" key="organizationName">
//             <div className="field-label">{label} <span className="required-star">*</span></div>
//             <input className="field-input" value={form.organizationName} onChange={e => handleChange('organizationName', e.target.value)} />
//           </div>
//         );
//       case 'annualRevenue':
//         return (
//           <div className="form-group" key="annualRevenue">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.annualRevenue} onChange={e => handleChange('annualRevenue', formatIndianNumber(e.target.value))} />
//           </div>
//         );
//       case 'territory':
//         return (
//           <div className="form-group" key="territory">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={territoryOptions}
//               value={form.territory}
//               onChange={(val) => handleChange('territory', val)}
//               placeholder="Select territory..."
//               entityName="Territory"
//               onCreateNew={() => {
//                 window.history.pushState({ modal: 'territory' }, '');
//                 setShowCreateTerritoryModal(true);
//               }}
//               onAdvancedSearch={() => setActiveAdvSearch("territory")}
//               onNavigateToDetail={handleNavigateToTerritory}
//               canNavigate={true}
//               loading={territoriesLoading}
//             />
//           </div>
//         );
//       case 'noOfEmployees':
//         return (
//           <div className="form-group" key="noOfEmployees">
//             <div className="field-label">{label}</div>
//             <select className="field-select" value={form.noOfEmployees} onChange={e => handleChange('noOfEmployees', e.target.value)}>
//               {EMPLOYEE_COUNT_OPTIONS.map(o => <option key={o}>{o}</option>)}
//             </select>
//           </div>
//         );
//       case 'industry':
//         return (
//           <div className="form-group" key="industry">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={industryOptions}
//               value={form.industry}
//               onChange={(val) => handleChange('industry', val)}
//               placeholder="Select industry..."
//               entityName="Industry"
//               loading={industriesLoading}
//               onCreateNew={() => {
//                 window.history.pushState({ modal: 'industry' }, '');
//                 setShowIndustryModal(true);  // Change from setShowCreateIndustryModal
//               }}
//               onAdvancedSearch={() => setActiveAdvSearch("industry")}
//               onNavigateToDetail={handleNavigateToIndustry}
//               canNavigate={true}
//             />
//           </div>
//         );
//       case "currency":
//         const topCurrencyOptions = TOP_CURRENCIES.filter(c => currencyOptions.includes(c));
//         return (
//           <div className="form-group" key="currency">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={topCurrencyOptions}
//               value={form.currency}
//               onChange={(val) => handleChange("currency", val)}
//               placeholder="Select currency..."
//               entityName="Currency"
//               onAdvancedSearch={() => setActiveAdvSearch("currency")}
//               canNavigate={!!form.currency && !!currencyIdMap[form.currency]}
//               onNavigateToDetail={() => {
//                 const cid = currencyIdMap[form.currency];
//                 if (cid) {
//                   session_storage_logic();
//                   navigate(`/currencies/${cid}`);
//                 }
//               }}
//               loading={currenciesLoading}
//             />
//           </div>
//         );
//       case 'fax':
//         return (
//           <div className="form-group" key="fax">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.fax} onChange={e => handleChange('fax', e.target.value)} />
//           </div>
//         );
//       case 'marketSegment':
//         const fixedMarketSegments = ["Lower Income", "Middle Income", "Upper Income"];
//         return (
//           <div className="form-group" key="marketSegment">
//             <div className="field-label">{label}</div>
//             <select
//               className="field-select"
//               value={form.marketSegment || ""}
//               onChange={(e) => handleChange('marketSegment', e.target.value)}
//             >
//               <option value="">Select Market Segment</option>
//               {fixedMarketSegments.map(segment => (
//                 <option key={segment} value={segment}>{segment}</option>
//               ))}
//             </select>
//           </div>
//         );
//       case 'addressLine1':
//         return (
//           <div className="form-group" key="addressLine1">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.addressLine1} onChange={e => handleChange('addressLine1', e.target.value)} placeholder="House Name/Building" />
//           </div>
//         );
//       case 'addressLine2':
//         return (
//           <div className="form-group" key="addressLine2">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.addressLine2} onChange={e => handleChange('addressLine2', e.target.value)} placeholder="Street/area" />
//           </div>
//         );
//       case 'landmark':
//         return (
//           <div className="form-group" key="landmark">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.landmark} onChange={e => handleChange('landmark', e.target.value)} />
//           </div>
//         );
//       case 'city':
//         return (
//           <div className="form-group" key="city">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.city} onChange={e => handleChange('city', e.target.value)} />
//           </div>
//         );
//       case 'stateProvince':
//         const stateLabel = getStateFieldLabel(form.country);
//         return (
//           <div className="form-group" key="stateProvince">
//             <div className="field-label">{stateLabel}</div>
//             <AdvancedSearchableDropdown
//               options={stateOptions}
//               value={form.stateProvince}
//               onChange={(val) => handleChange('stateProvince', val)}
//               placeholder={form.country ? `Select ${stateLabel.toLowerCase()}...` : "Select country first"}
//               entityName={stateLabel}
//               loading={statesLoading}
//               onCreateNew={() => {
//                 if (!form.country) return alert("Select country first");
//                 setShowCreateStateModal(true);
//                 window.history.pushState({ modal: 'state' }, '');
//               }}
//               onAdvancedSearch={() => alert("Advanced search for state")}
//               canNavigate={true}
//               onNavigateToDetail={handleNavigateToState}
//             />
//           </div>
//         );
//       case 'postalCode':
//         return (
//           <div className="form-group" key="postalCode">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.postalCode} onChange={e => handleChange('postalCode', e.target.value)} />
//           </div>
//         );
//       case 'country':
//         const topCountryOptions = TOP_COUNTRIES.filter(c => countryOptions.includes(c));
//         return (
//           <div className="form-group" key="country">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={countryOptions}
//               value={form.country}
//               onChange={(val) => {
//                 setForm(prev => ({
//                   ...prev,
//                   country: val,
//                   stateProvince: ""
//                 }));
//                 setIsDirty(true);
//                 if (countriesRawData) {
//                   const selected = countriesRawData.find(c => c.country_name === val);
//                   if (selected?.phone_code) handleChange("countryCode", selected.phone_code);
//                   if (selected?.date_format) {
//                     handleChange("countryDateFormat", selected.date_format);
//                   }
//                 }
//               }}
//               placeholder="Select country..."
//               entityName="Country"
//               loading={countriesLoading}
//               onAdvancedSearch={() => setActiveAdvSearch("country")}
//               canNavigate={true}
//               onNavigateToDetail={handleNavigateToCountry}
//             />
//           </div>
//         );
//       case 'addressType':
//         return (
//           <div className="form-group" key="addressType">
//             <div className="field-label">{label}</div>
//             <select className="field-select" value={form.addressType} onChange={e => handleChange('addressType', e.target.value)}>
//               <option value="Office">Office</option>
//               <option value="Home">Home</option>
//               <option value="Business">Business</option>
//               <option value="Other">Other</option>
//             </select>
//           </div>
//         );
//       case 'qualificationStatus':
//         return (
//           <div className="form-group" key="qualificationStatus">
//             <div className="field-label">{label}</div>
//             <select className="field-select" value={form.qualificationStatus} onChange={e => handleChange('qualificationStatus', e.target.value)}>
//               {QUALIFICATION_OPTIONS.map(o => <option key={o}>{o}</option>)}
//             </select>
//           </div>
//         );
//       case 'qualifiedBy':
//         return (
//           <div className="form-group" key="qualifiedBy">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.qualifiedBy} onChange={e => handleChange('qualifiedBy', e.target.value)} />
//           </div>
//         );
//       case 'qualifiedOn':
//         return (
//           <div className="form-group" key="qualifiedOn">
//             <div className="field-label">{label}</div>
//             <input className="field-input" type="date" value={form.qualifiedOn} onChange={e => handleChange('qualifiedOn', e.target.value)} />
//           </div>
//         );
//       case 'campaignName':
//         return (
//           <div className="form-group" key="campaignName">
//             <div className="field-label">{label}</div>
//             <AdvancedSearchableDropdown
//               options={campaignOptions}
//               value={form.campaignName}
//               onChange={(val) => handleChange('campaignName', val)}
//               placeholder="Select campaign..."
//               entityName="Campaign"
//               loading={campaignsLoading}
//               onCreateNew={() => navigate('/campaigns/new')}
//               onAdvancedSearch={() => setActiveAdvSearch("campaign")}
//               canNavigate={true}
//               onNavigateToDetail={() => {
//                 const selected = form.campaignName;
//                 if (selected && campaignIdMap[selected]) {
//                   navigate(`/campaigns/${campaignIdMap[selected]}`);
//                 }
//               }}
//             />
//           </div>
//         );
//       case 'printLanguage':
//         return (
//           <div className="form-group" key="printLanguage">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.printLanguage} onChange={e => handleChange('printLanguage', e.target.value)} />
//           </div>
//         );
//       case 'company':
//         return (
//           <div className="form-group" key="company">
//             <div className="field-label">{label}</div>
//             <input className="field-input" value={form.company} onChange={e => handleChange('company', e.target.value)} />
//           </div>
//         );
//       case 'disabled':
//         return (
//           <div className="form-group" key="disabled" style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
//             <label className="field-checkbox-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
//               <input type="checkbox" checked={form.disabled} onChange={e => handleChange('disabled', e.target.checked)} />
//               {label}
//             </label>
//           </div>
//         );
//       case 'unsubscribed':
//         return (
//           <div className="form-group" key="unsubscribed" style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
//             <label className="field-checkbox-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
//               <input type="checkbox" checked={form.unsubscribed} onChange={e => handleChange('unsubscribed', e.target.checked)} />
//               {label}
//             </label>
//           </div>
//         );
//       case 'blogSubscriber':
//         return (
//           <div className="form-group" key="blogSubscriber" style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
//             <label className="field-checkbox-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
//               <input type="checkbox" checked={form.blogSubscriber} onChange={e => handleChange('blogSubscriber', e.target.checked)} />
//               {label}
//             </label>
//           </div>
//         );
//       default:
//         return null;
//     }
//   };


//   // Add this helper function to render grouped checkboxes
//   const renderCheckboxGroup = (section, sectionIdx) => {
//     if (section.key !== "additional_info") return null;

//     const checkboxFields = section.fields.filter(f =>
//       ['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
//     );

//     if (checkboxFields.length === 0) return null;

//     // Get the values and handlers for each checkbox
//     const getCheckboxProps = (fieldname) => {
//       switch (fieldname) {
//         case 'disabled':
//           return { checked: form.disabled, onChange: (e) => handleChange('disabled', e.target.checked) };
//         case 'unsubscribed':
//           return { checked: form.unsubscribed, onChange: (e) => handleChange('unsubscribed', e.target.checked) };
//         case 'blogSubscriber':
//           return { checked: form.blogSubscriber, onChange: (e) => handleChange('blogSubscriber', e.target.checked) };
//         default:
//           return { checked: false, onChange: () => { } };
//       }
//     };

//     return (
//       <div className="form-group" style={{ gridColumn: "span 2", marginTop: "8px" }}>
//         <div className="field-label" style={{ marginBottom: "12px" }}>Status Settings</div>
//         <div style={{
//           display: "flex",
//           gap: "24px",
//           flexWrap: "wrap",
//           padding: "12px 0",
//           borderTop: "1px solid #e2e8f0",
//           marginTop: "4px"
//         }}>
//           {checkboxFields.map(field => {
//             const { checked, onChange } = getCheckboxProps(field.fieldname);
//             return (
//               <label key={field.fieldname} className="field-checkbox-row" style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 cursor: "pointer",
//                 padding: "8px 16px",
//                 background: "#f8fafc",
//                 borderRadius: "8px",
//                 border: "1px solid #e2e8f0"
//               }}>
//                 <input
//                   type="checkbox"
//                   checked={checked}
//                   onChange={onChange}
//                   style={{ width: "16px", height: "16px", accentColor: "#099268", cursor: "pointer" }}
//                 />
//                 <span style={{ fontSize: "13px", fontWeight: "500", color: "#374151" }}>{field.label}</span>
//               </label>
//             );
//           })}
//         </div>
//       </div>
//     );
//   };

//   const renderViewDetails = () => {
//     if (!form) return null;

//     const renderField = (fieldname, label, value, type = "text", options = null, isRequired = false) => {
//       return (
//         <div className="details-field" key={fieldname}>
//           <div className="details-field-label">
//             {label}
//             {isRequired && <span style={{ color: '#ef4444', marginLeft: '2px' }}>*</span>}
//           </div>
//           <InlineEditableField
//             fieldName={fieldname}
//             value={value || ''}
//             onSave={(field, val) => handleChange(field, val)}
//             type={type}
//             options={options}
//             placeholder="-"
//             isRequired={isRequired}
//           />
//         </div>
//       );
//     };

//     // Helper for custom fields
//     const renderCustomField = (fieldname, label, fieldtype, options) => {
//       const value = form.custom_fields?.[fieldname];
//       return (
//         <div className="details-field" key={fieldname}>
//           <div className="details-field-label">{label}</div>
//           <InlineEditableField
//             fieldName={fieldname}
//             value={value !== undefined && value !== null && value !== '' ?
//               (typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value) :
//               ''}
//             onSave={(field, val) => handleCustomChange(field, val)}
//             type={fieldtype === 'Select' ? 'select' : fieldtype === 'Date' ? 'date' : 'text'}
//             options={fieldtype === 'Select' ? (options ? options.split(',').map(o => o.trim()) : null) : null}
//             placeholder="-"
//           />
//         </div>
//       );
//     };

//     // Helper for checkbox fields - LABEL FIRST, then Yes/No
//     const renderCheckboxField = (fieldname, label, value) => {
//       return (
//         <div className="checkbox-field-row" key={fieldname}>
//           <span className="checkbox-field-label">{label}</span>
//           <div className="checkbox-field-value">
//             <InlineEditableField
//               fieldName={fieldname}
//               value={value ? 'Yes' : 'No'}
//               onSave={(field, val) => handleChange(field, val === 'Yes')}
//               type="select"
//               options={['Yes', 'No']}
//               placeholder="-"
//             />
//           </div>
//         </div>
//       );
//     };

//     return (
//       // AFTER
//       <div style={{ padding: '4px 24px 20px', overflowY: 'auto', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '0' }} onFocus={() => setIsDirty(true)}>
//         <div className="details-section" style={{ background: 'transparent', border: 'none', padding: 0, boxShadow: 'none', marginBottom: '12px' }}>
//           <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '12px' }}>
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
//               <span style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Lead Details</span>
//               <span style={{ fontSize: '13px', color: '#64748b' }}>
//                 Lifecycle stage: <strong style={{ color: '#1e293b' }}>{form.status || "-"}</strong>
//               </span>
//             </div>
//             <LeadStageStepper form={form} status={form.status} opportunityCount={opportunityCount} />
//           </div>
//         </div>
//         {/* Card 1: Overview, Organization Info, Additional Info */}
//         <div className="details-section">
//           {/* Internal Horizontal Tabs - only shown when Overview is selected from left sidebar */}
//           {['overview', 'contact', 'address', 'connections'].includes(activeTopTab) && (
//             <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #e2e8f0', marginBottom: '16px', paddingBottom: '0' }}>
//               <button
//                 onClick={() => setActiveTopTab('overview')}
//                 style={{
//                   background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
//                   padding: '0 0 12px 0', borderBottom: (activeTopTab === 'overview' || activeTopTab === 'connections') ? '2px solid #3b82f6' : '2px solid transparent',
//                   color: (activeTopTab === 'overview' || activeTopTab === 'connections') ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
//                 }}
//               >
//                 Overview
//               </button>
//               <button
//                 onClick={() => setActiveTopTab('contact')}
//                 style={{
//                   background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
//                   padding: '0 0 12px 0', borderBottom: activeTopTab === 'contact' ? '2px solid #3b82f6' : '2px solid transparent',
//                   color: activeTopTab === 'contact' ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
//                 }}
//               >
//                 Contact
//               </button>
//               <button
//                 onClick={() => setActiveTopTab('address')}
//                 style={{
//                   background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
//                   padding: '0 0 12px 0', borderBottom: activeTopTab === 'address' ? '2px solid #3b82f6' : '2px solid transparent',
//                   color: activeTopTab === 'address' ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
//                 }}
//               >
//                 Address
//               </button>
//             </div>
//           )}
//           {(activeTopTab === 'overview' || activeTopTab === 'connections') && (
//             <div className="details-grid">
//               {renderField('leadOwner', 'Lead Owner', form.leadOwner)}
//               {renderField('status', 'Lead Status', form.status, 'select', STATUS_OPTIONS, true)}
//               {renderField('leadCategory', 'Lead Category', form.leadCategory, 'select', LEAD_CATEGORY_OPTIONS)}
//               {renderField('salutation', 'Salutation', form.salutation, 'select', salutationOptions)}
//               {renderField('firstName', 'First Name', form.firstName, 'text', null, true)}
//               {renderField('middleName', 'Middle Name', form.middleName)}
//               {renderField('lastName', 'Last Name', form.lastName)}
//               {renderField('jobTitle', 'Job Title', form.jobTitle)}
//               {renderField('gender', 'Gender', form.gender, 'select', genderOptions)}
//               {renderField('source', 'Source', form.source, 'select', sourceOptions)}
//               {renderField('date', 'Date', form.date, 'date')}
//               {renderField('nextFollowUp', 'Next Follow-Up', form.nextFollowUp, 'date')}
//               {renderField('estimatedValue', 'Estimated Value', form.estimatedValue, 'number')}
//             </div>
//           )}

//           {activeTopTab === 'organization' && (
//             <div>
//               <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #e2e8f0', marginBottom: '24px', paddingBottom: '0' }}>
//                 <button
//                   style={{
//                     background: 'none', border: 'none', cursor: 'default', fontSize: '14px', fontWeight: 600,
//                     padding: '0 0 12px 0', borderBottom: '2px solid #3b82f6', color: '#3b82f6'
//                   }}
//                 >
//                   Organization Info
//                 </button>
//               </div>
//               <div className="details-grid">
//                 {renderField('organizationName', 'Organization Name', form.organizationName || form.company, 'text', null, true)}
//                 {renderField('annualRevenue', 'Annual Revenue', form.annualRevenue)}
//                 {renderField('territory', 'Territory', form.territory, 'select', territoryOptions)}
//                 {renderField('noOfEmployees', 'No of Employees', form.noOfEmployees, 'select', EMPLOYEE_COUNT_OPTIONS)}
//                 {renderField('industry', 'Industry', form.industry, 'select', industryOptions)}
//                 {renderField('marketSegment', 'Market Segment', form.marketSegment, 'select', marketSegmentOptions || ["Lower Income", "Middle Income", "Upper Income"])}
//                 {renderField('currency', 'Currency', form.currency, 'select', TOP_CURRENCIES)}
//               </div>
//             </div>
//           )}

//           {['additional', 'qualification'].includes(activeTopTab) && (
//             <div>
//               <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #e2e8f0', marginBottom: '24px', paddingBottom: '0' }}>
//                 <button
//                   onClick={() => setActiveTopTab('additional')}
//                   style={{
//                     background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
//                     padding: '0 0 12px 0', borderBottom: activeTopTab === 'additional' ? '2px solid #3b82f6' : '2px solid transparent',
//                     color: activeTopTab === 'additional' ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
//                   }}
//                 >
//                   Additional Info
//                 </button>
//                 <button
//                   onClick={() => setActiveTopTab('qualification')}
//                   style={{
//                     background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
//                     padding: '0 0 12px 0', borderBottom: activeTopTab === 'qualification' ? '2px solid #3b82f6' : '2px solid transparent',
//                     color: activeTopTab === 'qualification' ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
//                   }}
//                 >
//                   Qualification
//                 </button>
//               </div>

//               {activeTopTab === 'additional' && (
//                 <>
//                   <div className="details-grid">
//                     {renderField('requestType', 'Request Type', form.requestType, 'select', REQUEST_TYPE_OPTIONS)}
//                     {renderField('campaignName', 'Campaign Name', form.campaignName, 'select', campaignOptions)}
//                     {renderField('printLanguage', 'Print Language', form.printLanguage)}
//                     {renderField('company', 'Company', form.company)}
//                   </div>
//                   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: 12, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
//                     {renderCheckboxField('disabled', 'Disabled', form.disabled)}
//                     {renderCheckboxField('unsubscribed', 'Unsubscribed', form.unsubscribed)}
//                     {renderCheckboxField('blogSubscriber', 'Blog Subscriber', form.blogSubscriber)}
//                   </div>
//                 </>
//               )}

//               {activeTopTab === 'qualification' && (
//                 <div className="details-grid">
//                   {renderField('qualificationStatus', 'Qualification Status', form.qualificationStatus, 'select', QUALIFICATION_OPTIONS)}
//                   {renderField('qualifiedBy', 'Qualified By', form.qualifiedBy)}
//                   {renderField('qualifiedOn', 'Qualified On', form.qualifiedOn, 'date')}
//                 </div>
//               )}
//             </div>
//           )}
//           {activeTopTab === 'contact' && (
//             <div className="details-grid">
//               {showQualificationInsteadOfContact ? (
//                 <>
//                   {renderField('qualificationStatus', 'Qualification Status', form.qualificationStatus, 'select', QUALIFICATION_OPTIONS)}
//                   {renderField('qualifiedBy', 'Qualified By', form.qualifiedBy)}
//                   {renderField('qualifiedOn', 'Qualified On', form.qualifiedOn, 'date')}
//                 </>
//               ) : (
//                 <>
//                   {renderField('mobileNo', 'Mobile No', form.mobileNo ? `${form.countryCode || ''} ${form.mobileNo}` : '')}
//                   {renderField('primaryContactNumber', 'Primary Contact Number', form.primaryContactNumber ? `${form.primaryContactCode || '+91'} ${form.primaryContactNumber}` : '')}
//                   {renderField('email', 'Email', form.email, 'email')}
//                   {renderField('phone', 'Phone', form.phone)}
//                   {renderField('whatsapp', 'WhatsApp', form.whatsapp ? `${form.whatsappCode || ''} ${form.whatsapp}` : '')}
//                   {renderField('phoneExt', 'Phone Ext.', form.phoneExt)}
//                   {renderField('website', 'Website', form.website)}
//                 </>
//               )}
//             </div>
//           )}

//           {activeTopTab === 'address' && (
//             <div className="details-grid">
//               {!showQualificationInsteadOfContact && (
//                 <>
//                   {renderField('addressLine1', 'Address Line 1', form.addressLine1)}
//                   {renderField('addressLine2', 'Address Line 2', form.addressLine2)}
//                   {renderField('landmark', 'Landmark', form.landmark)}
//                   {renderField('city', 'City', form.city)}
//                   {renderField('stateProvince', getStateFieldLabel(form.country), form.stateProvince, 'select', stateOptions)}
//                   {renderField('postalCode', 'Postal Code', form.postalCode)}
//                   {renderField('country', 'Country', form.country, 'select', countryOptions)}
//                   {renderField('addressType', 'Address Type', form.addressType, 'select', ["Office", "Home", "Business", "Other"])}
//                 </>
//               )}
//             </div>
//           )}

//           {activeTopTab === 'team' && (
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '100%' }}>

//               {/* Team on this lead section */}
//               <div>
//                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
//                   <div>
//                     <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>Team on this lead</h2>
//                     <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Assign colleagues for follow-up.</p>
//                   </div>
//                   <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
//                     {/* Share Modal Trigger */}
//                     <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginRight: '8px' }} onClick={() => setShowShareModal(true)}>
//                       <Share2 size={16} color="#64748b" />
//                       <span style={{ fontSize: '13px', fontWeight: 500, color: '#475569' }}>Share</span>
//                     </div>
//                     {/* <button
//                       onClick={() => setShowCreateUserModal(true)}
//                       style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '12px', fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
//                       <Plus size={14} /> Invite user
//                     </button> */}
//                     <button
//                       onClick={() => { setShowAssignColleagueModal(true); }}
//                       style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#1e293b', color: '#fff', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
//                       <Plus size={14} /> Assign colleague
//                     </button>

//                   </div>
//                 </div>

//                 <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff', overflow: 'visible' }}>
//                   {(() => {
//                     const teamList = [];
//                     if (form?.leadOwner) {
//                       teamList.push({ email: form.leadOwner, role: 'Owner' });
//                     }
//                     if (Array.isArray(form?.custom_fields?.team)) {
//                       form.custom_fields.team.forEach(t => {
//                         if (t.email !== form.leadOwner) teamList.push(t);
//                       });
//                     }

//                     if (teamList.length === 0) {
//                       return (
//                         <div style={{ padding: '16px', color: '#64748b', fontSize: '13px', textAlign: 'center' }}>
//                           No colleagues assigned.
//                         </div>
//                       );
//                     }

//                     return teamList.map((tm, idx) => {
//                       const ownerUser = users.find(u => u.email === tm.email) || { email: tm.email, first_name: tm.email.split('@')[0], last_name: '' };
//                       const isOwner = tm.role === 'Owner';
//                       return (
//                         <div key={tm.email + idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderBottom: '1px solid #e2e8f0' }}>
//                           <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
//                             <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#e0e7ff', color: '#4361ee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
//                               {ownerUser.first_name?.[0] || 'U'}{ownerUser.last_name?.[0] || ''}
//                             </div>
//                             <div>
//                               <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{ownerUser.first_name} {ownerUser.last_name}</div>
//                               <div style={{ fontSize: '12px', color: '#64748b' }}>{isOwner ? 'Lead owner' : 'Team member'} — {ownerUser.email}</div>
//                             </div>
//                           </div>
//                           <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
//                             <button
//                               onClick={() => setShowTeamRoleDropdown(showTeamRoleDropdown === tm.email ? null : tm.email)}
//                               style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '20px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '12px', fontWeight: 500, color: '#334155', cursor: 'pointer' }}>
//                               {tm.role} <ChevronDown size={14} />
//                             </button>

//                             {showTeamRoleDropdown === tm.email && (
//                               <div style={{
//                                 position: 'absolute', top: '100%', right: '32px', width: '160px', zIndex: 50,
//                                 background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px',
//                                 marginTop: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
//                                 padding: '8px 0'
//                               }}>
//                                 <div style={{ padding: '8px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Change Role</div>
//                                 {['Editor', 'Viewer'].map(roleOption => (
//                                   <div
//                                     key={roleOption}
//                                     onClick={() => {
//                                       if (!isOwner) {
//                                         const newTeam = [...(form.custom_fields?.team || [])];
//                                         const memberIndex = newTeam.findIndex(t => t.email === tm.email);
//                                         if (memberIndex > -1) {
//                                           newTeam[memberIndex].role = roleOption;
//                                           handleChange('custom_fields', { ...(form.custom_fields || {}), team: newTeam });
//                                         }
//                                       } else {
//                                         alert('Cannot change role of Lead Owner here. Change Lead Owner first.');
//                                       }
//                                       setShowTeamRoleDropdown(null);
//                                     }}
//                                     style={{ padding: '8px 16px', fontSize: '13px', color: tm.role === roleOption ? '#1e293b' : '#64748b', background: tm.role === roleOption ? '#f1f5f9' : 'transparent', cursor: 'pointer' }}
//                                   >
//                                     {roleOption}
//                                   </div>
//                                 ))}
//                                 {!isOwner && (
//                                   <>
//                                     <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
//                                     <div
//                                       onClick={() => {
//                                         const newTeam = (form.custom_fields?.team || []).filter(t => t.email !== tm.email);
//                                         handleChange('custom_fields', { ...(form.custom_fields || {}), team: newTeam });
//                                         setShowTeamRoleDropdown(null);
//                                       }}
//                                       style={{ padding: '8px 16px', fontSize: '13px', color: '#ef4444', cursor: 'pointer' }}
//                                     >
//                                       Remove access
//                                     </div>
//                                   </>
//                                 )}
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                       );
//                     });
//                   })()}
//                 </div>
//               </div>

//               {/* Primary customer contact */}
//               <div>
//                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
//                   <div>
//                     <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>Primary contact</h2>
//                     <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>The main contact person for this lead.</p>
//                   </div>
//                   <button
//                     onClick={() => alert('Contact creation coming soon')}
//                     style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '12px', fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
//                     <Plus size={14} /> Add contact
//                   </button>
//                 </div>

//                 <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
//                   {form?.firstName ? (
//                     <div style={{ flex: '1 1 calc(50% - 8px)', minWidth: '280px', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                       <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
//                         <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#ffedd5', color: '#c2410c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
//                           {form.firstName?.[0]}{form.lastName?.[0]}
//                         </div>
//                         <div>
//                           <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{form.firstName} {form.lastName}</div>
//                           {form.jobTitle && <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>{form.jobTitle}</div>}
//                           {form.email && <div style={{ fontSize: '11px', color: '#64748b' }}>{form.email}</div>}
//                         </div>
//                       </div>
//                       <div style={{ display: 'flex', gap: '8px', color: '#64748b' }}>
//                         {form.email && <Mail size={16} cursor="pointer" onClick={() => window.open(`mailto:${form.email}`)} />}
//                         {form.mobileNo && <Phone size={16} cursor="pointer" onClick={() => window.open(`tel:${form.mobileNo}`)} />}
//                       </div>
//                     </div>
//                   ) : (
//                     <div style={{ width: '100%', padding: '16px', color: '#64748b', fontSize: '13px', textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }}>
//                       No contact details provided yet.
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           )}

//           {activeTopTab === 'email' && (
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '100%' }}>
//               <div style={{ padding: '24px', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff', textAlign: 'center' }}>
//                 <Mail size={32} color="#94a3b8" style={{ marginBottom: '12px' }} />
//                 <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', marginBottom: '8px' }}>No emails yet</h3>
//                 <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>Connect your inbox or send an email directly from here.</p>
//                 <button
//                   onClick={() => setShowSendEmailModal(true)}
//                   style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#4361ee', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
//                   Compose Email
//                 </button>
//               </div>
//             </div>
//           )}

//           {activeTopTab === 'documents' && (
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
//               <input type="file" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} />

//               {/* Header */}
//               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
//                 <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
//                   <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#0f172a', margin: 0, fontFamily: 'Sora, sans-serif' }}>Documents</h2>
//                   <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Anything shared with or received from this lead.</p>
//                 </div>
//                 <button
//                   onClick={() => fileInputRef.current?.click()}
//                   disabled={isUploadingDocument}
//                   style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: isUploadingDocument ? '#94a3b8' : '#1e293b', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, color: '#fff', cursor: isUploadingDocument ? 'not-allowed' : 'pointer' }}
//                 >
//                   {isUploadingDocument ? <span style={{ fontSize: '14px' }}>Uploading...</span> : <><UploadCloud size={16} /> Upload</>}
//                 </button>
//               </div>

//               {/* Drag and Drop Zone */}
//               <div
//                 onClick={() => fileInputRef.current?.click()}
//                 style={{ border: '2px dashed #cbd5e1', borderRadius: '12px', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: '#f8fafc', cursor: isUploadingDocument ? 'not-allowed' : 'pointer', transition: 'background 0.2s', opacity: isUploadingDocument ? 0.7 : 1 }}
//                 onMouseEnter={e => !isUploadingDocument && (e.currentTarget.style.background = '#f1f5f9')}
//                 onMouseLeave={e => !isUploadingDocument && (e.currentTarget.style.background = '#f8fafc')}
//               >
//                 <UploadCloud size={28} color="#94a3b8" />
//                 <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
//                   <span style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b' }}>{isUploadingDocument ? "Uploading your file..." : "Drop files here or click to upload"}</span>
//                   <span style={{ fontSize: '12px', color: '#64748b' }}>PDF, DOCX, XLSX, PNG — up to 25 MB each</span>
//                 </div>
//               </div>

//               {/* Documents Table */}
//               {Array.isArray(attachments) && attachments.length > 0 ? (
//                 <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff', overflow: 'hidden' }}>
//                   <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
//                     <thead>
//                       <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
//                         <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>NAME</th>
//                         <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>TYPE</th>
//                         <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>UPLOADED BY</th>
//                         <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>WHEN</th>
//                         <th style={{ padding: '12px 16px', width: '40px' }}>✕</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {Array.isArray(attachments) && attachments.map((att) => {
//                         if (!att) return null;
//                         const fileName = att.file_name || 'Unknown File';
//                         const fileExt = fileName.includes('.') ? fileName.split('.').pop().toUpperCase() : '';
//                         let typePillColor = '#f1f5f9';
//                         let typePillText = '#475569';
//                         let typeLabel = 'File';

//                         if (['PDF'].includes(fileExt)) {
//                           typeLabel = 'Document';
//                           typePillColor = '#fee2e2';
//                           typePillText = '#b91c1c';
//                         } else if (['PNG', 'JPG', 'JPEG', 'GIF'].includes(fileExt)) {
//                           typeLabel = 'Image';
//                           typePillColor = '#e0e7ff';
//                           typePillText = '#4338ca';
//                         } else if (['XLS', 'XLSX', 'CSV'].includes(fileExt)) {
//                           typeLabel = 'Data';
//                           typePillColor = '#dcfce7';
//                           typePillText = '#15803d';
//                         }

//                         const uploaderInitial = att.uploaded_by ? att.uploaded_by.charAt(0).toUpperCase() : '?';
//                         const uploaderName = att.uploaded_by ? att.uploaded_by.split('@')[0] : 'Unknown';

//                         const fileSize = att.file_size ? (att.file_size / 1024 > 1024 ? (att.file_size / 1024 / 1024).toFixed(1) + ' MB' : (att.file_size / 1024).toFixed(0) + ' KB') : 'Unknown size';

//                         return (
//                           <tr key={att.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
//                             <td style={{ padding: '16px' }}>
//                               <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
//                                 <div style={{ width: '36px', height: '36px', background: '#e0e7ff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
//                                   <FileText size={18} />
//                                 </div>
//                                 <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
//                                   <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{fileName}</span>
//                                   <span style={{ fontSize: '12px', color: '#64748b' }}>{fileSize}</span>
//                                 </div>
//                               </div>
//                             </td>
//                             <td style={{ padding: '16px' }}>
//                               <span style={{ padding: '4px 10px', background: typePillColor, color: typePillText, borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>{typeLabel}</span>
//                             </td>
//                             <td style={{ padding: '16px' }}>
//                               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1e293b', fontWeight: 500 }}>
//                                 <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#475569' }}>
//                                   {uploaderInitial}
//                                 </div>
//                                 {uploaderName}
//                               </div>
//                             </td>
//                             <td style={{ padding: '16px', fontSize: '13px', color: '#64748b' }}>
//                               {new Date(att.created_at).toLocaleDateString()}
//                             </td>
//                             <td style={{ padding: '16px' }}>
//                               <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
//                                 <a href={`${API_BASE_URL}${att.url || ''}`} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>
//                                   <Download size={16} color="#64748b" style={{ cursor: 'pointer' }} />
//                                 </a>
//                                 <button
//                                   onClick={() => handleDeleteAttachment(att.id)}
//                                   style={{
//                                     background: 'none', border: 'none', padding: 0, cursor: 'pointer',
//                                     display: 'flex', alignItems: 'center', color: '#cbd5e1', transition: 'color 0.2s'
//                                   }}
//                                   onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
//                                   onMouseLeave={(e) => e.currentTarget.style.color = '#cbd5e1'}
//                                   title="Delete Document"
//                                 >
//                                   <Trash2 size={16} />
//                                 </button>
//                               </div>
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>
//               ) : (
//                 <div style={{ padding: '40px', border: '1px solid #e2e8f0', borderRadius: '12px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
//                   No documents have been uploaded for this lead yet.
//                 </div>
//               )}
//             </div>
//           )}

//         </div>

//         {/* G——G—— ADD THIS BLOCK RIGHT HERE G——G—— */}
//         {(() => {
//           const layout = getActiveLayout() || [];

//           // Group custom fields by their section
//           const customFieldsBySection = {};
//           layout.forEach(section => {
//             const sectionCustomFields = (section.fields || []).filter(f => f.is_custom);
//             if (sectionCustomFields.length > 0) {
//               customFieldsBySection[section.key] = {
//                 label: section.label,
//                 fields: sectionCustomFields
//               };
//             }
//           });

//           if (Object.keys(customFieldsBySection).length === 0) return null;

//           return Object.entries(customFieldsBySection).map(([sectionKey, sectionData]) => (
//             <ErrorBoundary key={`custom-${sectionKey}`}>
//               <div className="details-section">
//                 <div className="details-section-title">
//                   <Tag size={18} /> {sectionData.label} - Custom Fields
//                 </div>
//                 <div className="details-grid">
//                   {sectionData.fields.map(cf => {
//                     const value = form.custom_fields?.[cf.fieldname];

//                     if (cf.fieldtype === 'Check') {
//                       return (
//                         <div className="checkbox-field-row" key={cf.fieldname}>
//                           <span className="checkbox-field-label">{cf.label}</span>
//                           <div className="checkbox-field-value">
//                             <InlineEditableField
//                               fieldName={cf.fieldname}
//                               value={value ? 'Yes' : 'No'}
//                               onSave={(field, val) => handleCustomChange(field, val === 'Yes')}
//                               type="select"
//                               options={['Yes', 'No']}
//                               placeholder="-"
//                             />
//                           </div>
//                         </div>
//                       );
//                     }

//                     return (
//                       <div className="details-field" key={cf.fieldname}>
//                         <div className="details-field-label">{cf.label}</div>
//                         <InlineEditableField
//                           fieldName={cf.fieldname}
//                           value={value !== undefined && value !== null && value !== '' ? String(value) : ''}
//                           onSave={(field, val) => handleCustomChange(field, val)}
//                           type={
//                             cf.fieldtype === 'Select' ? 'select' :
//                               cf.fieldtype === 'Date' ? 'date' : 'text'
//                           }
//                           options={
//                             cf.fieldtype === 'Select' && cf.options
//                               ? cf.options.split(',').map(o => o.trim()).filter(Boolean)
//                               : null
//                           }
//                           placeholder="-"
//                         />
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             </ErrorBoundary>
//           ));
//         })()}
//         <div style={{ flex: 1 }} />
//       </div>
//     );
//   };

//   const renderSectionCard = (section, sectionIdx) => {
//     const collapseKey = section.label.toLowerCase().includes("main") ? "main" :
//       section.label.toLowerCase().includes("contact") ? "contact" :
//         section.label.toLowerCase().includes("organization") ? "organization" :
//           section.label.toLowerCase().includes("address") ? "address" :
//             section.label.toLowerCase().includes("qualification") ? "qualification" :
//               section.label.toLowerCase().includes("additional") ? "additional" : section.label;
//     const isCollapsed = !isCustomizeMode && collapsed[collapseKey];



//     // Filter out checkbox fields from main grid for additional section
//     let fieldsToRender = section.fields || [];
//     if (section.key === "additional_info") {
//       fieldsToRender = (section.fields || []).filter(f =>
//         !['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
//       );
//     }

//     // Helper to render checkbox group for additional section
//     const renderCheckboxGroup = () => {
//       if (section.key !== "additional_info") return null;

//       const checkboxFields = (section.fields || []).filter(f =>
//         ['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
//       );

//       if (checkboxFields.length === 0) return null;

//       const getCheckboxProps = (fieldname) => {
//         switch (fieldname) {
//           case 'disabled':
//             return { checked: form.disabled, onChange: (e) => handleChange('disabled', e.target.checked) };
//           case 'unsubscribed':
//             return { checked: form.unsubscribed, onChange: (e) => handleChange('unsubscribed', e.target.checked) };
//           case 'blogSubscriber':
//             return { checked: form.blogSubscriber, onChange: (e) => handleChange('blogSubscriber', e.target.checked) };
//           default:
//             return { checked: false, onChange: () => { } };
//         }
//       };

//       return (
//         <div className="form-group" style={{ gridColumn: "span 2", marginTop: "16px" }}>
//           <div className="field-label" style={{ marginBottom: "12px" }}>Status Settings</div>
//           <div style={{
//             display: "flex",
//             gap: "16px",
//             flexWrap: "wrap",
//             padding: "12px 0"
//           }}>
//             {checkboxFields.map(field => {
//               const { checked, onChange } = getCheckboxProps(field.fieldname);
//               return (
//                 <label key={field.fieldname} className="field-checkbox-row" style={{
//                   display: "flex",
//                   alignItems: "center",
//                   gap: "8px",
//                   cursor: "pointer",
//                   padding: "8px 16px",
//                   background: "#f8fafc",
//                   borderRadius: "8px",
//                   border: "1px solid #e2e8f0",
//                   margin: 0
//                 }}>
//                   <input
//                     type="checkbox"
//                     checked={checked}
//                     onChange={onChange}
//                     style={{ width: "16px", height: "16px", accentColor: "#099268", cursor: "pointer" }}
//                   />
//                   <span style={{ fontSize: "13px", fontWeight: "500", color: "#374151" }}>{field.label}</span>
//                 </label>
//               );
//             })}
//           </div>
//         </div>
//       );
//     };

//     return (
//       <div
//         className="form-section-card"
//         key={section.key || section.label}
//         onDragOver={(e) => e.preventDefault()}
//         onDrop={(e) => {
//           if (section.fields.length === 0) {
//             handleDropOnSection(e, sectionIdx);
//           }
//         }}
//         style={isCustomizeMode ? {
//           border: "1.5px dashed #099268",
//           padding: "20px",
//           background: "#ebfbee",
//           marginBottom: "24px"
//         } : {}}
//       >
//         {isCustomizeMode ? (
//           <div className="section-title-wrapper" style={{ marginBottom: "20px" }}>
//             <div className="section-title-left" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//               <div className="step-number" style={{ background: "#adb5bd", width: '24px', height: '24px', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
//                 {sectionIdx + 1}
//               </div>
//               <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#343a40' }}>{section.label}</h3>
//             </div>
//           </div>
//         ) : (
//           <div className="section-header-row" onClick={() => toggleSection(collapseKey)} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
//             <div className="section-step-number" style={{
//               background: "#099268", color: "#ffffff", width: "28px", height: "28px",
//               borderRadius: "50%", fontSize: "13px", fontWeight: "bold",
//               display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
//             }}>
//               {sectionIdx + 1}
//             </div>
//             <span className="section-title" style={{ fontSize: "15px", fontWeight: "600", color: "#1e293b", flex: 1 }}>{section.label}</span>
//             <span className={`section-chevron ${!isCollapsed ? 'open' : ''}`}><ChevronDown /></span>
//           </div>
//         )}

//         {!isCollapsed && (
//           <div className="section-body" style={{ marginTop: isCustomizeMode ? "0" : "24px" }}>
//             <div className="four-col-grid" style={{ minHeight: isCustomizeMode ? "50px" : "auto" }}>
//               {(fieldsToRender || []).map((field, fieldIdx) => renderFieldContainer(field, sectionIdx, fieldIdx))}
//             </div>

//             {/* ADD THIS LINE BACK - Render grouped checkboxes for additional info section */}
//             {renderCheckboxGroup()}

//             {isCustomizeMode && (
//               <div style={{ marginTop: "20px", borderTop: "1px dashed #dee2e6", paddingTop: "15px" }}>
//                 {addingFieldToSection === section.key ? (
//                   <div style={{ background: "#fff", padding: "15px", borderRadius: "8px", border: "1px solid #dee2e6" }}>
//                     <h4 style={{ fontSize: "14px", fontWeight: 600, color: "#212529", marginBottom: "12px" }}>
//                       Add Custom Field to {section.label}
//                     </h4>
//                     <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
//                       <div>
//                         <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Label</label>
//                         <input type="text" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)}
//                           placeholder="e.g. Spouse Name" style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
//                       </div>
//                       <div>
//                         <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Type</label>
//                         <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}
//                           style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }}>
//                           <option value="Data">Data (Text)</option>
//                           <option value="Select">Select (Dropdown)</option>
//                           <option value="Check">Check (Checkbox)</option>
//                         </select>
//                       </div>
//                     </div>
//                     {newFieldType === "Select" && (
//                       <div style={{ marginBottom: "12px" }}>
//                         <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Options (comma separated)</label>
//                         <input type="text" value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)}
//                           placeholder="Option 1, Option 2" style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
//                       </div>
//                     )}
//                     <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
//                       <button type="button" onClick={() => setAddingFieldToSection(null)}
//                         style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#f1f3f5", border: "1px solid #dee2e6" }}>
//                         Cancel
//                       </button>
//                       <button type="button" onClick={async () => {
//                         if (!newFieldName.trim()) return;
//                         const token = localStorage.getItem('access_token');
//                         const slug = "custom_" + newFieldName.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
//                         const payload = {
//                           doctype: "Lead", section: section.label, label: newFieldName.trim(),
//                           fieldname: slug, fieldtype: newFieldType,
//                           options: newFieldType === "Select" ? newFieldOptions : null, idx: section.fields.length
//                         };
//                         const res = await fetch(`${API_BASE_URL}/custom-fields`, {
//                           method: "POST",
//                           headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
//                           body: JSON.stringify(payload)
//                         });
//                         if (res.ok) {
//                           const layout = JSON.parse(JSON.stringify(getActiveLayout()));
//                           layout[sectionIdx].fields.push({ fieldname: slug, label: newFieldName.trim(), is_custom: true, fieldtype: newFieldType, options: newFieldType === "Select" ? newFieldOptions : "" });
//                           await saveCustomLayout(layout);
//                           setNewFieldName(""); setNewFieldOptions(""); setNewFieldType("Data");
//                           setAddingFieldToSection(null);
//                           await fetchCustomFields();
//                           fetchPropertySetters();
//                         }
//                       }} style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#099268", color: "#fff", border: "none" }}>
//                         Save Field
//                       </button>
//                     </div>
//                   </div>
//                 ) : (
//                   <div style={{ display: "flex", justifyContent: "center" }}>
//                     <button type="button" onClick={() => setAddingFieldToSection(section.key)}
//                       style={{ border: "1.5px dashed #099268", background: "#ebfbee", color: "#099268", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
//                       GP— Add Custom Field to {section.label}
//                     </button>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     );
//   };

//   const renderFieldContainer = (field, sectionIdx, fieldIdx) => {
//     const isEditingThisLabel = editingLabelField && editingLabelField.sectionIdx === sectionIdx && editingLabelField.fieldIdx === fieldIdx;

//     return (
//       <div
//         key={field.fieldname}
//         className={isCustomizeMode ? "draggable-field-container" : ""}
//         draggable={isCustomizeMode}
//         onDragStart={(e) => handleDragStart(e, sectionIdx, fieldIdx)}
//         onDragOver={(e) => handleDragOver(e, sectionIdx, fieldIdx)}
//         onDrop={(e) => handleDrop(e, sectionIdx, fieldIdx)}
//         onDragEnd={() => setDraggedField(null)}
//         style={{
//           border: isCustomizeMode ? "1.5px dashed #099268" : "none",
//           padding: isCustomizeMode ? "8px" : "0",
//           borderRadius: "8px",
//           position: "relative",
//           background: isCustomizeMode ? "#f8f9fa" : "transparent",
//           gridColumn: (field.fieldname === "addressLine1" || field.fieldname === "addressLine2") ? "span 4" : "span 1",
//           cursor: isCustomizeMode ? "grab" : "default",
//           userSelect: isCustomizeMode ? "none" : "auto",
//           transition: "all 0.2s ease",
//           opacity: draggedField && draggedField.sectionIdx === sectionIdx && draggedField.fieldIdx === fieldIdx ? 0.4 : 1,
//         }}
//       >
//         {isCustomizeMode && (
//           <div style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//             marginBottom: "6px",
//             borderBottom: "1px solid #dee2e6",
//             paddingBottom: "4px"
//           }}>
//             <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
//               <span style={{ cursor: "grab", display: "flex", alignItems: "center" }}><GripVertical size={12} color="#adb5bd" /></span>
//               <span style={{ fontSize: "10px", fontWeight: 600, color: "#868e96" }}>
//                 {field.is_custom ? "Custom Field" : "Core Field"}
//               </span>
//             </div>
//             <div style={{ display: "flex", gap: "6px" }}>
//               {isEditingThisLabel ? (
//                 <button
//                   type="button"
//                   onClick={saveLabelEdit}
//                   style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
//                 >
//                   <Check size={14} color="#099268" />
//                 </button>
//               ) : (
//                 <button
//                   type="button"
//                   onClick={() => startEditingLabel(sectionIdx, fieldIdx, field.label)}
//                   style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
//                   title="Rename field label"
//                 >
//                   <Pencil size={14} color="#495057" />
//                 </button>
//               )}
//               {field.is_custom && (
//                 <button
//                   type="button"
//                   onClick={async (e) => {
//                     e.stopPropagation();
//                     if (window.confirm(`Are you sure you want to delete custom field "${field.label}"? This will delete all saved data for this field.`)) {
//                       const token = localStorage.getItem('access_token');
//                       const cfRecord = customFields.find(cf => cf.fieldname === field.fieldname);
//                       if (cfRecord && cfRecord.id) {
//                         const res = await fetch(`${API_BASE_URL}/custom-fields/${cfRecord.id}`, {
//                           method: "DELETE",
//                           headers: { 'Authorization': 'Bearer ' + token }
//                         });
//                         if (res.ok) {
//                           const updatedLayout = getActiveLayout().map(sec => {
//                             return {
//                               ...sec,
//                               fields: sec.fields.filter(f => f.fieldname !== field.fieldname)
//                             };
//                           });
//                           await saveCustomLayout(updatedLayout);
//                           await fetchCustomFields();
//                           fetchPropertySetters();
//                         }
//                       }
//                     }
//                   }}
//                   style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
//                   title="Delete custom field"
//                 >
//                   <Trash2 size={14} color="#495057" />
//                 </button>
//               )}
//             </div>
//           </div>
//         )}

//         {isEditingThisLabel ? (
//           <div className="form-group" style={{ margin: 0 }}>
//             <label style={{ fontSize: "11px", fontWeight: 600, color: "#495057", marginBottom: "4px" }}>Edit Label</label>
//             <input
//               type="text"
//               value={tempLabelValue}
//               onChange={(e) => setTempLabelValue(e.target.value)}
//               onBlur={saveLabelEdit}
//               onKeyDown={(e) => { if (e.key === 'Enter') saveLabelEdit(); }}
//               autoFocus
//               style={{
//                 height: "36px",
//                 fontSize: "13px",
//                 padding: "0 10px",
//                 border: "1.5px solid #099268",
//                 borderRadius: "8px",
//                 outline: "none"
//               }}
//             />
//           </div>
//         ) : (
//           isDefaultField(field.fieldname) ? renderDefaultField(field.fieldname, field.label) : renderCustomField({ fieldname: field.fieldname, label: field.label, fieldtype: field.fieldtype, options: field.options })
//         )}
//       </div>
//     );
//   };
//   if (loading) return (
//     <><style>{css}</style>
//       <div className="center"><div className="spinner" /></div></>
//   );

//   if (error) return (
//     <><style>{css}</style>
//       <div className="center">
//         <div className="error-box">
//           <p>{error}</p>
//           <button className="retry-btn" onClick={fetchLead}>Retry</button>
//         </div>
//       </div></>
//   );

//   return (
//     <>
//       <style>{css}</style>
//       <div className="lead-page">

//         {/* G——G—— Topbar G——G—— */}
//         <div className="topbar" style={{ borderBottom: 'none' }}>
//           <div className="topbar-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
//             <button className="menu-icon" onClick={() => navigate('/leadlist')}><ArrowLeft /></button>
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
//               <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//                 <span className="lead-title" style={{ margin: 0 }}>{form.organizationName || fullName || "Lead"}</span>
//                 {isDirty && <span className="not-saved-badge">Not Saved</span>}
//               </div>
//               <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', color: '#64748b', flexWrap: 'wrap', fontWeight: 500 }}>
//                 <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
//                   <User size={14} style={{ flexShrink: 0 }} /> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>{fullName ? `${fullName} — ` : ""}{form.leadOwner || "Assigned To"}</span>
//                 </span>
//                 <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
//                   <MapPin size={14} /> {form?.city || form?.country || "Location"}
//                 </span>
//                 <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
//                   <Clock size={14} /> Updated {lead?.updated_at ? new Date(lead.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'recently'}
//                 </span>
//               </div>
//             </div>
//           </div>
//           <div className="topbar-right">
//             <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>

//               {/* Status Dropdown */}
//               <div style={{ position: 'relative' }} ref={statusDropdownRef}>
//                 <button
//                   onClick={() => setShowStatusDropdown(!showStatusDropdown)}
//                   style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontWeight: 600, color: '#1e293b', cursor: 'pointer', whiteSpace: 'nowrap' }}>
//                   <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: form.status === 'Lead' ? '#099268' : form.status === 'Open' ? '#3b82f6' : form.status === 'Converted' ? '#10b981' : form.status === 'Do Not Contact' ? '#ef4444' : '#f59e0b' }} />
//                   {form.status || "Lead"}
//                   <ChevronDown size={16} color="#94a3b8" />
//                 </button>
//                 {showStatusDropdown && (
//                   <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', zIndex: 50, minWidth: '160px', padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
//                     {STATUS_OPTIONS.map((statusOption) => (
//                       <div
//                         key={statusOption}
//                         onClick={() => {
//                           handleChange('status', statusOption);
//                           setShowStatusDropdown(false);
//                         }}
//                         style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', background: form.status === statusOption ? '#f1f5f9' : 'transparent', color: '#1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s' }}
//                         onMouseEnter={(e) => { if (form.status !== statusOption) e.currentTarget.style.background = '#f8fafc'; }}
//                         onMouseLeave={(e) => { if (form.status !== statusOption) e.currentTarget.style.background = 'transparent'; }}
//                       >
//                         {statusOption}
//                         {form.status === statusOption && <CheckCircle size={14} color="#3b82f6" />}
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>

//               {/* Multipurpose Save/Create Button */}
//               {isDirty ? (
//                 <button className="save-btn" onClick={handleSave} disabled={saving}>
//                   {saving ? "Saving..." : "Save"}
//                 </button>
//               ) : (
//                 <div className="create-dropdown-container" style={{ position: 'relative' }}>
//                   <button
//                     className="save-btn"
//                     onClick={() => setShowCreateDropdown(!showCreateDropdown)}
//                   >
//                     Create <ChevronDown size={16} style={{ marginLeft: '4px' }} />
//                   </button>
//                   {showCreateDropdown && (
//                     <div style={{
//                       position: 'absolute', top: '100%', right: 0, background: 'white',
//                       border: '1px solid #e2e8f0', borderRadius: '10px',
//                       boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
//                       zIndex: 999,
//                       minWidth: '200px', padding: '8px 0', marginTop: '6px'
//                     }}>
//                       {/* Opportunity */}
//                       <div
//                         onClick={() => {
//                           setShowCreateDropdown(false);
//                           handleConvertToOpportunity();
//                         }}
//                         style={{ padding: '10px 18px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}
//                         onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
//                         onMouseLeave={e => e.currentTarget.style.background = 'white'}
//                       >
//                         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                           <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
//                           <circle cx="12" cy="12" r="3" />
//                         </svg>
//                         Opportunity
//                       </div>

//                       {/* Customer */}
//                       <div
//                         onClick={() => {
//                           window.history.pushState({ modal: 'customer' }, '');
//                           setShowCreateDropdown(false);
//                           setShowCreateCustomerModal(true);
//                         }}
//                         style={{ padding: '10px 18px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}
//                         onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
//                         onMouseLeave={e => e.currentTarget.style.background = 'white'}
//                       >
//                         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                           <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//                           <circle cx="9" cy="7" r="4" />
//                           <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
//                           <path d="M16 3.13a4 4 0 0 1 0 7.75" />
//                         </svg>
//                         Customer
//                       </div>

//                       {/* Quotation */}
//                       <div
//                         onClick={() => {
//                           setShowCreateDropdown(false);
//                           const quotationData = {
//                             lead_id: id,
//                             party: form?.organizationName || fullName || form?.firstName,
//                             customer_name: form?.organizationName || fullName || form?.firstName,
//                             company: form?.organizationName || form?.company,
//                             email: form?.email,
//                             phone: form?.phone || form?.mobileNo,
//                             mobile: form?.mobileNo,
//                             address: form?.addressLine1 ?
//                               `${form.addressLine1}${form.city ? ', ' + form.city : ''}${form.stateProvince ? ', ' + form.stateProvince : ''}` :
//                               '',
//                             address_line_1: form?.addressLine1 || '',
//                             address_line_2: form?.addressLine2 || '',
//                             city: form?.city || '',
//                             state: form?.stateProvince || '',
//                             country: form?.country || '',
//                             postal_code: form?.postalCode || '',
//                             currency: form?.currency || 'USD',
//                             source: form?.source || '',
//                             sales_person: form?.leadOwner || '',
//                             territory: form?.territory || '',
//                             industry: form?.industry || '',
//                             website: form?.website || '',
//                             notes: form?.notes || '',
//                             addresses: (form?.addressLine1 || form?.addressLine2 || form?.city || form?.country) ? [{
//                               id: "temp_lead_address",
//                               address_id: "temp_lead_address",
//                               address_title: (form?.organizationName || fullName || form?.firstName || '') + " - Address",
//                               address_type: form?.addressType || "Billing",
//                               address_line1: form?.addressLine1 || "",
//                               address_line2: form?.addressLine2 || "",
//                               city: form?.city || "",
//                               state: form?.stateProvince || "",
//                               country: form?.country || "India",
//                               postal_code: form?.postalCode || "",
//                               is_primary_address: true,
//                               is_billing_address: true,
//                               is_shipping_address: false
//                             }] : []
//                           };
//                           sessionStorage.setItem('quotationPrefillData', JSON.stringify(quotationData));
//                           saveCurrentState();
//                           sessionStorage.removeItem('quotationCreateFormState');
//                           navigate(`/quotations/new?lead_id=${id}`);
//                         }}
//                         style={{ padding: '10px 18px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}
//                         onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
//                         onMouseLeave={e => e.currentTarget.style.background = 'white'}
//                       >
//                         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
//                           <polyline points="14 2 14 8 20 8" />
//                           <line x1="16" y1="13" x2="8" y2="13" />
//                           <line x1="16" y1="17" x2="8" y2="17" />
//                           <polyline points="10 9 9 9 8 9" />
//                         </svg>
//                         Quotation
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               )}



//               {/* Action Button with Three Dots Menu */}
//               <div className="action-dropdown-container" style={{ position: 'relative' }}>
//                 <button className="tb-btn-icon" onClick={() => setShowActionDropdown(!showActionDropdown)}>
//                   <MoreVertical />
//                 </button>
//                 {showActionDropdown && (
//                   <div style={{
//                     position: 'absolute', top: '100%', right: 0, background: 'white',
//                     border: '1px solid #e2e8f0', borderRadius: '10px',
//                     boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 100,
//                     minWidth: '160px', padding: '8px 0', marginTop: '6px'
//                   }}>
//                     {/* Customize Form */}
//                     <div
//                       onClick={() => {
//                         setShowCustomizeModal(true);
//                         setShowActionDropdown(false);
//                       }}
//                       style={{
//                         padding: '10px 18px', cursor: 'pointer', fontSize: '14px',
//                         display: 'flex', alignItems: 'center', gap: '10px', transition: 'background 0.15s'
//                       }}
//                       onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
//                       onMouseLeave={e => e.currentTarget.style.background = 'white'}
//                     >
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2zm10-10V7a4 4 0 0 0-8 0v4h8z" />
//                       </svg>
//                       Customize Form
//                     </div>

//                     {/* Duplicate */}
//                     <div
//                       onClick={() => {
//                         setShowActionDropdown(false);
//                         const duplicateData = { ...form, id: null, series: null, created_at: null, updated_at: null };
//                         navigate('/lead/new', { state: { initialData: duplicateData, isEditing: false } });
//                       }}
//                       style={{
//                         padding: '10px 18px', cursor: 'pointer', fontSize: '14px',
//                         display: 'flex', alignItems: 'center', gap: '10px', transition: 'background 0.15s'
//                       }}
//                       onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
//                       onMouseLeave={e => e.currentTarget.style.background = 'white'}
//                     >
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                         <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
//                         <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
//                       </svg>
//                       Duplicate
//                     </div>

//                     {/* Print */}
//                     <div
//                       onClick={() => {
//                         window.print();
//                         setShowActionDropdown(false);
//                       }}
//                       style={{
//                         padding: '10px 18px', cursor: 'pointer', fontSize: '14px',
//                         display: 'flex', alignItems: 'center', gap: '10px', transition: 'background 0.15s'
//                       }}
//                       onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
//                       onMouseLeave={e => e.currentTarget.style.background = 'white'}
//                     >
//                       <Printer size={16} />
//                       Print
//                     </div>

//                     {/* Divider */}
//                     <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />

//                     {/* Delete */}
//                     <div
//                       onClick={async () => {
//                         setShowActionDropdown(false);
//                         if (window.confirm(`Are you sure you want to delete this lead?`)) {
//                           try {
//                             const token = localStorage.getItem('access_token');
//                             let url = `${API_BASE_URL}/leads/${id}`;
//                             if (companySchema) {
//                               url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
//                             }
//                             const response = await fetch(url, {
//                               method: 'DELETE',
//                               headers: { 'Authorization': `Bearer ${token}` }
//                             });
//                             if (response.ok) {
//                               alert('Lead deleted successfully');
//                               navigate('/leadlist');
//                             } else {
//                               const error = await response.json();
//                               alert(error.detail || "Failed to delete lead");
//                             }
//                           } catch (error) {
//                             console.error("Delete error:", error);
//                             alert("Network error. Please try again.");
//                           }
//                         }
//                       }}
//                       style={{
//                         padding: '10px 18px', cursor: 'pointer', fontSize: '14px',
//                         color: '#ef4444', display: 'flex', alignItems: 'center',
//                         gap: '10px', transition: 'background 0.15s'
//                       }}
//                       onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
//                       onMouseLeave={e => e.currentTarget.style.background = 'white'}
//                     >
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
//                       </svg>
//                       Delete
//                     </div>
//                   </div>
//                 )}
//               </div>

//             </div>
//           </div>
//         </div>

//         {/* G——G—— body G——G—— */}
//         {/* Lead Details Summary Row */}
//         <div style={{ padding: '0px 32px 0px 32px', background: '#fff' }}>
//           <div style={{
//             display: 'flex', justifyContent: 'space-between', background: '#fff',
//             padding: '12px 24px', borderRadius: '16px', border: '1px solid #e2e8f0',
//             flexWrap: 'wrap'
//           }}>
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
//               <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>LEAD ID</span>
//               <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{form?.series || (id !== 'new' ? id : 'LD-NEW')}</span>
//             </div>

//             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
//               <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>VALUE</span>
//               <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
//                 {form.estimatedValue ? new Intl.NumberFormat('en-US', { style: 'currency', currency: form.currency || 'USD', maximumFractionDigits: 0 }).format(form.estimatedValue).replace('—', '— ') : '-'}
//               </span>
//             </div>

//             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
//               <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>SOURCE</span>
//               <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{form.source || '-'}</span>
//             </div>
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative' }} ref={assignedToDropdownRef}>
//               <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>ASSIGNED TO</span>
//               <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => setShowAddToDoModal(true)}>
//                 <User size={14} color="#64748b" /> {form.assigned_to ? form.assigned_to.split('@')[0] : '-'}
//               </span>
//             </div>
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative' }} ref={tagsDropdownRef}>
//               <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>TAGS</span>
//               <div
//                 style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', minHeight: '24px' }}
//               >
//                 {tags && tags.length > 0 ? tags.map(tag => (
//                   <span key={tag.id} style={{ padding: '4px 12px', background: '#eff6ff', color: '#1e3a8a', borderRadius: '16px', fontSize: '12px', fontWeight: 600 }}>
//                     {tag.tag_name || tag.name}
//                   </span>
//                 )) : (
//                   <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>-</span>
//                 )}
//               </div>

//             </div>
//           </div>
//         </div>


//         <div className="body-wrap">
//           <button
//             className="sidebar-toggle-btn"
//             style={{ top: '20px', left: leftSidebarCollapsed ? '60px' : '308px', zIndex: 10, border: '1px solid #cbd5e1', background: '#fff' }}
//             onClick={() => setLeftSidebarCollapsed(p => !p)}
//           >
//             <ArrowLeft size={14} style={{ transform: leftSidebarCollapsed ? 'rotate(180deg)' : 'none' }} />
//           </button>

//           {/* -- Left Sidebar (Pipeline & Activity) -- */}
//           <div
//             className={`left-panel ${leftSidebarCollapsed ? 'collapsed' : ''}`}
//             style={{
//               width: leftSidebarCollapsed ? '72px' : '320px',
//               background: '#f8fafc',
//               padding: leftSidebarCollapsed ? '24px 12px' : '24px',
//               flexShrink: 0,
//               overflowY: 'auto',
//               borderRight: '1px solid #e2e8f0',
//               transition: 'all 0.3s ease'
//             }}
//           >

//             {/* Vertical Sub-Tabs */}
//             <div style={{ background: '#fff', borderRadius: '12px', padding: leftSidebarCollapsed ? '16px 8px' : '16px 12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
//               {!leftSidebarCollapsed && (
//                 <div style={{ padding: '0 12px 12px 12px', marginBottom: '4px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', color: '#1e293b', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
//                   <Grid size={16} /> DETAILS
//                 </div>
//               )}
//               <button
//                 type="button"
//                 onClick={() => { setActiveTab('Details'); setActiveTopTab('overview'); }}
//                 style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'overview' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'overview' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'overview' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
//               >
//                 <LayoutDashboard size={16} /> {!leftSidebarCollapsed && <span>Overview</span>}
//               </button>
//               <button
//                 type="button"
//                 onClick={() => { setActiveTab('Details'); setActiveTopTab('organization'); }}
//                 style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'organization' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'organization' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'organization' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
//               >
//                 <Briefcase size={16} /> {!leftSidebarCollapsed && <span>Organization Info</span>}
//               </button>
//               <button
//                 type="button"
//                 onClick={() => { setActiveTab('Details'); setActiveTopTab('additional'); }}
//                 style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'additional' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'additional' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'additional' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
//               >
//                 <Info size={16} /> {!leftSidebarCollapsed && <span>Additional Info</span>}
//               </button>
//               <button
//                 type="button"
//                 onClick={() => { setActiveTab('Details'); setActiveTopTab('team'); }}
//                 style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'team' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'team' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'team' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
//               >
//                 <Users size={16} /> {!leftSidebarCollapsed && <span>Team</span>}
//               </button>
//               <button
//                 type="button"
//                 onClick={() => { setActiveTab('Details'); setActiveTopTab('email'); }}
//                 style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'email' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'email' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'email' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
//               >
//                 <Mail size={16} /> {!leftSidebarCollapsed && <span>Email</span>}
//               </button>
//               <button
//                 type="button"
//                 onClick={() => { setActiveTab('Details'); setActiveTopTab('documents'); }}
//                 style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'documents' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'documents' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'documents' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
//               >
//                 <FileText size={16} /> {!leftSidebarCollapsed && <span>Documents</span>}
//               </button>

//               {/* Connections in left sidebar */}
//               <div style={{ position: 'relative' }} ref={connectionsDropdownRef}>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setActiveTab('Details');
//                     setActiveTopTab('connections');
//                     setShowConnectionsDropdown(!showConnectionsDropdown);
//                   }}
//                   style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'connections' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'connections' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'connections' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
//                 >
//                   <Link size={16} />
//                   {!leftSidebarCollapsed && <span>Connections</span>}
//                 </button>
//                 {showConnectionsDropdown && (
//                   <div style={{
//                     position: 'absolute', top: '100%', left: 0,
//                     background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px',
//                     marginTop: '8px', padding: '8px', width: '220px', zIndex: 50,
//                     boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
//                     display: 'flex', flexDirection: 'column', gap: '6px'
//                   }}>
//                     {[
//                       { label: 'Opportunity', count: opportunityCount, onOpen: () => navigate(`/opportunity?lead_id=${id}`), onAdd: () => handleConvertToOpportunity() },
//                       { label: 'Quotation', count: quotationCount, onOpen: () => navigate(`/quotations?lead_id=${id}`), onAdd: () => { sessionStorage.removeItem('quotationCreateFormState'); navigate(`/quotations/new?lead_id=${id}`); } },
//                     ].map(item => (
//                       <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
//                         <div
//                           onClick={() => {
//                             setShowConnectionsDropdown(false);
//                             sessionStorage.setItem('returnToLeadScreen', 'true');
//                             sessionStorage.setItem('activeTab', 'Details');
//                             sessionStorage.setItem('leadFormData', JSON.stringify(form));
//                             sessionStorage.setItem('leadId', id);
//                             item.onOpen();
//                           }}
//                           style={{
//                             flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
//                             padding: '8px 12px', background: '#f8fafc', borderRadius: '8px',
//                             cursor: 'pointer', fontSize: '13px', fontWeight: 500, color: '#1e293b',
//                             transition: 'background 0.15s'
//                           }}
//                           onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'}
//                           onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}
//                         >
//                           <span>{item.label}</span>
//                           <span style={{
//                             fontSize: '11px', fontWeight: 700, color: '#4361ee',
//                             background: '#e0e7ff', padding: '2px 8px', borderRadius: '12px'
//                           }}>
//                             {item.count || 0}
//                           </span>
//                         </div>
//                         <button
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             setShowConnectionsDropdown(false);
//                             item.onAdd();
//                           }}
//                           style={{
//                             background: '#f1f3f5', border: 'none', borderRadius: '6px',
//                             width: '30px', height: '30px', display: 'flex', alignItems: 'center',
//                             justifyContent: 'center', cursor: 'pointer', color: '#495057', flexShrink: 0
//                           }}
//                         >
//                           <Plus size={14} />
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>

//               {/* Call log in left sidebar */}
//               <button
//                 type="button"
//                 style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: 'transparent', color: '#64748b', fontWeight: 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
//               >
//                 <Phone size={16} />
//                 {!leftSidebarCollapsed && <span>Call log</span>}
//               </button>
//             </div>

//             {(() => {
//               const pipelineIndex = ['Converted'].includes(form.status) ? 4 :
//                 ['Quotation', 'Interested'].includes(form.status) ? 3 :
//                   ['Opportunity'].includes(form.status) ? 2 :
//                     ['Open', 'Replied'].includes(form.status) ? 1 : 0;
//               const stages = [
//                 'Lead captured',
//                 'First contact',
//                 'Qualification call',
//                 'Proposal sent',
//                 'Contract signed'
//               ];

//               return (
//                 <div style={{ background: '#fff', borderRadius: '12px', padding: leftSidebarCollapsed ? '20px 0' : '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
//                   <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: leftSidebarCollapsed ? '0' : '8px', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px' }}>
//                     <GitBranch size={18} />
//                     {!leftSidebarCollapsed && <span>Pipeline</span>}
//                   </h3>
//                   {!leftSidebarCollapsed && <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '16px' }}>Move this lead forward</p>}

//                   {!leftSidebarCollapsed && (
//                     <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
//                       {stages.map((stage, idx) => {
//                         const isCompleted = idx < pipelineIndex;
//                         const isCurrent = idx === pipelineIndex;

//                         return (
//                           <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: isCompleted || isCurrent ? '#099268' : '#94a3b8', width: '100%' }}>
//                             {isCompleted ? (
//                               <CheckCircle size={16} />
//                             ) : isCurrent ? (
//                               <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid #099268', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
//                                 <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#099268' }}></div>
//                               </div>
//                             ) : (
//                               <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid #cbd5e1' }}></div>
//                             )}
//                             <span style={{ fontWeight: isCurrent ? 600 : 500, fontSize: '14px', color: isCurrent ? '#1e293b' : 'inherit' }}>{stage}</span>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   )}
//                 </div>
//               );
//             })()}

//             <div style={{ background: '#fff', borderRadius: '12px', padding: leftSidebarCollapsed ? '20px 0' : '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
//               <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: leftSidebarCollapsed ? '0' : '16px', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px' }}>
//                 <History size={18} />
//                 {!leftSidebarCollapsed && <span>Recent activity</span>}
//               </h3>

//               {!leftSidebarCollapsed && (
//                 <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
//                   {activities.length > 0 ? activities.map((act, i) => {
//                     const initial = act.user_email ? act.user_email[0].toUpperCase() : 'U';
//                     const name = act.user_email === currentUserEmail ? 'You' : (act.user_email?.split('@')[0] || 'User');

//                     let actionText = 'performed an action';
//                     if (act.action === 'CREATE') actionText = 'created this lead';
//                     else if (act.action === 'UPDATE') {
//                       if (act.details && act.details !== 'details') {
//                         actionText = `updated ${act.details}`;
//                       } else if (act.description && act.description !== 'last edited this' && act.description !== 'updated lead information') {
//                         actionText = act.description;
//                       } else {
//                         actionText = 'updated the lead details';
//                       }
//                     }
//                     else if (act.action === 'NOTE_ADDED') actionText = 'added a note';
//                     else if (act.action === 'EMAIL_SENT') actionText = 'sent an email';
//                     else if (act.action === 'CALL_LOGGED') actionText = 'logged a call';
//                     else if (act.action === 'STATUS_CHANGED') actionText = `updated status to ${act.details || act.description || 'New Status'}`;
//                     else if (act.action === 'DOCUMENT_UPLOAD') actionText = `uploaded a document: ${act.description || act.details || ''}`;

//                     return (
//                       <div key={i} style={{ display: 'flex', gap: '12px', width: '100%' }}>
//                         <div style={{ width: '28px', height: '28px', flexShrink: 0, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, color: '#475569' }}>
//                           {initial}
//                         </div>
//                         <div>
//                           <div style={{ fontSize: '13px', color: '#1e293b' }}>
//                             <strong style={{ fontWeight: 600 }}>{name}</strong> {actionText}
//                           </div>
//                           <div style={{ fontSize: '11px', color: '#94a3b8' }}>
//                             {new Date(act.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   }) : (
//                     <div style={{ fontSize: '13px', color: '#94a3b8' }}>
//                       No recent activity found.
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="right-area">

//             {/* Horizontal Tabs Section */}
//             <div style={{
//               display: 'flex',
//               padding: '16px 40px 0',
//               gap: '24px',
//               borderBottom: '1px solid var(--border-color)',
//               background: '#fff'
//             }}>
//               {SECTIONS.map(s => (
//                 <button
//                   key={s}
//                   onClick={() => setActiveTab(s)}
//                   style={{
//                     display: 'flex', alignItems: 'center', gap: '8px',
//                     padding: '8px 0', background: 'transparent',
//                     border: 'none', borderBottom: activeTab === s ? '2px solid #099268' : '2px solid transparent',
//                     fontSize: '14px', fontWeight: activeTab === s ? '600' : '500',
//                     color: activeTab === s ? '#099268' : '#64748b',
//                     cursor: 'pointer', transition: 'all 0.2s'
//                   }}
//                 >
//                   {s === 'Details' && <FileText size={16} />}
//                   {s === 'Activities' && <Clock size={16} />}
//                   {s === 'Notes' && <MessageSquare size={16} />}
//                   {s === 'Connections' && <Share2 size={16} />}
//                   {s === 'Notes' ? 'Notes & Tags' : s}
//                 </button>
//               ))}
//             </div>

//             {/* Customize Form Button (moved inside right area for Details tab) */}
//             {activeTab === 'Details' && (
//               <div style={{
//                 display: 'flex',
//                 justifyContent: 'flex-end',
//                 padding: '16px 40px 0 40px',
//                 marginBottom: '8px'
//               }}>
//                 {/* Uncomment to enable customize mode */}
//                 {/* 
//         <button
//           type="button"
//           onClick={() => setIsCustomizeMode(!isCustomizeMode)}
//           style={{
//             padding: "8px 16px",
//             borderRadius: "8px",
//             fontSize: "13px",
//             fontWeight: 600,
//             cursor: "pointer",
//             background: isCustomizeMode ? "#099268" : "#ebfbee",
//             color: isCustomizeMode ? "#ffffff" : "#099268",
//             border: "1.5px solid",
//             borderColor: isCustomizeMode ? "#099268" : "#d3f9d8",
//             transition: "all 0.2s",
//             display: "flex",
//             alignItems: "center",
//             gap: "6px"
//           }}
//         >
//           <span><Settings size={14} /></span>
//           {isCustomizeMode ? "Exit Customise Mode" : "Customise Form"}
//         </button>
//         {isCustomizeMode && (
//           <button
//             type="button"
//             onClick={async () => {
//               if (window.confirm("Are you sure you want to reset the form layout to default? This will clear custom ordering and layout changes (but won't delete custom fields).")) {
//                 await saveCustomLayout(INITIAL_LAYOUT);
//               }
//             }}
//             style={{
//               marginLeft: "8px",
//               padding: "8px 16px",
//               borderRadius: "8px",
//               fontSize: "13px",
//               fontWeight: 600,
//               cursor: "pointer",
//               background: "#f1f3f5",
//               color: "#495057",
//               border: "1px solid #dee2e6",
//               transition: "all 0.2s"
//             }}
//           >
//             Reset Default Layout
//           </button>
//         )}
//         */}
//               </div>
//             )}

//             {activeTab === 'Details' && form && (
//               renderViewDetails()  // Remove viewMode conditional, just render this
//             )}

//             {activeTab === 'Activities' && (
//               <div style={{ padding: '32px' }}>

//                 {/* Top Action Buttons */}
//                 <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginBottom: '24px' }}>
//                   <button
//                     onClick={() => {
//                       window.history.pushState({ modal: 'newTask' }, '');
//                       setShowNewTaskModal(true);
//                     }}
//                     style={{
//                       display: 'flex', alignItems: 'center', gap: '8px',
//                       padding: '8px 18px', border: '1px solid #e2e6ea', borderRadius: '8px',
//                       background: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
//                       color: '#374151', fontFamily: 'inherit'
//                     }}
//                   >
//                     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                       <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" />
//                       <line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
//                     </svg>
//                     New Task
//                   </button>
//                   <button
//                     onClick={() => {
//                       window.history.pushState({ modal: 'newEvent' }, '');
//                       setShowNewEventModal(true);
//                     }}
//                     style={{
//                       display: 'flex', alignItems: 'center', gap: '8px',
//                       padding: '8px 18px', border: '1px solid #e2e6ea', borderRadius: '8px',
//                       background: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
//                       color: '#374151', fontFamily: 'inherit'
//                     }}
//                   >
//                     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                       <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
//                     </svg>
//                     New Event
//                   </button>
//                 </div>

//                 {/* Open Tasks & Open Events - Two Column Grid */}
//                 <div style={{
//                   display: 'grid', gridTemplateColumns: '1fr 1fr',
//                   background: 'white', borderRadius: '12px',
//                   border: '1px solid #e2e6ea', marginBottom: '24px', overflow: 'hidden'
//                 }}>
//                   {/* Left Column: Open Tasks */}
//                   <div style={{ padding: '24px 28px', borderRight: '1px solid #e2e6ea' }}>
//                     <div style={{
//                       fontSize: '16px', fontWeight: 600, color: '#111827',
//                       marginBottom: '20px', display: 'flex',
//                       alignItems: 'center', justifyContent: 'space-between'
//                     }}>
//                       <span>Open Tasks ({tasks.filter(t => t.status !== 'Completed').length})</span>
//                       <button
//                         onClick={() => {
//                           window.history.pushState({ modal: 'newTask' }, '');
//                           setShowNewTaskModal(true);
//                         }}
//                         style={{
//                           display: 'flex', alignItems: 'center', gap: '6px',
//                           padding: '6px 14px', background: '#f3f4f6', border: 'none',
//                           borderRadius: '6px', fontSize: '13px', fontWeight: 500,
//                           cursor: 'pointer', color: '#374151', fontFamily: 'inherit'
//                         }}
//                       >
//                         <Plus /> New Task
//                       </button>
//                     </div>

//                     {tasksLoading ? (
//                       <div style={{ textAlign: 'center', padding: '48px', color: '#9ca3af' }}>Loading tasks...</div>
//                     ) : tasks.filter(t => t.status !== 'Completed').length === 0 ? (
//                       <div style={{
//                         color: '#9ca3af', fontSize: '15px', textAlign: 'center',
//                         padding: '48px 24px', background: '#fafbfc',
//                         borderRadius: '12px', border: '1px dashed #e2e6ea'
//                       }}>
//                         No open tasks
//                       </div>
//                     ) : (
//                       <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
//                         {tasks.filter(t => t.status !== 'Completed').map((task) => (
//                           <div key={task.id} style={{
//                             padding: '18px 20px', background: '#ffffff',
//                             borderRadius: '12px', fontSize: '15px',
//                             color: '#1f2937', transition: 'all 0.2s',
//                             border: '1px solid #e9ecef', boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
//                           }}>
//                             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
//                               <span style={{ fontWeight: 600, fontSize: '16px', color: '#111827', flex: 1, paddingRight: '12px' }}>
//                                 {task.title}
//                               </span>
//                               <button
//                                 onClick={async () => { if (window.confirm(`Delete task "${task.title}"?`)) await deleteTask(task.id); }}
//                                 style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', opacity: 0.5 }}
//                               >
//                                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                                   <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 4V3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1" />
//                                 </svg>
//                               </button>
//                             </div>
//                             <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#6b7280' }}>
//                               {task.due_date && <span>Due: <strong>{formatDateTime(task.due_date)}</strong></span>}
//                               {task.assigned_to && <span>For: <strong>{task.assigned_to}</strong></span>}
//                               {task.attachments && (
//                                 <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
//                                   {task.attachments.split(',').filter(Boolean).map((file, idx) => (
//                                     <div key={idx} style={{
//                                       display: 'flex', alignItems: 'center', gap: '6px',
//                                       fontSize: '12px', color: '#4361ee', background: '#f0f4ff',
//                                       padding: '4px 10px', borderRadius: '6px', width: 'fit-content'
//                                     }}>
//                                       <Paperclip size={12} />
//                                       {file}
//                                     </div>
//                                   ))}
//                                 </div>
//                               )}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </div>

//                   {/* Right Column: Open Events */}
//                   <div style={{ padding: '32px' }}>
//                     <div style={{
//                       display: 'flex', alignItems: 'center', justifyContent: 'space-between',
//                       marginBottom: '24px'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
//                         <h3 style={{ fontFamily: 'Sora', fontSize: '20px', fontWeight: 800, color: '#1e293b', margin: 0 }}>
//                           Schedule
//                         </h3>
//                         {!gcalToken ? (
//                           <button
//                             onClick={() => googleLogin()}
//                             style={{
//                               display: 'flex', alignItems: 'center', gap: '8px',
//                               padding: '6px 14px', background: 'white', border: '1px solid #e2e8f0',
//                               borderRadius: '10px', fontSize: '12px', fontWeight: 700,
//                               cursor: 'pointer', color: '#374151', transition: 'all 0.2s',
//                               boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
//                             }}
//                           >
//                             <img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg" alt="" width="14" />
//                             Sync Google
//                           </button>
//                         ) : (
//                           <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//                             <button
//                               onClick={() => fetchGCalEvents(gcalToken)}
//                               style={{
//                                 display: 'flex', alignItems: 'center', gap: '8px',
//                                 padding: '6px 14px', background: '#f0fdf4', border: '1px solid #dcfce7',
//                                 borderRadius: '10px', fontSize: '12px', fontWeight: 700,
//                                 cursor: 'pointer', color: '#166534', transition: 'all 0.2s'
//                               }}
//                             >
//                               <RefreshCw size={14} className={gcalLoading ? 'animate-spin' : ''} />
//                               Connected
//                             </button>
//                             <button
//                               onClick={() => {
//                                 if (window.confirm("Disconnect Google Calendar?")) {
//                                   localStorage.removeItem('gcalToken');
//                                   setGcalToken(null);
//                                   setGcalEvents([]);
//                                 }
//                               }}
//                               style={{
//                                 background: 'none', border: 'none', color: '#94a3b8',
//                                 fontSize: '11px', fontWeight: 600, cursor: 'pointer',
//                                 textDecoration: 'underline'
//                               }}
//                             >
//                               Disconnect
//                             </button>
//                           </div>
//                         )}
//                       </div>
//                       <button
//                         onClick={() => { window.history.pushState({ modal: 'newEvent' }, ''); setShowNewEventModal(true); }}
//                         style={{
//                           display: 'flex', alignItems: 'center', gap: '8px',
//                           padding: '8px 16px', background: '#f1f5f9', border: 'none',
//                           borderRadius: '12px', fontSize: '13px', fontWeight: 700,
//                           cursor: 'pointer', color: '#475569'
//                         }}
//                       >
//                         <Plus size={16} /> New Event
//                       </button>
//                     </div>

//                     {(() => {
//                       if (eventsLoading || gcalLoading) return <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading...</div>;

//                       const uniqueCrmEvents = [];
//                       events.forEach(cev => {
//                         const isDuplicate = uniqueCrmEvents.find(u =>
//                           u.summary === cev.summary &&
//                           new Date(u.date).getTime() === new Date(cev.date).getTime()
//                         );
//                         if (!isDuplicate) uniqueCrmEvents.push({ ...cev, type: 'crm' });
//                       });

//                       const allEvents = [];
//                       const crmEventsCopy = [...uniqueCrmEvents];

//                       gcalEvents.forEach(gev => {
//                         const gStart = gev.start?.dateTime || gev.start?.date;
//                         const gMatch = crmEventsCopy.find(cev =>
//                           (cev.summary === gev.summary) &&
//                           Math.abs(new Date(cev.date).getTime() - new Date(gStart).getTime()) < 60000
//                         );
//                         if (gMatch) {
//                           gMatch.hangoutLink = gev.hangoutLink;
//                         } else {
//                           allEvents.push({ ...gev, type: 'gcal' });
//                         }
//                       });
//                       allEvents.push(...crmEventsCopy);

//                       if (allEvents.length === 0) {
//                         return (
//                           <div style={{ textAlign: 'center', padding: '40px 24px', background: '#fdfdfe', borderRadius: '24px', border: '2px dashed #e2e8f0' }}>
//                             <p style={{ color: '#64748b', fontSize: '14px', fontWeight: 600 }}>No events scheduled</p>
//                           </div>
//                         );
//                       }

//                       return (
//                         <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
//                           {allEvents.sort((a, b) => new Date(a.date || a.start?.dateTime || a.start?.date) - new Date(b.date || b.start?.dateTime || b.start?.date)).map((event, idx) => {
//                             const isGCal = event.type === 'gcal';
//                             const dateObj = new Date(event.date || event.start?.dateTime || event.start?.date);
//                             const hLink = event.hangoutLink || event.description?.match(/https:\/\/meet\.google\.com\/[a-z0-9-]+/)?.[0];

//                             return (
//                               <div key={idx} style={{
//                                 padding: '16px', background: 'white',
//                                 borderRadius: '16px', border: '1px solid #f1f5f9',
//                                 boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)',
//                                 position: 'relative'
//                               }}>
//                                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
//                                   <span style={{
//                                     padding: '3px 8px', fontSize: '9px', fontWeight: 800, borderRadius: '6px',
//                                     background: isGCal ? '#f0f9ff' : '#eef2ff', color: isGCal ? '#0369a1' : '#4338ca',
//                                     textTransform: 'uppercase'
//                                   }}>
//                                     {isGCal ? 'Google' : (event.category || 'CRM')}
//                                   </span>
//                                   {!isGCal && (
//                                     <button onClick={(e) => { e.stopPropagation(); deleteEvent(event.id); }}
//                                       style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
//                                       <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /></svg>
//                                     </button>
//                                   )}
//                                 </div>
//                                 <h5 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', margin: '0 0 4px 0' }}>{event.summary || event.title}</h5>
//                                 <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 12px 0' }}>{dateObj.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
//                                 {hLink && (
//                                   <a href={hLink} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: '#6366f1', color: 'white', borderRadius: '8px', fontSize: '11px', fontWeight: 700, textDecoration: 'none' }}>
//                                     <Video size={12} /> Join Meet
//                                   </a>
//                                 )}
//                               </div>
//                             );
//                           })}
//                         </div>
//                       );
//                     })()}

//                   </div>
//                 </div>

//                 {/* All Activities Section */}
//                 <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e6ea', overflow: 'hidden' }}>
//                   <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f3f5' }}>
//                     <span style={{ fontSize: '15px', fontWeight: 600, color: '#111827' }}>All Activities</span>
//                   </div>

//                   {/* Activity row header */}
//                   <div style={{
//                     display: 'flex', alignItems: 'center', justifyContent: 'space-between',
//                     padding: '14px 24px', borderBottom: '1px solid #f1f3f5'
//                   }}>
//                     <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>Activity</span>
//                     <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
//                       {/* Toggle */}
//                       <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#6b7280' }}>
//                         Show all activity
//                         <div
//                           onClick={() => setShowAllActivity(prev => !prev)}
//                           style={{
//                             width: '40px', height: '22px', borderRadius: '11px', cursor: 'pointer',
//                             background: showAllActivity ? '#111827' : '#d1d5db',
//                             position: 'relative', transition: 'background 0.2s'
//                           }}
//                         >
//                           <div style={{
//                             position: 'absolute', top: '3px',
//                             left: showAllActivity ? '21px' : '3px',
//                             width: '16px', height: '16px', borderRadius: '50%',
//                             background: 'white', transition: 'left 0.2s'
//                           }} />
//                         </div>
//                       </div>
//                       {/* New Email */}
//                       <button
//                         onClick={() => setShowNewEmailBox(prev => !prev)}
//                         style={{
//                           display: 'flex', alignItems: 'center', gap: '6px',
//                           padding: '6px 14px', border: '1px solid #e2e6ea', borderRadius: '7px',
//                           background: 'white', fontSize: '13px', fontWeight: 500,
//                           cursor: 'pointer', color: '#374151', fontFamily: 'inherit'
//                         }}
//                       >
//                         + New Email
//                       </button>
//                     </div>
//                   </div>

//                   {/* New Email Box */}
//                   {showNewEmailBox && (
//                     <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f3f5', background: '#f9fafb' }}>
//                       <input
//                         type="text" placeholder="Subject"
//                         style={{
//                           width: '100%', marginBottom: '10px', padding: '8px 12px',
//                           border: '1.5px solid #e2e6ea', borderRadius: '8px',
//                           fontSize: '14px', fontFamily: 'inherit', outline: 'none'
//                         }}
//                       />
//                       <textarea
//                         placeholder="Write your email..."
//                         rows={4}
//                         style={{
//                           width: '100%', padding: '8px 12px', border: '1.5px solid #e2e6ea',
//                           borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit',
//                           outline: 'none', resize: 'vertical'
//                         }}
//                       />
//                       <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
//                         <button onClick={() => setShowNewEmailBox(false)}
//                           style={{ padding: '7px 18px', borderRadius: '7px', border: '1px solid #e2e6ea', background: 'white', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px' }}>
//                           Cancel
//                         </button>
//                         <button
//                           style={{ padding: '7px 18px', borderRadius: '7px', border: 'none', background: '#111827', color: 'white', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', fontWeight: 600 }}>
//                           Send
//                         </button>
//                       </div>
//                     </div>
//                   )}

//                   {/* Activity Log - From Database */}
//                   <div style={{ padding: '16px 24px' }}>
//                     {activitiesLoading ? (
//                       <div style={{ color: '#9ca3af', fontSize: '14px', padding: '12px 0' }}>
//                         Loading activities...
//                       </div>
//                     ) : activities.length > 0 ? (
//                       (() => {
//                         const activitiesToShow = showAllActivity ? activities : activities.slice(0, 5);

//                         return activitiesToShow.map((activity, i) => {
//                           const userDisplayName = activity.user_email === currentUserEmail ? 'You' : activity.user_email;

//                           let displayDescription = '';
//                           switch (activity.action) {
//                             case 'CREATE':
//                               displayDescription = 'created this lead';
//                               break;
//                             case 'UPDATE':
//                               if (activity.description && activity.description !== 'last edited this' && activity.description !== 'updated lead information') {
//                                 displayDescription = activity.description;
//                               } else {
//                                 displayDescription = 'updated lead information';
//                               }
//                               break;
//                             case 'TASK':
//                               displayDescription = 'added a task';
//                               break;
//                             case 'TASK_DELETE':
//                               displayDescription = 'deleted a task';
//                               break;
//                             case 'EVENT':
//                               displayDescription = 'added an event';
//                               break;
//                             case 'EVENT_DELETE':
//                               displayDescription = 'deleted an event';
//                               break;
//                             case 'NOTE':
//                               displayDescription = 'added a note';
//                               break;
//                             case 'NOTE_EDIT':
//                               displayDescription = 'edited a note';
//                               break;
//                             case 'NOTE_DELETE':
//                               displayDescription = 'deleted a note';
//                               break;
//                             case 'DOCUMENT_UPLOAD':
//                               displayDescription = `uploaded a document: ${activity.description || activity.details || ''}`;
//                               break;
//                             default:
//                               displayDescription = activity.description || 'made a change';
//                           }

//                           return (
//                             <div key={activity.id || i} style={{
//                               display: 'flex', alignItems: 'flex-start', gap: '12px',
//                               padding: '10px 0',
//                               borderBottom: i < activitiesToShow.length - 1 ? '1px solid #f1f3f5' : 'none'
//                             }}>
//                               <div style={{
//                                 width: '8px',
//                                 height: '8px',
//                                 borderRadius: '50%',
//                                 background: '#099268',
//                                 marginTop: '6px',
//                                 flexShrink: 0
//                               }} />
//                               <div style={{ fontSize: '14px', color: '#374151', flex: 1 }}>
//                                 <span style={{ fontWeight: 500 }}>
//                                   {userDisplayName}
//                                 </span>
//                                 {' '}
//                                 <span style={{ color: '#6b7280' }}>
//                                   {displayDescription}
//                                 </span>
//                                 <span style={{ color: '#9ca3af', marginLeft: '8px', fontSize: '12px' }}>
//                                    {timeAgo(activity.created_at)}
//                                 </span>
//                               </div>
//                             </div>
//                           );
//                         });
//                       })()
//                     ) : (
//                       <div style={{ color: '#9ca3af', fontSize: '14px', padding: '12px 0' }}>
//                         No activity to show
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 {/* New Task Modal */}
//                 {showNewTaskModal && (
//                   <NewTaskModal
//                     onClose={() => setShowNewTaskModal(false)}
//                     onSubmit={async (task) => {
//                       const success = await createTask(task);
//                       if (success) {
//                         setShowNewTaskModal(false);
//                       }
//                     }}
//                     users={users}
//                     onRefreshUsers={fetchUsers}
//                     usersLoading={usersLoading}
//                     timezone="Asia/Kolkata"
//                     leadId={id}
//                     onUploadSuccess={() => { fetchAttachments(); fetchActivities(); }}
//                   />
//                 )}

//                 {showNewEventModal && (
//                   <NewEventModal
//                     onClose={() => setShowNewEventModal(false)}
//                     onSubmit={async (event) => {
//                       const success = await createEvent(event);
//                       if (success) {
//                         setShowNewEventModal(false);
//                       }
//                     }}
//                     users={users}
//                     onRefreshUsers={fetchUsers}
//                     usersLoading={usersLoading}
//                     timezone="Asia/Kolkata"
//                     leadId={id}
//                     onUploadSuccess={() => { fetchAttachments(); fetchActivities(); }}
//                   />
//                 )}
//               </div>
//             )}

//             {activeTab === 'Notes' && (
//               <div style={{ padding: '20px', background: '#f8fafc', minHeight: '100%', width: '100%' }}>

//                 {/* Tags Section in Notes */}
//                 <div style={{ marginBottom: '20px', background: '#fff', borderRadius: '8px', border: '1px solid #e2e6ea', position: 'relative', overflow: 'visible' }} ref={notesTagsDropdownRef}>
//                   <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderBottom: '1px solid #e2e6ea', width: '100%' }}>
//                     <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
//                         <line x1="7" y1="7" x2="7.01" y2="7" />
//                       </svg>
//                       Tags
//                     </span>
//                     <div style={{ position: 'relative' }}>
//                       <button
//                         onClick={() => setShowTagsDropdown(!showTagsDropdown)}
//                         style={{ background: 'none', border: 'none', color: '#4361ee', cursor: 'pointer', fontSize: '13px', fontWeight: 500 }}
//                       >
//                         + Add Tags
//                       </button>

//                       {showTagsDropdown && (
//                         <div style={{
//                           position: 'absolute', top: '100%', right: 0, width: '280px', zIndex: 150,
//                           background: '#fff', border: '1.5px solid #dee2e6', borderRadius: '12px',
//                           marginTop: '8px', padding: '16px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
//                         }}>
//                           <div style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b', marginBottom: '12px' }}>Tags</div>
//                           <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
//                             {tags.length > 0 ? (
//                               tags.map(tag => (
//                                 <div
//                                   key={tag.id}
//                                   style={{
//                                     display: 'inline-flex', alignItems: 'center', gap: '6px',
//                                     padding: '4px 10px', background: '#f1f5f9', borderRadius: '16px',
//                                     fontSize: '12px', fontWeight: 500, color: '#334155'
//                                   }}
//                                 >
//                                   {tag.tag_name || tag.name}
//                                   <button
//                                     onClick={(e) => { e.stopPropagation(); handleRemoveTag(tag.id); }}
//                                     style={{
//                                       background: 'none', border: 'none', padding: 0, cursor: 'pointer',
//                                       display: 'flex', alignItems: 'center', color: '#94a3b8'
//                                     }}
//                                     onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
//                                     onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
//                                   >
//                                     <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                                       <line x1="18" y1="6" x2="6" y2="18" />
//                                       <line x1="6" y1="6" x2="18" y2="18" />
//                                     </svg>
//                                   </button>
//                                 </div>
//                               ))
//                             ) : (
//                               <div style={{ fontSize: '12px', color: '#94a3b8', width: '100%', textAlign: 'center', padding: '8px 0' }}>
//                                 No tags added yet
//                               </div>
//                             )}
//                           </div>
//                           <div style={{ display: 'flex', gap: '8px' }}>
//                             <input
//                               type="text"
//                               value={newTagInput}
//                               onChange={(e) => setNewTagInput(e.target.value)}
//                               onKeyDown={(e) => { if (e.key === 'Enter') handleAddTag(); }}
//                               placeholder="Add a tag..."
//                               style={{
//                                 flex: 1, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '8px',
//                                 fontSize: '13px', outline: 'none'
//                               }}
//                               onFocus={(e) => e.target.style.borderColor = '#4361ee'}
//                               onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
//                             />
//                             <button
//                               onClick={handleAddTag}
//                               style={{
//                                 padding: '8px 12px', background: '#099268', color: '#fff', border: 'none',
//                                 borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer'
//                               }}
//                             >
//                               Add
//                             </button>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>

                  
//                     <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', minHeight: '28px', alignItems: 'center' }}>
//                       {tags && tags.length > 0 ? tags.map(tag => (
//                         <span key={tag.id} style={{ padding: '4px 12px', background: '#eff6ff', color: '#1e3a8a', borderRadius: '16px', fontSize: '12px', fontWeight: 600 }}>
//                           {tag.tag_name || tag.name}
//                         </span>
//                       )) : (
//                         <span style={{ fontSize: '13px', color: '#94a3b8' }}>No tags added yet. Click Add Tags to add one.</span>
//                       )}
//                     </div>
//                 </div>

//                 {/* Notes Section Container */}
//                 <div style={{
//                   width: '100%',
//                   border: '1px solid #e2e6ea',
//                   borderRadius: '8px',
//                   background: '#fff',
//                   overflow: 'hidden'
//                 }}>
//                   {/* Notes Header & New Note Button */}
//                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid #e2e6ea', width: '100%' }}>
//                     <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
//                         <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
//                       </svg>
//                       Notes
//                     </span>
//                     {!isAddingNote && notes.length > 0 && (
//                       <button
//                         onClick={() => { setShowAddNoteModal(true); setEditingNoteId(null); }}
//                         style={{
//                           background: 'none', border: 'none', color: '#4361ee',
//                           cursor: 'pointer', fontSize: '13px',
//                           display: 'flex', alignItems: 'center', gap: '6px',
//                           fontWeight: '500'
//                         }}
//                       >
//                         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
//                           <line x1="12" y1="5" x2="12" y2="19" />
//                           <line x1="5" y1="12" x2="19" y2="12" />
//                         </svg>
//                         New Note
//                       </button>
//                     )}
//                   </div>

//                   {/* When there are NO notes - Show clickable empty state */}
//                   {notes.length === 0 && !isAddingNote && (
//                     <div
//                       onClick={() => { setShowAddNoteModal(true); setEditingNoteId(null); }}
//                       style={{
//                         padding: '60px 24px',
//                         cursor: 'pointer',
//                         display: 'flex',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         color: '#9ca3af',
//                         fontSize: '14px',
//                         minHeight: '200px',
//                         transition: 'all 0.2s',
//                         background: '#fff'
//                       }}
//                       onMouseEnter={e => e.currentTarget.style.background = '#fafbfc'}
//                       onMouseLeave={e => e.currentTarget.style.background = 'white'}
//                     >
//                       <div style={{ textAlign: 'center' }}>
//                         <div style={{ marginBottom: '8px' }}>
//                           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
//                             <line x1="12" y1="5" x2="12" y2="19" />
//                             <line x1="5" y1="12" x2="19" y2="12" />
//                           </svg>
//                         </div>
//                         <span>No notes yet. Click here to start.</span>
//                       </div>
//                     </div>
//                   )}

//                   {/* When adding/editing a note - Show editor */}
//                   {isAddingNote && (
//                     <div style={{
//                       padding: '24px',
//                       background: '#fafbfc'
//                     }}>
//                       <textarea
//                         autoFocus
//                         className="note-textarea"
//                         placeholder="Type your note here..."
//                         value={noteInput}
//                         onChange={(e) => setNoteInput(e.target.value)}
//                         style={{
//                           width: '100%',
//                           border: '1px solid #e2e6ea',
//                           borderRadius: '8px',
//                           padding: '12px 16px',
//                           minHeight: '120px',
//                           fontSize: '15px',
//                           lineHeight: '1.6',
//                           color: '#1a1a1a',
//                           resize: 'vertical',
//                           fontFamily: 'inherit',
//                           outline: 'none'
//                         }}
//                         onFocus={e => e.target.style.borderColor = '#099268'}
//                         onBlur={e => e.target.style.borderColor = '#e2e6ea'}
//                       />
//                       <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '12px' }}>
//                         <button
//                           className="tb-btn"
//                           style={{ padding: '8px 20px', fontSize: '13px' }}
//                           onClick={() => { setIsAddingNote(false); setEditingNoteId(null); setNoteInput(""); }}>
//                           Cancel
//                         </button>
//                         <button
//                           className="save-btn"
//                           style={{ padding: '8px 25px', fontSize: '13px', background: '#111827' }}
//                           onClick={handleSaveNote}>
//                           {editingNoteId ? "Update Note" : "Save Note"}
//                         </button>
//                       </div>
//                     </div>
//                   )}

//                   {/* When there ARE notes - Show notes list */}
//                   {notes.length > 0 && !isAddingNote && (
//                     <div>
//                       {notes.map((note, index) => (
//                         <div key={note.id} style={{
//                           display: 'flex',
//                           padding: '20px 24px',
//                           borderBottom: index === notes.length - 1 ? 'none' : '1px solid #f1f3f5',
//                           alignItems: 'flex-start',
//                         }}>
//                           {/* Left: Avatar */}
//                           <div style={{ marginRight: '16px' }}>
//                             <div style={{
//                               width: '36px', height: '36px', borderRadius: '50%',
//                               background: '#d1fae5', color: '#059669',
//                               display: 'flex', alignItems: 'center', justifyContent: 'center',
//                               fontSize: '14px', fontWeight: '700'
//                             }}>
//                               {(note.user_email?.[0] || 'A').toUpperCase()}
//                             </div>
//                           </div>

//                           {/* Middle: Content */}
//                           <div style={{ flex: 1 }}>
//                             <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
//                               <span style={{ fontWeight: '600', fontSize: '14px', color: '#111827' }}>
//                                 {note.user_email || 'User'}
//                               </span>
//                               <span style={{ fontSize: '12px', color: '#9ca3af' }}>
//                                 {new Date(note.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })},
//                                 {" " + new Date(note.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
//                               </span>
//                             </div>
//                             <div
//                               style={{ color: '#4b5563', fontSize: '14px', lineHeight: '1.6' }}
//                               dangerouslySetInnerHTML={{ __html: note.content }}
//                             />
//                           </div>

//                           {/* Right: Actions */}
//                           <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
//                             <button
//                               onClick={() => startEditNote(note)}
//                               style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}
//                               title="Edit"
//                             >
//                               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                                 <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
//                                 <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
//                               </svg>
//                             </button>
//                             <button
//                               onClick={() => deleteNote(note.id)}
//                               style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}
//                               title="Delete"
//                             >
//                               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                                 <polyline points="3 6 5 6 21 6" />
//                                 <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
//                               </svg>
//                             </button>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}

//           </div>
//           <button
//             className="sidebar-toggle-btn"
//             style={{ top: '20px', right: rightSidebarCollapsed ? '0px' : '308px', zIndex: 50 }}
//             onClick={() => setRightSidebarCollapsed(p => !p)}
//           >
//             <ArrowRight size={14} style={{ transform: rightSidebarCollapsed ? 'rotate(180deg)' : 'none' }} />
//           </button>

//           <div className={`right-sidebar ${rightSidebarCollapsed ? 'collapsed' : ''}`}>
//             <div className="crm-panel-breadcrumb">{lead?.series || form.series}</div>

//             <div className="crm-panel-header">
//               <div
//                 className="crm-panel-avatar"
//                 style={{
//                   cursor: 'pointer',
//                   backgroundColor: '#f1f5f9', // light grayish blue
//                   backgroundImage: form.image ? `url(${form.image})` : 'none',
//                   backgroundSize: 'cover',
//                   backgroundPosition: 'center',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   color: '#64748b', // darker gray for the text
//                   border: '1px dashed #cbd5e1',
//                   position: 'relative'
//                 }}
//                 onClick={() => document.getElementById('avatar-upload').click()}
//                 title="Click to upload image"
//               >
//                 {!form.image && <span style={{ fontSize: '24px', fontWeight: 'bold' }}>{initials}</span>}

//                 <div style={{
//                   position: 'absolute',
//                   bottom: '-4px',
//                   right: '-4px',
//                   background: '#ffffff',
//                   borderRadius: '50%',
//                   padding: '4px',
//                   border: '1px solid #e2e8f0',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
//                 }}>
//                   <Camera size={14} color="#64748b" />
//                 </div>
//                 <input
//                   id="avatar-upload"
//                   type="file"
//                   accept="image/*"
//                   style={{ display: 'none' }}
//                   onChange={(e) => {
//                     const file = e.target.files[0];
//                     if (file) {
//                       const reader = new FileReader();
//                       reader.onloadend = () => {
//                         handleChange('image', reader.result);
//                       };
//                       reader.readAsDataURL(file);
//                     }
//                   }}
//                 />
//               </div>
//               <div className="crm-panel-name">{fullName || "Lead"}</div>
//               <div className="crm-panel-icon-row">
//                 <a className="crm-icon-btn" href={form.phone ? `tel:${form.phone}` : undefined} title="Call">
//                   <Phone size={15} />
//                 </a>
//                 <button className="crm-icon-btn" title="Email" onClick={() => setShowSendEmailModal(true)}>
//                   <Mail size={15} />
//                 </button>
//                 <button
//                   className="crm-icon-btn danger"
//                   title="Delete"
//                   onClick={async () => {
//                     if (window.confirm("Are you sure you want to delete this lead?")) {
//                       const token = localStorage.getItem('access_token');
//                       const res = await fetch(`${API_BASE_URL}/leads/${id}`, {
//                         method: 'DELETE',
//                         headers: { 'Authorization': `Bearer ${token}` }
//                       });
//                       if (res.ok) navigate('/leadlist');
//                     }
//                   }}
//                 >
//                   <Trash2 size={15} />
//                 </button>
//                 <button
//                   className="crm-icon-btn"
//                   title="Customize Sidebar Fields"
//                   onClick={() => setShowFormBuilder(true)}
//                 >
//                   <Pencil size={14} />
//                 </button>
//               </div>
//             </div>

//             {getActiveSidebarLayout().map((section) => (
//               <div key={section.key}>
//                 <div className="crm-section-toggle" onClick={() => toggleSection(section.key)}>
//                   <div className="crm-section-toggle-left">
//                     <ChevronRight size={14} className="chevron" style={{ transform: collapsed[section.key] ? 'rotate(0deg)' : 'rotate(90deg)' }} />
//                     {section.label}
//                   </div>
//                 </div>
//                 {!collapsed[section.key] && (
//                   <div>
//                     {section.fields.map((field) => {
//                       if (field.is_custom) {
//                         const value = form.custom_fields?.[field.fieldname] || "";
//                         const opts = field.fieldtype === "Select"
//                           ? (field.options || "").split(",").map(o => o.trim()).filter(Boolean)
//                           : null;
//                         return (
//                           <EditableField
//                             key={field.fieldname}
//                             label={field.label}
//                             value={field.fieldtype === "Check" ? (value ? "Yes" : "No") : value}
//                             onChange={v => handleCustomChange(field.fieldname, field.fieldtype === "Check" ? v === "Yes" : v)}
//                             options={field.fieldtype === "Check" ? ["Yes", "No"] : opts}
//                             type={field.fieldtype === "Date" ? "date" : "text"}
//                             placeholder={`Add ${field.label}...`}
//                           />
//                         );
//                       }
//                       const config = SIDEBAR_FIELD_CONFIG[field.fieldname] || {};
//                       const rawValue = form[field.fieldname];
//                       const value = config.boolField ? (rawValue ? "Yes" : "No") : rawValue;
//                       const displayLabel = field.fieldname === "stateProvince" ? getStateFieldLabel(form.country) : field.label;
//                       return (
//                         <EditableField
//                           key={field.fieldname}
//                           label={field.label}
//                           value={value}
//                           onChange={(v) => {
//                             if (config.boolField) return handleChange(field.fieldname, v === "Yes");
//                             if (config.transform) return handleChange(field.fieldname, config.transform(v));
//                             return handleChange(field.fieldname, v);
//                           }}
//                           options={config.boolField ? ["Yes", "No"] : config.options}
//                           type={config.type || "text"}
//                           placeholder={`Add ${field.label}...`}
//                         />
//                       );
//                     })}
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>

//         </div>
//       </div>



//       {showCreateUserModal && (
//         <div className="modal-overlay" onClick={() => {
//           setShowCreateUserModal(false);
//         }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 1100, overflowY: 'auto', padding: '40px 20px' }}>
//           <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', maxWidth: '100%', flexWrap: 'wrap', justifyContent: 'center' }}>
//             {/* Create New User Form */}
//             <div style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '100%', padding: 0, overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
//               <CreateUserModal
//                 isOpen={showCreateUserModal}
//                 onClose={() => setShowCreateUserModal(false)}
//                 onSubmit={async (newUser) => {
//                   await fetchUsers();
//                   if (!form.leadOwner) {
//                     handleChange('leadOwner', newUser.email);
//                   } else {
//                     const currentTeam = form.custom_fields?.team || [];
//                     if (newUser.email !== form.leadOwner && !currentTeam.find(t => t.email === newUser.email)) {
//                       handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: newUser.email, role: 'Viewer' }] });
//                     }
//                   }
//                   setShowCreateUserModal(false);
//                 }}
//                 isEditing={false}
//                 initialData={null}
//               />
//             </div>

//             {/* Existing Users List */}
//             <div style={{ background: '#fff', borderRadius: '20px', width: '380px', maxWidth: '100%', padding: '24px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', display: 'flex', flexDirection: 'column', maxHeight: '80vh' }}>
//               <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#0f172a' }}>Or select existing user</h3>
//               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px', marginBottom: '16px' }}>
//                 <Search size={15} color="#94a3b8" />
//                 <input
//                   type="text"
//                   placeholder="Search existing users..."
//                   value={colleagueSearch}
//                   onChange={e => setColleagueSearch(e.target.value)}
//                   style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', color: '#1e293b', width: '100%' }}
//                 />
//               </div>
//               <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', paddingRight: '4px' }}>
//                 {users.filter(u => {
//                   const q = colleagueSearch.toLowerCase();
//                   return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
//                 }).map(u => {
//                   const initials = `${u.first_name?.[0] || ''}${u.last_name?.[0] || ''}` || u.email?.[0]?.toUpperCase() || 'U';
//                   const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;
//                   const isSelected = form.leadOwner === u.email || (form.custom_fields?.team || []).find(t => t.email === u.email);

//                   return (
//                     <div
//                       key={u.id}
//                       onClick={() => {
//                         if (!form.leadOwner) {
//                           handleChange('leadOwner', u.email);
//                         } else {
//                           const currentTeam = form.custom_fields?.team || [];
//                           if (u.email !== form.leadOwner && !currentTeam.find(t => t.email === u.email)) {
//                             handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: u.email, role: 'Viewer' }] });
//                           }
//                         }
//                         setShowCreateUserModal(false);
//                       }}
//                       style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', background: isSelected ? '#f0fdf4' : 'transparent', border: isSelected ? '1px solid #bbf7d0' : '1px solid transparent', transition: 'all 0.15s' }}
//                       onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f8fafc'; }}
//                       onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
//                     >
//                       <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: isSelected ? '#d1fae5' : '#e0e7ff', color: isSelected ? '#059669' : '#4361ee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
//                         {initials}
//                       </div>
//                       <div style={{ flex: 1, minWidth: 0 }}>
//                         <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{fullName}</div>
//                         <div style={{ fontSize: '12px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
//                       </div>
//                       {isSelected && <CheckCircle size={16} color="#059669" />}
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}



//       {/* DIRECT CREATE */}

//       {showCreateOpportunityModal && (
//         <CreateOpportunityModal
//           isOpen={showCreateOpportunityModal}
//           onClose={() => {
//             console.log("Closing opportunity modal from + button");
//             setShowCreateOpportunityModal(false);
//             // Clear any saved state
//             sessionStorage.removeItem('opportunityModalFormData');
//             sessionStorage.removeItem('opportunityModalOpen');
//           }}
//           onSubmit={async (formData) => {
//             console.log("Saving new opportunity from lead:", formData);
//             // three
//             try {
//               const payload = {
//                 ...formData,          // Spreads all fields built by the modal
//                 lead_id: id,          // Current Lead ID link cheyyunnu
//                 opportunity_from: "Lead"
//               };

//               const token = localStorage.getItem('access_token');
//               const searchParams = new URLSearchParams(window.location.search);
//               const schemaParam = searchParams.get('schema');
//               let url = `${API_BASE_URL}/opportunities`;
//               if (schemaParam) {
//                 url = `${API_BASE_URL}/opportunities?company_schema=${schemaParam}`;
//               }

//               const response = await fetch(url, {
//                 method: "POST",
//                 headers: {
//                   "Content-Type": "application/json",
//                   "Authorization": token ? `Bearer ${token}` : ""
//                 },
//                 body: JSON.stringify(payload),
//               });

//               if (!response.ok) throw new Error("Failed to create opportunity");
//               const savedOpportunity = await response.json();
//               console.log("Opportunity successfully saved:", savedOpportunity);

//               // Update lead status to Opportunity
//               try {
//                 const statusRes = await fetch(`${API_BASE_URL}/leads/${id}/status`, {
//                   method: "PUT",
//                   headers: {
//                     "Content-Type": "application/json",
//                     "Authorization": token ? `Bearer ${token}` : ""
//                   },
//                   body: JSON.stringify({ status: "Opportunity" }),
//                 });
//                 if (statusRes.ok) {
//                   await fetchLead();
//                 }
//               } catch (e) {
//                 console.error("Failed to update lead status during conversion:", e);
//               }

//               // two
//               // Immediately update count & recent opportunities
//               setOpportunityCount(prev => prev + 1);
//               setRecentOpportunities(prev => [savedOpportunity, ...prev]);

//               // setShowCreateOpportunityModal(false);
//               alert("Opportunity successfully created!");
//               // navigate('/opportunity');

//             } catch (error) {
//               console.error("Failed to create opportunity:", error);
//               alert("Failed to create opportunity: " + error.message);
//               // setShowCreateOpportunityModal(false);
//             }
//           }}

//           initialData={{
//             title: "",
//             party: form?.organizationName || fullName || form?.firstName,
//             leadName: form?.organizationName || fullName || form?.firstName,
//             company: form?.organizationName || form?.company,
//             source: form?.source,
//             opportunityOwner: form?.leadOwner,
//             assignedTo: form?.assigned_to,
//             assigned_to: form?.assigned_to,
//             lead_id: id,
//             industry: form?.industry,
//             marketSegment: form?.marketSegment,
//             territory: form?.territory,
//             country: form?.country,
//             stateProvince: form?.stateProvince,
//             city: form?.city,
//             website: form?.website,
//             annualRevenue: form?.annualRevenue,
//             noOfEmployees: form?.noOfEmployees,
//             opportunity_from: "Lead",
//             status: "Open",
//             probability: 50,
//             email: form?.email,
//             contactEmail: form?.email,
//             phone: form?.phone || form?.mobileNo,
//             contactPhone: form?.phone || form?.mobileNo,
//             contactPerson: fullName || form?.firstName,
//           }}
//           isEditing={false}
//         />
//       )}






//       {/* CONVERT */}
//       {isConvertModalOpen && (
//         <CreateOpportunityModal
//           isOpen={isConvertModalOpen}
//           onClose={() => {
//             setIsConvertModalOpen(false);
//             setConvertModalData(null);
//             sessionStorage.removeItem('leadModalFormData');
//             sessionStorage.removeItem('leadModalOpen');
//             sessionStorage.removeItem('navigatingFromModal');
//           }}
//           onSubmit={async (formData) => {
//             console.log("Converting lead to opportunity with data:", formData);
//             try {
//               const payload = {
//                 ...formData,          // Spreads all fields built by the modal
//                 lead_id: id,          // Current Lead ID link cheyyunnu
//                 opportunity_from: "Lead"
//               };

//               const token = localStorage.getItem('access_token');
//               const searchParams = new URLSearchParams(window.location.search);
//               const schemaParam = searchParams.get('schema');
//               let url = `${API_BASE_URL}/opportunities`;
//               if (schemaParam) {
//                 url = `${API_BASE_URL}/opportunities?company_schema=${schemaParam}`;
//               }



//               const response = await fetch(url, {
//                 method: "POST",
//                 headers: {
//                   "Content-Type": "application/json",
//                   "Authorization": token ? `Bearer ${token}` : ""
//                 },
//                 body: JSON.stringify(payload),
//               });

//               if (!response.ok) throw new Error("Failed to create opportunity");
//               const savedOpportunity = await response.json();
//               console.log("Opportunity successfully saved from conversion:", savedOpportunity);

//               // Update lead status to Opportunity
//               try {
//                 const statusRes = await fetch(`${API_BASE_URL}/leads/${id}/status`, {
//                   method: "PUT",
//                   headers: {
//                     "Content-Type": "application/json",
//                     "Authorization": token ? `Bearer ${token}` : ""
//                   },
//                   body: JSON.stringify({ status: "Opportunity" }),
//                 });
//                 if (statusRes.ok) {
//                   await fetchLead();
//                 }
//               } catch (e) {
//                 console.error("Failed to update lead status during conversion:", e);
//               }
//               // one
//               // Immediately update count & recent opportunities
//               setOpportunityCount(prev => prev + 1);
//               setRecentOpportunities(prev => [savedOpportunity, ...prev]);

//               // setIsConvertModalOpen(false);
//               // setConvertModalData(null);
//               sessionStorage.removeItem('leadModalFormData');
//               sessionStorage.removeItem('leadModalOpen');
//               sessionStorage.removeItem('navigatingFromModal');

//               // navigate('/opportunity');
//               alert("Lead successfully converted to Opportunity!");

//             } catch (error) {
//               console.error("Failed to create opportunity on conversion:", error);
//               alert("Failed to create opportunity: " + error.message);
//               // setIsConvertModalOpen(false);
//               // setConvertModalData(null);
//             }
//           }}

//           initialData={convertModalData || {
//             title: "",
//             party: form?.organizationName || fullName || form?.firstName,
//             leadName: form?.organizationName || fullName || form?.firstName,
//             company: form?.organizationName || form?.company,
//             source: form?.source,
//             opportunityOwner: form?.leadOwner,
//             assignedTo: form?.assigned_to,
//             assigned_to: form?.assigned_to,
//             lead_id: id,
//             industry: form?.industry,
//             marketSegment: form?.marketSegment,
//             market_segment: form?.marketSegment,
//             territory: form?.territory,
//             country: form?.country,
//             stateProvince: form?.stateProvince,
//             city: form?.city,
//             website: form?.website,
//             annualRevenue: form?.annualRevenue,
//             noOfEmployees: form?.noOfEmployees,
//             opportunity_from: "Lead",
//             status: "Open",
//             probability: 50,
//             organization_name: form?.organizationName,
//             email: form?.email,
//             contactEmail: form?.email,
//             phone: form?.phone || form?.mobileNo,
//             contactPhone: form?.phone || form?.mobileNo,
//             contactPerson: fullName || form?.firstName,
//           }}
//           isEditing={false}
//         />
//       )}



//       {showAddToDoModal && (
//         <AddToDoModal
//           leadId={id}
//           onClose={() => setShowAddToDoModal(false)}
//           onSubmit={(data) => {
//             console.log("Add To Do submitted:", data);
//             setShowAddToDoModal(false);
//           }}
//         />
//       )}

//       {showAssignColleagueModal && (
//         <div
//           onClick={(e) => { if (e.target === e.currentTarget) setShowAssignColleagueModal(false); }}
//           style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300, backdropFilter: 'blur(4px)' }}
//         >
//           <div style={{ background: '#fff', borderRadius: '16px', width: '480px', maxWidth: '95vw', boxShadow: '0 25px 60px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', maxHeight: '80vh', overflow: 'hidden' }}>
//             {/* Header */}
//             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px', borderBottom: '1px solid #f1f5f9' }}>
//               <span style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Assign Colleague</span>
//               <button onClick={() => setShowAssignColleagueModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '20px', lineHeight: 1 }}>—</button>
//             </div>
//             {/* Search */}
//             <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f5f9' }}>
//               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px' }}>
//                 <Search size={15} color="#94a3b8" />
//                 <input
//                   autoFocus
//                   type="text"
//                   placeholder="Search by name or email..."
//                   value={colleagueSearch}
//                   onChange={e => setColleagueSearch(e.target.value)}
//                   style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', color: '#1e293b', width: '100%' }}
//                 />
//               </div>
//             </div>
//             {/* User List */}
//             <div style={{ overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
//               {users.filter(u => {
//                 const q = colleagueSearch.toLowerCase();
//                 return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
//               }).length === 0 ? (
//                 <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8', fontSize: '14px' }}>No users found</div>
//               ) : (
//                 users.filter(u => {
//                   const q = colleagueSearch.toLowerCase();
//                   return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
//                 }).map(u => {
//                   const initials = `${u.first_name?.[0] || ''}${u.last_name?.[0] || ''}` || u.email?.[0]?.toUpperCase() || 'U';
//                   const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;
//                   const isSelected = form.leadOwner === u.email || (form.custom_fields?.team || []).find(t => t.email === u.email);
//                   return (
//                     <div
//                       key={u.id}
//                       onClick={() => {
//                         if (!form.leadOwner) {
//                           handleChange('leadOwner', u.email);
//                         } else {
//                           const currentTeam = form.custom_fields?.team || [];
//                           if (u.email !== form.leadOwner && !currentTeam.find(t => t.email === u.email)) {
//                             handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: u.email, role: 'Viewer' }] });
//                           }
//                         }
//                         setShowAssignColleagueModal(false);
//                       }}
//                       style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', background: isSelected ? '#f0fdf4' : 'transparent', border: isSelected ? '1px solid #bbf7d0' : '1px solid transparent', transition: 'all 0.15s' }}
//                       onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f8fafc'; }}
//                       onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
//                     >
//                       <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: isSelected ? '#d1fae5' : '#e0e7ff', color: isSelected ? '#059669' : '#4361ee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
//                         {initials}
//                       </div>
//                       <div style={{ flex: 1, minWidth: 0 }}>
//                         <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{fullName}</div>
//                         <div style={{ fontSize: '12px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
//                       </div>
//                       {isSelected && <CheckCircle size={16} color="#059669" />}
//                     </div>
//                   );
//                 })
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {activeAdvSearch && (
//         <AdvancedSearchModal
//           title={activeAdvSearch.replace(/_/g, " ")}
//           options={
//             activeAdvSearch === "gender" ? genderOptions :
//               activeAdvSearch === "salutation" ? salutationOptions :
//                 activeAdvSearch === "source" ? sourceOptions :
//                   activeAdvSearch === "territory" ? territoryOptions :
//                     activeAdvSearch === "leadOwner" ? users.map(u => u.email) :
//                       activeAdvSearch === "country" ? countryOptions :
//                         activeAdvSearch === "industry" ? industryOptions :
//                           activeAdvSearch === "marketSegment" ? marketSegmentOptions :
//                             activeAdvSearch === "state" ? stateOptions :
//                               activeAdvSearch === "campaign" ? campaignOptions :
//                                 activeAdvSearch === "currency" ? currencyOptions :
//                                   []
//           }
//           onSelect={(val) => {
//             // Special handling for leadOwner since it needs email mapping
//             if (activeAdvSearch === "leadOwner") {
//               handleChange("leadOwner", val);
//             } else {
//               handleChange(activeAdvSearch, val);
//             }
//             setActiveAdvSearch(null);
//           }}
//           onClose={() => setActiveAdvSearch(null)}
//         />
//       )}


//       {showCreateTerritoryModal && (
//         <NewTerritoryPage
//           isOpen={showCreateTerritoryModal}
//           onClose={() => {
//             setShowCreateTerritoryModal(false);
//           }}
//           onSuccess={(newTerritory) => {
//             fetchTerritoryOptions();
//             handleChange('territory', newTerritory);
//             setShowCreateTerritoryModal(false);
//             // Return to lead screen if navigated away
//             setTimeout(() => {
//               if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
//                 navigate(`/lead/${id}`);
//               }
//             }, 100);
//           }}
//         />
//       )}

//       {showCreateCountryModal && (
//         <CountryCreateForm
//           isOpen={showCreateCountryModal}
//           onClose={() => setShowCreateCountryModal(false)}
//           onSuccess={async (newCountry) => {
//             await fetchCountryOptions();
//             const name = typeof newCountry === "string" ? newCountry : newCountry?.country_name;
//             if (name) handleChange("country", name);
//             setShowCreateCountryModal(false);
//             // Return to lead screen
//             setTimeout(() => {
//               if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
//                 navigate(`/lead/${id}`);
//               }
//             }, 100);
//           }}
//         />
//       )}

//       {/* Currency Create Modal */}
//       {showCreateCurrencyModal && (
//         <CurrencyCreateForm
//           isOpen={showCreateCurrencyModal}
//           onClose={() => setShowCreateCurrencyModal(false)}
//           onSuccess={async (newCurrencyName) => {
//             await fetchCurrencyOptions();
//             const name = typeof newCurrencyName === "string"
//               ? newCurrencyName
//               : (newCurrencyName?.currency_name || newCurrencyName?.name || newCurrencyName?.code);
//             if (name) handleChange("currency", name);
//             setShowCreateCurrencyModal(false);
//           }}
//         />
//       )}

//       {showIndustryModal && (
//         <IndustryModal
//           isOpen={showIndustryModal}
//           onClose={() => setShowIndustryModal(false)}
//           onSuccess={async (newIndustry) => {
//             await fetchIndustryOptions();
//             const name = typeof newIndustry === "string" ? newIndustry : newIndustry?.industry_name;
//             if (name) handleChange("industry", name);
//             setShowIndustryModal(false);
//             // Return to lead screen if navigated away
//             setTimeout(() => {
//               if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
//                 navigate(`/lead/${id}`);
//               }
//             }, 100);
//           }}
//         />
//       )}

//       {showCreateMarketSegmentModal && (
//         <NewMarketSegmentPage
//           isOpen={showCreateMarketSegmentModal}
//           onClose={() => setShowCreateMarketSegmentModal(false)}
//           onSuccess={(newSegment) => {
//             fetchMarketSegmentOptions();
//             const name = typeof newSegment === "string" ? newSegment : newSegment?.name;
//             if (name) handleChange("marketSegment", name);
//             setShowCreateMarketSegmentModal(false);
//             // Return to lead screen
//             setTimeout(() => {
//               if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
//                 navigate(`/lead/${id}`);
//               }
//             }, 100);
//           }}
//         />
//       )}

//       {showAddNoteModal && (
//         <AddNoteModal
//           onClose={() => { setShowAddNoteModal(false); setEditingNoteId(null); setNoteInput(""); }}
//           initialContent={editingNoteId ? noteInput : ""}
//           onSave={async (content) => {
//             setNoteInput(content);
//             // Temporarily set noteInput and call handleSaveNote
//             const token = localStorage.getItem('access_token');
//             const method = editingNoteId ? "PUT" : "POST";
//             const url = editingNoteId
//               ? `${API_BASE_URL}/notes/${editingNoteId}`
//               : `${API_BASE_URL}/notes/Lead/${id}`;
//             const res = await fetch(url, {
//               method,
//               headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
//               body: JSON.stringify({ content })
//             });
//             if (res.ok) {
//               setShowAddNoteModal(false);
//               setEditingNoteId(null);
//               setNoteInput("");
//               fetchNotes();
//               fetchActivities();
//             } else {
//               const err = await res.json();
//               alert(err.detail || "Failed to save note");
//             }
//           }}
//         />
//       )}

//       {showCreateStateModal && (
//         <StateCreatePage
//           isOpen={showCreateStateModal}
//           onClose={() => setShowCreateStateModal(false)}
//           defaultCountry={form?.country}
//           onSuccess={async (newStateName) => {
//             await fetchStatesForCountry(form?.country);
//             const name = typeof newStateName === "string" ? newStateName : newStateName?.state_name;
//             if (name) handleChange("stateProvince", name);
//             setShowCreateStateModal(false);
//           }}
//         />
//       )}

//       {/* Salutation Create Modal */}
//       {showCreateSalutationModal && (
//         <AddSalutation
//           isOpen={showCreateSalutationModal}
//           onClose={() => setShowCreateSalutationModal(false)}
//           onSuccess={(newSalutation) => {
//             fetchSalutationOptions();
//             handleChange('salutation', newSalutation);
//             setShowCreateSalutationModal(false);
//           }}
//         />
//       )}

//       {/* Gender Create Modal */}
//       {showCreateGenderModal && (
//         <NewGenderPage
//           isOpen={showCreateGenderModal}
//           onClose={() => setShowCreateGenderModal(false)}
//           onSuccess={(newGender) => {
//             fetchGenderOptions();
//             handleChange('gender', newGender);
//             setShowCreateGenderModal(false);
//           }}
//         />
//       )}

//       {showShareModal && (
//         <ShareModal
//           onClose={() => setShowShareModal(false)}
//           leadId={id}
//           leadSeries={lead?.series || "Lead"}
//         />
//       )}
//      {showCreateCustomerModal && (
//         <CustomerModal
//           isOpen={showCreateCustomerModal}
//           onClose={() => setShowCreateCustomerModal(false)}
//           onSuccess={async (newCustomer) => {
//             // Customer created successfully
//             setShowCreateCustomerModal(false);
//             // You can add a success message or refresh customer count here
//             alert('Customer created successfully!');
//             window.location.href = '/customers';
//           }}
//           initialData={{
//             customer_name: form?.organizationName || fullName || form?.firstName || '',
//             customer_type: form?.organizationName ? 'Company' : 'Individual',
//             customer_group: form?.customerGroup || '',
//             territory: form?.territory || '',
//             salutation: form?.salutation || '',
//             gender: form?.gender || '',
//             mobile_no: form?.mobileNo ? `${form?.countryCode || ''} ${form?.mobileNo}`.trim() : '',
//             primary_contact_number: form?.mobileNo ? `${form?.countryCode || ''} ${form?.mobileNo}`.trim() : '',
//             email_id: form?.email || '',
//             phone_no: form?.phone || '',
//             whatsapp_no: form?.whatsapp || '',
//             website: form?.website || '',
//             addresses: (form?.addressLine1 || form?.addressLine2 || form?.city || form?.country) ? [{
//               id: "temp_lead_address",
//               address_type: form?.addressType || "Billing",
//               building_name: form?.addressLine1 || "",
//               street: form?.addressLine2 || "",
//               city: form?.city || "",
//               state: form?.state || "",
//               country: form?.country || "India",
//               postal_code: form?.postalCode || "",
//               is_primary_address: true,
//               is_billing_address: true,
//               is_shipping_address: false
//             }] : [],
//             primary_address_id: "temp_lead_address",
//             primary_address_text: `${form?.addressLine1 || ''} ${form?.addressLine2 || ''}`.trim(),
//             address_line_1: form?.addressLine1 || '',
//             address_line_2: form?.addressLine2 || '',
//             city: form?.city || '',
//             state: form?.stateProvince || '',
//             country: form?.country || '',
//             postal_code: form?.postalCode || '',
//             lead_source: form?.source || '',
//             campaign: form?.campaignName || '',
//             industry: form?.industry || '',
//             currency: form?.currency || '',
//             annual_revenue: form?.annualRevenue || '',
//             employee_count: form?.noOfEmployees || '',
//             notes: form?.notes || '',
//             disabled: form?.disabled || false,
//             is_frozen: false,
//             is_internal_customer: false
//           }}
//           editingCustomer={null}
//         />
//       )}

//       {showSendEmailModal && (
//         <SendEmailModal
//           onClose={() => setShowSendEmailModal(false)}
//           onSend={handleSendEmail}
//           defaultTo={form.email || ""}
//           defaultSubject={`Regarding ${fullName || "your lead"}`}
//         />
//       )}

//       {showAddToDoModal && (
//         <AddToDoModal
//           onClose={() => setShowAddToDoModal(false)}
//           onSubmit={async (todoData) => {
//             try {
//               const token = localStorage.getItem('token') || localStorage.getItem('access_token');
//               const response = await fetch(`${API_BASE_URL}/leads/${id}/todos`, {
//                 method: 'POST',
//                 headers: {
//                   'Content-Type': 'application/json',
//                   'Authorization': `Bearer ${token}`
//                 },
//                 body: JSON.stringify({
//                   assigned_to: todoData.assignedTo,
//                   assigned_group: todoData.assignToGroup || null,
//                   due_date: todoData.completeBy || null,
//                   priority: todoData.priority || "Medium",
//                   comment: todoData.comment || null,
//                   lead_id: id
//                 })
//               });

//               if (response.ok) {
//                 // Refresh tasks list
//                 await fetchTasks();  // G—— ADD THIS LINE
//                 if (todoData.assignedTo) {
//                   handleChange('assigned_to', todoData.assignedTo);
//                 }
//                 setShowAddToDoModal(false);
//               } else {
//                 const error = await response.json();
//                 alert(error.detail || "Failed to create todo");
//               }
//             } catch (error) {
//               console.error("Error creating todo:", error);
//               alert("Network error. Please try again.");
//             }
//           }}
//           leadId={id}
//         />
//       )}

//       {/* Source Create Modal */}
//       {showCreateSourceModal && (
//         <NewSourcePage
//           isOpen={showCreateSourceModal}
//           onClose={() => setShowCreateSourceModal(false)}
//           onSuccess={(newSource) => {
//             fetchSourceOptions();
//             handleChange('source', newSource);
//             setShowCreateSourceModal(false);
//           }}
//         />
//       )}
//       {/* G——G—— Customize Form Modal G——G—— */}
//       <CustomizeFormModal
//         isOpen={showCustomizeModal}
//         onClose={() => setShowCustomizeModal(false)}
//         doctype="Lead"
//         defaultSections={INITIAL_LAYOUT}
//         onSave={() => fetchCustomFields()}
//       />

//       <input
//         type="file"
//         id="global-attachment-upload"
//         style={{ display: 'none' }}
//         onChange={handleFileUpload}
//       />

//       {/* Form Builder Modal */}
//       <SidebarFormBuilderModal
//         isOpen={showFormBuilder}
//         onClose={() => setShowFormBuilder(false)}
//         initialLayout={sidebarCustomLayout || INITIAL_SIDEBAR_LAYOUT}
//         onSave={saveSidebarLayout}
//       />
//     </>
//   );
// }







import { useState, useEffect, useRef } from "react";
import { mergeMetadata } from "../../utils/metaEngine";
import { useParams, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { API_BASE_URL, MEDIA_URL } from "../../config";
import DatePicker from "react-datepicker";
import {
  ChevronDown, ChevronLeft, ChevronRight, Search, Bell, User, Contact, MoreVertical, Menu, Plus,
  Phone, Mail, Briefcase, MapPin, Calendar, DollarSign, CheckCircle,
  Clock, Globe, Filter, X, Printer, Paperclip, Tag, Share2, Heart, MessageSquare, Video, Calendar as CalendarIcon, RefreshCw, Download,
  Trash2,
  Image as ImageIcon,
  FileText,
  Pencil,
  Camera,
  ArrowLeft,
  ArrowRight,
  UploadCloud, Grid,
  LayoutDashboard, Info, Users, Link, Activity, GitBranch, History, GripVertical, Settings, Check
} from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";
import { useGoogleLogin } from "@react-oauth/google";
import ErrorBoundary from "../common/ErrorBoundary";

import CreateUserModal from "../user/CreateUserModal";
import NewSourcePage from "../subModals/NewSourcePage";
import CustomizeFormModal from "../CustomizeFormModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";
import CountryCreateForm from "../country/CountryCreateForm";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import IndustryModal from "../industry/IndustryModal";
import NewMarketSegmentPage from "../marketSegments/NewMarketSegmentPage";
import StateCreatePage from "../state/StateCreatePage";
import AddToDoModal from "../lead/AddToDoModal";
import ShareModal from "../lead/ShareModal";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CustomerModal from "../customer/CustomerModal";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  :root {
    --primary-color: #099268;
    --primary-hover: #087f5b;
    --bg-main: #f8f9fc;
    --card-bg: rgba(255, 255, 255, 0.9);
    --border-color: #e2e8f0;
    --text-main: #1e293b;
    --text-muted: #64748b;
    --glass-bg: rgba(255, 255, 255, 0.7);
    --glass-border: rgba(255, 255, 255, 0.3);
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
    --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
    --radius-md: 12px;
    --radius-lg: 16px;
      --font-family: 'Inter', sans-serif;
  --font-size-base: 14px;
  --line-height-base: 1.5;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  Body, .lead-page, input, button, select, textarea {
  font-family: var(--font-family);
  font-size: var(--font-size-base);
  line-height: var(--line-height-base);
}

  Body {
    font-family: 'Inter', sans-serif;
    background: var(--bg-main);
    color: var(--text-main);
  }

  .lead-page {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
  }

  /* Stepper */
  .stepper-wrapper {
    display: flex;
    width: 100%;
    margin: 8px 0 4px; /* Use margin instead of padding */
    border-radius: 8px; /* Curve the clipping boundary itself */
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none; /* Hide scrollbar for Firefox */
  }
  .stepper-wrapper::-webkit-scrollbar {
    display: none; /* Hide scrollbar for Chrome/Safari/Opera */
  }
  .step-btn {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 8px 10px 14px;
    font-size: 12px;
    font-weight: 600;
    color: #fff;
    margin-right: -6px;
    cursor: pointer;
    text-decoration: none;
    clip-path: polygon(0% 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 0% 100%, 8px 50%);
    white-space: nowrap;
    transition: all 0.2s ease;
  }
  .step-btn:first-child {
    clip-path: polygon(
      8px 0%, 
      calc(100% - 8px) 0%, 
      100% 50%, 
      calc(100% - 8px) 100%, 
      8px 100%, 
      5.5px calc(100% - 0.5px), 
      3.3px calc(100% - 1.4px), 
      1.4px calc(100% - 3.3px), 
      0.5px calc(100% - 5.5px), 
      0% calc(100% - 8px), 
      0% 8px, 
      0.5px 5.5px, 
      1.4px 3.3px, 
      3.3px 1.4px, 
      5.5px 0.5px
    );
    border-radius: 8px 0 0 8px;
    padding-left: 10px;
  }
  .step-btn:last-child {
    clip-path: polygon(
      0% 0%, 
      calc(100% - 8px) 0%, 
      calc(100% - 5.5px) 0.5px, 
      calc(100% - 3.3px) 1.4px, 
      calc(100% - 1.4px) 3.3px, 
      calc(100% - 0.5px) 5.5px, 
      100% 8px, 
      100% calc(100% - 8px), 
      calc(100% - 0.5px) calc(100% - 5.5px), 
      calc(100% - 1.4px) calc(100% - 3.3px), 
      calc(100% - 3.3px) calc(100% - 1.4px), 
      calc(100% - 5.5px) calc(100% - 0.5px), 
      calc(100% - 8px) 100%, 
      0% 100%, 
      8px 50%
    );
    border-radius: 0 8px 8px 0;
    margin-right: 0;
    padding-right: 10px;
  }
  .step-btn.completed {
    background: #d1fae5;
    color: #065f46;
  }
  .step-btn.active {
    background: #099268;
    color: #fff;
    box-shadow: inset 0 -3px 0 rgba(255,255,255,0.3);
  }
  .step-btn.inactive {
    background: #e5e7eb;
    color: #4b5563;
  }
  .step-btn i, .step-btn svg {
    margin-right: 6px;
    font-size: 12px;
    flex-shrink: 0;
  }

/* Section toggle switch */
.switch-wrapper { display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 500; color: #6b7280; cursor: pointer; }
.switch { position: relative; display: inline-block; width: 30px; height: 16px; flex-shrink: 0; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; inset: 0; background: #ccc; transition: .4s; border-radius: 34px; cursor: pointer; }
.slider:before { content: ""; position: absolute; height: 12px; width: 12px; left: 2px; bottom: 2px; background: #fff; transition: .4s; border-radius: 50%; }
input:checked + .slider { background: #099268; }
input:checked + .slider:before { transform: translateX(14px); }

/* Collapsible sidebars */
.left-panel.collapsed { width: 0; overflow: hidden; border-right: none; padding: 0; }
.right-sidebar.collapsed { width: 0; min-width: 0; padding: 0; overflow: hidden; border-left: none; }
.sidebar-toggle-btn {
  position: absolute; z-index: 100; background: #fff; border: 1px solid #e5e7eb;
  color: #6b7280; width: 24px; height: 24px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; cursor: pointer;
  box-shadow: 0 1px 2px rgba(0,0,0,.08);
}

  /* DatePicker Full Width */
  .react-datepicker-wrapper { width: 100%; }

  /* G——G—— Top bar G——G—— */
  .topbar {
    height: 72px;
    background: #fff;
    border-bottom: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32px;
    flex-shrink: 0;
    z-index: 100;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .menu-icon {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    transition: all 0.2s;
  }
  .menu-icon:hover { background: #e2e8f0; color: var(--text-main); }

  .lead-title {
    font-size: 24px;
    font-weight: 700;
    color: var(--text-main);
    letter-spacing: -0.02em;
  }

  .not-saved-badge {
    font-size: 12px;
    color: #d97706;
    background: #fffbeb;
    border: 1px solid #fef3c7;
    border-radius: 20px;
    padding: 4px 12px;
    font-weight: 600;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .tb-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background: white;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    color: var(--text-main);
    transition: all 0.2s;
  }
  .tb-btn:hover { border-color: var(--primary-color); color: var(--primary-color); }

  .tb-btn-icon {
    width: 34px;
    height: 34px;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--text-muted);
    transition: all 0.2s;
  }
  .tb-btn-icon:hover { border-color: var(--primary-color); color: var(--primary-color); }

  .save-btn {
    padding: 8px 16px;
    background: var(--primary-color);
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
  }
  .save-btn:hover { background: var(--primary-hover); transform: translateY(-1px); }
  .save-btn:disabled { background: #94a3b8; cursor: not-allowed; transform: none; }

  /* G——G—— body layout G——G—— */
.body-wrap {
    display: flex;
    flex: 1;
    overflow: hidden;
    position: relative;
}

  .left-panel {
    width: 280px;
    background: white;
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  

  .avatar-box {
    padding: 40px 24px 32px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    border-bottom: 1px solid var(--border-color);
  }

  .avatar-circle {
    width: 120px;
    height: 120px;
    background: linear-gradient(135deg, #4361ee, #4cc9f0);
    border-radius: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 42px;
    font-weight: 700;
    color: white;
    box-shadow: 0 10px 25px rgba(67, 97, 238, 0.2);
  }

  .meta-items {
    padding: 24px 0;
    flex: 1;
  }

  .meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 24px;
    cursor: pointer;
    transition: all 0.2s;
    color: var(--text-main);
    font-size: 14px;
    font-weight: 500;
  }
  .meta-row:hover { background: #f8fafc; color: var(--primary-color); }

  .meta-row-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .meta-add {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    transition: all 0.2s;
  }
  .meta-add:hover { background: var(--primary-color); color: white; }

  .meta-divider {
    height: 1px;
    background: #f1f3f5;
    margin: 10px 24px;
  }

  .meta-footer {
    padding: 24px;
    background: #f8fafc;
    border-top: 1px solid var(--border-color);
  }

  .follow-btn {
    width: 100%;
    margin-top: 16px;
    padding: 10px;
    background: white;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    color: var(--text-main);
    cursor: pointer;
    transition: all 0.2s;
  }
  .follow-btn:hover { border-color: var(--primary-color); color: var(--primary-color); }

  /* G——G—— Right content area G——G—— */
.right-area {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    padding: 0;
    background: var(--bg-main);
    display: flex;
    flex-direction: column;
}
    .right-sidebar {
  width: 320px;
  background: white;
  border-left: 1px solid var(--border-color);
  overflow-y: auto;
  flex-shrink: 0;
  padding: 24px;
}
.right-area {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
}
  .sidebar-section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 20px 0 12px;
  cursor: pointer;
}
  .sidebar-field-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 13px;
}

.sidebar-field-label { color: #94a3b8; }

.sidebar-field-value {
  color: #1e293b;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  max-width: 180px;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sidebar-field-value:hover { background: #f1f5f9; }
.sidebar-field-value.empty { color: #cbd5e1; font-style: italic; }

.sidebar-field-input {
  height: 32px;
  font-size: 13px;
  padding: 0 8px;
  border: 1.5px solid #099268;
  border-radius: 6px;
  outline: none;
  text-align: right;
  max-width: 180px;
}

@media (max-width: 1200px) { .right-sidebar { display: none; } }

  .tabs-bar {
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border-color);
    padding: 0 40px;
    display: flex;
    gap: 8px;
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .crm-panel-breadcrumb {
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 16px;
  font-weight: 500;
}
.crm-panel-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-bottom: 20px;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 8px;
}
.crm-panel-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 10px;
}
.crm-panel-name {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 12px;
}
.crm-panel-icon-row {
  display: flex;
  gap: 8px;
}
.crm-icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
}
.crm-icon-btn:hover { background: #f1f5f9; color: #0f172a; }
.crm-icon-btn.danger:hover { background: #fef2f2; color: #ef4444; border-color: #fecaca; }

.crm-section-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  cursor: pointer;
  margin-top: 8px;
}
.crm-section-toggle-left {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}
.crm-section-toggle .chevron {
  transition: transform 0.2s;
  color: #94a3b8;
}
.crm-section-toggle .chevron.collapsed { transform: rotate(-90deg); }
.crm-section-edit-icon { color: #94a3b8; cursor: pointer; }
.crm-section-edit-icon:hover { color: #099268; }

  .number-cell, .financial-amount, .annual-revenue {
  font-variant-numeric: tabular-nums;
}

  .tab {
    padding: 20px 24px;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
    cursor: pointer;
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    transition: all 0.2s;
  }
  .tab:hover { color: var(--text-main); }
  .tab.active { color: var(--primary-color); border-bottom-color: var(--primary-color); }

  .form-content {
    padding: 32px 40px 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  /* G——G—— Section G——G—— */
  .form-section-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    padding: 28px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    position: relative;
  }
  .form-section-card:hover {
    box-shadow: 0 12px 30px rgba(15, 14, 30, 0.04);
  }

  .section-header-row {
    padding: 20px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    background: #fcfcfd;
    border-bottom: 1px solid var(--border-color);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }

  .section-title {
    font-size: 18px;
  font-weight: 600;
    color: var(--text-main);
  }

  .card-title {
  font-size: 16px;
  font-weight: 600;
}

  .section-body {
    padding: 28px;
  }

  .four-col-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px 24px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .form-group-full-width {
    grid-column: span 2;
  }

.field-label {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  text-transform: none;
  letter-spacing: normal;
  margin-bottom: 6px;
}

.field-input, .field-select {
    height: 40px;
    padding: 0 14px;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 400;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
  }
    .table-header {
  font-size: 14px;
  font-weight: 600;
}
  .table-data {
  font-size: 13px;
  font-weight: 400;
}


  .field-input:focus, .field-select:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .field-checkbox-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    font-size: 14px;
    color: #374151;
    cursor: pointer;
  }

  .field-checkbox-row input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: #099268;
    cursor: pointer;
    margin: 0;
  }

  /* Searchable Dropdown */
 /* Improved Dropdown Styles */
.searchable-wrapper {
  position: relative;
  width: 100%;
}

.dropdown-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border: 1.5px solid #dee2e6;
  border-radius: 12px;
  margin-top: 8px;
  max-height: 320px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.dropdown-item {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 400;
  transition: background 0.15s;
  border-bottom: 1px solid #f1f3f5;
}
.dropdown-item:hover { background: #f8f9fa; }

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown-divider {
  height: 1px;
  background: #e9ecef;
  margin: 8px 0;
}

.create-new-link {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #099268;
  font-weight: 600;
  transition: background 0.15s;
}
.create-new-link:hover { background: #f8f9fa; }

.advanced-search-link {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
  transition: background 0.15s;
  border-top: 1px solid #e9ecef;
}
.advanced-search-link:hover { background: #f8f9fa; color: #099268; }

  .center {
    display: flex;
    height: 100vh;
    align-items: center;
    justify-content: center;
    background: white;
  }

  .spinner {
    width: 48px;
    height: 48px;
    border: 4px solid #f1f5f9;
    border-top-color: var(--primary-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
    .sub-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 14, 30, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  backdrop-filter: blur(4px);
}

.sub-modal {
  background: white;
  border-radius: 20px;
  width: 600px;
  max-width: 90vw;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 25px 50px rgba(0,0,0,0.25);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 14, 30, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(8px);
}

.btn {
  height: 44px;
  padding: 0 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  transition: all 0.2s;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  outline: none;
}

.btn-secondary {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #475569;
}

.btn-secondary:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

/* Add this to your CSS */
.sidebar-section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 20px 0 12px;
  cursor: pointer;
  padding-bottom: 8px;
  border-bottom: 1px solid #e2e8f0;
}

.sidebar-field-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 13px;
  border-bottom: 1px solid #f1f5f9;
  transition: all 0.2s;
}

.sidebar-field-row:hover {
  background: #f8fafc;
}

.sidebar-field-label {
  color: #64748b;
  font-size: 12px;
  font-weight: 500;
}

.sidebar-field-value {
  color: #1e293b;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  max-width: 180px;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 13px;
  transition: all 0.2s;
}

.sidebar-field-value:hover {
  background: #f1f5f9;
}

.sidebar-field-value.empty {
  color: #94a3b8;
  font-style: italic;
}

.sidebar-field-input {
  height: 36px;
  font-size: 13px;
  padding: 0 12px;
  border: 1.5px solid #099268;
  border-radius: 8px;
  outline: none;
  background: #f8fafc;
  width: 100%;
  color: #1e293b;
  font-family: 'Inter', sans-serif;
}

.sidebar-field-input:focus {
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
}

.sidebar-field-value-wrapper:hover {
  cursor: pointer;
}

.sidebar-field-value-wrapper:hover .edit-icon { opacity: 1; }

.btn-primary {
  background: #099268;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2);
}

.btn-primary:hover {
  background: #087f5b;
}
  /* G——G—— Left panel G——G—— */
.left-panel {
  width: 280px;
  background: white;
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  flex-shrink: 0;
}

.avatar-box {
  padding: 40px 24px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  border-bottom: 1px solid var(--border-color);
}

.avatar-circle {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: 700;
  color: #64748b;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.meta-items {
  padding: 16px 0;
  flex: 1;
}

.tb-btn, .save-btn, .btn, button {
  font-size: 14px;
  font-weight: 600;
}

.helper-text, .small-note, .not-saved-badge {
  font-size: 12px;
  font-weight: 400;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 24px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-main);
  font-size: 14px;
  font-weight: 500;
}

.meta-row:hover {
  background: #f8fafc;
}

.meta-row-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.meta-add {
  background: #f1f5f9;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.2s;
}



.meta-add:hover {
  background: var(--primary-color);
  color: white;
}

.meta-divider {
  height: 1px;
  background: #f1f3f5;
  margin: 8px 24px;
}

.meta-footer {
  padding: 20px 24px;
  background: #f8fafc;
  border-top: 1px solid var(--border-color);
}

.follow-btn {
  width: 100%;
  margin-top: 16px;
  padding: 10px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
  cursor: pointer;
  transition: all 0.2s;
}

.follow-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

/* G——G—— Responsive G——G—— */
@media (max-width: 768px) {
  .left-panel { display: none; }
}

  @keyframes spin { to { transform: rotate(360deg); } }

  @media (max-width: 1400px) { .four-col-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 1100px) { .four-col-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 768px) { .four-col-grid { grid-template-columns: 1fr; } .left-panel { display: none; } }

  .draggable-field-container {
    transition: all 0.2s ease;
  }
  .draggable-field-container:hover {
    border-color: #099268 !important;
    background: #f0fdf4 !important;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.08);
  }
    /* ===== INLINE EDITABLE FIELD STYLES ===== */
.inline-input {
  width: 100%;
  padding: 6px 10px;
  border: 2px solid #099268;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  height: 36px;
  background: #f8fafc;
  color: #1e293b;
  transition: all 0.2s;
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  font-family: 'Inter', sans-serif;
}

.inline-input:focus {
  border-color: #099268;
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
}

.inline-dropdown {
  width: 100%;
  padding: 6px 10px;
  border: 2px solid #099268;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  height: 36px;
  background: #f8fafc;
  color: #1e293b;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  font-family: 'Inter', sans-serif;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 30px;
}

.inline-dropdown:focus {
  border-color: #099268;
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
}

.view-field-container {
  cursor: pointer;
  padding: 4px 8px;
  min-height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  width: 100%;
  transition: all 0.2s ease;
  background-color: transparent;
  border: 1px solid transparent;
  color: #1e293b;
  font-size: 14px;
  font-weight: 400;
}

.view-field-container:hover {
  background-color: #f0fdf4;
  border-color: #bbf7d0;
}

.view-field-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.view-field-value {
  color: #1e293b;
  font-weight: 400;
}

.view-field-placeholder {
  color: #94a3b8;
  font-style: italic;
}

.view-field-edit-icon {
  font-size: 10px;
  color: #94a3b8;
  opacity: 0;
  transition: opacity 0.2s;
}

.view-field-container:hover .view-field-edit-icon {
  opacity: 1;
}


/* ===== DETAILS VIEW LAYOUT ===== */
.details-section {
  background: white;
  border-radius: 12px;
  border: 1px solid #e9ecf2;
  padding: 10px 14px;      
  margin-bottom: 6px;      
}

.details-section-title {
  font-size: 16px;          
  font-weight: 600;
  margin-bottom: 6px;       
  display: flex;
  align-items: center;
  gap: 6px;
  color: #0f172a;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px 16px;
}

.details-field {
  display: flex;
  flex-direction: column;
  gap: 1px;                 
  min-width: 0;
}

.details-field-label {
  font-size: 14px;           
  color: #64748b;
  font-weight: 500;
  margin-bottom: 0px;        
  padding-left: 2px;
}
  

/* ===== CHECKBOX FIELDS ===== */
.checkbox-field-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  height: 44px;
}

.checkbox-field-label {
  font-size: 13px;
  font-weight: 500;
  color: #475569;
  white-space: nowrap;
  min-width: 100px;
}

.checkbox-field-value {
  flex: 1;
  max-width: 120px;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 1400px) {
  .details-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {
  .details-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 992px) {
  .details-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .details-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* ===== TABBED LAYOUT STYLES ===== */
.tab-header-container {
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1.5px solid #f1f5f9;
  padding-bottom: 8px;
  margin-bottom: 14px;
}
.tab-icon-wrapper {
  color: #64748b;
  display: flex;
  align-items: center;
}
.tab-pills-wrapper {
  display: inline-flex;
  background: #f1f5f9;
  border-radius: 8px;
  padding: 3px;
  gap: 2px;
}
.tab-pill-btn {
  border: none;
  background: transparent;
  padding: 5px 14px;
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.tab-pill-btn:hover {
  color: #0f172a;
}
.tab-pill-btn.active {
  background: #e0f2fe;
  color: #0284c7;
  font-weight: 600;
}
`;


const parseUTCDate = (dateString) => {
  if (!dateString) return null;

  // If it's already a Date object
  if (dateString instanceof Date) return dateString;

  // If the string doesn't have Z or timezone, add Z to treat as UTC
  let dateStr = dateString;
  if (!dateStr.includes('Z') && !dateStr.includes('+') && !dateStr.includes('-')) {
    dateStr = dateStr + 'Z';
  }

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    console.warn('Invalid date:', dateString);
    return null;
  }
  return date;
};

const timeAgo = (dateString) => {
  if (!dateString) return '';

  try {
    // Handle all formats by letting Date parse it directly
    // This handles: "2026-06-02T10:30:00+00:00", "2026-06-02T10:30:00Z", 
    // "2026-06-02 10:30:00" (SQLite format)
    let normalized = dateString;

    // SQLite format "2026-06-01 11:39:00" - add Z to treat as UTC
    if (typeof dateString === 'string' &&
      dateString.includes(' ') &&
      !dateString.includes('T') &&
      !dateString.includes('+')) {
      normalized = dateString.replace(' ', 'T') + 'Z';
    }

    const date = new Date(normalized);

    if (isNaN(date.getTime())) {
      console.warn('timeAgo: invalid date:', dateString);
      return '';
    }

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
    console.error('timeAgo error:', e, dateString);
    return '';
  }
};

// Helper function to format date to DD/MM/YYYY
const formatDate = (dateString) => {
  if (!dateString) return '';

  try {
    // Get user's timezone from localStorage
    const userTimezone = localStorage.getItem('user_timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone;

    // Parse the UTC date string
    const utcDate = new Date(dateString);

    // Convert to user's local timezone
    const localDate = new Date(utcDate.toLocaleString('en-US', { timeZone: userTimezone }));

    if (isNaN(localDate.getTime())) return '';

    const day = localDate.getDate().toString().padStart(2, '0');
    const month = (localDate.getMonth() + 1).toString().padStart(2, '0');
    const year = localDate.getFullYear();
    return `${day}/${month}/${year}`;
  } catch (e) {
    return '';
  }
};

// Helper function to format date and time to DD/MM/YYYY at HH:MM
const formatDateTime = (dateString) => {
  if (!dateString) return '';

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';

    // If time is 00:00:00, show only date
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();

    // If time is midnight (00:00:00), show only date
    if (hours === 0 && minutes === 0 && seconds === 0) {
      return `${day}/${month}/${year}`;
    }

    const hoursStr = hours.toString().padStart(2, '0');
    const minutesStr = minutes.toString().padStart(2, '0');

    return `${day}/${month}/${year} at ${hoursStr}:${minutesStr}`;
  } catch (e) {
    return '';
  }
};

const SECTIONS = ['Details', 'Activities', 'Notes'];
const STATUS_OPTIONS = ["Lead", "Open", "Replied", "Opportunity", "Quotation", "Lost Quotation", "Interested", "Converted", "Do Not Contact"];
const DISPOSITION_OPTIONS = ["Do Not Contact", "Contacted", "Virtual", "Unqualified", "Junk"];
const LEAD_TYPE_OPTIONS = ["", "Client", "Channel Partner", "Consultant"];
const REQUEST_TYPE_OPTIONS = ["", "Product Enquiry", "Request for Information", "Suggestions", "Other"];
const EMPLOYEE_COUNT_OPTIONS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
const QUALIFICATION_OPTIONS = ["Unqualified", "In Process", "Qualified"];
const LEAD_CATEGORY_OPTIONS = ["Individual", "Corporate", "Sales", "Business"];
const TOP_CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "AED", "SGD", "CNY"];
const TOP_COUNTRIES = ["India", "United States", "United Kingdom", "United Arab Emirates", "Australia", "Canada", "Singapore", "Germany", "China", "Saudi Arabia"];



function AdvancedSearchableDropdown({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAddNew,
  onAdvancedSearch,
  onNavigateToDetail,
  canNavigate = false,
  loading = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getDisplayValue = () => {
    if (searchTerm) return searchTerm;
    if (!value) return "";
    // Find the option name from value
    const selected = options.find(opt => opt === value);
    return selected || value;
  };

  const getFilteredOptions = () => {
    if (!searchTerm.trim()) return options.slice(0, 20);
    return options.filter(opt =>
      opt.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 20);
  };

  const displayValue = getDisplayValue();
  const filteredOptions = getFilteredOptions();
  const hasNoMatch = searchTerm && filteredOptions.length === 0;

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <div className="searchable-wrapper" ref={dropdownRef} style={{ flex: 1, position: 'relative' }}>
        <input
          ref={inputRef}
          type="text"
          className="field-input"
          value={displayValue}
          onClick={() => !loading && setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
            if (e.target.value === "") {
              onChange("");
            }
          }}
          placeholder={loading ? `Loading ${entityName}...` : placeholder}
          disabled={loading}
        />
        {isOpen && !loading && (
          <div className="dropdown-list">
            <input
              type="text"
              className="field-input"
              style={{ margin: "8px", width: "calc(100% - 16px)", height: "40px", fontSize: "14px" }}
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt, idx) => (
                  <div
                    key={idx}
                    className="dropdown-item"
                    onClick={() => {
                      onChange(opt);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    style={{
                      padding: "10px 16px",
                      cursor: "pointer",
                      borderBottom: "1px solid #f1f3f5",
                      fontSize: "14px"
                    }}
                  >
                    {opt}
                  </div>
                ))
              ) : (
                <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic" }}>
                  No results found
                </div>
              )}
            </div>
            <div style={{ height: "1px", background: "#e9ecef", margin: "8px 0" }} />

            {/* Create new from search term - appears when no match found */}
            {hasNoMatch && onAddNew && (
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600, cursor: "pointer" }}
                onClick={() => {
                  onAddNew(searchTerm);
                  setIsOpen(false);
                  setSearchTerm("");
                }}
              >
                + Create new {entityName}: "{searchTerm}"
              </div>
            )}


            {/* In SearchableDropdown, wrap the create new item: */}
            {onCreateNew && (
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  onCreateNew();
                  setIsOpen(false);
                }}
              >
                + Create New {entityName}
              </div>
            )}

            {/* Advanced search option */}
            <div
              className="dropdown-item"
              style={{ color: "#6b7280", fontWeight: 500, borderTop: "1px solid #e9ecef", cursor: "pointer" }}
              onClick={() => {
                if (onAdvancedSearch) {
                  onAdvancedSearch();
                }
                setIsOpen(false);
                setSearchTerm("");
              }}
            >
              =——— Advanced Search
            </div>
          </div>
        )}
      </div>
      {canNavigate && onNavigateToDetail && value && (
        <button
          type="button"
          onClick={onNavigateToDetail}
          style={{
            height: "40px",
            width: "40px",
            padding: "0",
            border: "1.5px solid #dee2e6",
            borderRadius: "8px",
            background: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s",
            flexShrink: 0,
          }}
          title={`View ${value} details`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
            <path d="M12 12V16" />
            <path d="M12 8H12.01" />
          </svg>
        </button>
      )}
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
    <div className="sub-modal-overlay" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white",
        borderRadius: "20px",
        width: "600px",
        maxWidth: "90vw",
        maxHeight: "80vh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 24px",
          borderBottom: "1px solid #e2e8f0"
        }}>
          <h4 style={{
            margin: 0,
            fontFamily: "Sora, sans-serif",
            fontSize: "18px",
            fontWeight: 600
          }}>
            Advanced Search - {title}
          </h4>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "24px",
              cursor: "pointer",
              color: "#64748b"
            }}
          ><X size={20} /></button>
        </div>

        <div style={{
          padding: "24px",
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column"
        }}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "#475569",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              display: "block",
              marginBottom: "8px"
            }}>
              Search Pattern (use % for wildcard)
            </label>
            <input
              autoFocus
              type="text"
              className="searchable-input"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Examples: Tech, Corp, Solutions"
              style={{
                width: "100%",
                height: "46px",
                padding: "0 18px",
                border: "1.5px solid #e2e8f0",
                borderRadius: "12px",
                fontSize: "15px",
                fontFamily: "DM Sans, sans-serif",
                outline: "none"
              }}
            />
            <div style={{
              fontSize: "11px",
              color: "#9ca3af",
              marginTop: "6px"
            }}>
              Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
            </div>
          </div>

          <div style={{
            flex: 1,
            overflowY: "auto",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            marginBottom: "16px"
          }}>
            {filtered.length > 0 ? (
              filtered.map(opt => (
                <div
                  key={opt}
                  onClick={() => {
                    onSelect(opt);
                    onClose();
                  }}
                  style={{
                    padding: "12px 16px",
                    cursor: "pointer",
                    borderBottom: "1px solid #f1f5f9",
                    fontSize: "14px",
                    transition: "background 0.15s"
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background = "white"}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div style={{
                padding: "40px",
                textAlign: "center",
                color: "#9ca3af"
              }}>
                No results found
              </div>
            )}
          </div>

          <div style={{
            display: "flex",
            gap: "12px",
            justifyContent: "flex-end"
          }}>
            <button
              onClick={onClose}
              className="btn btn-secondary"
              style={{
                padding: "10px 20px",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 600
              }}
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              className="btn btn-primary"
              style={{
                padding: "10px 20px",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 600
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// add this before leadscreen function
function NewTaskModal({ onClose, onSubmit, users = [], onRefreshUsers, usersLoading, timezone = "Asia/Kolkata", leadId, onUploadSuccess }) {
  const [taskDate, setTaskDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const dateInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const [taskTitle, setTaskTitle] = useState("");
  const navigate = useNavigate();

  const toolbarActions = [
    { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
    { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
    { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
    { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
  ];

  const exec = (cmd) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, null);
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      const token = localStorage.getItem('access_token');

      try {
        const response = await fetch(`${API_BASE_URL}/leads/${leadId}/attachments`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData
        });

        if (response.ok) {
          const newAtt = await response.json();
          setAttachments(prev => [...prev, newAtt.file_name]);
          if (onUploadSuccess) onUploadSuccess();
        }
      } catch (err) {
        console.error("Upload failed", err);
      }
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.first_name + " " + user.last_name)?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);



  const handleOpenCreateUser = () => {
    window.history.pushState({ modal: 'createUserInTask' }, '');
    setShowCreateUserModal(true);
  };



  const handleSelectUser = (user) => {
    setAssignedTo(user.email);
    setSearchTerm("");
    setIsUserDropdownOpen(false);
  };

  const handleUserCreated = async (newUser) => {
    if (onRefreshUsers) {
      await onRefreshUsers();
    }
    setAssignedTo(newUser.email);
    setSearchTerm("");
    setShowCreateUserModal(false);
    setIsUserDropdownOpen(false);
  };

  const handleSubmit = () => {
    if (!taskTitle.trim()) {
      alert("Please enter a task title");
      return;
    }
    const content = editorRef.current?.innerHTML || "";
    // Send the date exactly as from the datetime-local input
    onSubmit({
      title: taskTitle.trim(),
      due: taskDate, // This is "YYYY-MM-DDThh:mm" format
      assignedTo: assignedTo,
      description: content,
      attachments: attachments.join(','),
      done: false,
    });
  };

  const selectedUser = users.find(u => u.email === assignedTo);

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 1200,
        }}
      >
        <div
          onClick={e => e.stopPropagation()}
          style={{
            background: "white",
            borderRadius: "20px",
            width: "900px",
            maxWidth: "95%",
            maxHeight: "85vh",
            overflowY: "auto",
            fontFamily: "Inter, sans-serif",
          }}
        >
          {/* Header */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "24px 32px 20px",
            borderBottom: "1px solid #f1f3f5",
            position: "sticky",
            top: 0,
            background: "white",
            zIndex: 10,
          }}>
            <span style={{ fontSize: "22px", fontWeight: 600, color: "#111827" }}>New Task</span>
            <button
              onClick={onClose}
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "#6b7280", fontSize: "24px", lineHeight: 1,
                display: "flex", alignItems: "center", justifyContent: "center",
                width: "36px", height: "36px", borderRadius: "8px",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
            ><X size={20} /></button>
          </div>

          {/* body */}
          <div style={{ padding: "28px 32px" }}>

            {/* Title */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                Title <span style={{ color: "#e53e3e" }}>*</span>
              </label>
              <input
                type="text"
                value={taskTitle}
                onChange={e => setTaskTitle(e.target.value)}
                placeholder="Enter task title..."
                style={{
                  width: "100%", height: "44px", padding: "0 16px",
                  border: "1.5px solid #e2e6ea", borderRadius: "10px",
                  fontSize: "14px", fontFamily: "inherit", outline: "none",
                  color: "#111827", background: "white",
                }}
                onFocus={e => e.target.style.borderColor = "#099268"}
                onBlur={e => e.target.style.borderColor = "#e2e6ea"}
                autoFocus
              />
            </div>

            {/* Two column layout for Date and Assigned To */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
              {/* Date - Changed to datetime-local */}
              <div>
                <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={taskDate}
                  onChange={(e) => {
                    setTaskDate(e.target.value);
                    e.target.blur();
                  }}
                  onClick={(e) => {
                    e.target.showPicker(); // Opens the picker on click anywhere
                  }}
                  style={{
                    width: "100%",
                    height: "44px",
                    padding: "0 16px",
                    border: "1.5px solid #e2e6ea",
                    borderRadius: "10px",
                    fontSize: "14px",
                    fontFamily: "inherit",
                    outline: "none",
                    color: "#111827",
                    background: "white",
                    // Hide the calendar icon
                    WebkitAppearance: "none",
                    MozAppearance: "none",
                    appearance: "none",
                    // Add custom arrow/icon if needed
                    backgroundImage: "none",
                  }}
                />

              </div>
              {/* Assigned To - Searchable Dropdown */}
              <div style={{ position: "relative" }}>
                <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                  Assigned To
                </label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <div style={{ flex: 1, position: "relative" }}>
                    <input
                      ref={inputRef}
                      type="text"
                      value={searchTerm || assignedTo || ""}
                      onChange={(e) => { setSearchTerm(e.target.value); setIsUserDropdownOpen(true); }}
                      onFocus={() => setIsUserDropdownOpen(true)}
                      placeholder={usersLoading ? "Loading users..." : "Type to search or select user..."}
                      style={{
                        width: "100%", height: "44px", padding: "0 16px",
                        border: "1.5px solid #e2e6ea", borderRadius: "10px",
                        fontSize: "14px", fontFamily: "inherit", outline: "none",
                        color: "#111827", background: "white",
                      }}
                      disabled={usersLoading}
                    />
                    {isUserDropdownOpen && !usersLoading && (
                      <div ref={dropdownRef} style={{
                        position: "absolute", top: "100%", left: 0, right: 0,
                        background: "white", border: "1.5px solid #dee2e6",
                        borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
                        overflowY: "auto", zIndex: 100, boxShadow: "0 8px 20px rgba(0,0,0,0.12)"
                      }}>
                        <input
                          type="text"
                          placeholder="Search users..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          style={{
                            margin: "8px", width: "calc(100% - 16px)", height: "38px",
                            padding: "0 12px", border: "1.5px solid #e2e6ea",
                            borderRadius: "8px", fontSize: "13px", outline: "none"
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                        {filteredUsers.length > 0 ? (
                          filteredUsers.map(user => (
                            <div
                              key={user.id}
                              onClick={() => handleSelectUser(user)}
                              style={{
                                padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                                borderBottom: "1px solid #f1f3f5", transition: "background 0.15s"
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
                              onMouseLeave={e => e.currentTarget.style.background = "white"}
                            >
                              <div style={{ fontWeight: 500 }}>{user.email}</div>
                              <div style={{ fontSize: "12px", color: "#868e96" }}>
                                {user.first_name} {user.last_name || ''}  {user.role || user.employee_type || 'User'}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div style={{ padding: "12px 16px", color: "#9ca3af", fontSize: "14px" }}>
                            No users found matching "{searchTerm}"
                          </div>
                        )}
                        <div style={{ height: "1px", background: "#e9ecef", margin: "8px 0" }} />
                        <div
                          onClick={handleOpenCreateUser}
                          style={{
                            padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                            color: "#099268", fontWeight: 600, transition: "background 0.15s"
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
                          onMouseLeave={e => e.currentTarget.style.background = "white"}
                        >
                          + Create New User
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Info/View button */}
                  {selectedUser && selectedUser.id > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        sessionStorage.setItem('returnToLeadScreen', 'true');
                        sessionStorage.setItem('activeTab', 'Activities');
                        sessionStorage.setItem('taskModalWasOpen', 'true');
                        sessionStorage.setItem('taskModalState', JSON.stringify({
                          taskTitle,
                          taskDate,
                          assignedTo,
                          description,
                          attachments,
                          searchTerm,
                        }));
                        navigate(`/users/${selectedUser.id}`);
                      }}
                      style={{
                        height: "44px", width: "44px", padding: "0",
                        border: "1.5px solid #dee2e6", borderRadius: "10px",
                        background: "#fff", cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "all 0.2s", flexShrink: 0,
                      }}
                      title={`View ${selectedUser.email} details`}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
                        <path d="M12 12V16" />
                        <path d="M12 8H12.01" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "#f1f3f5", margin: "24px 0" }} />

            {/* Rich Text Editor */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                Description
              </label>
              <div style={{
                border: "1.5px solid #e2e6ea", borderRadius: "12px", overflow: "hidden",
              }}>
                {/* Toolbar row */}
                <div style={{
                  display: "flex", alignItems: "center", gap: "4px",
                  padding: "10px 14px", borderBottom: "1px solid #e2e6ea",
                  background: "#f9fafb", flexWrap: "wrap",
                }}>
                  <select
                    onChange={e => { exec("formatBlock"); document.execCommand("formatBlock", false, e.target.value); }}
                    style={{
                      height: "32px", padding: "0 10px", border: "1px solid #e2e6ea",
                      borderRadius: "6px", fontSize: "12px", fontFamily: "inherit",
                      background: "white", cursor: "pointer", marginRight: "4px",
                    }}
                  >
                    <option value="p">Normal</option>
                    <option value="h1">Heading 1</option>
                    <option value="h2">Heading 2</option>
                    <option value="h3">Heading 3</option>
                  </select>

                  <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />

                  {toolbarActions.map(({ label, cmd, style: btnStyle }) => (
                    <button
                      key={cmd}
                      onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                      title={cmd}
                      style={{
                        background: "none", border: "none", borderRadius: "6px",
                        padding: "6px 10px", cursor: "pointer", fontSize: "13px",
                        color: "#374151", height: "32px", minWidth: "32px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        ...btnStyle,
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >
                      {label}
                    </button>
                  ))}

                  <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />

                  <button
                    onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
                    title="Bullet List"
                    style={{
                      background: "none", border: "none", borderRadius: "6px",
                      padding: "6px 9px", cursor: "pointer", height: "32px",
                      display: "flex", alignItems: "center", color: "#374151",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
                      <circle cx="4" cy="6" r="1.5" fill="currentColor" /><circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="4" cy="18" r="1.5" fill="currentColor" />
                    </svg>
                  </button>
                  <button
                    onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
                    title="Numbered List"
                    style={{
                      background: "none", border: "none", borderRadius: "6px",
                      padding: "6px 9px", cursor: "pointer", height: "32px",
                      display: "flex", alignItems: "center", color: "#374151",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
                      <path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
                    </svg>
                  </button>

                  <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />

                  {[
                    { title: "Align Left", cmd: "justifyLeft", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" /></svg> },
                    { title: "Align Center", cmd: "justifyCenter", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="6" y1="12" x2="18" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></svg> },
                    { title: "Align Right", cmd: "justifyRight", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="9" y1="12" x2="21" y2="12" /><line x1="6" y1="18" x2="21" y2="18" /></svg> },
                  ].map(({ title, cmd, icon }) => (
                    <button
                      key={cmd}
                      onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                      title={title}
                      style={{
                        background: "none", border: "none", borderRadius: "6px",
                        padding: "6px 9px", cursor: "pointer", height: "32px",
                        display: "flex", alignItems: "center", color: "#374151",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >
                      {icon}
                    </button>
                  ))}

                  <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />

                  <button
                    onMouseDown={e => { e.preventDefault(); exec("formatBlock"); document.execCommand("formatBlock", false, "blockquote"); }}
                    title="Blockquote"
                    style={{
                      background: "none", border: "none", borderRadius: "6px",
                      padding: "6px 10px", cursor: "pointer", height: "32px",
                      display: "flex", alignItems: "center", color: "#374151", fontSize: "14px",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}
                  >
                    "
                  </button>

                  <button
                    onMouseDown={e => { e.preventDefault(); exec("formatBlock"); document.execCommand("formatBlock", false, "pre"); }}
                    title="Code"
                    style={{
                      background: "none", border: "none", borderRadius: "6px",
                      padding: "6px 10px", cursor: "pointer", height: "32px",
                      display: "flex", alignItems: "center", color: "#374151", fontSize: "12px",
                      fontFamily: "monospace",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}
                  >
                    {"</>"}
                  </button>
                </div>

                {/* Editor area */}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={e => setDescription(e.currentTarget.innerHTML)}
                  style={{
                    minHeight: "220px",
                    padding: "16px 18px",
                    fontSize: "14px",
                    fontFamily: "Inter, sans-serif",
                    color: "#111827",
                    outline: "none",
                    lineHeight: "1.6",
                  }}
                />
              </div>
            </div>

            {/* Attachments */}
            <div style={{ marginTop: "24px" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", marginBottom: "10px", display: 'flex', justifyContent: 'space-between' }}>
                <span>Select Attachments</span>
                {attachments.length > 0 && <span style={{ color: '#099268' }}>{attachments.length} selected</span>}
              </div>
              {attachments.length > 0 && (
                <div style={{ marginBottom: "12px" }}>
                  {attachments.map((name, i) => (
                    <div key={i} style={{
                      display: "inline-flex", alignItems: "center", gap: "8px",
                      background: "#f3f4f6", borderRadius: "8px",
                      padding: "6px 12px", fontSize: "13px", color: "#374151",
                      marginRight: "10px", marginBottom: "8px",
                    }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                      </svg>
                      {name}
                      <button
                        onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: "16px", lineHeight: 1, padding: "0 4px" }}
                      ><X size={18} /></button>
                    </div>
                  ))}
                </div>
              )}
              <input
                type="file"
                ref={fileInputRef}
                multiple
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  background: "none", border: "none", cursor: "pointer",
                  color: "#099268", fontSize: "14px", fontFamily: "inherit",
                  fontWeight: 500, padding: 0,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add Attachment
              </button>
            </div>
          </div>

          {/* Footer */}
          <div style={{
            display: "flex", justifyContent: "flex-end",
            padding: "20px 32px 28px",
            borderTop: "1px solid #f1f3f5",
            position: "sticky",
            bottom: 0,
            background: "white",
          }}>
            <button
              onClick={handleSubmit}
              style={{
                padding: "12px 36px",
                background: "#111827", color: "white",
                border: "none", borderRadius: "10px",
                fontSize: "15px", fontWeight: 600,
                cursor: "pointer", fontFamily: "inherit",
                transition: "background 0.12s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#1f2937"}
              onMouseLeave={e => e.currentTarget.style.background = "#111827"}
            >
              Create Task
            </button>
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateUserModal && (
        <CreateUserModal
          isOpen={showCreateUserModal}
          onClose={() => setShowCreateUserModal(false)}
          onSubmit={async (newUser) => {
            await fetchUsers();
            handleChange('leadOwner', newUser.email);
            setShowCreateUserModal(false);
          }}
          isEditing={false}
          initialData={null}
        />
      )}

    </>
  );
}

// add this before leadscreen function
function NewEventModal({ onClose, onSubmit, users = [], onRefreshUsers, usersLoading, timezone = "Asia/Kolkata", leadId, onUploadSuccess }) {
  const [eventDate, setEventDate] = useState("");
  const [eventCategory, setEventCategory] = useState("Event");
  const [isPublic, setIsPublic] = useState(false);
  const [assignedTo, setAssignedTo] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const eventCategories = ["Event", "Meeting", "Call", "Sent/Received Email", "Other"];

  const toolbarActions = [
    { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
    { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
    { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
    { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
  ];

  const exec = (cmd) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, null);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setAttachments(prev => [...prev, ...files.map(f => f.name)]);
  };

  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.first_name + " " + user.last_name)?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Restore modal state when returning from user page (same as Task modal)
  useEffect(() => {
    const savedState = sessionStorage.getItem('restoreEventModal');
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        if (state.eventCategory) setEventCategory(state.eventCategory);
        if (state.isPublic !== undefined) setIsPublic(state.isPublic);
        if (state.assignedTo) setAssignedTo(state.assignedTo);
        if (state.summary) setSummary(state.summary);
        if (state.description) setDescription(state.description);
        if (state.attachments) setAttachments(state.attachments);
        if (state.eventDate) setEventDate(state.eventDate);
        sessionStorage.removeItem('restoreEventModal');
      } catch (e) { }
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (showCreateUserModal) {
        setShowCreateUserModal(false);
        return;
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showCreateUserModal]);

  const handleOpenCreateUser = () => {
    window.history.pushState({ modal: 'createUserInEvent' }, '');
    setShowCreateUserModal(true);
  };

  const handleSelectUser = (user) => {
    setAssignedTo(user.email);
    setSearchTerm("");
    setIsUserDropdownOpen(false);
  };

  const handleUserCreated = async (newUser) => {
    if (onRefreshUsers) {
      await onRefreshUsers();
    }
    setAssignedTo(newUser.email);
    setSearchTerm("");
    setShowCreateUserModal(false);
    setIsUserDropdownOpen(false);
  };

  const handleSubmit = () => {
    if (!summary.trim()) {
      alert("Please enter an event subject");
      return;
    }
    if (!eventDate) {
      alert("Please select a date");
      return;
    }
    const content = editorRef.current?.innerHTML || "";

    // DON'T convert to UTC - send local datetime string
    // The backend will handle conversion using user's timezone
    onSubmit({
      category: eventCategory,
      summary: summary.trim(),
      date: eventDate, // Send local datetime string "2026-04-28T14:39"
      assignedTo: assignedTo,
      description: content,
      attachments: attachments,
      isPublic: isPublic
    });
  };

  const selectedUser = users.find(u => u.email === assignedTo);

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 1200,
        }}
      >
        <div
          onClick={e => e.stopPropagation()}
          style={{
            background: "white",
            borderRadius: "20px",
            width: "900px",
            maxWidth: "95%",
            maxHeight: "85vh",
            overflowY: "auto",
            fontFamily: "Inter, sans-serif",
          }}
        >
          {/* Header */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "24px 32px 20px",
            borderBottom: "1px solid #f1f3f5",
            position: "sticky",
            top: 0,
            background: "white",
            zIndex: 10,
          }}>
            <span style={{ fontSize: "22px", fontWeight: 600, color: "#111827" }}>New Event</span>
            <button
              onClick={onClose}
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "#6b7280", fontSize: "24px", lineHeight: 1,
                display: "flex", alignItems: "center", justifyContent: "center",
                width: "36px", height: "36px", borderRadius: "8px",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
            ><X size={20} /></button>
          </div>

          {/* body */}
          <div style={{ padding: "28px 32px" }}>
            {/* Category Dropdown */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                Category
              </label>
              <select
                value={eventCategory}
                onChange={e => setEventCategory(e.target.value)}
                style={{
                  width: "100%",
                  height: "44px",
                  padding: "0 16px",
                  border: "1.5px solid #e2e6ea",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontFamily: "inherit",
                  outline: "none",
                  color: "#111827",
                  background: "white",
                  cursor: "pointer"
                }}
              >
                {eventCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              {/* Public Checkbox */}
              <label style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginTop: "12px",
                fontSize: "14px",
                color: "#374151",
                cursor: "pointer"
              }}>
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={e => setIsPublic(e.target.checked)}
                  style={{
                    width: "16px",
                    height: "16px",
                    accentColor: "#099268",
                    cursor: "pointer"
                  }}
                />
                Public
              </label>
            </div>

            {/* Summary and Date Row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
              <div>
                <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                  Subject <span style={{ color: "#e53e3e" }}>*</span>
                </label>
                <input
                  type="text"
                  value={summary}
                  onChange={e => setSummary(e.target.value)}
                  placeholder="Enter event subject..."
                  style={{
                    width: "100%", height: "44px", padding: "0 16px",
                    border: "1.5px solid #e2e6ea", borderRadius: "10px",
                    fontSize: "14px", fontFamily: "inherit", outline: "none",
                    color: "#111827", background: "white",
                  }}
                  autoFocus
                />
              </div>
              <div>
                <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                  Date <span style={{ color: "#e53e3e" }}>*</span>
                </label>
                <input
                  type="datetime-local"
                  value={eventDate}
                  onChange={(e) => {
                    setEventDate(e.target.value);
                    e.target.blur();
                  }}
                  onClick={(e) => {
                    e.target.showPicker(); // Opens the picker on click anywhere
                  }}
                  style={{
                    width: "100%",
                    height: "44px",
                    padding: "0 16px",
                    border: "1.5px solid #e2e6ea",
                    borderRadius: "10px",
                    fontSize: "14px",
                    fontFamily: "inherit",
                    outline: "none",
                    color: "#111827",
                    background: "white",
                    // Hide the calendar icon
                    WebkitAppearance: "none",
                    MozAppearance: "none",
                    appearance: "none",
                    // Add custom arrow/icon if needed
                    backgroundImage: "none",
                  }}
                />

              </div>
            </div>

            {/* Assigned To */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                Assigned To
              </label>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div style={{ flex: 1, position: "relative" }}>
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchTerm || assignedTo || ""}
                    onChange={(e) => { setSearchTerm(e.target.value); setIsUserDropdownOpen(true); }}
                    onFocus={() => setIsUserDropdownOpen(true)}
                    placeholder={usersLoading ? "Loading users..." : "Type to search or select user..."}
                    style={{
                      width: "100%", height: "44px", padding: "0 16px",
                      border: "1.5px solid #e2e6ea", borderRadius: "10px",
                      fontSize: "14px", fontFamily: "inherit", outline: "none",
                      color: "#111827", background: "white",
                    }}
                    disabled={usersLoading}
                  />
                  {isUserDropdownOpen && !usersLoading && (
                    <div ref={dropdownRef} style={{
                      position: "absolute", top: "100%", left: 0, right: 0,
                      background: "white", border: "1.5px solid #dee2e6",
                      borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
                      overflowY: "auto", zIndex: 100, boxShadow: "0 8px 20px rgba(0,0,0,0.12)"
                    }}>
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                          margin: "8px", width: "calc(100% - 16px)", height: "38px",
                          padding: "0 12px", border: "1.5px solid #e2e6ea",
                          borderRadius: "8px", fontSize: "13px", outline: "none"
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map(user => (
                          <div
                            key={user.id}
                            onClick={() => handleSelectUser(user)}
                            style={{
                              padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                              borderBottom: "1px solid #f1f3f5"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
                            onMouseLeave={e => e.currentTarget.style.background = "white"}
                          >
                            <div style={{ fontWeight: 500 }}>{user.email}</div>
                            <div style={{ fontSize: "12px", color: "#868e96" }}>
                              {user.first_name} {user.last_name || ''}  {user.role || user.employee_type || 'User'}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div style={{ padding: "12px 16px", color: "#9ca3af", fontSize: "14px" }}>
                          No users found matching "{searchTerm}"
                        </div>
                      )}
                      <div style={{ height: "1px", background: "#e9ecef", margin: "8px 0" }} />
                      <div
                        onClick={handleOpenCreateUser}
                        style={{
                          padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                          color: "#099268", fontWeight: 600
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f8f9fa"}
                        onMouseLeave={e => e.currentTarget.style.background = "white"}
                      >
                        + Create New User
                      </div>
                    </div>
                  )}
                </div>
                {selectedUser && selectedUser.id > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.setItem('returnToLeadScreen', 'true');
                      sessionStorage.setItem('activeTab', 'Activities');
                      sessionStorage.setItem('eventModalWasOpen', 'true');
                      sessionStorage.setItem('eventModalState', JSON.stringify({
                        eventCategory,
                        isPublic,
                        assignedTo,
                        summary,
                        description,
                        attachments,
                        searchTerm,
                        eventDate,
                      }));
                      navigate(`/users/${selectedUser.id}`);
                    }}
                    style={{
                      height: "44px", width: "44px", padding: "0",
                      border: "1.5px solid #dee2e6", borderRadius: "10px",
                      background: "#fff", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}
                    title={`View ${selectedUser.email} details`}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
                      <path d="M12 12V16" />
                      <path d="M12 8H12.01" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "#f1f3f5", margin: "24px 0" }} />

            {/* Rich Text Editor */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", display: "block", marginBottom: "8px" }}>
                Description
              </label>
              <div style={{ border: "1.5px solid #e2e6ea", borderRadius: "12px", overflow: "hidden" }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: "4px",
                  padding: "10px 14px", borderBottom: "1px solid #e2e6ea",
                  background: "#f9fafb", flexWrap: "wrap",
                }}>
                  <select
                    onChange={e => { exec("formatBlock"); document.execCommand("formatBlock", false, e.target.value); }}
                    style={{
                      height: "32px", padding: "0 10px", border: "1px solid #e2e6ea",
                      borderRadius: "6px", fontSize: "12px", background: "white", cursor: "pointer"
                    }}
                  >
                    <option value="p">Normal</option>
                    <option value="h1">Heading 1</option>
                    <option value="h2">Heading 2</option>
                    <option value="h3">Heading 3</option>
                  </select>
                  <div style={{ width: "1px", height: "24px", background: "#e2e6ea", margin: "0 6px" }} />
                  {toolbarActions.map(({ label, cmd }) => (
                    <button
                      key={cmd}
                      onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                      style={{
                        background: "none", border: "none", borderRadius: "6px",
                        padding: "6px 10px", cursor: "pointer", fontSize: "13px",
                        height: "32px", minWidth: "32px"
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={e => setDescription(e.currentTarget.innerHTML)}
                  style={{
                    minHeight: "220px",
                    padding: "16px 18px",
                    fontSize: "14px",
                    fontFamily: "Inter, sans-serif",
                    color: "#111827",
                    outline: "none",
                    lineHeight: "1.6",
                  }}
                />
              </div>
            </div>

            {/* Attachments */}
            <div style={{ marginTop: "24px" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", marginBottom: "10px", display: 'flex', justifyContent: 'space-between' }}>
                <span>Select Attachments</span>
                {attachments.length > 0 && <span style={{ color: '#099268' }}>{attachments.length} selected</span>}
              </div>
              {attachments.length > 0 && (
                <div style={{ marginBottom: "12px" }}>
                  {attachments.map((name, i) => (
                    <div key={i} style={{
                      display: "inline-flex", alignItems: "center", gap: "8px",
                      background: "#f3f4f6", borderRadius: "8px",
                      padding: "6px 12px", fontSize: "13px", marginRight: "10px", marginBottom: "8px"
                    }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                      </svg>
                      {name}
                      <button style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", display: "flex", alignItems: "center" }} onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}><X size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
              <input type="file" ref={fileInputRef} multiple onChange={handleFileChange} style={{ display: "none" }} />
              <button onClick={() => fileInputRef.current?.click()} style={{
                display: "flex", alignItems: "center", gap: "8px",
                background: "none", border: "none", cursor: "pointer",
                color: "#099268", fontSize: "14px", fontWeight: 500
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add Attachment
              </button>
            </div>
          </div>

          {/* Footer */}
          <div style={{
            display: "flex", justifyContent: "flex-end",
            padding: "20px 32px 28px",
            borderTop: "1px solid #f1f3f5",
            position: "sticky", bottom: 0, background: "white"
          }}>
            <button
              onClick={handleSubmit}
              style={{
                padding: "12px 36px",
                background: "#111827", color: "white",
                border: "none", borderRadius: "10px",
                fontSize: "15px", fontWeight: 600, cursor: "pointer"
              }}
            >
              Create Event
            </button>
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateUserModal && (
        <div className="modal-overlay" onClick={() => {
          setShowCreateUserModal(false);
          sessionStorage.removeItem('eventModalWasOpen');
          sessionStorage.removeItem('eventModalState');
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
            <CreateUserModal
              isOpen={showCreateUserModal}
              onClose={() => {
                setShowCreateUserModal(false);
                sessionStorage.removeItem('eventModalWasOpen');
                sessionStorage.removeItem('eventModalState');
              }}
              onSubmit={handleUserCreated}
              isEditing={false}
              initialData={null}
            />
          </div>
        </div>
      )}
    </>
  );
}


const INITIAL_LAYOUT = [
  {
    key: "main_info",
    label: "Main Information",
    fields: [
      { fieldname: "salutation", label: "Salutation", fieldtype: "Select", is_default: true },
      { fieldname: "firstName", label: "First Name", fieldtype: "Data", is_default: true },
      { fieldname: "middleName", label: "Middle Name", fieldtype: "Data", is_default: true },
      { fieldname: "lastName", label: "Last Name", fieldtype: "Data", is_default: true },
      { fieldname: "leadOwner", label: "Lead Owner", fieldtype: "Link", is_default: true },
      { fieldname: "jobTitle", label: "Job Title", fieldtype: "Data", is_default: true },
      { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
      { fieldname: "gender", label: "Gender", fieldtype: "Select", is_default: true },
      { fieldname: "leadCategory", label: "Lead Category", fieldtype: "Select", is_default: true },
      { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
      { fieldname: "nextFollowUp", label: "Next Follow-Up", fieldtype: "Date", is_default: true },
      { fieldname: "requestType", label: "Request Type", fieldtype: "Select", is_default: true }
    ]
  }, {
    key: "organization",
    label: "Organization",
    fields: [
      { fieldname: "organizationName", label: "Organization Name", fieldtype: "Data", is_default: true },
      { fieldname: "annualRevenue", label: "Annual Revenue", fieldtype: "Data", is_default: true },
      { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
      { fieldname: "noOfEmployees", label: "No of Employees", fieldtype: "Select", is_default: true },
      { fieldname: "industry", label: "Industry", fieldtype: "Select", is_default: true },
      { fieldname: "marketSegment", label: "Market Segment", fieldtype: "Select", is_default: true },
      { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true },
    ]
  }, {
    key: "address_contacts",
    label: "Address & Contacts",
    fields: [
      { fieldname: "addressLine1", label: "Address Line 1", fieldtype: "Data", is_default: true },
      { fieldname: "addressLine2", label: "Address Line 2", fieldtype: "Data", is_default: true },
      { fieldname: "landmark", label: "Landmark", fieldtype: "Data", is_default: true },
      { fieldname: "city", label: "City", fieldtype: "Data", is_default: true },
      { fieldname: "stateProvince", label: "State/Province", fieldtype: "Data", is_default: true },
      { fieldname: "postalCode", label: "Postal Code", fieldtype: "Data", is_default: true },
      { fieldname: "country", label: "Country", fieldtype: "Select", is_default: true },
      { fieldname: "addressType", label: "Address Type", fieldtype: "Select", is_default: true }
    ]
  },
  {
    key: "contact_info",
    label: "Contact Information",
    fields: [
      { fieldname: "email", label: "Email", fieldtype: "Data", is_default: true },
      { fieldname: "mobileNo", label: "Mobile No", fieldtype: "Data", is_default: true },
      { fieldname: "primaryContactNumber", label: "Primary Contact Number", fieldtype: "Data", is_default: true },
      { fieldname: "phone", label: "Phone", fieldtype: "Data", is_default: true },
      { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
      { fieldname: "phoneExt", label: "Phone Ext.", fieldtype: "Data", is_default: true }
    ]
  },
  // {
  //   key: "qualification",
  //   label: "Qualification",
  //   fields: [
  //     { fieldname: "qualificationStatus", label: "Qualification Status", fieldtype: "Select", is_default: true },
  //     { fieldname: "qualifiedBy", label: "Qualified By", fieldtype: "Data", is_default: true },
  //     { fieldname: "qualifiedOn", label: "Qualified On", fieldtype: "Date", is_default: true }
  //   ]
  // },
  {
    key: "additional_info",
    label: "Additional Information",
    fields: [
      { fieldname: "campaignName", label: "Campaign Name", fieldtype: "Select", is_default: true },
      { fieldname: "printLanguage", label: "Print Language", fieldtype: "Select", is_default: true },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", is_default: true },
      { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check", is_default: true },
      { fieldname: "blogSubscriber", label: "Blog Subscriber", fieldtype: "Check", is_default: true },
      { fieldname: "company", label: "Company", fieldtype: "Data", is_default: true }
    ]
  }
];

function LeadStageStepper({ status, form, onChange, opportunityCount = 0 }) {
  const stages = STATUS_OPTIONS;
  const actualStatusIdx = stages.findIndex(s => s.toLowerCase() === (status || "").toLowerCase());

  let visited = form?.custom_fields?.visited_stages;
  if (!visited) {
    visited = actualStatusIdx >= 0 ? stages.slice(0, actualStatusIdx + 1) : ["Lead"];
  }

  // If there's no opportunity, remove it from visited stages so it appears inactive (greyed out)
  if (opportunityCount === 0) {
    visited = visited.filter(s => s !== "Opportunity");
  }

  return (
    <div className="stepper-wrapper">
      {stages.map((s, i) => {
        const isVisited = visited.some(v => v.toLowerCase() === s.toLowerCase());
        const isCurrent = i === actualStatusIdx;

        let cls = "inactive";
        if (isCurrent) {
          cls = "active";
        } else if (isVisited) {
          cls = "completed";
        }

        return (
          <div key={s} className={`step-btn ${cls}`} onClick={() => onChange && onChange(s)} style={{ cursor: onChange ? 'pointer' : 'default' }}>
            {cls !== "inactive" && <CheckCircle size={12} />} {s}
          </div>
        );
      })}
    </div>
  );
}

const INITIAL_SIDEBAR_LAYOUT = [
  {
    key: "sidebarOverview",
    label: "Overview",
    fields: [
      { fieldname: "status", label: "Status" },
      { fieldname: "leadCategory", label: "Lead Category" },
      { fieldname: "source", label: "Source" },
      { fieldname: "salutation", label: "Salutation" },
      { fieldname: "firstName", label: "First Name" },
      { fieldname: "middleName", label: "Middle Name" },
      { fieldname: "lastName", label: "Last Name" },
      { fieldname: "jobTitle", label: "Job Title" },
      { fieldname: "gender", label: "Gender" },
    ]
  },
  {
    key: "sidebarTeam",
    label: "Team",
    fields: [
      { fieldname: "leadOwner", label: "Lead Owner" },
    ]
  },
  {
    key: "sidebarContact",
    label: "Contact & Address",
    fields: [
      { fieldname: "mobileNo", label: "Mobile No." },
      { fieldname: "primaryContactNumber", label: "Primary Contact Number" },
      { fieldname: "email", label: "Email" },
      { fieldname: "phone", label: "Phone" },
      { fieldname: "whatsapp", label: "WhatsApp" },
      { fieldname: "phoneExt", label: "Phone Ext." },
      { fieldname: "website", label: "Website" },
      { fieldname: "addressLine1", label: "Address Line 1" },
      { fieldname: "addressLine2", label: "Address Line 2" },
      { fieldname: "landmark", label: "Landmark" },
      { fieldname: "city", label: "City" },
      { fieldname: "stateProvince", label: "State/Province" },
      { fieldname: "postalCode", label: "Postal Code" },
      { fieldname: "country", label: "Country" },
      { fieldname: "addressType", label: "Address Type" },
    ]
  },
  {
    key: "sidebarOrg",
    label: "Organization",
    fields: [
      { fieldname: "organizationName", label: "Organization Name" },
      { fieldname: "annualRevenue", label: "Annual Revenue" },
      { fieldname: "territory", label: "Territory" },
      { fieldname: "noOfEmployees", label: "No of Employees" },
      { fieldname: "industry", label: "Industry" },
      { fieldname: "marketSegment", label: "Market Segment" },
      { fieldname: "currency", label: "Currency" },
    ]
  },
  // {
  //   key: "sidebarQualification",
  //   label: "Qualification",
  //   fields: [
  //     { fieldname: "qualificationStatus", label: "Qualification Status" },
  //     { fieldname: "qualifiedBy", label: "Qualified By" },
  //     { fieldname: "qualifiedOn", label: "Qualified On" },
  //   ]
  // },
  {
    key: "sidebarAdditional",
    label: "Additional Information",
    fields: [
      { fieldname: "requestType", label: "Request Type" },
      { fieldname: "campaignName", label: "Campaign Name" },
      { fieldname: "printLanguage", label: "Print Language" },
      { fieldname: "company", label: "Company" },
      { fieldname: "disabled", label: "Disabled" },
      { fieldname: "unsubscribed", label: "Unsubscribed" },
      { fieldname: "blogSubscriber", label: "Blog Subscriber" },
    ]
  }
];





const DEFAULT_SIDEBAR_FIELDS_SET = new Set(
  INITIAL_SIDEBAR_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
);
const isDefaultSidebarField = (fieldname) => DEFAULT_SIDEBAR_FIELDS_SET.has(fieldname);

function AddNoteModal({ onClose, onSave, initialContent = "" }) {
  const editorRef = useRef(null);
  const modalContentRef = useRef(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialContent || "";
    }
  }, []);

  // Prevent click inside modal from closing
  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  // Handle mouse down on overlay - only close if clicking directly on overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const exec = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
  };

  const handleAdd = () => {
    const content = editorRef.current?.innerHTML || "";
    if (!content.trim() || content === "<br>") {
      alert("Please enter a note");
      return;
    }
    onSave(content);
  };

  const insertTable = () => {
    const rows = 3, cols = 3;
    let html = '<table style="border-collapse:collapse;width:100%">';
    for (let r = 0; r < rows; r++) {
      html += '<tr>';
      for (let c = 0; c < cols; c++) {
        html += `<td style="border:1px solid #e2e8f0;padding:6px 10px;min-width:60px">&nbsp;<\/td>`;
      }
      html += '</tr>';
    }
    html += '</table><p><br></p>';
    document.execCommand('insertHTML', false, html);
  };

  return (
    <div
      onClick={handleOverlayClick}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1300, backdropFilter: "blur(4px)"
      }}
    >
      <div
        ref={modalContentRef}
        onClick={handleModalClick}
        onMouseDown={(e) => e.stopPropagation()}
        onMouseUp={(e) => e.stopPropagation()}
        style={{
          background: "white", borderRadius: "16px",
          width: "1080px", maxWidth: "96vw",
          boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
          display: "flex", flexDirection: "column",
          maxHeight: "92vh", overflow: "hidden"
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "22px 28px 18px",
          borderBottom: "1px solid #f1f3f5"
        }}>
          <span style={{ fontSize: "20px", fontWeight: 600, color: "#111827" }}>Add a Note</span>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#6b7280", fontSize: "24px", lineHeight: 1,
              width: "36px", height: "36px", borderRadius: "8px",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          ><X size={18} /></button>
        </div>

        {/* Label */}
        <div style={{ padding: "18px 28px 10px" }}>
          <label style={{ fontSize: "14px", fontWeight: 600, color: "#374151" }}>
            Note <span style={{ color: "#ef4444" }}>*</span>
          </label>
        </div>

        {/* Editor Box */}
        <div style={{
          margin: "0 28px 20px",
          border: "1.5px solid #e2e8f0",
          borderRadius: "10px",
          overflow: "hidden",
          flex: 1,
          display: "flex",
          flexDirection: "column"
        }}>

          {/* Toolbar Row 1 */}
          <div style={{
            display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
            borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
          }}>

            {/* Block format */}
            <select
              onChange={e => { exec("formatBlock", e.target.value); e.target.value = "p"; }}
              style={{
                height: "36px", padding: "0 10px", border: "1px solid #e2e8f0",
                borderRadius: "7px", fontSize: "13px", background: "white",
                cursor: "pointer", marginRight: "4px", fontFamily: "inherit",
                color: "#374151"
              }}
            >
              <option value="p">Normal</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>

            {/* Divider */}
            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            {/* Font size select */}
            <select
              onChange={e => { exec("fontSize", e.target.value); }}
              style={{
                height: "36px", padding: "0 8px", border: "1px solid #e2e8f0",
                borderRadius: "7px", fontSize: "13px", background: "white",
                cursor: "pointer", marginRight: "4px", color: "#374151"
              }}
            >
              <option value="">---</option>
              <option value="1">8</option>
              <option value="2">10</option>
              <option value="3">12</option>
              <option value="4">14</option>
              <option value="5">18</option>
              <option value="6">24</option>
            </select>

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            {/* B I U S */}
            {[
              { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
              { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
              { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
              { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
            ].map(({ label, cmd, style: s }) => (
              <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                style={{
                  ...s, background: "none", border: "none", borderRadius: "6px",
                  padding: "0 10px", cursor: "pointer", fontSize: "15px",
                  height: "36px", display: "flex", alignItems: "center",
                  justifyContent: "center", color: "#374151", minWidth: "36px"
                }}
                onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}
              >{label}</button>
            ))}

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            {/* Font color */}
            <label title="Text Color" style={{
              width: "36px", height: "36px", display: "flex", alignItems: "center",
              justifyContent: "center", borderRadius: "6px", cursor: "pointer",
              position: "relative"
            }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
            >
              <span style={{ fontSize: "15px", fontWeight: 700, color: "#374151", borderBottom: "3px solid #ef4444" }}>A</span>
              <input type="color" defaultValue="#000000"
                onChange={e => exec("foreColor", e.target.value)}
                style={{ position: "absolute", opacity: 0, width: "100%", height: "100%", cursor: "pointer" }} />
            </label>

            {/* Highlight */}
            <label title="Highlight" style={{
              width: "36px", height: "36px", display: "flex", alignItems: "center",
              justifyContent: "center", borderRadius: "6px", cursor: "pointer",
              position: "relative"
            }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
            >
              <span style={{ fontSize: "13px", background: "#fbbf24", padding: "2px 5px", borderRadius: "3px", color: "#374151", fontWeight: 600 }}>ab</span>
              <input type="color" defaultValue="#fbbf24"
                onChange={e => exec("hiliteColor", e.target.value)}
                style={{ position: "absolute", opacity: 0, width: "100%", height: "100%", cursor: "pointer" }} />
            </label>

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            {/* Quote */}
            <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "blockquote"); }}
              style={{
                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                cursor: "pointer", fontSize: "20px", height: "36px", color: "#374151",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Blockquote"
            >"</button>

            {/* Code */}
            <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "pre"); }}
              style={{
                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                cursor: "pointer", fontSize: "13px", height: "36px", color: "#374151",
                fontFamily: "monospace", display: "flex", alignItems: "center", justifyContent: "center"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Code"
            >&lt;/&gt;</button>

            {/* Paragraph */}
            <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "p"); }}
              style={{
                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                cursor: "pointer", height: "36px", color: "#374151", fontSize: "17px",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Paragraph"
            >-—</button>
          </div>

          {/* Toolbar Row 2 */}
          <div style={{
            display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
            borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
          }}>

            {/* Link */}
            <button onMouseDown={e => {
              e.preventDefault();
              const url = prompt("Enter URL:");
              if (url) exec("createLink", url);
            }}
              style={{
                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                cursor: "pointer", height: "36px", color: "#374151",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Insert Link"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </button>

            {/* Image */}
            <label style={{
              background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
              cursor: "pointer", height: "36px", color: "#374151",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Insert Image"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = ev => exec("insertImage", ev.target.result);
                reader.readAsDataURL(file);
              }} />
            </label>

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            {/* OL */}
            <button onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
              style={{
                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                cursor: "pointer", height: "36px", color: "#374151",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Ordered List"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="10" y1="6" x2="21" y2="6" />
                <line x1="10" y1="12" x2="21" y2="12" />
                <line x1="10" y1="18" x2="21" y2="18" />
                <path d="M4 6h1v4" /><path d="M4 10h2" />
                <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
              </svg>
            </button>

            {/* UL */}
            <button onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
              style={{
                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                cursor: "pointer", height: "36px", color: "#374151",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Unordered List"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="9" y1="6" x2="20" y2="6" />
                <line x1="9" y1="12" x2="20" y2="12" />
                <line x1="9" y1="18" x2="20" y2="18" />
                <circle cx="4" cy="6" r="1.5" fill="currentColor" />
                <circle cx="4" cy="12" r="1.5" fill="currentColor" />
                <circle cx="4" cy="18" r="1.5" fill="currentColor" />
              </svg>
            </button>

            {/* Checklist */}
            <button onMouseDown={e => {
              e.preventDefault();
              exec("insertHTML", '<ul style="list-style:none;padding-left:4px"><li><input type="checkbox" style="margin-right:6px">&nbsp;</li></ul>');
            }}
              style={{
                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                cursor: "pointer", height: "36px", color: "#374151",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Checklist"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </button>

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            {/* Align Left, Center, Right */}
            {[
              {
                title: "Align Left", cmd: "justifyLeft",
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="15" y2="12" />
                  <line x1="3" y1="18" x2="18" y2="18" />
                </svg>
              },
              {
                title: "Align Center", cmd: "justifyCenter",
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="6" y1="12" x2="18" y2="12" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                </svg>
              },
              {
                title: "Align Right", cmd: "justifyRight",
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="9" y1="12" x2="21" y2="12" />
                  <line x1="6" y1="18" x2="21" y2="18" />
                </svg>
              },
            ].map(({ title, cmd, icon }) => (
              <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                style={{
                  background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                  cursor: "pointer", height: "36px", color: "#374151",
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}
                onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}
                title={title}
              >{icon}</button>
            ))}

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            {/* Table */}
            <button onMouseDown={e => { e.preventDefault(); insertTable(); }}
              style={{
                background: "none", border: "none", borderRadius: "6px", padding: "0 12px",
                cursor: "pointer", height: "36px", color: "#374151", fontSize: "14px",
                fontWeight: 500, display: "flex", alignItems: "center", gap: "6px"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Insert Table"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="3" y1="15" x2="21" y2="15" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <line x1="15" y1="3" x2="15" y2="21" />
              </svg>
              Table
            </button>
          </div>

          {/* Content Editable area */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            style={{
              minHeight: "380px", maxHeight: "520px",
              padding: "16px 20px", fontSize: "15px",
              fontFamily: "Inter, sans-serif", color: "#111827",
              outline: "none", lineHeight: "1.7", overflowY: "auto",
              background: "white", flex: 1
            }}
          />
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", justifyContent: "flex-end",
          padding: "12px 28px 24px"
        }}>
          <button
            onClick={handleAdd}
            style={{
              padding: "11px 48px",
              background: "#111827", color: "white",
              border: "none", borderRadius: "10px",
              fontSize: "15px", fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit",
              transition: "background 0.15s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#1f2937"}
            onMouseLeave={e => e.currentTarget.style.background = "#111827"}
          >Add</button>
        </div>
      </div>
    </div>
  );
}

function SendEmailModal({ onClose, onSend, defaultTo = "", defaultSubject = "" }) {
  const [to, setTo] = useState(defaultTo);
  const [subject, setSubject] = useState(defaultSubject);
  const [sending, setSending] = useState(false);
  const editorRef = useRef(null);
  const modalContentRef = useRef(null);

  const handleModalClick = (e) => e.stopPropagation();
  const handleOverlayClick = (e) => { if (e.target === e.currentTarget) onClose(); };

  const exec = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
  };

  const handleSend = async () => {
    if (!to.trim()) { alert("Please enter a recipient email"); return; }
    if (!subject.trim()) { alert("Please enter a subject"); return; }
    const content = editorRef.current?.innerHTML || "";
    if (!content.trim() || content === "<br>") { alert("Please write a message"); return; }

    setSending(true);
    const ok = await onSend({ to: to.trim(), subject: subject.trim(), body: content });
    setSending(false);
    if (ok) onClose();
  };

  return (
    <div
      onClick={handleOverlayClick}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1300, backdropFilter: "blur(4px)"
      }}
    >
      <div
        ref={modalContentRef}
        onClick={handleModalClick}
        onMouseDown={(e) => e.stopPropagation()}
        onMouseUp={(e) => e.stopPropagation()}
        style={{
          background: "white", borderRadius: "16px",
          width: "900px", maxWidth: "95vw",
          boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
          display: "flex", flexDirection: "column",
          maxHeight: "90vh", overflow: "hidden"
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "22px 28px 18px", borderBottom: "1px solid #f1f3f5"
        }}>
          <span style={{ fontSize: "20px", fontWeight: 600, color: "#111827" }}>New Email</span>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#6b7280", fontSize: "24px", lineHeight: 1,
              width: "36px", height: "36px", borderRadius: "8px",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          ><X size={18} /></button>
        </div>

        {/* To + Subject */}
        <div style={{ padding: "18px 28px 0" }}>
          <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid #f1f3f5", padding: "10px 0" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", width: "70px" }}>To</label>
            <input
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="recipient@example.com"
              style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", color: "#111827", fontFamily: "inherit" }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid #f1f3f5", padding: "10px 0" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", width: "70px" }}>Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
              style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", color: "#111827", fontFamily: "inherit" }}
            />
          </div>
        </div>

        {/* Editor Box */}
        <div style={{
          margin: "18px 28px 20px",
          border: "1.5px solid #e2e8f0",
          borderRadius: "10px",
          overflow: "hidden",
          flex: 1,
          display: "flex",
          flexDirection: "column"
        }}>
          {/* Toolbar */}
          <div style={{
            display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
            borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
          }}>
            <select
              onChange={e => { exec("formatBlock", e.target.value); e.target.value = "p"; }}
              style={{
                height: "36px", padding: "0 10px", border: "1px solid #e2e8f0",
                borderRadius: "7px", fontSize: "13px", background: "white",
                cursor: "pointer", marginRight: "4px", fontFamily: "inherit", color: "#374151"
              }}
            >
              <option value="p">Normal</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            {[
              { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
              { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
              { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
              { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
            ].map(({ label, cmd, style: s }) => (
              <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                style={{
                  ...s, background: "none", border: "none", borderRadius: "6px",
                  padding: "0 10px", cursor: "pointer", fontSize: "15px",
                  height: "36px", display: "flex", alignItems: "center",
                  justifyContent: "center", color: "#374151", minWidth: "36px"
                }}
                onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}
              >{label}</button>
            ))}

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            <button onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
              style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Bullet List"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
                <circle cx="4" cy="6" r="1.5" fill="currentColor" /><circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="4" cy="18" r="1.5" fill="currentColor" />
              </svg>
            </button>
            <button onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
              style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Numbered List"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
                <path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
              </svg>
            </button>

            <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

            <button onMouseDown={e => {
              e.preventDefault();
              const url = prompt("Enter URL:");
              if (url) exec("createLink", url);
            }}
              style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
              onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
              title="Insert Link"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </button>
          </div>

          {/* Editor */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            style={{
              minHeight: "260px", maxHeight: "420px",
              padding: "16px 20px", fontSize: "14px",
              fontFamily: "Inter, sans-serif", color: "#111827",
              outline: "none", lineHeight: "1.7", overflowY: "auto",
              background: "white", flex: 1
            }}
          />
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", justifyContent: "flex-end",
          padding: "12px 28px 24px"
        }}>
          <button
            onClick={handleSend}
            disabled={sending}
            style={{
              padding: "11px 36px",
              background: sending ? "#94a3b8" : "#111827", color: "white",
              border: "none", borderRadius: "10px",
              fontSize: "15px", fontWeight: 600,
              cursor: sending ? "not-allowed" : "pointer", fontFamily: "inherit",
              transition: "background 0.15s"
            }}
            onMouseEnter={e => { if (!sending) e.currentTarget.style.background = "#1f2937"; }}
            onMouseLeave={e => { if (!sending) e.currentTarget.style.background = "#111827"; }}
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

function InlineEditableField({
  value,
  onSave,
  fieldName,
  type = "text",
  options = null,
  placeholder = "-",
  isRequired = false
}) {
  const formatDateValue = (val) => {
    if (!val) return "";
    const d = new Date(val);
    if (isNaN(d.getTime())) return val;
    // Format using local time instead of UTC to avoid date shifting
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(type === 'date' ? formatDateValue(value) : (value || ""));
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isEditing) {
      setTempValue(type === 'date' ? formatDateValue(value) : (value || ""));
    }
  }, [value, isEditing, type]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (type === 'date' && inputRef.current.showPicker) {
        try {
          inputRef.current.showPicker();
        } catch (err) {
          // Ignore error if browser requires stricter user gesture
        }
      }
    }
  }, [isEditing, type]);

  const handleSave = () => {
    if (isRequired && !tempValue.trim()) {
      alert(`${fieldName} is required`);
      return;
    }
    onSave(fieldName, tempValue);
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setTempValue(value || "");
      setIsEditing(false);
    }
  };

  if (isEditing) {
    if (options) {
      return (
        <select
          ref={inputRef}
          value={tempValue}
          onChange={e => setTempValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          style={{
            width: '100%',
            padding: '6px 10px',
            border: '2px solid #099268',
            borderRadius: '6px',
            fontSize: '14px',
            outline: 'none',
            height: '36px',
            background: '#f8fafc',
            color: '#1e293b',
            cursor: 'pointer',
            boxShadow: '0 0 0 3px rgba(9, 146, 104, 0.1)',
            fontFamily: 'Inter, sans-serif',
            appearance: 'none',
            backgroundImage: 'none',
            paddingRight: '10px'
          }}
          autoFocus
        >
          <option value="">Select...</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    }

    return (
      <input
        ref={inputRef}
        type={type}
        value={tempValue}
        onChange={e => setTempValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        onClick={(e) => {
          if (type === 'date' && e.target.showPicker) {
            try {
              e.target.showPicker();
            } catch (err) { }
          }
        }}
        style={{
          width: '100%',
          padding: '6px 10px',
          border: '2px solid #099268',
          borderRadius: '6px',
          fontSize: '14px',
          outline: 'none',
          height: '36px',
          background: '#f8fafc',
          color: '#1e293b',
          boxShadow: '0 0 0 3px rgba(9, 146, 104, 0.1)',
          fontFamily: 'Inter, sans-serif'
        }}
        autoFocus
      />
    );
  }

  return (
    <div
      onClick={() => setIsEditing(true)}
      style={{
        cursor: 'pointer',
        padding: '6px 10px',
        height: '36px',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        transition: 'all 0.2s ease',
        backgroundColor: '#fff',
        border: '1px solid #e2e8f0',
        color: '#1e293b',
        fontSize: '14px',
        fontWeight: 500,
        boxSizing: 'border-box'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#099268';
        e.currentTarget.style.boxShadow = '0 0 0 1px #099268';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#e2e8f0';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <span style={{ color: value ? '#1e293b' : '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {(type === 'date' ? formatDateValue(value) : value) || <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>{placeholder}</span>}
      </span>

      {type === 'date' && !options && (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginLeft: '8px' }}>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
      )}
    </div>
  );
}

function EditableField({ label, value, onChange, type = "text", options = null, placeholder = "Add..." }) {
  const [editing, setEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value || "");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!editing) {
      setTempValue(value || "");
    }
  }, [value, editing])

  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus();
  }, [editing]);

  const commit = () => {
    setEditing(false);
    if (tempValue !== value) onChange(tempValue);
  };

  if (editing) {
    if (options) {
      return (
        <div className="sidebar-field-row" style={{ alignItems: 'center' }}>
          <span className="sidebar-field-label" style={{
            fontSize: '12px', fontWeight: 500, color: '#64748b', flexShrink: 0, marginRight: '8px'
          }}>
            {label}
          </span>
          <select
            ref={inputRef}
            className="sidebar-field-input"
            value={tempValue}
            onChange={e => setTempValue(e.target.value)}
            onBlur={commit}
            onKeyDown={e => e.key === "Enter" && commit()}
            style={{
              height: '32px',
              fontSize: '13px',
              padding: '0 10px',
              border: '1.5px solid #099268',
              borderRadius: '6px',
              outline: 'none',
              background: '#f8fafc',
              maxWidth: '180px',
              width: 'auto',
              color: '#1e293b',
              textAlign: 'right'
            }}
          >
            <option value="">Select...</option>
            {options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      );
    }
    return (
      <div className="sidebar-field-row" style={{ alignItems: 'center' }}>
        <span className="sidebar-field-label" style={{
          fontSize: '12px', fontWeight: 500, color: '#64748b', flexShrink: 0, marginRight: '8px'
        }}>
          {label}
        </span>
        <input
          ref={inputRef}
          className="sidebar-field-input"
          type={type}
          value={tempValue}
          onChange={e => setTempValue(e.target.value)}
          onBlur={commit}
          onKeyDown={e => e.key === "Enter" && commit()}
          style={{
            height: '32px',
            fontSize: '13px',
            padding: '0 10px',
            border: '1.5px solid #099268',
            borderRadius: '6px',
            outline: 'none',
            background: '#f8fafc',
            maxWidth: '180px',
            width: 'auto',
            color: '#1e293b',
            textAlign: 'right'
          }}
        />
      </div>
    );
  }
  return (
    <div className="sidebar-field-row" style={{
      padding: '6px 0',
      borderBottom: '1px solid #f1f5f9',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <span className="sidebar-field-label" style={{
        fontSize: '12px',
        fontWeight: 500,
        color: '#64748b',
        flexShrink: 0,
        marginRight: '8px'
      }}>
        {label}
      </span>
      <div
        className="sidebar-field-value-wrapper"
        onClick={() => { setTempValue(value || ""); setEditing(true); }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          cursor: "pointer",
          flex: 1,
          justifyContent: 'flex-end'
        }}
      >
        <span className={`sidebar-field-value ${!value ? "empty" : ""}`} style={label === 'Status' ? {
          fontSize: '12px',
          fontWeight: 600,
          color: '#fff',
          backgroundColor: '#099268',
          padding: '4px 10px',
          borderRadius: '12px',
          transition: 'all 0.2s',
          maxWidth: '180px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        } : {
          fontSize: '13px',
          color: value ? '#1e293b' : '#94a3b8',
          fontStyle: value ? 'normal' : 'italic',
          padding: '4px 8px',
          borderRadius: '6px',
          transition: 'all 0.2s',
          maxWidth: '180px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {value || placeholder}
        </span>
      </div>
    </div>
  );
}



function SidebarFormBuilderModal({ isOpen, onClose, initialLayout, onSave, customFieldsList, onAddCustomField, onDeleteCustomField }) {
  const [localLayout, setLocalLayout] = useState([]);
  const [draggedItem, setDraggedItem] = useState(null); // { sectionIdx, fieldIdx }
  const [editingLabel, setEditingLabel] = useState(null); // { sectionIdx, fieldIdx }
  const [tempLabel, setTempLabel] = useState("");
  const [addingToSection, setAddingToSection] = useState(null);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("Data");
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLocalLayout(JSON.parse(JSON.stringify(initialLayout)));
      setEditingLabel(null);
      setAddingToSection(null);
    }
  }, [isOpen, initialLayout]);

  if (!isOpen) return null;

  const handleDragStart = (sectionIdx, fieldIdx) => setDraggedItem({ sectionIdx, fieldIdx });

  const handleDropOnField = (targetSectionIdx, targetFieldIdx) => {
    if (!draggedItem) return;
    setLocalLayout(prev => {
      const layout = JSON.parse(JSON.stringify(prev));
      const { sectionIdx: srcSec, fieldIdx: srcFld } = draggedItem;
      if (srcSec === targetSectionIdx) {
        const fields = [...layout[srcSec].fields];
        const [moved] = fields.splice(srcFld, 1);
        fields.splice(targetFieldIdx, 0, moved);
        layout[srcSec].fields = fields;
      } else {
        const [moved] = layout[srcSec].fields.splice(srcFld, 1);
        layout[targetSectionIdx].fields.splice(targetFieldIdx, 0, moved);
      }
      return layout;
    });
    setDraggedItem(null);
  };

  const handleDropOnSectionEnd = (targetSectionIdx) => {
    if (!draggedItem) return;
    setLocalLayout(prev => {
      const layout = JSON.parse(JSON.stringify(prev));
      const { sectionIdx: srcSec, fieldIdx: srcFld } = draggedItem;
      if (srcSec === targetSectionIdx) {
        const fields = [...layout[srcSec].fields];
        const [moved] = fields.splice(srcFld, 1);
        fields.push(moved);
        layout[srcSec].fields = fields;
      } else {
        const [moved] = layout[srcSec].fields.splice(srcFld, 1);
        layout[targetSectionIdx].fields.push(moved);
      }
      return layout;
    });
    setDraggedItem(null);
  };

  const startEditLabel = (sectionIdx, fieldIdx, currentLabel) => {
    setEditingLabel({ sectionIdx, fieldIdx });
    setTempLabel(currentLabel);
  };

  const commitLabelEdit = () => {
    if (!editingLabel || !tempLabel.trim()) { setEditingLabel(null); return; }
    setLocalLayout(prev => {
      const layout = JSON.parse(JSON.stringify(prev));
      layout[editingLabel.sectionIdx].fields[editingLabel.fieldIdx].label = tempLabel.trim();
      return layout;
    });
    setEditingLabel(null);
  };

  const handleDeleteField = async (sectionIdx, fieldIdx, field) => {
    if (!window.confirm(`Remove "${field.label}" from sidebar? ${field.is_custom ? "This will also delete the custom field everywhere." : ""}`)) return;
    if (field.is_custom && onDeleteCustomField) {
      await onDeleteCustomField(field.fieldname);
    }
    setLocalLayout(prev => {
      const layout = JSON.parse(JSON.stringify(prev));
      layout[sectionIdx].fields.splice(fieldIdx, 1);
      return layout;
    });
  };

  const handleAddField = async (sectionIdx) => {
    if (!newFieldName.trim()) return;
    const slug = "custom_" + newFieldName.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
    const section = localLayout[sectionIdx];

    if (onAddCustomField) {
      await onAddCustomField({
        label: newFieldName.trim(),
        fieldname: slug,
        fieldtype: newFieldType,
        options: newFieldType === "Select" ? newFieldOptions : null,
        section: section.label,
      });
    }

    setLocalLayout(prev => {
      const layout = JSON.parse(JSON.stringify(prev));
      layout[sectionIdx].fields.push({
        fieldname: slug, label: newFieldName.trim(), is_custom: true,
        fieldtype: newFieldType, options: newFieldType === "Select" ? newFieldOptions : ""
      });
      return layout;
    });

    setNewFieldName(""); setNewFieldOptions(""); setNewFieldType("Data");
    setAddingToSection(null);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    const ok = await onSave(localLayout);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1300, backdropFilter: 'blur(4px)'
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white', borderRadius: '20px', width: '640px', maxWidth: '95%',
          maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
          boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '22px 28px 18px', borderBottom: '1px solid #f1f3f5'
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
              Customize Sidebar Fields
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
              Drag fields to reorder, rename, add, or remove them
            </p>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#64748b',
            fontSize: '22px', lineHeight: 1, width: '34px', height: '34px', borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          ><X size={18} /></button>
        </div>

        {/* body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 28px' }}>
          {localLayout.map((section, sectionIdx) => (
            <div
              key={section.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => { if (section.fields.length === 0) handleDropOnSectionEnd(sectionIdx); }}
              style={{ marginBottom: '22px' }}
            >
              <div style={{
                fontSize: '12px', fontWeight: 700, color: '#099268', textTransform: 'uppercase',
                letterSpacing: '0.5px', marginBottom: '10px', paddingBottom: '6px',
                borderBottom: '1px solid #e2e8f0'
              }}>
                {section.label}
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (section.fields.length === 0) handleDropOnSectionEnd(sectionIdx); }}
                style={{ display: 'flex', flexDirection: 'column', gap: '6px', minHeight: '8px' }}
              >
                {section.fields.map((field, fieldIdx) => {
                  const isEditingThis = editingLabel &&
                    editingLabel.sectionIdx === sectionIdx && editingLabel.fieldIdx === fieldIdx;
                  const isDragging = draggedItem &&
                    draggedItem.sectionIdx === sectionIdx && draggedItem.fieldIdx === fieldIdx;

                  return (
                    <div
                      key={field.fieldname}
                      draggable
                      onDragStart={() => handleDragStart(sectionIdx, fieldIdx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.stopPropagation(); handleDropOnField(sectionIdx, fieldIdx); }}
                      onDragEnd={() => setDraggedItem(null)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px',
                        background: isDragging ? '#f0fdf4' : 'white', cursor: 'grab',
                        opacity: isDragging ? 0.4 : 1, transition: 'background 0.15s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                        <span style={{ cursor: 'grab', display: 'flex', alignItems: 'center' }}><GripVertical size={14} color="#cbd5e1" /></span>
                        {isEditingThis ? (
                          <input
                            type="text"
                            value={tempLabel}
                            onChange={(e) => setTempLabel(e.target.value)}
                            onBlur={commitLabelEdit}
                            onKeyDown={(e) => { if (e.key === 'Enter') commitLabelEdit(); }}
                            autoFocus
                            style={{
                              height: '30px', fontSize: '13px', padding: '0 8px', flex: 1,
                              border: '1.5px solid #099268', borderRadius: '6px', outline: 'none'
                            }}
                          />
                        ) : (
                          <span style={{ fontSize: '14px', fontWeight: 500, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {field.label}
                          </span>
                        )}
                        {field.is_custom && (
                          <span style={{
                            fontSize: '10px', fontWeight: 700, color: '#099268', background: '#ebfbee',
                            padding: '2px 6px', borderRadius: '6px', flexShrink: 0
                          }}>
                            Custom
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                        {!isEditingThis && (
                          <button type="button" onClick={() => startEditLabel(sectionIdx, fieldIdx, field.label)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', color: '#64748b' }}
                            title="Rename"><Pencil size={14} /></button>
                        )}
                        <button type="button" onClick={() => handleDeleteField(sectionIdx, fieldIdx, field)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', color: '#64748b' }}
                          title="Remove from sidebar"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add field row */}
              {addingToSection === section.key ? (
                <div style={{ marginTop: '10px', background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <input type="text" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)}
                      placeholder="Field label" style={{ height: '36px', fontSize: '13px', padding: '0 10px', border: '1.5px solid #e2e8f0', borderRadius: '8px', outline: 'none' }} />
                    <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}
                      style={{ height: '36px', fontSize: '13px', padding: '0 10px', border: '1.5px solid #e2e8f0', borderRadius: '8px', outline: 'none' }}>
                      <option value="Data">Data (Text)</option>
                      <option value="Select">Select (Dropdown)</option>
                      <option value="Check">Check (Checkbox)</option>
                    </select>
                  </div>
                  {newFieldType === "Select" && (
                    <input type="text" value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)}
                      placeholder="Option 1, Option 2" style={{ height: '36px', fontSize: '13px', padding: '0 10px', width: '100%', marginBottom: '10px', border: '1.5px solid #e2e8f0', borderRadius: '8px', outline: 'none', boxSizing: 'border-box' }} />
                  )}
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => setAddingToSection(null)}
                      style={{ padding: '6px 14px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer', background: 'white', border: '1px solid #e2e8f0' }}>
                      Cancel
                    </button>
                    <button type="button" onClick={() => handleAddField(sectionIdx)}
                      style={{ padding: '6px 14px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer', background: '#099268', color: 'white', border: 'none', fontWeight: 600 }}>
                      Add
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setAddingToSection(section.key)}
                  style={{
                    marginTop: '10px', width: '100%', border: '1.5px dashed #cbd5e1', background: 'transparent',
                    color: '#64748b', padding: '8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#099268'; e.currentTarget.style.color = '#099268'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.color = '#64748b'; }}
                >
                  + Add Field to {section.label}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: '12px',
          padding: '16px 28px 22px', borderTop: '1px solid #f1f3f5'
        }}>
          <button onClick={onClose} style={{
            padding: '9px 22px', borderRadius: '8px', border: '1px solid #e2e8f0',
            background: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: 500
          }}>
            Cancel
          </button>
          <button onClick={handleSaveAll} disabled={saving} style={{
            padding: '9px 22px', borderRadius: '8px', border: 'none',
            background: saving ? '#94a3b8' : '#0f172a', color: 'white',
            cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600
          }}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

const DEFAULT_FIELDS_SET = new Set(
  INITIAL_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
);

const isDefaultField = (fieldname) => DEFAULT_FIELDS_SET.has(fieldname);

export default function LeadScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const companySchema = searchParams.get("schema");

  const navigate = useNavigate();
  const location = useLocation();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("Details");
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [form, setForm] = useState(null);
  // Interactive Customization Mode States
  const [isCustomizeMode, setIsCustomizeMode] = useState(false);
  const [customLayout, setCustomLayout] = useState(null);
  const [draggedField, setDraggedField] = useState(null); // { sectionIdx, fieldIdx }
  const [editingLabelField, setEditingLabelField] = useState(null); // { sectionIdx, fieldIdx }
  const [tempLabelValue, setTempLabelValue] = useState("");

  // Inline Custom Field Addition States
  const [addingFieldToSection, setAddingFieldToSection] = useState(null); // section key
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("Data");
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [activeAdvSearch, setActiveAdvSearch] = useState(null);

  const [sidebarCustomLayout, setSidebarCustomLayout] = useState(null);


  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [currenciesLoading, setCurrenciesLoading] = useState(false);
  const [currencyIdMap, setCurrencyIdMap] = useState({});
  const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [showDispositionDropdown, setShowDispositionDropdown] = useState(false);

  const [collapsed, setCollapsed] = useState({
    main: false,
    contact: false,
    organization: false,
    address: true,
    qualification: true,
    additional: false,
    sidebarOverview: false,
    sidebarContact: true,
    sidebarOrg: true,
    sidebarQualification: true,
    sidebarAdditional: true,
  });

  // Dropdown options state
  const [salutationOptions, setSalutationOptions] = useState([]);
  const [salutationsLoading, setSalutationsLoading] = useState(false);
  const [genderOptions, setGenderOptions] = useState([]);
  const [gendersLoading, setGendersLoading] = useState(false);
  const [sourceOptions, setSourceOptions] = useState([]);
  const [sourcesLoading, setSourcesLoading] = useState(false);
  const [showCreateGenderModal, setShowCreateGenderModal] = useState(false);
  const [showCreateSalutationModal, setShowCreateSalutationModal] = useState(false);
  const [showCreateSourceModal, setShowCreateSourceModal] = useState(false);

  // Add these states with your other states
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showUserAdvSearch, setShowUserAdvSearch] = useState(false);
  const [userAdvSearch, setUserAdvSearch] = useState("");
  const [showAssignColleagueModal, setShowAssignColleagueModal] = useState(false);
  const [colleagueSearch, setColleagueSearch] = useState("");
  const [showGenderAdvSearch, setShowGenderAdvSearch] = useState(false);
  const [genderAdvSearch, setGenderAdvSearch] = useState("");
  const [showSalutationAdvSearch, setShowSalutationAdvSearch] = useState(false);
  const [salutationAdvSearch, setSalutationAdvSearch] = useState("");
  const [showSourceAdvSearch, setShowSourceAdvSearch] = useState(false);
  const [sourceAdvSearch, setSourceAdvSearch] = useState("");
  const [salutationIdMap, setSalutationIdMap] = useState({});
  const [genderIdMap, setGenderIdMap] = useState({});

  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [territoriesLoading, setTerritoriesLoading] = useState(false);
  const [showTerritoryAdvSearch, setShowTerritoryAdvSearch] = useState(false);
  const [territoryAdvSearch, setTerritoryAdvSearch] = useState("");
  const [showCreateTerritoryModal, setShowCreateTerritoryModal] = useState(false);
  const [territoryIdMap, setTerritoryIdMap] = useState({});

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [customFields, setCustomFields] = useState([]);
  const [propertySetters, setPropertySetters] = useState([]);
  const [activities, setActivities] = useState([]);
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);
  const fileInputRef = useRef(null);
  const [showActionDropdown, setShowActionDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const statusDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [showTeamRoleDropdown, setShowTeamRoleDropdown] = useState(null);
  const [showConnectionsDropdown, setShowConnectionsDropdown] = useState(false);
  const connectionsDropdownRef = useRef(null);

  const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
  const [marketSegmentIdMap, setMarketSegmentIdMap] = useState({});
  const [marketSegmentsLoading, setMarketSegmentsLoading] = useState(false);

  const [countryOptions, setCountryOptions] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(false);
  const [countriesRawData, setCountriesRawData] = useState([]);

  const [industryOptions, setIndustryOptions] = useState([]);
  const [industriesLoading, setIndustriesLoading] = useState(false);
  const [industryIdMap, setIndustryIdMap] = useState({});

  const [campaignOptions, setCampaignOptions] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const [campaignIdMap, setCampaignIdMap] = useState({});

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [showNewEventModal, setShowNewEventModal] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [showNewEmailBox, setShowNewEmailBox] = useState(false);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  // Google Calendar state
  const [gcalEvents, setGcalEvents] = useState([]);
  const [gcalLoading, setGcalLoading] = useState(false);

  const [notes, setNotes] = useState([]);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);

  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);

  const [stateOptions, setStateOptions] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [showCreateStateModal, setShowCreateStateModal] = useState(false);
  const [showCreateOpportunityModal, setShowCreateOpportunityModal] = useState(false);
  const [showCreateDropdown, setShowCreateDropdown] = useState(false);
  const [convertModalData, setConvertModalData] = useState(null);
  const [opportunityCount, setOpportunityCount] = useState(0);
  const [quotationCount, setQuotationCount] = useState(0);
  const [recentOpportunities, setRecentOpportunities] = useState([]);
  const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
  const [showCreateMarketSegmentModal, setShowCreateMarketSegmentModal] = useState(false);
  const [showIndustryModal, setShowIndustryModal] = useState(false);

  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);
  const [viewMode, setViewMode] = useState('view'); // 'view' or 'edit'

  const [showAttachmentsDropdown, setShowAttachmentsDropdown] = useState(false);
  const attachmentsDropdownRef = useRef(null);

  const [tags, setTags] = useState([]);
  const [tagsLoading, setTagsLoading] = useState(false);
  const [showTagsDropdown, setShowTagsDropdown] = useState(false);
  const [showAssignedToDropdown, setShowAssignedToDropdown] = useState(false);
  const [assignedToSearch, setAssignedToSearch] = useState('');
  const [newTagInput, setNewTagInput] = useState("");
  const tagsDropdownRef = useRef(null);
  const notesTagsDropdownRef = useRef(null);
  const assignedToDropdownRef = useRef(null);
  const [showSendEmailModal, setShowSendEmailModal] = useState(false);

  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
  const [showQualificationInsteadOfContact, setShowQualificationInsteadOfContact] = useState(false);
  const [showAdditionalInsteadOfOrg, setShowAdditionalInsteadOfOrg] = useState(false);
  const [activeTopTab, setActiveTopTab] = useState("overview"); // "overview", "organization", "additional"
  const [activeBottomTab, setActiveBottomTab] = useState("contact"); // "contact", "address", "qualification"

  const [showFormBuilder, setShowFormBuilder] = useState(false);
  const [formBuilderMode, setFormBuilderMode] = useState('view'); // 'view', 'edit', 'add'
  const [editingFieldData, setEditingFieldData] = useState(null);
  const [formBuilderFields, setFormBuilderFields] = useState([]);
  const [newFieldData, setNewFieldData] = useState({
    label: '',
    fieldname: '',
    fieldtype: 'Data',
    options: '',
    section: 'main_info'
  });






  const getUserTimezone = () => {
    // Get from localStorage if stored
    const storedTimezone = localStorage.getItem('user_timezone');
    if (storedTimezone) return storedTimezone;

    // Fallback to browser timezone
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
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
      localStorage.setItem("user_email", userEmail);

    } catch (error) {
      console.error("Failed to get user from token:", error);
      const storedEmail = localStorage.getItem("user_email");
      if (storedEmail) setCurrentUserEmail(storedEmail);
    }
  };

  const fetchCurrencyOptions = async () => {
    setCurrenciesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrencyOptions(data.map(c => c.currency_name || c.name));
        const idMap = {};
        data.forEach(c => { idMap[c.currency_name || c.name] = c.id; });
        setCurrencyIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setCurrenciesLoading(false); }
  };




  const fetchOpportunityCount = async () => {
    if (!id || id === 'new') return;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/opportunities?lead_id=${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setOpportunityCount(Array.isArray(data) ? data.length : 0);
      }
    } catch (error) {
      console.error("Failed to fetch opportunity count:", error);
    }
  };

  // REMOVE the sessionStorage.setItem lines from fetchQuotationCount:
  const fetchQuotationCount = async () => {
    if (!id || id === 'new') return;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/quotations?lead_id=${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setQuotationCount(Array.isArray(data) ? data.length : 0);
      }
    } catch (error) {
      console.error("Failed to fetch quotation count:", error);
    }
  };

  const fetchAttachments = async () => {
    if (!id || id === 'new') return;
    setAttachmentsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/leads/${id}/attachments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched attachments:', data);

        // Fix the URLs - remove /api prefix if present
        const fixedAttachments = data.map(att => ({
          ...att,
          url: att.url.replace('/api', '') // Remove /api from URL
        }));

        setAttachments(fixedAttachments);
      } else {
        console.error('Failed to fetch attachments:', response.status);
        setAttachments([]);
      }
    } catch (error) {
      console.error("Failed to fetch attachments:", error);
      setAttachments([]);
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const fetchTags = async () => {
    if (!id || id === 'new') return;
    setTagsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/leads/${id}/tags`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setTags(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch tags", e);
    } finally {
      setTagsLoading(false);
    }
  };

  const handleAddTag = async () => {
    const tagName = newTagInput;
    if (!tagName || !tagName.trim()) return;
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/leads/${id}/tags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ tag_name: tagName.trim() })
      });
      if (res.ok) {
        const newTag = await res.json();
        setTags(prev => [...prev, newTag]);
        setNewTagInput("");
        fetchActivities();
      } else {
        const err = await res.json();
        alert(err.detail || "Failed to add tag");
      }
    } catch (e) {
      console.error("Failed to add tag", e);
      alert("Network error while adding tag");
    }
  };

  const handleDeleteTag = async (tagId) => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/leads/${id}/tags/${tagId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setTags(prev => prev.filter(t => t.id !== tagId));
        fetchActivities();
      }
    } catch (e) {
      console.error("Failed to delete tag", e);
    }
  };

  const handleFileUpload = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const token = localStorage.getItem('access_token');
    const formData = new FormData();
    formData.append('file', files[0]);

    setAttachmentsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/leads/${id}/attachments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const newAttachment = await response.json();
        console.log('Upload response:', newAttachment);

        // Fix the URL - remove /api prefix
        const fixedAttachment = {
          ...newAttachment,
          url: newAttachment.url.replace('/api', '')
        };

        // Add to attachments list
        setAttachments(prev => [...prev, fixedAttachment]);

        // Refresh activities
        fetchActivities();

        // Add local synthetic activity to display immediately
        const uploadActivity = {
          action: 'DOCUMENT_UPLOAD',
          created_at: new Date().toISOString(),
          user_email: currentUserEmail || localStorage.getItem('user_email') || 'You',
          details: files[0].name
        };
        setActivities(prev => [uploadActivity, ...prev]);

        // Clear the file input
        event.target.value = '';

        alert('File uploaded successfully!');
      } else {
        const error = await response.json();
        console.error('Upload failed:', error);
        alert(error.detail || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Network error during upload");
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    console.log('Deleting attachment with ID:', attachmentId);

    if (!window.confirm("Are you sure you want to delete this attachment?")) return;

    try {
      const token = localStorage.getItem('access_token');

      // Use the correct endpoint (without lead_id in path for now)
      const response = await fetch(`${API_BASE_URL}/leads/attachments/${attachmentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      console.log('Delete response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('Delete successful:', result);

        // Remove the attachment from the list
        setAttachments(prev => prev.filter(a => a.id !== attachmentId));

        // Also refresh activities to show delete activity
        fetchActivities();

        alert('Attachment deleted successfully');
      } else {
        const error = await response.json();
        console.error('Delete failed:', error);
        alert(error.detail || "Failed to delete attachment");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Network error during delete");
    }
  };

  const fetchNotes = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/notes/Lead/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotes(data);
      }
    } catch (e) { console.error("Error fetching notes", e); }
  };

  const handleSaveNote = async () => {
    if (!noteInput.trim()) return;

    try {
      const token = localStorage.getItem('access_token');
      // If editingNoteId exists, we update; otherwise, we create new.
      const method = editingNoteId ? "PUT" : "POST";
      const url = editingNoteId
        ? `${API_BASE_URL}/notes/${editingNoteId}`
        : `${API_BASE_URL}/notes/Lead/${id}`;

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: noteInput })
      });

      if (res.ok) {
        setNoteInput("");
        setIsAddingNote(false);
        setEditingNoteId(null);
        fetchNotes(); // Refresh the list from backend
        fetchActivities();  // G—— ADD THIS
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.detail || "Failed to save note"}`);
      }
    } catch (e) {
      console.error("Note save error:", e);
      alert("Network error: Could not save note");
    }
  };

  useEffect(() => {
    if (form?.country) {
      fetchStatesForCountry(form.country);
    }
  }, [form?.country]);

  const handleNavigateToState = async () => {
    if (!form?.stateProvince) {
      alert("Please select a state first");
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(form.country)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const foundState = data.find(s => (s.state_name || s.name) === form.stateProvince);
        if (foundState && foundState.id) {
          saveCurrentState();
          navigate(`/states/${foundState.id}`);
        } else {
          alert("State details not found in database.");
        }
      }
    } catch (err) {
      console.error("Navigation error", err);
    }
  };

  const startEditNote = (note) => {
    setEditingNoteId(note.id);
    setNoteInput(note.content);
    setShowAddNoteModal(true);
  };

  const deleteNote = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setNotes(notes.filter(n => n.id !== noteId));
        fetchActivities();
      }
    } catch (e) {
      alert("Delete failed");
    }
  };

  // Fetch tasks from backend
  const fetchTasks = async () => {
    if (!id || id === 'new') return;
    setTasksLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Tasks fetched:', data);
        setTasks(data);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setTasksLoading(false);
    }
  };

  // Create task in backend
  const createTask = async (taskData) => {
    try {
      const token = localStorage.getItem('access_token');
      const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      // Always use browser timezone directly, same as createEvent
      const timezoneToSend = browserTimezone;
      const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: taskData.title,
          description: taskData.description,
          due_date: taskData.due || null,
          assigned_to: taskData.assignedTo || null,
          status: "Pending",
          timezone: timezoneToSend   // G—— always use browserTimezone directly
        })
      });
      if (response.ok) {
        const newTask = await response.json();
        setTasks(prev => [newTask, ...prev]);
        return true;
      } else {
        const error = await response.json();
        console.error("Failed to create task:", error);
        alert(error.detail || "Failed to create task");
        return false;
      }
    } catch (error) {
      console.error("Error creating task:", error);
      alert("Network error. Please try again.");
      return false;
    }
  };



  // Update task status
  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}status?status=${newStatus}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setTasks(prev => prev.map(task =>
          task.id === taskId ? { ...task, status: newStatus } : task
        ));
        return true;
      }
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
    return false;
  };

  // Delete task
  const deleteTask = async (taskId) => {
    if (!confirm("Are you sure you want to delete this task?")) return false;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setTasks(prev => prev.filter(task => task.id !== taskId));
        return true;
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to delete task");
        return false;
      }
    } catch (error) {
      console.error("Failed to delete task:", error);
      alert("Network error. Please try again.");
      return false;
    }
  };

  const handleSendEmail = async ({ to, subject, body }) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/leads/${id}/send-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ to, subject, body })
      });

      if (response.ok) {
        fetchActivities();
        alert("Email sent successfully!");
        return true;
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to send email");
        return false;
      }
    } catch (err) {
      console.error("Error sending email:", err);
      alert("Network error. Please try again.");
      return false;
    }
  };

  // ---------------------------------------------------------
  const [gcalStatus, setGcalStatus] = useState({ is_connected: false, gcal_email: '' });

  // Check GCal connection status from backend
  const checkGCalStatus = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/gcal/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        console.log("[LeadScreen] Received GCal status from backend:", data);
        setGcalStatus(data);
      }
    } catch (err) {
      console.error("Error checking GCal status:", err);
    }
  };

  const googleLogin = useGoogleLogin({
    flow: "auth-code",
    scope: "https://www.googleapis.com/auth/calendar.events",
    onSuccess: async (codeResponse) => {
      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`${API_BASE_URL}/gcal/connect`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ code: codeResponse.code })
        });
        if (res.ok) {
          await checkGCalStatus();
        } else {
          alert("Failed to connect Google Calendar.");
        }
      } catch (err) {
        console.error("GCal connect error:", err);
      }
    },
    onError: () => alert("Google sign-in failed. Please try again."),
  });

  useEffect(() => {
    checkGCalStatus();
  }, []);


  // Fetch events from backend
  const fetchEvents = async () => {
    if (!id || id === 'new') {
      console.log("No lead ID, skipping fetchEvents");
      return;
    }

    console.log("Fetching events for lead:", id);
    setEventsLoading(true);

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/leads/${id}/events`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log("Fetch events response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("Fetched events:", data);
        setEvents(data);
      } else {
        const error = await response.text();
        console.error("Failed to fetch events:", error);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setEventsLoading(false);
    }
  };

  // Create event in backend
  const createEvent = async (eventData) => {
    console.log("Sending event data:", eventData);

    try {
      const token = localStorage.getItem('access_token');

      // G—— Get the browser's actual timezone
      const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      console.log("Sending with timezone:", browserTimezone); // Should show "Asia/Dubai"

      const payload = {
        category: eventData.category || "Event",
        summary: eventData.summary,
        date: eventData.date,
        timezone: browserTimezone, // G—— ADD THIS LINE
        assigned_to: eventData.assignedTo || null,
        description: eventData.description || null,
        attachments: eventData.attachments && eventData.attachments.length > 0 ? eventData.attachments : null,
        is_public: eventData.isPublic || false
      };

      // Remove null/undefined values
      Object.keys(payload).forEach(key => {
        if (payload[key] === null || payload[key] === undefined) {
          delete payload[key];
        }
      });

      console.log("Final payload:", payload);

      const response = await fetch(`${API_BASE_URL}/leads/${id}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      console.log("Response status:", response.status);

      if (response.ok) {
        const newEvent = await response.json();
        console.log("Created event in CRM:", newEvent);

        // PUSH TO GOOGLE CALENDAR via backend API if Google Calendar is connected
        if (gcalStatus.is_connected) {
          try {
            console.log("=== GCAL SYNC RUNTIME TRACE (LeadScreen) ===");
            console.log("1. Raw payload:", payload);
            console.log("2. payload.date:", payload.date);

            const parsed = new Date(payload.date);
            console.log("3. Parsed Date object:", parsed);
            console.log("4. parsed.toString():", parsed.toString());

            const isInvalid = Number.isNaN(parsed.getTime());
            console.log("5. Number.isNaN(parsed.getTime()):", isInvalid);

            if (!isInvalid) {
              console.log("6. ISO String:", parsed.toISOString());
            } else {
              console.error("CRITICAL: Date parsing failed. ISO conversion aborted.");
            }

            const requestbody = {
              summary: payload.summary,
              description: `CRM Lead Event: ${payload.description || ''}\nLead ID: ${id}`,
              start_time: !isInvalid ? parsed.toISOString() : payload.date,
              end_time: !isInvalid ? new Date(parsed.getTime() + 3600000).toISOString() : payload.date,
              timezone: browserTimezone
            };

            console.log("7. Calling Google Calendar API. Request body:", requestbody);

            const gcalResponse = await fetch(`${API_BASE_URL}/gcal/events`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(requestbody)
            });

            console.log("8. Response Status:", gcalResponse.status);
            const gcalData = await gcalResponse.json();
            console.log("8. Response body:", gcalData);

            if (gcalResponse.ok) {
              console.log("Successfully synced to Google Calendar!", gcalData);
              const gcalEventId = gcalData.event?.id;
              const hangoutLink = gcalData.hangoutLink;
              
              const updatePayload = {};
              if (hangoutLink) {
                newEvent.description = (newEvent.description || '') + `\n\n?? Google Meet: ${hangoutLink}`;
                updatePayload.description = newEvent.description;
              }
              if (gcalEventId) {
                newEvent.google_event_id = gcalEventId;
                updatePayload.google_event_id = gcalEventId;
              }

              if (Object.keys(updatePayload).length > 0) {
                await fetch(`${API_BASE_URL}/events/${newEvent.id}`, {
                  method: 'PUT',
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                  },
                  body: JSON.stringify(updatePayload)
                });
              }
            }
          } catch (gcalErr) {
            console.error("=== GCAL SYNC ERROR & STACK TRACE ===");
            console.error("Error Message:", gcalErr.message);
            console.error("Full Error Object:", gcalErr);
            console.error("Stack Trace:", gcalErr.stack);
          }
        }

        setEvents(prev => [newEvent, ...prev]);
        return true;
      } else {
        const error = await response.json();
        console.error("Failed to create event - full error:", error);
        alert(error.detail || "Failed to create event");
        return false;
      }
    } catch (error) {
      console.error("Error creating event:", error);
      alert("Network error. Please try again.");
      return false;
    }
  };

  // Delete event (CRM or Google)
  const deleteEvent = async (event) => {
    if (!confirm("Are you sure you want to delete this event?")) return false;

    // Handle Google Calendar Event deletion via backend proxy
    if (event.type === 'gcal') {
      const token = localStorage.getItem('access_token');
      try {
        const response = await fetch(`${API_BASE_URL}/gcal/events/${event.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          setGcalEvents(prev => prev.filter(e => e.id !== event.id));
          return true;
        } else {
          const err = await response.json();
          alert(err.detail || "Failed to delete Google event");
        }
      } catch (error) {
        console.error("Failed to delete Google event:", error);
        alert("Network error while deleting Google event");
      }
      return false;
    }

    // Handle CRM Event deletion
    const eventId = typeof event === 'object' ? event.id : event;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setEvents(prev => prev.filter(e => e.id !== eventId));
        return true;
      }
    } catch (error) {
      console.error("Failed to delete event:", error);
      alert("Failed to delete event");
    }
    return false;
  };

  // Fetch tasks when lead loads
  useEffect(() => {
    if (id && id !== 'new') {
      fetchOpportunityCount();
      fetchQuotationCount();
      fetchTasks();
      fetchAttachments();
      fetchEvents();
    }
  }, [id]);

  // Fetch events when lead loads
  useEffect(() => {
    if (id && id !== 'new') {
      fetchEvents();
    }
  }, [id]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showCreateDropdown) {
        const dropdownContainer = document.querySelector('.create-dropdown-container');
        if (dropdownContainer && !dropdownContainer.contains(event.target)) {
          setShowCreateDropdown(false);
        }
      }
      if (showActionDropdown) {
        const dropdownContainer = document.querySelector('.action-dropdown-container');
        if (dropdownContainer && !dropdownContainer.contains(event.target)) {
          setShowActionDropdown(false);
        }
      }
      if (showDispositionDropdown) {
        const dropdownContainer = document.querySelector('.disposition-dropdown-container');
        if (dropdownContainer && !dropdownContainer.contains(event.target)) {
          setShowDispositionDropdown(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showCreateDropdown, showActionDropdown, showDispositionDropdown]);



  const handleNavigateToIndustry = () => {
    const selected = form?.industry;
    if (selected && industryIdMap[selected]) {
      saveCurrentState();
      navigate(`/industries/${industryIdMap[selected]}`);
    } else {
      alert("Please select valid industry");
    }
  };

  const handleNavigateToCampaign = () => {
    const selected = form?.campaignName;
    if (selected && campaignIdMap[selected]) {
      navigate(`/campaigns/${campaignIdMap[selected]}`);
    }
  };

  const fetchStatesForCountry = async (countryName) => {
    if (!countryName) {
      setStateOptions([]);
      return;
    }
    setStatesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(countryName)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStateOptions(data.map(s => s.state_name || s.name));
      } else {
        setStateOptions([]);
      }
    } catch (err) {
      console.error("State fetch error", err);
      setStateOptions([]);
    } finally {
      setStatesLoading(false);
    }
  };

  const session_storage_logic = () => {
    sessionStorage.setItem('returnToLeadScreen', 'true');
    sessionStorage.setItem('activeTab', activeTab);
    sessionStorage.setItem('leadFormData', JSON.stringify(form));
    sessionStorage.setItem('leadId', id);
  };

  const fetchCountryOptions = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const rawData = await res.json();
        const data = Array.isArray(rawData[0]) ? rawData.flat() : rawData;
        setCountryOptions(data.map(c => c.country_name));
        setCountriesRawData(data);
      }
    } catch (err) { console.error("Country fetch error", err); }
    finally { setCountriesLoading(false); }
  };

  useEffect(() => {
    if (form?.country && countriesRawData.length > 0) {
      const selectedCountry = countriesRawData.find(
        c => c.country_name.toLowerCase() === form.country.toLowerCase()
      );

      if (selectedCountry?.date_format && form.countryDateFormat !== selectedCountry.date_format) {
        setForm(prev => ({ ...prev, countryDateFormat: selectedCountry.date_format }));
      }
    }
  }, [form?.country, countriesRawData]);

  const handleNavigateToCountry = () => {
    const selectedCountryName = form?.country;
    if (!selectedCountryName) {
      alert("Please select a country first");
      return;
    }
    const foundCountry = countriesRawData.find(
      c => c.country_name.toLowerCase() === selectedCountryName.toLowerCase()
    );
    if (foundCountry && foundCountry.id) {
      saveCurrentState();
      navigate(`/countries/${foundCountry.id}`);
    } else {
      alert("This country is not registered in the system. Please add it first.");
    }
  };

  const fetchIndustryOptions = async () => {
    setIndustriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/industries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Changed i.name to i.industry_name
        setIndustryOptions(data.map(i => i.industry_name));
        const idMap = {};
        // Changed i.name to i.industry_name
        data.forEach(i => { idMap[i.industry_name] = i.id; });
        setIndustryIdMap(idMap);
      }
    } catch (err) { console.error("Industry fetch error", err); }
    finally { setIndustriesLoading(false); }
  };

  const fetchCampaignOptions = async () => {
    setCampaignsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Changed c.name to c.campaign_name
        setCampaignOptions(data.map(c => c.campaign_name));
        const idMap = {};
        // Changed c.name to c.campaign_name
        data.forEach(c => { idMap[c.campaign_name] = c.id; });
        setCampaignIdMap(idMap);
      }
    } catch (err) { console.error("Campaign fetch error", err); }
    finally { setCampaignsLoading(false); }
  };

  const saveCurrentState = () => {
    sessionStorage.setItem('returnToLeadScreen', 'true');
    sessionStorage.setItem('activeTab', activeTab);
    sessionStorage.setItem('leadFormData', JSON.stringify(form));
    sessionStorage.setItem('leadId', id);
  };

  const fetchMarketSegmentOptions = async () => {
    setMarketSegmentsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/market-segments/details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMarketSegmentOptions(data.map(item => item.name));
        const idMap = {};
        data.forEach(item => { idMap[item.name] = item.id; });
        setMarketSegmentIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setMarketSegmentsLoading(false); }
  };


  useEffect(() => {
    const newTerritory = sessionStorage.getItem('newTerritoryCreated');
    if (newTerritory) {
      handleChange('territory', newTerritory);
      sessionStorage.removeItem('newTerritoryCreated');
      fetchTerritoryOptions();
    }
  }, [location.pathname]); // This will trigger when returning from territory page



  useEffect(() => {
    const handlePopState = (event) => {
      // If any modal is open, close it and stay on page (don't navigate)
      if (showNewTaskModal || showNewEventModal || showCreateUserModal ||
        showCreateGenderModal || showCreateSalutationModal || showCreateSourceModal ||
        showCreateTerritoryModal || showCreateCountryModal || showCreateCurrencyModal ||
        showIndustryModal || isConvertModalOpen || showShareModal || showAddToDoModal ||
        showCreateCustomerModal) {

        // Close all modals
        setShowNewTaskModal(false);
        setShowNewEventModal(false);
        setShowCreateUserModal(false);
        setShowCreateGenderModal(false);
        setShowCreateSalutationModal(false);
        setShowCreateSourceModal(false);
        setShowCreateTerritoryModal(false);
        setShowCreateCountryModal(false);
        setShowCreateCurrencyModal(false);
        setShowIndustryModal(false);
        setIsConvertModalOpen(false);
        setShowShareModal(false);
        setShowAddToDoModal(false);
        setShowCreateCustomerModal(false);

        // Replace current history to remove the modal state
        const currentPath = window.location.pathname + window.location.search;
        window.history.replaceState(null, '', currentPath);

        // Prevent default back navigation
        event.preventDefault();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showNewTaskModal, showNewEventModal, showCreateUserModal, showCreateGenderModal,
    showCreateSalutationModal, showCreateSourceModal, showCreateTerritoryModal,
    showCreateCountryModal, showCreateCurrencyModal, showIndustryModal,
    isConvertModalOpen, showShareModal, showAddToDoModal, showCreateCustomerModal]);







  const fetchTerritoryOptions = async () => {
    setTerritoriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const territoryNames = data.map(item => item.territory_name);
        setTerritoryOptions(territoryNames);

        // Create mapping from name to ID
        const idMap = {};
        data.forEach(item => {
          idMap[item.territory_name] = item.id;
        });
        setTerritoryIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setTerritoriesLoading(false); }
  };

  const handleNavigateToTerritory = () => {
    const selectedTerritory = form?.territory;
    if (selectedTerritory && territoryIdMap[selectedTerritory]) {
      saveCurrentState();
      navigate(`/territories/${territoryIdMap[selectedTerritory]}`);
    } else {
      alert("Please select a valid territory first");
    }
  };

  const handleOpenTerritoryModal = () => {
    sessionStorage.setItem('leadModalOpen', 'true');
    sessionStorage.setItem('navigatingFromModal', 'true');
    sessionStorage.setItem('leadFormData', JSON.stringify(form));
    sessionStorage.setItem('leadId', id);
    navigate('/territories/new');
  };

  const handleAdvancedTerritorySearch = () => {
    setShowTerritoryAdvSearch(true);
    setTerritoryAdvSearch("");
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.users) {
          setUsers(data.users);
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  // Fetch dropdown options
  const fetchSalutationOptions = async () => {
    setSalutationsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/salutations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalutationOptions(data.map(item => item.name));

        // Create mapping from name to ID
        const idMap = {};
        data.forEach(item => {
          idMap[item.name] = item.id;
        });
        setSalutationIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setSalutationsLoading(false); }
  };

  const fetchGenderOptions = async () => {
    setGendersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/genders/details`, {  // Change to /details endpoint
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const genderNames = data.map(item => item.name);
        setGenderOptions(genderNames);

        // Create mapping from name to ID
        const idMap = {};
        data.forEach(item => {
          idMap[item.name] = item.id;
        });
        setGenderIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setGendersLoading(false); }
  };


  const fetchSourceOptions = async () => {
    setSourcesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSourceOptions(data);
      }
    } catch (err) { console.error(err); }
    finally { setSourcesLoading(false); }
  };

  const handleNavigateToUser = () => {
    const selectedUser = users.find(u => u.email === form?.leadOwner);
    if (selectedUser && selectedUser.id && selectedUser.id > 0) {
      saveCurrentState(); // Use this instead of manual sessionStorage
      navigate(`/users/${selectedUser.id}`);
    } else {
      alert("Please select a valid user first");
    }
  };

  const handleNavigateToSalutation = () => {
    const selectedSalutation = form?.salutation;
    if (selectedSalutation && salutationIdMap[selectedSalutation]) {
      saveCurrentState();
      navigate(`/salutations/${salutationIdMap[selectedSalutation]}`);
    } else {
      alert("Please select a valid salutation first");
    }
  };

  const handleNavigateToGender = () => {
    const selectedGender = form?.gender;
    if (selectedGender && genderIdMap[selectedGender]) {
      saveCurrentState();
      navigate(`/genders/${genderIdMap[selectedGender]}`);
    } else {
      alert("Please select a valid gender first");
    }
  };

  const handleNavigateToSource = () => {
    const selectedSource = form?.source;
    if (selectedSource) {
      saveCurrentState();
      navigate(`/sources/${encodeURIComponent(selectedSource)}`);
    } else {
      alert("Please select a valid source first");
    }
  };

  const getActiveSidebarLayout = () => {
    const layout = sidebarCustomLayout || INITIAL_SIDEBAR_LAYOUT;
    const dbCustomFields = customFields.filter(f => f.doctype === "Lead");

    const represented = new Set();
    const updatedLayout = layout.map(sec => {
      const secFields = sec.fields.map(f => {
        represented.add(f.fieldname);
        const foundDb = dbCustomFields.find(db => db.fieldname === f.fieldname);
        if (foundDb) {
          return {
            fieldname: f.fieldname,
            label: f.label || foundDb.label,
            is_custom: true,
            fieldtype: foundDb.fieldtype,
            options: foundDb.options
          };
        }
        return { ...f, is_custom: isDefaultSidebarField(f.fieldname) ? false : true };
      });
      return { ...sec, fields: secFields };
    });

    const gapFields = dbCustomFields.filter(f => !represented.has(f.fieldname));
    if (gapFields.length > 0) {
      updatedLayout[0].fields = [...updatedLayout[0].fields, ...gapFields.map(f => ({
        fieldname: f.fieldname, label: f.label, is_custom: true, fieldtype: f.fieldtype, options: f.options
      }))];
    }

    return updatedLayout;
  };


  useEffect(() => {
    const shouldReturn = sessionStorage.getItem('returnToLeadScreen');
    if (shouldReturn === 'true') {
      sessionStorage.removeItem('returnToLeadScreen');

      // Restore active tab
      const savedTab = sessionStorage.getItem('activeTab');
      if (savedTab) {
        setActiveTab(savedTab);
        sessionStorage.removeItem('activeTab');
      }

      // Restore lead form data
      const savedFormData = sessionStorage.getItem('leadFormData');
      const savedLeadId = sessionStorage.getItem('leadId');
      if (savedFormData && savedLeadId === id) {
        setForm(JSON.parse(savedFormData));
        sessionStorage.removeItem('leadFormData');
        sessionStorage.removeItem('leadId');
      }

      // Restore task modal
      const taskModalWasOpen = sessionStorage.getItem('taskModalWasOpen');
      if (taskModalWasOpen === 'true') {
        sessionStorage.removeItem('taskModalWasOpen');
        const savedState = sessionStorage.getItem('taskModalState');
        if (savedState) {
          sessionStorage.setItem('restoreTaskModal', savedState);
          sessionStorage.removeItem('taskModalState');
        }
        setShowNewTaskModal(true);
      }

      // Restore event modal
      const eventModalWasOpen = sessionStorage.getItem('eventModalWasOpen');
      if (eventModalWasOpen === 'true') {
        sessionStorage.removeItem('eventModalWasOpen');
        const savedState = sessionStorage.getItem('eventModalState');
        if (savedState) {
          sessionStorage.setItem('restoreEventModal', savedState);
          sessionStorage.removeItem('eventModalState');
        }
        setShowNewEventModal(true);
      }

      // Restore opportunity modal
      const opportunityModalWasOpen = sessionStorage.getItem('opportunityModalWasOpen');
      if (opportunityModalWasOpen === 'true') {
        sessionStorage.removeItem('opportunityModalWasOpen');
        setIsConvertModalOpen(true);
      }

      // Refetch counts when returning
      fetchOpportunityCount();
      fetchQuotationCount();

      fetchLead();
      fetchSalutationOptions();
      fetchGenderOptions();
      fetchSourceOptions();
      fetchUsers();
      fetchTerritoryOptions();
      fetchMarketSegmentOptions();
      fetchCountryOptions();
      fetchIndustryOptions();
      fetchCampaignOptions();
      fetchCurrencyOptions();
    }
  }, [location?.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedInHeader = tagsDropdownRef.current && tagsDropdownRef.current.contains(event.target);
      const clickedInNotes = notesTagsDropdownRef.current && notesTagsDropdownRef.current.contains(event.target);
      if (!clickedInHeader && !clickedInNotes) {
        setShowTagsDropdown(false);
      }
      if (assignedToDropdownRef.current && !assignedToDropdownRef.current.contains(event.target)) {
        setShowAssignedToDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (connectionsDropdownRef.current && !connectionsDropdownRef.current.contains(event.target)) {
        setShowConnectionsDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchLead();
    fetchSalutationOptions();
    fetchGenderOptions();
    fetchSourceOptions();
    fetchUsers();
    fetchTerritoryOptions();
    fetchMarketSegmentOptions();
    fetchCustomFields();
    fetchPropertySetters();
    fetchCustomLayout();
    fetchCountryOptions();
    fetchIndustryOptions();
    fetchCampaignOptions();
    fetchCurrencyOptions();
    fetchNotes();
    fetchCurrentUser();
    fetchActivities();
    fetchTags();
    fetchSidebarLayout();
  }, [id]);




  useEffect(() => {
    if (!showNewTaskModal && !showNewEventModal && !showCreateUserModal &&
      !showCreateGenderModal && !showCreateSalutationModal && !showCreateSourceModal &&
      !showCreateTerritoryModal && !showCreateCountryModal && !showCreateCurrencyModal &&
      !showIndustryModal && !isConvertModalOpen && !showShareModal && !showAddToDoModal &&
      !showCreateCustomerModal) {

      // When all modals are closed, replace the current history state
      // This removes the modal's pushState from history
      const currentPath = window.location.pathname + window.location.search;
      window.history.replaceState(null, '', currentPath);
    }
  }, [showNewTaskModal, showNewEventModal, showCreateUserModal, showCreateGenderModal,
    showCreateSalutationModal, showCreateSourceModal, showCreateTerritoryModal,
    showCreateCountryModal, showCreateCurrencyModal, showIndustryModal,
    isConvertModalOpen, showShareModal, showAddToDoModal, showCreateCustomerModal]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (attachmentsDropdownRef.current && !attachmentsDropdownRef.current.contains(event.target)) {
        setShowAttachmentsDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);



  const fetchLead = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');

      let url = `${API_BASE_URL}/leads/${id}`;
      if (companySchema) {
        url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
      }

      const res = await fetch(url, {
        headers: { 'Authorization': token ? `Bearer ${token}` : {} }
      });
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      const raw = await res.json();
      setLead(raw);

      // Improved phone number parsing using country code
      const parsePhone = (phoneStr, knownCode) => {
        if (!phoneStr || typeof phoneStr !== 'string') return { code: "", number: "" };
        phoneStr = phoneStr.replace(/(\+\d{1,4})+/, (match) => {
          const matches = match.match(/\+(\d{1,4})/g);
          return matches ? matches[0] : match;
        });

        if (phoneStr.includes(" ")) {
          const parts = phoneStr.split(" ");
          return { code: parts[0], number: parts.slice(1).join("").replace(/[^\d\s]/g, '') };
        }
        if (knownCode && phoneStr.startsWith(knownCode)) {
          return { code: knownCode, number: phoneStr.substring(knownCode.length).replace(/[^\d\s]/g, '') };
        }
        if (phoneStr.startsWith('+')) {
          const match = phoneStr.match(/^\+(\d{1,4})/);
          if (match) {
            return { code: match[0], number: phoneStr.substring(match[0].length).replace(/[^\d\s]/g, '') };
          }
        }
        return { code: "", number: phoneStr.replace(/[^\d\s]/g, '') };
      };

      const mobParsed = parsePhone(raw.mobile_no, raw.country_code);
      const waParsed = parsePhone(raw.whatsapp, raw.country_code);
      const pcParsed = parsePhone(raw.custom_fields?.primary_contact_number, raw.country_code);

      setForm({
        image: raw.image || "",
        series: raw.series || "",
        salutation: raw.salutation || "",
        firstName: raw.first_name || "",
        middleName: raw.middle_name || "",
        lastName: raw.last_name || "",
        gender: raw.gender || "",
        status: raw.status || "Lead",
        nextFollowUp: (raw.custom_fields && raw.custom_fields.next_follow_up) || raw.next_follow_up || "",
        jobTitle: raw.job_title || "",
        leadOwner: raw.lead_owner || "",
        assigned_to: raw.assigned_to || "",
        leadCategory: raw.lead_category || "",
        leadType: raw.lead_type || "",
        requestType: raw.request_type || "",
        source: raw.source || "",
        email: raw.email || "",
        phone: raw.phone || "",
        website: raw.website || "",
        whatsappCode: waParsed.code || "",
        whatsapp: waParsed.number,
        phoneExt: raw.phone_ext || "",
        organizationName: raw.organization_name || raw.company || "",
        company: raw.company || "",
        annualRevenue: raw.annual_revenue || "",
        territory: raw.territory || "",
        noOfEmployees: raw.employee_count || raw.no_of_employees || "1-10",
        industry: raw.industry || "",
        fax: raw.fax || "",
        marketSegment: raw.market_segment || "",
        currency: raw.currency || "",
        city: raw.city || "",
        stateProvince: raw.state_province || "",
        country: raw.country || "India",
        qualificationStatus: raw.qualification_status || "Unqualified",
        qualifiedBy: raw.qualified_by || "",
        qualifiedOn: raw.qualified_on || "",
        campaignName: raw.campaign_name || "",
        printLanguage: raw.print_language || "English",
        disabled: raw.disabled || false,
        unsubscribed: raw.unsubscribed || false,
        blogSubscriber: raw.blog_subscriber || false,
        custom_fields: raw.custom_fields || {},
        estimatedValue: raw.custom_fields?.estimated_value || "",
        date: raw.custom_fields?.date || "",
        mobileNo: mobParsed.number,
        countryCode: raw.country_code || mobParsed.code || "",
        primaryContactNumber: pcParsed.number,
        primaryContactCode: pcParsed.code || "",
        addressLine1: raw.address_line_1 || "",
        addressLine2: raw.address_line_2 || "",
        landmark: raw.landmark || "",
        postalCode: raw.postal_code || "",
        addressType: raw.address_type || "Office",
        countryDateFormat: "dd-mm-yyyy",
        disposition: raw.disposition || "",
      });
      setIsDirty(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomFields = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/custom-fields/Lead`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setCustomFields(await res.json());
    } catch (e) { console.error("Error fetching custom fields", e); }
  };

  const fetchPropertySetters = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/property-setters/Lead`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setPropertySetters(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchActivities = async () => {
    if (id === 'new') return;
    setActivitiesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/activities/Lead/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setActivities(data);
      }
    } catch (e) {
      console.error("Error fetching activities", e);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const handleCustomChange = (fieldname, value) => {
    setForm(prev => ({
      ...prev,
      custom_fields: { ...prev.custom_fields, [fieldname]: value }
    }));
    setIsDirty(true);
  };

  const formatIndianNumber = (value) => {
    if (!value) return '';
    const numericValue = value.toString().replace(/[^0-9]/g, '');
    if (!numericValue) return '';
    return new Intl.NumberFormat('en-IN').format(numericValue);
  };

  const getStateFieldLabel = (country) => {
    return country === "United Arab Emirates" ? "Emirate" : "State/Province";
  };

  const handleChange = (field, value) => {
    setForm(prev => {
      let updated = { ...prev, [field]: value };

      // Clean mobile number if it's being updated
      if (field === "mobileNo" && value) {
        const valStr = value.toString().trim();
        if (valStr.startsWith('+')) {
          if (valStr.includes(" ")) {
            const parts = valStr.split(" ");
            updated.countryCode = parts[0];
            updated.mobileNo = parts.slice(1).join(" ").replace(/[^\d\s]/g, "");
          } else {
            if (valStr.startsWith('')) {
              updated.countryCode = '';
              updated.mobileNo = valStr.substring(3).replace(/[^\d\s]/g, "");
            } else {
              const match = valStr.match(/^\+(\d{1,4})(.*)$/);
              if (match) {
                updated.countryCode = '+' + match[1];
                updated.mobileNo = match[2].replace(/[^\d\s]/g, "");
              } else {
                updated.mobileNo = valStr.replace(/[^\d\s]/g, "");
              }
            }
          }
        } else {
          updated.mobileNo = valStr.replace(/[^\d\s]/g, "");
        }
      }

      if (field === "gender" && value) {
        const valLower = value.toLowerCase();
        if (valLower === "female") {
          updated.salutation = "Miss";
        } else if (valLower === "male") {
          updated.salutation = "Mr.";
        }
      }
      if (field === "status") {
        const stages = ["Lead", "Open", "Replied", "Opportunity", "Quotation", "Lost Quotation", "Interested", "Converted", "Do Not Contact"];
        let visited = updated.custom_fields?.visited_stages;
        if (!visited) {
          // If no history, assume they reached prev.status legally
          const prevIdx = stages.findIndex(s => s.toLowerCase() === (prev.status || "").toLowerCase());
          visited = prevIdx >= 0 ? stages.slice(0, prevIdx + 1) : ["Lead"];
        }
        if (!visited.includes(value)) {
          visited = [...visited, value];
        }
        updated.custom_fields = { ...(updated.custom_fields || {}), visited_stages: visited };
      }

      return updated;
    });
    setIsDirty(true);
  };


  const handleSave = async () => {
    setSaving(true);
    let changedFields = [];
    if (lead) {
      if ((form.firstName || "") !== (lead.first_name || "") || (form.lastName || "") !== (lead.last_name || "")) changedFields.push('name');
      if ((form.jobTitle || "") !== (lead.job_title || "")) changedFields.push('job title');
      const formStatus = form.status || "Lead";
      const leadStatus = lead.status || "Lead";
      if (formStatus.toLowerCase() !== leadStatus.toLowerCase()) changedFields.push('status');

      if ((form.email || "") !== (lead.email || "")) changedFields.push('email');

      const formMobileStr = form.mobileNo ? (form.countryCode || "") + " " + form.mobileNo : "";
      const formMobileDigits = formMobileStr.replace(/\D/g, '');
      const leadMobileDigits = (lead.mobile_no || "").replace(/\D/g, '');

      if ((form.phone || "") !== (lead.phone || "") || formMobileDigits !== leadMobileDigits) changedFields.push('phone');
      if ((form.organizationName || "") !== (lead.organization_name || "")) changedFields.push('organization');
      if ((form.leadOwner || "") !== (lead.lead_owner || "")) changedFields.push('lead owner');
    }

    try {
      const leadData = {
        series: form.series,
        salutation: form.salutation,
        first_name: form.firstName,
        middle_name: form.middleName || null,
        last_name: form.lastName || null,
        gender: form.gender,
        status: form.status,
        job_title: form.jobTitle,
        lead_owner: form.leadOwner,
        assigned_to: form.assigned_to || null,
        lead_category: form.leadCategory || null,
        request_type: form.requestType,
        source: form.source,
        email: form.email || null,
        phone: form.phone || null,
        website: form.website || null,
        whatsapp: form.whatsapp ? (form.whatsappCode || "") + " " + form.whatsapp : null,
        whatsapp_code: form.whatsappCode || "",
        phone_ext: form.phoneExt || null,
        currency: form.currency || null,
        organization_name: form.organizationName,
        company: form.company || null,
        annual_revenue: form.annualRevenue || null,
        territory: form.territory || null,
        employee_count: form.noOfEmployees,
        industry: form.industry || null,
        fax: form.fax || null,
        market_segment: form.marketSegment || null,
        city: form.city || null,
        state_province: form.stateProvince || null,
        country: form.country,
        qualification_status: form.qualificationStatus,
        qualified_by: form.qualifiedBy || null,
        qualified_on: form.qualifiedOn || null,
        campaign_name: form.campaignName || null,
        print_language: form.printLanguage,
        disabled: form.disabled,
        unsubscribed: form.unsubscribed,
        blog_subscriber: form.blogSubscriber,
        image: form.image || null,
        custom_fields: {
          ...form.custom_fields,
          estimated_value: form.estimatedValue ? parseFloat(form.estimatedValue) : null,
          next_follow_up: form.nextFollowUp || null,
          date: form.date || null,
          primary_contact_number: form.primaryContactNumber
            ? (form.primaryContactCode || "") + " " + form.primaryContactNumber
            : null,
        },
        primary_contact_number: form.primaryContactNumber
          ? (form.primaryContactCode || "") + " " + form.primaryContactNumber
          : null,
        primary_contact_code: form.primaryContactCode || "",

        // FIX: Just use form.mobileNo directly since it's already clean
        mobile_no: form.mobileNo
          ? (form.countryCode || "") + " " + form.mobileNo
          : null,
        country_code: form.countryCode || null,

        address_line_1: form.addressLine1 || null,
        address_line_2: form.addressLine2 || null,
        landmark: form.landmark || null,
        postal_code: form.postalCode || null,
        address_type: form.addressType || "Office",
        disposition: form.disposition || null,
      };

      const token = localStorage.getItem('access_token');

      let url = `${API_BASE_URL}/leads/${id}`;
      if (companySchema) {
        url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
      }

      const res = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          'Authorization': token ? `Bearer ${token}` : {}
        },
        body: JSON.stringify(leadData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Failed to save");
      }

      // Fetch updated lead data
      await fetchLead();
      setIsDirty(false);

      // Add local synthetic activity to display immediately
      const updateDetails = changedFields.length > 0 ? changedFields.join(', ') : 'details';
      const updateActivity = {
        action: 'UPDATE',
        created_at: new Date().toISOString(),
        user_email: currentUserEmail || localStorage.getItem('user_email') || 'You',
        details: updateDetails
      };
      setActivities(prev => [updateActivity, ...prev]);


      // Switch back to view mode after successful save
      setViewMode('view');

    } catch (err) {
      alert("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const SIDEBAR_FIELD_CONFIG = {
    leadOwner: { options: users.map(u => u.email) },
    status: { options: STATUS_OPTIONS },
    leadCategory: { options: LEAD_CATEGORY_OPTIONS },
    source: { options: sourceOptions },
    salutation: { options: salutationOptions },
    gender: { options: genderOptions },
    stateProvince: { options: stateOptions },
    country: { options: countryOptions },
    addressType: { options: ["Office", "Home", "Business", "Other"] },
    noOfEmployees: { options: EMPLOYEE_COUNT_OPTIONS },
    industry: { options: industryOptions },
    marketSegment: { options: ["Lower Income", "Middle Income", "Upper Income"] },
    currency: { options: TOP_CURRENCIES },
    qualificationStatus: { options: QUALIFICATION_OPTIONS },
    qualifiedOn: { type: "date" },
    requestType: { options: REQUEST_TYPE_OPTIONS.filter(Boolean) },
    campaignName: { options: campaignOptions },
    territory: { options: territoryOptions },
    annualRevenue: { transform: formatIndianNumber },
    disabled: { boolField: true },
    unsubscribed: { boolField: true },
    blogSubscriber: { boolField: true },
  };

  const fetchSidebarLayout = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/custom-fields/Lead_sidebar_layout`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const layoutRecord = data.find(f => f.fieldname === "lead_sidebar_layout");
        if (layoutRecord && layoutRecord.options) {
          try {
            const parsed = JSON.parse(layoutRecord.options);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setSidebarCustomLayout(parsed);
              return;
            }
          } catch (e) { console.error("Failed to parse sidebar layout JSON", e); }
        }
      }
      setSidebarCustomLayout(null);
    } catch (e) { console.error("Failed to fetch sidebar layout", e); }
  };

  const saveSidebarLayout = async (layoutToSave) => {
    try {
      const token = localStorage.getItem('access_token');
      const checkRes = await fetch(`${API_BASE_URL}/custom-fields/Lead_sidebar_layout`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      let existingRecord = null;
      if (checkRes.ok) {
        const data = await checkRes.json();
        existingRecord = data.find(f => f.fieldname === "lead_sidebar_layout");
      }

      const payload = {
        doctype: "Lead_sidebar_layout",
        section: "Layout",
        label: "Lead Sidebar Layout",
        fieldname: "lead_sidebar_layout",
        fieldtype: "Text",
        options: JSON.stringify(layoutToSave)
      };

      let res;
      if (existingRecord && existingRecord.id) {
        res = await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_BASE_URL}/custom-fields`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setSidebarCustomLayout(layoutToSave);
        return true;
      }
      console.error("Failed to persist sidebar layout");
      return false;
    } catch (e) {
      console.error("Error saving sidebar layout", e);
      return false;
    }
  };



  const handleConvertToOpportunity = () => {
    window.history.pushState({ modal: 'opportunity' }, '');
    // Save current lead data to session storage for restoration
    sessionStorage.setItem('leadModalFormData', JSON.stringify(form));
    sessionStorage.setItem('leadModalOpen', 'true');
    sessionStorage.setItem('navigatingFromModal', 'true');

    const partyName = form?.organizationName || fullName || form?.firstName;

    // Prepare the data for the opportunity modal
    const opportunityData = {
      title: "",
      party: partyName,  // This should be the lead's name
      leadName: partyName,
      party_id: id,  // Store the lead ID
      company: form?.organizationName || form?.company,  // This will use organizationName
      source: form?.source,
      leadSource: form?.source,
      opportunityOwner: form?.leadOwner,
      assignedTo: "",
      assigned_to: "",
      tags: "",
      lead_id: id,
      industry: form?.industry,
      marketSegment: form?.marketSegment,  // Make sure this is correctly mapped
      territory: form?.territory,
      country: form?.country,
      stateProvince: form?.stateProvince,
      city: form?.city,
      website: form?.website,
      annualRevenue: form?.annualRevenue,
      noOfEmployees: form?.noOfEmployees,
      currency: form?.currency, // Pass the Lead's currency
      jobTitle: form?.jobTitle, // Pass the Lead's Job Title
      opportunity_from: "Lead",
      status: "Open",
      probability: 50,
      email: form?.email,
      contactEmail: form?.email,
      contactPhone: form?.mobileNo,
      contactPhoneCode: form?.countryCode,
      primaryContactNumber: form?.primaryContactNumber,
      primaryContactCode: form?.primaryContactCode,
      whatsapp: form?.whatsapp,
      whatsappCode: form?.whatsappCode,
      alternativeNumber: form?.phone,
      phoneExt: form?.phoneExt,
      contactPerson: fullName || form?.firstName || "",
      // Add these for better mapping
      market_segment: form?.marketSegment,  // Alternative field name
      organization_name: form?.organizationName,  // For company fallback
      // Address fields from Lead
      addressLine1: form?.addressLine1,
      addressLine2: form?.addressLine2,
      addressType: form?.addressType || "Office",
      city: form?.city,
      stateProvince: form?.stateProvince,
      country: form?.country,
      postalCode: form?.postalCode,
    };

    console.log("Converting lead with data:", opportunityData);

    // Clear any stale opportunity form data from previous drafts
    // to ensure the new opportunity starts fresh with this Lead's data.
    sessionStorage.removeItem('oppFormData');
    sessionStorage.removeItem('oppItemsData');
    sessionStorage.removeItem('oppAddressesData');
    navigate('/opportunities/new', { state: { initialData: opportunityData } });
  };

  useEffect(() => {
    if (activeTab === 'Activities') {
      fetchActivities();
    }
  }, [activeTab]);

  const toggleSection = (key) => {
    setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const createdTime = lead?.created_at ? timeAgo(lead.created_at) : '';
  const updatedTime = lead?.updated_at ? timeAgo(lead.updated_at) : '';
  const userEmail = currentUserEmail || localStorage.getItem("user_email") || "Loading...";

  const fullName = form ? [form.salutation, form.firstName, form.middleName, form.lastName].filter(Boolean).join(' ') : '';
  const initials = form ? ((form.firstName?.[0] || '') + (form.lastName?.[0] || '')).toUpperCase() : '?';


  const fetchCustomLayout = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/custom-fields/Lead_form_layout`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const layoutRecord = data.find(f => f.fieldname === "lead_form_layout");
        if (layoutRecord && layoutRecord.options) {
          try {
            const parsed = JSON.parse(layoutRecord.options);
            if (Array.isArray(parsed) && parsed.length > 0) {
              // Ensure Next Follow-Up is present in custom layouts
              const mainInfoSection = parsed.find(s => s.key === 'main_info');
              if (mainInfoSection && !mainInfoSection.fields.some(f => f.fieldname === 'nextFollowUp')) {
                const sourceIndex = mainInfoSection.fields.findIndex(f => f.fieldname === 'source');
                const insertIndex = sourceIndex !== -1 ? sourceIndex + 1 : mainInfoSection.fields.length;
                mainInfoSection.fields.splice(insertIndex, 0, { fieldname: 'nextFollowUp', label: 'Next Follow-Up' });
              }
              setCustomLayout(parsed);
              return;
            }
          } catch (e) {
            console.error("Failed to parse saved layout options JSON", e);
          }
        }
      }
      setCustomLayout(null);
    } catch (e) {
      console.error("Failed to fetch custom layout", e);
    }
  };

  const saveCustomLayout = async (layoutToSave) => {
    try {
      const token = localStorage.getItem('access_token');
      const checkRes = await fetch(`${API_BASE_URL}/custom-fields/Lead_form_layout`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      let existingRecord = null;
      if (checkRes.ok) {
        const data = await checkRes.json();
        existingRecord = data.find(f => f.fieldname === "lead_form_layout");
      }

      const payload = {
        doctype: "Lead_form_layout",
        section: "Layout",
        label: "Lead Form Layout",
        fieldname: "lead_form_layout",
        fieldtype: "Text",
        options: JSON.stringify(layoutToSave)
      };

      let res;
      if (existingRecord && existingRecord.id) {
        res = await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_BASE_URL}/custom-fields`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setCustomLayout(layoutToSave);
      } else {
        console.error("Failed to persist custom layout to database");
      }
    } catch (e) {
      console.error("Error saving custom layout", e);
    }
  };

  const getActiveLayout = () => {
    return mergeMetadata(INITIAL_LAYOUT, customFields, propertySetters);
  };



  const handleDragStart = (e, sectionIdx, fieldIdx) => {
    setDraggedField({ sectionIdx, fieldIdx });
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "");
    }
  };

  const handleDragOver = (e, sectionIdx, fieldIdx) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDropOnSection = async (e, targetSectionIdx) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedField) return;

    const sourceSecIdx = draggedField.sectionIdx;
    const sourceFldIdx = draggedField.fieldIdx;

    const layout = JSON.parse(JSON.stringify(getActiveLayout()));

    if (sourceSecIdx === targetSectionIdx) {
      // Reordering to the end of the same section
      const fields = [...layout[sourceSecIdx].fields];
      const [movedField] = fields.splice(sourceFldIdx, 1);
      fields.push(movedField);
      layout[sourceSecIdx].fields = fields;
    } else {
      // Moving to the end of another section
      const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
      layout[targetSectionIdx].fields.push(movedField);
    }

    setDraggedField(null);
    await saveCustomLayout(layout);
  };

  const handleDrop = async (e, targetSectionIdx, targetFieldIdx) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedField) return;

    const sourceSecIdx = draggedField.sectionIdx;
    const sourceFldIdx = draggedField.fieldIdx;

    const layout = JSON.parse(JSON.stringify(getActiveLayout()));

    if (sourceSecIdx === targetSectionIdx) {
      // Reordering within the same section
      const fields = [...layout[sourceSecIdx].fields];
      const [movedField] = fields.splice(sourceFldIdx, 1);
      fields.splice(targetFieldIdx, 0, movedField);
      layout[sourceSecIdx].fields = fields;
    } else {
      // Moving from one section to another
      const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
      layout[targetSectionIdx].fields.splice(targetFieldIdx, 0, movedField);
    }

    setDraggedField(null);
    await saveCustomLayout(layout);
  };

  const startEditingLabel = (sectionIdx, fieldIdx, currentLabel) => {
    setEditingLabelField({ sectionIdx, fieldIdx });
    setTempLabelValue(currentLabel);
  };

  const saveLabelEdit = async () => {
    if (!editingLabelField || !tempLabelValue.trim()) {
      setEditingLabelField(null);
      return;
    }

    const { sectionIdx, fieldIdx } = editingLabelField;
    const layout = JSON.parse(JSON.stringify(getActiveLayout()));
    layout[sectionIdx].fields[fieldIdx].label = tempLabelValue.trim();

    setEditingLabelField(null);
    await saveCustomLayout(layout);
  };

  const renderCustomField = (cf) => {
    const value = form.custom_fields?.[cf.fieldname] || "";
    const setValue = (v) => handleCustomChange(cf.fieldname, v);

    if (cf.fieldtype === "Select") {
      return (
        <div className="form-group" key={cf.fieldname}>
          <div className="field-label">{cf.label}</div>
          <select className="field-select" value={value} onChange={e => setValue(e.target.value)}>
            <option value="">Select...</option>
            {(cf.options || "").split("\n").filter(Boolean).map(opt => (
              <option key={opt.trim()}>{opt.trim()}</option>
            ))}
          </select>
        </div>
      );
    }
    if (cf.fieldtype === "Check") {
      return (
        <div className="form-group" key={cf.fieldname} style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
          <label className="field-checkbox-row" style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
            <input type="checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#099268" }} />
            {cf.label}
          </label>
        </div>
      );
    }
    if (cf.fieldtype === "Date") {
      return (
        <div className="form-group" key={cf.fieldname}>
          <div className="field-label">{cf.label}</div>
          <input type="date" className="field-input" value={value} onChange={e => setValue(e.target.value)} />
        </div>
      );
    }
    if (cf.fieldtype === "Text") {
      return (
        <div className="form-group" key={cf.fieldname}>
          <div className="field-label">{cf.label}</div>
          <textarea className="field-input" value={value} onChange={e => setValue(e.target.value)} rows={3}
            style={{ padding: "10px 18px", border: "1.5px solid #dee2e6", borderRadius: 12, fontSize: 16, fontFamily: "Inter, sans-serif", outline: "none", resize: "vertical" }} />
        </div>
      );
    }
    return (
      <div className="form-group" key={cf.fieldname}>
        <div className="field-label">{cf.label}</div>
        <input
          className="field-input"
          type={cf.fieldtype === "Int" || cf.fieldtype === "Float" ? "number" : "text"}
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={cf.label}
        />
      </div>
    );
  };

  const renderDefaultField = (fieldname, label) => {
    switch (fieldname) {
      case 'salutation':
        return (
          <div className="form-group" key="salutation">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={salutationOptions}
              value={form.salutation}
              onChange={(val) => handleChange('salutation', val)}
              placeholder="Select salutation..."
              entityName="Salutation"
              onCreateNew={() => {
                window.history.pushState({ modal: 'salutation' }, '');
                setShowCreateSalutationModal(true);
              }}
              onAdvancedSearch={() => setActiveAdvSearch("salutation")}
              onNavigateToDetail={handleNavigateToSalutation}
              canNavigate={true}
              loading={salutationsLoading}
            />
          </div>
        );
      case 'firstName':
        return (
          <div className="form-group" key="firstName">
            <div className="field-label">{label} <span className="required-star">*</span></div>
            <input className="field-input" value={form.firstName} onChange={e => handleChange('firstName', e.target.value)} />
          </div>
        );
      case 'middleName':
        return (
          <div className="form-group" key="middleName">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.middleName} onChange={e => handleChange('middleName', e.target.value)} />
          </div>
        );
      case 'lastName':
        return (
          <div className="form-group" key="lastName">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.lastName} onChange={e => handleChange('lastName', e.target.value)} />
          </div>
        );
      case 'leadOwner':
        return (
          <div className="form-group" key="leadOwner">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={users.map(u => u.email)}
              value={form.leadOwner}
              onChange={(val) => handleChange('leadOwner', val)}
              placeholder="Select lead owner..."
              entityName="User"
              onCreateNew={() => {
                setShowCreateUserModal(true);
                window.history.pushState({ modal: 'user' }, '');
              }}
              onAdvancedSearch={() => setActiveAdvSearch("leadOwner")}
              onNavigateToDetail={handleNavigateToUser}
              canNavigate={true}
              loading={usersLoading}
            />
          </div>
        );
      case 'leadCategory':
        return (
          <div className="form-group" key="leadCategory">
            <div className="field-label">{label}</div>
            <select
              className="field-select"
              value={form.leadCategory || ""}
              onChange={e => handleChange('leadCategory', e.target.value)}
            >
              <option value="">Select Lead Category</option>
              {LEAD_CATEGORY_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        );
      case 'jobTitle':
        return (
          <div className="form-group" key="jobTitle">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.jobTitle} onChange={e => handleChange('jobTitle', e.target.value)} />
          </div>
        );
      case 'status':
        return (
          <div className="form-group" key="status">
            <div className="field-label">{label} <span className="required-star">*</span></div>
            <select className="field-select" value={form.status} onChange={e => handleChange('status', e.target.value)}>
              {STATUS_OPTIONS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        );
      case 'gender':
        return (
          <div className="form-group" key="gender">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={genderOptions}
              value={form.gender}
              onChange={(val) => handleChange('gender', val)}
              placeholder="Select gender..."
              entityName="Gender"
              onCreateNew={() => {
                window.history.pushState({ modal: 'gender' }, '');
                setShowCreateGenderModal(true);
              }}
              onAdvancedSearch={() => setActiveAdvSearch("gender")}
              onNavigateToDetail={handleNavigateToGender}
              canNavigate={true}
              loading={gendersLoading}
            />
          </div>
        );
      case 'source':
        return (
          <div className="form-group" key="source">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={sourceOptions}
              value={form.source}
              onChange={(val) => handleChange('source', val)}
              placeholder="Select source..."
              entityName="Source"
              onCreateNew={() => {
                window.history.pushState({ modal: 'source' }, '');
                setShowCreateSourceModal(true);
              }}
              onAdvancedSearch={() => setActiveAdvSearch("source")}
              onNavigateToDetail={handleNavigateToSource}
              canNavigate={true}
              loading={sourcesLoading}
            />
          </div>
        );
      case 'requestType':
        return (
          <div className="form-group" key="requestType">
            <div className="field-label">{label}</div>
            <select className="field-select" value={form.requestType} onChange={e => handleChange('requestType', e.target.value)}>
              {REQUEST_TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        );
      case 'email':
        return (
          <div className="form-group" key="email">
            <div className="field-label">{label}</div>
            <input className="field-input" type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} />
          </div>
        );
      case 'mobileNo':
        return (
          <div className="form-group" key="mobileNo">
            <div className="field-label">{label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
              <SearchableCountryCodeDropdown
                options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
                value={form.countryCode || ""}
                onChange={(val) => handleChange("countryCode", val)}
              />
              <input
                className="field-input"
                type="tel"
                value={form.mobileNo || ""}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  if (val.length <= 15) {
                    handleChange("mobileNo", val);
                  }
                }}
                placeholder=""
                style={{
                  flex: 1,
                  height: "40px",
                  borderRadius: "0 8px 8px 0",
                  borderLeft: "1px solid #e2e6ea"
                }}
              />
            </div>
          </div>
        );
      case 'primaryContactNumber':
        return (
          <div className="form-group" key="primaryContactNumber">
            <div className="field-label">{label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
              <SearchableCountryCodeDropdown
                options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
                value={form.primaryContactCode || ""}
                onChange={(val) => handleChange("primaryContactCode", val)}
              />
              <input
                className="field-input"
                type="tel"
                value={form.primaryContactNumber || ""}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  if (val.length <= 15) {
                    handleChange("primaryContactNumber", val);
                  }
                }}
                placeholder=""
                style={{
                  flex: 1,
                  height: "40px",
                  borderRadius: "0 8px 8px 0",
                  borderLeft: "1px solid #e2e6ea"
                }}
              />
            </div>
          </div>
        );
      case 'phone':
        return (
          <div className="form-group" key="phone">
            <div className="field-label">{label}</div>
            <input
              className="field-input"
              value={form.phone || ""}
              onChange={(e) => {
                console.log("Phone input changed:", e.target.value);
                handleChange('phone', e.target.value);
              }}
              onFocus={() => console.log("Phone field focused")}
            />
          </div>
        );
      case 'website':
        return (
          <div className="form-group" key="website">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.website} onChange={e => handleChange('website', e.target.value)} />
          </div>
        );
      case 'whatsapp':
        return (
          <div className="form-group" key="whatsapp">
            <div className="field-label">{label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
              <SearchableCountryCodeDropdown
                options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
                value={form.whatsappCode || ""}
                onChange={(val) => handleChange("whatsappCode", val)}
              />
              <input
                className="field-input"
                type="tel"
                value={form.whatsapp || ""}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  handleChange("whatsapp", val);
                }}
                style={{
                  flex: 1,
                  height: "40px",
                  borderRadius: "0 8px 8px 0",
                  borderLeft: "none"
                }}
              />
            </div>
          </div>
        );
      case 'phoneExt':
        return (
          <div className="form-group" key="phoneExt">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.phoneExt} onChange={e => handleChange('phoneExt', e.target.value)} />
          </div>
        );
      case 'organizationName':
        return (
          <div className="form-group" key="organizationName">
            <div className="field-label">{label} <span className="required-star">*</span></div>
            <input className="field-input" value={form.organizationName} onChange={e => handleChange('organizationName', e.target.value)} />
          </div>
        );
      case 'annualRevenue':
        return (
          <div className="form-group" key="annualRevenue">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.annualRevenue} onChange={e => handleChange('annualRevenue', formatIndianNumber(e.target.value))} />
          </div>
        );
      case 'territory':
        return (
          <div className="form-group" key="territory">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={territoryOptions}
              value={form.territory}
              onChange={(val) => handleChange('territory', val)}
              placeholder="Select territory..."
              entityName="Territory"
              onCreateNew={() => {
                window.history.pushState({ modal: 'territory' }, '');
                setShowCreateTerritoryModal(true);
              }}
              onAdvancedSearch={() => setActiveAdvSearch("territory")}
              onNavigateToDetail={handleNavigateToTerritory}
              canNavigate={true}
              loading={territoriesLoading}
            />
          </div>
        );
      case 'noOfEmployees':
        return (
          <div className="form-group" key="noOfEmployees">
            <div className="field-label">{label}</div>
            <select className="field-select" value={form.noOfEmployees} onChange={e => handleChange('noOfEmployees', e.target.value)}>
              {EMPLOYEE_COUNT_OPTIONS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        );
      case 'industry':
        return (
          <div className="form-group" key="industry">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={industryOptions}
              value={form.industry}
              onChange={(val) => handleChange('industry', val)}
              placeholder="Select industry..."
              entityName="Industry"
              loading={industriesLoading}
              onCreateNew={() => {
                window.history.pushState({ modal: 'industry' }, '');
                setShowIndustryModal(true);  // Change from setShowCreateIndustryModal
              }}
              onAdvancedSearch={() => setActiveAdvSearch("industry")}
              onNavigateToDetail={handleNavigateToIndustry}
              canNavigate={true}
            />
          </div>
        );
      case "currency":
        const topCurrencyOptions = TOP_CURRENCIES.filter(c => currencyOptions.includes(c));
        return (
          <div className="form-group" key="currency">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={topCurrencyOptions}
              value={form.currency}
              onChange={(val) => handleChange("currency", val)}
              placeholder="Select currency..."
              entityName="Currency"
              onAdvancedSearch={() => setActiveAdvSearch("currency")}
              canNavigate={!!form.currency && !!currencyIdMap[form.currency]}
              onNavigateToDetail={() => {
                const cid = currencyIdMap[form.currency];
                if (cid) {
                  session_storage_logic();
                  navigate(`/currencies/${cid}`);
                }
              }}
              loading={currenciesLoading}
            />
          </div>
        );
      case 'fax':
        return (
          <div className="form-group" key="fax">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.fax} onChange={e => handleChange('fax', e.target.value)} />
          </div>
        );
      case 'marketSegment':
        const fixedMarketSegments = ["Lower Income", "Middle Income", "Upper Income"];
        return (
          <div className="form-group" key="marketSegment">
            <div className="field-label">{label}</div>
            <select
              className="field-select"
              value={form.marketSegment || ""}
              onChange={(e) => handleChange('marketSegment', e.target.value)}
            >
              <option value="">Select Market Segment</option>
              {fixedMarketSegments.map(segment => (
                <option key={segment} value={segment}>{segment}</option>
              ))}
            </select>
          </div>
        );
      case 'addressLine1':
        return (
          <div className="form-group" key="addressLine1">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.addressLine1} onChange={e => handleChange('addressLine1', e.target.value)} placeholder="House Name/Building" />
          </div>
        );
      case 'addressLine2':
        return (
          <div className="form-group" key="addressLine2">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.addressLine2} onChange={e => handleChange('addressLine2', e.target.value)} placeholder="Street/area" />
          </div>
        );
      case 'landmark':
        return (
          <div className="form-group" key="landmark">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.landmark} onChange={e => handleChange('landmark', e.target.value)} />
          </div>
        );
      case 'city':
        return (
          <div className="form-group" key="city">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.city} onChange={e => handleChange('city', e.target.value)} />
          </div>
        );
      case 'stateProvince':
        const stateLabel = getStateFieldLabel(form.country);
        return (
          <div className="form-group" key="stateProvince">
            <div className="field-label">{stateLabel}</div>
            <AdvancedSearchableDropdown
              options={stateOptions}
              value={form.stateProvince}
              onChange={(val) => handleChange('stateProvince', val)}
              placeholder={form.country ? `Select ${stateLabel.toLowerCase()}...` : "Select country first"}
              entityName={stateLabel}
              loading={statesLoading}
              onCreateNew={() => {
                if (!form.country) return alert("Select country first");
                setShowCreateStateModal(true);
                window.history.pushState({ modal: 'state' }, '');
              }}
              onAdvancedSearch={() => alert("Advanced search for state")}
              canNavigate={true}
              onNavigateToDetail={handleNavigateToState}
            />
          </div>
        );
      case 'postalCode':
        return (
          <div className="form-group" key="postalCode">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.postalCode} onChange={e => handleChange('postalCode', e.target.value)} />
          </div>
        );
      case 'country':
        const topCountryOptions = TOP_COUNTRIES.filter(c => countryOptions.includes(c));
        return (
          <div className="form-group" key="country">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={countryOptions}
              value={form.country}
              onChange={(val) => {
                setForm(prev => ({
                  ...prev,
                  country: val,
                  stateProvince: ""
                }));
                setIsDirty(true);
                if (countriesRawData) {
                  const selected = countriesRawData.find(c => c.country_name === val);
                  if (selected?.phone_code) handleChange("countryCode", selected.phone_code);
                  if (selected?.date_format) {
                    handleChange("countryDateFormat", selected.date_format);
                  }
                }
              }}
              placeholder="Select country..."
              entityName="Country"
              loading={countriesLoading}
              onAdvancedSearch={() => setActiveAdvSearch("country")}
              canNavigate={true}
              onNavigateToDetail={handleNavigateToCountry}
            />
          </div>
        );
      case 'addressType':
        return (
          <div className="form-group" key="addressType">
            <div className="field-label">{label}</div>
            <select className="field-select" value={form.addressType} onChange={e => handleChange('addressType', e.target.value)}>
              <option value="Office">Office</option>
              <option value="Home">Home</option>
              <option value="Business">Business</option>
              <option value="Other">Other</option>
            </select>
          </div>
        );
      case 'qualificationStatus':
        return (
          <div className="form-group" key="qualificationStatus">
            <div className="field-label">{label}</div>
            <select className="field-select" value={form.qualificationStatus} onChange={e => handleChange('qualificationStatus', e.target.value)}>
              {QUALIFICATION_OPTIONS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        );
      case 'qualifiedBy':
        return (
          <div className="form-group" key="qualifiedBy">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.qualifiedBy} onChange={e => handleChange('qualifiedBy', e.target.value)} />
          </div>
        );
      case 'qualifiedOn':
        return (
          <div className="form-group" key="qualifiedOn">
            <div className="field-label">{label}</div>
            <input className="field-input" type="date" value={form.qualifiedOn} onChange={e => handleChange('qualifiedOn', e.target.value)} />
          </div>
        );
      case 'campaignName':
        return (
          <div className="form-group" key="campaignName">
            <div className="field-label">{label}</div>
            <AdvancedSearchableDropdown
              options={campaignOptions}
              value={form.campaignName}
              onChange={(val) => handleChange('campaignName', val)}
              placeholder="Select campaign..."
              entityName="Campaign"
              loading={campaignsLoading}
              onCreateNew={() => navigate('/campaigns/new')}
              onAdvancedSearch={() => setActiveAdvSearch("campaign")}
              canNavigate={true}
              onNavigateToDetail={() => {
                const selected = form.campaignName;
                if (selected && campaignIdMap[selected]) {
                  navigate(`/campaigns/${campaignIdMap[selected]}`);
                }
              }}
            />
          </div>
        );
      case 'printLanguage':
        return (
          <div className="form-group" key="printLanguage">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.printLanguage} onChange={e => handleChange('printLanguage', e.target.value)} />
          </div>
        );
      case 'company':
        return (
          <div className="form-group" key="company">
            <div className="field-label">{label}</div>
            <input className="field-input" value={form.company} onChange={e => handleChange('company', e.target.value)} />
          </div>
        );
      case 'disabled':
        return (
          <div className="form-group" key="disabled" style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
            <label className="field-checkbox-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.disabled} onChange={e => handleChange('disabled', e.target.checked)} />
              {label}
            </label>
          </div>
        );
      case 'unsubscribed':
        return (
          <div className="form-group" key="unsubscribed" style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
            <label className="field-checkbox-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.unsubscribed} onChange={e => handleChange('unsubscribed', e.target.checked)} />
              {label}
            </label>
          </div>
        );
      case 'blogSubscriber':
        return (
          <div className="form-group" key="blogSubscriber" style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
            <label className="field-checkbox-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.blogSubscriber} onChange={e => handleChange('blogSubscriber', e.target.checked)} />
              {label}
            </label>
          </div>
        );
      default:
        return null;
    }
  };


  // Add this helper function to render grouped checkboxes
  const renderCheckboxGroup = (section, sectionIdx) => {
    if (section.key !== "additional_info") return null;

    const checkboxFields = section.fields.filter(f =>
      ['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
    );

    if (checkboxFields.length === 0) return null;

    // Get the values and handlers for each checkbox
    const getCheckboxProps = (fieldname) => {
      switch (fieldname) {
        case 'disabled':
          return { checked: form.disabled, onChange: (e) => handleChange('disabled', e.target.checked) };
        case 'unsubscribed':
          return { checked: form.unsubscribed, onChange: (e) => handleChange('unsubscribed', e.target.checked) };
        case 'blogSubscriber':
          return { checked: form.blogSubscriber, onChange: (e) => handleChange('blogSubscriber', e.target.checked) };
        default:
          return { checked: false, onChange: () => { } };
      }
    };

    return (
      <div className="form-group" style={{ gridColumn: "span 2", marginTop: "8px" }}>
        <div className="field-label" style={{ marginBottom: "12px" }}>Status Settings</div>
        <div style={{
          display: "flex",
          gap: "24px",
          flexWrap: "wrap",
          padding: "12px 0",
          borderTop: "1px solid #e2e8f0",
          marginTop: "4px"
        }}>
          {checkboxFields.map(field => {
            const { checked, onChange } = getCheckboxProps(field.fieldname);
            return (
              <label key={field.fieldname} className="field-checkbox-row" style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                padding: "8px 16px",
                background: "#f8fafc",
                borderRadius: "8px",
                border: "1px solid #e2e8f0"
              }}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={onChange}
                  style={{ width: "16px", height: "16px", accentColor: "#099268", cursor: "pointer" }}
                />
                <span style={{ fontSize: "13px", fontWeight: "500", color: "#374151" }}>{field.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  const renderViewDetails = () => {
    if (!form) return null;

    const renderField = (fieldname, label, value, type = "text", options = null, isRequired = false) => {
      return (
        <div className="details-field" key={fieldname}>
          <div className="details-field-label">
            {label}
            {isRequired && <span style={{ color: '#ef4444', marginLeft: '2px' }}>*</span>}
          </div>
          <InlineEditableField
            fieldName={fieldname}
            value={value || ''}
            onSave={(field, val) => handleChange(field, val)}
            type={type}
            options={options}
            placeholder="-"
            isRequired={isRequired}
          />
        </div>
      );
    };

    // Helper for custom fields
    const renderCustomField = (fieldname, label, fieldtype, options) => {
      const value = form.custom_fields?.[fieldname];
      return (
        <div className="details-field" key={fieldname}>
          <div className="details-field-label">{label}</div>
          <InlineEditableField
            fieldName={fieldname}
            value={value !== undefined && value !== null && value !== '' ?
              (typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value) :
              ''}
            onSave={(field, val) => handleCustomChange(field, val)}
            type={fieldtype === 'Select' ? 'select' : fieldtype === 'Date' ? 'date' : 'text'}
            options={fieldtype === 'Select' ? (options ? options.split(',').map(o => o.trim()) : null) : null}
            placeholder="-"
          />
        </div>
      );
    };

    // Helper for checkbox fields - LABEL FIRST, then Yes/No
    const renderCheckboxField = (fieldname, label, value) => {
      return (
        <div className="checkbox-field-row" key={fieldname}>
          <span className="checkbox-field-label">{label}</span>
          <div className="checkbox-field-value">
            <InlineEditableField
              fieldName={fieldname}
              value={value ? 'Yes' : 'No'}
              onSave={(field, val) => handleChange(field, val === 'Yes')}
              type="select"
              options={['Yes', 'No']}
              placeholder="-"
            />
          </div>
        </div>
      );
    };

    return (
      // AFTER
      <div style={{ padding: '4px 24px 20px', overflowY: 'auto', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '0' }} onFocus={() => setIsDirty(true)}>
        <div className="details-section" style={{ background: 'transparent', border: 'none', padding: 0, boxShadow: 'none', marginBottom: '12px' }}>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Lead Details</span>
              <span style={{ fontSize: '13px', color: '#64748b' }}>
                Lifecycle stage: <strong style={{ color: '#1e293b' }}>{form.status || "-"}</strong>
              </span>
            </div>
            <LeadStageStepper form={form} status={form.status} opportunityCount={opportunityCount} />
          </div>
        </div>
        {/* Card 1: Overview, Organization Info, Additional Info */}
        <div className="details-section">
          {/* Internal Horizontal Tabs - only shown when Overview is selected from left sidebar */}
          {['overview', 'contact', 'address', 'connections'].includes(activeTopTab) && (
            <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #e2e8f0', marginBottom: '16px', paddingBottom: '0' }}>
              <button
                onClick={() => setActiveTopTab('overview')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                  padding: '0 0 12px 0', borderBottom: (activeTopTab === 'overview' || activeTopTab === 'connections') ? '2px solid #3b82f6' : '2px solid transparent',
                  color: (activeTopTab === 'overview' || activeTopTab === 'connections') ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
                }}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTopTab('contact')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                  padding: '0 0 12px 0', borderBottom: activeTopTab === 'contact' ? '2px solid #3b82f6' : '2px solid transparent',
                  color: activeTopTab === 'contact' ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
                }}
              >
                Contact
              </button>
              <button
                onClick={() => setActiveTopTab('address')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                  padding: '0 0 12px 0', borderBottom: activeTopTab === 'address' ? '2px solid #3b82f6' : '2px solid transparent',
                  color: activeTopTab === 'address' ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
                }}
              >
                Address
              </button>
            </div>
          )}
          {(activeTopTab === 'overview' || activeTopTab === 'connections') && (
            <div className="details-grid">
              {renderField('leadOwner', 'Lead Owner', form.leadOwner)}
              {renderField('status', 'Lead Status', form.status, 'select', STATUS_OPTIONS, true)}
              {renderField('leadCategory', 'Lead Category', form.leadCategory, 'select', LEAD_CATEGORY_OPTIONS)}
              {renderField('salutation', 'Salutation', form.salutation, 'select', salutationOptions)}
              {renderField('firstName', 'First Name', form.firstName, 'text', null, true)}
              {renderField('middleName', 'Middle Name', form.middleName)}
              {renderField('lastName', 'Last Name', form.lastName)}
              {renderField('jobTitle', 'Job Title', form.jobTitle)}
              {renderField('gender', 'Gender', form.gender, 'select', genderOptions)}
              {renderField('source', 'Source', form.source, 'select', sourceOptions)}
              {renderField('date', 'Date', form.date, 'date')}
              {renderField('nextFollowUp', 'Next Follow-Up', form.nextFollowUp, 'date')}
              {renderField('estimatedValue', 'Estimated Value', form.estimatedValue, 'number')}
            </div>
          )}

          {activeTopTab === 'organization' && (
            <div>
              <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #e2e8f0', marginBottom: '24px', paddingBottom: '0' }}>
                <button
                  style={{
                    background: 'none', border: 'none', cursor: 'default', fontSize: '14px', fontWeight: 600,
                    padding: '0 0 12px 0', borderBottom: '2px solid #3b82f6', color: '#3b82f6'
                  }}
                >
                  Organization Info
                </button>
              </div>
              <div className="details-grid">
                {renderField('organizationName', 'Organization Name', form.organizationName || form.company, 'text', null, true)}
                {renderField('annualRevenue', 'Annual Revenue', form.annualRevenue)}
                {renderField('territory', 'Territory', form.territory, 'select', territoryOptions)}
                {renderField('noOfEmployees', 'No of Employees', form.noOfEmployees, 'select', EMPLOYEE_COUNT_OPTIONS)}
                {renderField('industry', 'Industry', form.industry, 'select', industryOptions)}
                {renderField('marketSegment', 'Market Segment', form.marketSegment, 'select', marketSegmentOptions || ["Lower Income", "Middle Income", "Upper Income"])}
                {renderField('currency', 'Currency', form.currency, 'select', TOP_CURRENCIES)}
              </div>
            </div>
          )}

          {['additional', 'qualification'].includes(activeTopTab) && (
            <div>
              <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #e2e8f0', marginBottom: '24px', paddingBottom: '0' }}>
                <button
                  onClick={() => setActiveTopTab('additional')}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                    padding: '0 0 12px 0', borderBottom: activeTopTab === 'additional' ? '2px solid #3b82f6' : '2px solid transparent',
                    color: activeTopTab === 'additional' ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
                  }}
                >
                  Additional Info
                </button>
                <button
                  onClick={() => setActiveTopTab('qualification')}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                    padding: '0 0 12px 0', borderBottom: activeTopTab === 'qualification' ? '2px solid #3b82f6' : '2px solid transparent',
                    color: activeTopTab === 'qualification' ? '#3b82f6' : '#64748b', transition: 'all 0.2s'
                  }}
                >
                  Qualification
                </button>
              </div>

              {activeTopTab === 'additional' && (
                <>
                  <div className="details-grid">
                    {renderField('requestType', 'Request Type', form.requestType, 'select', REQUEST_TYPE_OPTIONS)}
                    {renderField('campaignName', 'Campaign Name', form.campaignName, 'select', campaignOptions)}
                    {renderField('printLanguage', 'Print Language', form.printLanguage)}
                    {renderField('company', 'Company', form.company)}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: 12, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
                    {renderCheckboxField('disabled', 'Disabled', form.disabled)}
                    {renderCheckboxField('unsubscribed', 'Unsubscribed', form.unsubscribed)}
                    {renderCheckboxField('blogSubscriber', 'Blog Subscriber', form.blogSubscriber)}
                  </div>
                </>
              )}

              {activeTopTab === 'qualification' && (
                <div className="details-grid">
                  {renderField('qualificationStatus', 'Qualification Status', form.qualificationStatus, 'select', QUALIFICATION_OPTIONS)}
                  {renderField('qualifiedBy', 'Qualified By', form.qualifiedBy)}
                  {renderField('qualifiedOn', 'Qualified On', form.qualifiedOn, 'date')}
                </div>
              )}
            </div>
          )}
          {activeTopTab === 'contact' && (
            <div className="details-grid">
              {showQualificationInsteadOfContact ? (
                <>
                  {renderField('qualificationStatus', 'Qualification Status', form.qualificationStatus, 'select', QUALIFICATION_OPTIONS)}
                  {renderField('qualifiedBy', 'Qualified By', form.qualifiedBy)}
                  {renderField('qualifiedOn', 'Qualified On', form.qualifiedOn, 'date')}
                </>
              ) : (
                <>
                  {renderField('mobileNo', 'Mobile No', form.mobileNo ? `${form.countryCode || ''} ${form.mobileNo}` : '')}
                  {renderField('primaryContactNumber', 'Primary Contact Number', form.primaryContactNumber ? `${form.primaryContactCode || ''} ${form.primaryContactNumber}` : '')}
                  {renderField('email', 'Email', form.email, 'email')}
                  {renderField('phone', 'Phone', form.phone)}
                  {renderField('whatsapp', 'WhatsApp', form.whatsapp ? `${form.whatsappCode || ''} ${form.whatsapp}` : '')}
                  {renderField('phoneExt', 'Phone Ext.', form.phoneExt)}
                  {renderField('website', 'Website', form.website)}
                </>
              )}
            </div>
          )}

          {activeTopTab === 'address' && (
            <div className="details-grid">
              {!showQualificationInsteadOfContact && (
                <>
                  {renderField('addressLine1', 'Address Line 1', form.addressLine1)}
                  {renderField('addressLine2', 'Address Line 2', form.addressLine2)}
                  {renderField('landmark', 'Landmark', form.landmark)}
                  {renderField('city', 'City', form.city)}
                  {renderField('stateProvince', getStateFieldLabel(form.country), form.stateProvince, 'select', stateOptions)}
                  {renderField('postalCode', 'Postal Code', form.postalCode)}
                  {renderField('country', 'Country', form.country, 'select', countryOptions)}
                  {renderField('addressType', 'Address Type', form.addressType, 'select', ["Office", "Home", "Business", "Other"])}
                </>
              )}
            </div>
          )}

          {activeTopTab === 'team' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '100%' }}>

              {/* Team on this lead section */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>Team on this lead</h2>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Assign colleagues for follow-up.</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {/* Share Modal Trigger */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginRight: '8px' }} onClick={() => setShowShareModal(true)}>
                      <Share2 size={16} color="#64748b" />
                      <span style={{ fontSize: '13px', fontWeight: 500, color: '#475569' }}>Share</span>
                    </div>
                    {/* <button
                      onClick={() => setShowCreateUserModal(true)}
                      style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '12px', fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                      <Plus size={14} /> Invite user
                    </button> */}
                    <button
                      onClick={() => { setShowAssignColleagueModal(true); }}
                      style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#1e293b', color: '#fff', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                      <Plus size={14} /> Assign colleague
                    </button>

                  </div>
                </div>

                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff', overflow: 'visible' }}>
                  {(() => {
                    const teamList = [];
                    if (form?.leadOwner) {
                      teamList.push({ email: form.leadOwner, role: 'Owner' });
                    }
                    if (Array.isArray(form?.custom_fields?.team)) {
                      form.custom_fields.team.forEach(t => {
                        if (t.email !== form.leadOwner) teamList.push(t);
                      });
                    }

                    if (teamList.length === 0) {
                      return (
                        <div style={{ padding: '16px', color: '#64748b', fontSize: '13px', textAlign: 'center' }}>
                          No colleagues assigned.
                        </div>
                      );
                    }

                    return teamList.map((tm, idx) => {
                      const ownerUser = users.find(u => u.email === tm.email) || { email: tm.email, first_name: tm.email.split('@')[0], last_name: '' };
                      const isOwner = tm.role === 'Owner';
                      return (
                        <div key={tm.email + idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderBottom: '1px solid #e2e8f0' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#e0e7ff', color: '#4361ee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
                              {ownerUser.first_name?.[0] || 'U'}{ownerUser.last_name?.[0] || ''}
                            </div>
                            <div>
                              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{ownerUser.first_name} {ownerUser.last_name}</div>
                              <div style={{ fontSize: '12px', color: '#64748b' }}>{isOwner ? 'Lead owner' : 'Team member'} — {ownerUser.email}</div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
                            <button
                              onClick={() => setShowTeamRoleDropdown(showTeamRoleDropdown === tm.email ? null : tm.email)}
                              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '20px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '12px', fontWeight: 500, color: '#334155', cursor: 'pointer' }}>
                              {tm.role} <ChevronDown size={14} />
                            </button>

                            {showTeamRoleDropdown === tm.email && (
                              <div style={{
                                position: 'absolute', top: '100%', right: '32px', width: '160px', zIndex: 50,
                                background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px',
                                marginTop: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                                padding: '8px 0'
                              }}>
                                <div style={{ padding: '8px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Change Role</div>
                                {['Editor', 'Viewer'].map(roleOption => (
                                  <div
                                    key={roleOption}
                                    onClick={() => {
                                      if (!isOwner) {
                                        const newTeam = [...(form.custom_fields?.team || [])];
                                        const memberIndex = newTeam.findIndex(t => t.email === tm.email);
                                        if (memberIndex > -1) {
                                          newTeam[memberIndex].role = roleOption;
                                          handleChange('custom_fields', { ...(form.custom_fields || {}), team: newTeam });
                                        }
                                      } else {
                                        alert('Cannot change role of Lead Owner here. Change Lead Owner first.');
                                      }
                                      setShowTeamRoleDropdown(null);
                                    }}
                                    style={{ padding: '8px 16px', fontSize: '13px', color: tm.role === roleOption ? '#1e293b' : '#64748b', background: tm.role === roleOption ? '#f1f5f9' : 'transparent', cursor: 'pointer' }}
                                  >
                                    {roleOption}
                                  </div>
                                ))}
                                {!isOwner && (
                                  <>
                                    <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
                                    <div
                                      onClick={() => {
                                        const newTeam = (form.custom_fields?.team || []).filter(t => t.email !== tm.email);
                                        handleChange('custom_fields', { ...(form.custom_fields || {}), team: newTeam });
                                        setShowTeamRoleDropdown(null);
                                      }}
                                      style={{ padding: '8px 16px', fontSize: '13px', color: '#ef4444', cursor: 'pointer' }}
                                    >
                                      Remove access
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Primary customer contact */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>Primary contact</h2>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>The main contact person for this lead.</p>
                  </div>
                  <button
                    onClick={() => alert('Contact creation coming soon')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '12px', fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <Plus size={14} /> Add contact
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  {form?.firstName ? (
                    <div style={{ flex: '1 1 calc(50% - 8px)', minWidth: '280px', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#ffedd5', color: '#c2410c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
                          {form.firstName?.[0]}{form.lastName?.[0]}
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{form.firstName} {form.lastName}</div>
                          {form.jobTitle && <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>{form.jobTitle}</div>}
                          {form.email && <div style={{ fontSize: '11px', color: '#64748b' }}>{form.email}</div>}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', color: '#64748b' }}>
                        {form.email && <Mail size={16} cursor="pointer" onClick={() => window.open(`mailto:${form.email}`)} />}
                        {form.mobileNo && <Phone size={16} cursor="pointer" onClick={() => window.open(`tel:${form.mobileNo}`)} />}
                      </div>
                    </div>
                  ) : (
                    <div style={{ width: '100%', padding: '16px', color: '#64748b', fontSize: '13px', textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }}>
                      No contact details provided yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTopTab === 'email' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '100%' }}>
              <div style={{ padding: '24px', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff', textAlign: 'center' }}>
                <Mail size={32} color="#94a3b8" style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', marginBottom: '8px' }}>No emails yet</h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>Connect your inbox or send an email directly from here.</p>
                <button
                  onClick={() => setShowSendEmailModal(true)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#4361ee', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                  Compose Email
                </button>
              </div>
            </div>
          )}

          {activeTopTab === 'documents' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} />

              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#0f172a', margin: 0, fontFamily: 'Sora, sans-serif' }}>Documents</h2>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Anything shared with or received from this lead.</p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingDocument}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: isUploadingDocument ? '#94a3b8' : '#1e293b', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, color: '#fff', cursor: isUploadingDocument ? 'not-allowed' : 'pointer' }}
                >
                  {isUploadingDocument ? <span style={{ fontSize: '14px' }}>Uploading...</span> : <><UploadCloud size={16} /> Upload</>}
                </button>
              </div>

              {/* Drag and Drop Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{ border: '2px dashed #cbd5e1', borderRadius: '12px', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: '#f8fafc', cursor: isUploadingDocument ? 'not-allowed' : 'pointer', transition: 'background 0.2s', opacity: isUploadingDocument ? 0.7 : 1 }}
                onMouseEnter={e => !isUploadingDocument && (e.currentTarget.style.background = '#f1f5f9')}
                onMouseLeave={e => !isUploadingDocument && (e.currentTarget.style.background = '#f8fafc')}
              >
                <UploadCloud size={28} color="#94a3b8" />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b' }}>{isUploadingDocument ? "Uploading your file..." : "Drop files here or click to upload"}</span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>PDF, DOCX, XLSX, PNG — up to 25 MB each</span>
                </div>
              </div>

              {/* Documents Table */}
              {Array.isArray(attachments) && attachments.length > 0 ? (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                        <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>NAME</th>
                        <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>TYPE</th>
                        <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>UPLOADED BY</th>
                        <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px' }}>WHEN</th>
                        <th style={{ padding: '12px 16px', width: '40px' }}>✕</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.isArray(attachments) && attachments.map((att) => {
                        if (!att) return null;
                        const fileName = att.file_name || 'Unknown File';
                        const fileExt = fileName.includes('.') ? fileName.split('.').pop().toUpperCase() : '';
                        let typePillColor = '#f1f5f9';
                        let typePillText = '#475569';
                        let typeLabel = 'File';

                        if (['PDF'].includes(fileExt)) {
                          typeLabel = 'Document';
                          typePillColor = '#fee2e2';
                          typePillText = '#b91c1c';
                        } else if (['PNG', 'JPG', 'JPEG', 'GIF'].includes(fileExt)) {
                          typeLabel = 'Image';
                          typePillColor = '#e0e7ff';
                          typePillText = '#4338ca';
                        } else if (['XLS', 'XLSX', 'CSV'].includes(fileExt)) {
                          typeLabel = 'Data';
                          typePillColor = '#dcfce7';
                          typePillText = '#15803d';
                        }

                        const uploaderInitial = att.uploaded_by ? att.uploaded_by.charAt(0).toUpperCase() : '?';
                        const uploaderName = att.uploaded_by ? att.uploaded_by.split('@')[0] : 'Unknown';

                        const fileSize = att.file_size ? (att.file_size / 1024 > 1024 ? (att.file_size / 1024 / 1024).toFixed(1) + ' MB' : (att.file_size / 1024).toFixed(0) + ' KB') : 'Unknown size';

                        return (
                          <tr key={att.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '36px', height: '36px', background: '#e0e7ff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                                  <FileText size={18} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{fileName}</span>
                                  <span style={{ fontSize: '12px', color: '#64748b' }}>{fileSize}</span>
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '16px' }}>
                              <span style={{ padding: '4px 10px', background: typePillColor, color: typePillText, borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>{typeLabel}</span>
                            </td>
                            <td style={{ padding: '16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1e293b', fontWeight: 500 }}>
                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#475569' }}>
                                  {uploaderInitial}
                                </div>
                                {uploaderName}
                              </div>
                            </td>
                            <td style={{ padding: '16px', fontSize: '13px', color: '#64748b' }}>
                              {new Date(att.created_at).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <a href={`${API_BASE_URL}${att.url || ''}`} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>
                                  <Download size={16} color="#64748b" style={{ cursor: 'pointer' }} />
                                </a>
                                <button
                                  onClick={() => handleDeleteAttachment(att.id)}
                                  style={{
                                    background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', color: '#cbd5e1', transition: 'color 0.2s'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                                  onMouseLeave={(e) => e.currentTarget.style.color = '#cbd5e1'}
                                  title="Delete Document"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ padding: '40px', border: '1px solid #e2e8f0', borderRadius: '12px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                  No documents have been uploaded for this lead yet.
                </div>
              )}
            </div>
          )}

        </div>

        {/* G——G—— ADD THIS BLOCK RIGHT HERE G——G—— */}
        {(() => {
          const layout = getActiveLayout() || [];

          // Group custom fields by their section
          const customFieldsBySection = {};
          layout.forEach(section => {
            const sectionCustomFields = (section.fields || []).filter(f => f.is_custom);
            if (sectionCustomFields.length > 0) {
              customFieldsBySection[section.key] = {
                label: section.label,
                fields: sectionCustomFields
              };
            }
          });

          if (Object.keys(customFieldsBySection).length === 0) return null;

          return Object.entries(customFieldsBySection).map(([sectionKey, sectionData]) => (
            <ErrorBoundary key={`custom-${sectionKey}`}>
              <div className="details-section">
                <div className="details-section-title">
                  <Tag size={18} /> {sectionData.label} - Custom Fields
                </div>
                <div className="details-grid">
                  {sectionData.fields.map(cf => {
                    const value = form.custom_fields?.[cf.fieldname];

                    if (cf.fieldtype === 'Check') {
                      return (
                        <div className="checkbox-field-row" key={cf.fieldname}>
                          <span className="checkbox-field-label">{cf.label}</span>
                          <div className="checkbox-field-value">
                            <InlineEditableField
                              fieldName={cf.fieldname}
                              value={value ? 'Yes' : 'No'}
                              onSave={(field, val) => handleCustomChange(field, val === 'Yes')}
                              type="select"
                              options={['Yes', 'No']}
                              placeholder="-"
                            />
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div className="details-field" key={cf.fieldname}>
                        <div className="details-field-label">{cf.label}</div>
                        <InlineEditableField
                          fieldName={cf.fieldname}
                          value={value !== undefined && value !== null && value !== '' ? String(value) : ''}
                          onSave={(field, val) => handleCustomChange(field, val)}
                          type={
                            cf.fieldtype === 'Select' ? 'select' :
                              cf.fieldtype === 'Date' ? 'date' : 'text'
                          }
                          options={
                            cf.fieldtype === 'Select' && cf.options
                              ? cf.options.split(',').map(o => o.trim()).filter(Boolean)
                              : null
                          }
                          placeholder="-"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </ErrorBoundary>
          ));
        })()}
        <div style={{ flex: 1 }} />
      </div>
    );
  };

  const renderSectionCard = (section, sectionIdx) => {
    const collapseKey = section.label.toLowerCase().includes("main") ? "main" :
      section.label.toLowerCase().includes("contact") ? "contact" :
        section.label.toLowerCase().includes("organization") ? "organization" :
          section.label.toLowerCase().includes("address") ? "address" :
            section.label.toLowerCase().includes("qualification") ? "qualification" :
              section.label.toLowerCase().includes("additional") ? "additional" : section.label;
    const isCollapsed = !isCustomizeMode && collapsed[collapseKey];



    // Filter out checkbox fields from main grid for additional section
    let fieldsToRender = section.fields || [];
    if (section.key === "additional_info") {
      fieldsToRender = (section.fields || []).filter(f =>
        !['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
      );
    }

    // Helper to render checkbox group for additional section
    const renderCheckboxGroup = () => {
      if (section.key !== "additional_info") return null;

      const checkboxFields = (section.fields || []).filter(f =>
        ['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
      );

      if (checkboxFields.length === 0) return null;

      const getCheckboxProps = (fieldname) => {
        switch (fieldname) {
          case 'disabled':
            return { checked: form.disabled, onChange: (e) => handleChange('disabled', e.target.checked) };
          case 'unsubscribed':
            return { checked: form.unsubscribed, onChange: (e) => handleChange('unsubscribed', e.target.checked) };
          case 'blogSubscriber':
            return { checked: form.blogSubscriber, onChange: (e) => handleChange('blogSubscriber', e.target.checked) };
          default:
            return { checked: false, onChange: () => { } };
        }
      };

      return (
        <div className="form-group" style={{ gridColumn: "span 2", marginTop: "16px" }}>
          <div className="field-label" style={{ marginBottom: "12px" }}>Status Settings</div>
          <div style={{
            display: "flex",
            gap: "16px",
            flexWrap: "wrap",
            padding: "12px 0"
          }}>
            {checkboxFields.map(field => {
              const { checked, onChange } = getCheckboxProps(field.fieldname);
              return (
                <label key={field.fieldname} className="field-checkbox-row" style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                  padding: "8px 16px",
                  background: "#f8fafc",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  margin: 0
                }}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={onChange}
                    style={{ width: "16px", height: "16px", accentColor: "#099268", cursor: "pointer" }}
                  />
                  <span style={{ fontSize: "13px", fontWeight: "500", color: "#374151" }}>{field.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      );
    };

    return (
      <div
        className="form-section-card"
        key={section.key || section.label}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          if (section.fields.length === 0) {
            handleDropOnSection(e, sectionIdx);
          }
        }}
        style={isCustomizeMode ? {
          border: "1.5px dashed #099268",
          padding: "20px",
          background: "#ebfbee",
          marginBottom: "24px"
        } : {}}
      >
        {isCustomizeMode ? (
          <div className="section-title-wrapper" style={{ marginBottom: "20px" }}>
            <div className="section-title-left" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className="step-number" style={{ background: "#adb5bd", width: '24px', height: '24px', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
                {sectionIdx + 1}
              </div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#343a40' }}>{section.label}</h3>
            </div>
          </div>
        ) : (
          <div className="section-header-row" onClick={() => toggleSection(collapseKey)} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
            <div className="section-step-number" style={{
              background: "#099268", color: "#ffffff", width: "28px", height: "28px",
              borderRadius: "50%", fontSize: "13px", fontWeight: "bold",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
            }}>
              {sectionIdx + 1}
            </div>
            <span className="section-title" style={{ fontSize: "15px", fontWeight: "600", color: "#1e293b", flex: 1 }}>{section.label}</span>
            <span className={`section-chevron ${!isCollapsed ? 'open' : ''}`}><ChevronDown /></span>
          </div>
        )}

        {!isCollapsed && (
          <div className="section-body" style={{ marginTop: isCustomizeMode ? "0" : "24px" }}>
            <div className="four-col-grid" style={{ minHeight: isCustomizeMode ? "50px" : "auto" }}>
              {(fieldsToRender || []).map((field, fieldIdx) => renderFieldContainer(field, sectionIdx, fieldIdx))}
            </div>

            {/* ADD THIS LINE BACK - Render grouped checkboxes for additional info section */}
            {renderCheckboxGroup()}

            {isCustomizeMode && (
              <div style={{ marginTop: "20px", borderTop: "1px dashed #dee2e6", paddingTop: "15px" }}>
                {addingFieldToSection === section.key ? (
                  <div style={{ background: "#fff", padding: "15px", borderRadius: "8px", border: "1px solid #dee2e6" }}>
                    <h4 style={{ fontSize: "14px", fontWeight: 600, color: "#212529", marginBottom: "12px" }}>
                      Add Custom Field to {section.label}
                    </h4>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Label</label>
                        <input type="text" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)}
                          placeholder="e.g. Spouse Name" style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Type</label>
                        <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}
                          style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }}>
                          <option value="Data">Data (Text)</option>
                          <option value="Select">Select (Dropdown)</option>
                          <option value="Check">Check (Checkbox)</option>
                        </select>
                      </div>
                    </div>
                    {newFieldType === "Select" && (
                      <div style={{ marginBottom: "12px" }}>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Options (comma separated)</label>
                        <input type="text" value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)}
                          placeholder="Option 1, Option 2" style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
                      </div>
                    )}
                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                      <button type="button" onClick={() => setAddingFieldToSection(null)}
                        style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#f1f3f5", border: "1px solid #dee2e6" }}>
                        Cancel
                      </button>
                      <button type="button" onClick={async () => {
                        if (!newFieldName.trim()) return;
                        const token = localStorage.getItem('access_token');
                        const slug = "custom_" + newFieldName.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
                        const payload = {
                          doctype: "Lead", section: section.label, label: newFieldName.trim(),
                          fieldname: slug, fieldtype: newFieldType,
                          options: newFieldType === "Select" ? newFieldOptions : null, idx: section.fields.length
                        };
                        const res = await fetch(`${API_BASE_URL}/custom-fields`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                          body: JSON.stringify(payload)
                        });
                        if (res.ok) {
                          const layout = JSON.parse(JSON.stringify(getActiveLayout()));
                          layout[sectionIdx].fields.push({ fieldname: slug, label: newFieldName.trim(), is_custom: true, fieldtype: newFieldType, options: newFieldType === "Select" ? newFieldOptions : "" });
                          await saveCustomLayout(layout);
                          setNewFieldName(""); setNewFieldOptions(""); setNewFieldType("Data");
                          setAddingFieldToSection(null);
                          await fetchCustomFields();
                          fetchPropertySetters();
                        }
                      }} style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#099268", color: "#fff", border: "none" }}>
                        Save Field
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <button type="button" onClick={() => setAddingFieldToSection(section.key)}
                      style={{ border: "1.5px dashed #099268", background: "#ebfbee", color: "#099268", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
                      GP— Add Custom Field to {section.label}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderFieldContainer = (field, sectionIdx, fieldIdx) => {
    const isEditingThisLabel = editingLabelField && editingLabelField.sectionIdx === sectionIdx && editingLabelField.fieldIdx === fieldIdx;

    return (
      <div
        key={field.fieldname}
        className={isCustomizeMode ? "draggable-field-container" : ""}
        draggable={isCustomizeMode}
        onDragStart={(e) => handleDragStart(e, sectionIdx, fieldIdx)}
        onDragOver={(e) => handleDragOver(e, sectionIdx, fieldIdx)}
        onDrop={(e) => handleDrop(e, sectionIdx, fieldIdx)}
        onDragEnd={() => setDraggedField(null)}
        style={{
          border: isCustomizeMode ? "1.5px dashed #099268" : "none",
          padding: isCustomizeMode ? "8px" : "0",
          borderRadius: "8px",
          position: "relative",
          background: isCustomizeMode ? "#f8f9fa" : "transparent",
          gridColumn: (field.fieldname === "addressLine1" || field.fieldname === "addressLine2") ? "span 4" : "span 1",
          cursor: isCustomizeMode ? "grab" : "default",
          userSelect: isCustomizeMode ? "none" : "auto",
          transition: "all 0.2s ease",
          opacity: draggedField && draggedField.sectionIdx === sectionIdx && draggedField.fieldIdx === fieldIdx ? 0.4 : 1,
        }}
      >
        {isCustomizeMode && (
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "6px",
            borderBottom: "1px solid #dee2e6",
            paddingBottom: "4px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ cursor: "grab", display: "flex", alignItems: "center" }}><GripVertical size={12} color="#adb5bd" /></span>
              <span style={{ fontSize: "10px", fontWeight: 600, color: "#868e96" }}>
                {field.is_custom ? "Custom Field" : "Core Field"}
              </span>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              {isEditingThisLabel ? (
                <button
                  type="button"
                  onClick={saveLabelEdit}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                >
                  <Check size={14} color="#099268" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => startEditingLabel(sectionIdx, fieldIdx, field.label)}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                  title="Rename field label"
                >
                  <Pencil size={14} color="#495057" />
                </button>
              )}
              {field.is_custom && (
                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    if (window.confirm(`Are you sure you want to delete custom field "${field.label}"? This will delete all saved data for this field.`)) {
                      const token = localStorage.getItem('access_token');
                      const cfRecord = customFields.find(cf => cf.fieldname === field.fieldname);
                      if (cfRecord && cfRecord.id) {
                        const res = await fetch(`${API_BASE_URL}/custom-fields/${cfRecord.id}`, {
                          method: "DELETE",
                          headers: { 'Authorization': 'Bearer ' + token }
                        });
                        if (res.ok) {
                          const updatedLayout = getActiveLayout().map(sec => {
                            return {
                              ...sec,
                              fields: sec.fields.filter(f => f.fieldname !== field.fieldname)
                            };
                          });
                          await saveCustomLayout(updatedLayout);
                          await fetchCustomFields();
                          fetchPropertySetters();
                        }
                      }
                    }
                  }}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                  title="Delete custom field"
                >
                  <Trash2 size={14} color="#495057" />
                </button>
              )}
            </div>
          </div>
        )}

        {isEditingThisLabel ? (
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ fontSize: "11px", fontWeight: 600, color: "#495057", marginBottom: "4px" }}>Edit Label</label>
            <input
              type="text"
              value={tempLabelValue}
              onChange={(e) => setTempLabelValue(e.target.value)}
              onBlur={saveLabelEdit}
              onKeyDown={(e) => { if (e.key === 'Enter') saveLabelEdit(); }}
              autoFocus
              style={{
                height: "36px",
                fontSize: "13px",
                padding: "0 10px",
                border: "1.5px solid #099268",
                borderRadius: "8px",
                outline: "none"
              }}
            />
          </div>
        ) : (
          isDefaultField(field.fieldname) ? renderDefaultField(field.fieldname, field.label) : renderCustomField({ fieldname: field.fieldname, label: field.label, fieldtype: field.fieldtype, options: field.options })
        )}
      </div>
    );
  };
  if (loading) return (
    <><style>{css}</style>
      <div className="center"><div className="spinner" /></div></>
  );

  if (error) return (
    <><style>{css}</style>
      <div className="center">
        <div className="error-box">
          <p>{error}</p>
          <button className="retry-btn" onClick={fetchLead}>Retry</button>
        </div>
      </div></>
  );

  return (
    <>
      <style>{css}</style>
      <div className="lead-page">

        {/* G——G—— Topbar G——G—— */}
        <div className="topbar" style={{ borderBottom: 'none' }}>
          <div className="topbar-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button className="menu-icon" onClick={() => navigate('/leadlist')}><ArrowLeft /></button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="lead-title" style={{ margin: 0 }}>{form.organizationName || fullName || "Lead"}</span>
                {isDirty && <span className="not-saved-badge">Not Saved</span>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', color: '#64748b', flexWrap: 'wrap', fontWeight: 500 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={14} style={{ flexShrink: 0 }} /> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>{fullName ? `${fullName} — ` : ""}{form.leadOwner || "Assigned To"}</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={14} /> {form?.city || form?.country || "Location"}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} /> Updated {lead?.updated_at ? new Date(lead.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'recently'}
                </span>
              </div>
            </div>
          </div>
          <div className="topbar-right">
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>

              {/* Status Dropdown */}
              <div style={{ position: 'relative' }} ref={statusDropdownRef}>
                <button
                  onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontWeight: 600, color: '#1e293b', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: form.status === 'Lead' ? '#099268' : form.status === 'Open' ? '#3b82f6' : form.status === 'Converted' ? '#10b981' : form.status === 'Do Not Contact' ? '#ef4444' : '#f59e0b' }} />
                  {form.status || "Lead"}
                  <ChevronDown size={16} color="#94a3b8" />
                </button>
                {showStatusDropdown && (
                  <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', zIndex: 50, minWidth: '160px', padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {STATUS_OPTIONS.map((statusOption) => (
                      <div
                        key={statusOption}
                        onClick={() => {
                          handleChange('status', statusOption);
                          setShowStatusDropdown(false);
                        }}
                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', background: form.status === statusOption ? '#f1f5f9' : 'transparent', color: '#1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { if (form.status !== statusOption) e.currentTarget.style.background = '#f8fafc'; }}
                        onMouseLeave={(e) => { if (form.status !== statusOption) e.currentTarget.style.background = 'transparent'; }}
                      >
                        {statusOption}
                        {form.status === statusOption && <CheckCircle size={14} color="#3b82f6" />}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Multipurpose Save/Create Button */}
              {isDirty ? (
                <button className="save-btn" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
              ) : (
                <div className="create-dropdown-container" style={{ position: 'relative' }}>
                  <button
                    className="save-btn"
                    onClick={() => setShowCreateDropdown(!showCreateDropdown)}
                  >
                    Create <ChevronDown size={16} style={{ marginLeft: '4px' }} />
                  </button>
                  {showCreateDropdown && (
                    <div style={{
                      position: 'absolute', top: '100%', right: 0, background: 'white',
                      border: '1px solid #e2e8f0', borderRadius: '10px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      zIndex: 999,
                      minWidth: '200px', padding: '8px 0', marginTop: '6px'
                    }}>
                      {/* Opportunity */}
                      <div
                        onClick={() => {
                          setShowCreateDropdown(false);
                          handleConvertToOpportunity();
                        }}
                        style={{ padding: '10px 18px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                        onMouseLeave={e => e.currentTarget.style.background = 'white'}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        Opportunity
                      </div>

                      {/* Customer */}
                      <div
                        onClick={() => {
                          window.history.pushState({ modal: 'customer' }, '');
                          setShowCreateDropdown(false);
                          setShowCreateCustomerModal(true);
                        }}
                        style={{ padding: '10px 18px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                        onMouseLeave={e => e.currentTarget.style.background = 'white'}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                        Customer
                      </div>

                      {/* Quotation */}
                      <div
                        onClick={() => {
                          setShowCreateDropdown(false);
                          const quotationData = {
                            lead_id: id,
                            party: form?.organizationName || fullName || form?.firstName,
                            customer_name: form?.organizationName || fullName || form?.firstName,
                            company: form?.organizationName || form?.company,
                            email: form?.email,
                            phone: form?.phone || form?.mobileNo,
                            mobile: form?.mobileNo,
                            address: form?.addressLine1 ?
                              `${form.addressLine1}${form.city ? ', ' + form.city : ''}${form.stateProvince ? ', ' + form.stateProvince : ''}` :
                              '',
                            address_line_1: form?.addressLine1 || '',
                            address_line_2: form?.addressLine2 || '',
                            city: form?.city || '',
                            state: form?.stateProvince || '',
                            country: form?.country || '',
                            postal_code: form?.postalCode || '',
                            currency: form?.currency || 'USD',
                            source: form?.source || '',
                            sales_person: form?.leadOwner || '',
                            territory: form?.territory || '',
                            industry: form?.industry || '',
                            website: form?.website || '',
                            notes: form?.notes || '',
                            addresses: (form?.addressLine1 || form?.addressLine2 || form?.city || form?.country) ? [{
                              id: "temp_lead_address",
                              address_id: "temp_lead_address",
                              address_title: (form?.organizationName || fullName || form?.firstName || '') + " - Address",
                              address_type: form?.addressType || "Billing",
                              address_line1: form?.addressLine1 || "",
                              address_line2: form?.addressLine2 || "",
                              city: form?.city || "",
                              state: form?.stateProvince || "",
                              country: form?.country || "India",
                              postal_code: form?.postalCode || "",
                              is_primary_address: true,
                              is_billing_address: true,
                              is_shipping_address: false
                            }] : []
                          };
                          sessionStorage.setItem('quotationPrefillData', JSON.stringify(quotationData));
                          saveCurrentState();
                          sessionStorage.removeItem('quotationCreateFormState');
                          navigate(`/quotations/new?lead_id=${id}`);
                        }}
                        style={{ padding: '10px 18px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                        onMouseLeave={e => e.currentTarget.style.background = 'white'}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                          <polyline points="10 9 9 9 8 9" />
                        </svg>
                        Quotation
                      </div>
                    </div>
                  )}
                </div>
              )}



              {/* Action Button with Three Dots Menu */}
              <div className="action-dropdown-container" style={{ position: 'relative' }}>
                <button className="tb-btn-icon" onClick={() => setShowActionDropdown(!showActionDropdown)}>
                  <MoreVertical />
                </button>
                {showActionDropdown && (
                  <div style={{
                    position: 'absolute', top: '100%', right: 0, background: 'white',
                    border: '1px solid #e2e8f0', borderRadius: '10px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 100,
                    minWidth: '160px', padding: '8px 0', marginTop: '6px'
                  }}>
                    {/* Customize Form */}
                    <div
                      onClick={() => {
                        setShowCustomizeModal(true);
                        setShowActionDropdown(false);
                      }}
                      style={{
                        padding: '10px 18px', cursor: 'pointer', fontSize: '14px',
                        display: 'flex', alignItems: 'center', gap: '10px', transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2zm10-10V7a4 4 0 0 0-8 0v4h8z" />
                      </svg>
                      Customize Form
                    </div>

                    {/* Duplicate */}
                    <div
                      onClick={() => {
                        setShowActionDropdown(false);
                        const duplicateData = { ...form, id: null, series: null, created_at: null, updated_at: null };
                        navigate('/lead/new', { state: { initialData: duplicateData, isEditing: false } });
                      }}
                      style={{
                        padding: '10px 18px', cursor: 'pointer', fontSize: '14px',
                        display: 'flex', alignItems: 'center', gap: '10px', transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                      </svg>
                      Duplicate
                    </div>

                    {/* Print */}
                    <div
                      onClick={() => {
                        window.print();
                        setShowActionDropdown(false);
                      }}
                      style={{
                        padding: '10px 18px', cursor: 'pointer', fontSize: '14px',
                        display: 'flex', alignItems: 'center', gap: '10px', transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}
                    >
                      <Printer size={16} />
                      Print
                    </div>

                    {/* Divider */}
                    <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />

                    {/* Delete */}
                    <div
                      onClick={async () => {
                        setShowActionDropdown(false);
                        if (window.confirm(`Are you sure you want to delete this lead?`)) {
                          try {
                            const token = localStorage.getItem('access_token');
                            let url = `${API_BASE_URL}/leads/${id}`;
                            if (companySchema) {
                              url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
                            }
                            const response = await fetch(url, {
                              method: 'DELETE',
                              headers: { 'Authorization': `Bearer ${token}` }
                            });
                            if (response.ok) {
                              alert('Lead deleted successfully');
                              navigate('/leadlist');
                            } else {
                              const error = await response.json();
                              alert(error.detail || "Failed to delete lead");
                            }
                          } catch (error) {
                            console.error("Delete error:", error);
                            alert("Network error. Please try again.");
                          }
                        }
                      }}
                      style={{
                        padding: '10px 18px', cursor: 'pointer', fontSize: '14px',
                        color: '#ef4444', display: 'flex', alignItems: 'center',
                        gap: '10px', transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                      Delete
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>

        {/* G——G—— body G——G—— */}
        {/* Lead Details Summary Row */}
        <div style={{ padding: '0px 32px 0px 32px', background: '#fff' }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', background: '#fff',
            padding: '12px 24px', borderRadius: '16px', border: '1px solid #e2e8f0',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>LEAD ID</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{form?.series || (id !== 'new' ? id : 'LD-NEW')}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>VALUE</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                {form.estimatedValue ? new Intl.NumberFormat('en-US', { style: 'currency', currency: form.currency || 'USD', maximumFractionDigits: 0 }).format(form.estimatedValue).replace('—', '— ') : '-'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>SOURCE</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{form.source || '-'}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative' }} ref={assignedToDropdownRef}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>ASSIGNED TO</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => setShowAddToDoModal(true)}>
                <User size={14} color="#64748b" /> {form.assigned_to ? form.assigned_to.split('@')[0] : '-'}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative' }} ref={tagsDropdownRef}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>TAGS</span>
              <div
                style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', minHeight: '24px' }}
              >
                {tags && tags.length > 0 ? tags.map(tag => (
                  <span key={tag.id} style={{ padding: '4px 12px', background: '#eff6ff', color: '#1e3a8a', borderRadius: '16px', fontSize: '12px', fontWeight: 600 }}>
                    {tag.tag_name || tag.name}
                  </span>
                )) : (
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>-</span>
                )}
              </div>

            </div>
          </div>
        </div>


        <div className="body-wrap">
          <button
            className="sidebar-toggle-btn"
            style={{ top: '20px', left: leftSidebarCollapsed ? '60px' : '308px', zIndex: 10, border: '1px solid #cbd5e1', background: '#fff' }}
            onClick={() => setLeftSidebarCollapsed(p => !p)}
          >
            <ArrowLeft size={14} style={{ transform: leftSidebarCollapsed ? 'rotate(180deg)' : 'none' }} />
          </button>

          {/* -- Left Sidebar (Pipeline & Activity) -- */}
          <div
            className={`left-panel ${leftSidebarCollapsed ? 'collapsed' : ''}`}
            style={{
              width: leftSidebarCollapsed ? '72px' : '320px',
              background: '#f8fafc',
              padding: leftSidebarCollapsed ? '24px 12px' : '24px',
              flexShrink: 0,
              overflowY: 'auto',
              borderRight: '1px solid #e2e8f0',
              transition: 'all 0.3s ease'
            }}
          >

            {/* Vertical Sub-Tabs */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: leftSidebarCollapsed ? '16px 8px' : '16px 12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {!leftSidebarCollapsed && (
                <div style={{ padding: '0 12px 12px 12px', marginBottom: '4px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', color: '#1e293b', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <Grid size={16} /> DETAILS
                </div>
              )}
              <button
                type="button"
                onClick={() => { setActiveTab('Details'); setActiveTopTab('overview'); }}
                style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'overview' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'overview' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'overview' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                <LayoutDashboard size={16} /> {!leftSidebarCollapsed && <span>Overview</span>}
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('Details'); setActiveTopTab('organization'); }}
                style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'organization' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'organization' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'organization' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                <Briefcase size={16} /> {!leftSidebarCollapsed && <span>Organization Info</span>}
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('Details'); setActiveTopTab('additional'); }}
                style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'additional' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'additional' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'additional' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                <Info size={16} /> {!leftSidebarCollapsed && <span>Additional Info</span>}
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('Details'); setActiveTopTab('team'); }}
                style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'team' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'team' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'team' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                <Users size={16} /> {!leftSidebarCollapsed && <span>Team</span>}
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('Details'); setActiveTopTab('email'); }}
                style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'email' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'email' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'email' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                <Mail size={16} /> {!leftSidebarCollapsed && <span>Email</span>}
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('Details'); setActiveTopTab('documents'); }}
                style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'documents' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'documents' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'documents' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                <FileText size={16} /> {!leftSidebarCollapsed && <span>Documents</span>}
              </button>

              {/* Connections in left sidebar */}
              <div style={{ position: 'relative' }} ref={connectionsDropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('Details');
                    setActiveTopTab('connections');
                    setShowConnectionsDropdown(!showConnectionsDropdown);
                  }}
                  style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: activeTopTab === 'connections' ? '#f1f5f9' : 'transparent', color: activeTopTab === 'connections' ? '#0f172a' : '#64748b', fontWeight: activeTopTab === 'connections' ? 600 : 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  <Link size={16} />
                  {!leftSidebarCollapsed && <span>Connections</span>}
                </button>
                {showConnectionsDropdown && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0,
                    background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px',
                    marginTop: '8px', padding: '8px', width: '220px', zIndex: 50,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    display: 'flex', flexDirection: 'column', gap: '6px'
                  }}>
                    {[
                      { label: 'Opportunity', count: opportunityCount, onOpen: () => navigate(`/opportunity?lead_id=${id}`), onAdd: () => handleConvertToOpportunity() },
                      { label: 'Quotation', count: quotationCount, onOpen: () => navigate(`/quotations?lead_id=${id}`), onAdd: () => { sessionStorage.removeItem('quotationCreateFormState'); navigate(`/quotations/new?lead_id=${id}`); } },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div
                          onClick={() => {
                            setShowConnectionsDropdown(false);
                            sessionStorage.setItem('returnToLeadScreen', 'true');
                            sessionStorage.setItem('activeTab', 'Details');
                            sessionStorage.setItem('leadFormData', JSON.stringify(form));
                            sessionStorage.setItem('leadId', id);
                            item.onOpen();
                          }}
                          style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '8px 12px', background: '#f8fafc', borderRadius: '8px',
                            cursor: 'pointer', fontSize: '13px', fontWeight: 500, color: '#1e293b',
                            transition: 'background 0.15s'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'}
                          onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}
                        >
                          <span>{item.label}</span>
                          <span style={{
                            fontSize: '11px', fontWeight: 700, color: '#4361ee',
                            background: '#e0e7ff', padding: '2px 8px', borderRadius: '12px'
                          }}>
                            {item.count || 0}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowConnectionsDropdown(false);
                            item.onAdd();
                          }}
                          style={{
                            background: '#f1f3f5', border: 'none', borderRadius: '6px',
                            width: '30px', height: '30px', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', cursor: 'pointer', color: '#495057', flexShrink: 0
                          }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Call log in left sidebar */}
              <button
                type="button"
                style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px', padding: leftSidebarCollapsed ? '10px 0' : '6px 16px', borderRadius: '8px', border: 'none', background: 'transparent', color: '#64748b', fontWeight: 500, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                <Phone size={16} />
                {!leftSidebarCollapsed && <span>Call log</span>}
              </button>
            </div>

            {(() => {
              const pipelineIndex = ['Converted'].includes(form.status) ? 4 :
                ['Quotation', 'Interested'].includes(form.status) ? 3 :
                  ['Opportunity'].includes(form.status) ? 2 :
                    ['Open', 'Replied'].includes(form.status) ? 1 : 0;
              const stages = [
                'Lead captured',
                'First contact',
                'Qualification call',
                'Proposal sent',
                'Contract signed'
              ];

              return (
                <div style={{ background: '#fff', borderRadius: '12px', padding: leftSidebarCollapsed ? '20px 0' : '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: leftSidebarCollapsed ? '0' : '8px', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px' }}>
                    <GitBranch size={18} />
                    {!leftSidebarCollapsed && <span>Pipeline</span>}
                  </h3>
                  {!leftSidebarCollapsed && <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '16px' }}>Move this lead forward</p>}

                  {!leftSidebarCollapsed && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {stages.map((stage, idx) => {
                        const isCompleted = idx < pipelineIndex;
                        const isCurrent = idx === pipelineIndex;

                        return (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: isCompleted || isCurrent ? '#099268' : '#94a3b8', width: '100%' }}>
                            {isCompleted ? (
                              <CheckCircle size={16} />
                            ) : isCurrent ? (
                              <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid #099268', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#099268' }}></div>
                              </div>
                            ) : (
                              <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid #cbd5e1' }}></div>
                            )}
                            <span style={{ fontWeight: isCurrent ? 600 : 500, fontSize: '14px', color: isCurrent ? '#1e293b' : 'inherit' }}>{stage}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            <div style={{ background: '#fff', borderRadius: '12px', padding: leftSidebarCollapsed ? '20px 0' : '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: leftSidebarCollapsed ? '0' : '16px', display: 'flex', alignItems: 'center', justifyContent: leftSidebarCollapsed ? 'center' : 'flex-start', gap: '8px' }}>
                <History size={18} />
                {!leftSidebarCollapsed && <span>Recent activity</span>}
              </h3>

              {!leftSidebarCollapsed && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
                  {activities.length > 0 ? activities.map((act, i) => {
                    const initial = act.user_email ? act.user_email[0].toUpperCase() : 'U';
                    const name = act.user_email === currentUserEmail ? 'You' : (act.user_email?.split('@')[0] || 'User');

                    let actionText = 'performed an action';
                    if (act.action === 'CREATE') actionText = 'created this lead';
                    else if (act.action === 'UPDATE') {
                      if (act.details && act.details !== 'details') {
                        actionText = `updated ${act.details}`;
                      } else if (act.description && act.description !== 'last edited this' && act.description !== 'updated lead information') {
                        actionText = act.description;
                      } else {
                        actionText = 'updated the lead details';
                      }
                    }
                    else if (act.action === 'NOTE_ADDED') actionText = 'added a note';
                    else if (act.action === 'EMAIL_SENT') actionText = 'sent an email';
                    else if (act.action === 'CALL_LOGGED') actionText = 'logged a call';
                    else if (act.action === 'STATUS_CHANGED') actionText = `updated status to ${act.details || act.description || 'New Status'}`;
                    else if (act.action === 'DOCUMENT_UPLOAD') actionText = `uploaded a document: ${act.description || act.details || ''}`;

                    return (
                      <div key={i} style={{ display: 'flex', gap: '12px', width: '100%' }}>
                        <div style={{ width: '28px', height: '28px', flexShrink: 0, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                          {initial}
                        </div>
                        <div>
                          <div style={{ fontSize: '13px', color: '#1e293b' }}>
                            <strong style={{ fontWeight: 600 }}>{name}</strong> {actionText}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                            {new Date(act.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  }) : (
                    <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                      No recent activity found.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="right-area">

            {/* Horizontal Tabs Section */}
            <div style={{
              display: 'flex',
              padding: '16px 40px 0',
              gap: '24px',
              borderBottom: '1px solid var(--border-color)',
              background: '#fff'
            }}>
              {SECTIONS.map(s => (
                <button
                  key={s}
                  onClick={() => setActiveTab(s)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 0', background: 'transparent',
                    border: 'none', borderBottom: activeTab === s ? '2px solid #099268' : '2px solid transparent',
                    fontSize: '14px', fontWeight: activeTab === s ? '600' : '500',
                    color: activeTab === s ? '#099268' : '#64748b',
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}
                >
                  {s === 'Details' && <FileText size={16} />}
                  {s === 'Activities' && <Clock size={16} />}
                  {s === 'Notes' && <MessageSquare size={16} />}
                  {s === 'Connections' && <Share2 size={16} />}
                  {s === 'Notes' ? 'Notes & Tags' : s}
                </button>
              ))}
            </div>

            {/* Customize Form Button (moved inside right area for Details tab) */}
            {activeTab === 'Details' && (
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                padding: '16px 40px 0 40px',
                marginBottom: '8px'
              }}>
                {/* Uncomment to enable customize mode */}
                {/* 
        <button
          type="button"
          onClick={() => setIsCustomizeMode(!isCustomizeMode)}
          style={{
            padding: "8px 16px",
            borderRadius: "8px",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            background: isCustomizeMode ? "#099268" : "#ebfbee",
            color: isCustomizeMode ? "#ffffff" : "#099268",
            border: "1.5px solid",
            borderColor: isCustomizeMode ? "#099268" : "#d3f9d8",
            transition: "all 0.2s",
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }}
        >
          <span><Settings size={14} /></span>
          {isCustomizeMode ? "Exit Customise Mode" : "Customise Form"}
        </button>
        {isCustomizeMode && (
          <button
            type="button"
            onClick={async () => {
              if (window.confirm("Are you sure you want to reset the form layout to default? This will clear custom ordering and layout changes (but won't delete custom fields).")) {
                await saveCustomLayout(INITIAL_LAYOUT);
              }
            }}
            style={{
              marginLeft: "8px",
              padding: "8px 16px",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              background: "#f1f3f5",
              color: "#495057",
              border: "1px solid #dee2e6",
              transition: "all 0.2s"
            }}
          >
            Reset Default Layout
          </button>
        )}
        */}
              </div>
            )}

            {activeTab === 'Details' && form && (
              renderViewDetails()  // Remove viewMode conditional, just render this
            )}

            {activeTab === 'Activities' && (
              <div style={{ padding: '32px' }}>

                {/* Top Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginBottom: '24px' }}>
                  <button
                    onClick={() => {
                      window.history.pushState({ modal: 'newTask' }, '');
                      setShowNewTaskModal(true);
                    }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '8px 18px', border: '1px solid #e2e6ea', borderRadius: '8px',
                      background: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
                      color: '#374151', fontFamily: 'inherit'
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    New Task
                  </button>
                  <button
                    onClick={() => {
                      window.history.pushState({ modal: 'newEvent' }, '');
                      setShowNewEventModal(true);
                    }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '8px 18px', border: '1px solid #e2e6ea', borderRadius: '8px',
                      background: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
                      color: '#374151', fontFamily: 'inherit'
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                    </svg>
                    New Event
                  </button>
                </div>

                {/* Open Tasks & Open Events - Two Column Grid */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr',
                  background: 'white', borderRadius: '12px',
                  border: '1px solid #e2e6ea', marginBottom: '24px', overflow: 'hidden'
                }}>
                  {/* Left Column: Open Tasks */}
                  <div style={{ padding: '24px 28px', borderRight: '1px solid #e2e6ea' }}>
                    <div style={{
                      fontSize: '16px', fontWeight: 600, color: '#111827',
                      marginBottom: '20px', display: 'flex',
                      alignItems: 'center', justifyContent: 'space-between'
                    }}>
                      <span>Open Tasks ({tasks.filter(t => t.status !== 'Completed').length})</span>
                      <button
                        onClick={() => {
                          window.history.pushState({ modal: 'newTask' }, '');
                          setShowNewTaskModal(true);
                        }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          padding: '6px 14px', background: '#f3f4f6', border: 'none',
                          borderRadius: '6px', fontSize: '13px', fontWeight: 500,
                          cursor: 'pointer', color: '#374151', fontFamily: 'inherit'
                        }}
                      >
                        <Plus /> New Task
                      </button>
                    </div>

                    {tasksLoading ? (
                      <div style={{ textAlign: 'center', padding: '48px', color: '#9ca3af' }}>Loading tasks...</div>
                    ) : tasks.filter(t => t.status !== 'Completed').length === 0 ? (
                      <div style={{
                        color: '#9ca3af', fontSize: '15px', textAlign: 'center',
                        padding: '48px 24px', background: '#fafbfc',
                        borderRadius: '12px', border: '1px dashed #e2e6ea'
                      }}>
                        No open tasks
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {tasks.filter(t => t.status !== 'Completed').map((task) => (
                          <div key={task.id} style={{
                            padding: '18px 20px', background: '#ffffff',
                            borderRadius: '12px', fontSize: '15px',
                            color: '#1f2937', transition: 'all 0.2s',
                            border: '1px solid #e9ecef', boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 600, fontSize: '16px', color: '#111827', flex: 1, paddingRight: '12px' }}>
                                {task.title}
                              </span>
                              <button
                                onClick={async () => { if (window.confirm(`Delete task "${task.title}"?`)) await deleteTask(task.id); }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', opacity: 0.5 }}
                              >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 4V3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1" />
                                </svg>
                              </button>
                            </div>
                            <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#6b7280' }}>
                              {task.due_date && <span>Due: <strong>{formatDateTime(task.due_date)}</strong></span>}
                              {task.assigned_to && <span>For: <strong>{task.assigned_to}</strong></span>}
                            </div>
                            {task.attachments && (
                              <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                {task.attachments.split(',').filter(Boolean).map((file, idx) => (
                                  <div key={idx} style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    fontSize: '12px', color: '#4361ee', background: '#f0f4ff',
                                    padding: '4px 10px', borderRadius: '6px', width: 'fit-content'
                                  }}>
                                    <Paperclip size={12} />
                                    {file}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {/* Right Column: Open Events */}
                  <div style={{ padding: '32px' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      marginBottom: '24px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontFamily: 'Sora', fontSize: '20px', fontWeight: 800, color: '#1e293b', margin: 0 }}>
                          Schedule
                        </h3>
                        {(() => {
                          const displayEmail = gcalStatus.gcal_email || currentUserEmail || localStorage.getItem("user_email");
                          console.log("[LeadScreen Render] gcalStatus:", gcalStatus, "is_connected:", gcalStatus.is_connected);

                          if (gcalStatus.is_connected) {
                            return (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <div
                                  style={{
                                    display: 'flex', alignItems: 'center', gap: '10px',
                                    padding: '8px 14px', background: '#f0fdf4', border: '1px solid #dcfce7',
                                    borderRadius: '12px', fontSize: '12px', color: '#166534'
                                  }}
                                >
                                  <img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg" alt="" width="16" />
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#15803d' }}>Connected Account</div>
                                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#166534' }}>{displayEmail}</div>
                                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#16a34a', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                      ? Connected
                                    </div>
                                  </div>
                                </div>
                                <button
                                  onClick={() => fetchEvents()}
                                  title="Refresh events"
                                  style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    padding: '8px 12px', background: '#f0fdf4', border: '1px solid #dcfce7',
                                    borderRadius: '10px', cursor: 'pointer', color: '#166534'
                                  }}
                                >
                                  <RefreshCw size={14} className={eventsLoading ? 'animate-spin' : ''} />
                                </button>
                              </div>
                            );
                          }

                          return (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                              <button
                                onClick={() => googleLogin()}
                                style={{
                                  display: 'flex', alignItems: 'center', gap: '8px',
                                  padding: '6px 14px', background: 'white', border: '1px solid #e2e8f0',
                                  borderRadius: '10px', fontSize: '12px', fontWeight: 700,
                                  cursor: 'pointer', color: '#374151', transition: 'all 0.2s',
                                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                }}
                              >
                                <img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg" alt="" width="14" />
                                Sync Google
                              </button>
                            </div>
                          );
                        })()}
                      </div>
                      <button
                        onClick={() => { window.history.pushState({ modal: 'newEvent' }, ''); setShowNewEventModal(true); }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          padding: '8px 16px', background: '#f1f5f9', border: 'none',
                          borderRadius: '12px', fontSize: '13px', fontWeight: 700,
                          cursor: 'pointer', color: '#475569'
                        }}
                      >
                        <Plus size={16} /> New Event
                      </button>
                    </div>

                    {(() => {
                      if (eventsLoading) return <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading...</div>;

                      if (events.length === 0) {
                        return (
                          <div style={{ textAlign: 'center', padding: '40px 24px', background: '#fdfdfe', borderRadius: '24px', border: '2px dashed #e2e8f0' }}>
                            <p style={{ color: '#64748b', fontSize: '14px', fontWeight: 600 }}>No events scheduled</p>
                          </div>
                        );
                      }

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {events.sort((a, b) => new Date(a.date) - new Date(b.date)).map((event, idx) => {
                            const dateObj = new Date(event.date);
                            const hLink = event.description?.match(/https:\/\/meet\.google\.com\/[a-z0-9-]+/)?.[0];

                            return (
                              <div key={idx} style={{
                                padding: '16px', background: 'white',
                                borderRadius: '16px', border: '1px solid #f1f5f9',
                                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)',
                                position: 'relative'
                              }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                  <span style={{
                                    padding: '3px 8px', fontSize: '9px', fontWeight: 800, borderRadius: '6px',
                                    background: '#eef2ff', color: '#4338ca',
                                    textTransform: 'uppercase'
                                  }}>
                                    {event.category || 'CRM'}
                                  </span>
                                  <button onClick={(e) => { e.stopPropagation(); deleteEvent(event); }}
                                    title="Delete event"
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /></svg>
                                  </button>
                                </div>
                                <h5 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', margin: '0 0 4px 0' }}>{event.summary || event.title}</h5>
                                <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 12px 0' }}>{dateObj.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                                {hLink && (
                                  <a href={hLink} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: '#6366f1', color: 'white', borderRadius: '8px', fontSize: '11px', fontWeight: 700, textDecoration: 'none' }}>
                                    <Video size={12} /> Join Meet
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}

                  </div>
                </div>

                {/* All Activities Section */}
                <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e6ea', overflow: 'hidden' }}>
                  <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f3f5' }}>
                    <span style={{ fontSize: '15px', fontWeight: 600, color: '#111827' }}>All Activities</span>
                  </div>

                  {/* Activity row header */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 24px', borderBottom: '1px solid #f1f3f5'
                  }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>Activity</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      {/* Toggle */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#6b7280' }}>
                        Show all activity
                        <div
                          onClick={() => setShowAllActivity(prev => !prev)}
                          style={{
                            width: '40px', height: '22px', borderRadius: '11px', cursor: 'pointer',
                            background: showAllActivity ? '#111827' : '#d1d5db',
                            position: 'relative', transition: 'background 0.2s'
                          }}
                        >
                          <div style={{
                            position: 'absolute', top: '3px',
                            left: showAllActivity ? '21px' : '3px',
                            width: '16px', height: '16px', borderRadius: '50%',
                            background: 'white', transition: 'left 0.2s'
                          }} />
                        </div>
                      </div>
                      {/* New Email */}
                      <button
                        onClick={() => setShowNewEmailBox(prev => !prev)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          padding: '6px 14px', border: '1px solid #e2e6ea', borderRadius: '7px',
                          background: 'white', fontSize: '13px', fontWeight: 500,
                          cursor: 'pointer', color: '#374151', fontFamily: 'inherit'
                        }}
                      >
                        + New Email
                      </button>
                    </div>
                  </div>

                  {/* New Email Box */}
                  {showNewEmailBox && (
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f3f5', background: '#f9fafb' }}>
                      <input
                        type="text" placeholder="Subject"
                        style={{
                          width: '100%', marginBottom: '10px', padding: '8px 12px',
                          border: '1.5px solid #e2e6ea', borderRadius: '8px',
                          fontSize: '14px', fontFamily: 'inherit', outline: 'none'
                        }}
                      />
                      <textarea
                        placeholder="Write your email..."
                        rows={4}
                        style={{
                          width: '100%', padding: '8px 12px', border: '1.5px solid #e2e6ea',
                          borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit',
                          outline: 'none', resize: 'vertical'
                        }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                        <button onClick={() => setShowNewEmailBox(false)}
                          style={{ padding: '7px 18px', borderRadius: '7px', border: '1px solid #e2e6ea', background: 'white', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px' }}>
                          Cancel
                        </button>
                        <button
                          style={{ padding: '7px 18px', borderRadius: '7px', border: 'none', background: '#111827', color: 'white', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', fontWeight: 600 }}>
                          Send
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Activity Log - From Database */}
                  <div style={{ padding: '16px 24px' }}>
                    {activitiesLoading ? (
                      <div style={{ color: '#9ca3af', fontSize: '14px', padding: '12px 0' }}>
                        Loading activities...
                      </div>
                    ) : activities.length > 0 ? (
                      (() => {
                        const activitiesToShow = showAllActivity ? activities : activities.slice(0, 5);

                        return activitiesToShow.map((activity, i) => {
                          const userDisplayName = activity.user_email === currentUserEmail ? 'You' : activity.user_email;

                          let displayDescription = '';
                          switch (activity.action) {
                            case 'CREATE':
                              displayDescription = 'created this lead';
                              break;
                            case 'UPDATE':
                              if (activity.description && activity.description !== 'last edited this' && activity.description !== 'updated lead information') {
                                displayDescription = activity.description;
                              } else {
                                displayDescription = 'updated lead information';
                              }
                              break;
                            case 'TASK':
                              displayDescription = 'added a task';
                              break;
                            case 'TASK_DELETE':
                              displayDescription = 'deleted a task';
                              break;
                            case 'EVENT':
                              displayDescription = 'added an event';
                              break;
                            case 'EVENT_DELETE':
                              displayDescription = 'deleted an event';
                              break;
                            case 'NOTE':
                              displayDescription = 'added a note';
                              break;
                            case 'NOTE_EDIT':
                              displayDescription = 'edited a note';
                              break;
                            case 'NOTE_DELETE':
                              displayDescription = 'deleted a note';
                              break;
                            case 'DOCUMENT_UPLOAD':
                              displayDescription = `uploaded a document: ${activity.description || activity.details || ''}`;
                              break;
                            default:
                              displayDescription = activity.description || 'made a change';
                          }

                          return (
                            <div key={activity.id || i} style={{
                              display: 'flex', alignItems: 'flex-start', gap: '12px',
                              padding: '10px 0',
                              borderBottom: i < activitiesToShow.length - 1 ? '1px solid #f1f3f5' : 'none'
                            }}>
                              <div style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: '#099268',
                                marginTop: '6px',
                                flexShrink: 0
                              }} />
                              <div style={{ fontSize: '14px', color: '#374151', flex: 1 }}>
                                <span style={{ fontWeight: 500 }}>
                                  {userDisplayName}
                                </span>
                                {' '}
                                <span style={{ color: '#6b7280' }}>
                                  {displayDescription}
                                </span>
                                <span style={{ color: '#9ca3af', marginLeft: '8px', fontSize: '12px' }}>
                                   {timeAgo(activity.created_at)}
                                </span>
                              </div>
                            </div>
                          );
                        });
                      })()
                    ) : (
                      <div style={{ color: '#9ca3af', fontSize: '14px', padding: '12px 0' }}>
                        No activity to show
                      </div>
                    )}
                  </div>
                </div>

                {/* New Task Modal */}
                {showNewTaskModal && (
                  <NewTaskModal
                    onClose={() => setShowNewTaskModal(false)}
                    onSubmit={async (task) => {
                      const success = await createTask(task);
                      if (success) {
                        setShowNewTaskModal(false);
                      }
                    }}
                    users={users}
                    onRefreshUsers={fetchUsers}
                    usersLoading={usersLoading}
                    timezone="Asia/Kolkata"
                    leadId={id}
                    onUploadSuccess={() => { fetchAttachments(); fetchActivities(); }}
                  />
                )}

                {showNewEventModal && (
                  <NewEventModal
                    onClose={() => setShowNewEventModal(false)}
                    onSubmit={async (event) => {
                      const success = await createEvent(event);
                      if (success) {
                        setShowNewEventModal(false);
                      }
                    }}
                    users={users}
                    onRefreshUsers={fetchUsers}
                    usersLoading={usersLoading}
                    timezone="Asia/Kolkata"
                    leadId={id}
                    onUploadSuccess={() => { fetchAttachments(); fetchActivities(); }}
                  />
                )}
              </div>
            )}

            {activeTab === 'Notes' && (
              <div style={{ padding: '20px', background: '#f8fafc', minHeight: '100%', width: '100%' }}>

                {/* Tags Section in Notes */}
                <div style={{ marginBottom: '20px', background: '#fff', borderRadius: '8px', border: '1px solid #e2e6ea', position: 'relative', overflow: 'visible' }} ref={notesTagsDropdownRef}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderBottom: '1px solid #e2e6ea', width: '100%' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                        <line x1="7" y1="7" x2="7.01" y2="7" />
                      </svg>
                      Tags
                    </span>
                    <div style={{ position: 'relative' }}>
                      <button
                        onClick={() => setShowTagsDropdown(!showTagsDropdown)}
                        style={{ background: 'none', border: 'none', color: '#4361ee', cursor: 'pointer', fontSize: '13px', fontWeight: 500 }}
                      >
                        + Add Tags
                      </button>

                      {showTagsDropdown && (
                        <div style={{
                          position: 'absolute', top: '100%', right: 0, width: '280px', zIndex: 150,
                          background: '#fff', border: '1.5px solid #dee2e6', borderRadius: '12px',
                          marginTop: '8px', padding: '16px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
                        }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b', marginBottom: '12px' }}>Tags</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                            {tags.length > 0 ? (
                              tags.map(tag => (
                                <div
                                  key={tag.id}
                                  style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                    padding: '4px 10px', background: '#f1f5f9', borderRadius: '16px',
                                    fontSize: '12px', fontWeight: 500, color: '#334155'
                                  }}
                                >
                                  {tag.tag_name || tag.name}
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleRemoveTag(tag.id); }}
                                    style={{
                                      background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                                      display: 'flex', alignItems: 'center', color: '#94a3b8'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                                    onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
                                  >
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                      <line x1="18" y1="6" x2="6" y2="18" />
                                      <line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                  </button>
                                </div>
                              ))
                            ) : (
                              <div style={{ fontSize: '12px', color: '#94a3b8', width: '100%', textAlign: 'center', padding: '8px 0' }}>
                                No tags added yet
                              </div>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                              type="text"
                              value={newTagInput}
                              onChange={(e) => setNewTagInput(e.target.value)}
                              onKeyDown={(e) => { if (e.key === 'Enter') handleAddTag(); }}
                              placeholder="Add a tag..."
                              style={{
                                flex: 1, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '8px',
                                fontSize: '13px', outline: 'none'
                              }}
                              onFocus={(e) => e.target.style.borderColor = '#4361ee'}
                              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                            />
                            <button
                              onClick={handleAddTag}
                              style={{
                                padding: '8px 12px', background: '#099268', color: '#fff', border: 'none',
                                borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer'
                              }}
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>


                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', minHeight: '28px', alignItems: 'center' }}>
                    {tags && tags.length > 0 ? tags.map(tag => (
                      <span key={tag.id} style={{ padding: '4px 12px', background: '#eff6ff', color: '#1e3a8a', borderRadius: '16px', fontSize: '12px', fontWeight: 600 }}>
                        {tag.tag_name || tag.name}
                      </span>
                    )) : (
                      <span style={{ fontSize: '13px', color: '#94a3b8' }}>No tags added yet. Click Add Tags to add one.</span>
                    )}
                  </div>
                </div>

                {/* Notes Section Container */}
                <div style={{
                  width: '100%',
                  border: '1px solid #e2e6ea',
                  borderRadius: '8px',
                  background: '#fff',
                  overflow: 'hidden'
                }}>
                  {/* Notes Header & New Note Button */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid #e2e6ea', width: '100%' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                      Notes
                    </span>
                    {!isAddingNote && notes.length > 0 && (
                      <button
                        onClick={() => { setShowAddNoteModal(true); setEditingNoteId(null); }}
                        style={{
                          background: 'none', border: 'none', color: '#4361ee',
                          cursor: 'pointer', fontSize: '13px',
                          display: 'flex', alignItems: 'center', gap: '6px',
                          fontWeight: '500'
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <line x1="12" y1="5" x2="12" y2="19" />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        New Note
                      </button>
                    )}
                  </div>

                  {/* When there are NO notes - Show clickable empty state */}
                  {notes.length === 0 && !isAddingNote && (
                    <div
                      onClick={() => { setShowAddNoteModal(true); setEditingNoteId(null); }}
                      style={{
                        padding: '60px 24px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#9ca3af',
                        fontSize: '14px',
                        minHeight: '200px',
                        transition: 'all 0.2s',
                        background: '#fff'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafbfc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}
                    >
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ marginBottom: '8px' }}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                        </div>
                        <span>No notes yet. Click here to start.</span>
                      </div>
                    </div>
                  )}

                  {/* When adding/editing a note - Show editor */}
                  {isAddingNote && (
                    <div style={{
                      padding: '24px',
                      background: '#fafbfc'
                    }}>
                      <textarea
                        autoFocus
                        className="note-textarea"
                        placeholder="Type your note here..."
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        style={{
                          width: '100%',
                          border: '1px solid #e2e6ea',
                          borderRadius: '8px',
                          padding: '12px 16px',
                          minHeight: '120px',
                          fontSize: '15px',
                          lineHeight: '1.6',
                          color: '#1a1a1a',
                          resize: 'vertical',
                          fontFamily: 'inherit',
                          outline: 'none'
                        }}
                        onFocus={e => e.target.style.borderColor = '#099268'}
                        onBlur={e => e.target.style.borderColor = '#e2e6ea'}
                      />
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '12px' }}>
                        <button
                          className="tb-btn"
                          style={{ padding: '8px 20px', fontSize: '13px' }}
                          onClick={() => { setIsAddingNote(false); setEditingNoteId(null); setNoteInput(""); }}>
                          Cancel
                        </button>
                        <button
                          className="save-btn"
                          style={{ padding: '8px 25px', fontSize: '13px', background: '#111827' }}
                          onClick={handleSaveNote}>
                          {editingNoteId ? "Update Note" : "Save Note"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* When there ARE notes - Show notes list */}
                  {notes.length > 0 && !isAddingNote && (
                    <div>
                      {notes.map((note, index) => (
                        <div key={note.id} style={{
                          display: 'flex',
                          padding: '20px 24px',
                          borderBottom: index === notes.length - 1 ? 'none' : '1px solid #f1f3f5',
                          alignItems: 'flex-start',
                        }}>
                          {/* Left: Avatar */}
                          <div style={{ marginRight: '16px' }}>
                            <div style={{
                              width: '36px', height: '36px', borderRadius: '50%',
                              background: '#d1fae5', color: '#059669',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '14px', fontWeight: '700'
                            }}>
                              {(note.user_email?.[0] || 'A').toUpperCase()}
                            </div>
                          </div>

                          {/* Middle: Content */}
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                              <span style={{ fontWeight: '600', fontSize: '14px', color: '#111827' }}>
                                {note.user_email || 'User'}
                              </span>
                              <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                                {new Date(note.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })},
                                {" " + new Date(note.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <div
                              style={{ color: '#4b5563', fontSize: '14px', lineHeight: '1.6' }}
                              dangerouslySetInnerHTML={{ __html: note.content }}
                            />
                          </div>

                          {/* Right: Actions */}
                          <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                            <button
                              onClick={() => startEditNote(note)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}
                              title="Edit"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => deleteNote(note.id)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}
                              title="Delete"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
          <button
            className="sidebar-toggle-btn"
            style={{ top: '20px', right: rightSidebarCollapsed ? '0px' : '308px', zIndex: 50 }}
            onClick={() => setRightSidebarCollapsed(p => !p)}
          >
            <ArrowRight size={14} style={{ transform: rightSidebarCollapsed ? 'rotate(180deg)' : 'none' }} />
          </button>

          <div className={`right-sidebar ${rightSidebarCollapsed ? 'collapsed' : ''}`}>
            <div className="crm-panel-breadcrumb">{lead?.series || form.series}</div>

            <div className="crm-panel-header">
              <div
                className="crm-panel-avatar"
                style={{
                  cursor: 'pointer',
                  backgroundColor: '#f1f5f9', // light grayish blue
                  backgroundImage: form.image ? `url(${form.image})` : 'none',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#64748b', // darker gray for the text
                  border: '1px dashed #cbd5e1',
                  position: 'relative'
                }}
                onClick={() => document.getElementById('avatar-upload').click()}
                title="Click to upload image"
              >
                {!form.image && <span style={{ fontSize: '24px', fontWeight: 'bold' }}>{initials}</span>}

                <div style={{
                  position: 'absolute',
                  bottom: '-4px',
                  right: '-4px',
                  background: '#ffffff',
                  borderRadius: '50%',
                  padding: '4px',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                }}>
                  <Camera size={14} color="#64748b" />
                </div>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        handleChange('image', reader.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </div>
              <div className="crm-panel-name">{fullName || "Lead"}</div>
              <div className="crm-panel-icon-row">
                <a className="crm-icon-btn" href={form.phone ? `tel:${form.phone}` : undefined} title="Call">
                  <Phone size={15} />
                </a>
                <button className="crm-icon-btn" title="Email" onClick={() => setShowSendEmailModal(true)}>
                  <Mail size={15} />
                </button>
                <button
                  className="crm-icon-btn danger"
                  title="Delete"
                  onClick={async () => {
                    if (window.confirm("Are you sure you want to delete this lead?")) {
                      const token = localStorage.getItem('access_token');
                      const res = await fetch(`${API_BASE_URL}/leads/${id}`, {
                        method: 'DELETE',
                        headers: { 'Authorization': `Bearer ${token}` }
                      });
                      if (res.ok) navigate('/leadlist');
                    }
                  }}
                >
                  <Trash2 size={15} />
                </button>
                <button
                  className="crm-icon-btn"
                  title="Customize Sidebar Fields"
                  onClick={() => setShowFormBuilder(true)}
                >
                  <Pencil size={14} />
                </button>
              </div>
            </div>

            {getActiveSidebarLayout().map((section) => (
              <div key={section.key}>
                <div className="crm-section-toggle" onClick={() => toggleSection(section.key)}>
                  <div className="crm-section-toggle-left">
                    <ChevronRight size={14} className="chevron" style={{ transform: collapsed[section.key] ? 'rotate(0deg)' : 'rotate(90deg)' }} />
                    {section.label}
                  </div>
                </div>
                {!collapsed[section.key] && (
                  <div>
                    {section.fields.map((field) => {
                      if (field.is_custom) {
                        const value = form.custom_fields?.[field.fieldname] || "";
                        const opts = field.fieldtype === "Select"
                          ? (field.options || "").split(",").map(o => o.trim()).filter(Boolean)
                          : null;
                        return (
                          <EditableField
                            key={field.fieldname}
                            label={field.label}
                            value={field.fieldtype === "Check" ? (value ? "Yes" : "No") : value}
                            onChange={v => handleCustomChange(field.fieldname, field.fieldtype === "Check" ? v === "Yes" : v)}
                            options={field.fieldtype === "Check" ? ["Yes", "No"] : opts}
                            type={field.fieldtype === "Date" ? "date" : "text"}
                            placeholder={`Add ${field.label}...`}
                          />
                        );
                      }
                      const config = SIDEBAR_FIELD_CONFIG[field.fieldname] || {};
                      const rawValue = form[field.fieldname];
                      const value = config.boolField ? (rawValue ? "Yes" : "No") : rawValue;
                      const displayLabel = field.fieldname === "stateProvince" ? getStateFieldLabel(form.country) : field.label;
                      return (
                        <EditableField
                          key={field.fieldname}
                          label={field.label}
                          value={value}
                          onChange={(v) => {
                            if (config.boolField) return handleChange(field.fieldname, v === "Yes");
                            if (config.transform) return handleChange(field.fieldname, config.transform(v));
                            return handleChange(field.fieldname, v);
                          }}
                          options={config.boolField ? ["Yes", "No"] : config.options}
                          type={config.type || "text"}
                          placeholder={`Add ${field.label}...`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </div>



      {showCreateUserModal && (
        <div className="modal-overlay" onClick={() => {
          setShowCreateUserModal(false);
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 1100, overflowY: 'auto', padding: '40px 20px' }}>
          <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', maxWidth: '100%', flexWrap: 'wrap', justifyContent: 'center' }}>
            {/* Create New User Form */}
            <div style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '100%', padding: 0, overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
              <CreateUserModal
                isOpen={showCreateUserModal}
                onClose={() => setShowCreateUserModal(false)}
                onSubmit={async (newUser) => {
                  await fetchUsers();
                  if (!form.leadOwner) {
                    handleChange('leadOwner', newUser.email);
                  } else {
                    const currentTeam = form.custom_fields?.team || [];
                    if (newUser.email !== form.leadOwner && !currentTeam.find(t => t.email === newUser.email)) {
                      handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: newUser.email, role: 'Viewer' }] });
                    }
                  }
                  setShowCreateUserModal(false);
                }}
                isEditing={false}
                initialData={null}
              />
            </div>

            {/* Existing Users List */}
            <div style={{ background: '#fff', borderRadius: '20px', width: '380px', maxWidth: '100%', padding: '24px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', display: 'flex', flexDirection: 'column', maxHeight: '80vh' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#0f172a' }}>Or select existing user</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px', marginBottom: '16px' }}>
                <Search size={15} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search existing users..."
                  value={colleagueSearch}
                  onChange={e => setColleagueSearch(e.target.value)}
                  style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', color: '#1e293b', width: '100%' }}
                />
              </div>
              <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', paddingRight: '4px' }}>
                {users.filter(u => {
                  const q = colleagueSearch.toLowerCase();
                  return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
                }).map(u => {
                  const initials = `${u.first_name?.[0] || ''}${u.last_name?.[0] || ''}` || u.email?.[0]?.toUpperCase() || 'U';
                  const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;
                  const isSelected = form.leadOwner === u.email || (form.custom_fields?.team || []).find(t => t.email === u.email);

                  return (
                    <div
                      key={u.id}
                      onClick={() => {
                        if (!form.leadOwner) {
                          handleChange('leadOwner', u.email);
                        } else {
                          const currentTeam = form.custom_fields?.team || [];
                          if (u.email !== form.leadOwner && !currentTeam.find(t => t.email === u.email)) {
                            handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: u.email, role: 'Viewer' }] });
                          }
                        }
                        setShowCreateUserModal(false);
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', background: isSelected ? '#f0fdf4' : 'transparent', border: isSelected ? '1px solid #bbf7d0' : '1px solid transparent', transition: 'all 0.15s' }}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f8fafc'; }}
                      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: isSelected ? '#d1fae5' : '#e0e7ff', color: isSelected ? '#059669' : '#4361ee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                        {initials}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{fullName}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                      </div>
                      {isSelected && <CheckCircle size={16} color="#059669" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}



      {/* DIRECT CREATE */}

      {showCreateOpportunityModal && (
        <CreateOpportunityModal
          isOpen={showCreateOpportunityModal}
          onClose={() => {
            console.log("Closing opportunity modal from + button");
            setShowCreateOpportunityModal(false);
            // Clear any saved state
            sessionStorage.removeItem('opportunityModalFormData');
            sessionStorage.removeItem('opportunityModalOpen');
          }}
          onSubmit={async (formData) => {
            console.log("Saving new opportunity from lead:", formData);
            // three
            try {
              const payload = {
                ...formData,          // Spreads all fields built by the modal
                lead_id: id,          // Current Lead ID link cheyyunnu
                opportunity_from: "Lead"
              };

              const token = localStorage.getItem('access_token');
              const searchParams = new URLSearchParams(window.location.search);
              const schemaParam = searchParams.get('schema');
              let url = `${API_BASE_URL}/opportunities`;
              if (schemaParam) {
                url = `${API_BASE_URL}/opportunities?company_schema=${schemaParam}`;
              }

              const response = await fetch(url, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": token ? `Bearer ${token}` : ""
                },
                body: JSON.stringify(payload),
              });

              if (!response.ok) throw new Error("Failed to create opportunity");
              const savedOpportunity = await response.json();
              console.log("Opportunity successfully saved:", savedOpportunity);

              // Update lead status to Opportunity
              try {
                const statusRes = await fetch(`${API_BASE_URL}/leads/${id}/status`, {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                    "Authorization": token ? `Bearer ${token}` : ""
                  },
                  body: JSON.stringify({ status: "Opportunity" }),
                });
                if (statusRes.ok) {
                  await fetchLead();
                }
              } catch (e) {
                console.error("Failed to update lead status during conversion:", e);
              }

              // two
              // Immediately update count & recent opportunities
              setOpportunityCount(prev => prev + 1);
              setRecentOpportunities(prev => [savedOpportunity, ...prev]);

              // setShowCreateOpportunityModal(false);
              alert("Opportunity successfully created!");
              // navigate('/opportunity');

            } catch (error) {
              console.error("Failed to create opportunity:", error);
              alert("Failed to create opportunity: " + error.message);
              // setShowCreateOpportunityModal(false);
            }
          }}

          initialData={{
            title: "",
            party: form?.organizationName || fullName || form?.firstName,
            leadName: form?.organizationName || fullName || form?.firstName,
            company: form?.organizationName || form?.company,
            source: form?.source,
            opportunityOwner: form?.leadOwner,
            assignedTo: form?.assigned_to,
            assigned_to: form?.assigned_to,
            lead_id: id,
            industry: form?.industry,
            marketSegment: form?.marketSegment,
            territory: form?.territory,
            country: form?.country,
            stateProvince: form?.stateProvince,
            city: form?.city,
            website: form?.website,
            annualRevenue: form?.annualRevenue,
            noOfEmployees: form?.noOfEmployees,
            opportunity_from: "Lead",
            status: "Open",
            probability: 50,
            email: form?.email,
            contactEmail: form?.email,
            phone: form?.phone || form?.mobileNo,
            contactPhone: form?.phone || form?.mobileNo,
            contactPerson: fullName || form?.firstName,
          }}
          isEditing={false}
        />
      )}






      {/* CONVERT */}
      {isConvertModalOpen && (
        <CreateOpportunityModal
          isOpen={isConvertModalOpen}
          onClose={() => {
            setIsConvertModalOpen(false);
            setConvertModalData(null);
            sessionStorage.removeItem('leadModalFormData');
            sessionStorage.removeItem('leadModalOpen');
            sessionStorage.removeItem('navigatingFromModal');
          }}
          onSubmit={async (formData) => {
            console.log("Converting lead to opportunity with data:", formData);
            try {
              const payload = {
                ...formData,          // Spreads all fields built by the modal
                lead_id: id,          // Current Lead ID link cheyyunnu
                opportunity_from: "Lead"
              };

              const token = localStorage.getItem('access_token');
              const searchParams = new URLSearchParams(window.location.search);
              const schemaParam = searchParams.get('schema');
              let url = `${API_BASE_URL}/opportunities`;
              if (schemaParam) {
                url = `${API_BASE_URL}/opportunities?company_schema=${schemaParam}`;
              }



              const response = await fetch(url, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": token ? `Bearer ${token}` : ""
                },
                body: JSON.stringify(payload),
              });

              if (!response.ok) throw new Error("Failed to create opportunity");
              const savedOpportunity = await response.json();
              console.log("Opportunity successfully saved from conversion:", savedOpportunity);

              // Update lead status to Opportunity
              try {
                const statusRes = await fetch(`${API_BASE_URL}/leads/${id}/status`, {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                    "Authorization": token ? `Bearer ${token}` : ""
                  },
                  body: JSON.stringify({ status: "Opportunity" }),
                });
                if (statusRes.ok) {
                  await fetchLead();
                }
              } catch (e) {
                console.error("Failed to update lead status during conversion:", e);
              }
              // one
              // Immediately update count & recent opportunities
              setOpportunityCount(prev => prev + 1);
              setRecentOpportunities(prev => [savedOpportunity, ...prev]);

              // setIsConvertModalOpen(false);
              // setConvertModalData(null);
              sessionStorage.removeItem('leadModalFormData');
              sessionStorage.removeItem('leadModalOpen');
              sessionStorage.removeItem('navigatingFromModal');

              // navigate('/opportunity');
              alert("Lead successfully converted to Opportunity!");

            } catch (error) {
              console.error("Failed to create opportunity on conversion:", error);
              alert("Failed to create opportunity: " + error.message);
              // setIsConvertModalOpen(false);
              // setConvertModalData(null);
            }
          }}

          initialData={convertModalData || {
            title: "",
            party: form?.organizationName || fullName || form?.firstName,
            leadName: form?.organizationName || fullName || form?.firstName,
            company: form?.organizationName || form?.company,
            source: form?.source,
            opportunityOwner: form?.leadOwner,
            assignedTo: form?.assigned_to,
            assigned_to: form?.assigned_to,
            lead_id: id,
            industry: form?.industry,
            marketSegment: form?.marketSegment,
            market_segment: form?.marketSegment,
            territory: form?.territory,
            country: form?.country,
            stateProvince: form?.stateProvince,
            city: form?.city,
            website: form?.website,
            annualRevenue: form?.annualRevenue,
            noOfEmployees: form?.noOfEmployees,
            opportunity_from: "Lead",
            status: "Open",
            probability: 50,
            organization_name: form?.organizationName,
            email: form?.email,
            contactEmail: form?.email,
            phone: form?.phone || form?.mobileNo,
            contactPhone: form?.phone || form?.mobileNo,
            contactPerson: fullName || form?.firstName,
          }}
          isEditing={false}
        />
      )}



      {showAddToDoModal && (
        <AddToDoModal
          leadId={id}
          onClose={() => setShowAddToDoModal(false)}
          onSubmit={(data) => {
            console.log("Add To Do submitted:", data);
            setShowAddToDoModal(false);
          }}
        />
      )}

      {showAssignColleagueModal && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowAssignColleagueModal(false); }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300, backdropFilter: 'blur(4px)' }}
        >
          <div style={{ background: '#fff', borderRadius: '16px', width: '480px', maxWidth: '95vw', boxShadow: '0 25px 60px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', maxHeight: '80vh', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Assign Colleague</span>
              <button onClick={() => setShowAssignColleagueModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '20px', lineHeight: 1 }}>—</button>
            </div>
            {/* Search */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px' }}>
                <Search size={15} color="#94a3b8" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search by name or email..."
                  value={colleagueSearch}
                  onChange={e => setColleagueSearch(e.target.value)}
                  style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', color: '#1e293b', width: '100%' }}
                />
              </div>
            </div>
            {/* User List */}
            <div style={{ overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {users.filter(u => {
                const q = colleagueSearch.toLowerCase();
                return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
              }).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8', fontSize: '14px' }}>No users found</div>
              ) : (
                users.filter(u => {
                  const q = colleagueSearch.toLowerCase();
                  return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
                }).map(u => {
                  const initials = `${u.first_name?.[0] || ''}${u.last_name?.[0] || ''}` || u.email?.[0]?.toUpperCase() || 'U';
                  const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;
                  const isSelected = form.leadOwner === u.email || (form.custom_fields?.team || []).find(t => t.email === u.email);
                  return (
                    <div
                      key={u.id}
                      onClick={() => {
                        if (!form.leadOwner) {
                          handleChange('leadOwner', u.email);
                        } else {
                          const currentTeam = form.custom_fields?.team || [];
                          if (u.email !== form.leadOwner && !currentTeam.find(t => t.email === u.email)) {
                            handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: u.email, role: 'Viewer' }] });
                          }
                        }
                        setShowAssignColleagueModal(false);
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', background: isSelected ? '#f0fdf4' : 'transparent', border: isSelected ? '1px solid #bbf7d0' : '1px solid transparent', transition: 'all 0.15s' }}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f8fafc'; }}
                      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: isSelected ? '#d1fae5' : '#e0e7ff', color: isSelected ? '#059669' : '#4361ee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                        {initials}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{fullName}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                      </div>
                      {isSelected && <CheckCircle size={16} color="#059669" />}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={
            activeAdvSearch === "gender" ? genderOptions :
              activeAdvSearch === "salutation" ? salutationOptions :
                activeAdvSearch === "source" ? sourceOptions :
                  activeAdvSearch === "territory" ? territoryOptions :
                    activeAdvSearch === "leadOwner" ? users.map(u => u.email) :
                      activeAdvSearch === "country" ? countryOptions :
                        activeAdvSearch === "industry" ? industryOptions :
                          activeAdvSearch === "marketSegment" ? marketSegmentOptions :
                            activeAdvSearch === "state" ? stateOptions :
                              activeAdvSearch === "campaign" ? campaignOptions :
                                activeAdvSearch === "currency" ? currencyOptions :
                                  []
          }
          onSelect={(val) => {
            // Special handling for leadOwner since it needs email mapping
            if (activeAdvSearch === "leadOwner") {
              handleChange("leadOwner", val);
            } else {
              handleChange(activeAdvSearch, val);
            }
            setActiveAdvSearch(null);
          }}
          onClose={() => setActiveAdvSearch(null)}
        />
      )}


      {showCreateTerritoryModal && (
        <NewTerritoryPage
          isOpen={showCreateTerritoryModal}
          onClose={() => {
            setShowCreateTerritoryModal(false);
          }}
          onSuccess={(newTerritory) => {
            fetchTerritoryOptions();
            handleChange('territory', newTerritory);
            setShowCreateTerritoryModal(false);
            // Return to lead screen if navigated away
            setTimeout(() => {
              if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
                navigate(`/lead/${id}`);
              }
            }, 100);
          }}
        />
      )}

      {showCreateCountryModal && (
        <CountryCreateForm
          isOpen={showCreateCountryModal}
          onClose={() => setShowCreateCountryModal(false)}
          onSuccess={async (newCountry) => {
            await fetchCountryOptions();
            const name = typeof newCountry === "string" ? newCountry : newCountry?.country_name;
            if (name) handleChange("country", name);
            setShowCreateCountryModal(false);
            // Return to lead screen
            setTimeout(() => {
              if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
                navigate(`/lead/${id}`);
              }
            }, 100);
          }}
        />
      )}

      {/* Currency Create Modal */}
      {showCreateCurrencyModal && (
        <CurrencyCreateForm
          isOpen={showCreateCurrencyModal}
          onClose={() => setShowCreateCurrencyModal(false)}
          onSuccess={async (newCurrencyName) => {
            await fetchCurrencyOptions();
            const name = typeof newCurrencyName === "string"
              ? newCurrencyName
              : (newCurrencyName?.currency_name || newCurrencyName?.name || newCurrencyName?.code);
            if (name) handleChange("currency", name);
            setShowCreateCurrencyModal(false);
          }}
        />
      )}

      {showIndustryModal && (
        <IndustryModal
          isOpen={showIndustryModal}
          onClose={() => setShowIndustryModal(false)}
          onSuccess={async (newIndustry) => {
            await fetchIndustryOptions();
            const name = typeof newIndustry === "string" ? newIndustry : newIndustry?.industry_name;
            if (name) handleChange("industry", name);
            setShowIndustryModal(false);
            // Return to lead screen if navigated away
            setTimeout(() => {
              if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
                navigate(`/lead/${id}`);
              }
            }, 100);
          }}
        />
      )}

      {showCreateMarketSegmentModal && (
        <NewMarketSegmentPage
          isOpen={showCreateMarketSegmentModal}
          onClose={() => setShowCreateMarketSegmentModal(false)}
          onSuccess={(newSegment) => {
            fetchMarketSegmentOptions();
            const name = typeof newSegment === "string" ? newSegment : newSegment?.name;
            if (name) handleChange("marketSegment", name);
            setShowCreateMarketSegmentModal(false);
            // Return to lead screen
            setTimeout(() => {
              if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
                navigate(`/lead/${id}`);
              }
            }, 100);
          }}
        />
      )}

      {showAddNoteModal && (
        <AddNoteModal
          onClose={() => { setShowAddNoteModal(false); setEditingNoteId(null); setNoteInput(""); }}
          initialContent={editingNoteId ? noteInput : ""}
          onSave={async (content) => {
            setNoteInput(content);
            // Temporarily set noteInput and call handleSaveNote
            const token = localStorage.getItem('access_token');
            const method = editingNoteId ? "PUT" : "POST";
            const url = editingNoteId
              ? `${API_BASE_URL}/notes/${editingNoteId}`
              : `${API_BASE_URL}/notes/Lead/${id}`;
            const res = await fetch(url, {
              method,
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ content })
            });
            if (res.ok) {
              setShowAddNoteModal(false);
              setEditingNoteId(null);
              setNoteInput("");
              fetchNotes();
              fetchActivities();
            } else {
              const err = await res.json();
              alert(err.detail || "Failed to save note");
            }
          }}
        />
      )}

      {showCreateStateModal && (
        <StateCreatePage
          isOpen={showCreateStateModal}
          onClose={() => setShowCreateStateModal(false)}
          defaultCountry={form?.country}
          onSuccess={async (newStateName) => {
            await fetchStatesForCountry(form?.country);
            const name = typeof newStateName === "string" ? newStateName : newStateName?.state_name;
            if (name) handleChange("stateProvince", name);
            setShowCreateStateModal(false);
          }}
        />
      )}

      {/* Salutation Create Modal */}
      {showCreateSalutationModal && (
        <AddSalutation
          isOpen={showCreateSalutationModal}
          onClose={() => setShowCreateSalutationModal(false)}
          onSuccess={(newSalutation) => {
            fetchSalutationOptions();
            handleChange('salutation', newSalutation);
            setShowCreateSalutationModal(false);
          }}
        />
      )}

      {/* Gender Create Modal */}
      {showCreateGenderModal && (
        <NewGenderPage
          isOpen={showCreateGenderModal}
          onClose={() => setShowCreateGenderModal(false)}
          onSuccess={(newGender) => {
            fetchGenderOptions();
            handleChange('gender', newGender);
            setShowCreateGenderModal(false);
          }}
        />
      )}

      {showShareModal && (
        <ShareModal
          onClose={() => setShowShareModal(false)}
          leadId={id}
          leadSeries={lead?.series || "Lead"}
        />
      )}
      {showCreateCustomerModal && (
        <CustomerModal
          isOpen={showCreateCustomerModal}
          onClose={() => setShowCreateCustomerModal(false)}
          onSuccess={async (newCustomer) => {
            // Customer created successfully
            setShowCreateCustomerModal(false);
            // You can add a success message or refresh customer count here
            alert('Customer created successfully!');
            window.location.href = '/customers';
          }}
          initialData={{
            customer_name: form?.organizationName || fullName || form?.firstName || '',
            customer_type: form?.organizationName ? 'Company' : 'Individual',
            customer_group: form?.customerGroup || '',
            territory: form?.territory || '',
            salutation: form?.salutation || '',
            gender: form?.gender || '',
            mobile_no: form?.mobileNo ? `${form?.countryCode || ''} ${form?.mobileNo}`.trim() : '',
            primary_contact_number: form?.mobileNo ? `${form?.countryCode || ''} ${form?.mobileNo}`.trim() : '',
            email_id: form?.email || '',
            phone_no: form?.phone || '',
            whatsapp_no: form?.whatsapp || '',
            website: form?.website || '',
            addresses: (form?.addressLine1 || form?.addressLine2 || form?.city || form?.country) ? [{
              id: "temp_lead_address",
              address_type: form?.addressType || "Billing",
              building_name: form?.addressLine1 || "",
              street: form?.addressLine2 || "",
              city: form?.city || "",
              state: form?.state || "",
              country: form?.country || "India",
              postal_code: form?.postalCode || "",
              is_primary_address: true,
              is_billing_address: true,
              is_shipping_address: false
            }] : [],
            primary_address_id: "temp_lead_address",
            primary_address_text: `${form?.addressLine1 || ''} ${form?.addressLine2 || ''}`.trim(),
            address_line_1: form?.addressLine1 || '',
            address_line_2: form?.addressLine2 || '',
            city: form?.city || '',
            state: form?.stateProvince || '',
            country: form?.country || '',
            postal_code: form?.postalCode || '',
            lead_source: form?.source || '',
            campaign: form?.campaignName || '',
            industry: form?.industry || '',
            currency: form?.currency || '',
            annual_revenue: form?.annualRevenue || '',
            employee_count: form?.noOfEmployees || '',
            notes: form?.notes || '',
            disabled: form?.disabled || false,
            is_frozen: false,
            is_internal_customer: false
          }}
          editingCustomer={null}
        />
      )}

      {showSendEmailModal && (
        <SendEmailModal
          onClose={() => setShowSendEmailModal(false)}
          onSend={handleSendEmail}
          defaultTo={form.email || ""}
          defaultSubject={`Regarding ${fullName || "your lead"}`}
        />
      )}

      {showAddToDoModal && (
        <AddToDoModal
          onClose={() => setShowAddToDoModal(false)}
          onSubmit={async (todoData) => {
            try {
              const token = localStorage.getItem('token') || localStorage.getItem('access_token');
              const response = await fetch(`${API_BASE_URL}/leads/${id}/todos`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                  assigned_to: todoData.assignedTo,
                  assigned_group: todoData.assignToGroup || null,
                  due_date: todoData.completeBy || null,
                  priority: todoData.priority || "Medium",
                  comment: todoData.comment || null,
                  lead_id: id
                })
              });

              if (response.ok) {
                // Refresh tasks list
                await fetchTasks();  // G—— ADD THIS LINE
                if (todoData.assignedTo) {
                  handleChange('assigned_to', todoData.assignedTo);
                }
                setShowAddToDoModal(false);
              } else {
                const error = await response.json();
                alert(error.detail || "Failed to create todo");
              }
            } catch (error) {
              console.error("Error creating todo:", error);
              alert("Network error. Please try again.");
            }
          }}
          leadId={id}
        />
      )}

      {/* Source Create Modal */}
      {showCreateSourceModal && (
        <NewSourcePage
          isOpen={showCreateSourceModal}
          onClose={() => setShowCreateSourceModal(false)}
          onSuccess={(newSource) => {
            fetchSourceOptions();
            handleChange('source', newSource);
            setShowCreateSourceModal(false);
          }}
        />
      )}
      {/* G——G—— Customize Form Modal G——G—— */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Lead"
        defaultSections={INITIAL_LAYOUT}
        onSave={() => fetchCustomFields()}
      />

      <input
        type="file"
        id="global-attachment-upload"
        style={{ display: 'none' }}
        onChange={handleFileUpload}
      />

      {/* Form Builder Modal */}
      <SidebarFormBuilderModal
        isOpen={showFormBuilder}
        onClose={() => setShowFormBuilder(false)}
        initialLayout={sidebarCustomLayout || INITIAL_SIDEBAR_LAYOUT}
        onSave={saveSidebarLayout}
      />
    </>
  );
}





