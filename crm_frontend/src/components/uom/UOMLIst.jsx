import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  Package,
  Scale,
  FlaskConical,
  Ruler,
  Clock,
  Tag,
  CheckCircle2,
  XCircle,
  Trash2 as TrashIcon,
  TrendingUp,
  AlertCircle,
  Layers,
  BarChart2,
  Box,
  RefreshCw,
  Filter,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import UOMModal from "./UOMModal";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

export default function UOMList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [uoms, setUoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUOM, setEditingUOM] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [filters, setFilters] = useState({
    is_active: true,
    uom_type: "",
    is_packaging_uom: false,
    is_weight_uom: false,
    is_volume_uom: false,
    search: ""
  });
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    packaging: 0,
    weight: 0,
    volume: 0
  });

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchUOMs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.is_active !== null) params.append('is_active', filters.is_active);
      if (filters.uom_type) params.append('uom_type', filters.uom_type);
      if (filters.is_packaging_uom) params.append('is_packaging_uom', 'true');
      if (filters.is_weight_uom) params.append('is_weight_uom', 'true');
      if (filters.is_volume_uom) params.append('is_volume_uom', 'true');
      if (filters.search) params.append('search', filters.search);

      const res = await fetch(`${API_BASE_URL}/uom/?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setUoms(data);
        calculateDashboardData(data);
      }
    } catch (err) {
      console.error("Error fetching UOMs:", err);
    } finally {
      setLoading(false);
    }
  };

const calculateDashboardData = async (uomData) => {
  const totalActive = uomData.filter(u => u.is_active).length;
  const totalUOMs = uomData.length;
  
  const typeCount = {};
  uomData.forEach(u => {
    const type = u.uom_type || 'Other';
    typeCount[type] = (typeCount[type] || 0) + 1;
  });
  
  let mostCommonType = 'None';
  let maxCount = 0;
  Object.entries(typeCount).forEach(([type, count]) => {
    if (count > maxCount) {
      maxCount = count;
      mostCommonType = type;
    }
  });

  const levelCount = {};
  uomData.forEach(u => {
    const level = u.packaging_level || 0;
    levelCount[level] = (levelCount[level] || 0) + 1;
  });

  // ── Fetch all conversion rules to check both directions ──
  const convRes = await fetch(`${API_BASE_URL}/uom/conversions/`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const allConversions = convRes.ok ? await convRes.json() : [];
  
  // Build a set of all UOM IDs that appear in any conversion (as either from or to)
  const uomIdsWithConversions = new Set();
  allConversions.forEach(conv => {
    uomIdsWithConversions.add(conv.from_uom_id);
    uomIdsWithConversions.add(conv.to_uom_id);
  });
  
  // Find UOMs that are NOT in any conversion at all
  const uomsWithoutConversions = uomData
    .filter(u => !uomIdsWithConversions.has(u.id))
    .map(u => u.uom_name);

  // Calculate total unique conversions (not just outgoing)
  const totalConversions = allConversions.length;

  setDashboardData({
    totalActive,
    totalUOMs,
    mostCommonType,
    mostUsedUOM: mostCommonType,
    maxUsage: maxCount,
    packagingLevelUsage: levelCount,
    uomsWithoutConversions: uomsWithoutConversions.slice(0, 5),
    totalConversions,
    totalUOMsWithConversions: uomIdsWithConversions.size
  });
};

  useEffect(() => {
    fetchUOMs();
  }, [filters]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete UOM "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/uom/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchUOMs();
        setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
      } else {
        const err = await res.json();
        alert(err.detail || "Cannot delete this UOM");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} UOM(s)?`)) return;
    setIsBulkDeleting(true);
    try {
      for (const id of selectedIds) {
        const res = await fetch(`${API_BASE_URL}/uom/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) {
          const err = await res.json();
          alert(`Failed to delete UOM ${id}: ${err.detail || 'Unknown error'}`);
        }
      }
      setSelectedIds([]);
      fetchUOMs();
    } catch (err) {
      console.error("Error during bulk delete:", err);
      alert("Error during bulk delete operation");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(uoms.map(u => u.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(selectedId => selectedId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleOpenCreate = () => {
    setEditingUOM(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (uom) => {
    setEditingUOM(uom);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUOM(null);
    setIsEditing(false);
    fetchUOMs();
  };

  const handleRowClick = (id, e) => {
    if (e.target.closest('input[type="checkbox"]') || e.target.closest('button')) {
      return;
    }
    navigate(`/uom/${id}`);
  };

  const getUOMTypeIcon = (type) => {
    switch(type?.toLowerCase()) {
      case 'packaging': return <Package size={16} />;
      case 'weight': return <Scale size={16} />;
      case 'volume': return <FlaskConical size={16} />;
      case 'length': return <Ruler size={16} />;
      case 'time': return <Clock size={16} />;
      default: return <Tag size={16} />;
    }
  };

  const getUOMTypeColor = (type) => {
    switch(type?.toLowerCase()) {
      case 'packaging': return 'bg-blue-50 text-blue-700';
      case 'weight': return 'bg-green-50 text-green-700';
      case 'volume': return 'bg-purple-50 text-purple-700';
      case 'length': return 'bg-yellow-50 text-yellow-700';
      case 'time': return 'bg-red-50 text-red-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw size={48} style={{ animation: 'spin 1s linear infinite', color: '#0e8a66' }} />
          <div style={{ marginTop: '16px', color: '#64748b', fontSize: '16px' }}>Loading UOMs...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f8fafc' }}>
            
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 16px;
            margin-bottom: 24px;
          }
          .stat-card {
            background: white;
            padding: 20px 24px;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            transition: all 0.2s;
          }
          .stat-card:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
            transform: translateY(-2px);
          }
          .stat-icon {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 8px;
          }
          .stat-label {
            font-size: 11px;
            color: #94a3b8;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .stat-value {
            font-size: 28px;
            font-weight: 700;
            color: #0f172a;
          }
          .stat-sub {
            font-size: 12px;
            color: #64748b;
            margin-top: 4px;
          }
          .filter-bar {
            background: white;
            padding: 16px 24px;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            margin-bottom: 24px;
          }
          .filter-row {
            display: flex;
            gap: 16px;
            flex-wrap: wrap;
            align-items: center;
          }
          .filter-input {
            flex: 1;
            min-width: 200px;
            padding: 10px 14px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            font-size: 14px;
            outline: none;
            transition: all 0.2s;
          }
          .filter-input:focus {
            border-color: #0e8a66;
            box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
          }
          .filter-select {
            padding: 10px 14px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            font-size: 14px;
            background: white;
            min-width: 140px;
            outline: none;
          }
          .filter-select:focus {
            border-color: #0e8a66;
            box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
          }
          .filter-checkbox {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 14px;
            color: #475569;
          }
          .table-container {
            background: white;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            overflow: hidden;
          }
          .table-scroll {
            overflow-x: auto;
          }
          .uom-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
          }
          .uom-table th {
            padding: 14px 20px;
            text-align: left;
            font-weight: 600;
            color: #475569;
            border-bottom: 1px solid #e2e8f0;
            background: #f8fafc;
          }
          .uom-table td {
            padding: 14px 20px;
            border-bottom: 1px solid #f1f5f9;
          }
          .uom-table tr:last-child td {
            border-bottom: none;
          }
          .uom-table tr:hover td {
            background: #f8fafc;
          }
          .action-btn {
            padding: 6px;
            border: none;
            background: transparent;
            cursor: pointer;
            color: #64748b;
            transition: all 0.2s;
          }
          .action-btn:hover {
            color: #0e8a66;
          }
          .bulk-delete-btn {
            padding: 10px 20px;
            background: #ef4444;
            color: white;
            border: none;
            border-radius: 10px;
            font-weight: 600;
            font-size: 14px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.2s;
          }
          .bulk-delete-btn:hover {
            background: #dc2626;
          }
          .bulk-delete-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }
          .create-btn {
            padding: 10px 20px;
            background: #0e8a66;
            color: white;
            border: none;
            border-radius: 10px;
            font-weight: 600;
            font-size: 14px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.2s;
          }
          .create-btn:hover {
            background: #0a6b50;
            transform: translateY(-1px);
          }
          .toggle-filters-btn {
            padding: 8px 16px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            background: white;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 13px;
            color: #64748b;
            transition: all 0.2s;
          }
          .toggle-filters-btn:hover {
            border-color: #0e8a66;
            color: #0e8a66;
          }
          @media (max-width: 768px) {
            .stats-grid {
              grid-template-columns: repeat(2, 1fr);
            }
            .filter-row {
              flex-direction: column;
              align-items: stretch;
            }
            .filter-input, .filter-select {
              min-width: 100%;
            }
          }
        `}</style>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px 0' }}>
              Unit of Measurement
            </h1>
            <p style={{ fontSize: '15px', color: '#64748b', margin: 0 }}>
              Manage measurement units, conversions, and packaging hierarchies
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            {selectedIds.length > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={isBulkDeleting}
                className="bulk-delete-btn"
              >
                <TrashIcon size={18} /> 
                {isBulkDeleting ? 'Deleting...' : `Delete ${selectedIds.length} Selected`}
              </button>
            )}
            <button
              onClick={handleOpenCreate}
              className="create-btn"
            >
              <Plus size={18} /> New UOM
            </button>
          </div>
        </div>

        {/* Dashboard Section */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <BarChart2 size={20} color="#0e8a66" />
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', margin: 0 }}>
              UOM Overview
            </h2>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#e0f2fe' }}>
                <Package size={20} color="#0284c7" />
              </div>
              <div className="stat-label">Active UOMs</div>
              <div className="stat-value">{dashboardData?.totalActive || 0}</div>
              <div className="stat-sub">of {dashboardData?.totalUOMs || 0} total</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#fef3c7' }}>
                <TrendingUp size={20} color="#d97706" />
              </div>
              <div className="stat-label">Most Used UOM</div>
              <div className="stat-value" style={{ fontSize: '20px' }}>{dashboardData?.mostUsedUOM || '—'}</div>
              <div className="stat-sub">{dashboardData?.maxUsage || 0} UOMs in this category</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#f0fdf4' }}>
                <Layers size={20} color="#16a34a" />
              </div>
              <div className="stat-label">Packaging Levels</div>
              <div className="stat-value" style={{ fontSize: '18px' }}>
                L0: {dashboardData?.packagingLevelUsage?.[0] || 0} · L1: {dashboardData?.packagingLevelUsage?.[1] || 0} · L2: {dashboardData?.packagingLevelUsage?.[2] || 0}
              </div>
              <div className="stat-sub">UOMs by packaging level</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#fee2e2' }}>
                <AlertCircle size={20} color="#dc2626" />
              </div>
              <div className="stat-label">Conversion Errors</div>
              <div className="stat-value">{dashboardData?.uomsWithoutConversions?.length || 0}</div>
              <div className="stat-sub">
                {dashboardData?.uomsWithoutConversions?.length > 0 
                  ? `Missing: ${dashboardData.uomsWithoutConversions.join(', ')}`
                  : 'All UOMs have conversions'}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#f3e8ff' }}>
                <BarChart2 size={20} color="#9333ea" />
              </div>
              <div className="stat-label">Usage Statistics</div>
              <div className="stat-value" style={{ fontSize: '18px' }}>
                {dashboardData?.totalUOMs || 0} total · {dashboardData?.totalConversions || 0} conversions
              </div>
              <div className="stat-sub">
                {dashboardData?.totalUOMs > 0 ? `${Math.round((dashboardData.totalConversions / dashboardData.totalUOMs) * 100)}% UOMs have conversions` : 'No UOMs with conversions'}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="filter-bar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showFilters ? '16px' : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={16} color="#64748b" />
              <span style={{ fontSize: '14px', fontWeight: '500', color: '#475569' }}>Filters</span>
            </div>
            <button 
              className="toggle-filters-btn"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
          {showFilters && (
            <div className="filter-row">
              <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search UOMs..."
                  value={filters.search}
                  onChange={e => setFilters({...filters, search: e.target.value})}
                  className="filter-input"
                  style={{ paddingLeft: '40px' }}
                />
              </div>

              <select
                value={filters.uom_type}
                onChange={e => setFilters({...filters, uom_type: e.target.value})}
                className="filter-select"
              >
                <option value="">All Types</option>
                <option value="Packaging">Packaging</option>
                <option value="Weight">Weight</option>
                <option value="Volume">Volume</option>
                <option value="Length">Length</option>
                <option value="Time">Time</option>
                <option value="Count">Count</option>
              </select>

              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={filters.is_packaging_uom}
                  onChange={e => setFilters({...filters, is_packaging_uom: e.target.checked})}
                /> Packaging
              </label>
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={filters.is_weight_uom}
                  onChange={e => setFilters({...filters, is_weight_uom: e.target.checked})}
                /> Weight
              </label>
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={filters.is_volume_uom}
                  onChange={e => setFilters({...filters, is_volume_uom: e.target.checked})}
                /> Volume
              </label>

              <button
                onClick={() => setFilters({...filters, is_active: !filters.is_active})}
                style={{
                  padding: '8px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  background: filters.is_active ? '#f0fdf4' : '#fef2f2',
                  color: filters.is_active ? '#16a34a' : '#dc2626',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                {filters.is_active ? 'Active' : 'Inactive'}
              </button>
            </div>
          )}
        </div>

        {/* UOM Table */}
        <div className="table-container">
          <div className="table-scroll">
            <table className="uom-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.length === uoms.length && uoms.length > 0}
                      onChange={handleSelectAll}
                      style={{ width: '18px', height: '18px', accentColor: '#0e8a66' }}
                    />
                  </th>
                  <th>UOM Name</th>
                  <th>Code</th>
                  <th>Type</th>
                  <th>Level</th>
                  <th>Precision</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {uoms.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                      <Package size={48} style={{ margin: '0 auto 16px', display: 'block', opacity: 0.3 }} />
                      <div style={{ fontSize: '16px', fontWeight: '500' }}>No UOMs found</div>
                      <div style={{ fontSize: '14px', marginTop: '4px' }}>Create your first UOM to get started.</div>
                    </td>
                  </tr>
                ) : (
                  paginateItems(uoms, __pgPage, __pgSize).map((uom) => (
                    <tr 
                      key={uom.id} 
                      onClick={(e) => handleRowClick(uom.id, e)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(uom.id)}
                          onChange={() => handleSelectOne(uom.id)}
                          onClick={(e) => e.stopPropagation()}
                          style={{ width: '18px', height: '18px', accentColor: '#0e8a66' }}
                        />
                      </td>
                      <td style={{ fontWeight: '500' }}>
                        {uom.uom_name}
                        {uom.uom_short_name && <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '8px' }}>({uom.uom_short_name})</span>}
                      </td>
                      <td>{uom.uom_code || '—'}</td>
                      <td>
                        <span className={getUOMTypeColor(uom.uom_type)} style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          {getUOMTypeIcon(uom.uom_type)}
                          {uom.uom_type || 'General'}
                        </span>
                      </td>
                      <td>Level {uom.packaging_level}</td>
                      <td>
                        {uom.decimal_precision} {uom.allow_fraction ? '(fraction allowed)' : '(whole numbers only)'}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500',
                          background: uom.is_active ? '#f0fdf4' : '#fef2f2',
                          color: uom.is_active ? '#16a34a' : '#dc2626',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          {uom.is_active ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                          {uom.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(uom);
                          }}
                          className="action-btn"
                          title="Edit"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(uom.id, uom.uom_name);
                          }}
                          className="action-btn"
                          title="Delete"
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
      <PaginationBar
        totalItems={(uoms || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
        </div>
      </div>

      <UOMModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialData={editingUOM}
        isEditing={isEditing}
        onSuccess={fetchUOMs}
      />
    </div>
  );
}
