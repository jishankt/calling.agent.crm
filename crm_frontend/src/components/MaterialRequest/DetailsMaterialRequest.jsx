import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import "../../styles/clp-theme.css";
import { getMaterialRequest, updateMaterialRequest } from "../../services/materialRequestService";
import TermsandCondition from "../Terms/TermsandCondition";
import SearchableSelect from "../common/SearchableSelect";
import { Settings, Edit2, MoreVertical, Copy, Check, Hash, Package, Calendar, ClipboardList, TrendingUp, Plus, ChevronDown, ShoppingCart, FileText } from "lucide-react";
import ConnectionsSection from "../common/ConnectionsSection";
import CustomizeRowModal from "./CustomizeRowModal";
import RecordSidebar from "../common/RecordSidebar";
import AddToDoModal from "../lead/AddToDoModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import PermissionGuard from "../PermissionGuard";

const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .clp-header { height: 48px; min-height: 48px; background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 40; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02); width: 100%; box-sizing: border-box; }
    .clp-header-left { display: flex; align-items: center; gap: 16px; min-width: 0; flex: 1 1 auto; }
    
    .uiverse-back-btn { position: relative; height: 30px; width: 104px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #3b82f6; box-shadow: 0 2px 8px rgba(59, 130, 246, 0.15); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 22px; width: 22px; background: #2563eb; border-radius: 6px; display: flex; align-items: center; justify-content: flex-start; padding-left: 5px; transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease; z-index: 10; box-sizing: border-box; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); }
    .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; stroke: #ffffff; fill: none; flex-shrink: 0; }
    .uiverse-back-btn .btn-label { font-size: 11.5px; font-weight: 600; color: #1e293b; z-index: 11; transition: color 0.3s ease; user-select: none; position: relative; pointer-events: none; padding-left: 22px; }
    .uiverse-back-btn:hover .btn-label { color: #ffffff; }

    .clp-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .clp-title { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em; margin: 0; white-space: nowrap; }
    .clp-status-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 600; padding: 2px 9px; border-radius: 9999px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; letter-spacing: 0.02em; white-space: nowrap; }
    .clp-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #f59e0b; }

    .clp-header-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    .clp-btn-ghost { background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; height: 30px; min-height: 30px; padding: 0 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1); outline: none; white-space: nowrap; }
    .clp-btn-ghost:hover { background: #e2e8f0; color: #0f172a; border-color: #94a3b8; }

    .primary-btn-3d { all: unset; cursor: pointer; position: relative; border-radius: 100em; background-color: rgba(0, 0, 0, 0.75); box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
    .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.25; mix-blend-mode: multiply; }
    .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25); }
    .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
    .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 16px !important; height: 34px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, #1e293b, #0f172a); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; overflow: clip; clip-path: inset(0 0 0 0 round 100em); box-shadow: 0 0 0 0 inset rgba(5, 5, 5, 0.1), -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25), 0 0 0 0 inset rgba(5, 5, 5, 0.1), 0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15), 0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2), 0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1), -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5); }
    .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em); }
    .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.02em; font-weight: 700; font-size: 13.5px; color: #ffffff; display: flex; align-items: center; gap: 6px; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    .primary-btn-3d:active .button-inner { transform: scale(0.975); }

    .clp-save-btn-compact,
    .clp-save-btn-compact .button-outer,
    .clp-save-btn-compact .button-inner {
      border-radius: 8px !important;
    }
    .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 13px !important; }
    .cancel-btn { border-radius: 8px !important; height: 32px !important; padding: 0 14px !important; font-size: 12px !important; font-weight: 600 !important; }
    .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 5px !important; }

    /* Blue 3D ONLY in Light Mode (same as Sales Order) */
    html[data-theme="light"] .clp-save-btn-compact, [data-theme="light"] .clp-save-btn-compact { background-color: rgba(37, 99, 235, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-outer, [data-theme="light"] .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact:hover .button-outer, [data-theme="light"] .clp-save-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner, [data-theme="light"] .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 14px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner span, [data-theme="light"] .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 6px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 700 !important; }

    /* Red 3D ONLY in Light Mode */
    html[data-theme="light"] .primary-btn-3d-red, [data-theme="light"] .primary-btn-3d-red { background-color: rgba(220, 38, 38, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(220, 38, 38, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="light"] .primary-btn-3d-red .button-outer, [data-theme="light"] .primary-btn-3d-red .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(153, 27, 27, 0.6), 0 0.01em 0.01em -0.01em rgba(153, 27, 27, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(220, 38, 38, 0.25) !important; }
    html[data-theme="light"] .primary-btn-3d-red:hover .button-outer, [data-theme="light"] .primary-btn-3d-red:hover .button-outer { box-shadow: 0 0 0 0 rgba(153, 27, 27, 0.6), 0 0 0 0 rgba(153, 27, 27, 0.4), 0 0 0 0 rgba(220, 38, 38, 0.25) !important; }
    html[data-theme="light"] .primary-btn-3d-red .button-inner, [data-theme="light"] .primary-btn-3d-red .button-inner { height: 30px !important; padding: 0 14px !important; background-image: linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #b91c1c 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 2px 8px rgba(220, 38, 38, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important; }
    html[data-theme="light"] .primary-btn-3d-red .button-inner span, [data-theme="light"] .primary-btn-3d-red .button-inner span { font-size: 12px !important; gap: 6px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 700 !important; }


    .so-btn { height: 30px; min-height: 30px; padding: 0 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-create { background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; }
    .so-btn-create:hover { background: #dbeafe; border-color: #93c5fd; }
    .so-btn-create option { background: #ffffff; color: #1e293b; }
    .so-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:hover:not(:disabled) { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:active:not(:disabled) { transform: translateY(0); }
    .so-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    
    /* HORIZONTAL TABS START */
    .so-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #f4f5fa; }
    .clp-stepper-bar { width: 100%; background: transparent; padding: 12px 32px 0 32px; border-bottom: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; position: relative; box-sizing: border-box; overflow-x: auto; flex-shrink: 0; scrollbar-width: none; }
    .clp-stepper-bar::-webkit-scrollbar { display: none; }
    .clp-step-item { flex: 1 1 0; min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 10px; background: #ffffff; border: 1px solid #e2e8f0; cursor: pointer; transition: all 0.2s ease; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04); box-sizing: border-box; }
    .clp-step-item:hover { background: #f8fafc; border-color: #cbd5e1; box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06); }
    .clp-step-item.active { background: #eff6ff; border-color: #93c5fd; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15); }
    .clp-step-badge { width: 22px; height: 22px; border-radius: 50%; background: #f1f5f9; color: #64748b; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; font-family: 'DM Sans', sans-serif; transition: all 0.2s; flex-shrink: 0; }
    .clp-step-item.active .clp-step-badge { background: #2563eb; color: #ffffff; }
    .clp-step-info { min-width: 0; overflow: hidden; display: flex; flex-direction: column; }
    .clp-step-title { font-size: 13.5px; font-weight: 600; color: #0f172a; font-family: 'DM Sans', sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .clp-step-item.active .clp-step-title { color: #1d4ed8; font-weight: 700; }
    /* HORIZONTAL TABS END */
    
    .so-main { flex: 1; padding: 0; background: transparent; display: flex; flex-direction: column; gap: 16px; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .clp-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .clp-section-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); overflow: visible; }
    .clp-section-header { padding: 12px 20px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #ffffff; border-radius: 11px 11px 0 0; }
    .clp-section-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .clp-section-number-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .clp-section-title-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .clp-section-title { font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    .clp-section-desc { font-family: 'DM Sans', sans-serif; font-size: 11px; color: #64748b; margin: 0; word-break: break-word; }
    .clp-section-body { padding: 18px 20px; }
    html[data-theme="dark"] .clp-section-card, [data-theme="dark"] .clp-section-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
    html[data-theme="dark"] .clp-section-header, [data-theme="dark"] .clp-section-header { background: #111A24; border-color: #1E293B; }
    html[data-theme="dark"] .clp-section-number-badge, [data-theme="dark"] .clp-section-number-badge { background: rgba(0, 168, 120, 0.14); color: #34D399; border-color: rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .clp-section-title, [data-theme="dark"] .clp-section-title { color: #F1F5F9; }
    html[data-theme="dark"] .clp-section-desc, [data-theme="dark"] .clp-section-desc { color: #94A3B8; }
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 16px 18px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 16px; }
    .so-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .so-card-title-wrap { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .so-card-title { font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    .so-card-desc { font-family: 'DM Sans', sans-serif; font-size: 10.5px; color: #475569; margin: 0; word-break: break-word; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 16px; }
    .so-span2 { grid-column: span 2; }
    .so-fg { display: flex; flex-direction: column; gap: 4px; }
    .so-label { font-size: 10px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 30px; padding: 0 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input[type="date"] { cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator { display: none !important; -webkit-appearance: none !important; }
    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 7px 10px; font-size: 10.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
    .so-table td { padding: 5px 8px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .so-table tr:last-child td { border-bottom: none; }
    .so-ti { width: 100%; min-width: 80px; height: 28px; padding: 0 7px; border: 1px solid transparent; border-radius: 5px; font-size: 11.5px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .so-ti:hover, .so-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .so-ti.num { border: 1px solid #e2e8f0; text-align: right; background: #fafafa; }
    .so-ti.num:focus { border-color: #099268; background: #fff; }
    .ro-cell { display: flex; align-items: center; background: #f8fafc; border-radius: 5px; padding: 0 7px; height: 28px; color: #475569; font-size: 11.5px; }
    .ro-cell.green { color: #099268; font-weight: 600; }
    .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    .so-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .so-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-totals-row { display: flex; justify-content: flex-end; margin-top: 20px; }
    .so-totals-panel { width: 100%; max-width: 440px; display: flex; flex-direction: column; gap: 12px; }
    .so-sum-label { font-size: 11px; color: #64748b; font-weight: 500; margin-bottom: 3px; display: block; }
    .so-sum-input { height: 30px; padding: 0 9px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 12px; font-family: 'DM Sans', sans-serif; color: #64748b; background: #f8fafc; width: 100%; outline: none; }
    .so-sum-input.editable { background: #ffffff; border-color: #cbd5e1; color: #1e293b; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-sum-input.editable:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-sum-input.bold { font-weight: 700; color: #0f172a; font-size: 12.5px; }
    
    .so-totals-grid-split { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; width: 100%; margin-top: 20px; }
    .so-totals-split-pair { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .so-totals-split-label { flex: 2; border: 1px solid #e2e8f0; border-radius: 6px; height: 30px; background: #f8fafc; display: flex; align-items: center; padding: 0 9px; font-size: 11.5px; color: #475569; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .so-totals-split-value { flex: 1; min-width: 120px; border: 1px solid #e2e8f0; border-radius: 6px; height: 30px; background: #f8fafc; display: flex; align-items: center; padding: 0 9px; position: relative; overflow: hidden; }
    .so-totals-split-value.editable { background: #ffffff; border-color: #cbd5e1; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-totals-split-value.editable:focus-within { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-totals-currency { position: absolute; left: 9px; color: #94a3b8; font-size: 12px; pointer-events: none; display: flex; align-items: center; height: 100%; top: 0; }
    .so-totals-field-input { flex: 1; min-width: 0; width: 100%; border: none; background: transparent; font-size: 12px; font-family: 'DM Sans', sans-serif; color: #64748b; outline: none; text-align: right; height: 100%; padding: 0; }
    .so-totals-split-value.editable .so-totals-field-input { color: #1e293b; }
    .so-totals-field-input.bold { font-weight: 700; color: #0f172a; font-size: 12.5px; }

    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 20px 0; }
    .so-itemfooter { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    .so-disc-card { border: 1px solid #e9ecf2; border-radius: 9px; padding: 18px 20px; background: #fafbfc; }
    .so-disc-head { display: flex; align-items: center; gap: 7px; font-family: 'Sora', sans-serif; font-size: 13.5px; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
    .so-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .so-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    @media (max-width: 900px) { .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } .so-itemfooter { grid-template-columns: 1fr; } }
    @media (max-width: 800px) { .so-totals-grid-split { grid-template-columns: 1fr; gap: 16px; } }
    @media (max-width: 480px) { .so-totals-split-value { min-width: 110px; } .so-totals-split-label { font-size: 12px; } }
    
    /* Header Responsiveness */
    @media (max-width: 1439px) and (min-width: 1024px) { .clp-header { padding: 0 20px; } }
    @media (max-width: 1023px) and (min-width: 768px) { .clp-header { padding: 0 16px; gap: 12px; } }
    @media (max-width: 767px) { 
      .clp-header { height: auto; min-height: 52px; padding: 12px 14px; flex-direction: column; align-items: flex-start; gap: 10px; display: flex; }
      .clp-header-left { display: flex; flex-direction: row; flex-wrap: wrap; gap: 10px; width: 100%; align-items: center; justify-content: space-between; }
      .clp-title-row { display: flex; flex-direction: row; align-items: center; gap: 8px; margin: 0; width: auto; flex-wrap: wrap; justify-content: flex-end; flex: 1; }
      .clp-title { font-size: 14.5px; white-space: normal; line-height: 1.2; padding: 0; }
      .clp-header-actions { display: flex; width: 100%; justify-content: flex-end; gap: 8px; margin: 0; flex-wrap: wrap; }
      .uiverse-back-btn { width: auto; height: 28px; flex: 0 0 auto; margin-right: auto; }
      .uiverse-back-btn .btn-label { font-size: 11px; }
      .uiverse-back-btn .green-box { height: 22px; width: 22px; }
      .clp-btn-ghost { height: 28px; min-height: 28px; padding: 0 10px; font-size: 11px; flex: 0 0 auto; }
      .flat-blue-btn { height: 28px; padding: 0 12px; font-size: 11.5px; }
      .so-card { padding: 16px; border-radius: 8px; margin-bottom: 16px; }
    }
    @media (max-width: 429px) { 
      .clp-header { padding: 12px 14px; gap: 14px; } 
      .clp-header-left { flex-wrap: nowrap; justify-content: space-between; align-items: flex-start; gap: 10px; width: 100%; display: flex; flex-direction: row; }
      .clp-title-row { flex-direction: row; align-items: center; justify-content: flex-end; gap: 6px; margin: 0; width: auto; flex: 1; display: flex; flex-wrap: wrap; }
      .clp-title { font-size: 14px; padding-top: 0; }
      .clp-header-actions { justify-content: flex-end; margin-top: 0; flex-wrap: nowrap; width: 100%; gap: 10px; flex-direction: row; display: flex; }
      .clp-btn-ghost { flex: 0 0 auto; text-align: center; }
      .flat-blue-btn { flex: 0 0 auto; justify-content: center; }
      .so-card { padding: 14px; }
      .uiverse-back-btn { flex: 0 0 auto; margin-right: auto; }
    }
    
    /* Ã¢â€â‚¬Ã¢â€â‚¬ DARK THEME OVERRIDES FOR SALES ORDER Ã¢â€â‚¬Ã¢â€â‚¬ */
    html[data-theme="dark"] .so-shell, [data-theme="dark"] .so-shell { background: #0B1118; color: #F1F5F9; }
    html[data-theme="dark"] .so-input[type="date"], [data-theme="dark"] .so-input[type="date"] { color-scheme: dark; accent-color: #099268; }
    
    /* Address Dropdown */
    html[data-theme="dark"] .dropdown-options-floating-matrix-box, [data-theme="dark"] .dropdown-options-floating-matrix-box { background: #0D141D !important; border-color: #263445 !important; }
    html[data-theme="dark"] .dropdown-option-row-item, [data-theme="dark"] .dropdown-option-row-item { border-color: #263445 !important; }
    html[data-theme="dark"] .dropdown-option-row-item:hover, [data-theme="dark"] .dropdown-option-row-item:hover { background: #1E293B !important; }
    html[data-theme="dark"] .dropdown-option-row-item .title-bold, [data-theme="dark"] .dropdown-option-row-item .title-bold { color: #F1F5F9 !important; }
    html[data-theme="dark"] .dropdown-option-row-item .sub-details, [data-theme="dark"] .dropdown-option-row-item .sub-details { color: #94A3B8 !important; }
    html[data-theme="dark"] .no-records-matched-row, [data-theme="dark"] .no-records-matched-row { color: #94A3B8 !important; }
    html[data-theme="dark"] .dropdown-action-option-footer-row, [data-theme="dark"] .dropdown-action-option-footer-row { background: #0D141D !important; border-color: #263445 !important; color: #10B981 !important; }
    html[data-theme="dark"] .dropdown-action-option-footer-row:hover, [data-theme="dark"] .dropdown-action-option-footer-row:hover { background: #1E293B !important; }

    /* Sales Person Dropdown */
    html[data-theme="dark"] .so-autocomplete-dropdown, [data-theme="dark"] .so-autocomplete-dropdown { background: #0D141D !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div, [data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div { color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div:hover, [data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div:hover { background: #1E293B !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:last-child, [data-theme="dark"] .so-autocomplete-dropdown > div:last-child { background: #0D141D !important; border-color: #263445 !important; color: #10B981 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:last-child:hover, [data-theme="dark"] .so-autocomplete-dropdown > div:last-child:hover { background: #1E293B !important; }

    /* Totals Overrides */
    html[data-theme="dark"] .so-totals-split-label, [data-theme="dark"] .so-totals-split-label { background: #0D141D; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-totals-split-value, [data-theme="dark"] .so-totals-split-value { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .so-totals-split-value.editable, [data-theme="dark"] .so-totals-split-value.editable { background: #0B1118; border-color: #334155; }
    html[data-theme="dark"] .so-totals-field-input, [data-theme="dark"] .so-totals-field-input { color: #94A3B8; }
    html[data-theme="dark"] .so-totals-split-value.editable .so-totals-field-input, [data-theme="dark"] .so-totals-split-value.editable .so-totals-field-input { color: #F1F5F9; }
    html[data-theme="dark"] .so-totals-field-input.bold, [data-theme="dark"] .so-totals-field-input.bold { color: #F8FAFC; }
    html[data-theme="dark"] .so-totals-split-value.editable:focus-within, [data-theme="dark"] .so-totals-split-value.editable:focus-within { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.15); }

    html[data-theme="dark"] .clp-header, [data-theme="dark"] .clp-header { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .clp-title, [data-theme="dark"] .clp-title { color: #F1F5F9; }
    html[data-theme="dark"] .uiverse-back-btn, [data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn:hover, [data-theme="dark"] .uiverse-back-btn:hover { border-color: #099268; box-shadow: 0 3px 10px rgba(9, 146, 104, 0.25); }
    html[data-theme="dark"] .uiverse-back-btn .btn-label, [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn .green-box, [data-theme="dark"] .uiverse-back-btn .green-box { background: #099268; }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box, [data-theme="dark"] .uiverse-back-btn:hover .green-box { background: #099268; }
    html[data-theme="dark"] .uiverse-back-btn:hover .btn-label, [data-theme="dark"] .uiverse-back-btn:hover .btn-label { color: #F8FAFC; }
    
    html[data-theme="dark"] .clp-save-btn-compact, [data-theme="dark"] .clp-save-btn-compact { background-color: rgba(0, 0, 0, 0.75) !important; box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1) !important; }
    html[data-theme="dark"] .clp-save-btn-compact .button-outer, [data-theme="dark"] .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .clp-save-btn-compact:hover .button-outer, [data-theme="dark"] .clp-save-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .clp-save-btn-compact .button-inner, [data-theme="dark"] .clp-save-btn-compact .button-inner { background-image: linear-gradient(135deg, #1e293b, #0f172a) !important; border: 1px solid rgba(255, 255, 255, 0.15) !important; }
    html[data-theme="dark"] .primary-btn-3d-red, [data-theme="dark"] .primary-btn-3d-red { background-color: rgba(0, 0, 0, 0.75) !important; box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1) !important; }
    html[data-theme="dark"] .primary-btn-3d-red .button-outer, [data-theme="dark"] .primary-btn-3d-red .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .primary-btn-3d-red:hover .button-outer, [data-theme="dark"] .primary-btn-3d-red:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .primary-btn-3d-red .button-inner, [data-theme="dark"] .primary-btn-3d-red .button-inner { background-image: linear-gradient(135deg, #1e293b, #0f172a) !important; border: 1px solid rgba(255, 255, 255, 0.15) !important; }

    html[data-theme="dark"] .so-btn-create, [data-theme="dark"] .so-btn-create { background: #151F2B; border-color: #263445; color: #CBD5E1; }
    html[data-theme="dark"] .so-btn-create:hover, [data-theme="dark"] .so-btn-create:hover { background: #1E293B; border-color: #334155; color: #F1F5F9; }
    html[data-theme="dark"] .so-btn-create option, [data-theme="dark"] .so-btn-create option { background: #111A24; color: #CBD5E1; }

    /* Connections tab dark mode */
    html[data-theme="dark"] .mr-conn-card, [data-theme="dark"] .mr-conn-card { background: #111A24 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .mr-conn-header, [data-theme="dark"] .mr-conn-header { border-color: #1E293B !important; }
    html[data-theme="dark"] .mr-conn-header-icon, [data-theme="dark"] .mr-conn-header-icon { background: rgba(0,168,120,0.12) !important; border-color: rgba(0,168,120,0.25) !important; }
    html[data-theme="dark"] .mr-conn-header-icon svg, [data-theme="dark"] .mr-conn-header-icon svg { stroke: #34D399 !important; }
    html[data-theme="dark"] .mr-conn-title, [data-theme="dark"] .mr-conn-title { color: #F1F5F9 !important; }
    html[data-theme="dark"] .mr-conn-subtitle, [data-theme="dark"] .mr-conn-subtitle { color: #64748B !important; }
    html[data-theme="dark"] .mr-conn-row, [data-theme="dark"] .mr-conn-row { border-color: #1E293B !important; }
    html[data-theme="dark"] .mr-conn-row:hover, [data-theme="dark"] .mr-conn-row:hover { background: #182330 !important; }
    html[data-theme="dark"] .mr-conn-label, [data-theme="dark"] .mr-conn-label { color: #CBD5E1 !important; }
    html[data-theme="dark"] .mr-conn-label.disabled, [data-theme="dark"] .mr-conn-label.disabled { color: #475569 !important; }
    html[data-theme="dark"] .mr-conn-badge, [data-theme="dark"] .mr-conn-badge { background: #263445 !important; color: #94A3B8 !important; }
    html[data-theme="dark"] .mr-conn-badge.has-count, [data-theme="dark"] .mr-conn-badge.has-count { background: #00A878 !important; color: #ffffff !important; }
    html[data-theme="dark"] .mr-conn-plus, [data-theme="dark"] .mr-conn-plus { background: #111A24 !important; border-color: #263445 !important; color: #64748B !important; }
    html[data-theme="dark"] .mr-conn-plus:not(:disabled):hover, [data-theme="dark"] .mr-conn-plus:not(:disabled):hover { background: rgba(0,168,120,0.15) !important; color: #34D399 !important; border-color: #00A878 !important; }
    
    html[data-theme="dark"] .so-body, [data-theme="dark"] .so-body { background: #0B1118; }
    html[data-theme="dark"] .so-page-body, [data-theme="dark"] .so-page-body { background: #0B1118; }
    /* Removed dark theme override for stepper bar */
    html[data-theme="dark"] .clp-step-item, [data-theme="dark"] .clp-step-item { background: #151F2B; border-color: #263445; }
    html[data-theme="dark"] .clp-step-item.active, [data-theme="dark"] .clp-step-item.active { background: rgba(0, 168, 120, 0.15); border-color: #00A878; }
    html[data-theme="dark"] .clp-step-title, [data-theme="dark"] .clp-step-title { color: #F1F5F9; }
    html[data-theme="dark"] .clp-step-item.active .clp-step-title, [data-theme="dark"] .clp-step-item.active .clp-step-title { color: #34D399; }
    html[data-theme="dark"] .clp-step-badge, [data-theme="dark"] .clp-step-badge { background: #1E293B; color: #94A3B8; }
    html[data-theme="dark"] .clp-step-item.active .clp-step-badge, [data-theme="dark"] .clp-step-item.active .clp-step-badge { background: #00A878; color: #ffffff; }

    /* Removed .so-main dark theme override since it's transparent */
    html[data-theme="dark"] .so-card, [data-theme="dark"] .so-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
    html[data-theme="dark"] .so-card-header, [data-theme="dark"] .so-card-header { border-color: #1E293B; }
    html[data-theme="dark"] .so-section-badge, [data-theme="dark"] .so-section-badge { background: rgba(0, 168, 120, 0.14); color: #00A878; border-color: rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-card-title, [data-theme="dark"] .so-card-title { color: #F1F5F9; }
    html[data-theme="dark"] .so-card-desc, [data-theme="dark"] .so-card-desc { color: #94A3B8; }
    html[data-theme="dark"] .so-label, [data-theme="dark"] .so-label { color: #94A3B8; }
    html[data-theme="dark"] .so-input, html[data-theme="dark"] .so-select, [data-theme="dark"] .so-input, [data-theme="dark"] .so-select { background: #182330; border-color: #263445; color: #F1F5F9; }
    html[data-theme="dark"] .so-input:focus, html[data-theme="dark"] .so-select:focus, [data-theme="dark"] .so-input:focus, [data-theme="dark"] .so-select:focus { border-color: #00A878; box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-input.ro, [data-theme="dark"] .so-input.ro { background: #151F2B; color: #64748B; }

    html[data-theme="dark"] .so-table-wrap, [data-theme="dark"] .so-table-wrap { border-color: #263445; }
    html[data-theme="dark"] .so-table th, [data-theme="dark"] .so-table th { background: #151F2B; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-table td, [data-theme="dark"] .so-table td { border-color: #1E293B; }
    html[data-theme="dark"] .so-ti, [data-theme="dark"] .so-ti { color: #F1F5F9; }
    html[data-theme="dark"] .so-ti:hover, [data-theme="dark"] .so-ti:hover { background: #182330; }
    html[data-theme="dark"] .so-ti.num, [data-theme="dark"] .so-ti.num { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .so-ti.num:focus, [data-theme="dark"] .so-ti.num:focus { background: #182330; border-color: #00A878; }
    html[data-theme="dark"] .ro-cell, [data-theme="dark"] .ro-cell { background: #151F2B; color: #94A3B8; }
    html[data-theme="dark"] .so-btn-primary, [data-theme="dark"] .so-btn-primary { background: #00A878; box-shadow: 0 2px 6px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-btn-primary:hover:not(:disabled), [data-theme="dark"] .so-btn-primary:hover:not(:disabled) { background: #008f66; box-shadow: 0 4px 12px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .ro-cell.green, [data-theme="dark"] .ro-cell.green { color: #34D399; }
    html[data-theme="dark"] .so-btn-ghost, [data-theme="dark"] .so-btn-ghost { background: #182330; border-color: #263445; color: #CBD5E1; }
    html[data-theme="dark"] .so-btn-ghost:hover, [data-theme="dark"] .so-btn-ghost:hover { background: #223042; }
    html[data-theme="dark"] .so-sum-label, [data-theme="dark"] .so-sum-label { color: #94A3B8; }
    html[data-theme="dark"] .so-sum-input, [data-theme="dark"] .so-sum-input { background: #151F2B; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-sum-input.editable, [data-theme="dark"] .so-sum-input.editable { background: #182330; border-color: #263445; color: #F1F5F9; }
    html[data-theme="dark"] .so-sum-input.bold, [data-theme="dark"] .so-sum-input.bold { color: #F1F5F9; }
    html[data-theme="dark"] .so-divider, [data-theme="dark"] .so-divider { border-color: #1E293B; }
    html[data-theme="dark"] .so-disc-card, [data-theme="dark"] .so-disc-card { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .so-disc-head, [data-theme="dark"] .so-disc-head { color: #F1F5F9; }
    html[data-theme="dark"] .so-footer, [data-theme="dark"] .so-footer { background: #0D141D; border-color: #263445; }

    /* Dark Theme Missing Table Overrides */
    html[data-theme="dark"] .so-table th, [data-theme="dark"] .so-table th { background: #111A24 !important; color: #94A3B8 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-table td, [data-theme="dark"] .so-table td { border-color: #1E293B !important; background: #0B1118 !important; }
    html[data-theme="dark"] .so-ti, [data-theme="dark"] .so-ti { color: #F1F5F9 !important; border-color: #263445 !important; background: #0B1118 !important; }
    html[data-theme="dark"] .so-ti.num, [data-theme="dark"] .so-ti.num { background: #111A24 !important; }
    html[data-theme="dark"] .so-ti:hover, [data-theme="dark"] .so-ti:focus { background: #111A24 !important; border-color: #00A878 !important; }
    html[data-theme="dark"] .so-sum-input, [data-theme="dark"] .so-sum-input { background: #111A24 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-table-wrap, [data-theme="dark"] .so-table-wrap { border-color: #263445 !important; }
    
    html[data-theme="dark"] .ql-toolbar, [data-theme="dark"] .ql-toolbar,
    html[data-theme="dark"] .ql-snow.ql-toolbar, [data-theme="dark"] .ql-snow.ql-toolbar { background: #111A24 !important; border-color: #263445 !important; color: #94A3B8 !important; }
    
    html[data-theme="dark"] .ql-container, [data-theme="dark"] .ql-container,
    html[data-theme="dark"] .ql-snow.ql-container, [data-theme="dark"] .ql-snow.ql-container { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    
    html[data-theme="dark"] .ql-editor, [data-theme="dark"] .ql-editor { color: #F1F5F9 !important; background: #0B1118 !important; }
    html[data-theme="dark"] .ql-picker-label, [data-theme="dark"] .ql-picker-label { color: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-stroke, [data-theme="dark"] .ql-snow .ql-stroke { stroke: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-fill, [data-theme="dark"] .ql-snow .ql-fill { fill: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-picker, [data-theme="dark"] .ql-snow .ql-picker { color: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-picker-options, [data-theme="dark"] .ql-snow .ql-picker-options { background: #111A24 !important; border-color: #263445 !important; }
    
    html[data-theme="dark"] .ro-cell, [data-theme="dark"] .ro-cell { background: #111A24 !important; color: #94A3B8 !important; }
    html[data-theme="dark"] .search-as-you-type-input-box, [data-theme="dark"] .search-as-you-type-input-box { background: #0B1118 !important; color: #F1F5F9 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-ti::placeholder, [data-theme="dark"] .so-ti::placeholder { color: #64748B !important; }
    html[data-theme="dark"] .so-input, [data-theme="dark"] .so-input { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-input input, [data-theme="dark"] .so-input input { background: transparent !important; color: #F1F5F9 !important; border: none !important; }
    html[data-theme="dark"] .so-input::placeholder, [data-theme="dark"] .so-input::placeholder { color: #475569 !important; }
    html[data-theme="dark"] .so-select, [data-theme="dark"] .so-select { background: #151F2B !important; border-color: #263445 !important; color: #CBD5E1 !important; }
    html[data-theme="dark"] .so-select:focus, [data-theme="dark"] .so-select:focus { border-color: #00A878 !important; box-shadow: 0 0 0 3px rgba(0,168,120,0.15) !important; }
    html[data-theme="dark"] .so-select option, [data-theme="dark"] .so-select option { background: #111A24 !important; color: #CBD5E1 !important; }
    html[data-theme="dark"] select.so-input, [data-theme="dark"] select.so-input { background: #151F2B !important; border-color: #263445 !important; color: #CBD5E1 !important; }
    html[data-theme="dark"] select.so-input option, [data-theme="dark"] select.so-input option { background: #111A24 !important; color: #CBD5E1 !important; }
    html[data-theme="dark"] .so-shell select, [data-theme="dark"] .so-shell select { background: #151F2B !important; border-color: #263445 !important; color: #CBD5E1 !important; }
    html[data-theme="dark"] .so-shell select option, [data-theme="dark"] .so-shell select option { background: #111A24 !important; color: #CBD5E1 !important; }
    html[data-theme="dark"] .so-shell select option:checked, [data-theme="dark"] .so-shell select option:checked { background: linear-gradient(#1E293B, #1E293B) !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-shell select option:hover, [data-theme="dark"] .so-shell select option:hover { background: linear-gradient(#1E293B, #1E293B) !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-select option:checked, [data-theme="dark"] .so-select option:checked { background: linear-gradient(#1E293B, #1E293B) !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-select option:hover, [data-theme="dark"] .so-select option:hover { background: linear-gradient(#1E293B, #1E293B) !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-btn-create option:checked, [data-theme="dark"] .so-btn-create option:checked { background: linear-gradient(#1E293B, #1E293B) !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-btn-create option:hover, [data-theme="dark"] .so-btn-create option:hover { background: linear-gradient(#1E293B, #1E293B) !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-shell input, [data-theme="dark"] .so-shell input { background: #151F2B !important; border-color: #263445 !important; color: #CBD5E1 !important; }
    html[data-theme="dark"] .so-shell input::placeholder, [data-theme="dark"] .so-shell input::placeholder { color: #475569 !important; }
    html[data-theme="dark"] .workspace-empty-grid-notice, [data-theme="dark"] .workspace-empty-grid-notice { background: #0B1118 !important; border-color: #263445 !important; color: #94A3B8 !important; }

    /* Custom Terms and Conditions Overrides */
    html[data-theme="dark"] .custom-terms-wrapper .so-fg > div:nth-child(2), [data-theme="dark"] .custom-terms-wrapper .so-fg > div:nth-child(2) { background: #111A24 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .custom-terms-wrapper div[contenteditable], [data-theme="dark"] .custom-terms-wrapper div[contenteditable] { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .custom-terms-wrapper select, [data-theme="dark"] .custom-terms-wrapper select { background: #0B1118 !important; color: #F1F5F9 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .custom-terms-wrapper button, [data-theme="dark"] .custom-terms-wrapper button { color: #94A3B8 !important; }
  
  /* PAGE LAYOUT */
  .so-page-body { flex: 1; overflow-y: auto; display: flex; flex-direction: column; min-height: 0; }
  .so-page-body::-webkit-scrollbar { width: 6px; }
  .so-page-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  
  .so-layout { display: flex; gap: 28px; padding: 28px 32px 40px; max-width: 1500px; margin: 0 auto; width: 100%; align-items: flex-start; box-sizing: border-box; }
  .so-main-column { flex: 1 1 0; min-width: 0; }
  .so-summary-column { flex: 0 0 300px; min-width: 280px; position: sticky; top: 0; display: flex; flex-direction: column; gap: 16px; }
  
  .so-summary-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 1px 4px rgba(15,23,42,0.05); overflow: hidden; }
  .so-summary-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; }
  .so-summary-icon { width: 28px; height: 28px; border-radius: 7px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .so-summary-title { font-family: 'DM Sans', sans-serif; font-size: 12.5px; font-weight: 700; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: 0.04em; }
  .so-summary-item { margin-bottom: 10px; }
  .so-summary-item:last-child { margin-bottom: 0; }
  .so-summary-label { font-size: 10.5px; color: #94a3b8; text-transform: uppercase; font-weight: 600; margin-bottom: 3px; letter-spacing: 0.04em; }
  .so-summary-val { font-size: 13px; font-weight: 500; color: #1e293b; word-break: break-word; line-height: 1.4; }
  .so-summary-val.bold { font-weight: 700; font-size: 14px; color: #0f172a; }
  
  .so-summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .so-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }
  .so-status-badge.draft { background: #fef9c3; color: #854d0e; border: 1px solid #fde68a; }
  .so-status-badge.submitted { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
  .so-status-badge.cancelled { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }
  .so-status-badge.default { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
  .so-status-dot-sm { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
  .so-status-dot-sm.draft { background: #f59e0b; }
  .so-status-dot-sm.submitted { background: #22c55e; }
  .so-status-dot-sm.cancelled { background: #ef4444; }
  .so-status-dot-sm.default { background: #94a3b8; }

  .so-fin-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
  .so-fin-row:last-child { border-bottom: none; padding-bottom: 0; }
  .so-fin-label { font-size: 11.5px; color: #64748b; font-weight: 500; }
  .so-fin-val { font-size: 13px; font-weight: 600; color: #0f172a; }
  .so-fin-grand { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding: 10px 14px; background: linear-gradient(135deg, #eff6ff, #dbeafe); border-radius: 8px; border: 1px solid #bfdbfe; }
  .so-fin-grand-label { font-size: 12px; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 0.04em; }
  .so-fin-grand-val { font-size: 16px; font-weight: 800; color: #1d4ed8; }

  /* Tabs Bar */
  .so-tabs-bar { width: 100%; background: #ffffff; padding: 12px 32px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 8px; box-sizing: border-box; overflow-x: auto; flex-shrink: 0; scrollbar-width: none; }
  .so-tabs-bar::-webkit-scrollbar { display: none; }
  .so-tab-item { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 8px; background: transparent; border: 1px solid transparent; cursor: pointer; transition: all 0.18s ease; white-space: nowrap; }
  .so-tab-item:hover { background: #f8fafc; border-color: #e2e8f0; }
  .so-tab-item.active { background: #eff6ff; border-color: #bfdbfe; }
  .so-tab-num { width: 22px; height: 22px; border-radius: 6px; background: #eff6ff; color: #3b82f6; border: 1px solid rgba(59,130,246,0.25); font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; font-family: 'DM Sans', sans-serif; transition: all 0.18s; flex-shrink: 0; }
  .so-tab-item.active .so-tab-num { background: #2563eb; color: #ffffff; border-color: #2563eb; }
  .so-tab-label { font-size: 13px; font-weight: 600; color: #475569; font-family: 'DM Sans', sans-serif; }
  .so-tab-item.active .so-tab-label { color: #1d4ed8; font-weight: 700; }

  @media (max-width: 1024px) {
    .so-layout { flex-direction: column; padding: 20px; gap: 20px; align-items: stretch; }
  .so-main-column { width: 100%; flex: 1 1 auto; }
    .so-summary-column { flex: 1 1 auto; width: 100%; min-width: 0; position: static; }
    .so-tabs-bar { padding: 10px 20px; }
  }
  @media (max-width: 767px) {
    .so-layout { padding: 14px; }
    .so-tabs-bar { padding: 8px 14px; }
    .so-fin-grand-val { font-size: 14px; }
  }
  
  /* Summary dark mode */
  html[data-theme="dark"] .so-page-body, [data-theme="dark"] .so-page-body { background: #0B1118; }
  html[data-theme="dark"] .so-tabs-bar, [data-theme="dark"] .so-tabs-bar { background: #111A24; border-color: #263445; }
  html[data-theme="dark"] .so-tab-item:hover, [data-theme="dark"] .so-tab-item:hover { background: #182330; border-color: #263445; }
  html[data-theme="dark"] .so-tab-item.active, [data-theme="dark"] .so-tab-item.active { background: rgba(0,168,120,0.12); border-color: #00A878; }
  html[data-theme="dark"] .so-tab-num, [data-theme="dark"] .so-tab-num { background: rgba(0,168,120,0.12); color: #34D399; border-color: rgba(0,168,120,0.3); }
  html[data-theme="dark"] .so-tab-item.active .so-tab-num, [data-theme="dark"] .so-tab-item.active .so-tab-num { background: #00A878; color: #fff; border-color: #00A878; }
  html[data-theme="dark"] .so-tab-label, [data-theme="dark"] .so-tab-label { color: #94A3B8; }
  html[data-theme="dark"] .so-tab-item.active .so-tab-label, [data-theme="dark"] .so-tab-item.active .so-tab-label { color: #34D399; }
  
  html[data-theme="dark"] .so-summary-card, [data-theme="dark"] .so-summary-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
  html[data-theme="dark"] .so-summary-card-header, [data-theme="dark"] .so-summary-card-header { border-color: #1E293B; }
  html[data-theme="dark"] .so-summary-title, [data-theme="dark"] .so-summary-title { color: #CBD5E1; }
  html[data-theme="dark"] .so-summary-label, [data-theme="dark"] .so-summary-label { color: #64748B; }
  html[data-theme="dark"] .so-summary-val, [data-theme="dark"] .so-summary-val { color: #F1F5F9; }
  html[data-theme="dark"] .so-summary-val.bold, [data-theme="dark"] .so-summary-val.bold { color: #F8FAFC; }
  html[data-theme="dark"] .so-fin-row, [data-theme="dark"] .so-fin-row { border-color: #1E293B; }
  html[data-theme="dark"] .so-fin-label, [data-theme="dark"] .so-fin-label { color: #64748B; }
  html[data-theme="dark"] .so-fin-val, [data-theme="dark"] .so-fin-val { color: #F1F5F9; }
  html[data-theme="dark"] .so-fin-grand, [data-theme="dark"] .so-fin-grand { background: rgba(0,168,120,0.1); border-color: rgba(0,168,120,0.3); }
  html[data-theme="dark"] .so-fin-grand-label, [data-theme="dark"] .so-fin-grand-label { color: #34D399; }
  html[data-theme="dark"] .so-fin-grand-val, [data-theme="dark"] .so-fin-grand-val { color: #34D399; }
  html[data-theme="dark"] .so-status-badge.draft, [data-theme="dark"] .so-status-badge.draft { background: rgba(245,158,11,0.12); color: #FCD34D; border-color: rgba(245,158,11,0.3); }
  html[data-theme="dark"] .so-status-badge.submitted, [data-theme="dark"] .so-status-badge.submitted { background: rgba(34,197,94,0.12); color: #34D399; border-color: rgba(34,197,94,0.3); }
  html[data-theme="dark"] .so-status-badge.cancelled, [data-theme="dark"] .so-status-badge.cancelled { background: rgba(239,68,68,0.12); color: #F87171; border-color: rgba(239,68,68,0.3); }
  html[data-theme="dark"] .so-status-badge.default, [data-theme="dark"] .so-status-badge.default { background: #182330; color: #94A3B8; border-color: #263445; }
  html[data-theme="dark"] .so-layout, [data-theme="dark"] .so-layout { background: #0B1118; }

  /* ===== ACCORDION LIVE SUMMARY ===== */
  .ls-panel { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow-y: auto; max-height: calc(100vh - 120px); box-shadow: 0 1px 4px rgba(15,23,42,0.06); scrollbar-width: none; -ms-overflow-style: none; }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 16px 11px; border-bottom: 1px solid #f1f5f9; }
  .ls-panel-title-wrap { display: flex; align-items: center; gap: 7px; }
  .ls-panel-icon { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 6px; flex-shrink: 0; }
  .ls-panel-heading { font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.06em; font-family: 'DM Sans', sans-serif; }
  .ls-panel-id { font-size: 11px; font-weight: 600; color: #94a3b8; letter-spacing: 0.02em; }

  .ls-section { border-bottom: 1px solid #f1f5f9; }
  .ls-section:last-child { border-bottom: none; }
  .ls-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; cursor: pointer; transition: background 0.15s ease; gap: 8px; user-select: none; }
  .ls-row:hover { background: #f8fafc; }
  .ls-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .ls-row-icon { width: 22px; height: 22px; border-radius: 5px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .ls-row-label { font-size: 12.5px; font-weight: 600; color: #334155; font-family: 'DM Sans', sans-serif; white-space: nowrap; }
  .ls-row-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
  .ls-row-preview { font-size: 11.5px; font-weight: 600; color: #64748b; white-space: nowrap; max-width: 100px; overflow: hidden; text-overflow: ellipsis; }
  .ls-chevron { width: 14px; height: 14px; color: #94a3b8; flex-shrink: 0; transition: transform 0.22s cubic-bezier(0.4,0,0.2,1); }
  .ls-chevron.open { transform: rotate(90deg); }

  .ls-body { overflow: hidden; max-height: 0; transition: max-height 0.28s cubic-bezier(0.4,0,0.2,1); }
  .ls-body.open { max-height: 600px; }
  .ls-body-inner { padding: 4px 16px 12px; border-top: 1px solid #f1f5f9; }
  .ls-kv { display: flex; justify-content: space-between; align-items: baseline; padding: 5px 0; border-bottom: 1px solid #f8fafc; gap: 8px; }
  .ls-kv:last-child { border-bottom: none; }
  .ls-k { font-size: 11px; color: #94a3b8; font-weight: 500; white-space: nowrap; }
  .ls-v { font-size: 12px; font-weight: 600; color: #1e293b; text-align: right; word-break: break-word; max-width: 150px; }
  .ls-grand-box { margin-top: 8px; padding: 8px 12px; background: linear-gradient(135deg, #eff6ff, #dbeafe); border-radius: 7px; border: 1px solid #bfdbfe; display: flex; justify-content: space-between; align-items: center; }
  .ls-grand-label { font-size: 10.5px; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 0.05em; }
  .ls-grand-val { font-size: 14px; font-weight: 800; color: #1d4ed8; }

  /* Dark mode accordion */
  html[data-theme="dark"] .ls-panel, [data-theme="dark"] .ls-panel { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .ls-panel-head, [data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-heading, [data-theme="dark"] .ls-panel-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-panel-id, [data-theme="dark"] .ls-panel-id { color: #475569; }
  html[data-theme="dark"] .ls-section, [data-theme="dark"] .ls-section { border-color: #1E293B; }
  html[data-theme="dark"] .ls-row:hover, [data-theme="dark"] .ls-row:hover { background: #182330; }
  html[data-theme="dark"] .ls-row-label, [data-theme="dark"] .ls-row-label { color: #CBD5E1; }
  html[data-theme="dark"] .ls-row-preview, [data-theme="dark"] .ls-row-preview { color: #64748B; }
  html[data-theme="dark"] .ls-chevron, [data-theme="dark"] .ls-chevron { color: #475569; }
  html[data-theme="dark"] .ls-body-inner, [data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
  html[data-theme="dark"] .ls-kv, [data-theme="dark"] .ls-kv { border-color: #182330; }
  html[data-theme="dark"] .ls-k, [data-theme="dark"] .ls-k { color: #475569; }
  html[data-theme="dark"] .ls-v, [data-theme="dark"] .ls-v { color: #F1F5F9; }
  html[data-theme="dark"] .ls-grand-box, [data-theme="dark"] .ls-grand-box { background: rgba(0,168,120,0.1); border-color: rgba(0,168,120,0.28); }
  html[data-theme="dark"] .ls-grand-label, [data-theme="dark"] .ls-grand-label { color: #34D399; }
  html[data-theme="dark"] .ls-grand-val, [data-theme="dark"] .ls-grand-val { color: #34D399; }

  /* Record Actions in sidebar */
  .ls-record-wrap { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(15,23,42,0.06); }
  .ls-record-head { display: flex; align-items: center; gap: 8px; padding: 13px 16px 11px; border-bottom: 1px solid #f1f5f9; }
  .ls-record-heading { font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.06em; font-family: 'DM Sans', sans-serif; }
  .ls-record-body { padding: 8px 0 4px; }
  html[data-theme="dark"] .ls-record-wrap, [data-theme="dark"] .ls-record-wrap { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .ls-record-head, [data-theme="dark"] .ls-record-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon { background: rgba(0, 168, 120, 0.15) !important; }
  html[data-theme="dark"] .ls-panel-icon svg, html[data-theme="dark"] .ls-row-icon svg { stroke: #34D399 !important; }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #CBD5E1; }
  
  /* Overrides for RecordSidebar inline styles */
  .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
  .ls-record-body > div > div { border-bottom-color: #f1f5f9 !important; }
  html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body span { color: #CBD5E1 !important; }
  html[data-theme="dark"] .ls-record-body svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button { background: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body button svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button:hover { background: #334155 !important; }
  html[data-theme="dark"] .ls-record-body .ls-panel-icon svg { stroke: #34D399 !important; }
  html[data-theme="dark"] .ls-record-body .ls-panel-icon { background: rgba(0, 168, 120, 0.15) !important; }
  
  .cancel-btn {
    background-color: #e3242b;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 0 16px;
    height: 30px;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }
  
  .cancel-btn:hover {
    background-color: rgba(227, 36, 43, 0.8);
    transform: scale(0.98);
  }

  /* More Actions Dropdown Menu */
  .terr-dropdown-menu { background: #ffffff; border: 1px solid #e2e8f0; }
  .terr-dropdown-item { color: #0f172a; border-bottom: 1px solid #f1f5f9; }
  .terr-dropdown-item:hover { background: #f8fafc; color: #2563eb; }
  html[data-theme="dark"] .terr-dropdown-menu, [data-theme="dark"] .terr-dropdown-menu { background: #151d27 !important; border-color: #263044 !important; }
  html[data-theme="dark"] .terr-dropdown-item, [data-theme="dark"] .terr-dropdown-item { color: #f8fafc !important; border-bottom-color: #1e2638 !important; }
  html[data-theme="dark"] .terr-dropdown-item:hover, [data-theme="dark"] .terr-dropdown-item:hover { background: #1e293b !important; color: #38bdf8 !important; }
`;

function CreateDropdown({ options = [], onChange }) {
    const [open, setOpen] = React.useState(false);
    const ref = React.useRef(null);

    React.useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
            <button
                type="button"
                onClick={() => setOpen(v => !v)}
                className="top-create-dropdown-btn"
                style={{
                    height: '32px', padding: '0 12px',
                    background: 'var(--clp-card-bg, #ffffff)',
                    border: '1px solid var(--clp-border, #e2e8f0)',
                    borderRadius: '8px',
                    fontSize: '12px', fontWeight: 600,
                    color: 'var(--clp-text-primary, #0f172a)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '6px'
                }}
            >
                <Plus size={13} />
                <span>Create</span>
                <ChevronDown size={13} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
            </button>
            {open && (
                <div style={{
                    position: 'absolute', top: '100%', left: 0, zIndex: 9999,
                    background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)', marginTop: '4px', overflow: 'hidden',
                    display: 'flex', flexDirection: 'column', width: 'max-content', minWidth: '100%'
                }} className="create-dropdown-menu">
                    {options.map(o => (
                        <div
                            key={o.value}
                            onClick={() => { onChange(o.value); setOpen(false); }}
                            className="create-dropdown-option"
                        >
                            {o.label}
                        </div>
                    ))}
                </div>
            )}
            <style>{`
        .create-dropdown-option { padding: 10px 14px; font-size: 13px; cursor: pointer; color: #0f172a; transition: background 0.15s; background: transparent; white-space: nowrap; }
        .create-dropdown-option:hover { background: #f1f5f9; }
        
        html[data-theme="dark"] .so-btn-create, [data-theme="dark"] .so-btn-create { background: rgba(9, 146, 104, 0.15) !important; border-color: rgba(9, 146, 104, 0.3) !important; color: #34D399 !important; }
        html[data-theme="dark"] .create-dropdown-menu, [data-theme="dark"] .create-dropdown-menu { background: #182330 !important; border-color: #263445 !important; }
        html[data-theme="dark"] .create-dropdown-option, [data-theme="dark"] .create-dropdown-option { color: #CBD5E1 !important; }
        html[data-theme="dark"] .create-dropdown-option:hover, [data-theme="dark"] .create-dropdown-option:hover { background: #223042 !important; color: #F1F5F9 !important; }
      `}</style>
        </div>
    );
}

const DetailsMaterialRequest = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [activeSection, setActiveSection] = useState(() => {
        return sessionStorage.getItem(`mrDetailActiveSection_${id}`) || "details";
    });
    const [openSection, setOpenSection] = useState("general");
    const [purchaseOrderCount, setPurchaseOrderCount] = useState(0);
    const [supplierQuotationCount, setSupplierQuotationCount] = useState(0);
    const [poList, setPoList] = useState([]);
    const [sqList, setSqList] = useState([]);

    const [formData, setFormData] = useState({
        series: "MAT-MR-.YYYY.-",
        transaction_date: "",
        purpose: "",
        required_by: "",
        price_list: "",
        terms: "",
        terms_and_conditions_content: "",
        company: "",
        custom_fields: {}
    });

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const [isMrIdCopied, setIsMrIdCopied] = useState(false);

    const saveDetailDraftForReturn = () => {
        try {
            sessionStorage.setItem(`mrDetailFormDraft_${id}`, JSON.stringify(formData));
            sessionStorage.setItem(`mrDetailItemsDraft_${id}`, JSON.stringify(items));
            sessionStorage.setItem(`mrDetailActiveSection_${id}`, activeSection);
        } catch (e) { }
    };

    const clearDetailReturnDrafts = () => {
        sessionStorage.removeItem(`mrDetailFormDraft_${id}`);
        sessionStorage.removeItem(`mrDetailItemsDraft_${id}`);
        sessionStorage.removeItem(`mrDetailActiveSection_${id}`);
        sessionStorage.removeItem(`mrDetailTargetField_${id}`);
        sessionStorage.removeItem(`mrDetailRowReturnIndex_${id}`);
        sessionStorage.removeItem(`mrDetailRowTargetField_${id}`);
    };

    const navigateToCreateFromMRDetail = (path, targetField, rowIndex = null) => {
        if (isReadOnly) return;
        saveDetailDraftForReturn();
        try {
            if (rowIndex !== null) {
                sessionStorage.setItem(`mrDetailRowReturnIndex_${id}`, String(rowIndex));
                sessionStorage.setItem(`mrDetailRowTargetField_${id}`, targetField);
            } else {
                sessionStorage.setItem(`mrDetailTargetField_${id}`, targetField);
            }
        } catch (e) { }
        const returnPath = `${location.pathname}${location.search || ''}`;
        if (path === "/items/new") {
            sessionStorage.setItem("itemTableReturnUrl", returnPath);
            navigate("/items/new");
        } else {
            navigate(path, { state: { returnTo: returnPath, returnUrl: returnPath } });
        }
    };

    const materialRequestCustom = useDocTypeCustomization("Material Request", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields || {},
    });

    const resolvedTabs = React.useMemo(() => {
        const baseFormTabs = [
            { id: "details", label: materialRequestCustom?.getSectionLabel?.("details", "Details") || "Details", badge: "01" },
            { id: "terms", label: materialRequestCustom?.getSectionLabel?.("terms", "Terms") || "Terms", badge: "02" },
        ];
        const dynamicTabs = materialRequestCustom?.getDynamicStepConfig
            ? materialRequestCustom.getDynamicStepConfig(baseFormTabs, { includeReview: false })
            : baseFormTabs;
        return [
            ...dynamicTabs,
            { id: "connections", label: "Connections", badge: String(dynamicTabs.length + 1).padStart(2, "0") },
        ];
    }, [materialRequestCustom]);

    React.useEffect(() => {
        if (resolvedTabs.length > 0 && !resolvedTabs.some((t) => t.id === activeSection)) {
            setActiveSection(resolvedTabs[0].id);
        }
    }, [resolvedTabs, activeSection]);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("material-request-detail-form");
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const handleCustomFieldChange = (fieldname, value) => {
        if (isReadOnly) return;
        setFormData(prev => ({
            ...prev,
            custom_fields: {
                ...(prev.custom_fields || {}),
                [fieldname]: value
            }
        }));
        setIsDirty(true);
    };

    const renderCustomFieldsForSection = (sectionKey) => {
        const fields = materialRequestCustom?.getSectionCustomFields(sectionKey) || [];
        return fields.map((cf) => (
            <div key={cf.fieldname} className="so-fg" data-fieldname={cf.fieldname}>
                <DynamicCustomField
                    field={cf}
                    value={formData.custom_fields?.[cf.fieldname]}
                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                    disabled={isReadOnly || cf.read_only}
                />
            </div>
        ));
    };

    const [items, setItems] = useState([]);
    const [isDirty, setIsDirty] = useState(false);
    const [docStatus, setDocStatus] = useState("Draft");
    const [loading, setLoading] = useState(true);
    const [selectedRows, setSelectedRows] = useState(new Set());
    const [warehouses, setWarehouses] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [availableItems, setAvailableItems] = useState([]);
    const [availableTerms, setAvailableTerms] = useState([]);
    const [uoms, setUoms] = useState([]);
    const [projects, setProjects] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [customizeRowIndex, setCustomizeRowIndex] = useState(null);
    const [assignedTo, setAssignedTo] = useState("");
    const [assignedToName, setAssignedToName] = useState("");
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [tags, setTags] = useState([]);
    const [showAddToDoModal, setShowAddToDoModal] = useState(false);

    const handleRowAction = (action, index) => {
        if (action === 'delete') {
            const newItems = [...items];
            newItems.splice(index, 1);
            setItems(newItems);
            setCustomizeRowIndex(null);
            setIsDirty(true);
        } else if (action === 'insertBelow') {
            const newItems = [...items];
            newItems.splice(index + 1, 0, { ...newItems[index], id: Date.now() + Math.random() });
            setItems(newItems);
            setIsDirty(true);
        } else if (action === 'insertAbove') {
            const newItems = [...items];
            newItems.splice(index, 0, { ...newItems[index], id: Date.now() + Math.random() });
            setItems(newItems);
            setIsDirty(true);
            setCustomizeRowIndex(index + 1);
        } else if (action === 'duplicate') {
            const newItems = [...items];
            newItems.splice(index + 1, 0, { ...newItems[index], id: Date.now() + Math.random() });
            setItems(newItems);
            setIsDirty(true);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        fetch(`${window.location.origin.replace(':5173', ':8000')}/api/warehouses?limit=1000`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(r => r.ok ? r.json() : [])
            .then(data => setWarehouses(Array.isArray(data) ? data : []))
            .catch(() => { });
    }, []);

    const toggleRowSelect = (index) => {
        if (isReadOnly) return;
        setSelectedRows(prev => {
            const next = new Set(prev);
            if (next.has(index)) next.delete(index); else next.add(index);
            return next;
        });
    };

    const deleteSelectedRows = () => {
        if (isReadOnly) return;
        setItems(items.filter((_, i) => !selectedRows.has(i)));
        setSelectedRows(new Set());
        setIsDirty(true);
    };

    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    useEffect(() => {
        const fetchDoc = async () => {
            try {
                const res = await getMaterialRequest(id);
                const savedFormDraft = sessionStorage.getItem(`mrDetailFormDraft_${id}`);
                const savedItemsDraft = sessionStorage.getItem(`mrDetailItemsDraft_${id}`);
                const formTargetField = sessionStorage.getItem(`mrDetailTargetField_${id}`);
                const rowTargetField = sessionStorage.getItem(`mrDetailRowTargetField_${id}`);
                const rowTargetIdxStr = sessionStorage.getItem(`mrDetailRowReturnIndex_${id}`);
                const rowTargetIdx = rowTargetIdxStr !== null ? parseInt(rowTargetIdxStr, 10) : NaN;

                const createdItemRaw = sessionStorage.getItem("itemTableCreatedItem");
                const createdUomRaw = sessionStorage.getItem("newlyCreatedUom") || sessionStorage.getItem("newlyCreatedUOM");
                const createdWarehouse = sessionStorage.getItem("newlyCreatedWarehouse");
                const createdCustomer = sessionStorage.getItem("newlyCreatedCustomer");
                const createdPriceList = sessionStorage.getItem("newlyCreatedPriceList");

                let createdItemObj = null;
                if (createdItemRaw) {
                    try {
                        const parsed = JSON.parse(createdItemRaw);
                        createdItemObj = parsed?.data || parsed;
                    } catch (e) { }
                }
                let createdUomValue = createdUomRaw || "";
                if (createdUomRaw && createdUomRaw.trim().startsWith("{")) {
                    try {
                        const parsedUom = JSON.parse(createdUomRaw);
                        createdUomValue = parsedUom.uom_name || parsedUom.name || "";
                    } catch (e) { }
                }

                let nextForm = {
                    series: res.series || "MAT-MR-.YYYY.-",
                    transaction_date: res.transaction_date ? res.transaction_date.split('T')[0] : "",
                    purpose: res.purpose || "",
                    required_by: res.required_by ? res.required_by.split('T')[0] : "",
                    price_list: res.price_list || "",
                    terms: res.terms || "",
                    terms_and_conditions_content: res.terms_and_conditions_content || "",
                    company: res.company || "",
                    set_target_warehouse: res.set_target_warehouse || res.custom_fields?.set_target_warehouse || res.items?.[0]?.target_warehouse || "",
                    set_source_warehouse: res.set_source_warehouse || res.custom_fields?.set_source_warehouse || res.items?.[0]?.source_warehouse || "",
                    custom_fields: res.custom_fields || {}
                };

                if (savedFormDraft) {
                    try {
                        nextForm = { ...nextForm, ...JSON.parse(savedFormDraft) };
                        setIsDirty(true);
                    } catch (e) { }
                }

                if (formTargetField) {
                    if (formTargetField === "company" && createdCustomer) {
                        setCustomers(prev => prev.some(c => c.customer_name === createdCustomer) ? prev : [...prev, { customer_name: createdCustomer }]);
                        nextForm.company = createdCustomer;
                        setIsDirty(true);
                    } else if (formTargetField === "price_list" && createdPriceList) {
                        setPriceLists(prev => prev.some(p => p.price_list_name === createdPriceList) ? prev : [...prev, { price_list_name: createdPriceList }]);
                        nextForm.price_list = createdPriceList;
                        setIsDirty(true);
                    } else if ((formTargetField === "set_target_warehouse" || formTargetField === "set_source_warehouse") && createdWarehouse) {
                        setWarehouses(prev => prev.some(w => w.warehouse_name === createdWarehouse) ? prev : [...prev, { warehouse_name: createdWarehouse }]);
                        nextForm[formTargetField] = createdWarehouse;
                        setIsDirty(true);
                    }
                }

                let nextItems = res.items || [];
                if (savedItemsDraft) {
                    try {
                        const parsedItems = JSON.parse(savedItemsDraft);
                        if (Array.isArray(parsedItems)) {
                            nextItems = parsedItems;
                            setIsDirty(true);
                        }
                    } catch (e) { }
                }

                if (!Number.isNaN(rowTargetIdx) && rowTargetField) {
                    let resolvedVal = null;
                    if (rowTargetField === "item_code" && createdItemObj) {
                        resolvedVal = createdItemObj.item_code || createdItemObj.name || "";
                        if (resolvedVal) {
                            setAvailableItems(prev => prev.some(i => i.item_code === resolvedVal) ? prev : [...prev, createdItemObj]);
                        }
                    } else if (rowTargetField === "uom" && createdUomValue) {
                        resolvedVal = createdUomValue;
                        setUoms(prev => prev.some(u => u.uom_name === createdUomValue) ? prev : [...prev, { uom_name: createdUomValue }]);
                    } else if ((rowTargetField === "target_warehouse" || rowTargetField === "source_warehouse") && createdWarehouse) {
                        resolvedVal = createdWarehouse;
                        setWarehouses(prev => prev.some(w => w.warehouse_name === createdWarehouse) ? prev : [...prev, { warehouse_name: createdWarehouse }]);
                    }

                    if (resolvedVal) {
                        nextItems = nextItems.map((row, idx) => {
                            if (idx !== rowTargetIdx) return row;
                            const updated = { ...row, [rowTargetField]: resolvedVal };
                            if (rowTargetField === "item_code" && createdItemObj) {
                                const uomVal = createdItemObj.stock_uom_name || createdItemObj.stock_uom_id || createdItemObj.stock_uom || createdItemObj.uom || "";
                                if (uomVal && !updated.uom) updated.uom = uomVal;
                            }
                            return updated;
                        });
                        setIsDirty(true);
                    }
                }

                setFormData(nextForm);
                setItems(nextItems);
                setDocStatus(res.status || res.doc_status || "Draft");

                setTimeout(() => {
                    clearDetailReturnDrafts();
                    sessionStorage.removeItem("itemTableCreatedItem");
                    sessionStorage.removeItem("newlyCreatedUom");
                    sessionStorage.removeItem("newlyCreatedUOM");
                    sessionStorage.removeItem("newlyCreatedWarehouse");
                    sessionStorage.removeItem("newlyCreatedCustomer");
                    sessionStorage.removeItem("newlyCreatedPriceList");
                }, 500);
            } catch (err) {
                alert("Error loading document.");
            } finally {
                setLoading(false);
            }
        };
        fetchDoc();

        const fetchConnections = async () => {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const base = window.location.origin.replace(':5173', ':8000');

            try {
                const poRes = await fetch(`${base}/api/purchase-orders`, { headers });
                if (poRes.ok) {
                    const poData = await poRes.json();
                    const poListAll = Array.isArray(poData) ? poData : (poData.data || []);
                    const linkedPOs = poListAll.filter(po =>
                        po.tags &&
                        po.tags.includes(`Material Request:${id}`) &&
                        (po.status === "Submitted" || po.doc_status === "Submitted")
                    );
                    setPoList(linkedPOs);
                    setPurchaseOrderCount(linkedPOs.length);
                }

                const sqRes = await fetch(`${base}/api/supplier-quotations`, { headers });
                if (sqRes.ok) {
                    const sqData = await sqRes.json();
                    const sqListAll = Array.isArray(sqData) ? sqData : (sqData.data || []);
                    const linkedSQs = sqListAll.filter(sq =>
                        sq.tags &&
                        sq.tags.includes(`Material Request:${id}`) &&
                        (sq.status === "Submitted" || sq.doc_status === "Submitted")
                    );
                    setSqList(linkedSQs);
                    setSupplierQuotationCount(linkedSQs.length);
                }
            } catch (err) {
                console.error("Error fetching connections", err);
            }
        };
        fetchConnections();
    }, [id]);

    useEffect(() => {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        const base = window.location.origin.replace(':5173', ':8000');
        fetch(`${base}/api/warehouses?limit=1000`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setWarehouses(Array.isArray(data) ? data : []))
            .catch(() => { });
        fetch(`${base}/api/price-lists`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setPriceLists(Array.isArray(data) ? data : []))
            .catch(() => { });
        fetch(`${base}/api/items?limit=1000`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setAvailableItems(Array.isArray(data) ? data : []))
            .catch(() => { });
        fetch(`${base}/api/terms`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setAvailableTerms(Array.isArray(data) ? data : []))
            .catch(() => { });
        fetch(`${base}/api/uom`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setUoms(Array.isArray(data) ? data : []))
            .catch(() => { });
        fetch(`${base}/api/projects`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setProjects(Array.isArray(data) ? data : []))
            .catch(() => { });
        fetch(`${base}/api/cost-centers`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setCostCenters(Array.isArray(data) ? data : []))
            .catch(() => { });
        fetch(`${base}/api/accounts`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setAccounts(Array.isArray(data) ? data : []))
            .catch(() => { });
        fetch(`${base}/api/customers`, { headers })
            .then(r => r.ok ? r.json() : [])
            .then(data => setCustomers(Array.isArray(data) ? data : []))
            .catch(() => { });
    }, []);

    const handleInputChange = (e) => {
        if (isReadOnly) return;
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setIsDirty(true);
    };

    const handleItemChange = (index, field, value) => {
        if (isReadOnly) return;
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
        setIsDirty(true);
    };

    const addRow = () => {
        if (isReadOnly) return;
        setItems([...items, { id: Date.now(), item_code: "", required_by: "", quantity: 1, source_warehouse: "", target_warehouse: "", customer: "", uom: "Nos" }]);
        setIsDirty(true);
    };

    const removeRow = (index) => {
        if (isReadOnly) return;
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
        setIsDirty(true);
    };

    const addMultipleRows = () => {
        if (isReadOnly) return;
        const newRows = [
            { id: Date.now(), item_code: '', required_by: '', quantity: 1, source_warehouse: '', target_warehouse: '', customer: '', uom: 'Nos' },
            { id: Date.now() + 1, item_code: '', required_by: '', quantity: 1, source_warehouse: '', target_warehouse: '', customer: '', uom: 'Nos' },
        ];
        setItems([...items, ...newRows]);
        setIsDirty(true);
    };

    const handleSave = async () => {
        try {
            const mergedCustomFields = {
                ...(formData.custom_fields || {}),
                set_target_warehouse: formData.set_target_warehouse || "",
                set_source_warehouse: formData.set_source_warehouse || "",
            };
            const payload = { ...formData, custom_fields: mergedCustomFields, items: items, status: docStatus, doc_status: docStatus };
            await updateMaterialRequest(id, payload);
            setIsDirty(false);
            alert("Material Request updated successfully!");
        } catch (e) {
            alert("Error: " + e.message);
        }
    };

    const purpose = formData.purpose;
    const showSourceWarehouse = purpose === "Material Transfer" || purpose === "Material Issue";
    const showTargetWarehouse = purpose === "" || purpose === "Purchase" || purpose === "Material Transfer" || purpose === "Manufacture" || purpose === "Customer Provided";
    const showCustomer = purpose === "Customer Provided";

    const handleSubmit = async () => {
        if (isDirty) return alert("Please save changes before submitting.");
        if (!window.confirm("Are you sure you want to submit?")) return;

        try {
            const payload = {
                ...formData,
                items: items,
                doc_status: "Submitted",
                status: "Submitted"
            };
            await updateMaterialRequest(id, payload);
            setDocStatus("Submitted");
            alert("Material Request submitted successfully!");
        } catch (e) {
            alert("Error: " + e.message);
        }
    };

    const handleCancel = async () => {
        if (!window.confirm("Are you sure you want to cancel this document?")) return;

        try {
            const { cancelMaterialRequest } = await import('../../services/materialRequestService');
            await cancelMaterialRequest(id);
            setDocStatus("Cancelled");
            alert("Material Request cancelled successfully!");
        } catch (e) {
            alert("Error: " + e.message);
        }
    };

    const handleAmend = async () => {
        if (!window.confirm("Are you sure you want to amend this Material Request? It will revert to Draft.")) return;
        try {
            await updateMaterialRequest(id, { status: "Draft" });
            setDocStatus("Draft");
            setIsDirty(true);
        } catch (e) {
            alert("Error amending Material Request: " + e.message);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <>
            <div className="clp-page clp-page--detail so-shell">
                <style>{css}</style>

                {/* ---------- HEADER ---------- */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button type="button" className="uiverse-back-btn" onClick={() => { clearDetailReturnDrafts(); navigate("/material-requests"); }}>
                            <div className="green-box">
                                <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>
                        <div className="clp-title-row">
                            <h1 className="clp-title">
                                Material Request <span className="clp-lead-subtitle" style={{ fontSize: '12px', fontWeight: 400, color: 'var(--clp-text-muted)' }}>· {id || formData.series}</span>
                            </h1>
                            <div className="clp-status-pill" style={{ borderRadius: "6px" }}>
                                <div className="clp-status-dot" style={{ background: docStatus === 'Submitted' ? '#10B981' : docStatus === 'Cancelled' ? '#EF4444' : '#F59E0B' }} />
                                {docStatus === "Draft" && isDirty ? "Draft (Unsaved)" : docStatus}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">


                        {docStatus === 'Submitted' && (
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                                <CreateDropdown
                                    options={(function () {
                                        const p = formData.purpose;
                                        if (p === 'Material Transfer') {
                                            return [
                                                { label: 'Pick List', value: 'pick_list' },
                                                { label: 'Material Transfer', value: 'material_transfer' },
                                                { label: 'Material Transfer (In Transit)', value: 'material_transfer_in_transit' }
                                            ];
                                        } else if (p === 'Material Issue') {
                                            return [{ label: 'Issue Material', value: 'issue_material' }];
                                        } else if (p === 'Manufacture') {
                                            return [{ label: 'Work Order', value: 'work_order' }];
                                        } else if (p === 'Customer Provided') {
                                            return [{ label: 'Material Receipt', value: 'material_receipt' }];
                                        }
                                        return [
                                            { label: 'Purchase Order', value: 'po' },
                                            { label: 'Request for Quotation', value: 'rfq' },
                                            { label: 'Supplier Quotation', value: 'sq' },
                                        ];
                                    })()}
                                    onChange={(val) => {
                                        if (val === "po" || val === "sq") {
                                            const { series: _series, id: _id, doc_status: _docStatus, status: _status, ...cleanFormData } = formData;
                                            const mappedItems = (items || []).map(item => ({
                                                ...item,
                                                qty: Number(item.qty ?? item.quantity ?? 0),
                                            }));
                                            const statePayload = { state: { sourceData: { ...cleanFormData, items: mappedItems, tags: `Material Request:${id}` } } };
                                            if (val === "po") navigate("/purchase-orders/new", statePayload);
                                            if (val === "sq") navigate("/supplier-quotations/new", statePayload);
                                        }
                                        else if (val === "material_transfer" || val === "issue_material" || val === "material_receipt") {
                                            let entryType = "Material Transfer";
                                            if (val === "issue_material") entryType = "Material Issue";
                                            if (val === "material_receipt") entryType = "Material Receipt";

                                            const seItems = (items || []).map(item => ({
                                                item_code: item.item_code,
                                                qty: Number(item.qty ?? item.quantity ?? 0),
                                                uom: item.uom,
                                                source_warehouse_id: (val === "material_transfer" || val === "issue_material") ? (formData.set_source_warehouse || item.warehouse || "") : "",
                                                target_warehouse_id: (val === "material_transfer" || val === "material_receipt") ? (formData.set_target_warehouse || item.warehouse || "") : "",
                                                valuation_rate: item.rate || item.valuation_rate || 0,
                                                amount: item.amount || 0
                                            }));

                                            const sePayload = {
                                                state: {
                                                    sourceData: {
                                                        entry_type: entryType,
                                                        project: formData.project || "",
                                                        remarks: `Created from Material Request: ${id}`,
                                                        items: seItems,
                                                        company: formData.company || ""
                                                    }
                                                }
                                            };
                                            navigate("/stock-entries/new", sePayload);
                                        }
                                        else {
                                            // Not implemented yet - UI only
                                        }
                                    }}
                                />
                            </div>
                        )}
                        {docStatus === "Draft" && isDirty && (
                            <PermissionGuard doctype="Material Request" action="write">
                                <button className="primary-btn-3d clp-save-btn-compact" onClick={handleSave}>
                                    <div className="button-outer"><div className="button-inner"><span>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                        Save
                                    </span></div></div>
                                </button>
                            </PermissionGuard>
                        )}
                        {docStatus === "Draft" && !isDirty && (
                            <PermissionGuard doctype="Material Request" action="submit">
                                <button className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmit}>
                                    <div className="button-outer"><div className="button-inner"><span>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                        Submit
                                    </span></div></div>
                                </button>
                            </PermissionGuard>
                        )}
                        {docStatus === 'Submitted' && (
                            <PermissionGuard doctype="Material Request" action="cancel">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="clp-btn-action clp-btn-cancel"
                                >
                                    <span>Cancel</span>
                                </button>
                            </PermissionGuard>
                        )}
                        {docStatus === 'Cancelled' && (
                            <PermissionGuard doctype="Material Request" action="amend">
                                <button type="button" className="clp-btn-action clp-btn-amend" onClick={handleAmend}>
                                    <span>Amend</span>
                                </button>
                            </PermissionGuard>
                        )}
                    </div>
                </header>

                {/* TOP KPI METRICS STRIP */}
                <div className="clp-metric-strip">
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <Hash size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">MATERIAL REQUEST ID</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                                <span className="clp-metric-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {id || formData.series}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (id || formData.series) {
                                            navigator.clipboard.writeText(id || formData.series);
                                            setIsMrIdCopied(true);
                                            setTimeout(() => setIsMrIdCopied(false), 2000);
                                        }
                                    }}
                                    title="Copy Material Request ID"
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: isMrIdCopied ? '#10b981' : 'var(--clp-text-muted)',
                                        padding: '2px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                        borderRadius: '4px', flexShrink: 0
                                    }}
                                >
                                    {isMrIdCopied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <Package size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">TOTAL ITEMS</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {items.length} {items.length === 1 ? 'Item' : 'Items'}
                            </div>
                        </div>
                    </div>

                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <Calendar size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">REQUIRED BY</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {formData.required_by || 'Not Set'}
                            </div>
                        </div>
                    </div>

                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'rgba(100, 116, 139, 0.12)', color: 'var(--clp-text-secondary, #64748b)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <ClipboardList size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">PURPOSE</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {formData.purpose || '—'}
                            </div>
                        </div>
                    </div>

                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'rgba(100, 116, 139, 0.12)', color: 'var(--clp-text-secondary, #64748b)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <TrendingUp size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">STATUS &amp; WAREHOUSE</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {docStatus || 'Draft'} · {formData.set_target_warehouse || '—'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">

                            {/* ---------- MAIN CONTENT ---------- */}
                            <div className="clp-form-column">

                                <div className="clp-stepper-bar" style={{ padding: '0 0 16px 0', background: 'transparent' }}>
                                    {resolvedTabs.map((tab) => (
                                        <div key={tab.id} className={`clp-step-item ${activeSection === tab.id ? 'active' : ''}`} onClick={() => setActiveSection(tab.id)}>
                                            <div className="clp-step-badge">{tab.badge}</div>
                                            <div className="clp-step-info">
                                                <span className="clp-step-title">{tab.label}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="so-main" id="material-request-detail-form">
                                    {activeSection === 'details' && !materialRequestCustom?.isSectionHidden?.("details") && (
                                        <div className="clp-section-stack">
                                            <div className="clp-section-card" data-section="details">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">{materialRequestCustom?.getSectionLabel?.("details", "General Details") || "General Details"}</h2>
                                                            <p className="clp-section-desc">Basic information for this material request</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="so-two-col">
                                                        {!materialRequestCustom?.isFieldHidden("series") && (formData.series || !isReadOnly) && (
                                                            <div className="so-fg" data-fieldname="series" data-fieldtype="Select" data-original-label="Series">
                                                                <label className="so-label">
                                                                    {materialRequestCustom?.getFieldLabel("series", "Series")} <span className="so-star">*</span>
                                                                </label>
                                                                <input type="text" name="series" value={formData.series} onChange={handleInputChange} className={`so-input ${(isReadOnly || materialRequestCustom?.isFieldReadOnly("series")) ? 'ro' : ''}`} readOnly={isReadOnly || materialRequestCustom?.isFieldReadOnly("series")} />
                                                            </div>
                                                        )}
                                                        {!materialRequestCustom?.isFieldHidden("transaction_date") && (formData.transaction_date || !isReadOnly) && (
                                                            <div className="so-fg" data-fieldname="transaction_date" data-fieldtype="Date" data-original-label="Transaction Date">
                                                                <label className="so-label">
                                                                    {materialRequestCustom?.getFieldLabel("transaction_date", "Date")} <span className="so-star">*</span>
                                                                </label>
                                                                <input type="date" name="transaction_date" value={formData.transaction_date} onChange={handleInputChange} onClick={(e) => { if (!isReadOnly && !materialRequestCustom?.isFieldReadOnly("transaction_date")) try { e.target.showPicker(); } catch (_) { } }} className={`so-input ${(isReadOnly || materialRequestCustom?.isFieldReadOnly("transaction_date")) ? 'ro' : ''}`} disabled={isReadOnly || materialRequestCustom?.isFieldReadOnly("transaction_date")} />
                                                            </div>
                                                        )}
                                                        {!materialRequestCustom?.isFieldHidden("purpose") && (formData.purpose || !isReadOnly) && (
                                                            <div className="so-fg" data-fieldname="purpose" data-fieldtype="Select" data-original-label="Purpose">
                                                                <label className="so-label">
                                                                    {materialRequestCustom?.getFieldLabel("purpose", "Purpose")} <span className="so-star">*</span>
                                                                </label>
                                                                <select name="purpose" value={formData.purpose} onChange={handleInputChange} className={`so-select ${(isReadOnly || materialRequestCustom?.isFieldReadOnly("purpose")) ? 'ro' : ''}`} disabled={isReadOnly || materialRequestCustom?.isFieldReadOnly("purpose")}>
                                                                    <option value="">Select Purpose...</option>
                                                                    <option value="Purchase">Purchase</option>
                                                                    <option value="Material Transfer">Material Transfer</option>
                                                                    <option value="Material Issue">Material Issue</option>
                                                                    <option value="Manufacture">Manufacture</option>
                                                                    <option value="Customer Provided">Customer Provided</option>
                                                                </select>
                                                            </div>
                                                        )}
                                                        {!materialRequestCustom?.isFieldHidden("required_by") && (formData.required_by || !isReadOnly) && (
                                                            <div className="so-fg" data-fieldname="required_by" data-fieldtype="Date" data-original-label="Required By">
                                                                <label className="so-label">
                                                                    {materialRequestCustom?.getFieldLabel("required_by", "Required By")} {materialRequestCustom?.isFieldRequired("required_by") && <span className="so-star">*</span>}
                                                                </label>
                                                                <input type="date" name="required_by" value={formData.required_by} onChange={handleInputChange} onClick={(e) => { if (!isReadOnly && !materialRequestCustom?.isFieldReadOnly("required_by")) try { e.target.showPicker(); } catch (_) { } }} className={`so-input ${(isReadOnly || materialRequestCustom?.isFieldReadOnly("required_by")) ? 'ro' : ''}`} disabled={isReadOnly || materialRequestCustom?.isFieldReadOnly("required_by")} />
                                                            </div>
                                                        )}

                                                        {showCustomer && !materialRequestCustom?.isFieldHidden("customer") && (formData.company || !isReadOnly) && (
                                                            <div className="so-fg" data-fieldname="customer" data-fieldtype="Link" data-original-label="Customer">
                                                                <label className="so-label">
                                                                    {materialRequestCustom?.getFieldLabel("customer", "Customer")} {materialRequestCustom?.isFieldRequired("customer") && <span className="so-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    value={formData.company || ''}
                                                                    onChange={val => {
                                                                        setFormData({ ...formData, company: val });
                                                                        setIsDirty(true);
                                                                    }}
                                                                    options={customers.map(c => ({ value: c.customer_name, label: c.customer_name }))}
                                                                    placeholder="Select Customer"
                                                                    isReadOnly={isReadOnly || materialRequestCustom?.isFieldReadOnly("customer")}
                                                                    onCreateNew={() => navigateToCreateFromMRDetail('/customers/new', 'company')}
                                                                    createNewText="+ Create New Customer"
                                                                />
                                                            </div>
                                                        )}
                                                        {!materialRequestCustom?.isFieldHidden("price_list") && (formData.price_list || !isReadOnly) && (
                                                            <div className="so-fg" data-fieldname="price_list" data-fieldtype="Link" data-original-label="Price List">
                                                                <label className="so-label">
                                                                    {materialRequestCustom?.getFieldLabel("price_list", "Price List")} {materialRequestCustom?.isFieldRequired("price_list") && <span className="so-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    value={formData.price_list || ''}
                                                                    onChange={val => {
                                                                        setFormData({ ...formData, price_list: val });
                                                                        setIsDirty(true);
                                                                    }}
                                                                    options={priceLists.map(p => ({ value: p.price_list_name, label: p.price_list_name }))}
                                                                    placeholder="Select Price List"
                                                                    isReadOnly={isReadOnly || materialRequestCustom?.isFieldReadOnly("price_list")}
                                                                    onCreateNew={() => navigateToCreateFromMRDetail('/price-lists/new', 'price_list')}
                                                                    createNewText="+ Create New Price List"
                                                                />
                                                            </div>
                                                        )}
                                                        {renderCustomFieldsForSection("details")}
                                                    </div>
                                                </div>
                                            </div>

                                            {!materialRequestCustom?.isFieldHidden("items") && (
                                                <div className="clp-section-card" data-fieldname="items" data-fieldtype="Table" data-original-label="Items">
                                                    <div className="clp-section-header">
                                                        <div className="clp-section-header-left">
                                                            <div className="clp-section-number-badge">02</div>
                                                            <div className="clp-section-title-wrap">
                                                                <h2 className="clp-section-title">{materialRequestCustom?.getFieldLabel("items", "Items")}</h2>
                                                                <p className="clp-section-desc">Requested items and quantities</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="clp-section-body">

                                                        <div className="so-two-col" style={{ marginBottom: 20 }}>
                                                            {!isReadOnly && !materialRequestCustom?.isFieldHidden("scan_barcode") && (
                                                                <div className="so-fg" data-fieldname="scan_barcode" data-fieldtype="Data" data-original-label="Scan Barcode">
                                                                    <label className="so-label">{materialRequestCustom?.getFieldLabel("scan_barcode", "Scan Barcode")}</label>
                                                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                                                        <input type="text" placeholder="Scan Barcode" className="so-input" style={{ flex: 1 }} disabled={isReadOnly || materialRequestCustom?.isFieldReadOnly("scan_barcode")} />
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {showTargetWarehouse && !materialRequestCustom?.isFieldHidden("set_target_warehouse") && (formData.set_target_warehouse || !isReadOnly) && (
                                                                <div className="so-fg" data-fieldname="set_target_warehouse" data-fieldtype="Link" data-original-label="Set Target Warehouse">
                                                                    <label className="so-label">
                                                                        {materialRequestCustom?.getFieldLabel("set_target_warehouse", "Set Target Warehouse")} {materialRequestCustom?.isFieldRequired("set_target_warehouse") && <span className="so-star">*</span>}
                                                                    </label>
                                                                    <SearchableSelect
                                                                        value={formData.set_target_warehouse || ''}
                                                                        onChange={val => {
                                                                            setFormData({ ...formData, set_target_warehouse: val });
                                                                            setIsDirty(true);
                                                                        }}
                                                                        options={warehouses.map(w => ({ value: w.warehouse_name, label: w.warehouse_name }))}
                                                                        placeholder="Select Warehouse"
                                                                        onCreateNew={() => navigateToCreateFromMRDetail('/warehouses/new', 'set_target_warehouse')}
                                                                        createNewText="+ Create New Warehouse"
                                                                        isReadOnly={isReadOnly || materialRequestCustom?.isFieldReadOnly("set_target_warehouse")}
                                                                    />
                                                                </div>
                                                            )}
                                                            {showSourceWarehouse && !materialRequestCustom?.isFieldHidden("set_source_warehouse") && (formData.set_source_warehouse || !isReadOnly) && (
                                                                <div className="so-fg" data-fieldname="set_source_warehouse" data-fieldtype="Link" data-original-label="Set Source Warehouse">
                                                                    <label className="so-label">
                                                                        {materialRequestCustom?.getFieldLabel("set_source_warehouse", "Set Source Warehouse")} {materialRequestCustom?.isFieldRequired("set_source_warehouse") && <span className="so-star">*</span>}
                                                                    </label>
                                                                    <SearchableSelect
                                                                        value={formData.set_source_warehouse || ''}
                                                                        onChange={val => {
                                                                            setFormData({ ...formData, set_source_warehouse: val });
                                                                            setIsDirty(true);
                                                                        }}
                                                                        options={warehouses.map(w => ({ value: w.warehouse_name, label: w.warehouse_name }))}
                                                                        placeholder="Select Warehouse"
                                                                        onCreateNew={() => navigateToCreateFromMRDetail('/warehouses/new', 'set_source_warehouse')}
                                                                        createNewText="+ Create New Warehouse"
                                                                        isReadOnly={isReadOnly || materialRequestCustom?.isFieldReadOnly("set_source_warehouse")}
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="so-table-wrap">
                                                            <table className="so-table">
                                                                <thead>
                                                                    <tr>
                                                                        <th style={{ width: 40, textAlign: 'center' }}>No.</th>
                                                                        {!isReadOnly && <th style={{ width: 40 }}><input type="checkbox" checked={selectedRows.size > 0 && selectedRows.size === items.length} onChange={(e) => { if (e.target.checked) { setSelectedRows(new Set(items.map((_, i) => i))) } else { setSelectedRows(new Set()) } }} /></th>}
                                                                        <th style={{ minWidth: 200 }}>Item Code <span className="so-star">*</span></th>
                                                                        <th style={{ minWidth: 100 }}>Req. By</th>
                                                                        <th style={{ minWidth: 80 }}>Qty <span className="so-star">*</span></th>
                                                                        <th style={{ minWidth: 100 }}>UOM <span className="so-star">*</span></th>
                                                                        {(showSourceWarehouse || purpose === 'Manufacture') && <th style={{ minWidth: 150 }}>Source Warehouse</th>}
                                                                        {showTargetWarehouse && <th style={{ minWidth: 150 }}>Target Warehouse</th>}
                                                                        <th style={{ width: 50 }}></th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {items.length === 0 ? (
                                                                        <tr><td colSpan="10" style={{ textAlign: "center", padding: "30px", color: "#94a3b8" }}>No items requested.</td></tr>
                                                                    ) : (
                                                                        items.map((item, index) => (
                                                                            <tr key={item.id} className={selectedRows.has(index) ? "selected-row" : ""}>
                                                                                <td style={{ textAlign: 'center', color: '#64748b', fontSize: 12 }}>{index + 1}</td>
                                                                                {!isReadOnly && <td><input type="checkbox" checked={selectedRows.has(index)} onChange={() => toggleRowSelect(index)} /></td>}
                                                                                <td>
                                                                                    <SearchableSelect
                                                                                        value={item.item_code || ''}
                                                                                        onChange={val => handleItemChange(index, "item_code", val)}
                                                                                        options={availableItems.map(i => ({ value: i.item_code, label: i.item_code }))}
                                                                                        placeholder="Item"
                                                                                        onCreateNew={() => navigateToCreateFromMRDetail('/items/new', 'item_code', index)}
                                                                                        createNewText="+ Create New Item"
                                                                                        isReadOnly={isReadOnly}
                                                                                        usePortal={true}
                                                                                    />
                                                                                </td>
                                                                                <td><input type="date" value={item.required_by ? item.required_by.split('T')[0] : ''} onChange={e => handleItemChange(index, "required_by", e.target.value)} onClick={(e) => { if (!isReadOnly) try { e.target.showPicker(); } catch (_) { } }} className="so-ti" disabled={isReadOnly} /></td>
                                                                                <td><input type="number" min="0.01" step="0.01" value={item.quantity || ''} onChange={e => handleItemChange(index, "quantity", parseFloat(e.target.value) || 0)} className="so-ti num" disabled={isReadOnly} /></td>
                                                                                <td>
                                                                                    <SearchableSelect
                                                                                        value={item.uom || ''}
                                                                                        onChange={val => handleItemChange(index, "uom", val)}
                                                                                        options={uoms.map(u => ({ value: u.uom_name, label: u.uom_name }))}
                                                                                        placeholder="UOM"
                                                                                        onCreateNew={() => navigateToCreateFromMRDetail('/uom/new', 'uom', index)}
                                                                                        createNewText="+ Create New UOM"
                                                                                        isReadOnly={isReadOnly}
                                                                                        usePortal={true}
                                                                                    />
                                                                                </td>
                                                                                {(showSourceWarehouse || purpose === 'Manufacture') && (
                                                                                    <td>
                                                                                        <SearchableSelect
                                                                                            value={item.source_warehouse || ''}
                                                                                            onChange={val => handleItemChange(index, "source_warehouse", val)}
                                                                                            options={warehouses.map(w => ({ value: w.warehouse_name, label: w.warehouse_name }))}
                                                                                            placeholder="Source"
                                                                                            onCreateNew={() => navigateToCreateFromMRDetail('/warehouses/new', 'source_warehouse', index)}
                                                                                            createNewText="+ Create New Warehouse"
                                                                                            isReadOnly={isReadOnly}
                                                                                            usePortal={true}
                                                                                        />
                                                                                    </td>
                                                                                )}
                                                                                {showTargetWarehouse && (
                                                                                    <td>
                                                                                        <SearchableSelect
                                                                                            value={item.target_warehouse || ''}
                                                                                            onChange={val => handleItemChange(index, "target_warehouse", val)}
                                                                                            options={warehouses.map(w => ({ value: w.warehouse_name, label: w.warehouse_name }))}
                                                                                            placeholder="Target"
                                                                                            onCreateNew={() => navigateToCreateFromMRDetail('/warehouses/new', 'target_warehouse', index)}
                                                                                            createNewText="+ Create New Warehouse"
                                                                                            isReadOnly={isReadOnly}
                                                                                            usePortal={true}
                                                                                        />
                                                                                    </td>
                                                                                )}
                                                                                <td>
                                                                                    {!isReadOnly && (
                                                                                        <div style={{ position: 'relative' }}>
                                                                                            <button className="del-btn" onClick={() => setCustomizeRowIndex(customizeRowIndex === index ? null : index)}>
                                                                                                <Settings size={15} />
                                                                                            </button>
                                                                                            {customizeRowIndex === index && (
                                                                                                <CustomizeRowModal
                                                                                                    onAction={(action) => handleRowAction(action, index)}
                                                                                                    onClose={() => setCustomizeRowIndex(null)}
                                                                                                    isFirst={index === 0}
                                                                                                    isLast={index === items.length - 1}
                                                                                                />
                                                                                            )}
                                                                                        </div>
                                                                                    )}
                                                                                </td>
                                                                            </tr>
                                                                        ))
                                                                    )}
                                                                </tbody>
                                                            </table>
                                                        </div>

                                                        {!isReadOnly && (
                                                            <div className="so-table-actions">
                                                                <div style={{ display: 'flex', gap: 10 }}>
                                                                    <button className="so-btn-ghost" onClick={addRow}>+ Add Row</button>
                                                                    <button className="so-btn-ghost" onClick={addMultipleRows}>Add Multiple</button>
                                                                </div>
                                                                {selectedRows.size > 0 && <button className="so-btn-ghost" style={{ color: '#ef4444', borderColor: '#fca5a5' }} onClick={deleteSelectedRows}>Delete Selected</button>}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {activeSection === 'terms' && !materialRequestCustom?.isSectionHidden?.("terms") && (
                                        <div className="clp-section-card custom-terms-wrapper" data-section="terms">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">03</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h2 className="clp-section-title">{materialRequestCustom?.getSectionLabel?.("terms", "Terms and Conditions") || "Terms and Conditions"}</h2>
                                                        <p className="clp-section-desc">Specify the terms for this request</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div data-fieldname="terms" data-fieldtype="Link" data-original-label="Terms Template">
                                                    <TermsandCondition
                                                        tcName={formData.terms}
                                                        onTcNameChange={(val) => {
                                                            setFormData({ ...formData, terms: val });
                                                            setIsDirty(true);
                                                        }}
                                                        tcDetails={formData.terms_and_conditions_content}
                                                        onTcDetailsChange={(val) => {
                                                            setFormData({ ...formData, terms_and_conditions_content: val });
                                                            setIsDirty(true);
                                                        }}
                                                        termsList={availableTerms}
                                                        onCreateNew={() => navigateToCreateFromMRDetail('/terms/new', 'terms')}
                                                        isReadOnly={isReadOnly || materialRequestCustom?.isFieldReadOnly("terms")}
                                                    />
                                                </div>
                                                <div style={{ marginTop: 16 }}>
                                                    {renderCustomFieldsForSection("terms")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Dynamic Custom Sections */}
                                    {activeSection !== 'connections' && materialRequestCustom?.getCustomSections()
                                        ?.filter((sec) =>
                                            materialRequestCustom?.doesSectionBelongToTab
                                                ? materialRequestCustom.doesSectionBelongToTab(sec, activeSection, { defaultTabId: "details" })
                                                : activeSection === "details"
                                        )
                                        ?.map((sec, idx) => {
                                            const secKey = sec.key || sec.name || `custom_${idx}`;
                                            return (
                                                <div key={secKey} className="clp-section-card fade-in" data-section={secKey}>
                                                    <div className="clp-section-header">
                                                        <div className="clp-section-header-left">
                                                            <div className="clp-section-number-badge">{String(4 + idx).padStart(2, '0')}</div>
                                                            <div className="clp-section-title-wrap">
                                                                <h2 className="clp-section-title">{sec.label || sec.name || secKey}</h2>
                                                                {sec.description && <p className="clp-section-desc">{sec.description}</p>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="clp-section-body">
                                                        <div className="so-two-col">
                                                            {(sec.fields || []).map((cf) => (
                                                                <div key={cf.fieldname} className="so-fg" data-fieldname={cf.fieldname}>
                                                                    <DynamicCustomField
                                                                        field={cf}
                                                                        value={formData.custom_fields?.[cf.fieldname]}
                                                                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                                        disabled={isReadOnly || cf.read_only}
                                                                    />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                    {activeSection === 'connections' && (() => {
                                        const connTag = `Material Request:${id}`;
                                        const { series: _series, id: _id, doc_status: _docStatus, status: _status, ...cleanFormData } = formData;
                                        const mappedItems = (items || []).map(item => ({
                                            ...item,
                                            qty: Number(item.qty ?? item.quantity ?? 0),
                                        }));
                                        return (
                                            <ConnectionsSection
                                                connections={[
                                                    {
                                                        key: 'purchase_order',
                                                        label: 'Purchase Order',
                                                        count: purchaseOrderCount,
                                                        unitSingular: 'order',
                                                        unitPlural: 'orders',
                                                        color: '#2563eb',
                                                        bgColor: '#eff6ff',
                                                        icon: <ShoppingCart size={18} />,
                                                        onClick: () => navigate('/purchase-orders', { state: { filterTag: connTag, mrId: id } }),
                                                        onCreate: docStatus === 'Submitted'
                                                            ? () => navigate('/purchase-orders/new', { state: { sourceData: { ...cleanFormData, items: mappedItems, tags: connTag } } })
                                                            : undefined,
                                                        createTitle: 'Create Purchase Order',
                                                        viewTitle: 'View linked Purchase Orders'
                                                    },
                                                    {
                                                        key: 'rfq',
                                                        label: 'Request for Quotation',
                                                        count: 0,
                                                        unitSingular: 'request',
                                                        unitPlural: 'requests',
                                                        color: '#64748b',
                                                        bgColor: '#f1f5f9',
                                                        icon: <FileText size={18} />,
                                                    },
                                                    {
                                                        key: 'supplier_quotation',
                                                        label: 'Supplier Quotation',
                                                        count: supplierQuotationCount,
                                                        unitSingular: 'quotation',
                                                        unitPlural: 'quotations',
                                                        color: '#059669',
                                                        bgColor: '#ecfdf5',
                                                        icon: <ClipboardList size={18} />,
                                                        onClick: () => navigate('/supplier-quotations', { state: { filterTag: connTag, mrId: id } }),
                                                        onCreate: docStatus === 'Submitted'
                                                            ? () => navigate('/supplier-quotations/new', { state: { sourceData: { ...cleanFormData, items: mappedItems, tags: connTag } } })
                                                            : undefined,
                                                        createTitle: 'Create Supplier Quotation',
                                                        viewTitle: 'View linked Supplier Quotations'
                                                    }
                                                ]}
                                            />
                                        );
                                    })()}

                                </div>
                            </div>

                            {/* ---------- RIGHT PANEL: LIVE SUMMARY ---------- */}
                            <aside className="clp-summary-column">
                                <div className="ls-panel">
                                    <div className="ls-panel-head">
                                        <div className="ls-panel-title-wrap">
                                            <div className="ls-panel-icon" style={{ background: '#eff6ff' }}>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" style={{ width: 13, height: 13 }}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 9h6M9 12h6M9 15h4" /></svg>
                                            </div>
                                            <span className="ls-panel-heading">Live Summary</span>
                                        </div>
                                        <span className="ls-panel-id">{formData.series || id}</span>
                                    </div>

                                    <div className="ls-section">
                                        <div className="ls-row" onClick={() => setOpenSection(openSection === 'general' ? null : 'general')}>
                                            <div className="ls-row-left">
                                                <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                                                </div>
                                                <span className="ls-row-label">General Details</span>
                                            </div>
                                            <div className="ls-row-right">
                                                <span className="ls-row-preview">{docStatus}</span>
                                                <svg className={`ls-chevron${openSection === 'general' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                                            </div>
                                        </div>
                                        <div className={`ls-body${openSection === 'general' ? ' open' : ''}`}>
                                            <div className="ls-body-inner">
                                                <div className="ls-kv">
                                                    <span className="ls-k">Status</span>
                                                    <span className="ls-v">{docStatus}</span>
                                                </div>
                                                <div className="ls-kv">
                                                    <span className="ls-k">Total Items</span>
                                                    <span className="ls-v">{items.length}</span>
                                                </div>
                                                <div className="ls-kv">
                                                    <span className="ls-k">Required By</span>
                                                    <span className="ls-v">{formData.required_by ? formData.required_by : '—'}</span>
                                                </div>
                                                <div className="ls-kv">
                                                    <span className="ls-k">Purpose</span>
                                                    <span className="ls-v">{formData.purpose || '—'}</span>
                                                </div>
                                                {(formData.purpose === "" || formData.purpose === "Purchase" || formData.purpose === "Material Transfer" || formData.purpose === "Manufacture" || formData.purpose === "Customer Provided") && formData.set_target_warehouse && (
                                                    <div className="ls-kv">
                                                        <span className="ls-k">Target Warehouse</span>
                                                        <span className="ls-v">{formData.set_target_warehouse}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="ls-section">
                                        <div className="ls-row" onClick={() => setOpenSection(openSection === 'terms' ? null : 'terms')}>
                                            <div className="ls-row-left">
                                                <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
                                                </div>
                                                <span className="ls-row-label">Terms</span>
                                            </div>
                                            <div className="ls-row-right">
                                                <span className="ls-row-preview">{formData.terms || '—'}</span>
                                                <svg className={`ls-chevron${openSection === 'terms' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                                            </div>
                                        </div>
                                        <div className={`ls-body${openSection === 'terms' ? ' open' : ''}`}>
                                            <div className="ls-body-inner">
                                                <div className="ls-kv">
                                                    <span className="ls-k">Terms Name</span>
                                                    <span className="ls-v">{formData.terms || '—'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="ls-record-wrap" style={{ background: "transparent", border: "none", boxShadow: "none", borderRadius: 0, marginTop: "8px", borderTop: "1px solid #f1f5f9" }}>
                                        <div className="ls-record-head" style={{ borderBottom: "none", paddingTop: "16px" }}>
                                            <div className="ls-panel-icon" style={{ background: '#eff6ff' }}>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" style={{ width: 13, height: 13 }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                                            </div>
                                            <span className="ls-record-heading">Record Actions</span>
                                        </div>
                                        <div className="ls-record-body">
                                            <RecordSidebar
                                                doctype="material-requests"
                                                docId={id}
                                                assignedTo={assignedTo || ""}
                                                onAssignedTo={(email) => setAssignedTo(email)}
                                                ownerOptions={ownerOptions}
                                                tags={Array.isArray(tags) ? tags.join(", ") : ""}
                                                onTagsChange={(newTags) => {
                                                    setTags(newTags.split(",").map(t => t.trim()).filter(Boolean));
                                                }}
                                            />
                                        </div>
                                    </div>

                                </div>
                            </aside>
                        </div>
                    </div>
                </div>
            </div>
            {showAddToDoModal && (
                <AddToDoModal
                    onClose={() => setShowAddToDoModal(false)}
                    onSubmit={(data) => {
                        if (data.assignedTo) {
                            setAssignedTo(data.assignedTo);
                            setAssignedToName(data.assignedTo.split('@')[0]);
                        }
                        setShowAddToDoModal(false);
                    }}
                />
            )}
        </>
    );
};

export default DetailsMaterialRequest;
