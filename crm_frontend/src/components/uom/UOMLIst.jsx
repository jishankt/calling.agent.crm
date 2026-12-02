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
      case 'packaging': return <Package size={12} />;
      case 'weight': return <Scale size={12} />;
      case 'volume': return <FlaskConical size={12} />;
      case 'length': return <Ruler size={12} />;
      case 'time': return <Clock size={12} />;
      default: return <Tag size={12} />;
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
      <div className="app-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <style>{`
          .app-container { display: flex; height: 100%; min-height: 100%; background: #0b0e17; color: #f8fafc; font-family: 'Inter', sans-serif; }
          html[data-theme="light"] .app-container, [data-theme="light"] .app-container { background: #f8fafc !important; color: #0f172a !important; }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', color: '#2563eb' }} />
          <div style={{ marginTop: '12px', color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Loading UOMs...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .app-container {
          display: flex;
          height: 100%;
          min-height: 100%;
          background: #0b0e17;
          color: #f8fafc;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          background: #0b0e17;
          padding: 20px 24px;
          gap: 14px;
          min-width: 0;
          height: 100%;
          box-sizing: border-box;
        }
        .page-action-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          background: transparent;
          padding: 0;
          min-height: 48px;
          flex-shrink: 0;
        }
        .header-titles { display: flex; flex-direction: column; gap: 2px; }
        .page-title {
          font-family: 'Sora', sans-serif;
          font-size: 26px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.02em;
          margin: 0;
        }
        .page-subtitle { font-size: 13px; color: #94a3b8; font-weight: 500; margin: 0; }
        .action-group { display: flex; gap: 8px; align-items: center; }
        .icon-btn {
          width: 30px;
          height: 30px;
          background: #151b2b;
          border: 1px solid #263044;
          cursor: pointer;
          color: #94a3b8;
          padding: 0;
          border-radius: 8px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          flex-shrink: 0;
        }
        .icon-btn:hover { background: #1e293b; color: #ffffff; border-color: #3b4d6e; }
        .icon-btn svg { width: 14px; height: 14px; }
        .btn-primary-pill {
          height: 30px;
          background: #ef4444;
          color: white;
          padding: 0 12px;
          border-radius: 9999px;
          border: none;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          box-shadow: 0 10px 20px -5px rgba(239, 68, 68, 0.4);
          transition: all 0.2s;
          white-space: nowrap;
        }
        .btn-primary-pill:hover { filter: brightness(1.08); transform: translateY(-1px); }
        .btn-primary-pill:disabled { opacity: 0.6; cursor: not-allowed; }
        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          position: relative;
          border-radius: 100em;
          background-color: rgba(0, 0, 0, 0.75);
          box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }
        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          transition: box-shadow 300ms ease;
          box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0.01em 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
        }
        .primary-btn-3d:hover .button-outer { box-shadow: none; }
        .primary-btn-3d .button-inner {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 0 13px !important;
          height: 30px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          background-image: linear-gradient(135deg, #1e293b, #0f172a);
          border: 1px solid rgba(255, 255, 255, 0.15);
          transition: all 250ms ease;
        }
        .primary-btn-3d .button-inner span {
          font-family: "Inter", sans-serif;
          letter-spacing: -0.02em;
          font-weight: 700;
          font-size: 12px !important;
          color: #ffffff;
          display: flex;
          align-items: center;
          gap: 5px !important;
          white-space: nowrap !important;
          transition: transform 250ms ease;
        }
        .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
          flex-shrink: 0;
        }
        .stat-card {
          background: #131827;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid #1e2638;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .stat-card:hover { border-color: #3b4d6e; transform: translateY(-1px); }
        .stat-icon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .stat-label { font-size: 10.5px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
        .stat-value { font-size: 16px; font-weight: 700; color: #f8fafc; line-height: 1.2; margin-top: 2px; }
        .stat-sub { font-size: 11px; color: #64748b; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .filter-bar {
          background: #151d27;
          border: 1px solid #1e2638;
          border-radius: 12px;
          padding: 8px 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          min-height: 50px;
          flex-shrink: 0;
        }
        .filter-group-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 1; min-width: 0; }
        .filter-group-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
        .filter-input, .status-select {
          height: 36px;
          border: 1px solid #263044;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 500;
          font-family: inherit;
          background: #0b0e17;
          color: #f8fafc;
          outline: none;
          transition: all 0.2s;
          box-sizing: border-box;
          padding: 0 12px;
        }
        .filter-input.search-field { width: 240px; padding-left: 34px !important; }
        .filter-input::placeholder { color: #64748b; }
        .filter-input:focus, .status-select:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2); }
        .status-select {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
          background-size: 14px;
          appearance: none;
          padding-right: 28px;
          min-width: 130px;
          cursor: pointer;
        }
        .filter-pill-check {
          height: 36px;
          padding: 0 12px;
          border: 1px solid #263044;
          border-radius: 8px;
          background: #0b0e17;
          color: #cbd5e1;
          font-size: 12px;
          font-weight: 500;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          user-select: none;
          box-sizing: border-box;
        }

        .table-wrapper { flex: 1; min-height: 300px; display: flex; flex-direction: column; }
        .table-card {
          background: #131827;
          border: 1px solid #1e2638;
          border-radius: 14px;
          box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .table-scroll-container { overflow: auto; flex: 1; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
        .data-table thead { background: #151b2b; border-bottom: 1px solid #1e2638; position: sticky; top: 0; z-index: 2; }
        .data-table th {
          padding: 11px 14px;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #94a3b8;
          border-bottom: 1px solid #1e2638;
          white-space: nowrap;
        }
        .data-table tbody tr { border-bottom: 1px solid #1e2638; transition: background 0.15s; cursor: pointer; }
        .data-table tbody tr:last-child { border-bottom: none; }
        .data-table tbody tr:hover { background: #171e30; }
        .data-table tbody tr.selected-row { background: #1b1428; border-left: 3px solid #2563eb; }
        .data-table td { padding: 10px 14px; color: #e2e8f0; vertical-align: middle; }
        .row-checkbox { width: 15px; height: 15px; accent-color: #2563eb; cursor: pointer; }
        .terr-name-cell { display: flex; align-items: center; gap: 10px; }
        .terr-avatar {
          width: 30px; height: 30px; border-radius: 8px;
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border: 1px solid #334155; color: #60a5fa;
          font-size: 11px; font-weight: 700;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .terr-info-text { display: flex; flex-direction: column; min-width: 0; }
        .terr-name { font-size: 13px; font-weight: 600; color: #f8fafc; }
        .terr-sub { font-size: 11px; color: #94a3b8; }
        .data-table .series-badge,
        .data-table .unit-badge,
        .data-table .status-badge {
          min-width: 96px;
          height: 26px;
          padding: 0 10px;
          border-radius: 6px;
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 600;
          line-height: 1;
          text-transform: none;
          letter-spacing: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          box-sizing: border-box;
          white-space: nowrap;
        }
        .data-table .series-badge {
          background: #1e293b; color: #93c5fd; border: 1px solid #334155;
        }
        .data-table .unit-badge {
          background: #1e293b; color: #cbd5e1; border: 1px solid #334155;
        }
        .status-active { background: rgba(22, 163, 74, 0.15); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.35); }
        .status-inactive { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.35); }
        .edit-btn, .delete-btn {
          width: 28px; height: 28px; border-radius: 7px; border: 1px solid #263044;
          background: #151b2b; color: #94a3b8; cursor: pointer;
          display: inline-flex; align-items: center; justify-content: center; transition: all 0.15s;
        }
        .edit-btn:hover { color: #60a5fa; border-color: #2563eb; background: #1e293b; }
        .delete-btn:hover { color: #f87171; border-color: #ef4444; background: #1e293b; }

        /* Light Theme Overrides matching TerritoryListPage */
        html[data-theme="light"] .app-container, [data-theme="light"] .app-container,
        html[data-theme="light"] .main-content, [data-theme="light"] .main-content { background: #f8fafc !important; color: #0f172a !important; }
        html[data-theme="light"] .page-title, [data-theme="light"] .page-title { color: #0f172a !important; }
        html[data-theme="light"] .page-subtitle, [data-theme="light"] .page-subtitle { color: #64748b !important; }
        html[data-theme="light"] .icon-btn, [data-theme="light"] .icon-btn {
          background: #ffffff !important; border-color: #cbd5e1 !important; color: #334155 !important;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
        }
        html[data-theme="light"] .icon-btn:hover, [data-theme="light"] .icon-btn:hover {
          background: #f8fafc !important; border-color: #2563eb !important; color: #2563eb !important;
        }
        html[data-theme="light"] .stat-card, [data-theme="light"] .stat-card {
          background: #ffffff !important; border-color: #e2e8f0 !important;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03) !important;
        }
        html[data-theme="light"] .stat-value, [data-theme="light"] .stat-value { color: #0f172a !important; }
        html[data-theme="light"] .filter-bar, [data-theme="light"] .filter-bar {
          background: #ffffff !important; border: 1px solid #e2e8f0 !important;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03) !important;
        }
        html[data-theme="light"] .filter-input, [data-theme="light"] .filter-input,
        html[data-theme="light"] .status-select, [data-theme="light"] .status-select,
        html[data-theme="light"] .filter-pill-check, [data-theme="light"] .filter-pill-check {
          background-color: #ffffff !important; border: 1px solid #cbd5e1 !important; color: #0f172a !important;
        }
        html[data-theme="light"] .table-card, [data-theme="light"] .table-card {
          background: #ffffff !important; border: 1px solid #e2e8f0 !important;
          box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03) !important;
        }
        html[data-theme="light"] .data-table thead, [data-theme="light"] .data-table thead,
        html[data-theme="light"] .data-table th, [data-theme="light"] .data-table th {
          background: #f1f5f9 !important; color: #475569 !important; border-bottom: 1px solid #e2e8f0 !important;
        }
        html[data-theme="light"] .data-table tbody tr, [data-theme="light"] .data-table tbody tr {
          background: #ffffff !important; border-bottom: 1px solid #f1f5f9 !important;
        }
        html[data-theme="light"] .data-table tbody tr:hover, [data-theme="light"] .data-table tbody tr:hover { background: #f8fafc !important; }
        html[data-theme="light"] .data-table tbody tr.selected-row, [data-theme="light"] .data-table tbody tr.selected-row {
          background: #eff6ff !important; border-left: 3px solid #2563eb !important;
        }
        html[data-theme="light"] .data-table td, [data-theme="light"] .data-table td { color: #1e293b !important; }
        html[data-theme="light"] .terr-name, [data-theme="light"] .terr-name { color: #0f172a !important; font-weight: 700 !important; }
        html[data-theme="light"] .terr-avatar, [data-theme="light"] .terr-avatar {
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%) !important;
          color: #2563eb !important; border: 1px solid #bfdbfe !important;
        }
        html[data-theme="light"] .series-badge, [data-theme="light"] .series-badge {
          background: #f1f5f9 !important; color: #0369a1 !important; border: 1px solid #e2e8f0 !important;
        }
        html[data-theme="light"] .unit-badge, [data-theme="light"] .unit-badge {
          background: #f1f5f9 !important; color: #475569 !important; border: 1px solid #e2e8f0 !important;
        }
        html[data-theme="light"] .status-active, [data-theme="light"] .status-active {
          background: #dcfce7 !important; color: #15803d !important; border: 1px solid #bbf7d0 !important;
        }
        html[data-theme="light"] .status-inactive, [data-theme="light"] .status-inactive {
          background: #fee2e2 !important; color: #b91c1c !important; border: 1px solid #fecaca !important;
        }
        html[data-theme="light"] .edit-btn, [data-theme="light"] .edit-btn,
        html[data-theme="light"] .delete-btn, [data-theme="light"] .delete-btn {
          background: #ffffff !important; border-color: #e2e8f0 !important; color: #64748b !important;
        }
        html[data-theme="light"] .edit-btn:hover, [data-theme="light"] .edit-btn:hover {
          border-color: #2563eb !important; color: #2563eb !important; background: #eff6ff !important;
        }
        html[data-theme="light"] .delete-btn:hover, [data-theme="light"] .delete-btn:hover {
          border-color: #ef4444 !important; color: #dc2626 !important; background: #fef2f2 !important;
        }
        @media (max-width: 1100px) {
          .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
      `}</style>

      <div className="app-container">
        <div className="main-content">
          {/* Page Action Bar */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">Unit of Measurement</h1>
              <span className="page-subtitle">
                Manage measurement units, conversions, and packaging hierarchies
              </span>
            </div>

            <div className="action-group">
              <button className="icon-btn" onClick={fetchUOMs} title="Refresh">
                <RefreshCw size={14} />
              </button>

              {selectedIds.length > 0 && (
                <button
                  onClick={handleBulkDelete}
                  disabled={isBulkDeleting}
                  className="btn-primary-pill"
                >
                  <TrashIcon size={13} />
                  {isBulkDeleting ? 'Deleting...' : `Delete (${selectedIds.length})`}
                </button>
              )}

              <button type="button" className="primary-btn-3d" onClick={handleOpenCreate}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={13} strokeWidth={2.5} /> Add UOM
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', color: '#94a3b8', pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="Search UOMs..."
                  value={filters.search}
                  onChange={e => setFilters({ ...filters, search: e.target.value })}
                  className="filter-input search-field"
                  style={{ paddingLeft: '32px' }}
                />
              </div>

              <select
                value={filters.uom_type}
                onChange={e => setFilters({ ...filters, uom_type: e.target.value })}
                className="status-select"
              >
                <option value="">All Types</option>
                <option value="Packaging">Packaging</option>
                <option value="Weight">Weight</option>
                <option value="Volume">Volume</option>
                <option value="Length">Length</option>
                <option value="Time">Time</option>
                <option value="Count">Count</option>
              </select>

              <label className="filter-pill-check">
                <input
                  type="checkbox"
                  checked={filters.is_packaging_uom}
                  onChange={e => setFilters({ ...filters, is_packaging_uom: e.target.checked })}
                /> Packaging
              </label>
              <label className="filter-pill-check">
                <input
                  type="checkbox"
                  checked={filters.is_weight_uom}
                  onChange={e => setFilters({ ...filters, is_weight_uom: e.target.checked })}
                /> Weight
              </label>
              <label className="filter-pill-check">
                <input
                  type="checkbox"
                  checked={filters.is_volume_uom}
                  onChange={e => setFilters({ ...filters, is_volume_uom: e.target.checked })}
                /> Volume
              </label>
            </div>

            <div className="filter-group-right">
              <select
                className="status-select"
                value={filters.is_active ? "active" : "inactive"}
                onChange={e => setFilters({ ...filters, is_active: e.target.value === "active" })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* UOM Table */}
          <div className="table-wrapper">
            <div className="table-card">
              <div className="table-scroll-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '44px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          className="row-checkbox"
                          checked={selectedIds.length === uoms.length && uoms.length > 0}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th>UOM Name</th>
                      <th>Code</th>
                      <th>Type</th>
                      <th>Level</th>
                      <th>Precision</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th style={{ width: '90px', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uoms.length === 0 ? (
                      <tr>
                        <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                          <Package size={36} style={{ margin: '0 auto 10px', display: 'block', opacity: 0.35 }} />
                          <div style={{ fontSize: '14px', fontWeight: '600' }}>No UOMs found</div>
                          <div style={{ fontSize: '12px', marginTop: '4px' }}>Create your first UOM to get started.</div>
                        </td>
                      </tr>
                    ) : (
                      paginateItems(uoms, __pgPage, __pgSize).map((uom) => {
                        const isSelected = selectedIds.includes(uom.id);
                        return (
                          <tr
                            key={uom.id}
                            className={isSelected ? "selected-row" : ""}
                            onClick={(e) => handleRowClick(uom.id, e)}
                          >
                            <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={isSelected}
                                onChange={() => handleSelectOne(uom.id)}
                              />
                            </td>
                            <td>
                              <div className="terr-info-text">
                                <span className="terr-name">{uom.uom_name}</span>
                              </div>
                            </td>
                            <td>
                              <span className="series-badge">{uom.uom_code || '—'}</span>
                            </td>
                            <td>
                              <span className="unit-badge">
                                {getUOMTypeIcon(uom.uom_type)}
                                {uom.uom_type || 'General'}
                              </span>
                            </td>
                            <td>
                              <span className="unit-badge">Level {uom.packaging_level}</span>
                            </td>
                            <td>
                              {uom.decimal_precision} {uom.allow_fraction ? '(fraction allowed)' : '(whole numbers only)'}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={`status-badge ${uom.is_active ? 'status-active' : 'status-inactive'}`}>
                                {uom.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <div style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(uom)}
                                  className="edit-btn"
                                  title="Edit"
                                >
                                  <Edit3 size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(uom.id, uom.uom_name)}
                                  className="delete-btn"
                                  title="Delete"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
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
        </div>

        <UOMModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          initialData={editingUOM}
          isEditing={isEditing}
          onSuccess={fetchUOMs}
        />
      </div>
    </>
  );
}
