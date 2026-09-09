import { getDoctypeAlias } from "../../utils/doctypeAliases";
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

export default function ItemUOMConversion() {
  const { itemId } = useParams();
  const navigate = useNavigate();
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

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch item details
      const itemRes = await fetch(`${API_BASE_URL}/items/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (itemRes.ok) {
        const itemData = await itemRes.json();
        setItem(itemData);
      }

      // Fetch item UOM conversions
      const convRes = await fetch(`${API_BASE_URL}/uom/items/${itemId}/uoms`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (convRes.ok) {
        const convData = await convRes.json();
        setUomConversions(convData);
      }

      // Fetch all active UOMs
      const uomRes = await fetch(`${API_BASE_URL}/uom/?is_active=true`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (uomRes.ok) {
        const uomData = await uomRes.json();
        setAllUOMs(uomData);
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
  }, [itemId]);

  const handleCreate = async () => {
    if (!formData.uom_id) {
      setError("Please select a UOM");
      return;
    }
    if (formData.conversion_factor <= 0) {
      setError("Conversion factor must be greater than zero");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/uom/items/${itemId}/uoms`, {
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
    if (!editingConversion) return;
    try {
      const res = await fetch(`${API_BASE_URL}/uom/items/${itemId}/uoms/${editingConversion}`, {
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
    if (!window.confirm("Are you sure you want to delete this UOM mapping?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/uom/items/${itemId}/uoms/${id}`, {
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
      {/* Header with Add Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: 0 }}>
          UOM Mappings for {item?.item_name || itemId}
        </h3>
        <button
          onClick={() => {
            setShowCreateModal(true);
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
          }}
          style={{
            padding: '8px 16px',
            background: '#0e8a66',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Plus size={16} /> Add UOM Mapping
        </button>
      </div>

      {/* Success/Error Messages */}
      {error && (
        <div style={{
          background: '#fef2f2',
          color: '#991b1b',
          padding: '12px 16px',
          borderRadius: '10px',
          marginBottom: '16px',
          border: '1px solid #fecaca'
        }}>
          <AlertCircle size={16} style={{ marginRight: '8px', display: 'inline' }} />
          {error}
        </div>
      )}
      {success && (
        <div style={{
          background: '#f0fdf4',
          color: '#166534',
          padding: '12px 16px',
          borderRadius: '10px',
          marginBottom: '16px',
          border: '1px solid #bbf7d0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={16} />
          {success}
        </div>
      )}

      {/* Mappings Table */}
      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>UOM</th>
                <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Factor</th>
                <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Level</th>
                <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Purchase</th>
                <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Sales</th>
                <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Stock</th>
                <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Barcode</th>
                <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Status</th>
                <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: '600', color: '#475569' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {uomConversions.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                    No UOM mappings found for this item
                  </td>
                </tr>
              ) : (
                uomConversions.map((conv, index) => (
                  <tr key={conv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 20px', fontWeight: '500', color: '#0f172a' }}>
                      <Package size={14} style={{ display: 'inline', marginRight: '6px' }} />
                      {getUOMName(conv.uom_id)}
                      <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '6px' }}>
                        ({getUOMShortName(conv.uom_id)})
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#0f172a' }}>
                      {conv.conversion_factor}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center', color: '#475569' }}>
                      Level {conv.packaging_level}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      {conv.is_default_purchase_uom ? (
                        <CheckCircle2 size={16} color="#16a34a" />
                      ) : (
                        <X size={16} color="#94a3b8" />
                      )}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      {conv.is_default_sales_uom ? (
                        <CheckCircle2 size={16} color="#16a34a" />
                      ) : (
                        <X size={16} color="#94a3b8" />
                      )}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      {conv.is_default_stock_uom ? (
                        <CheckCircle2 size={16} color="#16a34a" />
                      ) : (
                        <X size={16} color="#94a3b8" />
                      )}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      {conv.barcode ? (
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <Barcode size={14} />
                          <span style={{ fontSize: '12px' }}>{conv.barcode}</span>
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '500',
                        background: conv.is_active ? '#f0fdf4' : '#fef2f2',
                        color: conv.is_active ? '#16a34a' : '#dc2626',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        {conv.is_active ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        {conv.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <button
                        onClick={() => openEditModal(conv)}
                        style={{ padding: '6px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(conv.id)}
                        style={{ padding: '6px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full-Screen Full-Width Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: '#f5f4fb',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1000,
          padding: 0
        }}>
          {/* Modal Header */}
          <div style={{
            padding: '20px 40px',
            borderBottom: '1px solid #e4e2f0',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #0e8a66, #0a6b50)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Package size={18} color="white" />
              </div>
              <div>
                <h2 style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 18,
                  fontWeight: 600,
                  color: '#1c1b2e',
                  margin: 0
                }}>
                  {editingConversion ? 'Edit UOM Mapping' : 'Add UOM Mapping'}
                </h2>
                <p style={{ fontSize: '12px', color: '#9b98b8', margin: '4px 0 0' }}>
                  {editingConversion ? 'Modify existing UOM mapping' : 'Add a new UOM mapping for this item'}
                </p>
              </div>
            </div>
            <button 
              onClick={() => {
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
              }}
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: '#f5f4fb',
                border: '1px solid #e4e2f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: 20,
                color: '#7a788e'
              }}
            >
              ×
            </button>
          </div>

          {/* Modal Body - Full Width */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '32px 40px',
            background: '#f5f4fb'
          }}>
            <div style={{
              background: '#fff',
              border: '1px solid #e4e2f0',
              borderRadius: 16,
              overflow: 'hidden',
              width: '100%'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '16px 24px',
                borderBottom: '1px solid #f0eef8',
                background: '#fefefe'
              }}>
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: '#0e8a66',
                  color: '#fff',
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  1
                </div>
                <div style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#1c1b2e',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}> {getDoctypeAlias('UOM Mapping')} Details </div>
              </div>
              <div style={{ padding: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {/* UOM Selection */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '4px' }}>
                      UOM <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <select
                      value={formData.uom_id}
                      onChange={e => setFormData({ ...formData, uom_id: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        background: 'white',
                        outline: 'none',
                        height: '46px'
                      }}
                    >
                      <option value="">Select UOM</option>
                      {allUOMs.map(uom => (
                        <option key={uom.id} value={uom.id}>{uom.uom_name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Conversion Factor */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '4px' }}>
                      Conversion Factor <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.conversion_factor}
                      onChange={e => setFormData({ ...formData, conversion_factor: e.target.value })}
                      step="0.01"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                        height: '46px'
                      }}
                    />
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                      How many stock UOM units = 1 of this UOM
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                  {/* Packaging Level */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '4px' }}>
                      Packaging Level
                    </label>
                    <select
                      value={formData.packaging_level}
                      onChange={e => setFormData({ ...formData, packaging_level: parseInt(e.target.value) })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        background: 'white',
                        outline: 'none',
                        height: '46px'
                      }}
                    >
                      <option value={0}>0 - Base Unit (Piece)</option>
                      <option value={1}>1 - Box</option>
                      <option value={2}>2 - Carton</option>
                      <option value={3}>3 - Pallet</option>
                      <option value={4}>4 - Container</option>
                    </select>
                  </div>

                  {/* Barcode */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '4px' }}>
                      Barcode
                    </label>
                    <input
                      type="text"
                      value={formData.barcode}
                      onChange={e => setFormData({ ...formData, barcode: e.target.value })}
                      placeholder="Enter barcode for this UOM"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                        height: '46px'
                      }}
                    />
                  </div>
                </div>

                {/* Default Flags */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_default_purchase_uom}
                      onChange={e => setFormData({ ...formData, is_default_purchase_uom: e.target.checked })}
                      style={{ width: '18px', height: '18px', accentColor: '#0e8a66' }}
                    /> Purchase UOM
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_default_sales_uom}
                      onChange={e => setFormData({ ...formData, is_default_sales_uom: e.target.checked })}
                      style={{ width: '18px', height: '18px', accentColor: '#0e8a66' }}
                    /> Sales UOM
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_default_stock_uom}
                      onChange={e => setFormData({ ...formData, is_default_stock_uom: e.target.checked })}
                      style={{ width: '18px', height: '18px', accentColor: '#0e8a66' }}
                    /> Stock UOM
                  </label>
                </div>

                {/* Physical Properties */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '4px' }}>
                      Weight per Unit
                    </label>
                    <input
                      type="number"
                      value={formData.weight_per_unit}
                      onChange={e => setFormData({ ...formData, weight_per_unit: e.target.value })}
                      step="0.01"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                        height: '46px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '4px' }}>
                      Volume per Unit
                    </label>
                    <input
                      type="number"
                      value={formData.volume_per_unit}
                      onChange={e => setFormData({ ...formData, volume_per_unit: e.target.value })}
                      step="0.01"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                        height: '46px'
                      }}
                    />
                  </div>
                </div>

                {/* Active Status */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569', marginTop: '16px' }}>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: '#0e8a66' }}
                  /> Active
                </label>

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => {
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
                    }}
                    style={{
                      padding: '10px 24px',
                      background: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      color: '#64748b',
                      fontWeight: '500'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={editingConversion ? handleUpdate : handleCreate}
                    style={{
                      padding: '10px 24px',
                      background: '#0e8a66',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '14px'
                    }}
                  >
                    {editingConversion ? 'Update' : 'Add'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

