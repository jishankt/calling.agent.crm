import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { FileText, Package, Trash2, Calendar, Clock, Check, X, Save, Plus, MoreVertical, Settings } from "lucide-react";

import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import StockEntryTypeModal from "./StockEntryTypeModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const css = `\n
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  .se-page, .se-page input, .se-page button, .se-page select, .se-page textarea, .se-page table {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }

  /* Fix SearchableSelect inline styles */
  .se-page .so-select-wrapper input {
    background-color: var(--se-input-bg) !important;
    border: 1px solid var(--se-input-border) !important;
    color: var(--se-text-primary) !important;
    border-radius: 6px !important;
  }
  .se-page .so-select-wrapper > div > div {
    background-color: var(--se-card-bg) !important;
    border: 1px solid var(--se-border) !important;
  }
  .se-page .so-select-wrapper > div > div > div > div {
    color: var(--se-text-primary) !important;
    border-bottom: 1px solid var(--se-border) !important;
  }
  .se-page .so-select-wrapper > div > div > div > div:hover {
    background-color: var(--se-primary-tint) !important;
  }

  /* ROOT SCOPE DESIGN TOKENS */
  .se-page {
    /* Base Theme based on screenshot */
    --se-bg: #F4F7F9;
    --se-header-bg: #FFFFFF;
    --se-card-bg: #FFFFFF;
    --se-card-header-bg: #FFFFFF;
    --se-card-subtle: #F8FAFC;
    --se-border: #E2E8F0;
    --se-input-bg: #FFFFFF;
    --se-input-border: #E2E8F0;
    --se-input-hover: #CBD5E1;
    --se-text-primary: #1E293B;
    --se-text-secondary: #475569;
    --se-text-muted: #94A3B8;
    --se-primary: #0F62FE; /* Bright blue from screenshot */
    --se-primary-hover: #0353E9;
    --se-primary-tint: #EFF6FF;
    --se-danger-tint: #FEF2F2;
    --se-danger: #EF4444;
    --se-font-family: 'Inter', sans-serif;
    
    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--se-bg);
    color: var(--se-text-primary);
    font-family: var(--se-font-family);
    overflow: hidden;
  }

  /* DARK THEME */
  html[data-theme="dark"] .se-page,
  [data-theme="dark"] .se-page {
    --se-bg: #0B1118;
    --se-header-bg: #111A24;
    --se-card-bg: #111A24;
    --se-card-header-bg: #111A24;
    --se-card-subtle: #151F2B;
    --se-border: #263445;
    --se-input-bg: #182330;
    --se-input-border: #263445;
    --se-input-hover: #334155;
    --se-text-primary: #F1F5F9;
    --se-text-secondary: #94A3B8;
    --se-text-muted: #64748B;
    --se-primary: #0F62FE;
    --se-primary-tint: rgba(15, 98, 254, 0.15);
    --se-danger-tint: rgba(239, 68, 68, 0.15);
  }

  .primary-btn-3d { all: unset; cursor: pointer; position: relative; border-radius: 100em; background-color: rgba(0, 0, 0, 0.75); box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
  .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.25; mix-blend-mode: multiply; }
  .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25); }
  .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
  .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 16px !important; height: 34px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, #1e293b, #0f172a); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; overflow: clip; clip-path: inset(0 0 0 0 round 100em); box-shadow: 0 0 0 0 inset rgba(5, 5, 5, 0.1), -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25), 0 0 0 0 inset rgba(5, 5, 5, 0.1), 0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15), 0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2), 0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1), -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5); }
  .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em); }
  .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.02em; font-weight: 700; font-size: 13.5px; color: #ffffff; display: flex; align-items: center; gap: 6px; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

  .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 13px !important; }
  .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 5px !important; }

  html[data-theme="light"] .clp-save-btn-compact, [data-theme="light"] .clp-save-btn-compact, .se-page .clp-save-btn-compact { background-color: rgba(37, 99, 235, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
  html[data-theme="light"] .clp-save-btn-compact .button-outer, [data-theme="light"] .clp-save-btn-compact .button-outer, .se-page .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important; }
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer, [data-theme="light"] .clp-save-btn-compact:hover .button-outer, .se-page .clp-save-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
  html[data-theme="light"] .clp-save-btn-compact .button-inner, [data-theme="light"] .clp-save-btn-compact .button-inner, .se-page .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 14px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important; }
  html[data-theme="light"] .clp-save-btn-compact .button-inner span, [data-theme="light"] .clp-save-btn-compact .button-inner span, .se-page .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 6px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 700 !important; }

  .se-header {
    padding: 16px 32px;
    background: var(--se-bg);
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  
  .se-breadcrumbs {
    font-size: 13px;
    color: var(--se-text-secondary);
    margin-bottom: 8px;
  }
  
  .se-title {
    font-size: 24px;
    font-weight: 700;
    color: var(--se-text-primary);
    margin: 0 0 4px 0;
  }
  
  .se-subtitle {
    font-size: 13px;
    color: var(--se-text-secondary);
    margin: 0;
  }

  .se-workspace {
    flex: 1;
    overflow-y: auto;
    padding: 0 32px 250px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .se-card {
    background: var(--se-card-bg);
    border: 1px solid var(--se-border);
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  }

  .se-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
  }

  .se-card-title-group {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  
  .se-card-icon {
    width: 40px;
    height: 40px;
    background: var(--se-primary-tint);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--se-primary);
  }

  .se-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 30px;
    min-height: 30px;
    padding: 0 14px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
    border: 1px solid transparent;
  }
  
  .se-btn-ghost {
    background: #f1f5f9;
    color: #334155;
    border: 1px solid #e2e8f0;
  }
  .se-btn-ghost:hover {
    background: #e2e8f0;
    color: #0f172a;
    border-color: #94a3b8;
  }

  html[data-theme="dark"] .se-btn-ghost, [data-theme="dark"] .se-btn-ghost {
    background: #182330;
    border-color: #263445;
    color: #CBD5E1;
  }
  html[data-theme="dark"] .se-btn-ghost:hover, [data-theme="dark"] .se-btn-ghost:hover {
    background: #223042;
    color: #F1F5F9;
  }
  
  .se-btn-outline {
    background: transparent;
    border: 1px solid var(--se-primary);
    color: var(--se-primary);
  }
  
  .se-btn-primary {
    background: var(--se-primary);
    border: 1px solid var(--se-primary);
    color: white;
  }

  .se-btn-light {
    background: var(--se-primary-tint);
    color: var(--se-primary);
    border: none;
    font-weight: 600;
  }

  .se-input-group {
    position: relative;
    display: flex;
    align-items: center;
  }

  .se-input-icon {
    position: absolute;
    right: 12px;
    color: var(--se-text-muted);
    pointer-events: none;
  }

  .se-table-container {
    border: 1px solid var(--se-border);
    border-radius: 8px;
    overflow: hidden;
  }

  .se-table th {
    background: transparent;
    padding: 12px 16px;
    font-size: 13px;
    font-weight: 600;
    color: var(--se-text-primary);
    text-align: left;
    border-bottom: 1px solid var(--se-border);
  }

  .se-table td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--se-border);
  }
  
  .se-table tr:last-child td {
    border-bottom: none;
  }

  .se-trash-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    background: var(--se-danger-tint);
    color: var(--se-danger);
    cursor: pointer;
    border: none;
  }

  /* ── TERRITORY-STYLE SECTION CARDS ── */
  .se-page .se-container {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
    min-width: 0;
  }

  .se-page .se-tabs-bar {
    display: flex;
    gap: 24px;
    padding: 12px 20px 0;
    background: var(--se-card-bg);
    border: 1px solid var(--se-border);
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  }

  .se-page .clp-section-card {
    background: var(--se-card-bg);
    border: 1px solid var(--se-border);
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
    overflow: visible;
  }

  .se-page .clp-section-card:hover {
    border-color: var(--se-input-hover);
  }

  .se-page .clp-section-header {
    padding: 14px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: default;
    user-select: none;
    border-bottom: 1px solid var(--se-border);
    background: var(--se-card-header-bg);
    border-radius: 9px 9px 0 0;
  }

  .se-page .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .se-page .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--se-primary-tint);
    color: var(--se-primary);
    font-size: 11px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(15, 98, 254, 0.25);
    flex-shrink: 0;
  }

  html[data-theme="dark"] .se-page .clp-section-number-badge,
  [data-theme="dark"] .se-page .clp-section-number-badge {
    background: var(--se-primary-tint);
    color: #60A5FA;
    border-color: rgba(15, 98, 254, 0.35);
  }

  .se-page .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .se-page .clp-section-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--se-text-primary);
    letter-spacing: -0.01em;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 7px;
    word-break: break-word;
  }

  .se-page .clp-section-desc {
    font-size: 11.5px;
    color: var(--se-text-muted);
    margin: 0;
    word-break: break-word;
  }

  .se-page .clp-section-body {
    padding: 20px 24px;
    box-sizing: border-box;
    width: 100%;
  }

  @media (max-width: 767px) {
    .se-page .clp-section-header {
      padding: 12px 16px;
    }
    .se-page .clp-section-body {
      padding: 16px;
    }
  }
`;







export default function CreateStockEntry() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const [formData, setFormData] = useState(() => {
        const saved = sessionStorage.getItem('seFormData');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error("Failed to parse saved form data", e);
            }
        }
        return {
            series: "",
            entry_type: "",
            posting_date: new Date().toISOString().split('T')[0],
            posting_time: new Date().toLocaleTimeString('en-GB', { hour12: false }),
            edit_posting_date_and_time: false,
            inspection_required: false,
            from_bom: false,
            project: "",
            remarks: "",
            default_source_warehouse: "",
            default_target_warehouse: "",
            items: [],
            custom_fields: {}
        };
    });

    const [items, setItems] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [stockEntryTypes, setStockEntryTypes] = useState([]);
    const [projects, setProjects] = useState([]);
    const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);

    const [activeTab, setActiveTab] = useState("Details");
    const [workOrders, setWorkOrders] = useState([]);
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [subcontractingOrders, setSubcontractingOrders] = useState([]);
    const [isWorkOrderModalOpen, setIsWorkOrderModalOpen] = useState(false);
    const [isSubcontractingOrderModalOpen, setIsSubcontractingOrderModalOpen] = useState(false);
    const [namingSeriesOptions, setNamingSeriesOptions] = useState([]);
    const [editingRowIndex, setEditingRowIndex] = useState(null);

    // Customization & More menu states
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    const stockEntryCustom = useDocTypeCustomization("Stock Entry", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields,
        onCustomFieldsChange: (nextCustom) => {
            setFormData(prev => ({
                ...prev,
                custom_fields: typeof nextCustom === 'function' ? nextCustom(prev.custom_fields || {}) : nextCustom
            }));
        }
    });

    useEffect(() => {
        const handleMenuClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setIsMoreMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleMenuClickOutside);
        return () => document.removeEventListener("mousedown", handleMenuClickOutside);
    }, []);

    const handleOpenCustomize = () => {
        try {
            const formEl = document.querySelector(".se-page") || document.querySelector(".se-workspace") || document.querySelector("main");
            if (formEl) {
                const layout = discoverFormLayoutFromDOM(formEl, "Stock Entry");
                if (layout?.sections?.length) {
                    setDiscoveredSections(layout.sections);
                }
            }
        } catch (e) {
            console.warn("DOM layout discovery failed:", e);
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
    };

    const renderCustomSection = (sec, getNextBadge) => {
        if (!sec || sec.hidden) return null;
        const customFields = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
        if (customFields.length === 0) return null;
        const badgeNum = typeof getNextBadge === "function" ? getNextBadge() : "01";

        return (
            <div
                key={sec.key || sec._uid}
                className="clp-section-card"
                data-section={sec.key || sec.name || sec._uid}
                data-custom-section="true"
            >
                <div className="clp-section-header">
                    <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{badgeNum}</div>
                        <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{sec.label || 'Custom Section'}</h3>
                            {sec.description && <p className="clp-section-desc">{sec.description}</p>}
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                        {customFields.map((cf) => (
                            <div key={cf.fieldname} className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <DynamicCustomField
                                    field={cf}
                                    value={formData.custom_fields?.[cf.fieldname]}
                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                    disabled={stockEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                    labelClassName="se-label"
                                    inputClassName="se-input"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    useEffect(() => {
        fetchItems();
        fetchWarehouses();
        fetchStockEntryTypes();
        fetchNamingSeries();
        fetchProjects();

        const newWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
        const targetField = sessionStorage.getItem('seTargetWarehouseField');
        if (newWarehouse && targetField) {
            try {
                const wh = JSON.parse(newWarehouse);
                const whValue = wh.warehouse_name || wh.name || wh.id;
                setFormData(prev => {
                    const newData = { ...prev };
                    if (targetField === 'default_source') {
                        newData.default_source_warehouse = whValue;
                        newData.items = newData.items.map(i => ({ ...i, source_warehouse_id: whValue }));
                    } else if (targetField === 'default_target') {
                        newData.default_target_warehouse = whValue;
                        newData.items = newData.items.map(i => ({ ...i, target_warehouse_id: whValue }));
                    } else if (targetField.startsWith('item_source_')) {
                        const idx = parseInt(targetField.replace('item_source_', ''), 10);
                        if (newData.items[idx]) newData.items[idx].source_warehouse_id = whValue;
                    } else if (targetField.startsWith('item_target_')) {
                        const idx = parseInt(targetField.replace('item_target_', ''), 10);
                        if (newData.items[idx]) newData.items[idx].target_warehouse_id = whValue;
                    }
                    return newData;
                });
            } catch (e) {
                console.error("Failed to parse newlyCreatedWarehouse", e);
            }
            sessionStorage.removeItem('newlyCreatedWarehouse');
            sessionStorage.removeItem('seTargetWarehouseField');
        }

        const newProject = sessionStorage.getItem('newlyCreatedProject');
        if (newProject) {
            setFormData(prev => ({ ...prev, project: newProject }));
            sessionStorage.removeItem('newlyCreatedProject');
        }
    }, []);

    const fetchNamingSeries = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/naming-series-setup/Stock Entry`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                const seriesArray = (data.series_list || "").split("\n").map(s => s.trim()).filter(s => s);
                setNamingSeriesOptions(seriesArray);
                if (seriesArray.length > 0) {
                    setFormData(prev => ({ ...prev, series: seriesArray[0] }));
                }
            }
        } catch (e) { console.error(e); }
    };

    const fetchProjects = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/projects`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                setProjects(Array.isArray(data) ? data : (data.data || []));
            }
        } catch (e) { console.error(e); }
    };

    const fetchWorkOrders = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/work-orders/`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) setWorkOrders(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchPurchaseOrders = async () => {
        // Keeping this dummy fetch for now, assuming PO is fetched from elsewhere or not implemented yet
        setPurchaseOrders([]);
    };

    const fetchSubcontractingOrders = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/subcontracting-orders/`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) setSubcontractingOrders(await res.json());
        } catch (e) { console.error(e); }
    };



    const fetchStockEntryTypes = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/stock-entry-type/`, { headers: { Authorization: `Bearer ${token}` } });
            const fetched = res.ok ? await res.json() : [];
            const defaultTypes = [
                { name: "Material Receipt", purpose: "Material Receipt" },
                { name: "Material Issue", purpose: "Material Issue" },
                { name: "Material Transfer", purpose: "Material Transfer" },
                { name: "Material Transfer for Manufacture", purpose: "Material Transfer for Manufacture" },
                { name: "Material Consumption for Manufacture", purpose: "Material Consumption for Manufacture" },
                { name: "Manufacture", purpose: "Manufacture" },
                { name: "Send to Subcontractor", purpose: "Send to Subcontractor" },
                { name: "Disassemble", purpose: "Disassemble" },
                { name: "Material Request", purpose: "Material Request" },
                { name: "Stock Bundling", purpose: "Stock Bundling" },
                { name: "Stock Unbuilding", purpose: "Stock Unbuilding" },
                { name: "Stock Reconciliation", purpose: "Stock Reconciliation" },
                { name: "Stock Repacking", purpose: "Stock Repacking" },
                { name: "Stock Hold", purpose: "Stock Hold" }
            ];
            // Merge defaults with fetched, prioritizing fetched if name conflicts
            const fetchedNames = new Set(fetched.map(t => t.name));
            const combined = [...defaultTypes.filter(t => !fetchedNames.has(t.name)), ...fetched];
            setStockEntryTypes(combined);
        } catch (e) { console.error(e); }
    };

    const fetchItems = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/items/`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) setItems(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchWarehouses = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses/`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) setWarehouses(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchEntryForEdit = async () => {
        if (!id) return;
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/stock-entries/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                setFormData({
                    ...data,
                    items: data.items || [],
                    custom_fields: data.custom_fields || {}
                });
            }
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        if (id && !sessionStorage.getItem('warehouseModalIsOpen')) {
            fetchEntryForEdit();
        }
    }, [id]);

    const handleCreateWarehouse = (targetField) => {
        sessionStorage.setItem('seFormData', JSON.stringify(formData));
        sessionStorage.setItem('warehouseModalIsOpen', 'true');
        sessionStorage.setItem('seTargetWarehouseField', targetField);
        navigate("/warehouses", { state: { returnUrl: location.pathname } });
    };

    const handleInputChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleDefaultWarehouseChange = (e) => {
        const { name, value } = e.target;
        const newItems = formData.items.map(item => ({
            ...item,
            [name === 'default_source_warehouse' ? 'source_warehouse_id' : 'target_warehouse_id']: value
        }));
        setFormData({ ...formData, [name]: value, items: newItems });
    };

    const addRow = () => {
        setFormData({
            ...formData,
            items: [...formData.items, {
                item_code: "",
                item_name: "",
                qty: "",
                uom: "",
                source_warehouse_id: "",
                target_warehouse_id: "",
                basic_rate: "",
                basic_amount: "",
                additional_cost: "",
                valuation_rate: "",
                amount: "",
                barcode: "",
                is_finished_item: false,
                is_scrap_item: false,
                description: "",
                retain_sample: false,
                stock_uom: "",
                conversion_factor: "",
                allow_zero_valuation_rate: false,
                serial_and_batch_bundle: "",
                use_serial_no_batch_fields: false,
                batch_no: "",
                serial_no: "",
                manufacturing_date: "",
                expiry_date: "",
                difference_account: "",
                cost_center: "",
                project: ""
            }]
        });
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;

        // Auto calculate amount
        if (field === 'qty' || field === 'valuation_rate') {
            newItems[index].amount = newItems[index].qty * newItems[index].valuation_rate;
        }

        // Auto fill UOM and rate if item selected
        if (field === 'item_code') {
            const selectedItem = items.find(i => i.item_code === value);
            if (selectedItem) {
                newItems[index].item_name = selectedItem.item_name || selectedItem.name || "";
                newItems[index].uom = selectedItem.stock_uom_name || selectedItem.stock_uom_id || "";
                newItems[index].valuation_rate = selectedItem.valuation_rate || 0;
                newItems[index].amount = newItems[index].qty * newItems[index].valuation_rate;
            }
        }

        setFormData({ ...formData, items: newItems });
    };

    const removeRow = (index) => {
        const newItems = [...formData.items];
        newItems.splice(index, 1);
        setFormData({ ...formData, items: newItems });
    };

    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        if (!formData.series) {
            alert("Series is required");
            return;
        }
        if (!formData.entry_type) {
            alert("Stock Entry Type is required");
            return;
        }

        const reqErrors = typeof stockEntryCustom?.validateRequiredFields === 'function' ? stockEntryCustom.validateRequiredFields(formData) : [];
        if (reqErrors && reqErrors.length > 0) {
            alert(reqErrors.join("\n"));
            return;
        }
        if (isSaving) return;
        setIsSaving(true);
        try {
            const token = localStorage.getItem("token");
            const url = id ? `${API_BASE_URL}/stock-entries/${encodeURIComponent(id)}` : `${API_BASE_URL}/stock-entries/`;
            const method = id ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                const data = await res.json();
                sessionStorage.removeItem('seFormData');
                if (!id) {
                    navigate(`/stock-entries/edit/${data.id}`, { replace: true });
                } else {
                    alert("Draft saved successfully!");
                }
            } else {
                const err = await res.json();
                alert(JSON.stringify(err));
            }
        } catch (error) {
            console.error(error);
            alert("Error saving");
        } finally {
            setIsSaving(false);
        }
    };

    const selectedType = stockEntryTypes.find(t => t.name === formData.entry_type);
    const currentPurpose = selectedType ? selectedType.purpose : formData.entry_type; // Fallback to raw string if type not loaded yet

    const showWorkOrder = ["Manufacture", "Material Consumption for Manufacture", "Material Transfer for Manufacture"].includes(currentPurpose);
    const showSubcontractingFields = ["Send to Subcontractor"].includes(currentPurpose);
    const showSourceWarehouse = ["Material Issue", "Material Transfer", "Material Transfer for Manufacture", "Material Consumption for Manufacture", "Manufacture", "Stock Repacking", "Send to Subcontractor", "Disassemble", "Stock Bundling", "Stock Unbuilding"].includes(currentPurpose);
    const showTargetWarehouse = ["Material Receipt", "Material Transfer", "Material Transfer for Manufacture", "Manufacture", "Stock Repacking", "Send to Subcontractor", "Disassemble", "Stock Bundling", "Stock Unbuilding"].includes(currentPurpose);
    const showBomInfo = ["Material Transfer for Manufacture", "Material Consumption for Manufacture", "Manufacture", "Stock Repacking", "Stock Bundling", "Stock Unbuilding"].includes(currentPurpose);

    let sectionCounter = 0;
    const nextSectionBadge = () => String(++sectionCounter).padStart(2, "0");

    return (
        <>
            <StockEntryTypeModal
                isOpen={isTypeModalOpen}
                onClose={() => setIsTypeModalOpen(false)}
                onSuccess={(newType) => {
                    setStockEntryTypes([...stockEntryTypes, newType]);
                    setFormData({ ...formData, entry_type: newType.name });
                    setIsTypeModalOpen(false);
                }}
            />


            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="se-page">
                <header className="se-header">
                    <div className="se-header-left">
                        <div className="se-title-row">
                            <h1 className="se-title">{id ? "Edit Stock Entry" : "New Stock Entry"}</h1>
                        </div>
                        <p className="se-subtitle">Create a new stock movement record</p>
                    </div>
                    <div className="se-header-actions" style={{ display: 'flex', gap: '8px' }}>
                        <button className="se-btn se-btn-ghost" onClick={() => navigate("/stock-entries")} disabled={isSaving}>Cancel</button>
                        {!id ? (
                            <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSave} disabled={isSaving}>
                                <div className="button-outer"><div className="button-inner"><span>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                    {isSaving ? "Saving..." : "Save"}
                                </span></div></div>
                            </button>
                        ) : (
                        <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={async () => {
                            if (!formData.series) {
                                alert("Series is required");
                                return;
                            }
                            if (!formData.entry_type) {
                                alert("Stock Entry Type is required");
                                return;
                            }
                            if (isSaving) return;
                            setIsSaving(true);
                            try {
                                const token = localStorage.getItem("token");
                                const url = id ? `${API_BASE_URL}/stock-entries/${encodeURIComponent(id)}` : `${API_BASE_URL}/stock-entries/`;
                                const method = id ? 'PUT' : 'POST';
                                const saveRes = await fetch(url, {
                                    method: method,
                                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                    body: JSON.stringify(formData)
                                });
                                
                                if (saveRes.ok) {
                                    const saveObj = await saveRes.json();
                                    const submitId = saveObj.id;
                                    
                                    const submitRes = await fetch(`${API_BASE_URL}/stock-entries/${submitId}/submit`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
                                    if (submitRes.ok) {
                                        const submitData = await submitRes.json();
                                        sessionStorage.removeItem('seFormData');
                                        navigate(`/stock-entries/${submitData.id || submitId}`);
                                    } else {
                                        const err = await submitRes.json();
                                        alert(err.detail || JSON.stringify(err));
                                    }
                                } else {
                                    const err = await saveRes.json();
                                    alert(JSON.stringify(err));
                                }
                            } catch (error) {
                                console.error(error);
                                alert("Error submitting");
                            } finally {
                                setIsSaving(false);
                            }
                        }} disabled={isSaving}>
                            <div className="button-outer"><div className="button-inner"><span>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                Submit
                            </span></div></div>
                        </button>
                        )}

                        <div style={{ position: 'relative' }} ref={moreMenuRef}>
                            <button
                                type="button"
                                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                                className="se-btn se-btn-ghost"
                                style={{ padding: '0 8px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                title="More actions"
                            >
                                <MoreVertical size={16} />
                            </button>
                            {isMoreMenuOpen && (
                                <div style={{
                                    position: 'absolute',
                                    right: 0,
                                    top: '100%',
                                    marginTop: '6px',
                                    background: 'var(--se-card-bg, #fff)',
                                    border: '1px solid var(--se-border, #e2e8f0)',
                                    borderRadius: '8px',
                                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                                    zIndex: 1000,
                                    minWidth: '160px',
                                    padding: '4px 0',
                                    overflow: 'hidden'
                                }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsMoreMenuOpen(false);
                                            handleOpenCustomize();
                                        }}
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '8px 14px',
                                            fontSize: '13px',
                                            border: 'none',
                                            background: 'none',
                                            color: 'var(--se-text-primary, #1e293b)',
                                            cursor: 'pointer',
                                            textAlign: 'left'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--se-primary-tint, #eff6ff)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="se-workspace">
                    <div className="se-container clp-form-column">

                        {/* TABS */}
                        <div className="se-tabs-bar">
                            <div onClick={() => setActiveTab("Details")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Details" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Details" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Details" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Details</div>
                            <div onClick={() => setActiveTab("Accounting Dimensions")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Accounting Dimensions" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Accounting Dimensions" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Accounting Dimensions" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Accounting Dimensions</div>
                            <div onClick={() => setActiveTab("Other Info")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Other Info" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Other Info" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Other Info" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Other Info</div>
                        </div>
                        {activeTab === "Details" && (
                            <>
                                {/* MAIN FORM */}
                                {stockEntryCustom?.isSectionVisible?.("details") !== false && (
                                <div className="clp-section-card" data-section="details">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {stockEntryCustom?.getSectionLabel?.("details", "Entry Details") || "Entry Details"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Naming series, stock entry type, posting schedule, and inspection settings
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '48px' }}>

                                        {/* Column 1 */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            {stockEntryCustom?.isFieldVisible?.("series") !== false && (
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                                                    {stockEntryCustom?.getFieldLabel?.("series", "Series") || "Series"} {stockEntryCustom?.isFieldRequired?.("series", true) && <span style={{ color: '#ef4444' }}>*</span>}
                                                </label>
                                                <select
                                                    className="se-input"
                                                    value={formData.series}
                                                    onChange={(e) => setFormData({ ...formData, series: e.target.value })}
                                                    disabled={stockEntryCustom?.isFieldReadOnly?.("series")}
                                                    style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px' }}
                                                >
                                                    {namingSeriesOptions.length > 0 ? (
                                                        namingSeriesOptions.map(series => (
                                                            <option key={series} value={series}>{series}</option>
                                                        ))
                                                    ) : (
                                                        <option value="MAT-STE-.YYYY.-">MAT-STE-.YYYY.-</option>
                                                    )}
                                                </select>
                                            </div>
                                            )}

                                            {stockEntryCustom?.isFieldVisible?.("entry_type") !== false && (
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                                                    {stockEntryCustom?.getFieldLabel?.("entry_type", "Stock Entry Type") || "Stock Entry Type"} {stockEntryCustom?.isFieldRequired?.("entry_type", true) && <span style={{ color: '#ef4444' }}>*</span>}
                                                </label>
                                                <SearchableSelect
                                                    value={formData.entry_type}
                                                    onChange={(val) => setFormData({ ...formData, entry_type: val })}
                                                    options={stockEntryTypes.map(t => ({ value: t.name, label: t.name }))}
                                                    placeholder="Select Entry Type"
                                                    onCreateNew={() => setIsTypeModalOpen(true)}
                                                    createNewText="+ Create a new Stock Entry Type"
                                                    disabled={stockEntryCustom?.isFieldReadOnly?.("entry_type")}
                                                />
                                            </div>
                                            )}

                                        </div>

                                        {/* Column 2 */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            {stockEntryCustom?.isFieldVisible?.("posting_date") !== false && (
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                                                    {stockEntryCustom?.getFieldLabel?.("posting_date", "Posting Date") || "Posting Date"} {stockEntryCustom?.isFieldRequired?.("posting_date") && <span style={{ color: '#ef4444' }}>*</span>}
                                                </label>
                                                <input type="date" name="posting_date" className="se-input" value={formData.posting_date} onChange={handleInputChange} disabled={!formData.edit_posting_date_and_time || stockEntryCustom?.isFieldReadOnly?.("posting_date")} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: !formData.edit_posting_date_and_time ? 'var(--se-bg)' : 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px' }} />
                                            </div>
                                            )}
                                            {stockEntryCustom?.isFieldVisible?.("posting_time") !== false && (
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                                                    {stockEntryCustom?.getFieldLabel?.("posting_time", "Posting Time") || "Posting Time"} {stockEntryCustom?.isFieldRequired?.("posting_time") && <span style={{ color: '#ef4444' }}>*</span>}
                                                </label>
                                                <input type="time" step="1" name="posting_time" className="se-input" value={formData.posting_time} onChange={handleInputChange} disabled={!formData.edit_posting_date_and_time || stockEntryCustom?.isFieldReadOnly?.("posting_time")} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: !formData.edit_posting_date_and_time ? 'var(--se-bg)' : 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px' }} />
                                            </div>
                                            )}

                                        </div>

                                        {/* Column 3 */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '28px' }}>
                                            {stockEntryCustom?.isFieldVisible?.("edit_posting_date_and_time") !== false && (
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                                                <input type="checkbox" name="edit_posting_date_and_time" checked={formData.edit_posting_date_and_time} onChange={handleInputChange} id="edit_posting" disabled={stockEntryCustom?.isFieldReadOnly?.("edit_posting_date_and_time")} style={{ width: '16px', height: '16px', accentColor: 'var(--se-primary)', cursor: 'pointer', borderRadius: '4px' }} />
                                                <label htmlFor="edit_posting" className="se-label" style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: 'var(--se-text-primary)', cursor: 'pointer' }}>
                                                    {stockEntryCustom?.getFieldLabel?.("edit_posting_date_and_time", "Edit Posting Date and Time") || "Edit Posting Date and Time"}
                                                </label>
                                            </div>
                                            )}
                                            {stockEntryCustom?.isFieldVisible?.("inspection_required") !== false && (
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '14px' }}>
                                                <input type="checkbox" name="inspection_required" checked={formData.inspection_required} onChange={handleInputChange} id="inspection_req" disabled={stockEntryCustom?.isFieldReadOnly?.("inspection_required")} style={{ width: '16px', height: '16px', accentColor: 'var(--se-primary)', cursor: 'pointer', borderRadius: '4px' }} />
                                                <label htmlFor="inspection_req" className="se-label" style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: 'var(--se-text-primary)', cursor: 'pointer' }}>
                                                    {stockEntryCustom?.getFieldLabel?.("inspection_required", "Inspection Required") || "Inspection Required"}
                                                </label>
                                            </div>
                                            )}
                                        </div>

                                        {/* Custom fields in details section */}
                                        {stockEntryCustom?.getCustomFieldsForSection?.("details")?.map(cf => (
                                            <div key={cf.fieldname} className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <DynamicCustomField
                                                    field={cf}
                                                    value={formData.custom_fields?.[cf.fieldname]}
                                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                    disabled={stockEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                                    labelClassName="se-label"
                                                    inputClassName="se-input"
                                                />
                                            </div>
                                        ))}

                                    </div>
                                    </div>
                                </div>
                                )}

                                {showBomInfo && stockEntryCustom?.isFieldVisible?.("from_bom") !== false && (
                                <div className="clp-section-card" data-section="bom_info">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">BOM Info</h3>
                                                <p className="clp-section-desc">Bill of Materials reference for manufacturing or repacking</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                                                <input type="checkbox" name="from_bom" checked={formData.from_bom} onChange={handleInputChange} id="from_bom" disabled={stockEntryCustom?.isFieldReadOnly?.("from_bom")} style={{ width: '16px', height: '16px', accentColor: 'var(--se-primary)', cursor: 'pointer', borderRadius: '4px' }} />
                                                <label htmlFor="from_bom" className="se-label" style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: 'var(--se-text-primary)', cursor: 'pointer' }}>
                                                    {stockEntryCustom?.getFieldLabel?.("from_bom", "From BOM") || "From BOM"}
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                )}

                                {stockEntryCustom?.isSectionVisible?.("default_warehouse") !== false && (
                                <div className="clp-section-card" data-section="default_warehouse">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {stockEntryCustom?.getSectionLabel?.("default_warehouse", "Default Warehouse") || "Default Warehouse"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Default source and target warehouses applied across item rows
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                            {showSourceWarehouse && stockEntryCustom?.isFieldVisible?.("default_source_warehouse") !== false && (
                                                <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                    <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                                                        {stockEntryCustom?.getFieldLabel?.("default_source_warehouse", "Default Source Warehouse") || "Default Source Warehouse"} {stockEntryCustom?.isFieldRequired?.("default_source_warehouse") && <span style={{ color: '#ef4444' }}>*</span>}
                                                    </label>
                                                    <div style={{ position: 'relative' }}>
                                                        <SearchableSelect
                                                            value={formData.default_source_warehouse}
                                                            onChange={(val) => handleDefaultWarehouseChange({ target: { name: 'default_source_warehouse', value: val } })}
                                                            options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name || w.name }))}
                                                            placeholder="Select Source Warehouse"
                                                            onCreateNew={() => handleCreateWarehouse('default_source')}
                                                            createNewText="+ Create a new Warehouse"
                                                            disabled={stockEntryCustom?.isFieldReadOnly?.("default_source_warehouse")}
                                                        />
                                                    </div>
                                                    <span style={{ fontSize: '11px', color: 'var(--se-text-muted)', marginTop: '4px' }}>Sets 'Source Warehouse' in each row of the items table.</span>
                                                </div>
                                            )}

                                            {showTargetWarehouse && stockEntryCustom?.isFieldVisible?.("default_target_warehouse") !== false && (
                                                <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                    <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                                                        {stockEntryCustom?.getFieldLabel?.("default_target_warehouse", "Default Target Warehouse") || "Default Target Warehouse"} {stockEntryCustom?.isFieldRequired?.("default_target_warehouse") && <span style={{ color: '#ef4444' }}>*</span>}
                                                    </label>
                                                    <div style={{ position: 'relative' }}>
                                                        <SearchableSelect
                                                            value={formData.default_target_warehouse}
                                                            onChange={(val) => handleDefaultWarehouseChange({ target: { name: 'default_target_warehouse', value: val } })}
                                                            options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name || w.name }))}
                                                            placeholder="Select Target Warehouse"
                                                            onCreateNew={() => handleCreateWarehouse('default_target')}
                                                            createNewText="+ Create a new Warehouse"
                                                            disabled={stockEntryCustom?.isFieldReadOnly?.("default_target_warehouse")}
                                                        />
                                                    </div>
                                                    <span style={{ fontSize: '11px', color: 'var(--se-text-muted)', marginTop: '4px' }}>Sets 'Target Warehouse' in each row of the items table.</span>
                                                </div>
                                            )}

                                            {stockEntryCustom?.getCustomFieldsForSection?.("default_warehouse")?.map(cf => (
                                                <div key={cf.fieldname} className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                    <DynamicCustomField
                                                        field={cf}
                                                        value={formData.custom_fields?.[cf.fieldname]}
                                                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                        disabled={stockEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                                        labelClassName="se-label"
                                                        inputClassName="se-input"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                )}

                                {/* Items Section Card */}
                                <div className="clp-section-card" data-section="items">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Items</h3>
                                                <p className="clp-section-desc">Stock items, source and target warehouses, quantities, and valuation rates</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Items Table Container */}
                                    <div className="clp-section-body" data-fieldname="items" data-fieldtype="Table" data-original-label="Items">
                                    <div style={{ overflow: 'visible', width: '100%', border: '1px solid var(--se-border)', borderRadius: '8px' }}>
                                        <table className="items-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                            <thead>
                                                <tr style={{ background: 'var(--se-card-subtle)', borderBottom: '1px solid var(--se-border)' }}>
                                                    <th style={{ padding: '12px 16px', textAlign: 'center', width: '40px', borderRight: '1px solid var(--se-border)' }}>
                                                        <input type="checkbox" style={{ width: '14px', height: '14px', cursor: 'pointer', borderRadius: '3px' }} />
                                                    </th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'center', color: 'var(--se-text-secondary)', fontWeight: 600, width: '50px', borderRight: '1px solid var(--se-border)' }}>No.</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Source Warehouse</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Target Warehouse</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Item Code <span style={{ color: '#ef4444' }}>*</span></th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, width: '130px', borderRight: '1px solid var(--se-border)' }}>Qty <span style={{ color: '#ef4444' }}>*</span></th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, width: '200px', borderRight: '1px solid var(--se-border)' }}>Basic Rate (as per Stock U...)</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'center', color: 'var(--se-text-secondary)', fontWeight: 600, width: '50px' }}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {formData.items.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--se-text-muted)' }}>
                                                            No items added yet. Click "Add Row" below.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    formData.items.map((item, idx) => (
                                                        <React.Fragment key={idx}>
                                                            <tr style={{ borderBottom: idx === formData.items.length - 1 && editingRowIndex !== idx ? 'none' : '1px solid var(--se-border)', background: 'var(--se-card-bg)', transition: 'background 0.2s ease' }}>
                                                                <td style={{ padding: '12px 16px', textAlign: 'center', borderRight: '1px solid var(--se-border)' }}>
                                                                    <input type="checkbox" style={{ width: '14px', height: '14px', cursor: 'pointer', borderRadius: '3px' }} />
                                                                </td>
                                                                <td style={{ padding: '12px 16px', textAlign: 'center', color: 'var(--se-text-secondary)', fontWeight: 500, borderRight: '1px solid var(--se-border)' }}>{idx + 1}</td>
                                                                <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                    <SearchableSelect
                                                                        value={item.source_warehouse_id}
                                                                        onChange={(val) => handleItemChange(idx, "source_warehouse_id", val)}
                                                                        options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name }))}
                                                                        placeholder=""
                                                                        onCreateNew={() => handleCreateWarehouse(`item_source_${idx}`)}
                                                                        createNewText="+ Create a new Warehouse"
                                                                    />
                                                                </td>
                                                                <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                    <SearchableSelect
                                                                        value={item.target_warehouse_id}
                                                                        onChange={(val) => handleItemChange(idx, "target_warehouse_id", val)}
                                                                        options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name }))}
                                                                        placeholder=""
                                                                        onCreateNew={() => handleCreateWarehouse(`item_target_${idx}`)}
                                                                        createNewText="+ Create a new Warehouse"
                                                                    />
                                                                </td>
                                                                <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                    <SearchableSelect
                                                                        value={item.item_code}
                                                                        onChange={(val) => handleItemChange(idx, "item_code", val)}
                                                                        options={items.map(i => ({ value: i.item_code, label: i.item_code }))}
                                                                        placeholder=""
                                                                        onCreateNew={() => navigate('/create-item')}
                                                                        createNewText="+ Create"
                                                                    />
                                                                </td>
                                                                <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                    <input type="number" className="se-input" value={item.qty || ''} onChange={(e) => handleItemChange(idx, "qty", e.target.value === "" ? "" : parseFloat(e.target.value))} style={{ padding: '0 12px', height: '32px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13px', width: '100%' }} />
                                                                </td>
                                                                <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                    <input type="number" className="se-input" value={item.valuation_rate || ''} onChange={(e) => handleItemChange(idx, "valuation_rate", e.target.value === "" ? "" : parseFloat(e.target.value))} style={{ padding: '0 12px', height: '32px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13px', width: '100%' }} />
                                                                </td>
                                                                <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                                                                    <button onClick={() => setEditingRowIndex(editingRowIndex === idx ? null : idx)} style={{ color: "var(--se-text-secondary)", background: "none", border: "none", cursor: "pointer", padding: "4px", display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} title="Edit Row">
                                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                            {editingRowIndex === idx && (
                                                                <tr style={{ background: 'var(--se-bg)', borderBottom: '1px solid var(--se-border)' }}>
                                                                    <td colSpan={8} style={{ padding: '16px 24px' }}>
                                                                        <div style={{ background: 'var(--se-card-bg)', border: '1px solid var(--se-border)', borderRadius: '6px', padding: '16px' }}>
                                                                            <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: '600', color: 'var(--se-text-primary)' }}>
                                                                                Serial and Batch Tracking (Row #{idx + 1})
                                                                            </h4>
                                                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '12px' }}>
                                                                                <div>
                                                                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: 'var(--se-text-secondary)', marginBottom: '4px' }}>Batch No</label>
                                                                                    <input
                                                                                        type="text"
                                                                                        placeholder="e.g. BATCH-001"
                                                                                        value={item.batch_no || ''}
                                                                                        onChange={(e) => handleItemChange(idx, "batch_no", e.target.value)}
                                                                                        style={{ width: '100%', height: '32px', padding: '0 10px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13px' }}
                                                                                    />
                                                                                </div>
                                                                                <div>
                                                                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: 'var(--se-text-secondary)', marginBottom: '4px' }}>Manufacturing Date</label>
                                                                                    <input
                                                                                        type="date"
                                                                                        value={item.manufacturing_date || ''}
                                                                                        onChange={(e) => handleItemChange(idx, "manufacturing_date", e.target.value)}
                                                                                        style={{ width: '100%', height: '32px', padding: '0 10px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13px' }}
                                                                                    />
                                                                                </div>
                                                                                <div>
                                                                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: 'var(--se-text-secondary)', marginBottom: '4px' }}>Expiry Date</label>
                                                                                    <input
                                                                                        type="date"
                                                                                        value={item.expiry_date || ''}
                                                                                        onChange={(e) => handleItemChange(idx, "expiry_date", e.target.value)}
                                                                                        style={{ width: '100%', height: '32px', padding: '0 10px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13px' }}
                                                                                    />
                                                                                </div>
                                                                            </div>
                                                                            <div>
                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                                                    <label style={{ fontSize: '12px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Serial Nos (one per line)</label>
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={async () => {
                                                                                            if (!item.item_code) { alert("Select an item code first"); return; }
                                                                                            const qty = Math.floor(Math.abs(parseFloat(item.qty || 0)));
                                                                                            if (qty <= 0) { alert("Enter a valid quantity greater than 0"); return; }
                                                                                            try {
                                                                                                const token = localStorage.getItem("token") || localStorage.getItem("access_token");
                                                                                                const res = await fetch(`${API_BASE_URL}/api/purchase-receipts/generate-serials?item_code=${encodeURIComponent(item.item_code)}&qty=${qty}`, {
                                                                                                    headers: { "Authorization": `Bearer ${token}` }
                                                                                                });
                                                                                                if (!res.ok) throw new Error("Failed to generate serials");
                                                                                                const data = await res.json();
                                                                                                handleItemChange(idx, "serial_no", data.formatted || (data.serial_nos || []).join("\n"));
                                                                                            } catch (err) {
                                                                                                alert("Error: " + err.message);
                                                                                            }
                                                                                        }}
                                                                                        style={{ background: '#f0fdf4', border: '1px solid #86efac', color: '#166534', borderRadius: '4px', padding: '2px 8px', fontSize: '11px', cursor: 'pointer', fontWeight: '500' }}
                                                                                    >
                                                                                        + Auto-Generate Serials
                                                                                    </button>
                                                                                </div>
                                                                                <textarea
                                                                                    placeholder="Enter serial numbers, one per line..."
                                                                                    value={item.serial_no || ''}
                                                                                    onChange={(e) => handleItemChange(idx, "serial_no", e.target.value)}
                                                                                    style={{ width: '100%', minHeight: '80px', padding: '8px 10px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '12px', fontFamily: 'monospace' }}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </React.Fragment>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div style={{ marginTop: '16px' }}>
                                        <button className="se-btn se-btn-secondary" style={{ background: 'var(--se-card-bg)', color: 'var(--se-text-primary)', border: '1px solid var(--se-border)', borderRadius: '4px', padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: '500', cursor: 'pointer' }} onClick={addRow}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                            Add Row
                                        </button>
                                    </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === "Accounting Dimensions" && (
                            stockEntryCustom?.isSectionVisible?.("accounting_dimensions") !== false && (
                            <div className="clp-section-card" data-section="accounting_dimensions">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                        <div className="clp-section-title-wrap">
                                            <h3 className="clp-section-title">
                                                {stockEntryCustom?.getSectionLabel?.("accounting_dimensions", "Accounting Dimensions") || "Accounting Dimensions"}
                                            </h3>
                                            <p className="clp-section-desc">
                                                Project tracking and accounting allocation dimensions
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        {stockEntryCustom?.isFieldVisible?.("project") !== false && (
                                        <div style={{ width: '50%' }}>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                                                    {stockEntryCustom?.getFieldLabel?.("project", "Project") || "Project"} {stockEntryCustom?.isFieldRequired?.("project") && <span style={{ color: '#ef4444' }}>*</span>}
                                                </label>
                                                <SearchableSelect
                                                    value={formData.project}
                                                    onChange={(val) => {
                                                        if (val === "CREATE_NEW") {
                                                            sessionStorage.setItem('seFormData', JSON.stringify(formData));
                                                            navigate("/create-project", { state: { returnTo: location.pathname } });
                                                        } else {
                                                            setFormData({ ...formData, project: val });
                                                        }
                                                    }}
                                                    options={projects.map(p => ({ value: p.name || p.id, label: p.project_name || p.name || p.id }))}
                                                    placeholder="Select Project"
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('seFormData', JSON.stringify(formData));
                                                        navigate("/create-project", { state: { returnTo: location.pathname } });
                                                    }}
                                                    createNewText="+ Create a new Project"
                                                    disabled={stockEntryCustom?.isFieldReadOnly?.("project")}
                                                />
                                            </div>
                                        </div>
                                        )}

                                        {stockEntryCustom?.getCustomFieldsForSection?.("accounting_dimensions")?.map(cf => (
                                            <div key={cf.fieldname} style={{ width: '50%' }}>
                                                <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                    <DynamicCustomField
                                                        field={cf}
                                                        value={formData.custom_fields?.[cf.fieldname]}
                                                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                        disabled={stockEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                                        labelClassName="se-label"
                                                        inputClassName="se-input"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            )
                        )}

                        {activeTab === "Other Info" && (
                            stockEntryCustom?.isSectionVisible?.("other_info") !== false && (
                            <div className="clp-section-card" data-section="other_info">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                        <div className="clp-section-title-wrap">
                                            <h3 className="clp-section-title">
                                                {stockEntryCustom?.getSectionLabel?.("other_info", "More Information") || "More Information"}
                                            </h3>
                                            <p className="clp-section-desc">
                                                Opening stock flag, remarks, and additional notes
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                                        {stockEntryCustom?.isFieldVisible?.("is_opening") !== false && (
                                        <div style={{ width: '50%' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)', display: 'block', marginBottom: '6px' }}>
                                                {stockEntryCustom?.getFieldLabel?.("is_opening", "Is Opening") || "Is Opening"} {stockEntryCustom?.isFieldRequired?.("is_opening") && <span style={{ color: '#ef4444' }}>*</span>}
                                            </label>
                                            <select
                                                className="se-input"
                                                value={formData.is_opening || "No"}
                                                onChange={(e) => setFormData({ ...formData, is_opening: e.target.value })}
                                                disabled={stockEntryCustom?.isFieldReadOnly?.("is_opening")}
                                                style={{ width: '100%', padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px' }}>
                                                <option value="No">No</option>
                                                <option value="Yes">Yes</option>
                                            </select>
                                        </div>
                                        )}

                                        {stockEntryCustom?.isFieldVisible?.("remarks") !== false && (
                                        <div style={{ width: '50%' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)', display: 'block', marginBottom: '6px' }}>
                                                {stockEntryCustom?.getFieldLabel?.("remarks", "Remarks") || "Remarks"} {stockEntryCustom?.isFieldRequired?.("remarks") && <span style={{ color: '#ef4444' }}>*</span>}
                                            </label>
                                            <textarea
                                                className="se-input"
                                                value={formData.remarks}
                                                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                                                disabled={stockEntryCustom?.isFieldReadOnly?.("remarks")}
                                                style={{ width: '100%', padding: '12px', minHeight: '120px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px', resize: 'vertical' }}></textarea>
                                        </div>
                                        )}

                                        {stockEntryCustom?.getCustomFieldsForSection?.("other_info")?.map(cf => (
                                            <div key={cf.fieldname} style={{ width: '50%' }}>
                                                <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                    <DynamicCustomField
                                                        field={cf}
                                                        value={formData.custom_fields?.[cf.fieldname]}
                                                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                        disabled={stockEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                                                        labelClassName="se-label"
                                                        inputClassName="se-input"
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                    </div>
                                </div>
                            </div>
                            )
                        )}

                        {/* Custom Sections */}
                        {stockEntryCustom?.getCustomSections?.()?.map((sec) => renderCustomSection(sec, nextSectionBadge))}
                    </div>
                </main>

                {/* Editing Row Modal */}
                {editingRowIndex !== null && formData.items[editingRowIndex] && (
                    <div onClick={() => setEditingRowIndex(null)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
                        <div onClick={(e) => e.stopPropagation()} style={{ background: '#ffffff', width: '100%', maxWidth: '800px', maxHeight: '90vh', borderRadius: '8px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ padding: '24px 24px 16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff' }}>
                                <span style={{ fontSize: '16px', fontWeight: '600', color: 'var(--se-text-primary)' }}>Editing Row #{editingRowIndex + 1}</span>
                                <button onClick={() => setEditingRowIndex(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--se-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                </button>
                            </div>
                            <div style={{ padding: '0 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '24px', flex: 1 }}>
                                <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '50%' }}>
                                    <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Barcode</label>
                                    <input type="text" className="se-input" value={formData.items[editingRowIndex].barcode || ''} onChange={(e) => handleItemChange(editingRowIndex, "barcode", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: '#e0f2fe', color: 'var(--se-text-primary)', fontSize: '13.5px' }} />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                    <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Source Warehouse</label>
                                        <SearchableSelect value={formData.items[editingRowIndex].source_warehouse_id} onChange={(val) => handleItemChange(editingRowIndex, "source_warehouse_id", val)} options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name }))} onCreateNew={() => handleCreateWarehouse(`item_source_${editingRowIndex}`)} createNewText="+ Create a new Warehouse" />
                                    </div>
                                    <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Target Warehouse</label>
                                        <SearchableSelect value={formData.items[editingRowIndex].target_warehouse_id} onChange={(val) => handleItemChange(editingRowIndex, "target_warehouse_id", val)} options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name }))} onCreateNew={() => handleCreateWarehouse(`item_target_${editingRowIndex}`)} createNewText="+ Create a new Warehouse" />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Item Code <span style={{ color: '#ef4444' }}>*</span></label>
                                            <SearchableSelect value={formData.items[editingRowIndex].item_code} onChange={(val) => handleItemChange(editingRowIndex, "item_code", val)} options={items.map(i => ({ value: i.item_code, label: i.item_code }))} />
                                        </div>
                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Item Name</label>
                                            <input type="text" className="se-input" value={formData.items[editingRowIndex].item_name || ''} readOnly style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-bg)', color: 'var(--se-text-secondary)', cursor: 'not-allowed' }} />
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '28px' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--se-text-secondary)', cursor: 'pointer' }}>
                                            <input type="checkbox" checked={formData.items[editingRowIndex].is_finished_item || false} onChange={(e) => handleItemChange(editingRowIndex, "is_finished_item", e.target.checked)} style={{ width: '14px', height: '14px' }} /> Is Finished Item
                                        </label>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--se-text-secondary)', cursor: 'pointer' }}>
                                            <input type="checkbox" checked={formData.items[editingRowIndex].is_scrap_item || false} onChange={(e) => handleItemChange(editingRowIndex, "is_scrap_item", e.target.checked)} style={{ width: '14px', height: '14px' }} /> Is Scrap Item
                                        </label>
                                    </div>
                                </div>

                                <div style={{ borderTop: '1px solid var(--se-border)', paddingTop: '24px' }}>
                                    <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Description</label>
                                        <textarea className="se-input" value={formData.items[editingRowIndex].description || ''} onChange={(e) => handleItemChange(editingRowIndex, "description", e.target.value)} style={{ padding: '8px 12px', height: '60px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px', resize: 'vertical' }} />
                                    </div>
                                </div>

                                <div>
                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: 'var(--se-text-primary)' }}>Quantity</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Qty <span style={{ color: '#ef4444' }}>*</span></label>
                                            <input type="number" className="se-input" value={formData.items[editingRowIndex].qty || ''} onChange={(e) => handleItemChange(editingRowIndex, "qty", e.target.value === "" ? "" : parseFloat(e.target.value))} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                        </div>
                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>UOM <span style={{ color: '#ef4444' }}>*</span></label>
                                            <input type="text" className="se-input" value={formData.items[editingRowIndex].uom || ''} onChange={(e) => handleItemChange(editingRowIndex, "uom", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--se-text-secondary)', cursor: 'pointer' }}>
                                                <input type="checkbox" checked={formData.items[editingRowIndex].retain_sample || false} onChange={(e) => handleItemChange(editingRowIndex, "retain_sample", e.target.checked)} style={{ width: '14px', height: '14px' }} /> Retain Sample
                                            </label>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Stock UOM</label>
                                                <input type="text" className="se-input" value={formData.items[editingRowIndex].stock_uom || ''} onChange={(e) => handleItemChange(editingRowIndex, "stock_uom", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                            </div>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Conversion Factor <span style={{ color: '#ef4444' }}>*</span></label>
                                                <input type="number" className="se-input" value={formData.items[editingRowIndex].conversion_factor || ''} onChange={(e) => handleItemChange(editingRowIndex, "conversion_factor", e.target.value === "" ? "" : parseFloat(e.target.value))} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ borderTop: '1px solid var(--se-border)', paddingTop: '24px' }}>
                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: 'var(--se-text-primary)' }}>Rates</h4>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Basic Rate (as per Stock UOM)</label>
                                            <input type="text" className="se-input" value={formData.items[editingRowIndex].basic_rate || ''} onChange={(e) => handleItemChange(editingRowIndex, "basic_rate", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                        </div>
                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Basic Amount</label>
                                            <input type="text" className="se-input" value={formData.items[editingRowIndex].basic_amount || ''} onChange={(e) => handleItemChange(editingRowIndex, "basic_amount", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                        </div>

                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Additional Cost</label>
                                            <input type="text" className="se-input" value={formData.items[editingRowIndex].additional_cost || ''} onChange={(e) => handleItemChange(editingRowIndex, "additional_cost", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                        </div>
                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Amount</label>
                                            <input type="text" className="se-input" value={formData.items[editingRowIndex].amount || ''} onChange={(e) => handleItemChange(editingRowIndex, "amount", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                        </div>

                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Valuation Rate</label>
                                            <input type="text" className="se-input" value={formData.items[editingRowIndex].valuation_rate || ''} onChange={(e) => handleItemChange(editingRowIndex, "valuation_rate", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                        </div>
                                        <div></div>
                                    </div>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--se-text-secondary)', cursor: 'pointer' }}>
                                        <input type="checkbox" checked={formData.items[editingRowIndex].allow_zero_valuation_rate || false} onChange={(e) => handleItemChange(editingRowIndex, "allow_zero_valuation_rate", e.target.checked)} style={{ width: '14px', height: '14px' }} /> Allow Zero Valuation Rate
                                    </label>
                                </div>

                                <div style={{ borderTop: '1px solid var(--se-border)', paddingTop: '24px' }}>
                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: 'var(--se-text-primary)' }}>Serial No / Batch</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            <button className="se-btn se-btn-ghost" style={{ width: 'fit-content', background: 'var(--se-primary-tint)', color: 'var(--se-primary)', border: 'none' }}>Add Serial / Batch No</button>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--se-text-secondary)', cursor: 'pointer' }}>
                                                <input type="checkbox" checked={formData.items[editingRowIndex].use_serial_no_batch_fields || false} onChange={(e) => handleItemChange(editingRowIndex, "use_serial_no_batch_fields", e.target.checked)} style={{ width: '14px', height: '14px' }} /> Use Serial No / Batch Fields
                                            </label>
                                        </div>
                                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Serial and Batch Bundle</label>
                                            <input type="text" className="se-input" value={formData.items[editingRowIndex].serial_and_batch_bundle || ''} onChange={(e) => handleItemChange(editingRowIndex, "serial_and_batch_bundle", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                        </div>
                                    </div>
                                </div>

                                <div style={{ borderTop: '1px solid var(--se-border)', paddingTop: '24px' }}>
                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: 'var(--se-text-primary)' }}>Accounting</h4>
                                    <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '50%' }}>
                                        <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Difference Account</label>
                                        <input type="text" className="se-input" value={formData.items[editingRowIndex].difference_account || ''} onChange={(e) => handleItemChange(editingRowIndex, "difference_account", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                    </div>
                                </div>

                                <div style={{ borderTop: '1px solid var(--se-border)', paddingTop: '24px' }}>
                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: 'var(--se-text-primary)' }}>Accounting Dimensions</h4>
                                    <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '50%', marginBottom: '16px' }}>
                                        <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Cost Center</label>
                                        <input type="text" className="se-input" value={formData.items[editingRowIndex].cost_center || ''} onChange={(e) => handleItemChange(editingRowIndex, "cost_center", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                    </div>
                                    <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '50%' }}>
                                        <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Project</label>
                                        <input type="text" className="se-input" value={formData.items[editingRowIndex].project || ''} onChange={(e) => handleItemChange(editingRowIndex, "project", e.target.value)} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)' }} />
                                    </div>
                                </div>
                            </div>
                            <div style={{ padding: '16px 24px 24px 24px', background: '#ffffff', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <button onClick={() => { removeRow(editingRowIndex); setEditingRowIndex(null); }} style={{ background: '#fff', color: '#ef4444', border: '1px solid #ef4444', borderRadius: '4px', padding: '8px 16px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>Delete Row</button>
                                <button onClick={() => setEditingRowIndex(null)} style={{ background: '#0f172a', color: '#fff', border: 'none', borderRadius: '4px', padding: '8px 16px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>Save</button>
                            </div>
                        </div>
                    </div>
                )}

                {showCustomizeModal && (
                    <CustomizeFormModal
                        isOpen={showCustomizeModal}
                        onClose={() => setShowCustomizeModal(false)}
                        docType="Stock Entry"
                        discoveredSections={discoveredSections}
                        onLayoutSaved={() => {
                            stockEntryCustom?.refetchCustomization?.();
                        }}
                    />
                )}

            </div>
        </>
    );
}
