import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../../styles/clp-theme.css";
import { createMaterialRequest } from "../../services/materialRequestService";
import TermsandCondition from "../Terms/TermsandCondition";
import SearchableSelect from "../common/SearchableSelect";
import { CheckCircle, AlertCircle, Trash2, Plus, GripVertical, Settings, Edit2, MoreVertical } from "lucide-react";
import CustomizeRowModal from "./CustomizeRowModal";
import SelectSalesOrderModal from "./SelectSalesOrderModal";
import SelectBOMModal from "./SelectBOMModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

// To be safe and ensure all fields are exactly as required without breaking SalesOrder's ItemTable,
// I will implement a custom items table inline or adapt as much as possible.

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
    .so-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:hover:not(:disabled) { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:active:not(:disabled) { transform: translateY(0); }
    .so-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    
    /* HORIZONTAL TABS START */
    .so-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #f4f5fa; }
    .clp-stepper-bar { width: 100%; background: transparent; padding: 0; margin-bottom: 16px; border-bottom: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; position: relative; box-sizing: border-box; overflow-x: auto; flex-shrink: 0; scrollbar-width: none; }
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
    
    .so-main { flex: 1; overflow-y: auto; padding: 16px 32px 40px; background: #f4f5fa; display: flex; flex-direction: column; gap: 16px; }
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
      .clp-header-left { display: flex; flex-direction: row; flex-wrap: wrap; gap: 10px; width: 100%; align-items: center; justify-content: flex-start; }
      .clp-title-row { display: flex; flex-direction: row; align-items: center; gap: 8px; margin: 0; width: 100%; flex-wrap: nowrap; justify-content: flex-start; }
      .clp-title { font-size: 14.5px; white-space: normal; line-height: 1.2; padding: 0; margin-left: auto; }
      .clp-header-actions { display: flex; width: 100%; justify-content: flex-end; gap: 8px; margin: 0; flex-wrap: wrap; }
      .uiverse-back-btn { width: auto; height: 28px; }
      .uiverse-back-btn .btn-label { font-size: 11px; }
      .uiverse-back-btn .green-box { height: 22px; width: 22px; }
      .clp-btn-ghost { height: 28px; min-height: 28px; padding: 0 10px; font-size: 11px; flex: 0 0 auto; }
      .flat-blue-btn, .flat-red-btn { height: 28px; padding: 0 12px; font-size: 11.5px; }
      .so-main { padding: 16px 12px 24px; }
      .so-card { padding: 16px; border-radius: 8px; margin-bottom: 16px; }
    }
    @media (max-width: 429px) { 
      .clp-header { padding: 12px 14px; gap: 10px; } 
      .clp-header-left { flex-wrap: nowrap; justify-content: flex-start; align-items: flex-start; gap: 10px; }
      .clp-title-row { flex-direction: row; align-items: center; justify-content: flex-start; gap: 6px; margin: 0; width: 100%; }
      .clp-title { font-size: 14px; padding-top: 0; margin-left: auto; }
      .clp-header-actions { justify-content: flex-end; margin-top: 4px; flex-wrap: nowrap; width: 100%; gap: 10px; }
      .clp-btn-ghost { flex: 1 1 auto; text-align: center; }
      .flat-blue-btn, .flat-red-btn { flex: 1 1 auto; justify-content: center; }
      .so-main { padding: 12px 8px 20px; }
      .so-card { padding: 14px; }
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
    html[data-theme="dark"] .uiverse-back-btn:hover, [data-theme="dark"] .uiverse-back-btn:hover { border-color: #099268; box-shadow: 0 2px 8px rgba(9, 146, 104, 0.25); }
    html[data-theme="dark"] .uiverse-back-btn .green-box, [data-theme="dark"] .uiverse-back-btn .green-box { background: #099268; }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box, [data-theme="dark"] .uiverse-back-btn:hover .green-box { background: #099268; }
    html[data-theme="dark"] .uiverse-back-btn .btn-label, [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn:hover .btn-label, [data-theme="dark"] .uiverse-back-btn:hover .btn-label { color: #F8FAFC; }
    html[data-theme="dark"] .clp-status-pill, [data-theme="dark"] .clp-status-pill { background: #182330; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .clp-btn-ghost, [data-theme="dark"] .clp-btn-ghost { background: #182330; border-color: #263445; color: #CBD5E1; }
    html[data-theme="dark"] .clp-btn-ghost:hover, [data-theme="dark"] .clp-btn-ghost:hover { background: #223042; color: #F1F5F9; }

    /* Get Items From select default (light) theme */
    .get-items-select { background: #ffffff !important; border: 1px solid #cbd5e1 !important; color: #0f172a !important; box-shadow: 0 1px 2px rgba(0,0,0,0.05) !important; }
    html[data-theme="light"] .get-items-select, [data-theme="light"] .get-items-select { background: #ffffff !important; border: 1px solid #cbd5e1 !important; color: #0f172a !important; }
    /* Get Items From select dark theme */
    html[data-theme="dark"] .get-items-select, [data-theme="dark"] .get-items-select { background: #182330 !important; border-color: #263445 !important; color: #CBD5E1 !important; box-shadow: 0 1px 2px rgba(0,0,0,0.2) !important; }
    html[data-theme="dark"] .get-items-select:focus, [data-theme="dark"] .get-items-select:focus { border-color: #099268 !important; box-shadow: 0 0 0 3px rgba(9,146,104,0.15) !important; }
    
    /* Dark theme: compact buttons use default black 3D (same size, no overrides) */
    html[data-theme="dark"] .clp-save-btn-compact, [data-theme="dark"] .clp-save-btn-compact { background-color: rgba(0, 0, 0, 0.75) !important; box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1) !important; }
    html[data-theme="dark"] .clp-save-btn-compact .button-outer, [data-theme="dark"] .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .clp-save-btn-compact:hover .button-outer, [data-theme="dark"] .clp-save-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .clp-save-btn-compact .button-inner, [data-theme="dark"] .clp-save-btn-compact .button-inner { background-image: linear-gradient(135deg, #1e293b, #0f172a) !important; border: 1px solid rgba(255, 255, 255, 0.15) !important; }
    html[data-theme="dark"] .primary-btn-3d-red, [data-theme="dark"] .primary-btn-3d-red { background-color: rgba(0, 0, 0, 0.75) !important; box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1) !important; }
    html[data-theme="dark"] .primary-btn-3d-red .button-outer, [data-theme="dark"] .primary-btn-3d-red .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .primary-btn-3d-red:hover .button-outer, [data-theme="dark"] .primary-btn-3d-red:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .primary-btn-3d-red .button-inner, [data-theme="dark"] .primary-btn-3d-red .button-inner { background-image: linear-gradient(135deg, #1e293b, #0f172a) !important; border: 1px solid rgba(255, 255, 255, 0.15) !important; }
    html[data-theme="dark"] .so-body, [data-theme="dark"] .so-body { background: #0B1118; }
    /* Removed dark theme override for stepper bar */
    html[data-theme="dark"] .clp-step-item, [data-theme="dark"] .clp-step-item { background: #151F2B; border-color: #263445; }
    html[data-theme="dark"] .clp-step-item.active, [data-theme="dark"] .clp-step-item.active { background: rgba(0, 168, 120, 0.15); border-color: #00A878; }

    /* Items table wrapper dark theme */
    .mr-table-wrap { background: white; padding: 15px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-top: 20px; overflow-x: auto; min-height: 350px; overflow-y: visible; }
    html[data-theme="dark"] .mr-table-wrap, [data-theme="dark"] .mr-table-wrap { background: #111A24 !important; box-shadow: 0 1px 3px rgba(0,0,0,0.4) !important; }
    html[data-theme="dark"] .mr-table-wrap .so-table, [data-theme="dark"] .mr-table-wrap .so-table { border-color: #263445; }
    html[data-theme="dark"] .mr-table-wrap .so-table th, [data-theme="dark"] .mr-table-wrap .so-table th { background: #151F2B; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .mr-table-wrap .so-table td, [data-theme="dark"] .mr-table-wrap .so-table td { border-color: #1E293B; color: #F1F5F9; }
    html[data-theme="dark"] .mr-table-wrap .so-input, [data-theme="dark"] .mr-table-wrap .so-input { background: #182330; border-color: #263445; color: #F1F5F9; }

    /* Add Row / Add Multiple buttons dark theme */
    .mr-add-row-btn { padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 4px; background: #f8fafc; cursor: pointer; font-size: 13px; font-weight: 500; color: #334155; transition: all 0.15s; }
    .mr-add-row-btn:hover { background: #e2e8f0; }
    html[data-theme="dark"] .mr-add-row-btn, [data-theme="dark"] .mr-add-row-btn { background: #182330 !important; border-color: #263445 !important; color: #CBD5E1 !important; }
    html[data-theme="dark"] .mr-add-row-btn:hover, [data-theme="dark"] .mr-add-row-btn:hover { background: #223042 !important; color: #F1F5F9 !important; }

    /* Delete row button dark theme */
    .mr-delete-row-btn { padding: 6px 12px; border: 1px solid #fca5a5; border-radius: 4px; background: #fef2f2; color: #dc2626; cursor: pointer; font-size: 13px; font-weight: 600; transition: all 0.15s; }
    html[data-theme="dark"] .mr-delete-row-btn, [data-theme="dark"] .mr-delete-row-btn { background: rgba(220,38,38,0.12) !important; border-color: rgba(220,38,38,0.4) !important; color: #f87171 !important; }

    /* Terms & Conditions editor dark theme */
    html[data-theme="dark"] .tc-editor-toolbar, [data-theme="dark"] .tc-editor-toolbar { background: #151F2B !important; border-color: #263445 !important; }
    html[data-theme="dark"] .tc-editor-toolbar select, [data-theme="dark"] .tc-editor-toolbar select { background: #182330 !important; color: #CBD5E1 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .tc-editor-toolbar button, [data-theme="dark"] .tc-editor-toolbar button { color: #94A3B8 !important; }
    html[data-theme="dark"] .tc-editor-toolbar > div, [data-theme="dark"] .tc-editor-toolbar > div { background: #263445 !important; }
    html[data-theme="dark"] .tc-editor-content, [data-theme="dark"] .tc-editor-content { background: #0B1118 !important; color: #E2E8F0 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .tc-editor-content:focus, [data-theme="dark"] .tc-editor-content:focus { border-color: #099268 !important; box-shadow: 0 0 0 3px rgba(9,146,104,0.08) !important; }
    html[data-theme="dark"] .clp-step-title, [data-theme="dark"] .clp-step-title { color: #F1F5F9; }
    html[data-theme="dark"] .clp-step-item.active .clp-step-title, [data-theme="dark"] .clp-step-item.active .clp-step-title { color: #34D399; }
    html[data-theme="dark"] .clp-step-badge, [data-theme="dark"] .clp-step-badge { background: #1E293B; color: #94A3B8; }
    html[data-theme="dark"] .clp-step-item.active .clp-step-badge, [data-theme="dark"] .clp-step-item.active .clp-step-badge { background: #00A878; color: #ffffff; }

    html[data-theme="dark"] .so-main, [data-theme="dark"] .so-main { background: #0B1118; }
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
    html[data-theme="dark"] .get-items-select option:checked, [data-theme="dark"] .get-items-select option:checked { background: linear-gradient(#1E293B, #1E293B) !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .get-items-select option:hover, [data-theme="dark"] .get-items-select option:hover { background: linear-gradient(#1E293B, #1E293B) !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .workspace-empty-grid-notice, [data-theme="dark"] .workspace-empty-grid-notice { background: #0B1118 !important; border-color: #263445 !important; color: #94A3B8 !important; }

    /* Custom Terms and Conditions Overrides */
    html[data-theme="dark"] .custom-terms-wrapper .so-fg > div:nth-child(2), [data-theme="dark"] .custom-terms-wrapper .so-fg > div:nth-child(2) { background: #111A24 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .custom-terms-wrapper div[contenteditable], [data-theme="dark"] .custom-terms-wrapper div[contenteditable] { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .custom-terms-wrapper select, [data-theme="dark"] .custom-terms-wrapper select { background: #0B1118 !important; color: #F1F5F9 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .custom-terms-wrapper button, [data-theme="dark"] .custom-terms-wrapper button { color: #94A3B8 !important; }

    /* More Actions Dropdown Menu */
    .terr-dropdown-menu { background: #ffffff; border: 1px solid #e2e8f0; }
    .terr-dropdown-item { color: #0f172a; border-bottom: 1px solid #f1f5f9; }
    .terr-dropdown-item:hover { background: #f8fafc; color: #2563eb; }
    html[data-theme="dark"] .terr-dropdown-menu, [data-theme="dark"] .terr-dropdown-menu { background: #151d27 !important; border-color: #263044 !important; }
    html[data-theme="dark"] .terr-dropdown-item, [data-theme="dark"] .terr-dropdown-item { color: #f8fafc !important; border-bottom-color: #1e2638 !important; }
    html[data-theme="dark"] .terr-dropdown-item:hover, [data-theme="dark"] .terr-dropdown-item:hover { background: #1e293b !important; color: #38bdf8 !important; }
  `;

function GetItemsFromDropdown({ onChange }) {
    const [open, setOpen] = React.useState(false);
    const ref = React.useRef(null);

    React.useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const options = [
        { label: 'Bill of Material', value: 'bom' },
        { label: 'Sales Order', value: 'so' },
        { label: 'Product Bundle', value: 'pb' },
    ];

    return (
        <div ref={ref} style={{ position: 'relative', display: 'inline-block', marginRight: '10px' }}>
            <div
                onClick={() => setOpen(v => !v)}
                className="so-select get-items-select"
                style={{
                    height: '32px', padding: '0 30px 0 12px',
                    borderRadius: '6px', fontSize: '12.5px', fontWeight: 600,
                    background: open ? '#eff6ff' : '#fff',
                    border: open ? '1.5px solid #3b82f6' : '1px solid #cbd5e1',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    cursor: 'pointer', boxSizing: 'border-box',
                    color: '#0f172a'
                }}
            >
                <span>Get Items From</span>
                <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px' }}><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></svg>
                </div>
            </div>
            {open && (
                <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 9999,
                    background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)', marginTop: '4px', overflow: 'hidden',
                    display: 'flex', flexDirection: 'column', width: 'max-content', minWidth: '100%'
                }} className="get-items-menu">
                    {options.map(o => (
                        <div
                            key={o.value}
                            onClick={() => { onChange(o.value); setOpen(false); }}
                            className="get-items-option"
                        >
                            {o.label}
                        </div>
                    ))}
                </div>
            )}
            <style>{`
        .get-items-option { padding: 10px 14px; font-size: 12.5px; cursor: pointer; background: transparent; color: #0f172a; transition: background 0.15s; }
        .get-items-option:hover { background: #f1f5f9; }
        
        html[data-theme="dark"] .get-items-select, [data-theme="dark"] .get-items-select { background: #182330 !important; border-color: #263445 !important; color: #CBD5E1 !important; }
        html[data-theme="dark"] .get-items-menu, [data-theme="dark"] .get-items-menu { background: #182330 !important; border-color: #263445 !important; }
        html[data-theme="dark"] .get-items-option, [data-theme="dark"] .get-items-option { color: #CBD5E1 !important; }
        html[data-theme="dark"] .get-items-option:hover, [data-theme="dark"] .get-items-option:hover { background: #223042 !important; color: #F1F5F9 !important; }
      `}</style>
        </div>
    );
}

function PurposeDropdown({ value, onChange }) {
    const [open, setOpen] = React.useState(false);
    const ref = React.useRef(null);

    React.useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const options = [
        { label: '-- Select Purpose --', value: '' },
        { label: 'Purchase', value: 'Purchase' },
        { label: 'Material Transfer', value: 'Material Transfer' },
        { label: 'Material Issue', value: 'Material Issue' },
        { label: 'Manufacture', value: 'Manufacture' },
        { label: 'Customer Provided', value: 'Customer Provided' },
    ];

    const selected = options.find(o => o.value === value) || options[0];

    return (
        <div ref={ref} style={{ position: 'relative', width: '100%' }}>
            <div
                onClick={() => setOpen(v => !v)}
                className="so-select"
                style={{
                    width: '100%', height: '36px', padding: '0 12px',
                    borderRadius: '8px', fontSize: '13px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    cursor: 'pointer', boxSizing: 'border-box',
                    border: open ? '1px solid #3b82f6' : ''
                }}
            >
                <span style={{ color: value ? 'inherit' : '#94a3b8' }}>{selected.label}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
            </div>
            {open && (
                <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 9999,
                    background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)', marginTop: '4px', overflow: 'hidden',
                    display: 'flex', flexDirection: 'column'
                }} className="purpose-menu">
                    {options.map(o => (
                        <div
                            key={o.value}
                            onClick={() => { onChange(o.value); setOpen(false); }}
                            className={`purpose-option ${o.value === value ? 'selected' : ''}`}
                        >
                            {o.label}
                        </div>
                    ))}
                </div>
            )}
            <style>{`
        .purpose-option { padding: 10px 14px; font-size: 13px; cursor: pointer; color: #0f172a; transition: background 0.15s; background: transparent; }
        .purpose-option:hover { background: #f1f5f9; }
        .purpose-option.selected { background: #e2e8f0; }
        .purpose-option.selected:hover { background: #cbd5e1; }
        
        html[data-theme="dark"] .purpose-menu, [data-theme="dark"] .purpose-menu { background: #182330 !important; border-color: #263445 !important; }
        html[data-theme="dark"] .purpose-option, [data-theme="dark"] .purpose-option { color: #CBD5E1 !important; }
        html[data-theme="dark"] .purpose-option:hover, [data-theme="dark"] .purpose-option:hover { background: #223042 !important; color: #F1F5F9 !important; }
        html[data-theme="dark"] .purpose-option.selected, [data-theme="dark"] .purpose-option.selected { background: #263445 !important; color: #F1F5F9 !important; }
        html[data-theme="dark"] .purpose-option.selected:hover, [data-theme="dark"] .purpose-option.selected:hover { background: #334155 !important; }
      `}</style>
        </div>
    );
}

const CreateMaterialRequest = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeSection, setActiveSection] = useState(() => {
        return sessionStorage.getItem("mrCreateActiveSection") || "details";
    });

    const [formData, setFormData] = useState(() => {
        const savedDraft = sessionStorage.getItem("mrCreateFormDraft");
        if (savedDraft) {
            try { return JSON.parse(savedDraft); } catch (e) { }
        }
        if (location.state?.sourceData) {
            return {
                ...location.state.sourceData,
                amended_from: location.state.sourceData.series || location.state.sourceData.id,
                custom_fields: location.state.sourceData.custom_fields || {}
            };
        }
        return {
            series: "MAT-MR-.YYYY.-",
            transaction_date: new Date().toISOString().split("T")[0],
            purpose: "",
            required_by: "",
            price_list: "",
            terms: "",
            terms_and_conditions_content: "",
            custom_fields: {}
        };
    });

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

    const materialRequestCustom = useDocTypeCustomization("Material Request", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields || {},
    });

    const baseTabs = React.useMemo(() => ([
        { id: "details", label: materialRequestCustom?.getSectionLabel?.("details", "Details") || "Details", badge: "01" },
        { id: "terms", label: materialRequestCustom?.getSectionLabel?.("terms", "Terms and Conditions") || "Terms and Conditions", badge: "02" },
    ]), [materialRequestCustom]);

    const resolvedTabs = React.useMemo(() => {
        if (materialRequestCustom?.getDynamicStepConfig) {
            return materialRequestCustom.getDynamicStepConfig(baseTabs, { includeReview: false });
        }
        return baseTabs;
    }, [materialRequestCustom, baseTabs]);

    React.useEffect(() => {
        if (resolvedTabs.length > 0 && !resolvedTabs.some((t) => t.id === activeSection)) {
            setActiveSection(resolvedTabs[0].id);
        }
    }, [resolvedTabs, activeSection]);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("material-request-form");
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const handleCustomFieldChange = (fieldname, value) => {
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
                    disabled={cf.read_only}
                />
            </div>
        ));
    };

    const [items, setItems] = useState(() => {
        const savedItems = sessionStorage.getItem("mrCreateItemsDraft");
        if (savedItems) {
            try {
                const parsed = JSON.parse(savedItems);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            } catch (e) { }
        }
        if (location.state?.sourceData?.items?.length > 0) {
            return location.state.sourceData.items.map(item => ({ ...item, id: Date.now() + Math.random() }));
        }
        return [
            { id: Date.now(), item_code: "", required_by: "", quantity: "", source_warehouse: "", target_warehouse: "", customer: "", uom: "" }
        ];
    });

    const [isSaved, setIsSaved] = useState(false);
    const [isDirty, setIsDirty] = useState(true);
    const [docStatus, setDocStatus] = useState("Draft");
    const [orderId, setOrderId] = useState(null);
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
    const [customizeRowIndex, setCustomizeRowIndex] = useState(() => {
        const savedIdx = sessionStorage.getItem("mrCustomizeRowReturnIndex");
        if (savedIdx !== null && savedIdx !== undefined && savedIdx !== "") {
            const parsed = parseInt(savedIdx, 10);
            return Number.isNaN(parsed) ? null : parsed;
        }
        return null;
    });
    const [showBOMModal, setShowBOMModal] = useState(false);

    const saveDraftForReturn = () => {
        try {
            sessionStorage.setItem("mrCreateFormDraft", JSON.stringify(formData));
            sessionStorage.setItem("mrCreateItemsDraft", JSON.stringify(items));
            sessionStorage.setItem("mrCreateActiveSection", activeSection);
        } catch (e) { }
    };

    const clearReturnDrafts = () => {
        sessionStorage.removeItem("mrCreateFormDraft");
        sessionStorage.removeItem("mrCreateItemsDraft");
        sessionStorage.removeItem("mrCreateActiveSection");
        sessionStorage.removeItem("mrCreateTargetField");
        sessionStorage.removeItem("mrInlineRowReturnIndex");
        sessionStorage.removeItem("mrInlineRowTargetField");
        sessionStorage.removeItem("mrCustomizeRowReturnIndex");
        sessionStorage.removeItem("mrCustomizeRowTargetField");
        sessionStorage.removeItem("mrCustomizeRowDraft");
    };

    const navigateToCreateFromMR = (path, targetField, rowIndex = null) => {
        saveDraftForReturn();
        try {
            if (rowIndex !== null) {
                sessionStorage.setItem("mrInlineRowReturnIndex", String(rowIndex));
                sessionStorage.setItem("mrInlineRowTargetField", targetField);
            } else {
                sessionStorage.setItem("mrCreateTargetField", targetField);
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
    const [showSOModal, setShowSOModal] = useState(false);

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
            setCustomizeRowIndex(index + 1); // keep looking at the current row which shifted down
        } else if (action === 'duplicate') {
            const newItems = [...items];
            newItems.splice(index + 1, 0, { ...newItems[index], id: Date.now() + Math.random() });
            setItems(newItems);
            setIsDirty(true);
        }
    };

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

        const targetField = sessionStorage.getItem("mrCustomizeRowTargetField") || sessionStorage.getItem("mrInlineRowTargetField");
        const targetIndexStr = sessionStorage.getItem("mrCustomizeRowReturnIndex") ?? sessionStorage.getItem("mrInlineRowReturnIndex");
        const formTargetField = sessionStorage.getItem("mrCreateTargetField");
        const rowDraftStr = sessionStorage.getItem("mrCustomizeRowDraft");
        const targetIndex = targetIndexStr !== null ? parseInt(targetIndexStr, 10) : NaN;

        const createdItemRaw = sessionStorage.getItem("itemTableCreatedItem");
        const createdUomRaw = sessionStorage.getItem("newlyCreatedUom") || sessionStorage.getItem("newlyCreatedUOM");
        const createdWarehouse = sessionStorage.getItem("newlyCreatedWarehouse");
        const createdAccount = sessionStorage.getItem("newlyCreatedAccount");
        const createdProject = sessionStorage.getItem("newlyCreatedProject");
        const createdCostCenter = sessionStorage.getItem("newlyCreatedCostCenter");
        const createdCustomer = sessionStorage.getItem("newlyCreatedCustomer");
        const createdPriceList = sessionStorage.getItem("newlyCreatedPriceList");

        let createdItemObj = null;
        if (createdItemRaw) {
            try {
                const parsedItem = JSON.parse(createdItemRaw);
                createdItemObj = parsedItem?.data || parsedItem;
            } catch (e) { }
        }
        let createdUomValue = createdUomRaw || "";
        if (createdUomRaw && createdUomRaw.trim().startsWith("{")) {
            try {
                const parsedUom = JSON.parse(createdUomRaw);
                createdUomValue = parsedUom.uom_name || parsedUom.name || "";
            } catch (e) { }
        }

        let resolvedFieldValue = null;
        if (targetField === "item_code" && createdItemObj) {
            resolvedFieldValue = createdItemObj.item_code || createdItemObj.name || "";
            if (resolvedFieldValue) {
                setAvailableItems(prev => prev.some(i => i.item_code === resolvedFieldValue) ? prev : [...prev, createdItemObj]);
            }
        } else if ((targetField === "uom" || targetField === "stock_uom") && createdUomValue) {
            resolvedFieldValue = createdUomValue;
            setUoms(prev => prev.some(u => u.uom_name === createdUomValue) ? prev : [...prev, { uom_name: createdUomValue }]);
        } else if (targetField === "target_warehouse" && createdWarehouse) {
            resolvedFieldValue = createdWarehouse;
            setWarehouses(prev => prev.some(w => w.warehouse_name === createdWarehouse) ? prev : [...prev, { warehouse_name: createdWarehouse }]);
        } else if ((targetField === "expense_account" || targetField === "wip_composite_asset") && createdAccount) {
            resolvedFieldValue = createdAccount;
            setAccounts(prev => prev.some(a => a.account_name === createdAccount) ? prev : [...prev, { account_name: createdAccount }]);
        } else if (targetField === "project" && createdProject) {
            resolvedFieldValue = createdProject;
            setProjects(prev => prev.some(p => (p.project_name || p.projectName) === createdProject) ? prev : [...prev, { project_name: createdProject }]);
        } else if (targetField === "cost_center" && createdCostCenter) {
            resolvedFieldValue = createdCostCenter;
            setCostCenters(prev => prev.some(c => c.cost_center_name === createdCostCenter) ? prev : [...prev, { cost_center_name: createdCostCenter }]);
        }

        if (!Number.isNaN(targetIndex) && targetField) {
            let rowDraft = null;
            if (rowDraftStr) {
                try { rowDraft = JSON.parse(rowDraftStr); } catch (e) { }
            }
            setItems(prev => prev.map((row, idx) => {
                if (idx !== targetIndex) return row;
                const baseRow = rowDraft ? { ...row, ...rowDraft } : { ...row };
                if (resolvedFieldValue) {
                    baseRow[targetField] = resolvedFieldValue;
                    if (targetField === "item_code" && createdItemObj) {
                        if (createdItemObj.item_name || createdItemObj.name) {
                            baseRow.item_name = createdItemObj.item_name || createdItemObj.name;
                        }
                        if (createdItemObj.description && !baseRow.description) {
                            baseRow.description = createdItemObj.description;
                        }
                        const uomVal = createdItemObj.stock_uom_name || createdItemObj.stock_uom_id || createdItemObj.stock_uom || createdItemObj.uom || "";
                        if (uomVal) {
                            baseRow.uom = baseRow.uom || uomVal;
                            baseRow.stock_uom = baseRow.stock_uom || uomVal;
                        }
                        if (createdItemObj.standard_rate !== undefined && createdItemObj.standard_rate !== null) {
                            baseRow.rate = baseRow.rate || createdItemObj.standard_rate;
                        }
                    }
                }
                return baseRow;
            }));
            setIsDirty(true);
        }

        if (formTargetField) {
            if (formTargetField === "customer" && createdCustomer) {
                setCustomers(prev => prev.some(c => c.customer_name === createdCustomer) ? prev : [...prev, { customer_name: createdCustomer }]);
                setFormData(prev => ({ ...prev, customer: createdCustomer }));
                setIsDirty(true);
            } else if (formTargetField === "price_list" && createdPriceList) {
                setPriceLists(prev => prev.some(p => p.price_list_name === createdPriceList) ? prev : [...prev, { price_list_name: createdPriceList }]);
                setFormData(prev => ({ ...prev, price_list: createdPriceList }));
                setIsDirty(true);
            } else if ((formTargetField === "set_target_warehouse" || formTargetField === "set_source_warehouse") && createdWarehouse) {
                setWarehouses(prev => prev.some(w => w.warehouse_name === createdWarehouse) ? prev : [...prev, { warehouse_name: createdWarehouse }]);
                setFormData(prev => ({ ...prev, [formTargetField]: createdWarehouse }));
                setIsDirty(true);
            }
        }

        const cleanupTimer = setTimeout(() => {
            clearReturnDrafts();
            sessionStorage.removeItem("itemTableCreatedItem");
            sessionStorage.removeItem("newlyCreatedUom");
            sessionStorage.removeItem("newlyCreatedUOM");
            sessionStorage.removeItem("newlyCreatedWarehouse");
            sessionStorage.removeItem("newlyCreatedAccount");
            sessionStorage.removeItem("newlyCreatedProject");
            sessionStorage.removeItem("newlyCreatedCostCenter");
            sessionStorage.removeItem("newlyCreatedCustomer");
            sessionStorage.removeItem("newlyCreatedPriceList");
        }, 500);
        return () => clearTimeout(cleanupTimer);
    }, []);

    const toggleRowSelect = (index) => {
        setSelectedRows(prev => {
            const next = new Set(prev);
            if (next.has(index)) next.delete(index); else next.add(index);
            return next;
        });
    };

    const deleteSelectedRows = () => {
        setItems(items.filter((_, i) => !selectedRows.has(i)));
        setSelectedRows(new Set());
        setIsDirty(true);
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setIsDirty(true);
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;

        if (field === 'item_code' && value) {
            const selectedItem = availableItems.find(i => i.item_code === value);
            if (selectedItem) {
                newItems[index].uom = selectedItem.stock_uom_name || selectedItem.stock_uom_id || selectedItem.stock_uom || selectedItem.uom || "";
            }
        }

        setItems(newItems);
        setIsDirty(true);
    };

    const addRow = () => {
        setItems([...items, { id: Date.now(), item_code: "", required_by: "", quantity: "", source_warehouse: "", target_warehouse: "", customer: "", uom: "" }]);
        setIsDirty(true);
    };

    const removeRow = (index) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
        setIsDirty(true);
    };

    const addMultipleRows = () => {
        const newRows = [
            { id: Date.now(), item_code: '', required_by: '', quantity: '', source_warehouse: '', target_warehouse: '', customer: '', uom: '' },
            { id: Date.now() + 1, item_code: '', required_by: '', quantity: '', source_warehouse: '', target_warehouse: '', customer: '', uom: '' },
        ];
        setItems([...items, ...newRows]);
        setIsDirty(true);
    };

    const appendSourceItems = (data) => {
        if (data && data.items) {
            const newItems = data.items.map(item => ({
                ...item,
                id: Date.now() + Math.random(),
            }));

            if (items.length === 1 && !items[0].item_code) {
                setItems(newItems);
            } else {
                setItems(prev => [...prev, ...newItems]);
            }
            setIsDirty(true);
        }
    };

    const handleSalesOrderSelect = (data) => {
        appendSourceItems(data);
        setShowSOModal(false);
    };

    const handleBOMSelect = (data) => {
        appendSourceItems(data);
        setShowBOMModal(false);
    };

    const validate = () => {
        if (!formData.series) return "Series is required";
        if (!formData.transaction_date) return "Transaction Date is required";
        if (!formData.purpose) return "Purpose is required";
        for (let i = 0; i < items.length; i++) {
            if (!items[i].item_code) return `Row ${i + 1}: Item Code is required`;
            if (!items[i].quantity || items[i].quantity <= 0) return `Row ${i + 1}: Quantity must be greater than 0`;
            if (!items[i].uom) return `Row ${i + 1}: UOM is required`;
        }
        return null;
    };

    const handleSave = async () => {
        const err = validate();
        if (err) return alert(err);

        try {
            // Only include fields the backend schema knows about
            const mergedCustomFields = {
                ...(formData.custom_fields || {}),
                ...(formData.set_target_warehouse ? { set_target_warehouse: formData.set_target_warehouse } : {}),
                ...(formData.set_source_warehouse ? { set_source_warehouse: formData.set_source_warehouse } : {}),
            };
            const cleanForm = {
                series: formData.series,
                transaction_date: formData.transaction_date,
                purpose: formData.purpose,
                required_by: formData.required_by || null,
                price_list: formData.price_list || null,
                status: formData.status || "Draft",
                company: formData.company || null,
                terms: formData.terms || null,
                terms_and_conditions_content: formData.terms_and_conditions_content || null,
                custom_fields: mergedCustomFields,
            };

            const payload = {
                ...cleanForm,
                custom_fields: mergedCustomFields,
                items: items.map(item => ({
                    item_code: item.item_code,
                    required_by: item.required_by || null,
                    quantity: Number(item.quantity),
                    source_warehouse: item.source_warehouse || null,
                    target_warehouse: item.target_warehouse || null,
                    customer: item.customer || null,
                    uom: item.uom,
                }))
            };

            if (isSaved && orderId) {
                const { updateMaterialRequest } = await import('../../services/materialRequestService');
                await updateMaterialRequest(orderId, payload);
            } else {
                const res = await createMaterialRequest(payload);
                setIsSaved(true);
                setOrderId(res.id);
                setDocStatus("Draft");
            }
            setIsDirty(false);
            alert("Material Request saved successfully!");
        } catch (e) {
            alert("Error: " + e.message);
        }
    };

    const purpose = formData.purpose;
    const showSourceWarehouse = purpose === "Material Transfer" || purpose === "Material Issue";
    const showTargetWarehouse = purpose === "" || purpose === "Purchase" || purpose === "Material Transfer" || purpose === "Manufacture" || purpose === "Customer Provided";
    const showCustomer = purpose === "Customer Provided";

    const handleSubmit = async () => {
        if (!isSaved || !orderId) return alert("Please save the Material Request first before submitting.");
        if (isDirty) return alert("Please save changes before submitting.");

        try {
            const { submitMaterialRequest } = await import('../../services/materialRequestService');
            await submitMaterialRequest(orderId);

            alert("Material Request submitted successfully!");
            navigate(`/material-requests/${orderId}`, { replace: true });
        } catch (e) {
            alert("Error: " + e.message);
        }
    };

    return (
        <div className="clp-page">
            <style>{css}</style>
            <header className="clp-header">
                <div className="clp-header-left">
                    <button type="button" className="uiverse-back-btn" onClick={() => { clearReturnDrafts(); navigate("/material-requests"); }} title="Go Back">
                        <div className="green-box">
                            <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                        </div>
                        <span className="btn-label">Go Back</span>
                    </button>
                    <div className="clp-title-row">
                        <h1 className="clp-title">Create Material Request</h1>
                        <span className="clp-status-pill" style={{ borderRadius: "6px" }}>
                            <span className="clp-status-dot" />
                            {isSaved ? "Draft" : "Draft / Not Saved"}
                        </span>
                    </div>
                </div>
                <div className="clp-header-actions">
                    <GetItemsFromDropdown onChange={(val) => {
                        if (val === "bom") setShowBOMModal(true);
                        if (val === "so") setShowSOModal(true);
                        if (val === "pb") alert("Product Bundle integration coming soon");
                    }} />

                    <div style={{ position: "relative", display: "inline-block" }}>
                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "32px", padding: 0 }}
                            onClick={() => setIsMoreMenuOpen((v) => !v)}
                            title="More Actions"
                            aria-label="More Actions - Customize Form"
                        >
                            <MoreVertical size={14} />
                        </button>
                        {isMoreMenuOpen && (
                            <div
                                className="terr-dropdown-menu"
                                style={{
                                    position: "absolute",
                                    top: "calc(100% + 4px)",
                                    right: 0,
                                    borderRadius: "8px",
                                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                                    zIndex: 1000,
                                    minWidth: "170px",
                                    padding: "6px",
                                    overflow: "hidden",
                                }}
                            >
                                <button
                                    type="button"
                                    className="terr-dropdown-item"
                                    style={{
                                        width: "100%",
                                        padding: "8px 12px",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        background: "transparent",
                                        border: "none",
                                        borderRadius: "6px",
                                        fontSize: "13px",
                                        fontWeight: 500,
                                        cursor: "pointer",
                                        textAlign: "left",
                                    }}
                                    onClick={() => {
                                        setIsMoreMenuOpen(false);
                                        handleOpenCustomize();
                                    }}
                                >
                                    <Settings size={14} />
                                    <span>Customize Form</span>
                                </button>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        className="clp-btn clp-btn-ghost"
                        onClick={() => { clearReturnDrafts(); navigate("/material-requests"); }}
                    >
                        Cancel
                    </button>

                    {(!isSaved || isDirty) ? (
                        <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSave}>
                            <div className="button-outer"><div className="button-inner"><span>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                Save
                            </span></div></div>
                        </button>
                    ) : (
                        <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmit}>
                            <div className="button-outer"><div className="button-inner"><span>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                Submit
                            </span></div></div>
                        </button>
                    )}
                </div>
            </header>

            <div className="clp-workspace" id="material-request-form">
                <div className="clp-container">
                    <div className="clp-main-content-layout">
                        <div className="clp-form-column">
                            <div className="clp-stepper-bar">
                                {resolvedTabs.map((tab, idx) => (
                                    <div key={tab.id} className={`clp-step-item ${activeSection === tab.id ? "active" : ""}`} onClick={() => setActiveSection(tab.id)}>
                                        <div className="clp-step-badge">{tab.badge || String(idx + 1).padStart(2, "0")}</div>
                                        <div className="clp-step-info"><span className="clp-step-title">{tab.label}</span></div>
                                    </div>
                                ))}
                            </div>

                            {activeSection === "details" && !materialRequestCustom?.isSectionHidden?.("details") && (
                                <div className="clp-section-stack">
                                    <div className="clp-section-card fade-in" data-section="details">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">01</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">{materialRequestCustom?.getSectionLabel?.("details", "General Details") || "General Details"}</h3>
                                                    <p className="clp-section-desc">Basic material request information</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="so-two-col">
                                                {!materialRequestCustom?.isFieldHidden("series") && (
                                                    <div className="so-fg" data-fieldname="series" data-fieldtype="Select" data-original-label="Series">
                                                        <label className="so-label">
                                                            {materialRequestCustom?.getFieldLabel("series", "Series")} {materialRequestCustom?.isFieldRequired("series") && <span className="so-star">*</span>}
                                                        </label>
                                                        <select name="series" value={formData.series} onChange={handleInputChange} disabled={materialRequestCustom?.isFieldReadOnly("series")} className="so-select">
                                                            <option value="MAT-MR-.YYYY.-">MAT-MR-.YYYY.-</option>
                                                        </select>
                                                    </div>
                                                )}
                                                {!materialRequestCustom?.isFieldHidden("transaction_date") && (
                                                    <div className="so-fg" data-fieldname="transaction_date" data-fieldtype="Date" data-original-label="Transaction Date">
                                                        <label className="so-label">
                                                            {materialRequestCustom?.getFieldLabel("transaction_date", "Transaction Date")} {materialRequestCustom?.isFieldRequired("transaction_date") && <span className="so-star">*</span>}
                                                        </label>
                                                        <input type="date" name="transaction_date" value={formData.transaction_date} onChange={handleInputChange} onClick={(e) => { try { e.target.showPicker(); } catch (_) { } }} disabled={materialRequestCustom?.isFieldReadOnly("transaction_date")} className="so-input" />
                                                    </div>
                                                )}
                                                {!materialRequestCustom?.isFieldHidden("purpose") && (
                                                    <div className="so-fg" data-fieldname="purpose" data-fieldtype="Select" data-original-label="Purpose">
                                                        <label className="so-label">
                                                            {materialRequestCustom?.getFieldLabel("purpose", "Purpose")} {materialRequestCustom?.isFieldRequired("purpose") && <span className="so-star">*</span>}
                                                        </label>
                                                        <PurposeDropdown
                                                            value={formData.purpose}
                                                            onChange={val => {
                                                                setFormData(prev => ({ ...prev, purpose: val }));
                                                                setIsDirty(true);
                                                            }}
                                                            disabled={materialRequestCustom?.isFieldReadOnly("purpose")}
                                                        />
                                                    </div>
                                                )}
                                                {!materialRequestCustom?.isFieldHidden("required_by") && (
                                                    <div className="so-fg" data-fieldname="required_by" data-fieldtype="Date" data-original-label="Required By">
                                                        <label className="so-label">
                                                            {materialRequestCustom?.getFieldLabel("required_by", "Required By")} {materialRequestCustom?.isFieldRequired("required_by") && <span className="so-star">*</span>}
                                                        </label>
                                                        <input type="date" name="required_by" value={formData.required_by} onChange={handleInputChange} onClick={(e) => { try { e.target.showPicker(); } catch (_) { } }} disabled={materialRequestCustom?.isFieldReadOnly("required_by")} className="so-input" />
                                                    </div>
                                                )}
                                                {showCustomer && !materialRequestCustom?.isFieldHidden("customer") && (
                                                    <div className="so-fg" data-fieldname="customer" data-fieldtype="Link" data-original-label="Customer">
                                                        <label className="so-label">
                                                            {materialRequestCustom?.getFieldLabel("customer", "Customer")} {materialRequestCustom?.isFieldRequired("customer") && <span className="so-star">*</span>}
                                                        </label>
                                                        <SearchableSelect
                                                            value={formData.customer || ''}
                                                            onChange={val => {
                                                                setFormData({ ...formData, customer: val });
                                                                setIsDirty(true);
                                                            }}
                                                            options={customers.map(c => ({ value: c.customer_name, label: c.customer_name }))}
                                                            placeholder="Select Customer"
                                                            onCreateNew={() => navigateToCreateFromMR('/customers/new', 'customer')}
                                                            createNewText="+ Create New Customer"
                                                            isReadOnly={materialRequestCustom?.isFieldReadOnly("customer")}
                                                        />
                                                    </div>
                                                )}
                                                {!materialRequestCustom?.isFieldHidden("price_list") && (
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
                                                            onCreateNew={() => navigateToCreateFromMR('/price-lists/new', 'price_list')}
                                                            createNewText="+ Create New Price List"
                                                            isReadOnly={materialRequestCustom?.isFieldReadOnly("price_list")}
                                                        />
                                                    </div>
                                                )}
                                                {!materialRequestCustom?.isFieldHidden("scan_barcode") && (
                                                    <div className="so-fg" data-fieldname="scan_barcode" data-fieldtype="Data" data-original-label="Scan Barcode">
                                                        <label className="so-label">{materialRequestCustom?.getFieldLabel("scan_barcode", "Scan Barcode")}</label>
                                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                                            <input type="text" placeholder="Scan Barcode" className="so-input" style={{ flex: 1 }} disabled={materialRequestCustom?.isFieldReadOnly("scan_barcode")} />
                                                        </div>
                                                    </div>
                                                )}
                                                {showTargetWarehouse && !materialRequestCustom?.isFieldHidden("set_target_warehouse") && (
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
                                                            onCreateNew={() => navigateToCreateFromMR('/warehouses/new', 'set_target_warehouse')}
                                                            createNewText="+ Create New Warehouse"
                                                            isReadOnly={materialRequestCustom?.isFieldReadOnly("set_target_warehouse")}
                                                        />
                                                    </div>
                                                )}
                                                {showSourceWarehouse && !materialRequestCustom?.isFieldHidden("set_source_warehouse") && (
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
                                                            onCreateNew={() => navigateToCreateFromMR('/warehouses/new', 'set_source_warehouse')}
                                                            createNewText="+ Create New Warehouse"
                                                            isReadOnly={materialRequestCustom?.isFieldReadOnly("set_source_warehouse")}
                                                        />
                                                    </div>
                                                )}
                                                {renderCustomFieldsForSection("details")}
                                            </div>
                                        </div>
                                    </div>

                                    {!materialRequestCustom?.isFieldHidden("items") && (
                                        <div className="clp-section-card fade-in" data-fieldname="items" data-fieldtype="Table" data-original-label="Items">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">02</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">{materialRequestCustom?.getFieldLabel("items", "Items")}</h3>
                                                        <p className="clp-section-desc">Requested items, quantities, and warehouses</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="table-scroll-container mr-table-wrap" style={{ marginTop: 0 }}>
                                                    <table className="so-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ width: '40px' }}><input type="checkbox" onChange={e => { if (e.target.checked) setSelectedRows(new Set(items.map((_, i) => i))); else setSelectedRows(new Set()); }} /></th>
                                                                <th style={{ width: '40px' }}>No.</th>
                                                                <th>Item Code *</th>
                                                                <th>Required By</th>
                                                                <th>Quantity *</th>
                                                                <th>Target Warehouse</th>
                                                                <th>UOM *</th>
                                                                <th style={{ width: '40px' }}><Settings size={14} style={{ color: '#64748b' }} /></th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {items.map((item, index) => (
                                                                <tr key={item.id} style={selectedRows.has(index) ? { background: '#fef2f2' } : {}}>
                                                                    <td><input type="checkbox" checked={selectedRows.has(index)} onChange={() => toggleRowSelect(index)} /></td>
                                                                    <td>{index + 1}</td>
                                                                    <td>
                                                                        <SearchableSelect
                                                                            value={item.item_code}
                                                                            onChange={val => handleItemChange(index, 'item_code', val)}
                                                                            options={availableItems.map(i => ({ value: i.item_code, label: `${i.item_code}${i.item_name ? ` - ${i.item_name}` : ''}` }))}
                                                                            placeholder="Select Item"
                                                                            onCreateNew={() => navigateToCreateFromMR('/items/new', 'item_code', index)}
                                                                            createNewText="+ Create New Item"
                                                                            usePortal={true}
                                                                        />
                                                                    </td>
                                                                    <td><input type="date" className="so-input" value={item.required_by} onChange={(e) => handleItemChange(index, 'required_by', e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (_) { } }} /></td>
                                                                    <td><input type="number" className="so-input" value={item.quantity || ''} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} /></td>
                                                                    <td>
                                                                        <SearchableSelect
                                                                            value={item.target_warehouse}
                                                                            onChange={val => handleItemChange(index, 'target_warehouse', val)}
                                                                            options={warehouses.map(w => ({ value: w.warehouse_name, label: w.warehouse_name }))}
                                                                            placeholder="Select Warehouse"
                                                                            onCreateNew={() => navigateToCreateFromMR('/warehouses/new', 'target_warehouse', index)}
                                                                            createNewText="+ Create New Warehouse"
                                                                            usePortal={true}
                                                                        />
                                                                    </td>
                                                                    <td><input type="text" className="so-input" value={item.uom} onChange={(e) => handleItemChange(index, 'uom', e.target.value)} /></td>
                                                                    <td>
                                                                        <button type="button" onClick={() => setCustomizeRowIndex(index)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', padding: '4px' }}>
                                                                            <Edit2 size={14} />
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                    <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                                                        {selectedRows.size > 0 && (
                                                            <button type="button" className="mr-delete-row-btn" onClick={deleteSelectedRows}>Delete</button>
                                                        )}
                                                        <button type="button" className="mr-add-row-btn" onClick={addRow}>Add Row</button>
                                                        <button type="button" className="mr-add-row-btn" onClick={addMultipleRows}>Add Multiple</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <CustomizeRowModal
                                        isOpen={customizeRowIndex !== null}
                                        onClose={() => setCustomizeRowIndex(null)}
                                        rowData={customizeRowIndex !== null ? items[customizeRowIndex] : null}
                                        rowIndex={customizeRowIndex}
                                        onSave={(idx, updatedRow) => {
                                            const newItems = [...items];
                                            newItems[idx] = updatedRow;
                                            setItems(newItems);
                                            setIsDirty(true);
                                        }}
                                        onAction={handleRowAction}
                                        onNavigate={(newIndex) => setCustomizeRowIndex(newIndex)}
                                        totalRows={items.length}
                                        availableItems={availableItems}
                                        warehouses={warehouses}
                                        uoms={uoms}
                                        projects={projects}
                                        costCenters={costCenters}
                                        accounts={accounts}
                                        isReadOnly={false}
                                        onBeforeNavigate={saveDraftForReturn}
                                    />
                                </div>
                            )}

                            {activeSection === "terms" && !materialRequestCustom?.isSectionHidden("terms") && (
                                <div className="clp-section-stack">
                                    <div className="clp-section-card fade-in" data-section="terms">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">03</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">{materialRequestCustom?.getSectionLabel?.("terms", "Terms and Conditions") || "Terms and Conditions"}</h3>
                                                    <p className="clp-section-desc">Specify the terms for this material request</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div data-fieldname="terms" data-fieldtype="Link" data-original-label="Terms Template">
                                                <TermsandCondition
                                                    tcName={formData.terms}
                                                    onTcNameChange={(val) => { setFormData(prev => ({ ...prev, terms: val })); setIsDirty(true); }}
                                                    tcDetails={formData.terms_and_conditions_content}
                                                    onTcDetailsChange={(val) => { setFormData(prev => ({ ...prev, terms_and_conditions_content: val })); setIsDirty(true); }}
                                                    termsList={availableTerms}
                                                    onCreateNew={() => navigateToCreateFromMR('/terms/new', 'terms')}
                                                    isReadOnly={materialRequestCustom?.isFieldReadOnly("terms")}
                                                />
                                            </div>
                                            <div style={{ marginTop: 16 }}>
                                                {renderCustomFieldsForSection("terms")}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Dynamic Custom Sections */}
                            {materialRequestCustom?.getCustomSections()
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
                                                        <h3 className="clp-section-title">{sec.label || sec.name || secKey}</h3>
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
                                                                disabled={cf.read_only}
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                            {showSOModal && (
                                <SelectSalesOrderModal
                                    onClose={() => setShowSOModal(false)}
                                    onSelect={handleSalesOrderSelect}
                                />
                            )}
                            {showBOMModal && (
                                <SelectBOMModal
                                    onClose={() => setShowBOMModal(false)}
                                    onSelect={handleBOMSelect}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                docType="Material Request"
                discoveredSections={discoveredSections}
            />
        </div>
    );
};

export default CreateMaterialRequest;

