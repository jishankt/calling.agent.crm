import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, MoreVertical, Settings } from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import PermissionGuard from "../PermissionGuard";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  .se-page, .se-page input, .se-page button, .se-page select, .se-page textarea, .se-page table {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }

  .se-page {
    --se-bg: #F4F7F9;
    --se-header-bg: #FFFFFF;
    --se-card-bg: #FFFFFF;
    --se-border: #E2E8F0;
    --se-input-bg: #FFFFFF;
    --se-input-border: #E2E8F0;
    --se-input-hover: #CBD5E1;
    --se-text-primary: #1E293B;
    --se-text-secondary: #475569;
    --se-text-muted: #94A3B8;
    --se-primary: #0F62FE;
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

  .se-header {
    padding: 16px 32px;
    background: var(--se-bg);
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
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

  .se-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 36px;
    padding: 0 16px;
    border-radius: 6px;
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .se-btn-ghost {
    background: transparent;
    border: 1px solid var(--se-border);
    color: var(--se-text-primary);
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

  .se-input-ro {
    padding: 0 12px;
    height: 36px;
    display: flex;
    align-items: center;
    border: 1px solid transparent;
    background: transparent;
    color: var(--se-text-primary);
    font-size: 13.5px;
    width: 100%;
  }
`;

export default function StockEntryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [warehouses, setWarehouses] = useState({});
  const [activeTab, setActiveTab] = useState("Details");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Customization & More menu states
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const stockEntryCustom = useDocTypeCustomization("Stock Entry", {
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

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden) return null;
    const customFields = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
    if (customFields.length === 0) return null;

    return (
      <div key={sec.key || sec._uid} style={{ borderTop: '1px solid var(--se-border)' }}>
        <details open style={{ borderBottom: 'none' }}>
          <summary style={{ padding: '16px 24px', fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC' }}>
            {sec.label || 'Custom Section'}
          </summary>
          <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {customFields.map((cf) => (
              <div key={cf.fieldname} className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                  {cf.label || cf.fieldname}
                </label>
                <div className="se-input-ro">{entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}</div>
              </div>
            ))}
          </div>
        </details>
      </div>
    );
  };

  useEffect(() => {
    fetchWarehouses().then(() => fetchEntry());
  }, [id]);

  const fetchWarehouses = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE_URL}/warehouses/`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const map = {};
        data.forEach(w => map[w.id] = w.warehouse_name);
        setWarehouses(map);
      }
    } catch (e) { console.error(e); }
  };

  const fetchEntry = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE_URL}/stock-entries/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setEntry(await res.json());
    } catch (e) { console.error(e); }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE_URL}/stock-entries/${id}/submit`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        if (data.id && data.id !== id) {
          navigate(`/stock-entries/${data.id}`, { replace: true });
        } else {
          fetchEntry();
        }
      }
      else alert(JSON.stringify(await res.json()));
    } catch (e) { 
      console.error(e); 
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this entry? This will reverse the stock transaction.")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE_URL}/stock-entries/${id}/cancel`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) fetchEntry();
      else alert(JSON.stringify(await res.json()));
    } catch (e) { console.error(e); }
  };

  const handleAmend = async () => {
    if (!window.confirm("Amend this cancelled entry? It will revert to Draft so you can edit and re-submit it.")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE_URL}/stock-entries/${id}/amend`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        navigate(`/stock-entries/edit/${id}`);
      } else {
        const err = await res.json();
        alert(err.detail || JSON.stringify(err));
      }
    } catch (e) { console.error(e); }
  };

  if (!entry) return <div style={{ padding: "20px" }}>Loading...</div>;

  const currentPurpose = entry.entry_type;
  const showWorkOrder = ["Manufacture", "Material Consumption for Manufacture", "Material Transfer for Manufacture"].includes(currentPurpose);
  const showSubcontractingFields = ["Send to Subcontractor"].includes(currentPurpose);
  const showSourceWarehouse = true;
  const showTargetWarehouse = ["Material Receipt", "Material Transfer", "Material Transfer for Manufacture", "Manufacture", "Stock Repacking", "Send to Subcontractor", "Disassemble", "Stock Bundling", "Stock Unbuilding"].includes(currentPurpose);
  const showBomInfo = ["Material Transfer for Manufacture", "Material Consumption for Manufacture", "Manufacture", "Stock Repacking", "Stock Bundling", "Stock Unbuilding"].includes(currentPurpose);

  let defaultSourceWarehouse = "-";
  let defaultTargetWarehouse = "-";

  if (entry.items && entry.items.length > 0) {
    const firstSource = entry.items[0].source_warehouse_id;
    const firstTarget = entry.items[0].target_warehouse_id;
    
    if (firstSource && entry.items.every(item => item.source_warehouse_id === firstSource)) {
        defaultSourceWarehouse = firstSource;
    }
    
    if (firstTarget && entry.items.every(item => item.target_warehouse_id === firstTarget)) {
        defaultTargetWarehouse = firstTarget;
    }
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="se-page">
        <header className="se-header">
          <div className="se-header-left">
            <div className="se-title-row">
              <h1 className="se-title">{entry.id}</h1>
            </div>
            <p className="se-subtitle">
              Status: <strong style={{ color: entry.status === "Draft" ? "#F59E0B" : entry.status === "Submitted" ? "#3B82F6" : "#EF4444" }}>{entry.status}</strong>
            </p>
          </div>
          <div className="se-header-actions" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button className="se-btn se-btn-ghost" style={{ height: '28px' }} onClick={() => navigate("/stock-entries")}>
              Back
            </button>
            {entry.status === "Draft" && (
              <>
                <PermissionGuard doctype="Stock Entry" action="submit">
                  <button type="button" className="se-btn se-btn-primary" style={{ height: '28px', display: 'flex', alignItems: 'center', gap: '6px', padding: '0 12px' }} onClick={handleSubmit} disabled={isSubmitting}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                    {isSubmitting ? "Submitting..." : "Submit"}
                  </button>
                </PermissionGuard>
              </>
            )}
            {entry.status === "Submitted" && (
              <PermissionGuard doctype="Stock Entry" action="cancel">
                <button type="button" className="se-btn se-btn-primary" style={{ background: "#ef4444", borderColor: "#ef4444", height: "28px" }} onClick={handleCancel}>
                  Cancel
                </button>
              </PermissionGuard>
            )}
            {entry.status === "Cancelled" && (
              <PermissionGuard doctype="Stock Entry" action="amend">
                <button type="button" className="se-btn se-btn-primary" style={{ height: "28px" }} onClick={handleAmend}>
                  Amend
                </button>
              </PermissionGuard>
            )}
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="se-btn se-btn-ghost"
                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                title="More actions"
                style={{ height: '28px', width: '28px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <MoreVertical style={{ width: 16, height: 16, color: '#475569' }} />
              </button>
              {isMoreMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    right: 0,
                    marginTop: "6px",
                    background: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "6px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                    zIndex: 1000,
                    minWidth: "160px",
                    padding: "4px 0",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      handleOpenCustomize();
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      width: "100%",
                      padding: "8px 12px",
                      fontSize: "13px",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      color: "#1E293B",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#F1F5F9")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <Settings style={{ width: 14, height: 14, color: '#475569' }} />
                    Customize Form
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="se-workspace">
          <div className="se-container" style={{ background: 'var(--se-card-bg)', border: '1px solid var(--se-border)', borderRadius: '8px', padding: '0', overflow: 'visible', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>

            {/* TABS */}
            <div style={{ display: 'flex', gap: '24px', padding: '16px 24px 0', borderBottom: '1px solid var(--se-border)', background: '#F8FAFC' }}>
              <div onClick={() => setActiveTab("Details")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Details" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Details" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Details" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Details</div>
              <div onClick={() => setActiveTab("Accounting Dimensions")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Accounting Dimensions" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Accounting Dimensions" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Accounting Dimensions" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Accounting Dimensions</div>
              <div onClick={() => setActiveTab("Other Info")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Other Info" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Other Info" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Other Info" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Other Info</div>
            </div>

            {activeTab === "Details" && (
              <>
                {stockEntryCustom.isSectionVisible("details") && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', padding: '24px' }}>
                    {/* Left Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {stockEntryCustom.isFieldVisible("series") && (
                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                            {stockEntryCustom.getFieldLabel("series", "Naming Series")}
                          </label>
                          <div className="se-input-ro">{entry.id || "-"}</div>
                        </div>
                      )}
                      {stockEntryCustom.isFieldVisible("entry_type") && (
                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                            {stockEntryCustom.getFieldLabel("entry_type", "Stock Entry Type")}
                          </label>
                          <div className="se-input-ro">{entry.entry_type || "-"}</div>
                        </div>
                      )}
                    </div>

                    {/* Right Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {stockEntryCustom.isFieldVisible("posting_date") && (
                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                            {stockEntryCustom.getFieldLabel("posting_date", "Posting Date")}
                          </label>
                          <div className="se-input-ro">{entry.posting_date || "-"}</div>
                        </div>
                      )}
                      {stockEntryCustom.isFieldVisible("posting_time") && (
                        <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                            {stockEntryCustom.getFieldLabel("posting_time", "Posting Time")}
                          </label>
                          <div className="se-input-ro">{entry.posting_time || "-"}</div>
                        </div>
                      )}
                    </div>

                    {stockEntryCustom?.getSectionCustomFields?.("details")?.map(cf => (
                      <div key={cf.fieldname} className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                          {cf.label || cf.fieldname}
                        </label>
                        <div className="se-input-ro">{entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}</div>
                      </div>
                    ))}
                  </div>
                )}

                {stockEntryCustom.isSectionVisible("default_warehouse") && (
                  <div style={{ padding: '0' }}>
                    <details open style={{ borderBottom: '1px solid var(--se-border)' }}>
                      <summary style={{ padding: '16px 24px', fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC' }}>
                        {stockEntryCustom.getSectionLabel("default_warehouse", "Default Warehouse")}
                      </summary>
                      <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        {showSourceWarehouse && stockEntryCustom.isFieldVisible("default_source_warehouse") && (
                          <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                              {stockEntryCustom.getFieldLabel("default_source_warehouse", "Default Source Warehouse")}
                            </label>
                            <div className="se-input-ro">{defaultSourceWarehouse !== "-" ? (warehouses[defaultSourceWarehouse] || defaultSourceWarehouse) : "-"}</div>
                          </div>
                        )}
                        {showTargetWarehouse && stockEntryCustom.isFieldVisible("default_target_warehouse") && (
                          <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                              {stockEntryCustom.getFieldLabel("default_target_warehouse", "Default Target Warehouse")}
                            </label>
                            <div className="se-input-ro">{defaultTargetWarehouse !== "-" ? (warehouses[defaultTargetWarehouse] || defaultTargetWarehouse) : "-"}</div>
                          </div>
                        )}
                        {stockEntryCustom?.getSectionCustomFields?.("default_warehouse")?.map(cf => (
                          <div key={cf.fieldname} className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                              {cf.label || cf.fieldname}
                            </label>
                            <div className="se-input-ro">{entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}</div>
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                )}

                <div style={{ padding: '16px 24px', borderTop: '1px solid var(--se-border)', borderBottom: '1px solid var(--se-border)', background: '#F8FAFC' }}>
                  <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)' }}>Items</h3>
                </div>

                <div style={{ padding: '24px' }}>
                  <div style={{ overflow: 'visible', width: '100%', border: '1px solid var(--se-border)', borderRadius: '8px' }}>
                    <table className="items-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ background: '#F8FAFC', borderBottom: '1px solid var(--se-border)' }}>
                          <th style={{ padding: '12px 16px', textAlign: 'center', width: '40px', borderRight: '1px solid var(--se-border)' }}>
                            <input type="checkbox" disabled style={{ width: '14px', height: '14px', borderRadius: '3px', cursor: 'not-allowed', opacity: 0.7 }} />
                          </th>
                          <th style={{ padding: '12px 16px', textAlign: 'center', color: 'var(--se-text-secondary)', fontWeight: 600, width: '50px', borderRight: '1px solid var(--se-border)' }}>No.</th>
                          <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Source Warehouse</th>
                          <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Target Warehouse</th>
                          <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Item Code</th>
                          <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, width: '130px', borderRight: '1px solid var(--se-border)' }}>Qty</th>
                          <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, width: '200px', borderRight: '1px solid var(--se-border)' }}>Basic Rate</th>
                          <th style={{ padding: '12px 16px', textAlign: 'center', width: '50px' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{color: 'var(--se-text-secondary)'}}><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(!entry.items || entry.items.length === 0) ? (
                          <tr>
                            <td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--se-text-muted)' }}>
                              No items in this entry.
                            </td>
                          </tr>
                        ) : (
                          entry.items.map((item, idx) => (
                            <tr key={idx} style={{ borderBottom: idx === entry.items.length - 1 ? 'none' : '1px solid var(--se-border)', background: 'var(--se-card-bg)', transition: 'background 0.2s ease' }}>
                              <td style={{ padding: '12px 16px', textAlign: 'center', borderRight: '1px solid var(--se-border)' }}>
                                <input type="checkbox" disabled style={{ width: '14px', height: '14px', borderRadius: '3px', cursor: 'not-allowed', opacity: 0.7 }} />
                              </td>
                              <td style={{ padding: '12px 16px', textAlign: 'center', color: 'var(--se-text-secondary)', fontWeight: 500, borderRight: '1px solid var(--se-border)' }}>{idx + 1}</td>
                              <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                <div className="se-input-ro">{warehouses[item.source_warehouse_id] || item.source_warehouse_id || "-"}</div>
                              </td>
                              <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                <div className="se-input-ro">{warehouses[item.target_warehouse_id] || item.target_warehouse_id || "-"}</div>
                              </td>
                              <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)', fontWeight: 500 }}>
                                <div className="se-input-ro">{item.item_code}</div>
                              </td>
                              <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                <div className="se-input-ro">{item.qty || 0}</div>
                              </td>
                              <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                <div className="se-input-ro">{item.valuation_rate || 0}</div>
                              </td>
                              <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                                {/* Empty action col for view mode */}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {activeTab === "Accounting Dimensions" && (
              stockEntryCustom.isSectionVisible("accounting_dimensions") && (
                <div style={{ padding: '0' }}>
                  <details open style={{ borderBottom: 'none' }}>
                    <summary style={{ padding: '16px 24px', fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC' }}>
                      {stockEntryCustom.getSectionLabel("accounting_dimensions", "Accounting Dimensions")}
                    </summary>
                    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {stockEntryCustom.isFieldVisible("project") && (
                        <div style={{ width: '50%' }}>
                          <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                              {stockEntryCustom.getFieldLabel("project", "Project")}
                            </label>
                            <div className="se-input-ro">{entry.project || "-"}</div>
                          </div>
                        </div>
                      )}
                      {stockEntryCustom.isFieldVisible("cost_center") && (
                        <div style={{ width: '50%' }}>
                          <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                              {stockEntryCustom.getFieldLabel("cost_center", "Cost Center")}
                            </label>
                            <div className="se-input-ro">{entry.cost_center || "-"}</div>
                          </div>
                        </div>
                      )}
                      {stockEntryCustom?.getSectionCustomFields?.("accounting_dimensions")?.map(cf => (
                        <div key={cf.fieldname} style={{ width: '50%' }}>
                          <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                              {cf.label || cf.fieldname}
                            </label>
                            <div className="se-input-ro">{entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              )
            )}

            {activeTab === "Other Info" && (
              stockEntryCustom.isSectionVisible("other_info") && (
                <div style={{ padding: '0' }}>
                  <details open style={{ borderBottom: 'none' }}>
                    <summary style={{ padding: '16px 24px', fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC' }}>
                      {stockEntryCustom.getSectionLabel("other_info", "More Information")}
                    </summary>
                    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {stockEntryCustom.isFieldVisible("is_opening") && (
                        <div style={{ width: '50%' }}>
                          <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)', display: 'block', marginBottom: '6px' }}>
                            {stockEntryCustom.getFieldLabel("is_opening", "Is Opening")}
                          </label>
                          <div className="se-input-ro">{entry.is_opening ? "Yes" : "No"}</div>
                        </div>
                      )}
                      {stockEntryCustom.isFieldVisible("remarks") && (
                        <div style={{ width: '50%' }}>
                          <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)', display: 'block', marginBottom: '6px' }}>
                            {stockEntryCustom.getFieldLabel("remarks", "Remarks")}
                          </label>
                          <div className="se-input-ro" style={{ minHeight: '120px', alignItems: 'flex-start', padding: '12px', border: '1px solid var(--se-border)' }}>
                            {entry.remarks || "-"}
                          </div>
                        </div>
                      )}
                      {stockEntryCustom?.getSectionCustomFields?.("other_info")?.map(cf => (
                        <div key={cf.fieldname} style={{ width: '50%' }}>
                          <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>
                              {cf.label || cf.fieldname}
                            </label>
                            <div className="se-input-ro">{entry?.custom_fields?.[cf.fieldname] !== undefined && entry?.custom_fields?.[cf.fieldname] !== null ? String(entry.custom_fields[cf.fieldname]) : "-"}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              )
            )}

            {/* Any dynamically added Custom Sections */}
            {stockEntryCustom?.getCustomSections?.()?.map(renderCustomSection)}

          </div>
        </main>
      </div>

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          docType="Stock Entry"
          initialSections={discoveredSections}
          onLayoutSaved={() => {
            stockEntryCustom?.refresh?.();
          }}
        />
      )}
    </>
  );
}
