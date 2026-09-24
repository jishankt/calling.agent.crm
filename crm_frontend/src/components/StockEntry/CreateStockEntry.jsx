import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Package, Trash2, Calendar, Clock, Check, X, Save, Plus } from "lucide-react";

import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import StockEntryTypeModal from "./StockEntryTypeModal";

const css = `\n
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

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
    --se-border: #263445;
    --se-input-bg: #182330;
    --se-input-border: #263445;
    --se-text-primary: #F1F5F9;
    --se-text-secondary: #94A3B8;
    --se-text-muted: #64748B;
    --se-primary: #0F62FE;
    --se-primary-tint: rgba(15, 98, 254, 0.15);
    --se-danger-tint: rgba(239, 68, 68, 0.15);
  }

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
`;







export default function CreateStockEntry() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        series: "MAT-STE-.YYYY.-",
        entry_type: "Material Receipt",
        posting_date: new Date().toISOString().split('T')[0],
        posting_time: new Date().toLocaleTimeString('en-GB', { hour12: false }),
        edit_posting_date_and_time: false,
        inspection_required: false,
        from_bom: false,
        project: "",
        remarks: "",
        items: []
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

    useEffect(() => {
        fetchItems();
        fetchWarehouses();
        fetchStockEntryTypes();
        fetchNamingSeries();
        fetchProjects();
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
                { name: "Repack", purpose: "Repack" },
                { name: "Send to Subcontractor", purpose: "Send to Subcontractor" },
                { name: "Disassemble", purpose: "Disassemble" }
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

    const handleInputChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const addRow = () => {
        setFormData({
            ...formData,
            items: [...formData.items, {
                item_code: "",
                qty: 1,
                uom: "Nos",
                source_warehouse_id: "",
                target_warehouse_id: "",
                valuation_rate: 0,
                amount: 0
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
                newItems[index].uom = selectedItem.stock_uom_name || selectedItem.stock_uom_id || "Nos";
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

    const handleSave = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/stock-entries/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                const data = await res.json();
                navigate(`/stock-entries/${data.id}`);
            } else {
                const err = await res.json();
                alert(JSON.stringify(err));
            }
        } catch (error) {
            console.error(error);
            alert("Error saving");
        }
    };

    const selectedType = stockEntryTypes.find(t => t.name === formData.entry_type);
    const currentPurpose = selectedType ? selectedType.purpose : formData.entry_type; // Fallback to raw string if type not loaded yet

    const showWorkOrder = ["Manufacture", "Material Consumption for Manufacture", "Material Transfer for Manufacture"].includes(currentPurpose);
    const showSubcontractingFields = ["Send to Subcontractor"].includes(currentPurpose);
    const showSourceWarehouse = ["Material Issue", "Material Transfer", "Material Transfer for Manufacture", "Material Consumption for Manufacture", "Manufacture", "Repack", "Send to Subcontractor", "Disassemble"].includes(currentPurpose);
    const showTargetWarehouse = ["Material Receipt", "Material Transfer", "Material Transfer for Manufacture", "Manufacture", "Repack", "Send to Subcontractor", "Disassemble"].includes(currentPurpose);
    const showBomInfo = ["Material Transfer for Manufacture", "Material Consumption for Manufacture", "Manufacture", "Repack"].includes(currentPurpose);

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
                            <h1 className="se-title">New Stock Entry</h1>
                        </div>
                        <p className="se-subtitle">Create a new stock movement record</p>
                    </div>
                    <div className="se-header-actions">
                        <button className="se-btn se-btn-ghost" onClick={() => navigate("/stock-entries")}>Cancel</button>
                        <button className="se-btn se-btn-primary" onClick={handleSave}>Save as Draft</button>
                    </div>
                </header>

                <main className="se-workspace">
                    <div className="se-container" style={{ background: 'var(--se-card-bg)', border: '1px solid var(--se-border)', borderRadius: '8px', padding: '0', overflow: 'visible', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>

                        {/* TABS */}
                        <div style={{ display: 'flex', gap: '24px', padding: '16px 24px 0', borderBottom: '1px solid var(--se-border)', background: 'var(--se-card-header-bg)' }}>
                            <div onClick={() => setActiveTab("Details")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Details" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Details" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Details" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Details</div>
                            <div onClick={() => setActiveTab("Accounting Dimensions")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Accounting Dimensions" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Accounting Dimensions" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Accounting Dimensions" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Accounting Dimensions</div>
                            <div onClick={() => setActiveTab("Other Info")} style={{ paddingBottom: '12px', borderBottom: activeTab === "Other Info" ? '2px solid var(--se-primary)' : '2px solid transparent', color: activeTab === "Other Info" ? 'var(--se-text-primary)' : 'var(--se-text-secondary)', fontWeight: activeTab === "Other Info" ? 600 : 500, fontSize: '13.5px', cursor: 'pointer' }}>Other Info</div>
                        </div>
                        {activeTab === "Details" && (
                            <>
                                {/* MAIN FORM */}
                                <div style={{ padding: '24px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '48px' }}>

                                        {/* Column 1 */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Series <span style={{ color: '#ef4444' }}>*</span></label>
                                                <select
                                                    className="se-input"
                                                    value={formData.series}
                                                    onChange={(e) => setFormData({ ...formData, series: e.target.value })}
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

                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Stock Entry Type <span style={{ color: '#ef4444' }}>*</span></label>
                                                <SearchableSelect
                                                    value={formData.entry_type}
                                                    onChange={(val) => setFormData({ ...formData, entry_type: val })}
                                                    options={stockEntryTypes.map(t => ({ value: t.name, label: t.name }))}
                                                    placeholder="Select Entry Type"
                                                    onCreateNew={() => setIsTypeModalOpen(true)}
                                                    createNewText="+ Create a new Stock Entry Type"
                                                />
                                            </div>

                                        </div>

                                        {/* Column 2 */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Posting Date</label>
                                                <input type="date" name="posting_date" className="se-input" value={formData.posting_date} onChange={handleInputChange} disabled={!formData.edit_posting_date_and_time} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: !formData.edit_posting_date_and_time ? 'var(--se-bg)' : 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px' }} />
                                            </div>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Posting Time</label>
                                                <input type="time" step="1" name="posting_time" className="se-input" value={formData.posting_time} onChange={handleInputChange} disabled={!formData.edit_posting_date_and_time} style={{ padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: !formData.edit_posting_date_and_time ? 'var(--se-bg)' : 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px' }} />
                                            </div>

                                        </div>

                                        {/* Column 3 */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '28px' }}>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                                                <input type="checkbox" name="edit_posting_date_and_time" checked={formData.edit_posting_date_and_time} onChange={handleInputChange} id="edit_posting" style={{ width: '16px', height: '16px', accentColor: 'var(--se-primary)', cursor: 'pointer', borderRadius: '4px' }} />
                                                <label htmlFor="edit_posting" className="se-label" style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: 'var(--se-text-primary)', cursor: 'pointer' }}>Edit Posting Date and Time</label>
                                            </div>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '14px' }}>
                                                <input type="checkbox" name="inspection_required" checked={formData.inspection_required} onChange={handleInputChange} id="inspection_req" style={{ width: '16px', height: '16px', accentColor: 'var(--se-primary)', cursor: 'pointer', borderRadius: '4px' }} />
                                                <label htmlFor="inspection_req" className="se-label" style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: 'var(--se-text-primary)', cursor: 'pointer' }}>Inspection Required</label>
                                            </div>
                                        </div>

                                    </div>
                                </div>

                                {showBomInfo && (
                                    <div style={{ borderTop: '1px solid var(--se-border)' }}>
                                        <details open style={{ borderBottom: 'none' }}>
                                            <summary style={{ padding: '16px 24px', fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                BOM Info
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--se-text-muted)' }}><polyline points="18 15 12 9 6 15"></polyline></svg>
                                            </summary>
                                            <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                <div className="se-field" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                                                    <input type="checkbox" name="from_bom" checked={formData.from_bom} onChange={handleInputChange} id="from_bom" style={{ width: '16px', height: '16px', accentColor: 'var(--se-primary)', cursor: 'pointer', borderRadius: '4px' }} />
                                                    <label htmlFor="from_bom" className="se-label" style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: 'var(--se-text-primary)', cursor: 'pointer' }}>From BOM</label>
                                                </div>
                                            </div>
                                        </details>
                                    </div>
                                )}

                                {/* Items Divider */}
                                <div style={{ padding: '16px 24px', borderTop: '1px solid var(--se-border)', borderBottom: '1px solid var(--se-border)', background: 'var(--se-card-header-bg)' }}>
                                    <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)' }}>Items</h3>
                                </div>

                                {/* Items Table Container */}
                                <div style={{ padding: '24px' }}>
                                    <div style={{ overflow: 'visible', width: '100%', border: '1px solid var(--se-border)', borderRadius: '8px' }}>
                                        <table className="items-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                            <thead>
                                                <tr style={{ background: 'var(--se-card-subtle)', borderBottom: '1px solid var(--se-border)' }}>
                                                    <th style={{ padding: '12px 16px', textAlign: 'center', color: 'var(--se-text-secondary)', fontWeight: 600, width: '50px', borderRight: '1px solid var(--se-border)' }}>No.</th>
                                                    {showSourceWarehouse && <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Source Warehouse</th>}
                                                    {showTargetWarehouse && <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Target Warehouse</th>}
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, borderRight: '1px solid var(--se-border)' }}>Item Code <span style={{ color: '#ef4444' }}>*</span></th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, width: '90px', borderRight: '1px solid var(--se-border)' }}>UOM</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, width: '130px', borderRight: '1px solid var(--se-border)' }}>Qty <span style={{ color: '#ef4444' }}>*</span></th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, width: '150px', borderRight: '1px solid var(--se-border)' }}>Basic Rate</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--se-text-secondary)', fontWeight: 600, width: '150px', borderRight: '1px solid var(--se-border)' }}>Amount</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'center', color: 'var(--se-text-secondary)', fontWeight: 600, width: '50px' }}></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {formData.items.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={10} style={{ padding: '40px', textAlign: 'center', color: 'var(--se-text-muted)' }}>
                                                            No items added yet. Click "Add Row" below.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    formData.items.map((item, idx) => (
                                                        <tr key={idx} style={{ borderBottom: idx === formData.items.length - 1 ? 'none' : '1px solid var(--se-border)', background: 'var(--se-card-bg)', transition: 'background 0.2s ease' }}>
                                                            <td style={{ padding: '12px 16px', textAlign: 'center', color: 'var(--se-text-secondary)', fontWeight: 500, borderRight: '1px solid var(--se-border)' }}>{idx + 1}</td>
                                                            {showSourceWarehouse && (
                                                                <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                    <SearchableSelect
                                                                        value={item.source_warehouse_id}
                                                                        onChange={(val) => handleItemChange(idx, "source_warehouse_id", val)}
                                                                        options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name }))}
                                                                        placeholder="Select Source"
                                                                        onCreateNew={() => navigate('/warehouses/new')}
                                                                        createNewText="+ Create"
                                                                    />
                                                                </td>
                                                            )}
                                                            {showTargetWarehouse && (
                                                                <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                    <SearchableSelect
                                                                        value={item.target_warehouse_id}
                                                                        onChange={(val) => handleItemChange(idx, "target_warehouse_id", val)}
                                                                        options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name }))}
                                                                        placeholder="Select Target"
                                                                        onCreateNew={() => navigate('/warehouses/new')}
                                                                        createNewText="+ Create"
                                                                    />
                                                                </td>
                                                            )}
                                                            <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                <SearchableSelect
                                                                    value={item.item_code}
                                                                    onChange={(val) => handleItemChange(idx, "item_code", val)}
                                                                    options={items.map(i => ({ value: i.item_code, label: i.item_code }))}
                                                                    placeholder="Select Item"
                                                                    onCreateNew={() => navigate('/create-item')}
                                                                    createNewText="+ Create"
                                                                />
                                                            </td>
                                                            <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                <input type="text" className="se-input" value={item.uom || ''} readOnly style={{ padding: '0 12px', height: '32px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-bg)', color: 'var(--se-text-secondary)', fontSize: '13px', width: '100%', cursor: 'not-allowed' }} />
                                                            </td>
                                                            <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                <input type="number" className="se-input" value={item.qty} onChange={(e) => handleItemChange(idx, "qty", parseFloat(e.target.value))} style={{ padding: '0 12px', height: '32px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13px', width: '100%' }} />
                                                            </td>
                                                            <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                <input type="number" className="se-input" value={item.valuation_rate} onChange={(e) => handleItemChange(idx, "valuation_rate", parseFloat(e.target.value))} style={{ padding: '0 12px', height: '32px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13px', width: '100%' }} />
                                                            </td>
                                                            <td style={{ padding: '12px 16px', borderRight: '1px solid var(--se-border)' }}>
                                                                <input type="number" className="se-input" value={item.amount} readOnly style={{ padding: '0 12px', height: '32px', border: '1px solid var(--se-input-border)', borderRadius: '4px', background: 'var(--se-bg)', color: 'var(--se-text-secondary)', fontSize: '13px', width: '100%', cursor: 'not-allowed' }} />
                                                            </td>
                                                            <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                                                                <button onClick={() => removeRow(idx)} style={{ color: "#ef4444", background: "none", border: "none", cursor: "pointer", padding: "4px", display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} title="Delete Row">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                                                                </button>
                                                            </td>
                                                        </tr>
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
                            </>
                        )}

                        {activeTab === "Accounting Dimensions" && (
                            <div style={{ padding: '0' }}>
                                <details open style={{ borderBottom: 'none' }}>
                                    <summary style={{ padding: '16px 24px', fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        Accounting Dimensions
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--se-text-muted)' }}><polyline points="18 15 12 9 6 15"></polyline></svg>
                                    </summary>
                                    <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        <div style={{ width: '50%' }}>
                                            <div className="se-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)' }}>Project</label>
                                                <SearchableSelect
                                                    value={formData.project}
                                                    onChange={(val) => {
                                                        if (val === "CREATE_NEW") {
                                                            navigate("/create-project");
                                                        } else {
                                                            setFormData({ ...formData, project: val });
                                                        }
                                                    }}
                                                    options={projects.map(p => ({ value: p.name || p.id, label: p.project_name || p.name || p.id }))}
                                                    placeholder="Select Project"
                                                    onCreateNew={() => navigate("/create-project")}
                                                    createNewText="+ Create a new Project"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </details>
                            </div>
                        )}

                        {activeTab === "Other Info" && (
                            <div style={{ padding: '0' }}>


                                <details open style={{ borderBottom: 'none' }}>
                                    <summary style={{ padding: '16px 24px', fontSize: '14.5px', fontWeight: '600', color: 'var(--se-text-primary)', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        More Information
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--se-text-muted)' }}><polyline points="18 15 12 9 6 15"></polyline></svg>
                                    </summary>
                                    <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                                        <div style={{ width: '50%' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)', display: 'block', marginBottom: '6px' }}>Is Opening</label>
                                            <select
                                                className="se-input"
                                                value={formData.is_opening || "No"}
                                                onChange={(e) => setFormData({ ...formData, is_opening: e.target.value })}
                                                style={{ width: '100%', padding: '0 12px', height: '36px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px' }}>
                                                <option value="No">No</option>
                                                <option value="Yes">Yes</option>
                                            </select>
                                        </div>

                                        <div style={{ width: '50%' }}>
                                            <label className="se-label" style={{ fontSize: '12.5px', fontWeight: '500', color: 'var(--se-text-secondary)', display: 'block', marginBottom: '6px' }}>Remarks</label>
                                            <textarea
                                                className="se-input"
                                                value={formData.remarks}
                                                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                                                style={{ width: '100%', padding: '12px', minHeight: '120px', border: '1px solid var(--se-input-border)', borderRadius: '6px', background: 'var(--se-input-bg)', color: 'var(--se-text-primary)', fontSize: '13.5px', resize: 'vertical' }}></textarea>
                                        </div>

                                    </div>
                                </details>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}
