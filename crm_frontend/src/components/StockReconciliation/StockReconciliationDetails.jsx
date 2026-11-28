import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";
import { MoreVertical, Settings } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import PermissionGuard from "../PermissionGuard";

export default function StockReconciliationDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [entry, setEntry] = useState(null);
    const [loading, setLoading] = useState(true);
    const [openSection, setOpenSection] = useState('summary');
    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState([]);
    const [warehouses, setWarehouses] = useState([]);

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    const stockReconCustom = useDocTypeCustomization("Stock Reconciliation", {
        form: entry || {},
        setForm: setEntry,
        custom_fields: entry?.custom_fields,
        readOnly: true,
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
            const formEl = document.querySelector(".so-shell") || document.querySelector(".so-main-column") || document.querySelector("main");
            if (formEl) {
                const layout = discoverFormLayoutFromDOM(formEl, "Stock Reconciliation");
                if (layout?.sections?.length) {
                    setDiscoveredSections(layout.sections);
                }
            }
        } catch (e) {
            console.warn("DOM layout discovery failed:", e);
        }
        setShowCustomizeModal(true);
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
                    <div className="so-two-col">
                        {customFields.map((cf) => (
                            <div key={cf.fieldname} className="so-fg">
                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                    {cf.label || cf.fieldname}
                                </label>
                                <input
                                    className="so-input ro"
                                    value={entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}
                                    readOnly
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const toggleSection = (sec) => setOpenSection(prev => prev === sec ? '' : sec);

    useEffect(() => {
        fetchEntry();
        fetchWarehouses();
    }, [id]);

    const fetchWarehouses = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses/`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            if (res.ok) setWarehouses(await res.json());
        } catch (e) {
            console.error("Error fetching warehouses", e);
        }
    };

    const getWarehouseName = (wid) => {
        if (!wid) return "";
        const w = warehouses.find(w => w.id === wid);
        return w ? (w.warehouse_name || w.id) : wid;
    };

    const fetchEntry = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/stock-reconciliation/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) setEntry(await res.json());
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (action) => {
        if (!window.confirm(`Are you sure you want to ${action} this entry?`)) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/stock-reconciliation/${id}/${action}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                alert(`Successfully ${action}ed the stock reconciliation!`);
                fetchEntry();
            }
            else alert(`Failed to ${action}: ${await res.text()}`);
        } catch (e) {
            console.error(e);
            alert(`Error processing ${action}`);
        }
    };

    const handleAmend = () => {
        navigate(`/stock-reconciliation/new`, { state: { amend_from: entry } });
    };

    if (loading) return <div className="so-shell"><div className="so-main" style={{ padding: '2rem' }}>Loading...</div></div>;
    if (!entry) return <div className="so-shell"><div className="so-main" style={{ padding: '2rem' }}>Entry not found</div></div>;

    const totalDifference = entry.items.reduce((sum, item) => sum + (item.difference_qty || 0), 0);
    const totalAmount = entry.items.reduce((sum, item) => sum + (item.amount || 0), 0);
    const totalQty = entry.items.reduce((sum, item) => sum + (item.actual_qty || 0), 0);

    let docStatus = entry.status;
    let statusClass = "default";
    if (docStatus === "Draft") statusClass = "draft";
    if (docStatus === "Submitted") statusClass = "submitted";
    if (docStatus === "Cancelled") statusClass = "cancelled";

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .clp-header { height: 48px; min-height: 48px; background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 40; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02); width: 100%; box-sizing: border-box; }
    .clp-header-left { display: flex; align-items: center; gap: 16px; min-width: 0; flex: 1 1 auto; }
    
    .uiverse-back-btn { position: relative; height: 32px; width: 104px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 24px; width: 24px; background: #2563eb; border-radius: 6px; display: flex; align-items: center; justify-content: flex-start; padding-left: 5px; transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease; z-index: 10; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); background: #2563eb; }
    .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; fill: #ffffff; flex-shrink: 0; }
    .uiverse-back-btn .btn-label { font-size: 11.5px; font-weight: 600; color: #0f172a; z-index: 11; transition: color 0.3s ease; user-select: none; pointer-events: none; padding-left: 24px; }
    .uiverse-back-btn:hover .btn-label { color: #ffffff; }

    .clp-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .clp-title { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 16px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em; margin: 0; white-space: nowrap; }
    .clp-status-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 600; padding: 2px 9px; border-radius: 9999px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; letter-spacing: 0.02em; white-space: nowrap; }
    
    .clp-status-pill.draft { background: #fef9c3; color: #854d0e; border: 1px solid #fde68a; }
    .clp-status-pill.submitted { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .clp-status-pill.cancelled { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }

    .clp-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #94a3b8; }
    .clp-status-pill.draft .clp-status-dot { background: #f59e0b; }
    .clp-status-pill.submitted .clp-status-dot { background: #22c55e; }
    .clp-status-pill.cancelled .clp-status-dot { background: #ef4444; }

    .clp-header-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    
    .primary-btn-3d { all: unset; cursor: pointer; position: relative; border-radius: 100em; background-color: rgba(0, 0, 0, 0.75); box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
    .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.25; mix-blend-mode: multiply; }
    .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25); }
    .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
    .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 16px !important; height: 34px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, #1e293b, #0f172a); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; overflow: clip; clip-path: inset(0 0 0 0 round 100em); }
    .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em); }
    .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.02em; font-weight: 700; font-size: 13.5px; color: #ffffff; display: flex; align-items: center; gap: 6px; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 13px !important; }
    .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 5px !important; }

    html[data-theme="light"] .clp-save-btn-compact, [data-theme="light"] .clp-save-btn-compact, .clp-save-btn-compact { background-color: rgba(37, 99, 235, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-outer, [data-theme="light"] .clp-save-btn-compact .button-outer, .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner, [data-theme="light"] .clp-save-btn-compact .button-inner, .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 14px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner span, [data-theme="light"] .clp-save-btn-compact .button-inner span, .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 6px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 700 !important; }

    .so-btn { height: 30px; min-height: 30px; padding: 0 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:hover:not(:disabled) { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25); }
    
    .so-page-body { flex: 1; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; min-height: 0; width: 100%; max-width: 100vw; }
    .so-page-body::-webkit-scrollbar { width: 6px; }
    .so-page-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    
    .so-layout { display: flex; gap: 28px; padding: 28px 32px 40px; max-width: 1500px; margin: 0 auto; width: 100%; align-items: flex-start; box-sizing: border-box; }
    .so-main-column { flex: 1 1 0; min-width: 0; max-width: 100%; }
    .so-summary-column { flex: 0 0 300px; min-width: 280px; position: sticky; top: 0; display: flex; flex-direction: column; gap: 16px; }
    
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; max-width: 100%; box-sizing: border-box; overflow-wrap: break-word; }
    .so-card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 22px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .so-card-title { font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-value { font-size: 13.5px; color: #1e293b; font-weight: 500; }
    .so-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; box-sizing: border-box; }
    .so-input.ro { background: #f8fafc; cursor: not-allowed; color: #64748b; }
    
    .so-table-wrap { width: 100%; border: 1px solid #e2e8f0; border-radius: 8px; overflow: visible; margin-top: 10px; box-sizing: border-box; -webkit-overflow-scrolling: touch; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .so-table td { padding: 10px 13px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; font-size: 13px; color: #1e293b; }
    .so-table tr:last-child td { border-bottom: none; }
    
    .text-right { text-align: right !important; }
    .text-center { text-align: center !important; }
    
    /* ===== ACCORDION LIVE SUMMARY ===== */
    .ls-panel { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow-y: auto; max-height: calc(100vh - 120px); box-shadow: 0 1px 4px rgba(15,23,42,0.06); scrollbar-width: none; -ms-overflow-style: none; }
    .ls-panel::-webkit-scrollbar { display: none; }
    .ls-panel-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 16px 11px; border-bottom: 1px solid #f1f5f9; }
    .ls-panel-title-wrap { display: flex; align-items: center; gap: 7px; }
    .ls-panel-icon { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 6px; flex-shrink: 0; background: #eff6ff; color: #3b82f6; }
    .ls-panel-heading { font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.06em; font-family: 'DM Sans', sans-serif; }
    .ls-panel-id { font-size: 11px; font-weight: 600; color: #94a3b8; letter-spacing: 0.02em; }
  
    .ls-section { border-bottom: 1px solid #f1f5f9; }
    .ls-section:last-child { border-bottom: none; }
    .ls-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; cursor: pointer; transition: background 0.15s ease; gap: 8px; user-select: none; }
    .ls-row:hover { background: #f8fafc; }
    .ls-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .ls-row-icon { width: 22px; height: 22px; border-radius: 5px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #3b82f6; }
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
    
    /* Record Actions in sidebar */
    .ls-record-wrap { margin-top: 0; }
    .ls-record-head { display: flex; align-items: center; gap: 8px; padding: 13px 16px 11px; }
    .ls-record-heading { font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.06em; font-family: 'DM Sans', sans-serif; }
    .ls-record-body .record-sidebar-root { border: none !important; border-radius: 0 !important; box-shadow: none !important; padding-top: 0; }

    @media (max-width: 900px) {
        .so-two-col { grid-template-columns: 1fr; }
        .so-layout { flex-direction: column; }
        .so-main-column { width: 100%; max-width: 100%; }
        .so-summary-column { width: 100%; flex: 1 1 auto; position: static; min-width: 0; }
    }
    
    /* Header Responsiveness */
    @media (max-width: 1439px) and (min-width: 1024px) { .clp-header { padding: 0 20px; } }
    @media (max-width: 1023px) and (min-width: 768px) { .clp-header { padding: 0 16px; gap: 12px; } }
    @media (max-width: 767px) { 
      .clp-header { height: auto; min-height: 52px; padding: 12px 14px; flex-direction: column; align-items: flex-start; gap: 10px; display: flex; }
      .clp-header-left { display: flex; flex-direction: row; flex-wrap: nowrap; gap: 10px; width: 100%; align-items: center; justify-content: flex-start; overflow: hidden; }
      .clp-title-row { display: flex; flex-direction: row; align-items: center; gap: 8px; margin: 0; width: auto; flex-wrap: nowrap; justify-content: flex-start; overflow: hidden; }
      .clp-title { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; padding: 0; }
      .clp-status-pill { flex-shrink: 0; padding: 2px 6px; font-size: 9.5px; }
      .clp-header-actions { display: flex; width: 100%; justify-content: flex-end; gap: 8px; margin: 0; flex-wrap: nowrap; }
      .uiverse-back-btn { width: 80px; height: 26px; flex-shrink: 0; }
      .uiverse-back-btn .btn-label { font-size: 10.5px; padding-left: 18px; }
      .uiverse-back-btn .green-box { height: 20px; width: 20px; left: 2px; top: 2px; }
      .so-layout { padding: 16px 12px 24px; gap: 16px; }
      .so-card { padding: 16px; border-radius: 8px; margin-bottom: 16px; }
    }
    @media (max-width: 429px) { 
      .clp-header { padding: 10px 12px; gap: 10px; } 
      .clp-header-left { flex-wrap: nowrap; justify-content: flex-start; align-items: center; gap: 8px; }
      .clp-title-row { flex-direction: row; align-items: center; justify-content: flex-start; gap: 6px; }
      .clp-title { font-size: 12.5px; padding-top: 0; }
      .clp-header-actions { justify-content: flex-end; margin-top: 2px; flex-wrap: nowrap; width: 100%; gap: 8px; }
      .so-layout { padding: 12px 8px 20px; gap: 12px; }
      .so-card { padding: 14px; }
    }

    /* Dark Mode Support (simplified) */
    html[data-theme="dark"] .so-shell { background: #0B1118; }
    html[data-theme="dark"] .clp-header { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .clp-title { color: #F1F5F9; }
    html[data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn .btn-label { color: #F1F5F9; }
    html[data-theme="dark"] .so-card { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .so-card-header { border-color: #1E293B; }
    html[data-theme="dark"] .so-card-title { color: #CBD5E1; }
    html[data-theme="dark"] .so-label { color: #64748B; }
    html[data-theme="dark"] .so-value { color: #F1F5F9; }
    html[data-theme="dark"] .so-table-wrap { border-color: #263445; }
    html[data-theme="dark"] .so-table th { background: #151F2B; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-table td { border-color: #1E293B; color: #F1F5F9; }
    html[data-theme="dark"] .ls-panel { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
    html[data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
    html[data-theme="dark"] .ls-panel-heading { color: #F1F5F9; }
    html[data-theme="dark"] .ls-record-heading { color: #F1F5F9; }
    html[data-theme="dark"] .ls-panel-id { color: #475569; }
    html[data-theme="dark"] .ls-section { border-color: #1E293B; }
    html[data-theme="dark"] .ls-row:hover { background: #182330; }
    html[data-theme="dark"] .ls-row-label { color: #CBD5E1; }
    html[data-theme="dark"] .ls-row-preview { color: #64748B; }
    html[data-theme="dark"] .ls-chevron { color: #475569; }
    html[data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
    html[data-theme="dark"] .ls-kv { border-color: #182330; }
    html[data-theme="dark"] .ls-k { color: #475569; }
    html[data-theme="dark"] .ls-v { color: #F1F5F9; }
    html[data-theme="dark"] .ls-grand-box { background: rgba(0,168,120,0.1); border-color: rgba(0,168,120,0.28); }
    html[data-theme="dark"] .ls-grand-label { color: #34D399; }
    html[data-theme="dark"] .ls-grand-val { color: #34D399; }
    html[data-theme="dark"] .ls-v { color: #F1F5F9; }

    html[data-theme="dark"] .ls-panel-icon, [data-theme="dark"] .ls-panel-icon { background: rgba(0,168,120,0.15) !important; color: #00A878 !important; }
    html[data-theme="dark"] .ls-row-icon, [data-theme="dark"] .ls-row-icon { background: rgba(0,168,120,0.15) !important; color: #00A878 !important; }

    html[data-theme="dark"] .uiverse-back-btn, [data-theme="dark"] .uiverse-back-btn { border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn .green-box, [data-theme="dark"] .uiverse-back-btn .green-box { background: #00A878 !important; }

    html[data-theme="dark"] .primary-btn-3d .button-inner, [data-theme="dark"] .primary-btn-3d .button-inner { background-image: linear-gradient(135deg, #1e293b, #0f172a) !important; border-color: rgba(255, 255, 255, 0.15) !important; }
    html[data-theme="dark"] .clp-save-btn-compact, [data-theme="dark"] .clp-save-btn-compact { background-color: rgba(15, 23, 42, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(15, 23, 42, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="dark"] .clp-save-btn-compact .button-outer, [data-theme="dark"] .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25) !important; }
    html[data-theme="dark"] .so-btn-primary, [data-theme="dark"] .so-btn-primary { background: #0f172a !important; border-color: #000000 !important; color: #ffffff !important; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important; }
    html[data-theme="dark"] .so-btn-primary:hover, [data-theme="dark"] .so-btn-primary:hover { background: #1e293b !important; }

    .so-btn-danger { background: #ef4444; border: 1px solid #ef4444; color: #ffffff; }
    .so-btn-danger:hover { background: #dc2626; border-color: #dc2626; }

    html[data-theme="dark"] .so-btn-danger, [data-theme="dark"] .so-btn-danger { background: #ef4444 !important; border-color: #ef4444 !important; color: #ffffff !important; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important; }
    html[data-theme="dark"] .so-btn-danger:hover, [data-theme="dark"] .so-btn-danger:hover { background: #dc2626 !important; }

    .so-table-tfoot { border-top: 2px solid #e2e8f0; background: #f8fafc; }
    .so-tfoot-label { font-size: 13.5px; color: #334155; }
    .so-tfoot-val { font-size: 13.5px; color: #0f172a; }

    html[data-theme="dark"] .so-table-tfoot, [data-theme="dark"] .so-table-tfoot { background: #151F2B; border-top-color: #263445; }
    html[data-theme="dark"] .so-tfoot-label, [data-theme="dark"] .so-tfoot-label { color: #94A3B8; }
    html[data-theme="dark"] .so-tfoot-val, [data-theme="dark"] .so-tfoot-val { color: #F1F5F9; }

    /* Territory-style Section Cards */
    .so-shell .clp-form-column { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
    .so-shell .clp-section-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; box-shadow: 0 2px 8px rgba(15, 14, 30, 0.03); overflow: visible; transition: border-color 0.2s ease, box-shadow 0.2s ease; max-width: 100%; box-sizing: border-box; overflow-wrap: break-word; }
    .so-shell .clp-section-card:hover { border-color: #cbd5e1; }
    .so-shell .clp-section-header { padding: 14px 20px; background: #ffffff; border-bottom: 1px solid #f1f5f9; border-radius: 11px 11px 0 0; display: flex; align-items: center; justify-content: space-between; user-select: none; }
    .so-shell .clp-section-header-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .so-shell .clp-section-number-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .so-shell .clp-section-title-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .so-shell .clp-section-title { font-family: 'Sora', 'DM Sans', sans-serif; font-size: 14px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    .so-shell .clp-section-desc { font-family: 'DM Sans', sans-serif; font-size: 11.5px; color: #64748b; margin: 0; word-break: break-word; }
    .so-shell .clp-section-body { padding: 20px 24px; box-sizing: border-box; width: 100%; }

    @media (max-width: 767px) {
      .so-shell .clp-section-header { padding: 12px 16px; }
      .so-shell .clp-section-body { padding: 16px; }
    }
    @media (max-width: 429px) {
      .so-shell .clp-section-header { padding: 11px 14px; }
      .so-shell .clp-section-body { padding: 14px; }
    }

    html[data-theme="dark"] .so-shell .clp-section-card, [data-theme="dark"] .so-shell .clp-section-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25); }
    html[data-theme="dark"] .so-shell .clp-section-card:hover, [data-theme="dark"] .so-shell .clp-section-card:hover { border-color: #334155; }
    html[data-theme="dark"] .so-shell .clp-section-header, [data-theme="dark"] .so-shell .clp-section-header { background: #111A24; border-bottom-color: #1E293B; }
    html[data-theme="dark"] .so-shell .clp-section-number-badge, [data-theme="dark"] .so-shell .clp-section-number-badge { background: rgba(0, 168, 120, 0.14); color: #00A878; border-color: rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-shell .clp-section-title, [data-theme="dark"] .so-shell .clp-section-title { color: #F1F5F9; }
    html[data-theme="dark"] .so-shell .clp-section-desc, [data-theme="dark"] .so-shell .clp-section-desc { color: #94A3B8; }
    `;

    let sectionCounter = 0;
    const nextSectionBadge = () => String(++sectionCounter).padStart(2, "0");

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <div className="clp-header">
                    <div className="clp-header-left">
                        <button className="uiverse-back-btn" onClick={() => navigate(-1)}>
                            <div className="green-box">
                                <svg viewBox="0 0 24 24" className="back-arrow-icon" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>
                        <div className="clp-title-row">
                            <h1 className="clp-title">
                                Stock Reconciliation <span style={{ opacity: 0.7, fontWeight: 500 }}>· {entry.id}</span>
                            </h1>
                            <div className={`clp-status-pill ${statusClass}`}>
                                <div className="clp-status-dot" />
                                {docStatus || "Draft"}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {docStatus === 'Draft' && (
                            <PermissionGuard doctype="Stock Reconciliation" action="write">
                                <button type="button" className="so-btn so-btn-secondary" onClick={() => navigate(`/stock-reconciliation/edit/${entry.id}`)}>
                                    Edit
                                </button>
                            </PermissionGuard>
                        )}
                        {docStatus === 'Submitted' && (
                            <PermissionGuard doctype="Stock Reconciliation" action="cancel">
                                <button type="button" className="so-btn so-btn-danger" onClick={() => handleAction('cancel')}>
                                    Cancel
                                </button>
                            </PermissionGuard>
                        )}
                        {docStatus === 'Cancelled' && (
                            <PermissionGuard doctype="Stock Reconciliation" action="amend">
                                <button type="button" className="so-btn so-btn-primary" onClick={handleAmend}>
                                    Amend
                                </button>
                            </PermissionGuard>
                        )}

                    </div>
                </div>

                <div className="so-page-body">
                    <div className="so-layout">
                        <div className="so-main-column clp-form-column">
                            {stockReconCustom.isSectionVisible("details") && (
                                <div className="clp-section-card" data-section="details">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {stockReconCustom.getSectionLabel("details", "Reconciliation Details")}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Series, company, purpose, and posting date and time
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="so-two-col">
                                            {stockReconCustom.isFieldVisible("series") && (entry.series || entry.naming_series) && (
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {stockReconCustom.getFieldLabel("series", "Series")}
                                                    </label>
                                                    <input className="so-input ro" value={entry.series || entry.naming_series} readOnly />
                                                </div>
                                            )}
                                            {stockReconCustom.isFieldVisible("posting_date") && entry.posting_date && (
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {stockReconCustom.getFieldLabel("posting_date", "Posting Date")}
                                                    </label>
                                                    <input className="so-input ro" value={entry.posting_date} readOnly />
                                                </div>
                                            )}
                                            {stockReconCustom.isFieldVisible("company") && entry.company && (
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {stockReconCustom.getFieldLabel("company", "Company")}
                                                    </label>
                                                    <input className="so-input ro" value={entry.company} readOnly />
                                                </div>
                                            )}
                                            {stockReconCustom.isFieldVisible("posting_time") && entry.posting_time && (
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {stockReconCustom.getFieldLabel("posting_time", "Posting Time")}
                                                    </label>
                                                    <input className="so-input ro" value={entry.posting_time} readOnly />
                                                </div>
                                            )}
                                            {stockReconCustom.isFieldVisible("purpose") && entry.purpose && (
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {stockReconCustom.getFieldLabel("purpose", "Purpose")}
                                                    </label>
                                                    <input className="so-input ro" value={entry.purpose} readOnly />
                                                </div>
                                            )}
                                            {stockReconCustom.getSectionCustomFields("details").map(cf => (
                                                <div key={cf.fieldname} className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {cf.label || cf.fieldname}
                                                    </label>
                                                    <input
                                                        className="so-input ro"
                                                        value={entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}
                                                        readOnly
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {stockReconCustom.isSectionVisible("default_warehouse") && stockReconCustom.isFieldVisible("default_warehouse") && (
                                <div className="clp-section-card" data-section="default_warehouse">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {stockReconCustom.getSectionLabel("default_warehouse", "Default Warehouse")}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Default warehouse assigned to reconciliation items
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="so-two-col">
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("default_warehouse", "Default Warehouse")}
                                                </label>
                                                <input className="so-input ro" value={getWarehouseName(entry.default_warehouse) || "-"} readOnly />
                                            </div>
                                            {stockReconCustom.getSectionCustomFields("default_warehouse").map(cf => (
                                                <div key={cf.fieldname} className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {cf.label || cf.fieldname}
                                                    </label>
                                                    <input
                                                        className="so-input ro"
                                                        value={entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}
                                                        readOnly
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {stockReconCustom.isSectionVisible("accounting_dimensions") && (
                                <div className="clp-section-card" data-section="accounting_dimensions">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {stockReconCustom.getSectionLabel("accounting_dimensions", "Accounting Dimensions")}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Difference account, cost center, and project allocation
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="so-two-col">
                                            {stockReconCustom.isFieldVisible("difference_account") && (
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {stockReconCustom.getFieldLabel("difference_account", "Difference Account")}
                                                    </label>
                                                    <input className="so-input ro" value={entry.difference_account || "-"} readOnly />
                                                </div>
                                            )}
                                            {stockReconCustom.isFieldVisible("cost_center") && (
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {stockReconCustom.getFieldLabel("cost_center", "Cost Center")}
                                                    </label>
                                                    <input className="so-input ro" value={entry.cost_center || "-"} readOnly />
                                                </div>
                                            )}
                                            {stockReconCustom.isFieldVisible("project") && (
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {stockReconCustom.getFieldLabel("project", "Project")}
                                                    </label>
                                                    <input className="so-input ro" value={entry.project || "-"} readOnly />
                                                </div>
                                            )}
                                            {stockReconCustom.getSectionCustomFields("accounting_dimensions").map(cf => (
                                                <div key={cf.fieldname} className="so-fg">
                                                    <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                        {cf.label || cf.fieldname}
                                                    </label>
                                                    <input
                                                        className="so-input ro"
                                                        value={entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}
                                                        readOnly
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="clp-section-card" data-section="items">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                        <div className="clp-section-title-wrap">
                                            <h3 className="clp-section-title">Items</h3>
                                            <p className="clp-section-desc">
                                                Reconciled items, warehouses, quantities, and valuation summary
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body" data-fieldname="items" data-fieldtype="Table" data-original-label="Items">
                                    <div className="so-table-wrap" style={{ marginTop: 0 }}>
                                        <table className="so-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 40, textAlign: 'center' }}>
                                                <input type="checkbox" style={{ width: '14px', height: '14px', accentColor: '#2563eb', cursor: 'pointer' }} disabled />
                                            </th>
                                            <th style={{ width: '40px', textAlign: 'center' }}>No.</th>
                                            <th>Item Code</th>
                                            <th>Warehouse</th>
                                            <th className="text-right">Quantity</th>
                                            <th className="text-right">Valuation Rate</th>
                                            <th style={{ width: 40, textAlign: 'center' }}>
                                                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {entry.items.map((item, index) => (
                                            <tr key={index}>
                                                <td style={{ textAlign: 'center' }}>
                                                    <input type="checkbox" style={{ width: '14px', height: '14px', accentColor: '#2563eb', cursor: 'pointer' }} disabled />
                                                </td>
                                                <td className="text-center text-[#94a3b8] font-medium">{index + 1}</td>
                                                <td className="font-medium">
                                                    <div>{item.item_code}</div>
                                                    {item.batch_no && (
                                                        <div style={{ fontSize: '11px', color: '#2563eb', fontWeight: 600, marginTop: '2px' }}>
                                                            Batch: {item.batch_no}
                                                        </div>
                                                    )}
                                                    {item.serial_no && (
                                                        <div style={{ fontSize: '11px', color: '#059669', fontWeight: 600, marginTop: '2px' }}>
                                                            Serials: {item.serial_no.split('\n').filter(Boolean).length} counted
                                                        </div>
                                                    )}
                                                </td>
                                                <td>{getWarehouseName(item.warehouse)}</td>
                                                <td className="text-right">{parseFloat(item.actual_qty).toFixed(2)}</td>
                                                <td className="text-right">{parseFloat(item.valuation_rate).toFixed(2)}</td>
                                                <td className="text-center"></td>
                                            </tr>
                                        ))}
                                        {entry.items.length === 0 && (
                                            <tr><td colSpan="7" className="text-center py-8 text-[#94a3b8]">No items in this entry.</td></tr>
                                        )}
                                    </tbody>
                                    {entry.items.length > 0 && (
                                        <tfoot className="so-table-tfoot">
                                            <tr>
                                                <td colSpan="4" className="text-right font-bold py-3 pr-4 so-tfoot-label">Totals:</td>
                                                <td className="text-right font-bold py-3 so-tfoot-val">{totalQty.toFixed(2)}</td>
                                                <td colSpan="2" className="text-right font-bold py-3 so-tfoot-val"></td>
                                            </tr>
                                        </tfoot>
                                    )}
                                        </table>
                                    </div>
                                </div>
                            </div>

                            {/* Render any additional Custom Sections */}
                            {stockReconCustom?.getCustomSections?.()?.map((sec) => renderCustomSection(sec, nextSectionBadge))}
                        </div>

                        <aside className="so-summary-column">
                            <div className="ls-panel">
                                <div className="ls-panel-head">
                                    <div className="ls-panel-title-wrap">
                                        <div className="ls-panel-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 9h6M9 12h6M9 15h4" /></svg>
                                        </div>
                                        <span className="ls-panel-heading">Live Summary</span>
                                    </div>
                                    <span className="ls-panel-id">{entry.id}</span>
                                </div>
                                <div className="ls-section">
                                    <div className="ls-row" onClick={() => toggleSection('summary')}>
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                                            </div>
                                            <span className="ls-row-label">Reconciliation Summary</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{entry.items.length} item{entry.items.length !== 1 ? 's' : ''}</span>
                                            <svg className={`ls-chevron${openSection === 'summary' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                                        </div>
                                    </div>
                                    <div className={`ls-body${openSection === 'summary' ? ' open' : ''}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Purpose</span>
                                                <span className="ls-v">{entry.purpose || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Item Count</span>
                                                <span className="ls-v">{entry.items.length}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Difference</span>
                                                <span className="ls-v" style={{ color: totalDifference < 0 ? '#ef4444' : totalDifference > 0 ? '#10b981' : 'inherit' }}>{totalDifference.toFixed(2)}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Amount</span>
                                                <span className="ls-v">{totalAmount.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* RECORD ACTIONS */}
                                <div className="ls-record-wrap">
                                    <div className="ls-record-head">
                                        <div className="ls-panel-icon" style={{ background: '#eff6ff' }}>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                                        </div>
                                        <span className="ls-record-heading">Record Actions</span>
                                    </div>
                                    <div className="ls-record-body">
                                        <RecordSidebar
                                            doctype="stock-reconciliation"
                                            docId={id}
                                            assignedTo={assignedTo || ""}
                                            onAssignedTo={(email) => setAssignedTo(email)}
                                            ownerOptions={[]}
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

        </>
    );
}
