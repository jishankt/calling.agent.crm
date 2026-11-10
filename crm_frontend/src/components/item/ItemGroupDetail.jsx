import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Building2,
  ChevronLeft,
  Edit3,
  Trash2,
  Globe,
  MapPin,
  Briefcase,
  Calendar,
  ShieldCheck,
  FileText,
  Printer,
  MoreVertical,
  Settings,
  Tag,
  CheckCircle2,
  XCircle,
  Folder,
  Layers,
  Package,
  Plus,
  AlertCircle,
  RefreshCw,
  Warehouse,
  CreditCard,
  Hash,
  DollarSign,
  CalendarDays
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ItemGroupCreate from "./ItemGroupCreate";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

export default function ItemGroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [parentName, setParentName] = useState("—");
  const [companies, setCompanies] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [taxTemplates, setTaxTemplates] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  // Customization & More menu states
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const itemGroupCustom = useDocTypeCustomization("Item Group");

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
      const formEl = document.querySelector(".scroll-area") || document.body;
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Item Group");
        const sections = Array.isArray(layout) ? layout : (layout?.sections || []);
        if (sections.length) {
          setDiscoveredSections(sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = itemGroupCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map(cf => {
      const val = group?.custom_fields?.[cf.fieldname];
      const displayVal = typeof val === 'boolean' ? (val ? 'Yes' : 'No') : (val !== undefined && val !== null && val !== '' ? String(val) : '—');
      return (
        <div key={cf.fieldname} className="data-item" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
          <div className="item-label">{itemGroupCustom?.getFieldLabel?.(cf.fieldname, cf.label || cf.fieldname) || cf.label || cf.fieldname}</div>
          <div className="item-value">{displayVal}</div>
        </div>
      );
    });
  };

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchGroup = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/items/groups/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        console.log("Group data:", data); 
        setGroup(data);
        
        // Fetch parent name
        if (data.parent_group_id) {
          const parentRes = await fetch(`${API_BASE_URL}/items/groups/${data.parent_group_id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (parentRes.ok) {
            const parentData = await parentRes.json();
            setParentName(parentData.name);
          }
        }

        // Fetch reference data for display names
        await Promise.all([
          fetchCompanies(),
          fetchPriceLists(),
          fetchTaxTemplates(),
          fetchTaxCategories()
        ]);
      }
    } catch (error) {
      console.error("Error fetching group:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompanies(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchPriceLists = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPriceLists(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchTaxTemplates = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTaxTemplates(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchTaxCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTaxCategories(data);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        setPermissionsLoaded(true);
        return;
      }
      
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        
        // For super_admin and Administrator, always show edit and delete buttons
        if (decoded.role === "super_admin" || decoded.role === "Administrator" || decoded.email === "admin@example.com") {
          setCanWrite(true);
          setCanDelete(true);
          setPermissionsLoaded(true);
          return;
        }
        
        // For other roles, check permissions from API
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          const perm = data.permissions?.find(p => p.doctype === "ItemGroup");
          setCanWrite(perm?.can_write || false);
          setCanDelete(perm?.can_delete || false);
        } else {
          setCanWrite(false);
          setCanDelete(false);
        }
      } catch (err) {
        console.error("Permission check failed:", err);
        setCanWrite(false);
        setCanDelete(false);
      } finally {
        setPermissionsLoaded(true);
      }
    };
    
    checkPermissions();
  }, []);

  useEffect(() => {
    if (id) {
      fetchGroup();
    }
  }, [id]);

  const handleUpdate = () => {
    fetchGroup();
    setIsEditModalOpen(false);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${group?.name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/items/groups/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/items/groups');
      } else {
        const err = await res.json();
        alert(err.detail || "Cannot delete this group");
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Helper to get display names
  const getCompanyName = (companyId) => {
    if (!companyId) return "—";
    const found = companies.find(c => c.id === companyId);
    return found?.company_name || companyId;
  };

  const getPriceListName = (priceListId) => {
    if (!priceListId) return "—";
    const found = priceLists.find(pl => pl.id === priceListId);
    return found?.price_list_name || priceListId;
  };

  const getTaxTemplateName = (templateId) => {
    if (!templateId) return "—";
    const found = taxTemplates.find(t => t.id === templateId);
    return found?.name || templateId;
  };

  const getTaxCategoryName = (categoryId) => {
    if (!categoryId) return "—";
    const found = taxCategories.find(tc => tc.id === categoryId);
    return found?.title || found?.tax_category_name || found?.name || categoryId;
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
    </div>
  );
  
  if (!group) return null;

  return (
    <div className="itemgroup-detail-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .itemgroup-detail-page {
          display: flex;
          height: 100vh;
          background: #f8f9fc;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }

        .sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          z-index: 10;
        }

        .sidebar-header {
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #f1f5f9;
        }

        .itemgroup-avatar {
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 10px 25px rgba(14, 138, 102, 0.2);
        }

        .itemgroup-avatar svg {
          width: 42px;
          height: 42px;
          stroke-width: 1.5;
        }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .topbar {
          height: 72px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          flex-shrink: 0;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .page-title {
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
        }

        .type-badge {
          background: #f1f5f9;
          color: #64748b;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .status-badge {
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .status-active {
          background: #f0fdf4;
          color: #16a34a;
        }

        .status-inactive {
          background: #fef2f2;
          color: #dc2626;
        }

        .topbar-right {
          display: flex;
          gap: 8px;
        }

        .icon-btn {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s;
        }

        .icon-btn:hover {
          border-color: #0e8a66;
          color: #0e8a66;
        }

        .edit-btn {
          padding: 0 24px;
          background: #0e8a66;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(14, 138, 102, 0.2);
        }

        .edit-btn:hover {
          background: #0a6b50;
        }

        .delete-btn {
          padding: 0 24px;
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .delete-btn:hover {
          background: #dc2626;
        }

        .scroll-area {
          flex: 1;
          overflow-y: auto;
          padding: 32px 40px;
          background: #f8fafc;
        }

        .info-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }

        .card-header {
          padding: 20px 24px;
          background: #fcfcfd;
          border-bottom: 1px solid #f1f5f9;
          font-size: 15px;
          font-weight: 700;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .card-body {
          padding: 24px;
        }

        .data-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        .data-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .data-item-full {
          grid-column: span 3;
        }

        .item-label {
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .item-value {
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
        }

        .table-container {
          overflow-x: auto;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .data-table th {
          text-align: left;
          padding: 12px 16px;
          background: #f8fafc;
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #e2e8f0;
        }

        .data-table td {
          padding: 12px 16px;
          border-bottom: 1px solid #f1f5f9;
          color: #1e293b;
        }

        .data-table tr:last-child td {
          border-bottom: none;
        }

        .empty-state {
          padding: 60px;
          text-align: center;
          color: #94a3b8;
          border: 1px dashed #e2e8f0;
          border-radius: 12px;
          background: #fafbfc;
        }

        .empty-state svg {
          margin: 0 auto 12px;
          display: block;
          opacity: 0.5;
        }

        .loading-screen {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          background: #f8fafc;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f1f5f9;
          border-top-color: #0e8a66;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }

        /* More Actions Dropdown Menu */
        .terr-dropdown-menu {
          background: #ffffff;
          border: 1px solid #e2e8f0;
        }
        .terr-dropdown-item {
          color: #0f172a;
          border-bottom: 1px solid #f1f5f9;
        }
        .terr-dropdown-item:hover {
          background: #f8fafc;
          color: #2563eb;
        }
        html[data-theme="dark"] .terr-dropdown-menu,
        [data-theme="dark"] .terr-dropdown-menu,
        .dark .terr-dropdown-menu {
          background: #151d27 !important;
          border-color: #263044 !important;
        }
        html[data-theme="dark"] .terr-dropdown-item,
        [data-theme="dark"] .terr-dropdown-item,
        .dark .terr-dropdown-item {
          color: #f8fafc !important;
          border-bottom-color: #1e2638 !important;
        }
        html[data-theme="dark"] .terr-dropdown-item:hover,
        [data-theme="dark"] .terr-dropdown-item:hover,
        .dark .terr-dropdown-item:hover {
          background: #1e293b !important;
          color: #38bdf8 !important;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1024px) {
          .data-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .data-item-full {
            grid-column: span 2;
          }
        }

        @media (max-width: 768px) {
          .data-grid {
            grid-template-columns: 1fr;
          }
          .data-item-full {
            grid-column: span 1;
          }
          .topbar {
            padding: 0 16px;
            flex-direction: column;
            height: auto;
            gap: 12px;
            padding: 16px;
          }
          .scroll-area {
            padding: 16px;
          }
          .sidebar {
            display: none;
          }
        }
      `}</style>

      <div className="sidebar">
        <div className="sidebar-header">
          <div className="itemgroup-avatar">
            <Folder size={42} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{group.name}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: 4 }}>ID: {id}</div>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => navigate('/items/groups')}>
              <ChevronLeft size={18} />
            </button>
            <span className="page-title">{group.name}</span>
            <span className={`type-badge ${group.is_group ? '' : 'status-active'}`}>
              {group.is_group ? 'Folder' : 'Leaf'}
            </span>
            <span className={`status-badge ${group.is_active ? 'status-active' : 'status-inactive'}`}>
              {group.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <div className="topbar-right">
            <button className="icon-btn"><Printer size={18} /></button>
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                className="icon-btn"
                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                title="More options"
              >
                <MoreVertical size={18} />
              </button>
              {isMoreMenuOpen && (
                <div
                  className="terr-dropdown-menu"
                  style={{
                    position: "absolute",
                    top: "100%",
                    right: 0,
                    marginTop: "6px",
                    borderRadius: "8px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.18)",
                    zIndex: 1000,
                    minWidth: "160px",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    className="terr-dropdown-item"
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      background: "transparent",
                      border: "none",
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      handleOpenCustomize();
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </button>
                </div>
              )}
            </div>

            {permissionsLoaded && canDelete && (
              <button className="delete-btn" onClick={handleDelete}>
                <Trash2 size={18} /> Delete
              </button>
            )}

            {permissionsLoaded && canWrite && (
              <button className="edit-btn" onClick={() => setIsEditModalOpen(true)}>
                <Edit3 size={18} /> Edit
              </button>
            )}
          </div>
        </div>

        <div className="scroll-area">
          {/* Basic Information - 3 columns like form */}
          <div className="info-card" data-section="general_settings">
            <div className="card-header">
              <Folder size={18} color="#0e8a66" />
              {itemGroupCustom?.getSectionLabel?.("general_settings", "General Information") || "General Information"}
            </div>
            <div className="card-body">
              <div className="data-grid">
                {!itemGroupCustom?.isFieldHidden?.("name") && (
                  <div className="data-item" data-fieldname="name" data-fieldtype="Data" data-original-label="Item Group Name">
                    <div className="item-label">{itemGroupCustom?.getFieldLabel?.("name", "Item Group Name") || "Item Group Name"}</div>
                    <div className="item-value">{group.name}</div>
                  </div>
                )}
                {!itemGroupCustom?.isFieldHidden?.("parent_group_id") && (
                  <div className="data-item" data-fieldname="parent_group_id" data-fieldtype="Link" data-original-label="Parent Item Group">
                    <div className="item-label">{itemGroupCustom?.getFieldLabel?.("parent_group_id", "Parent Item Group") || "Parent Item Group"}</div>
                    <div className="item-value">{parentName || 'None (Root Level)'}</div>
                  </div>
                )}
                {!itemGroupCustom?.isFieldHidden?.("is_group") && (
                  <div className="data-item" data-fieldname="is_group" data-fieldtype="Check" data-original-label="Is Group">
                    <div className="item-label">{itemGroupCustom?.getFieldLabel?.("is_group", "Is Group") || "Is Group"}</div>
                    <div className="item-value">
                      {group.is_group ? (
                        <span className="status-badge status-active">Yes</span>
                      ) : (
                        <span className="status-badge status-inactive">No</span>
                      )}
                    </div>
                  </div>
                )}
                {!itemGroupCustom?.isFieldHidden?.("is_active") && (
                  <div className="data-item" data-fieldname="is_active" data-fieldtype="Check" data-original-label="Status">
                    <div className="item-label">{itemGroupCustom?.getFieldLabel?.("is_active", "Status") || "Status"}</div>
                    <div className="item-value">
                      <span className={`status-badge ${group.is_active ? 'status-active' : 'status-inactive'}`}>
                        {group.is_active ? 'Enabled (Active)' : 'Disabled (Inactive)'}
                      </span>
                    </div>
                  </div>
                )}
                {!itemGroupCustom?.isFieldHidden?.("description") && (
                  <div className="data-item-full" data-fieldname="description" data-fieldtype="Text" data-original-label="Description">
                    <div className="item-label">{itemGroupCustom?.getFieldLabel?.("description", "Description") || "Description"}</div>
                    <div className="item-value">{group.description || 'No description'}</div>
                  </div>
                )}
                {/* Custom fields in general_settings */}
                {renderCustomFieldsForSection("general_settings")}
              </div>
            </div>
          </div>

          {/* Defaults Table - matching form structure */}
          {!itemGroupCustom?.isFieldHidden?.("defaults") && (
            <div className="info-card" data-section="defaults">
              <div className="card-header">
                <Building2 size={18} color="#0e8a66" />
                {itemGroupCustom?.getSectionLabel?.("defaults", "Defaults") || "Defaults"}
              </div>
              <div className="card-body">
                {group.defaults?.length > 0 ? (
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Company</th>
                          <th>Default Warehouse</th>
                          <th>Default Price List</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.defaults.map((defaultRow, index) => (
                          <tr key={index}>
                            <td style={{ width: '40px', color: '#9b98b8' }}>{index + 1}</td>
                            <td>{getCompanyName(defaultRow.company_id)}</td>
                            <td>{defaultRow.warehouse_id || '—'}</td>
                            <td>{getPriceListName(defaultRow.price_list_id)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <Building2 size={40} />
                    No defaults configured
                  </div>
                )}
                {renderCustomFieldsForSection("defaults")}
              </div>
            </div>
          )}

          {/* Item Tax Table - matching form structure */}
          {!itemGroupCustom?.isFieldHidden?.("taxes") && (
            <div className="info-card" data-section="taxes">
              <div className="card-header">
                <Tag size={18} color="#0e8a66" />
                {itemGroupCustom?.getSectionLabel?.("taxes", "Item Tax") || "Item Tax"}
              </div>
              <div className="card-body">
                {group.taxes?.length > 0 ? (
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Item Tax Template</th>
                          <th>Tax Category</th>
                          <th>Valid From</th>
                          <th>Min Net Rate</th>
                          <th>Max Net Rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.taxes.map((taxRow, index) => (
                          <tr key={index}>
                            <td style={{ width: '40px', color: '#9b98b8' }}>{index + 1}</td>
                            <td>{getTaxTemplateName(taxRow.item_tax_template_id)}</td>
                            <td>{getTaxCategoryName(taxRow.tax_category)}</td>
                            <td>{taxRow.valid_from || '—'}</td>
                            <td>{taxRow.min_net_rate || '—'}</td>
                            <td>{taxRow.max_net_rate || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <Tag size={40} />
                    No tax configurations
                  </div>
                )}
                {renderCustomFieldsForSection("taxes")}
              </div>
            </div>
          )}

          {/* Dynamic Custom Sections */}
          {itemGroupCustom?.getCustomSections?.()?.map((sec) => (
            <div key={sec.key || sec.name} className="info-card" data-section={sec.key || sec.name} data-custom-section="true">
              <div className="card-header">
                <Folder size={18} color="#0e8a66" />
                {sec.label || sec.title || sec.name}
              </div>
              <div className="card-body">
                <div className="data-grid">
                  {sec.fields?.map((cf) => {
                    const val = group?.custom_fields?.[cf.fieldname];
                    const displayVal = typeof val === 'boolean' ? (val ? 'Yes' : 'No') : (val !== undefined && val !== null && val !== '' ? String(val) : '—');
                    return (
                      <div key={cf.fieldname} className="data-item" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                        <div className="item-label">{itemGroupCustom?.getFieldLabel?.(cf.fieldname, cf.label || cf.fieldname) || cf.label || cf.fieldname}</div>
                        <div className="item-value">{displayVal}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && permissionsLoaded && canWrite && (
        <ItemGroupCreate
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={handleUpdate}
          initialData={group}
          isEditing={true}
        />
      )}

      {/* Customize Form Modal */}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          onSave={() => {
            setShowCustomizeModal(false);
            itemGroupCustom?.refetch();
            fetchGroup();
          }}
          docType="Item Group"
          initialSections={discoveredSections}
          defaultSections={discoveredSections}
        />
      )}
    </div>
  );
}


