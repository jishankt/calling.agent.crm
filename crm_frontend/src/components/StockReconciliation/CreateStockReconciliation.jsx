import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import StockReconciliationItemModal from "./StockReconciliationItemModal";
import GetItemsModal from "./GetItemsModal";
import { MoreVertical, Settings } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

export default function CreateStockReconciliation() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const isEdit = !!id && id !== 'new';
    const amendData = location.state?.amend_from;

    const [formData, setFormData] = useState({
        series: amendData?.series || "",
        posting_date: new Date().toISOString().split('T')[0],
        posting_time: new Date().toTimeString().split(' ')[0].substring(0, 5),
        edit_posting_date_and_time: false,
        company: amendData?.company || "",
        purpose: amendData?.purpose || "Stock Reconciliation",
        default_warehouse: amendData?.default_warehouse || "",
        difference_account: amendData?.difference_account || "",
        cost_center: amendData?.cost_center || "",
        project: amendData?.project || "",
        amended_from: amendData?.id || null,
        items: amendData?.items ? amendData.items.map(i => ({ ...i, id: undefined, stock_reconciliation_id: undefined })) : [],
        custom_fields: amendData?.custom_fields || {}
    });

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    const stockReconCustom = useDocTypeCustomization("Stock Reconciliation", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields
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
            const formEl = document.querySelector(".so-shell") || document.querySelector(".so-main") || document.querySelector("form");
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
                    <div className="so-two-col">
                        {customFields.map((cf) => (
                            <div key={cf.fieldname} className="so-fg">
                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                    {cf.label || cf.fieldname} {cf.required && <span className="so-star">*</span>}
                                </label>
                                <DynamicCustomField
                                    field={cf}
                                    value={formData?.custom_fields?.[cf.fieldname]}
                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                    readOnly={Boolean(cf.read_only)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const [itemsList, setItemsList] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [focusedCell, setFocusedCell] = useState(null);
    const [editModalState, setEditModalState] = useState({ isOpen: false, rowIndex: null });
    const [showGetItemsModal, setShowGetItemsModal] = useState(false);
    const [getItemsData, setGetItemsData] = useState({ warehouse: '', item_code: '', ignore_empty: false });

    // Session storage recovery
    useEffect(() => {
        const savedData = sessionStorage.getItem('createStockReconState');
        const shouldRestore = sessionStorage.getItem('returnToStockRecon');
        if (savedData && shouldRestore === 'true') {
            try {
                const parsed = JSON.parse(savedData);
                setFormData(parsed.formData || parsed);
                if (parsed.editModalState) {
                    setEditModalState(parsed.editModalState);
                }
                sessionStorage.removeItem('createStockReconState');
                sessionStorage.removeItem('returnToStockRecon');
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    const saveStateBeforeNavigation = (modalStateToSave = null) => {
        sessionStorage.setItem('createStockReconState', JSON.stringify({
            formData: formData,
            editModalState: modalStateToSave || editModalState
        }));
        sessionStorage.setItem('returnToStockRecon', 'true');
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        const fetchDependencies = async () => {
            try {
                const [resItems, resWh, resComp, resAcc, resCc, resProj, resSeries] = await Promise.all([
                    fetch(`${API_BASE_URL}/items/`, { headers: { Authorization: `Bearer ${token}` } }),
                    fetch(`${API_BASE_URL}/warehouses/`, { headers: { Authorization: `Bearer ${token}` } }),
                    fetch(`${API_BASE_URL}/companies/`, { headers: { Authorization: `Bearer ${token}` } }),
                    fetch(`${API_BASE_URL}/accounts?limit=1000`, { headers: { Authorization: `Bearer ${token}` } }),
                    fetch(`${API_BASE_URL}/cost-centers?limit=500`, { headers: { Authorization: `Bearer ${token}` } }),
                    fetch(`${API_BASE_URL}/projects`, { headers: { Authorization: `Bearer ${token}` } }),
                    fetch(`${API_BASE_URL}/naming-series-setup/Stock Reconciliation`, { headers: { Authorization: `Bearer ${token}` } })
                ]);
                if (resItems.ok) setItemsList(await resItems.json());
                if (resWh.ok) setWarehouses(await resWh.json());
                if (resComp.ok) {
                    const compData = await resComp.json();
                    setCompanies(compData);
                }
                if (resAcc.ok) setAccounts(await resAcc.json());
                if (resCc.ok) setCostCenters(await resCc.json());
                if (resProj.ok) setProjects(await resProj.json());
                if (resSeries.ok) {
                    const seriesData = await resSeries.json();
                    if (seriesData.series_list) {
                        const sList = seriesData.series_list.split('\n').filter(s => s.trim() !== '');
                        setSeriesOptions(sList);
                    }
                }
            } catch (err) { console.error(err); }
        };

        fetchDependencies();

        if (isEdit) {
            fetch(`${API_BASE_URL}/stock-reconciliation/${id}`, { headers: { Authorization: `Bearer ${token}` } })
                .then(res => res.json())
                .then(data => {
                    setFormData(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleItemChange = async (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index] = { ...newItems[index], [field]: value };

        if (field === 'item_code') {
            const selectedItem = itemsList.find(i => i.item_code === value);
            if (selectedItem) {
                newItems[index].uom = selectedItem.stock_uom || "";
                newItems[index].valuation_rate = selectedItem.valuation_rate || newItems[index].valuation_rate;
            }
        }

        // Auto-fetch system qty if item and warehouse are selected
        if ((field === 'item_code' || field === 'warehouse') && newItems[index].item_code && newItems[index].warehouse) {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_BASE_URL}/stock-ledger/balance?item_code=${newItems[index].item_code}&warehouse=${newItems[index].warehouse}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const balanceData = await res.json();
                    const sysQty = balanceData.reduce((sum, row) => sum + (row.balance_qty || 0), 0);
                    newItems[index].system_qty = sysQty;
                    newItems[index].difference_qty = (newItems[index].actual_qty || 0) - sysQty;
                    newItems[index].amount = newItems[index].difference_qty * (newItems[index].valuation_rate || 0);
                }
            } catch (e) { console.error(e); }
        }

        if (field === 'actual_qty' || field === 'valuation_rate') {
            newItems[index].difference_qty = (newItems[index].actual_qty || 0) - (newItems[index].system_qty || 0);
            newItems[index].amount = newItems[index].difference_qty * (newItems[index].valuation_rate || 0);
        }

        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const addRow = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { item_code: "", warehouse: formData.default_warehouse || "", system_qty: 0, actual_qty: "", difference_qty: 0, valuation_rate: 0, amount: 0, uom: "" }]
        }));
    };

    const addMultipleRows = () => {
        setFormData(prev => ({
            ...prev,
            items: [
                ...prev.items,
                { item_code: "", warehouse: formData.default_warehouse || "", system_qty: 0, actual_qty: "", difference_qty: 0, valuation_rate: 0, amount: 0, uom: "" },
                { item_code: "", warehouse: formData.default_warehouse || "", system_qty: 0, actual_qty: "", difference_qty: 0, valuation_rate: 0, amount: 0, uom: "" }
            ]
        }));
    };

    const removeRow = (index) => {
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, items: newItems }));
        if (editModalState.rowIndex === index) {
            setEditModalState({ isOpen: false, rowIndex: null });
        } else if (editModalState.rowIndex > index) {
            setEditModalState(prev => ({ ...prev, rowIndex: prev.rowIndex - 1 }));
        }
    };

    const insertRowAbove = (index) => {
        const newItems = [...formData.items];
        newItems.splice(index, 0, { item_code: "", warehouse: formData.default_warehouse || "", system_qty: 0, actual_qty: "", difference_qty: 0, valuation_rate: 0, amount: 0, uom: "" });
        setFormData(prev => ({ ...prev, items: newItems }));
        setEditModalState(prev => ({ ...prev, rowIndex: prev.rowIndex !== null && prev.rowIndex >= index ? prev.rowIndex + 1 : prev.rowIndex }));
    };

    const insertRowBelow = (index) => {
        const newItems = [...formData.items];
        newItems.splice(index + 1, 0, { item_code: "", warehouse: formData.default_warehouse || "", system_qty: 0, actual_qty: "", difference_qty: 0, valuation_rate: 0, amount: 0, uom: "" });
        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const duplicateRow = (index, currentItemData) => {
        const newItems = [...formData.items];
        const itemToDuplicate = currentItemData || newItems[index];
        newItems.splice(index + 1, 0, { ...itemToDuplicate });
        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const moveRow = (index, direction) => {
        if (direction === 'up' && index > 0) {
            const newItems = [...formData.items];
            const temp = newItems[index];
            newItems[index] = newItems[index - 1];
            newItems[index - 1] = temp;
            setFormData(prev => ({ ...prev, items: newItems }));
            if (editModalState.rowIndex === index) {
                setEditModalState(prev => ({ ...prev, rowIndex: index - 1 }));
            }
        } else if (direction === 'down' && index < formData.items.length - 1) {
            const newItems = [...formData.items];
            const temp = newItems[index];
            newItems[index] = newItems[index + 1];
            newItems[index + 1] = temp;
            setFormData(prev => ({ ...prev, items: newItems }));
            if (editModalState.rowIndex === index) {
                setEditModalState(prev => ({ ...prev, rowIndex: index + 1 }));
            }
        }
    };

    const handleGetItemsUpdate = () => {
        let newItemsToAdd = [];

        if (getItemsData.item_code) {
            // Find specific item details
            const item = itemsList.find(i => i.item_code === getItemsData.item_code) || {};
            newItemsToAdd.push({
                item_code: item.item_code || getItemsData.item_code,
                warehouse: getItemsData.warehouse || formData.default_warehouse || "",
                system_qty: item.system_qty || 0,
                actual_qty: item.system_qty || 0, // Defaults to system qty
                difference_qty: 0,
                valuation_rate: item.standard_rate || item.valuation_rate || 0,
                amount: 0,
                uom: item.stock_uom || item.uom || ""
            });
        } else {
            // Add all available items for the selected warehouse
            newItemsToAdd = itemsList.map(item => ({
                item_code: item.item_code,
                warehouse: getItemsData.warehouse || formData.default_warehouse || "",
                system_qty: item.system_qty || 0,
                actual_qty: item.system_qty || 0,
                difference_qty: 0,
                valuation_rate: item.standard_rate || item.valuation_rate || 0,
                amount: 0,
                uom: item.stock_uom || item.uom || ""
            }));
        }

        // Apply ignore empty stock filter if checked (and if system_qty is known)
        if (getItemsData.ignore_empty) {
            newItemsToAdd = newItemsToAdd.filter(i => i.system_qty > 0);
        }

        if (newItemsToAdd.length === 0) {
            alert("No items found matching criteria.");
            return;
        }

        setFormData(prev => ({
            ...prev,
            items: [...prev.items, ...newItemsToAdd]
        }));

        setShowGetItemsModal(false);
        setGetItemsData({ warehouse: '', item_code: '', ignore_empty: false });
    };

    const handleItemSave = (index, updatedItem) => {
        setFormData(prev => {
            const newItems = [...prev.items];
            newItems[index] = updatedItem;
            return { ...prev, items: newItems };
        });
    };

    const saveEntry = async () => {
        const customValErr = stockReconCustom.validateRequiredFields();
        if (customValErr) {
            alert(customValErr);
            return;
        }

        const requiredFields = [
            { field: 'series', name: 'Series' },
            { field: 'company', name: 'Company' },
            { field: 'purpose', name: 'Purpose' },
            { field: 'posting_date', name: 'Posting Date' },
            { field: 'posting_time', name: 'Posting Time' }
        ];

        for (const req of requiredFields) {
            if (!formData[req.field]) {
                alert(`${req.name} is a required field.`);
                return;
            }
        }

        for (let i = 0; i < formData.items.length; i++) {
            const item = formData.items[i];
            if (!item.item_code) {
                alert(`Row ${i + 1}: Item Code is a required field.`);
                return;
            }
            if (!item.warehouse) {
                alert(`Row ${i + 1}: Warehouse is a required field.`);
                return;
            }
        }

        const actionText = isEdit ? 'submit' : 'save';
        if (!window.confirm(`Are you sure you want to ${actionText} this stock reconciliation?`)) return;

        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const url = isEdit ? `${API_BASE_URL}/stock-reconciliation/${id}` : `${API_BASE_URL}/stock-reconciliation/`;
            const method = isEdit ? 'PUT' : 'POST';

            const payload = { ...formData };
            if (payload.cost_center) payload.cost_center = String(payload.cost_center);
            if (payload.project) payload.project = String(payload.project);
            
            payload.items = payload.items.map(i => ({
                ...i,
                actual_qty: parseFloat(i.actual_qty) || 0,
                valuation_rate: parseFloat(i.valuation_rate) || 0,
                batch_no: i.batch_no || null,
                serial_no: i.serial_no || null,
            }));

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const data = await res.json();
                if (!isEdit) {
                    alert('Saved successfully!');
                    navigate(`/stock-reconciliation/edit/${data.id}`, { replace: true });
                } else {
                    const submitRes = await fetch(`${API_BASE_URL}/stock-reconciliation/${id || data.id}/submit`, {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    if (submitRes.ok) {
                        alert('Submitted successfully!');
                        navigate(`/stock-reconciliation/${id || data.id}`);
                    } else {
                        alert(`Error submitting: ${await submitRes.text()}`);
                    }
                }
            } else {
                alert(`Error: ${await res.text()}`);
            }
        } catch (e) {
            console.error(e);
            alert("An error occurred");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="so-shell"><div className="so-main">Loading...</div></div>;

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

    .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 13px !important; }
    .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 5px !important; }

    html[data-theme="light"] .clp-save-btn-compact, [data-theme="light"] .clp-save-btn-compact { background-color: rgba(37, 99, 235, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-outer, [data-theme="light"] .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact:hover .button-outer, [data-theme="light"] .clp-save-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner, [data-theme="light"] .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 14px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner span, [data-theme="light"] .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 6px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 700 !important; }

    
    .so-btn { height: 30px; min-height: 30px; padding: 0 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:hover:not(:disabled) { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:active:not(:disabled) { transform: translateY(0); }
    .so-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    
    .so-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #f4f5fa; }
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 22px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .so-card-title-wrap { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .so-card-title { font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    .so-card-desc { font-family: 'DM Sans', sans-serif; font-size: 11.5px; color: #475569; margin: 0; word-break: break-word; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-span2 { grid-column: span 2; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input.ro { background: #f8fafc; cursor: not-allowed; color: #64748b; }
    .so-input[type="date"] { position: relative; cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
    .so-table-wrap { border: 1px solid #94a3b8; border-radius: 6px; overflow: visible; background: #ffffff; -webkit-overflow-scrolling: touch; }
    .so-table { min-width: 820px; width: 100%; border-collapse: separate; border-spacing: 0; }
    .so-table th { background: #f8fafc; padding: 12px 14px; font-size: 12.5px; font-weight: 500; color: #64748b; border-bottom: 1px solid #94a3b8; border-right: 1px solid #94a3b8; white-space: nowrap; text-align: left; font-family: 'Inter', sans-serif; }
    .so-table th:last-child { border-right: none; }
    .so-table td { padding: 4px 8px; border-bottom: 1px solid #94a3b8; border-right: 1px solid #94a3b8; vertical-align: middle; }
    .so-table td:last-child { border-right: none; }
    .so-table tr:last-child td { border-bottom: none; }
    .so-ti { width: 100%; min-width: 80px; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 4px; font-size: 12.5px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .so-ti:hover, .so-ti:focus { background: #f8fafc; border-color: #cbd5e1; }
    .so-ti.num { text-align: right; }
    .so-ti.num:focus { background: #ffffff; border-color: #cbd5e1; }
    .ro-cell { display: flex; align-items: center; background: #f8fafc; border-radius: 4px; padding: 0 9px; height: 32px; color: #475569; font-size: 12.5px; }
    .ro-cell.green { color: #099268; font-weight: 500; }
    .del-btn { cursor: pointer; color: #94a3b8; font-size: 16px; font-weight: 400; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; width: 28px; height: 28px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    .so-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .so-btn-ghost { background: #ffffff; border: 1px dashed #cbd5e1; color: #475569; padding: 6px 14px; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'Inter', sans-serif; display: inline-flex; align-items: center; gap: 6px; }
    .so-btn-ghost.solid { border-style: solid; border-color: #e2e8f0; }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    
    @media (max-width: 900px) { .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } }
    
    /* Header Responsiveness */
    @media (max-width: 1439px) and (min-width: 1024px) { .clp-header { padding: 0 20px; } }
    @media (max-width: 1023px) and (min-width: 768px) { .clp-header { padding: 0 16px; gap: 12px; } }
    @media (max-width: 767px) { 
      .clp-header { height: auto; min-height: 52px; padding: 12px 14px; flex-direction: column; align-items: flex-start; gap: 10px; display: flex; }
      .clp-header-left { display: flex; flex-direction: row; flex-wrap: wrap; gap: 10px; width: 100%; align-items: center; justify-content: space-between; }
      .clp-title-row { display: flex; flex-direction: row; align-items: center; gap: 8px; margin: 0; width: auto; flex-wrap: wrap; justify-content: flex-end; }
      .clp-title { font-size: 14.5px; white-space: normal; line-height: 1.2; padding: 0; }
      .clp-header-actions { display: flex; width: 100%; justify-content: flex-end; gap: 8px; margin: 0; flex-wrap: wrap; }
      .uiverse-back-btn { width: 88px; height: 28px; flex-shrink: 0; }
      .uiverse-back-btn .btn-label { font-size: 11px; padding-left: 20px; }
      .uiverse-back-btn .green-box { height: 22px; width: 22px; left: 2px; top: 2px; }
      .clp-btn-ghost { height: 28px; min-height: 28px; padding: 0 10px; font-size: 11px; flex: 0 0 auto; }
      .primary-btn-3d { flex: 0 0 auto; }
      .primary-btn-3d .button-inner { height: 28px !important; padding: 0 12px !important; }
      .primary-btn-3d .button-inner span { font-size: 11.5px !important; gap: 5px !important; }
      .so-main { padding: 16px 12px 24px; }
      .so-card { padding: 16px; border-radius: 8px; margin-bottom: 16px; }
    }
    @media (max-width: 429px) { 
      .clp-header { padding: 12px 14px; gap: 14px; } 
      .clp-header-left { flex-wrap: nowrap; justify-content: space-between; align-items: flex-start; gap: 10px; }
      .clp-title-row { flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 6px; margin: 0; width: auto; }
      .clp-title { font-size: 14px; padding-top: 4px; }
      .clp-header-actions { justify-content: space-between; margin-top: 4px; flex-wrap: nowrap; width: 100%; gap: 10px; }
      .clp-btn-ghost { flex: 1 1 auto; text-align: center; }
      .primary-btn-3d { flex: 1 1 auto; }
      .so-main { padding: 12px 8px 20px; }
      .so-card { padding: 14px; }
    }
    
    html[data-theme="dark"] .so-shell, [data-theme="dark"] .so-shell { background: #0B1118; color: #F1F5F9; }
    html[data-theme="dark"] .so-input[type="date"], [data-theme="dark"] .so-input[type="date"] { color-scheme: dark; accent-color: #099268; }
    html[data-theme="dark"] .clp-header, [data-theme="dark"] .clp-header { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .clp-title, [data-theme="dark"] .clp-title { color: #F1F5F9; }
    html[data-theme="dark"] .uiverse-back-btn, [data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn:hover, [data-theme="dark"] .uiverse-back-btn:hover { border-color: #00A878; box-shadow: 0 3px 10px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .uiverse-back-btn .btn-label, [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn .green-box, [data-theme="dark"] .uiverse-back-btn .green-box { background: #00A878; }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box, [data-theme="dark"] .uiverse-back-btn:hover .green-box { background: #008f66; }
    
    html[data-theme="dark"] .primary-btn-3d .button-inner, [data-theme="dark"] .primary-btn-3d .button-inner { background-image: linear-gradient(135deg, #1e293b, #0f172a) !important; border-color: rgba(255, 255, 255, 0.15) !important; }
    html[data-theme="dark"] .clp-save-btn-compact, [data-theme="dark"] .clp-save-btn-compact { background-color: rgba(15, 23, 42, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(15, 23, 42, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="dark"] .clp-save-btn-compact .button-outer, [data-theme="dark"] .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25) !important; }

    html[data-theme="dark"] .clp-status-pill, [data-theme="dark"] .clp-status-pill { background: #182330; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .clp-btn-ghost, [data-theme="dark"] .clp-btn-ghost { background: #182330; border-color: #263445; color: #CBD5E1; }
    html[data-theme="dark"] .clp-btn-ghost:hover, [data-theme="dark"] .clp-btn-ghost:hover { background: #223042; color: #F1F5F9; }
    
    html[data-theme="dark"] .so-body, [data-theme="dark"] .so-body { background: #0B1118; }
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

    html[data-theme="dark"] .so-table-wrap, [data-theme="dark"] .so-table-wrap { border-color: #263445; background: #111A24; }
    html[data-theme="dark"] .so-table th, [data-theme="dark"] .so-table th { background: #111A24; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-table td, [data-theme="dark"] .so-table td { border-color: #263445; }
    html[data-theme="dark"] .so-ti, [data-theme="dark"] .so-ti { color: #F1F5F9; }
    html[data-theme="dark"] .so-ti:hover, html[data-theme="dark"] .so-ti:focus, [data-theme="dark"] .so-ti:hover, [data-theme="dark"] .so-ti:focus { background: #182330; border-color: #334155; }
    html[data-theme="dark"] .so-ti.num, [data-theme="dark"] .so-ti.num { background: transparent; }
    html[data-theme="dark"] .so-ti.num:focus, [data-theme="dark"] .so-ti.num:focus { background: #182330; }
    html[data-theme="dark"] .ro-cell, [data-theme="dark"] .ro-cell { background: #151F2B; color: #94A3B8; }
    html[data-theme="dark"] .so-btn-primary, [data-theme="dark"] .so-btn-primary { background: #00A878; box-shadow: 0 2px 6px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-btn-primary:hover:not(:disabled), [data-theme="dark"] .so-btn-primary:hover:not(:disabled) { background: #008f66; box-shadow: 0 4px 12px rgba(0, 168, 120, 0.25); }

    .fetch-items-btn {
        height: 28px;
        padding: 0 14px;
        font-size: 12.5px;
        font-weight: 500;
        background-color: #4a90e2;
        color: #ffffff;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-family: 'Inter', sans-serif;
        transition: background-color 0.2s;
    }
    .fetch-items-btn:hover { background-color: #357ebd; }

    html[data-theme="dark"] .fetch-items-btn, [data-theme="dark"] .fetch-items-btn {
        background-color: #00A878;
    }
    html[data-theme="dark"] .fetch-items-btn:hover, [data-theme="dark"] .fetch-items-btn:hover {
        background-color: #008f66;
    }

    /* SearchableSelect Dropdown Dark Mode Overrides */
    html[data-theme="dark"] .so-select-wrapper > div > div:not(:first-child), [data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) {
        background: #111A24 !important;
        border-color: #263445 !important;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.4) !important;
    }
    html[data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:first-child > div, [data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:first-child > div {
        color: #F1F5F9 !important;
        border-bottom-color: #1E293B !important;
    }
    html[data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:first-child > div:hover, [data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:first-child > div:hover {
        background-color: #182330 !important;
    }
    html[data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:nth-child(2), [data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:nth-child(2) {
        background: #111A24 !important;
        border-top-color: #263445 !important;
    }
    html[data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:nth-child(2) > div, [data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:nth-child(2) > div {
        color: #00A878 !important;
        border-bottom-color: #1E293B !important;
    }
    html[data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:nth-child(2) > div:hover, [data-theme="dark"] .so-select-wrapper > div > div:not(:first-child) > div:nth-child(2) > div:hover {
        background-color: #182330 !important;
    }

    /* Native Select Responsiveness for Mobile */
    .so-select { max-width: 100%; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }
    .so-select option { max-width: 100%; text-overflow: ellipsis; overflow: hidden; }

    /* Territory-style Section Cards */
    .so-shell .clp-form-column { display: flex; flex-direction: column; gap: 14px; width: 100%; min-width: 0; }
    .so-shell .clp-section-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; box-shadow: 0 2px 8px rgba(15, 14, 30, 0.03); overflow: visible; transition: border-color 0.2s ease, box-shadow 0.2s ease; max-width: 100%; box-sizing: border-box; }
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
                        <button className="uiverse-back-btn" onClick={() => navigate('/stock-reconciliation')}>
                            <div className="green-box">
                                <svg viewBox="0 0 24 24" className="back-arrow-icon" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>
                        <div className="clp-title-row">
                            <h1 className="clp-title">{isEdit ? 'Stock Reconciliation' : 'Create Stock Reconciliation'}</h1>
                            <div className="clp-status-pill">
                                <div className="clp-status-dot" />
                                {formData.status || "Draft"}
                            </div>
                        </div>
                    </div>
                    <div className="clp-header-actions">
                        <button
                            type="button"
                            className="fetch-items-btn"
                            onClick={() => setShowGetItemsModal(true)}
                        >
                            Fetch Items from Warehouse
                        </button>
                        <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={saveEntry} disabled={saving}>
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12" /></svg>
                                        {saving ? (isEdit ? 'Submitting...' : 'Saving...') : (isEdit ? 'Submit' : 'Save')}
                                    </span>
                                </div>
                            </div>
                        </button>

                        <div style={{ position: 'relative' }} ref={moreMenuRef}>
                            <button
                                type="button"
                                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                                className="so-btn-icon"
                                style={{ width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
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
                                    background: '#ffffff',
                                    border: '1px solid #e2e8f0',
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
                                            color: '#1e293b',
                                            cursor: 'pointer',
                                            textAlign: 'left'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#eff6ff'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="so-body">
                    <div className="so-main">
                        <div className="clp-form-column">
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
                                        {stockReconCustom.isFieldVisible("series") && (
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("series", "Series")} <span className="so-star">*</span>
                                                </label>
                                                <SearchableSelect
                                                    options={seriesOptions.map(s => ({ value: s, label: s }))}
                                                    value={formData.series}
                                                    onChange={(val) => handleInputChange({ target: { name: 'series', value: val } })}
                                                    placeholder="e.g. MAT-RECO-.YYYY.-"
                                                    entityName="Naming Series"
                                                    onCreateNew={() => navigate("/naming-series")}
                                                    disabled={stockReconCustom.isFieldReadOnly("series")}
                                                />
                                            </div>
                                        )}
                                        {stockReconCustom.isFieldVisible("posting_date") && (
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("posting_date", "Posting Date")} <span className="so-star">*</span>
                                                </label>
                                                <input
                                                    type="date"
                                                    name="posting_date"
                                                    className={`so-input ${!formData.edit_posting_date_and_time || stockReconCustom.isFieldReadOnly("posting_date") ? 'ro' : ''}`}
                                                    value={formData.posting_date || ''}
                                                    onChange={handleInputChange}
                                                    disabled={!formData.edit_posting_date_and_time || stockReconCustom.isFieldReadOnly("posting_date")}
                                                />
                                            </div>
                                        )}

                                        {stockReconCustom.isFieldVisible("company") && (
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("company", "Company")} <span className="so-star">*</span>
                                                </label>
                                                <SearchableSelect
                                                    options={companies.map(c => ({ value: c.company_name || c.name, label: c.company_name || c.name }))}
                                                    value={formData.company}
                                                    onChange={(val) => handleInputChange({ target: { name: 'company', value: val } })}
                                                    placeholder="Select Company..."
                                                    entityName="Company"
                                                    onCreateNew={() => navigate("/companies/new")}
                                                    disabled={stockReconCustom.isFieldReadOnly("company")}
                                                />
                                            </div>
                                        )}
                                        {stockReconCustom.isFieldVisible("posting_time") && (
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("posting_time", "Posting Time")} <span className="so-star">*</span>
                                                </label>
                                                <input
                                                    type="time"
                                                    name="posting_time"
                                                    className={`so-input ${!formData.edit_posting_date_and_time || stockReconCustom.isFieldReadOnly("posting_time") ? 'ro' : ''}`}
                                                    value={formData.posting_time || ''}
                                                    onChange={handleInputChange}
                                                    disabled={!formData.edit_posting_date_and_time || stockReconCustom.isFieldReadOnly("posting_time")}
                                                />
                                            </div>
                                        )}

                                        {stockReconCustom.isFieldVisible("purpose") && (
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("purpose", "Purpose")} <span className="so-star">*</span>
                                                </label>
                                                <select
                                                    name="purpose"
                                                    className="so-select"
                                                    value={formData.purpose}
                                                    onChange={handleInputChange}
                                                    disabled={stockReconCustom.isFieldReadOnly("purpose")}
                                                >
                                                    <option value="Stock Reconciliation">Stock Reconciliation</option>
                                                    <option value="Opening Stock">Opening Stock</option>
                                                </select>
                                            </div>
                                        )}
                                        {stockReconCustom.isFieldVisible("edit_posting_date_and_time") && (
                                            <div className="so-fg" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px', marginTop: '22px' }}>
                                                <input
                                                    type="checkbox"
                                                    name="edit_posting_date_and_time"
                                                    id="edit_posting_date_and_time"
                                                    checked={formData.edit_posting_date_and_time}
                                                    onChange={handleInputChange}
                                                    style={{ cursor: 'pointer', width: '16px', height: '16px', margin: 0, accentColor: '#2563eb' }}
                                                    disabled={stockReconCustom.isFieldReadOnly("edit_posting_date_and_time")}
                                                />
                                                <label className="so-label" htmlFor="edit_posting_date_and_time" style={{ cursor: 'pointer', margin: 0, padding: 0, textTransform: 'none', fontWeight: '500', color: '#0f172a', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("edit_posting_date_and_time", "Edit Posting Date and Time")}
                                                </label>
                                            </div>
                                        )}

                                        {stockReconCustom.getSectionCustomFields("details").map(cf => (
                                            <div key={cf.fieldname} className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {cf.label || cf.fieldname} {cf.required && <span className="so-star">*</span>}
                                                </label>
                                                <DynamicCustomField
                                                    field={cf}
                                                    value={formData?.custom_fields?.[cf.fieldname]}
                                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                    readOnly={Boolean(cf.read_only)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    </div>
                                </div>
                            )}

                            {stockReconCustom.isSectionVisible("default_warehouse") && (
                                <div className="clp-section-card" data-section="default_warehouse">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {stockReconCustom.getSectionLabel("default_warehouse", "Default Warehouse")}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Default warehouse pre-filled for newly added reconciliation rows
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                    <div className="so-two-col">
                                        {stockReconCustom.isFieldVisible("default_warehouse") && (
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("default_warehouse", "Default Warehouse")}
                                                </label>
                                                <SearchableSelect
                                                    options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name || w.id }))}
                                                    value={formData.default_warehouse}
                                                    onChange={(val) => handleInputChange({ target: { name: 'default_warehouse', value: val } })}
                                                    placeholder="Select Warehouse..."
                                                    entityName="Warehouse"
                                                    onCreateNew={() => navigate("/warehouses/new")}
                                                    disabled={stockReconCustom.isFieldReadOnly("default_warehouse")}
                                                />
                                            </div>
                                        )}
                                        {stockReconCustom.getSectionCustomFields("default_warehouse").map(cf => (
                                            <div key={cf.fieldname} className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {cf.label || cf.fieldname} {cf.required && <span className="so-star">*</span>}
                                                </label>
                                                <DynamicCustomField
                                                    field={cf}
                                                    value={formData?.custom_fields?.[cf.fieldname]}
                                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                    readOnly={Boolean(cf.read_only)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    </div>
                                </div>
                            )}

                            <div className="clp-section-card" data-section="barcode_scan">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                        <div className="clp-section-title-wrap">
                                            <h3 className="clp-section-title">Barcode Scanning</h3>
                                            <p className="clp-section-desc">
                                                Quick item barcode lookup and scan mode controls
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div className="so-two-col">
                                        <div className="so-fg">
                                            <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>Scan Barcode</label>
                                            <input type="text" name="scan_barcode" className="so-input" placeholder="" />
                                        </div>
                                        <div className="so-fg" style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '22px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <input type="checkbox" name="scan_mode" id="scan_mode" style={{ cursor: 'pointer', width: '16px', height: '16px', margin: 0, accentColor: '#2563eb' }} />
                                                <label className="so-label" htmlFor="scan_mode" style={{ cursor: 'pointer', margin: 0, padding: 0, textTransform: 'none', fontWeight: '500', color: '#0f172a', fontSize: '13px' }}>Scan Mode</label>
                                            </div>
                                            <span style={{ fontSize: '12.5px', color: '#64748b', marginLeft: '24px' }}>Disables auto-fetching of existing quantity</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="clp-section-card" data-section="items">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">{nextSectionBadge()}</div>
                                        <div className="clp-section-title-wrap">
                                            <h3 className="clp-section-title">Items</h3>
                                            <p className="clp-section-desc">
                                                Items, warehouses, physical counted quantities, and valuation rates
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body" data-fieldname="items" data-fieldtype="Table" data-original-label="Items">
                                    <div className="so-fg">
                                        <div className="so-table-wrap">
                                    <table className="so-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: 40, textAlign: 'center' }}>
                                                    <input type="checkbox" style={{ width: '14px', height: '14px', accentColor: '#2563eb', cursor: 'pointer' }} />
                                                </th>
                                                <th style={{ width: 40, textAlign: 'center' }}>No.</th>
                                                <th style={{ minWidth: 200 }}>Item Code <span className="so-star">*</span></th>
                                                <th style={{ minWidth: 200 }}>Warehouse <span className="so-star">*</span></th>
                                                <th style={{ width: 120, textAlign: 'right' }}>Quantity</th>
                                                <th style={{ width: 140, textAlign: 'right' }}>Valuation Rate</th>
                                                <th style={{ width: 40, textAlign: 'center' }}>
                                                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {formData.items.length === 0 ? (
                                                <tr>
                                                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: '12.5px' }}>
                                                        No items added yet. Click "+ Add row" below.
                                                    </td>
                                                </tr>
                                            ) : (
                                                formData.items.map((item, index) => (
                                                    <tr key={index}>
                                                        <td style={{ textAlign: 'center' }}>
                                                            <input type="checkbox" style={{ width: '14px', height: '14px', accentColor: '#2563eb', cursor: 'pointer' }} />
                                                        </td>
                                                        <td style={{ textAlign: 'center', color: '#94a3b8', fontSize: '11.5px' }}>{index + 1}</td>
                                                        <td>
                                                            <SearchableSelect
                                                                options={itemsList.map(i => ({ value: i.item_code, label: i.item_name ? `${i.item_code} - ${i.item_name}` : i.item_code }))}
                                                                value={item.item_code}
                                                                onChange={(val) => handleItemChange(index, 'item_code', val)}
                                                                placeholder="Select Item..."
                                                                entityName="Item"
                                                                onCreateNew={() => navigate("/items/new")}
                                                            />
                                                            {item.batch_no && (
                                                                <div style={{ fontSize: '11px', color: '#2563eb', marginTop: '3px', fontWeight: 600 }}>
                                                                    Batch: {item.batch_no}
                                                                </div>
                                                            )}
                                                            {item.serial_no && (
                                                                <div style={{ fontSize: '11px', color: '#059669', marginTop: '3px', fontWeight: 600 }}>
                                                                    Serials: {item.serial_no.split('\n').filter(Boolean).length} counted
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td>
                                                            <SearchableSelect
                                                                options={warehouses.map(w => ({ value: w.id, label: w.warehouse_name || w.id }))}
                                                                value={item.warehouse}
                                                                onChange={(val) => handleItemChange(index, 'warehouse', val)}
                                                                placeholder="Select Warehouse..."
                                                                entityName="Warehouse"
                                                                onCreateNew={() => navigate("/warehouses/new")}
                                                            />
                                                        </td>
                                                        <td>
                                                            <input type="number" step="any" className="so-ti num" value={item.actual_qty} onChange={(e) => handleItemChange(index, 'actual_qty', parseFloat(e.target.value))} placeholder="0.000" />
                                                        </td>
                                                        <td>
                                                            <input
                                                                type={focusedCell?.index === index && focusedCell?.field === 'valuation_rate' ? "number" : "text"}
                                                                step="any"
                                                                className="so-ti num"
                                                                value={focusedCell?.index === index && focusedCell?.field === 'valuation_rate' ? (item.valuation_rate || '') : (item.valuation_rate || 0).toFixed(2)}
                                                                onFocus={() => setFocusedCell({ index, field: 'valuation_rate' })}
                                                                onBlur={() => setFocusedCell(null)}
                                                                onChange={(e) => handleItemChange(index, 'valuation_rate', parseFloat(e.target.value) || 0)}
                                                                placeholder="Valuation Rate"
                                                            />
                                                        </td>
                                                        <td style={{ textAlign: 'center' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                                                <button type="button" onClick={() => setEditModalState({ isOpen: true, rowIndex: index })} style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fdf2f8', borderRadius: '6px', color: '#475569', transition: 'background 0.2s', border: 'none', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.background = '#fce7f3'} onMouseLeave={(e) => e.currentTarget.style.background = '#fdf2f8'} title="Edit Row">
                                                                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                                                                </button>
                                                                <button type="button" onClick={() => removeRow(index)} style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', borderRadius: '6px', color: '#94a3b8', transition: 'color 0.2s, background 0.2s', border: 'none', cursor: 'pointer' }} onMouseEnter={(e) => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = '#fef2f2'; }} onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.background = 'transparent'; }} title="Remove Row">
                                                                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                    <div className="so-table-actions">
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button type="button" className="so-btn-ghost" onClick={addRow}>+ Add row</button>
                                            <button type="button" className="so-btn-ghost" onClick={addMultipleRows}>+ Add multiple</button>
                                        </div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button type="button" className="so-btn-ghost solid">Download</button>
                                            <button type="button" className="so-btn-ghost solid">Upload</button>
                                        </div>
                                    </div>
                                </div>
                                </div>
                            </div>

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
                                                <SearchableSelect
                                                    options={accounts.map(a => ({ value: a.id, label: a.account_name || a.id }))}
                                                    value={formData.difference_account}
                                                    onChange={(val) => handleInputChange({ target: { name: 'difference_account', value: val } })}
                                                    placeholder="Select Difference Account..."
                                                    entityName="Account"
                                                    onCreateNew={() => navigate("/accounts/new")}
                                                    disabled={stockReconCustom.isFieldReadOnly("difference_account")}
                                                />
                                            </div>
                                        )}
                                        {stockReconCustom.isFieldVisible("cost_center") && (
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("cost_center", "Cost Center")}
                                                </label>
                                                <SearchableSelect
                                                    options={costCenters.map(c => ({ value: String(c.id), label: c.cost_center_name || c.id }))}
                                                    value={formData.cost_center}
                                                    onChange={(val) => handleInputChange({ target: { name: 'cost_center', value: val } })}
                                                    placeholder="Select Cost Center..."
                                                    entityName="Cost Center"
                                                    onCreateNew={() => navigate("/cost-centers/new")}
                                                    disabled={stockReconCustom.isFieldReadOnly("cost_center")}
                                                />
                                            </div>
                                        )}
                                        {stockReconCustom.isFieldVisible("project") && (
                                            <div className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {stockReconCustom.getFieldLabel("project", "Project")}
                                                </label>
                                                <SearchableSelect
                                                    options={projects.map(p => ({ value: String(p.id), label: p.project_name || p.id }))}
                                                    value={formData.project}
                                                    onChange={(val) => handleInputChange({ target: { name: 'project', value: val } })}
                                                    placeholder="Select Project..."
                                                    entityName="Project"
                                                    onCreateNew={() => navigate("/create-project")}
                                                    disabled={stockReconCustom.isFieldReadOnly("project")}
                                                />
                                            </div>
                                        )}
                                        {stockReconCustom.getSectionCustomFields("accounting_dimensions").map(cf => (
                                            <div key={cf.fieldname} className="so-fg">
                                                <label className="so-label" style={{ textTransform: 'none', fontWeight: 'normal', color: '#475569', fontSize: '13px' }}>
                                                    {cf.label || cf.fieldname} {cf.required && <span className="so-star">*</span>}
                                                </label>
                                                <DynamicCustomField
                                                    field={cf}
                                                    value={formData?.custom_fields?.[cf.fieldname]}
                                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                    readOnly={Boolean(cf.read_only)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    </div>
                                </div>
                            )}

                            {/* Render any additional Custom Sections */}
                            {stockReconCustom?.getCustomSections?.()?.map((sec) => renderCustomSection(sec, nextSectionBadge))}
                        </div>
                    </div>
                </div>
            </div>

            {editModalState.isOpen && (
                <StockReconciliationItemModal
                    isOpen={editModalState.isOpen}
                    onClose={() => setEditModalState({ isOpen: false, rowIndex: null })}
                    item={editModalState.rowIndex !== null ? formData.items[editModalState.rowIndex] : null}
                    rowIndex={editModalState.rowIndex}
                    onSave={handleItemSave}
                    onRemove={removeRow}
                    onInsertAbove={insertRowAbove}
                    onInsertBelow={insertRowBelow}
                    onDuplicate={duplicateRow}
                    onMove={moveRow}
                    itemsList={itemsList}
                    warehouses={warehouses}
                    onNavigate={(path, currentModalFormData) => {
                        // First save the current row data into formData
                        const updatedItems = [...formData.items];
                        updatedItems[editModalState.rowIndex] = currentModalFormData;

                        // Save everything to session storage
                        sessionStorage.setItem('createStockReconState', JSON.stringify({
                            formData: { ...formData, items: updatedItems },
                            editModalState: { ...editModalState, formData: currentModalFormData }
                        }));
                        sessionStorage.setItem('returnToStockRecon', 'true');
                        navigate(path);
                    }}
                />
            )}

            <GetItemsModal
                isOpen={showGetItemsModal}
                onClose={() => setShowGetItemsModal(false)}
                onUpdate={handleGetItemsUpdate}
                getItemsData={getItemsData}
                setGetItemsData={setGetItemsData}
                warehouses={warehouses}
                itemsList={itemsList}
                navigate={navigate}
                saveStateBeforeNavigation={saveStateBeforeNavigation}
            />

            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    docType="Stock Reconciliation"
                    initialSections={discoveredSections}
                    onLayoutSaved={() => {
                        stockReconCustom?.refresh?.();
                    }}
                />
            )}
        </>
    );
}
