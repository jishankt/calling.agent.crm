import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";

const StockSettings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Defaults");
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [error, setError] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [warehouses, setWarehouses] = useState([]);
  const [itemGroups, setItemGroups] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [loadingMasterData, setLoadingMasterData] = useState(false);

  const [formData, setFormData] = useState({
    item_naming_by: "Item Code",
    default_warehouse: "",
    default_item_group: "",
    default_valuation_method: "FIFO",
    sample_retention_warehouse: "",
    auto_insert_price_list_rate_if_missing: false,
    update_existing_price_list_rate: false,
    update_price_list_based_on: "Price List Rate",
    default_stock_uom: "Nos",
    allow_edit_stock_uom_qty_for_sales: false,
    allow_edit_stock_uom_qty_for_purchase: false,
    allow_edit_stock_uom_qty_for_stock_entry: false,
    allow_uom_with_conversion_rate_defined: false,

    allow_negative_stock: false,
    over_delivery_receipt_allowance: 0,
    over_transfer_allowance: 0,
    over_picking_allowance: 0,
    role_allowed_to_over_deliver_receive: "",
    show_barcode_field: true,
    clean_html_description_in_transactions: true,
    allow_internal_transfer_at_user_defined_rate: false,
    validate_material_transfer_warehouses: false,

    enable_serial_batch: true,
    pick_serial_batch_based_on: "FIFO",
    allow_existing_serial_no: true,
    use_serial_batch_fields: false,
    do_not_update_serial_batch_on_auto_bundle: false,
    set_serial_batch_bundle_naming_based_on_naming_series: false,
    have_default_naming_series_for_batch_id: false,
    use_inline_serial_batch_editor: true,
    disable_serial_batch_selector: false,
    allow_negative_stock_for_batch: false,
    do_not_use_batch_wise_valuation: false,
    auto_create_batch: false,
    batch_naming_series_prefix: "BATCH-",
    auto_create_serial_batch_bundle_for_outward: true,
    auto_reserve_serial_batch: false,
    auto_map_raw_materials_to_finished_goods: false,

    enable_stock_reservation: false,
    auto_reserve_stock: false,
    allow_partial_reservation: false,
    auto_reserve_stock_on_purchase: false,
    stock_reservation_validity_based_on: "Days",
    stock_reservation_validity_duration: 7,

    allow_quality_inspection_after_purchase_delivery: false,
    quality_inspection_rejected_action: "Stop",
    quality_inspection_not_submitted_action: "Stop",

    auto_create_material_request_on_reorder: false,
    notify_on_automatic_material_request: false,

    stock_frozen_upto: "",
    freeze_stock_older_than_days: 0,
    role_allowed_to_edit_frozen_stock: "",
    role_allowed_to_create_edit_backdated_transactions: "",

    allow_material_transfer_from_delivery_note_to_sales_invoice: false,
    allow_material_transfer_from_purchase_receipt_to_purchase_invoice: false
  });

  const tabs = [
    { num: "01", name: "Defaults" },
    { num: "02", name: "Stock Validations" },
    { num: "03", name: "Serial & Batch Item" },
    { num: "04", name: "Stock Reservation" },
    { num: "05", name: "Quality" },
    { num: "06", name: "Stock Planning" },
    { num: "07", name: "Stock Closing" }
  ];

  const fetchMasterData = async () => {
    setLoadingMasterData(true);
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [whRes, igRes, uomRes] = await Promise.all([
        fetch(`${API_BASE_URL}/warehouses?limit=500`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${API_BASE_URL}/items/groups/?limit=500`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${API_BASE_URL}/uom/?limit=500`, { headers }).then(r => r.ok ? r.json() : []).catch(() => [])
      ]);

      const whData = Array.isArray(whRes) ? whRes : (whRes.data || []);
      const igData = Array.isArray(igRes) ? igRes : (igRes.data || []);
      const uomData = Array.isArray(uomRes) ? uomRes : (uomRes.data || []);

      setWarehouses(whData);
      setItemGroups(igData);
      setUoms(uomData);

      // Check if user returned from creating a warehouse
      const newlyCreatedWh = sessionStorage.getItem('newlyCreatedWarehouse');
      const whTarget = sessionStorage.getItem('warehouseCreationTarget') || 'default_warehouse';
      if (newlyCreatedWh) {
        let whVal = newlyCreatedWh;
        try {
          const parsed = JSON.parse(newlyCreatedWh);
          whVal = parsed.warehouse_name || parsed.name || parsed.id || newlyCreatedWh;
        } catch (_) { }
        if (whVal) {
          setFormData(prev => ({ ...prev, [whTarget]: whVal }));
        }
        sessionStorage.removeItem('newlyCreatedWarehouse');
        sessionStorage.removeItem('warehouseCreationTarget');
      }

      // Check if user returned from creating an Item Group
      const newlyCreatedIg = sessionStorage.getItem('newlyCreatedItemGroup');
      if (newlyCreatedIg) {
        let igVal = newlyCreatedIg;
        try {
          const parsed = JSON.parse(newlyCreatedIg);
          igVal = parsed.name || parsed.id || newlyCreatedIg;
        } catch (_) { }
        if (igVal) {
          setFormData(prev => ({ ...prev, default_item_group: igVal }));
        }
        sessionStorage.removeItem('newlyCreatedItemGroup');
      }

      // Check if user returned from creating a UOM
      const newlyCreatedUom = sessionStorage.getItem('newlyCreatedUOM');
      if (newlyCreatedUom) {
        let uomVal = newlyCreatedUom;
        try {
          const parsed = JSON.parse(newlyCreatedUom);
          uomVal = parsed.uom_name || parsed.name || parsed.id || newlyCreatedUom;
        } catch (_) { }
        if (uomVal) {
          setFormData(prev => ({ ...prev, default_stock_uom: uomVal }));
        }
        sessionStorage.removeItem('newlyCreatedUOM');
      }
    } catch (err) {
      console.error("Failed to load master data in Stock Settings:", err);
    } finally {
      setLoadingMasterData(false);
    }
  };

  useEffect(() => {
    // Restore preserved Stock Settings if returning from create page
    const savedForm = sessionStorage.getItem('stockSettingsFormData');
    let preservedForm = null;
    if (savedForm) {
      try {
        preservedForm = JSON.parse(savedForm);
        setFormData(prev => ({ ...prev, ...preservedForm }));
      } catch (_) { }
      sessionStorage.removeItem('stockSettingsFormData');
    }
    const savedTab = sessionStorage.getItem('stockSettingsActiveTab');
    if (savedTab) {
      setActiveTab(savedTab);
    }

    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/stock-settings`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const cleanedData = {};
          Object.entries(data).forEach(([key, v]) => {
            if (v === "No Value") return;
            if ((key === 'over_delivery_receipt_allowance' || key === 'over_transfer_allowance' || key === 'over_picking_allowance') && v == null) {
              cleanedData[key] = 0;
            } else if (v === null || v === "0001-01-01") {
              cleanedData[key] = "";
            } else {
              cleanedData[key] = v;
            }
          });
          setFormData(prev => ({
            ...prev,
            ...cleanedData,
            ...(preservedForm || {})
          }));
        }
      } catch (err) {
        console.error("Failed to fetch stock settings", err);
        setError("Failed to load settings.");
      } finally {
        setInitialLoad(false);
      }
    };

    fetchSettings();
    fetchMasterData();

    const handleFocus = () => {
      fetchMasterData();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const handleCreateNew = (type, targetField) => {
    sessionStorage.setItem('stockSettingsFormData', JSON.stringify(formData));
    sessionStorage.setItem('stockSettingsActiveTab', activeTab);

    if (type === 'warehouse') {
      sessionStorage.setItem('warehouseModalIsOpen', 'true');
      sessionStorage.setItem('warehouseCreationTarget', targetField);
      sessionStorage.setItem('warehouseReturnUrl', '/stock-settings');
      navigate('/warehouses', { state: { returnUrl: '/stock-settings' } });
    } else if (type === 'item_group') {
      sessionStorage.setItem('itemGroupReturnUrl', '/stock-settings');
      navigate('/items/groups/new', { state: { returnUrl: '/stock-settings' } });
    } else if (type === 'uom') {
      sessionStorage.setItem('uomReturnUrl', '/stock-settings');
      navigate('/uom/new', { state: { returnUrl: '/stock-settings' } });
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const payload = { ...formData };
      // Sanitize empty strings and 'No Value' to null to prevent 422/400 Validation Errors
      Object.keys(payload).forEach(key => {
        if (payload[key] === "" || payload[key] === "No Value" || payload[key] === "0001-01-01") {
          payload[key] = null;
        }
      });

      const response = await fetch(`${API_BASE_URL}/stock-settings`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errData = await response.json();
        let errMsg = "Failed to save settings";
        if (errData.detail) {
          errMsg = Array.isArray(errData.detail)
            ? errData.detail.map(e => `${e.loc[e.loc.length - 1]}: ${e.msg}`).join(', ')
            : errData.detail;
        }
        throw new Error(errMsg);
      }
      const data = await response.json();
      const cleanedData = {};
      Object.entries(data).forEach(([key, v]) => {
        if (v === "No Value") return;
        if ((key === 'over_delivery_receipt_allowance' || key === 'over_transfer_allowance' || key === 'over_picking_allowance') && v == null) {
          cleanedData[key] = 0;
        } else if (v === null || v === "0001-01-01") {
          cleanedData[key] = "";
        } else {
          cleanedData[key] = v;
        }
      });
      setFormData(prev => ({ ...prev, ...cleanedData }));
      alert("Stock settings updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to save settings.");
      alert(err.message || "Failed to save settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setResetLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/stock-settings/reset`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to reset settings");
      }
      const data = await response.json();
      const cleanedData = {};
      Object.entries(data).forEach(([key, v]) => {
        if (v === "No Value") return;
        if ((key === 'over_delivery_receipt_allowance' || key === 'over_transfer_allowance' || key === 'over_picking_allowance') && v == null) {
          cleanedData[key] = 0;
        } else if (v === null) {
          cleanedData[key] = "";
        } else {
          cleanedData[key] = v;
        }
      });
      setFormData(prev => ({ ...prev, ...cleanedData }));
      alert("Settings reset to default.");
    } catch (err) {
      setError(err.message || "Failed to reset settings.");
      alert(err.message || "Failed to reset settings.");
    } finally {
      setResetLoading(false);
      setShowResetConfirm(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let finalValue = type === "checkbox" ? checked : value;
    if (type === "number") finalValue = value === "" ? "" : Number(value);

    // Support clear/null for selects that allow it
    if (type === "select-one" && value === "") {
      finalValue = null;
    }

    setFormData(prev => ({ ...prev, [name]: finalValue }));
  };

  const handleTabClick = (e, tabName) => {
    setActiveTab(tabName);
    sessionStorage.setItem('stockSettingsActiveTab', tabName);
    e.target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .ss-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .ss-topbar { height: 60px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    
    /* HEADER STYLES */
    .clp-header-left { display: flex; align-items: center; gap: 16px; }
    .uiverse-back-btn { position: relative; height: 32px; width: 104px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 24px; width: 24px; background: #2563eb; border-radius: 6px; display: flex; align-items: center; justify-content: flex-start; padding-left: 5px; transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease; z-index: 10; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); background: #2563eb; }
    .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; fill: #ffffff; flex-shrink: 0; }
    .uiverse-back-btn .btn-label { font-size: 11.5px; font-weight: 600; color: #0f172a; z-index: 11; transition: color 0.3s ease; user-select: none; pointer-events: none; padding-left: 24px; }
    .uiverse-back-btn:hover .btn-label { color: #ffffff; }

    .clp-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-left: 8px; border-left: 2px solid #e2e8f0; padding-left: 16px; }
    .clp-title { font-family: 'Inter', -apple-system, sans-serif; font-size: 16px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em; margin: 0; white-space: nowrap; }
    .status-badge { display: inline-flex; align-items: center; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.02em; text-transform: uppercase; }
    .status-draft { background: rgba(148, 163, 184, 0.1); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.2); }
    
    .clp-header-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    
    .primary-btn-3d { all: unset; cursor: pointer; -webkit-tap-highlight-color: rgba(0, 0, 0, 0); position: relative; border-radius: 100em; background-color: rgba(0, 0, 0, 0.75); box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
    .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.25; mix-blend-mode: multiply; }
    .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; will-change: box-shadow; box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25); }
    .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
    .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 13px !important; height: 30px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, #1e293b, #0f172a); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; will-change: box-shadow, clip-path, background-image, transform; overflow: clip; clip-path: inset(0 0 0 0 round 100em); box-shadow: 0 0 0 0 inset rgba(5, 5, 5, 0.1), -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25), 0 0 0 0 inset rgba(5, 5, 5, 0.1), 0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15), 0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2), 0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1), -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5); }
    .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em); }
    .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.02em; font-weight: 700; font-size: 12px !important; color: #ffffff; display: flex; align-items: center; gap: 5px !important; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; will-change: transform; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    .primary-btn-3d:active .button-inner { transform: scale(0.975); }
    html[data-theme="light"] .primary-btn-3d:hover .button-outer, [data-theme="light"] .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .primary-btn-3d .button-inner, [data-theme="light"] .primary-btn-3d .button-inner { height: 28px !important; padding: 0 11px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 1px 4px rgba(37, 99, 235, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="light"] .primary-btn-3d .button-inner span, [data-theme="light"] .primary-btn-3d .button-inner span { font-size: 11px !important; gap: 4px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important; font-weight: 700 !important; }
    .primary-btn-3d:disabled { opacity: 0.6; cursor: not-allowed; }

    .ss-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; justify-content: center; gap: 7px; outline: none; }
    .ss-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .ss-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .ss-btn-danger { background: #fee2e2; border: 1px solid #fecaca; color: #991b1b; }
    .ss-btn-danger:hover { background: #fecaca; border-color: #f87171; }
    
    .ss-body { flex: 1; display: flex; overflow: hidden; }
    .ss-main { width: 100%; overflow-y: auto; overflow-x: hidden; padding: 28px 32px 40px; background: #f4f5fa; }
    .ss-main::-webkit-scrollbar { width: 6px; height: 6px; }
    .ss-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .ss-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .ss-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .ss-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: justify-content: center; flex-shrink: 0; }
    .ss-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .ss-tabs { display: flex; gap: 12px; margin-bottom: 24px; padding-bottom: 8px; padding-top: 4px; overflow-x: auto; overflow-y: hidden; white-space: nowrap; flex-wrap: nowrap; scrollbar-width: none !important; -ms-overflow-style: none !important; }
    .ss-tabs::-webkit-scrollbar, html[data-theme="light"] .ss-tabs::-webkit-scrollbar, html[data-theme="dark"] .ss-tabs::-webkit-scrollbar, div.ss-tabs::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; -webkit-appearance: none !important; background: transparent !important; }
    .ss-tabs::-webkit-scrollbar-thumb, html[data-theme="light"] .ss-tabs::-webkit-scrollbar-thumb, html[data-theme="dark"] .ss-tabs::-webkit-scrollbar-thumb, div.ss-tabs::-webkit-scrollbar-thumb { display: none !important; background: transparent !important; }
    .ss-tabs::-webkit-scrollbar-track, html[data-theme="light"] .ss-tabs::-webkit-scrollbar-track, html[data-theme="dark"] .ss-tabs::-webkit-scrollbar-track, div.ss-tabs::-webkit-scrollbar-track { display: none !important; background: transparent !important; }
    .ss-tab { flex: 1 0 148px; display: flex; align-items: center; justify-content: center; gap: 7px; padding: 8px 12px; cursor: pointer; transition: all 0.2s ease; white-space: nowrap; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 1px 2px rgba(15,23,42,0.03); font-family: 'DM Sans', sans-serif; }
    .ss-tab:hover { background: #f8fafc; border-color: #cbd5e1; box-shadow: 0 2px 4px rgba(15,23,42,0.05); }
    .ss-tab.active { background: #eff6ff; border-color: #bfdbfe; box-shadow: 0 1px 3px rgba(37,99,235,0.1); }
    .ss-tab-badge { width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; background: #f1f5f9; color: #64748b; flex-shrink: 0; }
    .ss-tab.active .ss-tab-badge { background: rgba(37,99,235,0.1); color: #2563eb; }
    .ss-tab-title { font-size: 11.5px; font-weight: 600; color: #475569; }
    .ss-tab.active .ss-tab-title { color: #2563eb; }
    .ss-form-group { margin-bottom: 20px; }
    .ss-label { font-size: 12px; font-weight: 600; color: #475569; display: block; margin-bottom: 6px; }
    .ss-help-text { font-size: 11px; color: #64748b; margin-top: 4px; display: block; line-height: 1.4; }
    .ss-input, .ss-select { height: 32px; padding: 0 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .ss-input:focus, .ss-select:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.08); }
    .ss-input:disabled, .ss-select:disabled { background: #f1f5f9; cursor: not-allowed; opacity: 0.65; }
    .ss-action-btn { height: 32px; padding: 0 10px; border-radius: 6px; font-size: 11.5px; font-weight: 600; cursor: pointer; white-space: nowrap; background: #f8fafc; border: 1px solid #cbd5e1; color: #2563eb; display: inline-flex; align-items: center; justify-content: center; gap: 4px; transition: all 0.15s ease; flex-shrink: 0; outline: none; }
    .ss-action-btn:hover { background: #eff6ff; border-color: #93c5fd; color: #1d4ed8; }
    .ss-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; margin-bottom: 16px; }
    .ss-three-col { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px 20px; margin-bottom: 16px; }
    .ss-switch-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
      padding: 7px 12px;
      background: #f8fafc;
      border-radius: 8px;
      border: 1px solid #eef2f6;
      transition: all 0.2s ease;
    }
    .ss-switch-container:hover {
      background: #f1f5f9;
      border-color: #e2e8f0;
    }
    .ss-switch-label {
      font-size: 12.5px;
      font-weight: 500;
      color: #334155;
      display: flex;
      flex-direction: column;
      flex: 1;
      padding-right: 14px;
    }
    .ss-switch-help {
      font-size: 10.5px;
      color: #94a3b8;
      font-weight: 400;
      margin-top: 2px;
      line-height: 1.35;
    }

    /* Petite & Elegant Squircle Toggle Switch (Green Theme) */
    .ss-switch-control-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      user-select: none;
      flex-shrink: 0;
    }
    .ss-switch-state-label {
      font-size: 11px;
      font-weight: 500;
      color: #94a3b8;
      transition: color 0.2s ease, font-weight 0.2s ease;
      cursor: pointer;
      letter-spacing: -0.2px;
    }
    .ss-switch-state-label.is-active {
      color: #1e293b;
      font-weight: 600;
    }
    .ss-switch-btn {
      position: relative;
      display: inline-block;
      cursor: pointer;
      margin: 0;
      padding: 0;
      line-height: 0;
    }
    .ss-switch-input {
      position: absolute;
      opacity: 0;
      width: 0;
      height: 0;
      pointer-events: none;
    }
    .ss-switch-track {
      display: block;
      width: 38px;
      height: 20px;
      background: #e2e8f0;
      border: 1.2px solid #cbd5e1;
      border-radius: 6px;
      position: relative;
      cursor: pointer;
      transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
      box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);
      box-sizing: border-box;
    }
    .ss-switch-input:checked + .ss-switch-track {
      background: #16a34a;
      border-color: #15803d;
      box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
    }
    .ss-switch-icon {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s ease;
    }
    .ss-switch-icon-check {
      left: 4.5px;
      opacity: 0;
      transform: translateY(-50%) scale(0.65);
    }
    .ss-switch-icon-cross {
      right: 4.5px;
      opacity: 1;
      transform: translateY(-50%) scale(1);
    }
    .ss-switch-input:checked + .ss-switch-track .ss-switch-icon-check {
      opacity: 1;
      transform: translateY(-50%) scale(1);
    }
    .ss-switch-input:checked + .ss-switch-track .ss-switch-icon-cross {
      opacity: 0;
      transform: translateY(-50%) scale(0.65);
    }
    .ss-switch-thumb {
      position: absolute;
      top: 1px;
      left: 1.5px;
      width: 16px;
      height: 16px;
      background: #ffffff;
      border-radius: 4.5px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.18), 0 0.5px 1px rgba(0,0,0,0.08);
      transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
    }
    .ss-switch-input:checked + .ss-switch-track .ss-switch-thumb {
      transform: translateX(17.5px);
    }
    .ss-switch-grip {
      display: flex;
      align-items: center;
      gap: 1.5px;
      pointer-events: none;
    }
    .ss-switch-grip span {
      display: block;
      width: 1.2px;
      height: 7.5px;
      background: #cbd5e1;
      border-radius: 1px;
      transition: background 0.2s ease;
    }
    
    .ss-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    .ss-success { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; margin-bottom: 20px; }
    .ss-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
    .ss-section-header { font-size: 14px; font-weight: 700; color: #1e293b; margin: 24px 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    
    .ss-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15,23,42,0.4); z-index: 100; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(2px); }
    .ss-modal { background: #fff; border-radius: 12px; padding: 24px; width: 400px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
    .ss-modal-title { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 12px; font-family: 'Sora', sans-serif; }
    .ss-modal-text { font-size: 14px; color: #475569; margin-bottom: 24px; line-height: 1.5; }
    .ss-modal-actions { display: flex; justify-content: flex-end; gap: 12px; }
    
    @media (max-width: 768px) { 
      .ss-main { padding: 16px; }
      .ss-two-col { grid-template-columns: 1fr; }
      .ss-three-col { grid-template-columns: 1fr; }
      .clp-title { font-size: 14px; }
      .ss-tabs { flex-wrap: nowrap; overflow-x: auto; }
      .ss-switch-container { padding: 12px; }
    }

    /* ── DARK THEME OVERRIDES FOR STOCK SETTINGS ── */
    html[data-theme="dark"] .ss-shell, [data-theme="dark"] .ss-shell { background: #0B1118; color: #F1F5F9; }

    /* Topbar */
    html[data-theme="dark"] .ss-topbar, [data-theme="dark"] .ss-topbar { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .clp-title-row, [data-theme="dark"] .clp-title-row { border-color: #263445; }
    html[data-theme="dark"] .clp-title, [data-theme="dark"] .clp-title { color: #F1F5F9; }
    html[data-theme="dark"] .status-draft, [data-theme="dark"] .status-draft { background: rgba(148,163,184,0.1); color: #94A3B8; border-color: rgba(148,163,184,0.2); }

    /* Back button */
    html[data-theme="dark"] .uiverse-back-btn, [data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn:hover, [data-theme="dark"] .uiverse-back-btn:hover { border-color: #00A878; box-shadow: 0 3px 10px rgba(0,168,120,0.25); }
    html[data-theme="dark"] .uiverse-back-btn .btn-label, [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn .green-box, [data-theme="dark"] .uiverse-back-btn .green-box { background: #00A878; }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box, [data-theme="dark"] .uiverse-back-btn:hover .green-box { background: #00A878; }
    html[data-theme="dark"] .uiverse-back-btn:hover .btn-label, [data-theme="dark"] .uiverse-back-btn:hover .btn-label { color: #ffffff; }

    /* Body + Page bg */
    html[data-theme="dark"] .ss-body, [data-theme="dark"] .ss-body { background: #0B1118; }
    html[data-theme="dark"] .ss-main, [data-theme="dark"] .ss-main { background: #0B1118; }

    /* Secondary / danger buttons */
    html[data-theme="dark"] .ss-btn-secondary, [data-theme="dark"] .ss-btn-secondary { background: #182330; border-color: #263445; color: #CBD5E1; }
    html[data-theme="dark"] .ss-btn-secondary:hover, [data-theme="dark"] .ss-btn-secondary:hover { background: #223042; border-color: #334155; color: #F1F5F9; }
    html[data-theme="dark"] .ss-btn-danger, [data-theme="dark"] .ss-btn-danger { background: rgba(239,68,68,0.12); border-color: rgba(239,68,68,0.3); color: #f87171; }
    html[data-theme="dark"] .ss-btn-danger:hover, [data-theme="dark"] .ss-btn-danger:hover { background: rgba(239,68,68,0.2); border-color: rgba(239,68,68,0.5); }

    /* Content cards */
    html[data-theme="dark"] .ss-card, [data-theme="dark"] .ss-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
    html[data-theme="dark"] .ss-card-header, [data-theme="dark"] .ss-card-header { border-color: #1E293B; }
    html[data-theme="dark"] .ss-card-title, [data-theme="dark"] .ss-card-title { color: #F1F5F9; }
    html[data-theme="dark"] .ss-section-badge, [data-theme="dark"] .ss-section-badge { background: rgba(9,146,104,0.14); color: #00A878; border-color: rgba(9,146,104,0.25); }

    /* Tab cards */
    html[data-theme="dark"] .ss-tab, [data-theme="dark"] .ss-tab { background: #111A24; border-color: #1E293B; box-shadow: 0 1px 3px rgba(0,0,0,0.15); }
    html[data-theme="dark"] .ss-tab:hover, [data-theme="dark"] .ss-tab:hover { background: #182330; border-color: #263445; }
    html[data-theme="dark"] .ss-tab.active, [data-theme="dark"] .ss-tab.active { background: #0A1F18; border-color: #00A878; box-shadow: 0 0 0 1px rgba(0,168,120,0.2), 0 2px 8px rgba(0,168,120,0.15); }
    html[data-theme="dark"] .ss-tab-badge, [data-theme="dark"] .ss-tab-badge { background: #1E293B; color: #64748B; }
    html[data-theme="dark"] .ss-tab.active .ss-tab-badge, [data-theme="dark"] .ss-tab.active .ss-tab-badge { background: rgba(0,168,120,0.2); color: #00A878; }
    html[data-theme="dark"] .ss-tab-title, [data-theme="dark"] .ss-tab-title { color: #94A3B8; }
    html[data-theme="dark"] .ss-tab.active .ss-tab-title, [data-theme="dark"] .ss-tab.active .ss-tab-title { color: #00A878; }

    /* Labels, helpers, section headers */
    html[data-theme="dark"] .ss-label, [data-theme="dark"] .ss-label { color: #94A3B8; }
    html[data-theme="dark"] .ss-help-text, [data-theme="dark"] .ss-help-text { color: #64748B; }
    html[data-theme="dark"] .ss-section-header, [data-theme="dark"] .ss-section-header { color: #CBD5E1; border-color: #1E293B; }

    /* Inputs and selects */
    html[data-theme="dark"] .ss-input, html[data-theme="dark"] .ss-select,
    [data-theme="dark"] .ss-input, [data-theme="dark"] .ss-select {
      background: #182330 !important;
      border-color: #263445 !important;
      color: #F1F5F9 !important;
      color-scheme: dark;
    }
    html[data-theme="dark"] .ss-input:focus, html[data-theme="dark"] .ss-select:focus,
    [data-theme="dark"] .ss-input:focus, [data-theme="dark"] .ss-select:focus {
      border-color: #00A878 !important;
      box-shadow: 0 0 0 3px rgba(0,168,120,0.2) !important;
    }
    html[data-theme="dark"] .ss-input:disabled, html[data-theme="dark"] .ss-select:disabled,
    [data-theme="dark"] .ss-input:disabled, [data-theme="dark"] .ss-select:disabled {
      background: #111a24 !important;
      border-color: #1e293b !important;
      color: #64748b !important;
      opacity: 0.65;
    }
    html[data-theme="dark"] .ss-input::placeholder, [data-theme="dark"] .ss-input::placeholder { color: #475569 !important; }
    html[data-theme="dark"] .ss-select option, [data-theme="dark"] .ss-select option {
      background: #111A24 !important;
      color: #F1F5F9 !important;
    }
    html[data-theme="dark"] .ss-action-btn, [data-theme="dark"] .ss-action-btn { background: #182330 !important; border-color: #263445 !important; color: #38bdf8 !important; }
    html[data-theme="dark"] .ss-action-btn:hover, [data-theme="dark"] .ss-action-btn:hover { background: #1e2e42 !important; border-color: #38bdf8 !important; color: #7dd3fc !important; }

    /* Switch rows */
    html[data-theme="dark"] .ss-switch-container, [data-theme="dark"] .ss-switch-container { background: #0D141D; border-color: #1E293B; }
    html[data-theme="dark"] .ss-switch-container:hover, [data-theme="dark"] .ss-switch-container:hover { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .ss-switch-label, [data-theme="dark"] .ss-switch-label { color: #E2E8F0; }
    html[data-theme="dark"] .ss-switch-help, [data-theme="dark"] .ss-switch-help { color: #64748B; }
    html[data-theme="dark"] .ss-switch-state-label, [data-theme="dark"] .ss-switch-state-label { color: #64748B; }
    html[data-theme="dark"] .ss-switch-state-label.is-active, [data-theme="dark"] .ss-switch-state-label.is-active { color: #F1F5F9; }
    html[data-theme="dark"] .ss-switch-track, [data-theme="dark"] .ss-switch-track { background: #1E293B; border-color: #334155; box-shadow: inset 0 1px 3px rgba(0,0,0,0.3); }
    html[data-theme="dark"] .ss-switch-input:checked + .ss-switch-track, [data-theme="dark"] .ss-switch-input:checked + .ss-switch-track { background: #16a34a; border-color: #22c55e; box-shadow: 0 0 8px rgba(34, 197, 94, 0.4); }
    html[data-theme="dark"] .ss-switch-thumb, [data-theme="dark"] .ss-switch-thumb { background: #F8FAFC; box-shadow: 0 1px 3px rgba(0,0,0,0.5); }
    html[data-theme="dark"] .ss-switch-grip span, [data-theme="dark"] .ss-switch-grip span { background: #94A3B8; }
    html[data-theme="dark"] .ss-switch-icon-cross svg, [data-theme="dark"] .ss-switch-icon-cross svg { stroke: #94A3B8; }

    /* Error / success banners */
    html[data-theme="dark"] .ss-error, [data-theme="dark"] .ss-error { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.25); color: #f87171; }
    html[data-theme="dark"] .ss-success, [data-theme="dark"] .ss-success { background: rgba(0,168,120,0.1); border-color: rgba(0,168,120,0.25); color: #00A878; }

    /* Confirm modal */
    html[data-theme="dark"] .ss-modal-overlay, [data-theme="dark"] .ss-modal-overlay { background: rgba(0,0,0,0.6); }
    html[data-theme="dark"] .ss-modal, [data-theme="dark"] .ss-modal { background: #111A24; border: 1px solid #263445; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    html[data-theme="dark"] .ss-modal-title, [data-theme="dark"] .ss-modal-title { color: #F1F5F9; }
    html[data-theme="dark"] .ss-modal-text, [data-theme="dark"] .ss-modal-text { color: #94A3B8; }
  `;

  const Switch = ({ label, name, help, disabled }) => {
    const isChecked = Boolean(formData[name]);
    return (
      <div className="ss-switch-container" style={{ opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
        <div className="ss-switch-label">
          {label}
          {help && <span className="ss-switch-help">{help}</span>}
        </div>
        <div className="ss-switch-control-wrap">
          <span
            className={`ss-switch-state-label ${isChecked ? 'is-active' : ''}`}
            onClick={() => !disabled && !isChecked && setFormData(prev => ({ ...prev, [name]: true }))}
          >
            Active
          </span>
          <label className="ss-switch-btn" title={isChecked ? 'Active' : 'Inactive'}>
            <input
              type="checkbox"
              className="ss-switch-input"
              name={name}
              checked={isChecked}
              onChange={handleChange}
              disabled={disabled}
            />
            <span className="ss-switch-track">
              <span className="ss-switch-icon ss-switch-icon-check" aria-hidden="true">
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
              <span className="ss-switch-icon ss-switch-icon-cross" aria-hidden="true">
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </span>
              <span className="ss-switch-thumb">
                <span className="ss-switch-grip">
                  <span />
                  <span />
                  <span />
                </span>
              </span>
            </span>
          </label>
          <span
            className={`ss-switch-state-label ${!isChecked ? 'is-active' : ''}`}
            onClick={() => !disabled && isChecked && setFormData(prev => ({ ...prev, [name]: false }))}
          >
            Inactive
          </span>
        </div>
      </div>
    );
  };

  const warehouseOptions = warehouses.map(w => {
    const val = w.warehouse_name || w.name || w.id;
    const label = w.warehouse_name || w.name || w.id;
    const code = w.warehouse_code && w.warehouse_code !== label ? ` (${w.warehouse_code})` : '';
    return { value: val, label: `${label}${code}` };
  });

  const defaultWarehouseOptions = [...warehouseOptions];
  if (formData.default_warehouse && !defaultWarehouseOptions.some(o => o.value === formData.default_warehouse)) {
    defaultWarehouseOptions.unshift({ value: formData.default_warehouse, label: formData.default_warehouse });
  }

  const sampleRetentionWarehouseOptions = [...warehouseOptions];
  if (formData.sample_retention_warehouse && !sampleRetentionWarehouseOptions.some(o => o.value === formData.sample_retention_warehouse)) {
    sampleRetentionWarehouseOptions.unshift({ value: formData.sample_retention_warehouse, label: formData.sample_retention_warehouse });
  }

  const itemGroupOptions = itemGroups.map(g => ({
    value: g.name || g.id,
    label: g.name || g.id
  }));
  if (formData.default_item_group && !itemGroupOptions.some(o => o.value === formData.default_item_group)) {
    itemGroupOptions.unshift({ value: formData.default_item_group, label: formData.default_item_group });
  }

  const uomOptions = uoms.map(u => {
    const val = u.uom_name || u.name || u.id;
    const label = u.uom_name || u.name;
    const short = u.uom_short_name && u.uom_short_name !== label ? ` (${u.uom_short_name})` : '';
    return { value: val, label: `${label}${short}` };
  });
  if (formData.default_stock_uom && !uomOptions.some(o => o.value === formData.default_stock_uom)) {
    uomOptions.unshift({ value: formData.default_stock_uom, label: formData.default_stock_uom });
  }

  return (
    <>
      <style>{css}</style>
      <div className="ss-shell">
        {showResetConfirm && (
          <div className="ss-modal-overlay">
            <div className="ss-modal">
              <h3 className="ss-modal-title">Reset Settings</h3>
              <p className="ss-modal-text">Are you sure you want to reset Stock Settings to their default values?</p>
              <div className="ss-modal-actions">
                <button className="ss-btn ss-btn-secondary" onClick={() => setShowResetConfirm(false)} disabled={resetLoading}>Cancel</button>
                <button className="ss-btn ss-btn-danger" onClick={handleReset} disabled={resetLoading}>
                  {resetLoading ? <span className="ss-spinner" style={{ borderColor: '#991b1b', borderTopColor: 'transparent' }}></span> : 'Reset'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="ss-topbar">
          <div className="clp-header-left">
            <button type="button" className="uiverse-back-btn" onClick={() => navigate(-1)}>
              <div className="green-box">
                <svg viewBox="0 0 24 24" className="back-arrow-icon" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>
            <div className="clp-title-row">
              <h1 className="clp-title">Stock Settings</h1>
              <span className="status-badge status-draft">Configuration</span>
            </div>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="primary-btn-3d"
              onClick={handleSave}
              disabled={loading || initialLoad}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    {loading ? (
                      <span className="ss-spinner" style={{ width: 14, height: 14, borderWidth: 2, borderColor: '#ffffff', borderTopColor: 'transparent' }}></span>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12" /></svg>
                    )}
                    Save
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="ss-body">
          <main className="ss-main">

            {error && <div className="ss-error">{error}</div>}

            <div className="ss-tabs">
              {tabs.map((tab) => (
                <div
                  key={tab.name}
                  className={`ss-tab ${activeTab === tab.name ? 'active' : ''}`}
                  onClick={(e) => handleTabClick(e, tab.name)}
                >
                  <div className="ss-tab-badge">{tab.num}</div>
                  <span className="ss-tab-title">{tab.name}</span>
                </div>
              ))}
            </div>

            {initialLoad ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', fontSize: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <span className="ss-spinner" style={{ borderColor: '#64748b', borderTopColor: 'transparent', width: '20px', height: '20px', borderWidth: '3px' }}></span>
                Loading stock settings...
              </div>
            ) : (
              <div className="ss-card">
                {/* SECTION 1: Defaults */}
                {activeTab === "Defaults" && (
                  <div>
                    <h4 className="ss-section-header" style={{ marginTop: 0 }}>Item Defaults</h4>
                    <div className="ss-two-col">
                      <div className="ss-fg">
                        <label className="ss-label">Item Naming By</label>
                        <select className="ss-select" name="item_naming_by" value={formData.item_naming_by || "Item Code"} onChange={handleChange}>
                          <option value="Item Code">Item Code</option>
                          <option value="Naming Series">Naming Series</option>
                          <option value="Item Name">Item Name</option>
                        </select>
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Default Warehouse</label>
                        <SearchableSelect
                          value={formData.default_warehouse}
                          onChange={(val) => setFormData(prev => ({ ...prev, default_warehouse: val || null }))}
                          options={defaultWarehouseOptions}
                          placeholder="Select a warehouse..."
                          onCreateNew={() => handleCreateNew('warehouse', 'default_warehouse')}
                          createNewText="+ Create a new Warehouse"
                        />
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Default Valuation Method</label>
                        <select className="ss-select" name="default_valuation_method" value={formData.default_valuation_method || ""} onChange={handleChange}>
                          <option value="">No Value</option>
                          <option value="FIFO">FIFO</option>
                          <option value="Moving Average">Moving Average</option>
                        </select>
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Sample Retention Warehouse</label>
                        <SearchableSelect
                          value={formData.sample_retention_warehouse}
                          onChange={(val) => setFormData(prev => ({ ...prev, sample_retention_warehouse: val || null }))}
                          options={sampleRetentionWarehouseOptions}
                          placeholder="Select a warehouse..."
                          onCreateNew={() => handleCreateNew('warehouse', 'sample_retention_warehouse')}
                          createNewText="+ Create a new Warehouse"
                        />
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Default Item Group</label>
                        <SearchableSelect
                          value={formData.default_item_group}
                          onChange={(val) => setFormData(prev => ({ ...prev, default_item_group: val || null }))}
                          options={itemGroupOptions}
                          placeholder="Select an item group..."
                          onCreateNew={() => handleCreateNew('item_group', 'default_item_group')}
                          createNewText="+ Create a new Item Group"
                        />
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Default Stock UOM</label>
                        <SearchableSelect
                          value={formData.default_stock_uom}
                          onChange={(val) => setFormData(prev => ({ ...prev, default_stock_uom: val || null }))}
                          options={uomOptions}
                          placeholder="Select a stock UOM..."
                          onCreateNew={() => handleCreateNew('uom', 'default_stock_uom')}
                          createNewText="+ Create a new UOM"
                        />
                      </div>
                    </div>

                    <h4 className="ss-section-header">Price List Defaults</h4>
                    <div className="ss-two-col">
                      <div className="ss-fg">
                        <label className="ss-label">Update Price List Based On</label>
                        <select className="ss-select" name="update_price_list_based_on" value={formData.update_price_list_based_on || "Price List Rate"} onChange={handleChange}>
                          <option value="Price List Rate">Price List Rate</option>
                          <option value="Buying Rate">Buying Rate</option>
                          <option value="Selling Rate">Selling Rate</option>
                        </select>
                      </div>
                    </div>
                    <Switch label="Auto Insert Price List Rate if Missing" name="auto_insert_price_list_rate_if_missing" />
                    <Switch label="Update Existing Price List Rate" name="update_existing_price_list_rate" />

                    <h4 className="ss-section-header">UOM Defaults</h4>
                    <Switch label="Allow to Edit Stock UOM Qty for Sales Documents" name="allow_edit_stock_uom_qty_for_sales" />
                    <Switch label="Allow to Edit Stock UOM Qty for Purchase Documents" name="allow_edit_stock_uom_qty_for_purchase" />
                    <Switch label="Allow to Edit Stock UOM Qty in Stock Entry" name="allow_edit_stock_uom_qty_for_stock_entry" />
                    <Switch label="Allow UOM with Conversion Rate Defined in Item" name="allow_uom_with_conversion_rate_defined" />
                  </div>
                )}

                {/* SECTION 2: Stock Validations */}
                {activeTab === "Stock Validations" && (
                  <div>
                    <h4 className="ss-section-header" style={{ marginTop: 0 }}>Stock Transactions Settings</h4>
                    <div className="ss-two-col">
                      {/* LEFT COLUMN */}
                      <div>
                        <div className="ss-fg">
                          <label className="ss-label">Over Delivery/Receipt Allowance (%)</label>
                          <input type="number" className="ss-input" name="over_delivery_receipt_allowance" value={formData.over_delivery_receipt_allowance ?? ""} min="0" onChange={handleChange} />
                          <small className="ss-help-text">This represents the percentage allowed above ordered quantity.</small>
                        </div>
                        <div className="ss-fg">
                          <label className="ss-label">Over Transfer Allowance (%)</label>
                          <input type="number" className="ss-input" name="over_transfer_allowance" value={formData.over_transfer_allowance ?? ""} min="0" onChange={handleChange} />
                        </div>
                        <div className="ss-fg">
                          <label className="ss-label">Over Picking Allowance (%)</label>
                          <input type="number" className="ss-input" name="over_picking_allowance" value={formData.over_picking_allowance ?? ""} min="0" onChange={handleChange} />
                        </div>
                      </div>

                      {/* RIGHT COLUMN */}
                      <div>
                        <div className="ss-fg">
                          <label className="ss-label">Role Allowed to Over Deliver/Receive</label>
                          <input className="ss-input" name="role_allowed_to_over_deliver_receive" value={formData.role_allowed_to_over_deliver_receive || ""} onChange={handleChange} />
                          <small className="ss-help-text">Users with this role are allowed to over deliver/receive against orders above the allowance percentage.</small>
                        </div>
                        <Switch label="Allow Negative Stock" name="allow_negative_stock" />
                        <Switch label="Show Barcode Field in Stock Transactions" name="show_barcode_field" />
                        <Switch label="Convert Item Description to Clean HTML in Transactions" name="clean_html_description_in_transactions" />
                        <Switch label="Allow Internal Transfers at Arm's Length Price" name="allow_internal_transfer_at_user_defined_rate" help="If enabled, the item rate won't adjust to the valuation rate during internal transfers, but accounting will still use the valuation rate." />
                        <Switch label="Validate Material Transfer Warehouses" name="validate_material_transfer_warehouses" help="Validates that Source and Target Warehouses are not the same." />
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION 3: Serial & Batch Item */}
                {activeTab === "Serial & Batch Item" && (
                  <div>
                    <h4 className="ss-section-header" style={{ marginTop: 0 }}>SERIAL & BATCH ITEM SETTINGS</h4>
                    <div className="ss-two-col">
                      {/* LEFT COLUMN */}
                      <div>
                        <Switch label="Allow Existing Serial No to be Manufactured/Received Again" name="allow_existing_serial_no" />
                        <Switch label="Do Not Use Batch-wise Valuation" name="do_not_use_batch_wise_valuation" help="If enabled, the system will use the moving average valuation method to calculate the valuation rate for the batched items and will not consider the individual batch-wise incoming rate." />
                        <Switch label="Auto Create Serial and Batch Bundle For Outward" name="auto_create_serial_batch_bundle_for_outward" />
                        <div className="ss-fg">
                          <label className="ss-label">Pick Serial / Batch Based On</label>
                          <select className="ss-select" name="pick_serial_batch_based_on" value={formData.pick_serial_batch_based_on || ""} onChange={handleChange}>
                            <option value="FIFO">FIFO</option>
                            <option value="LIFO">LIFO</option>
                          </select>
                        </div>
                      </div>

                      {/* RIGHT COLUMN */}
                      <div>
                        <Switch label="Disable Serial No And Batch Selector" name="disable_serial_batch_selector" />
                        <Switch label="Use Serial / Batch Fields" name="use_serial_batch_fields" help="Automatically create the Serial and Batch Bundle based on Serial No / Batch fields." />
                        <Switch label="Do Not Update Serial / Batch on Creation of Auto Bundle" name="do_not_update_serial_batch_on_auto_bundle" help="Do not update serial/batch values during creation of the Auto Serial / Batch Bundle." />
                      </div>
                    </div>

                    <h4 className="ss-section-header">SERIAL AND BATCH BUNDLE</h4>
                    <Switch label="Set Serial and Batch Bundle Naming Based on Naming Series" name="set_serial_batch_bundle_naming_based_on_naming_series" />
                    <Switch label="Have Default Naming Series for Batch ID?" name="have_default_naming_series_for_batch_id" />
                  </div>
                )}

                {/* SECTION 4: Stock Reservation */}
                {activeTab === "Stock Reservation" && (
                  <div>
                    <h4 className="ss-section-header" style={{ marginTop: 0 }}>Stock Reservation Settings</h4>
                    <Switch label="Enable Stock Reservation" name="enable_stock_reservation" help="Allows to keep aside a specific quantity of inventory for a particular order." />
                    <Switch label="Auto Reserve Stock" name="auto_reserve_stock" help="Automatically reserve available stock for eligible transactions." disabled={!formData.enable_stock_reservation} />
                    <Switch label="Allow Partial Reservation" name="allow_partial_reservation" help="Allow only the available quantity to be reserved when the full required quantity is not available." disabled={!formData.enable_stock_reservation} />
                    <Switch label="Auto Reserve Stock for Sales Order on Purchase" name="auto_reserve_stock_on_purchase" help="Automatically reserve stock for Sales Orders when the ordered stock is received through Purchase." disabled={!formData.enable_stock_reservation} />
                    <Switch label="Auto Reserve Serial and Batch" name="auto_reserve_serial_batch" help="Automatically reserve available Serial and Batch quantities when stock reservation is created." disabled={!formData.enable_stock_reservation} />

                    <div className="ss-two-col" style={{ marginTop: '20px' }}>
                      <div className="ss-fg">
                        <label className="ss-label">Reservation Validity Based On</label>
                        <select
                          className="ss-select"
                          name="stock_reservation_validity_based_on"
                          value={formData.stock_reservation_validity_based_on || "Days"}
                          onChange={handleChange}
                          disabled={!formData.enable_stock_reservation}
                        >
                          <option value="Days">Day-wise (Days)</option>
                          <option value="Hours">Hour-wise (Hours)</option>
                        </select>
                        <small className="ss-help-text">
                          {formData.stock_reservation_validity_based_on === "Hours"
                            ? "Stock reservation validity will be calculated and tracked in hours."
                            : "Stock reservation validity will be calculated and tracked in days."}
                        </small>
                      </div>

                      <div className="ss-fg">
                        <label className="ss-label">
                          {formData.stock_reservation_validity_based_on === "Hours"
                            ? "Stock Reservation Validity (in Hours)"
                            : "Stock Reservation Validity (in Days)"}
                        </label>
                        <input
                          type="number"
                          className="ss-input"
                          name="stock_reservation_validity_duration"
                          value={formData.stock_reservation_validity_duration ?? 7}
                          min="0"
                          onChange={handleChange}
                          disabled={!formData.enable_stock_reservation}
                          placeholder={formData.stock_reservation_validity_based_on === "Hours" ? "e.g. 24" : "e.g. 7"}
                        />
                        <small className="ss-help-text">
                          {formData.stock_reservation_validity_based_on === "Hours"
                            ? "Number of hours reserved stock remains locked before expiring."
                            : "Number of days reserved stock remains locked before expiring."}
                        </small>
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION 5: Quality */}
                {activeTab === "Quality" && (
                  <div>
                    <h4 className="ss-section-header" style={{ marginTop: 0 }}>QUALITY INSPECTION SETTINGS</h4>
                    <div className="ss-two-col">
                      <div className="ss-fg">
                        <label className="ss-label">Action If Quality Inspection Is Not Submitted</label>
                        <select className="ss-select" name="quality_inspection_not_submitted_action" value={formData.quality_inspection_not_submitted_action || "Stop"} onChange={handleChange}>
                          <option value="Stop">Stop</option>
                          <option value="Warn">Warn</option>
                        </select>
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Action If Quality Inspection Is Rejected</label>
                        <select className="ss-select" name="quality_inspection_rejected_action" value={formData.quality_inspection_rejected_action || "Stop"} onChange={handleChange}>
                          <option value="Stop">Stop</option>
                          <option value="Warn">Warn</option>
                        </select>
                      </div>
                    </div>
                    <Switch label="Allow to Make Quality Inspection after Purchase / Delivery" name="allow_quality_inspection_after_purchase_delivery" />
                  </div>
                )}

                {/* SECTION 6: Stock Planning */}
                {activeTab === "Stock Planning" && (
                  <div>
                    <h4 className="ss-section-header" style={{ marginTop: 0 }}>Auto Material Request</h4>
                    <Switch label="Raise Material Request When Stock Reaches Re-order Level" name="auto_create_material_request_on_reorder" help="Automatically create Material Requests for items below their re-order level." />
                    <Switch label="Notify by Email on Creation of Automatic Material Request" name="notify_on_automatic_material_request" />

                    <h4 className="ss-section-header" style={{ marginTop: '24px' }}>Inter Warehouse Transfer Settings</h4>
                    <Switch label="Allow Material Transfer from Delivery Note to Sales Invoice" name="allow_material_transfer_from_delivery_note_to_sales_invoice" />
                    <Switch label="Allow Material Transfer from Purchase Receipt to Purchase Invoice" name="allow_material_transfer_from_purchase_receipt_to_purchase_invoice" />
                  </div>
                )}

                {/* SECTION 7: Stock Closing */}
                {activeTab === "Stock Closing" && (
                  <div>
                    <h4 className="ss-section-header" style={{ marginTop: 0 }}>Stock Closing Settings</h4>
                    <div className="ss-two-col">
                      <div className="ss-fg">
                        <label className="ss-label">Stock Frozen Up To</label>
                        <input type="date" className="ss-input" name="stock_frozen_upto" value={formData.stock_frozen_upto || ""} onChange={handleChange} />
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Freeze Stock Older Than (Days)</label>
                        <input type="number" className="ss-input" name="freeze_stock_older_than_days" value={formData.freeze_stock_older_than_days ?? ""} min="0" onChange={handleChange} />
                      </div>
                    </div>
                    <div className="ss-two-col">
                      <div className="ss-fg">
                        <label className="ss-label">Role Allowed to Edit Frozen Stock</label>
                        <input className="ss-input" name="role_allowed_to_edit_frozen_stock" value={formData.role_allowed_to_edit_frozen_stock || ""} onChange={handleChange} />
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Role Allowed to Create/Edit Backdated Transactions</label>
                        <input className="ss-input" name="role_allowed_to_create_edit_backdated_transactions" value={formData.role_allowed_to_create_edit_backdated_transactions || ""} onChange={handleChange} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
};

export default StockSettings;