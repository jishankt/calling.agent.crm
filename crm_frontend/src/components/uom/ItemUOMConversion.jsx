import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import ToggleSwitch from "../common/ToggleSwitch";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertCircle,
  Package,
  Barcode,
  Scale,
  Save,
  X,
  ChevronLeft
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function ItemUOMConversion({ defaultUomId = "" }) {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [selectedItemId, setSelectedItemId] = useState("");
  const [itemsList, setItemsList] = useState([]);
  const activeItemId = itemId || selectedItemId;

  const [item, setItem] = useState(null);
  const [uomConversions, setUomConversions] = useState([]);
  const [allUOMs, setAllUOMs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingConversion, setEditingConversion] = useState(null);
  const [formData, setFormData] = useState({
    uom_id: defaultUomId || "",
    conversion_factor: 1,
    is_default_purchase_uom: false,
    is_default_sales_uom: false,
    is_default_stock_uom: false,
    packaging_level: 0,
    weight_per_unit: "",
    volume_per_unit: "",
    weight_uom_id: "",
    volume_uom_id: "",
    barcode: "",
    is_active: true
  });

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    const fetchBaseOptions = async () => {
      try {
        const requests = [
          fetch(`${API_BASE_URL}/uom/?is_active=true`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ];
        if (!itemId) {
          requests.push(
            fetch(`${API_BASE_URL}/items/`, {
              headers: { Authorization: `Bearer ${token}` }
            })
          );
        }
        const [uomRes, itemsRes] = await Promise.all(requests);
        if (uomRes?.ok) {
          const uomData = await uomRes.json();
          setAllUOMs(Array.isArray(uomData) ? uomData : (uomData?.data || []));
        }
        if (itemsRes?.ok) {
          const itemsData = await itemsRes.json();
          const list = Array.isArray(itemsData) ? itemsData : (itemsData?.data || []);
          setItemsList(list);
        }
      } catch (err) {
        console.error("Error fetching base UOM/item options:", err);
      }
    };
    fetchBaseOptions();
  }, [itemId]);

  const fetchData = async () => {
    if (!activeItemId) {
      setItem(null);
      setUomConversions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [itemRes, convRes] = await Promise.all([
        fetch(`${API_BASE_URL}/items/${activeItemId}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/uom/items/${activeItemId}/uoms`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      if (itemRes.ok) {
        const itemData = await itemRes.json();
        setItem(itemData);
      } else {
        setItem(null);
      }

      if (convRes.ok) {
        const convData = await convRes.json();
        setUomConversions(Array.isArray(convData) ? convData : []);
      } else {
        setUomConversions([]);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeItemId]);

  const handleCreate = async () => {
    if (!activeItemId) {
      setError("Please select an item first");
      return;
    }
    if (!formData.uom_id) {
      setError("Please select a UOM");
      return;
    }
    if (formData.conversion_factor <= 0) {
      setError("Conversion factor must be greater than zero");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/uom/items/${activeItemId}/uoms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowCreateModal(false);
        setFormData({
          uom_id: "",
          conversion_factor: 1,
          is_default_purchase_uom: false,
          is_default_sales_uom: false,
          is_default_stock_uom: false,
          packaging_level: 0,
          weight_per_unit: "",
          volume_per_unit: "",
          weight_uom_id: "",
          volume_uom_id: "",
          barcode: "",
          is_active: true
        });
        fetchData();
        setSuccess("UOM mapping added successfully!");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const err = await res.json();
        setError(err.detail || "Failed to create UOM mapping");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    }
  };

  const handleUpdate = async () => {
    if (!editingConversion || !activeItemId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/uom/items/${activeItemId}/uoms/${editingConversion}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowCreateModal(false);
        setEditingConversion(null);
        setFormData({
          uom_id: "",
          conversion_factor: 1,
          is_default_purchase_uom: false,
          is_default_sales_uom: false,
          is_default_stock_uom: false,
          packaging_level: 0,
          weight_per_unit: "",
          volume_per_unit: "",
          weight_uom_id: "",
          volume_uom_id: "",
          barcode: "",
          is_active: true
        });
        fetchData();
        setSuccess("UOM mapping updated successfully!");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const err = await res.json();
        setError(err.detail || "Failed to update UOM mapping");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    }
  };

  const handleDelete = async (id) => {
    if (!activeItemId) return;
    if (!window.confirm("Are you sure you want to delete this UOM mapping?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/uom/items/${activeItemId}/uoms/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData();
        setSuccess("UOM mapping deleted successfully!");
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getUOMName = (id) => {
    const uom = allUOMs.find(u => u.id === id);
    return uom ? uom.uom_name : id;
  };

  const getUOMShortName = (id) => {
    const uom = allUOMs.find(u => u.id === id);
    return uom ? uom.uom_short_name || uom.uom_name : id;
  };

  const openEditModal = (conversion) => {
    setEditingConversion(conversion.id);
    setFormData({
      uom_id: conversion.uom_id,
      conversion_factor: conversion.conversion_factor,
      is_default_purchase_uom: conversion.is_default_purchase_uom,
      is_default_sales_uom: conversion.is_default_sales_uom,
      is_default_stock_uom: conversion.is_default_stock_uom,
      packaging_level: conversion.packaging_level,
      weight_per_unit: conversion.weight_per_unit || "",
      volume_per_unit: conversion.volume_per_unit || "",
      weight_uom_id: conversion.weight_uom_id || "",
      volume_uom_id: conversion.volume_uom_id || "",
      barcode: conversion.barcode || "",
      is_active: conversion.is_active
    });
    setShowCreateModal(true);
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
        <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
        <div>Loading UOM mappings...</div>
      </div>
    );
  }

  return (
    <div>
      <style>{`
        .uom-map-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        .uom-map-table th {
          padding: 9px 14px;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: var(--clp-text-secondary, #64748b);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          border-bottom: 1px solid var(--clp-border, #e2e8f0);
          background: var(--clp-card-header-bg, #f8fafc);
          white-space: nowrap;
        }
        .uom-map-table td {
          padding: 10px 14px;
          border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
          color: var(--clp-text-primary, #1e293b);
          vertical-align: middle;
        }
        .uom-map-table tr:last-child td { border-bottom: none; }
        .uom-map-action-btn {
          width: 28px;
          height: 28px;
          border-radius: 7px;
          border: 1px solid var(--clp-border, #e2e8f0);
          background: var(--clp-card-bg, #ffffff);
          color: var(--clp-text-secondary, #64748b);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s;
        }
        .uom-map-action-btn:hover {
          border-color: var(--clp-primary, #2563eb);
          color: var(--clp-primary, #2563eb);
        }
        .uom-map-action-btn.is-danger:hover {
          border-color: #ef4444;
          color: #dc2626;
        }
      `}</style>

      {/* Success/Error Messages */}
      {error && (
        <div style={{
          background: '#fef2f2',
          color: '#b91c1c',
          padding: '10px 14px',
          borderRadius: '8px',
          marginBottom: '12px',
          border: '1px solid #fecaca',
          fontSize: '12.5px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div style={{
          background: '#f0fdf4',
          color: '#15803d',
          padding: '10px 14px',
          borderRadius: '8px',
          marginBottom: '12px',
          border: '1px solid #bbf7d0',
          fontSize: '12.5px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={15} />
          <span>{success}</span>
        </div>
      )}

      <div className="clp-section-card">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">01</div>
            <div className="clp-section-title-wrap">
              <h2 className="clp-section-title">
                UOM Mappings{item?.item_name ? ` for ${item.item_name}` : ""}
              </h2>
              <p className="clp-section-desc">Configure item-level UOM conversion factors, defaults, and barcodes</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {!itemId && (
              <select
                className="clp-select"
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                style={{ minWidth: '220px' }}
              >
                <option value="">Select Item...</option>
                {itemsList.map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.item_name || it.item_code || it.id}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              disabled={!activeItemId}
              style={!activeItemId ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
              onClick={() => {
                if (!activeItemId) return;
                setShowCreateModal(true);
                setEditingConversion(null);
                setFormData({
                  uom_id: defaultUomId || "",
                  conversion_factor: 1,
                  is_default_purchase_uom: false,
                  is_default_sales_uom: false,
                  is_default_stock_uom: false,
                  packaging_level: 0,
                  weight_per_unit: "",
                  volume_per_unit: "",
                  weight_uom_id: "",
                  volume_uom_id: "",
                  barcode: "",
                  is_active: true
                });
              }}
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    <Plus size={13} strokeWidth={2.5} />
                    <span>Add UOM Mapping</span>
                  </span>
                </span>
              </span>
            </button>
          </div>
        </div>

        <div className="clp-section-body">
          <div style={{ border: '1px solid var(--clp-border, #e2e8f0)', borderRadius: '8px', overflowX: 'auto' }}>
            <table className="uom-map-table">
              <thead>
                <tr>
                  <th>UOM</th>
                  <th style={{ textAlign: 'center' }}>Factor</th>
                  <th style={{ textAlign: 'center' }}>Level</th>
                  <th style={{ textAlign: 'center' }}>Purchase</th>
                  <th style={{ textAlign: 'center' }}>Sales</th>
                  <th style={{ textAlign: 'center' }}>Stock</th>
                  <th style={{ textAlign: 'center' }}>Barcode</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {uomConversions.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ padding: '32px', textAlign: 'center', color: 'var(--clp-text-muted, #94a3b8)' }}>
                      No UOM mappings found for this item
                    </td>
                  </tr>
                ) : (
                  uomConversions.map((conv) => (
                    <tr key={conv.id}>
                      <td style={{ fontWeight: '600' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <Package size={13} color="var(--clp-text-secondary, #64748b)" />
                          <span>{getUOMName(conv.uom_id)}</span>
                          {getUOMShortName(conv.uom_id) && (
                            <span style={{ fontSize: '11.5px', color: 'var(--clp-text-muted, #94a3b8)', fontWeight: 400 }}>
                              ({getUOMShortName(conv.uom_id)})
                            </span>
                          )}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: '600' }}>{conv.conversion_factor}</td>
                      <td style={{ textAlign: 'center' }}>Level {conv.packaging_level}</td>
                      <td style={{ textAlign: 'center' }}>
                        {conv.is_default_purchase_uom ? <CheckCircle2 size={15} color="#16a34a" /> : <X size={15} color="#94a3b8" />}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {conv.is_default_sales_uom ? <CheckCircle2 size={15} color="#16a34a" /> : <X size={15} color="#94a3b8" />}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {conv.is_default_stock_uom ? <CheckCircle2 size={15} color="#16a34a" /> : <X size={15} color="#94a3b8" />}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {conv.barcode ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                            <Barcode size={13} />
                            <span>{conv.barcode}</span>
                          </span>
                        ) : '—'}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minWidth: '72px',
                          height: '24px',
                          padding: '0 8px',
                          borderRadius: '6px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          background: conv.is_active ? 'rgba(22, 163, 74, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                          color: conv.is_active ? '#16a34a' : '#dc2626'
                        }}>
                          {conv.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '4px' }}>
                          <button type="button" className="uom-map-action-btn" onClick={() => openEditModal(conv)} title="Edit">
                            <Edit3 size={13} />
                          </button>
                          <button type="button" className="uom-map-action-btn is-danger" onClick={() => handleDelete(conv.id)} title="Delete">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal matching clp-theme */}
      {showCreateModal && (
        <div className="wh-modal-overlay" style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', flexDirection: 'column', background: 'var(--clp-bg, #0b0e17)' }}>
          <div className="clp-page" style={{ height: '100vh', width: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <header className="clp-header">
              <div className="clp-header-left">
                <button
                  type="button"
                  className="uiverse-back-btn"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingConversion(null);
                  }}
                >
                  <div className="green-box">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                      <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                      <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                    </svg>
                  </div>
                  <span className="btn-label">Go Back</span>
                </button>
                <div className="clp-title-row">
                  <h1 className="clp-title">{editingConversion ? 'Edit UOM Mapping' : 'Add UOM Mapping'}</h1>
                  <span className="clp-status-pill">
                    <span className="clp-status-dot" />
                    {editingConversion ? 'Editing' : 'Not Saved'}
                  </span>
                </div>
              </div>
              <div className="clp-header-actions">
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingConversion(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="primary-btn-3d clp-save-btn-compact"
                  onClick={editingConversion ? handleUpdate : handleCreate}
                >
                  <span className="button-outer">
                    <span className="button-inner">
                      <span>
                        <Save size={13} strokeWidth={2.5} />
                        <span>{editingConversion ? 'Update Mapping' : 'Save Mapping'}</span>
                      </span>
                    </span>
                  </span>
                </button>
              </div>
            </header>

            <div className="clp-workspace">
              <div className="clp-container" style={{ maxWidth: '100%' }}>
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">{getDoctypeAlias('UOM Mapping')} Details</h2>
                        <p className="clp-section-desc">Configure unit conversion, packaging level, and defaults</p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      <div className="clp-form-group">
                        <label className="clp-label">
                          <span>UOM</span>
                          <span className="clp-required-star">*</span>
                        </label>
                        <select
                          className="clp-select"
                          value={formData.uom_id}
                          onChange={e => setFormData({ ...formData, uom_id: e.target.value })}
                        >
                          <option value="">Select UOM</option>
                          {allUOMs.map(uom => (
                            <option key={uom.id} value={uom.id}>{uom.uom_name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">
                          <span>Conversion Factor</span>
                          <span className="clp-required-star">*</span>
                        </label>
                        <input
                          type="number"
                          className="clp-input"
                          value={formData.conversion_factor}
                          onChange={e => setFormData({ ...formData, conversion_factor: e.target.value })}
                          step="0.01"
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Packaging Level</label>
                        <select
                          className="clp-select"
                          value={formData.packaging_level}
                          onChange={e => setFormData({ ...formData, packaging_level: parseInt(e.target.value) })}
                        >
                          <option value={0}>0 - Base Unit (Piece)</option>
                          <option value={1}>1 - Box</option>
                          <option value={2}>2 - Carton</option>
                          <option value={3}>3 - Pallet</option>
                          <option value={4}>4 - Container</option>
                        </select>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Barcode</label>
                        <input
                          type="text"
                          className="clp-input"
                          value={formData.barcode}
                          onChange={e => setFormData({ ...formData, barcode: e.target.value })}
                          placeholder="Enter barcode for this UOM"
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Weight per Unit</label>
                        <input
                          type="number"
                          className="clp-input"
                          value={formData.weight_per_unit}
                          onChange={e => setFormData({ ...formData, weight_per_unit: e.target.value })}
                          step="0.01"
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Volume per Unit</label>
                        <input
                          type="number"
                          className="clp-input"
                          value={formData.volume_per_unit}
                          onChange={e => setFormData({ ...formData, volume_per_unit: e.target.value })}
                          step="0.01"
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: '10px 14px', marginTop: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', minHeight: '36px', padding: '0 12px', border: '1px solid var(--clp-border, #e2e8f0)', borderRadius: '6px', background: 'var(--clp-input-bg, #ffffff)' }}>
                        <ToggleSwitch
                          id="map_purchase_uom"
                          name="is_default_purchase_uom"
                          checked={formData.is_default_purchase_uom}
                          onChange={e => setFormData({ ...formData, is_default_purchase_uom: e.target.checked })}
                          label="Purchase UOM"
                          labelClassName=""
                          labelStyle={{ fontSize: '12px', fontWeight: 500, color: 'var(--clp-text-primary, #1e293b)' }}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', minHeight: '36px', padding: '0 12px', border: '1px solid var(--clp-border, #e2e8f0)', borderRadius: '6px', background: 'var(--clp-input-bg, #ffffff)' }}>
                        <ToggleSwitch
                          id="map_sales_uom"
                          name="is_default_sales_uom"
                          checked={formData.is_default_sales_uom}
                          onChange={e => setFormData({ ...formData, is_default_sales_uom: e.target.checked })}
                          label="Sales UOM"
                          labelClassName=""
                          labelStyle={{ fontSize: '12px', fontWeight: 500, color: 'var(--clp-text-primary, #1e293b)' }}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', minHeight: '36px', padding: '0 12px', border: '1px solid var(--clp-border, #e2e8f0)', borderRadius: '6px', background: 'var(--clp-input-bg, #ffffff)' }}>
                        <ToggleSwitch
                          id="map_stock_uom"
                          name="is_default_stock_uom"
                          checked={formData.is_default_stock_uom}
                          onChange={e => setFormData({ ...formData, is_default_stock_uom: e.target.checked })}
                          label="Stock UOM"
                          labelClassName=""
                          labelStyle={{ fontSize: '12px', fontWeight: 500, color: 'var(--clp-text-primary, #1e293b)' }}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', minHeight: '36px', padding: '0 12px', border: '1px solid var(--clp-border, #e2e8f0)', borderRadius: '6px', background: 'var(--clp-input-bg, #ffffff)' }}>
                        <ToggleSwitch
                          id="map_is_active"
                          name="is_active"
                          checked={formData.is_active}
                          onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                          label="Active"
                          labelClassName=""
                          labelStyle={{ fontSize: '12px', fontWeight: 500, color: 'var(--clp-text-primary, #1e293b)' }}
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

