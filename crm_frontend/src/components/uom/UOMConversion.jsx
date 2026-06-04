import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  RefreshCw,
  ArrowRight,
  Package,
  Scale,
  Search,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import Sidebar from "../Sidebar";

export default function UOMConversion() {
  const navigate = useNavigate();
  const [conversions, setConversions] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingConversion, setEditingConversion] = useState(null);
  const [formData, setFormData] = useState({
    from_uom_id: "",
    to_uom_id: "",
    conversion_factor: 1,
    is_active: true
  });
  const [searchTerm, setSearchTerm] = useState("");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const convRes = await fetch(`${API_BASE_URL}/uom/conversions/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (convRes.ok) {
        const convData = await convRes.json();
        setConversions(convData);
      }

      const uomRes = await fetch(`${API_BASE_URL}/uom/?is_active=true`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (uomRes.ok) {
        const uomData = await uomRes.json();
        setUoms(uomData);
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
  }, []);

  const handleCreate = async () => {
    if (!formData.from_uom_id || !formData.to_uom_id) {
      setError("Please select both From and To UOMs");
      return;
    }
    if (formData.conversion_factor <= 0) {
      setError("Conversion factor must be greater than zero");
      return;
    }
    if (formData.from_uom_id === formData.to_uom_id) {
      setError("From and To UOM cannot be the same");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/uom/conversions/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowCreateModal(false);
        setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
        fetchData();
      } else {
        const err = await res.json();
        setError(err.detail || "Failed to create conversion");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    }
  };

  const handleUpdate = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/uom/conversions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ conversion_factor: formData.conversion_factor, is_active: formData.is_active })
      });
      if (res.ok) {
        setEditingConversion(null);
        setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this conversion rule?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/uom/conversions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getUOMName = (id) => {
    const uom = uoms.find(u => u.id === id);
    return uom ? uom.uom_name : id;
  };

  const filteredConversions = conversions.filter(conv => {
    const search = searchTerm.toLowerCase();
    const fromName = getUOMName(conv.from_uom_id).toLowerCase();
    const toName = getUOMName(conv.to_uom_id).toLowerCase();
    return fromName.includes(search) || toName.includes(search);
  });

  // Open edit modal when clicking a row
  const handleRowClick = (conv) => {
    setEditingConversion(conv.id);
    setFormData({
      from_uom_id: conv.from_uom_id,
      to_uom_id: conv.to_uom_id,
      conversion_factor: conv.conversion_factor,
      is_active: conv.is_active
    });
    setShowCreateModal(true);
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
        <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
        <div>Loading conversions...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f8fafc', overflow: 'hidden' }}>
      <Sidebar currentModule="uom" />
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <div style={{
          height: 72,
          background: 'white',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 32px',
          flexShrink: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            
            <div>
              <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                UOM Conversions
              </h1>
              <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
                Manage global conversion rules between units of measurement
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setShowCreateModal(true);
              setEditingConversion(null);
              setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
            }}
            style={{
              padding: '10px 20px',
              background: '#0e8a66',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontWeight: '600',
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(14, 138, 102, 0.2)'
            }}
          >
            <Plus size={18} /> New Conversion
          </button>
        </div>

        {/* Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px' }}>
          {/* Stats Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
            <div style={{ background: 'white', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>Total Conversions</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a' }}>{conversions.length}</div>
            </div>
            <div style={{ background: 'white', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>Active</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#16a34a' }}>{conversions.filter(c => c.is_active).length}</div>
            </div>
            <div style={{ background: 'white', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>UOMs</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a' }}>{uoms.length}</div>
            </div>
          </div>

          {error && (
            <div style={{
              background: '#fef2f2',
              color: '#991b1b',
              padding: '12px 16px',
              borderRadius: '10px',
              marginBottom: '24px',
              border: '1px solid #fecaca',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <div style={{ marginBottom: '24px' }}>
            <div style={{ position: 'relative', maxWidth: '400px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search conversions..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 10px 10px 40px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Conversions Table with Clickable Rows */}
          <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>From</th>
                    <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>→</th>
                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>To</th>
                    <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Factor</th>
                    <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Status</th>
                    <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: '600', color: '#475569' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredConversions.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                        <div style={{ fontSize: '16px', fontWeight: '500', marginBottom: '8px' }}>No conversion rules found</div>
                        <div style={{ fontSize: '14px', color: '#94a3b8' }}>Create your first conversion rule to get started.</div>
                      </td>
                    </tr>
                  ) : (
                    filteredConversions.map((conv, index) => (
                      <tr 
                        key={conv.id} 
                        style={{ 
                          borderBottom: '1px solid #f1f5f9',
                          cursor: 'pointer',
                          transition: 'background 0.15s'
                        }}
                        onClick={() => handleRowClick(conv)}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                      >
                        <td style={{ padding: '14px 20px', fontWeight: '500', color: '#0f172a' }}>
                          {conv.from_uom_name || getUOMName(conv.from_uom_id)}
                        </td>
                        <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                          <ArrowRight size={16} color="#94a3b8" />
                        </td>
                        <td style={{ padding: '14px 20px', fontWeight: '500', color: '#0f172a' }}>
                          {getUOMName(conv.to_uom_id)}
                        </td>
                        <td style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#0f172a' }}>
                          {conv.conversion_factor}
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
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(conv.id);
                            }}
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
        </div>
      </div>

      {/* Full-Width Modal */}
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
                <ArrowRight size={18} color="white" />
              </div>
              <div>
                <h2 style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: 18,
                  fontWeight: 600,
                  color: '#1c1b2e',
                  margin: 0
                }}>
                  {editingConversion ? 'Edit Conversion' : 'New Conversion'}
                </h2>
                <p style={{ fontSize: '12px', color: '#9b98b8', margin: '4px 0 0' }}>
                  {editingConversion ? 'Modify existing conversion rule' : 'Create a new conversion rule between UOMs'}
                </p>
              </div>
            </div>
            <button 
              onClick={() => {
                setShowCreateModal(false);
                setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
                setEditingConversion(null);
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
                }}>
                  Conversion Details
                </div>
              </div>
              <div style={{ padding: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      From UOM <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <select
                      value={formData.from_uom_id}
                      onChange={e => setFormData({ ...formData, from_uom_id: e.target.value })}
                      style={{
                        height: 46,
                        padding: '0 18px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 15,
                        fontFamily: "'DM Sans', sans-serif",
                        color: '#1e293b',
                        background: '#fff',
                        outline: 'none',
                        width: '100%'
                      }}
                    >
                      <option value="">Select UOM</option>
                      {uoms.map(uom => (
                        <option key={uom.id} value={uom.id}>{uom.uom_name}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      To UOM <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <select
                      value={formData.to_uom_id}
                      onChange={e => setFormData({ ...formData, to_uom_id: e.target.value })}
                      style={{
                        height: 46,
                        padding: '0 18px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 15,
                        fontFamily: "'DM Sans', sans-serif",
                        color: '#1e293b',
                        background: '#fff',
                        outline: 'none',
                        width: '100%'
                      }}
                    >
                      <option value="">Select UOM</option>
                      {uoms.map(uom => (
                        <option key={uom.id} value={uom.id}>{uom.uom_name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: 20 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Conversion Factor <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.conversion_factor}
                      onChange={e => setFormData({ ...formData, conversion_factor: parseFloat(e.target.value) || 1 })}
                      style={{
                        height: 46,
                        padding: '0 18px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 15,
                        fontFamily: "'DM Sans', sans-serif",
                        color: '#1e293b',
                        background: '#fff',
                        outline: 'none',
                        width: '100%'
                      }}
                    />
                    <div style={{ fontSize: '12px', color: '#9b98b8', marginTop: '4px' }}>
                      How many "To" units make 1 "From" unit
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 20 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', padding: '6px 0' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                      style={{ width: 18, height: 18, accentColor: '#099268', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#2d2a44' }}>Active</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div style={{
            padding: '16px 40px',
            borderTop: '1px solid #e2e8f0',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            flexShrink: 0
          }}>
            <button
              onClick={() => {
                setShowCreateModal(false);
                setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
                setEditingConversion(null);
              }}
              style={{
                height: 46,
                padding: '0 32px',
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                background: '#fff',
                border: '1.5px solid #e2e8f0',
                color: '#475569',
                fontFamily: "'DM Sans', sans-serif"
              }}
            >
              Cancel
            </button>
            <button
              onClick={editingConversion ? () => handleUpdate(editingConversion) : handleCreate}
              style={{
                height: 46,
                padding: '0 32px',
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                background: '#099268',
                color: '#fff',
                fontFamily: "'Sora', sans-serif",
                border: 'none',
                boxShadow: '0 4px 12px rgba(9, 146, 104, 0.25)'
              }}
            >
              {editingConversion ? 'Update' : 'Create'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}