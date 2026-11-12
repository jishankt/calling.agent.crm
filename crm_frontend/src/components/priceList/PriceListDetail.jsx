import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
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
  Tag,
  CheckCircle2,
  XCircle,
  X,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PriceListModal from "./PriceListModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

export default function PriceListDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [priceList, setPriceList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [countries, setCountries] = useState([]);
  const [parentName, setParentName] = useState("—");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  // Customization
  const priceListCustom = useDocTypeCustomization("Price List", {
    entityType: "Price List",
    entityId: id,
  });
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const actionMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const layout = discoverFormLayoutFromDOM();
      if (layout && layout.length > 0) {
        setDiscoveredSections(layout);
      }
    } catch (e) {
      console.warn("Could not discover layout from DOM:", e);
    }
    setActionMenuOpen(false);
    setShowCustomizeModal(true);
  };

  const [activeHistoryDropdownIndex, setActiveHistoryDropdownIndex] = useState(null);
  const [historyDropdownPos, setHistoryDropdownPos] = useState({ top: 0, left: 0, width: 350 });
  const historyInputRefs = useRef({});
  const [rowViewingIndex, setRowViewingIndex] = useState(null);
  const [editingItemData, setEditingItemData] = useState(null);
  const [isSavingRow, setIsSavingRow] = useState(false);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchPriceList = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPriceList(data);

        // Fetch parent name
        if (data.parent_price_list_id) {
          const parentRes = await fetch(`${API_BASE_URL}/price-lists/${data.parent_price_list_id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (parentRes.ok) {
            const parentData = await parentRes.json();
            setParentName(parentData.price_list_name);
          }
        }

        // Fetch countries
        const countriesRes = await fetch(`${API_BASE_URL}/countries`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (countriesRes.ok) {
          const countriesData = await countriesRes.json();
          setCountries(countriesData);
        }
      }
    } catch (error) {
      console.error("Error fetching price list:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "PriceList");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

  useEffect(() => {
    fetchPriceList();
  }, [id]);

  const handleUpdate = () => {
    fetchPriceList();
    priceListCustom?.refetch();
    setIsEditModalOpen(false);
  };

  const handleRowItemChange = (field, value) => {
    if (!editingItemData) return;
    let item = { ...editingItemData };
    item[field] = value;

    // Auto-calculations
    const basePrice = parseFloat(item.price);
    const proposedPct = parseFloat(item.proposed_percentage);

    if (!isNaN(basePrice) && !isNaN(proposedPct)) {
      const actual = basePrice + (basePrice * (proposedPct / 100));
      item.actual_price = actual.toFixed(2);
    }

    const suggested = parseFloat(item.suggested_price);
    if (!isNaN(basePrice) && !isNaN(suggested) && suggested !== 0) {
      const margin = ((suggested - basePrice) / suggested) * 100;
      item.margin = margin.toFixed(2) + "% Margin";
    }

    setEditingItemData(item);
  };

  const handleSaveRowItem = async () => {
    if (rowViewingIndex === null || !editingItemData) return;
    setIsSavingRow(true);
    try {
      const updatedItems = [...priceList.items];

      // Add history entry if price changed
      const oldPrice = parseFloat(updatedItems[rowViewingIndex].price) || 0;
      const newPrice = parseFloat(editingItemData.price) || 0;
      let historyStr = editingItemData.price_history || "";
      if (oldPrice !== newPrice) {
        const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
        const newHistoryLine = `[${dateStr}] Changed from ${oldPrice.toFixed(2)} to ${newPrice.toFixed(2)}`;
        historyStr = historyStr ? `${newHistoryLine}\n${historyStr}` : newHistoryLine;
        editingItemData.price_history = historyStr;
      }

      updatedItems[rowViewingIndex] = editingItemData;
      const payload = { ...priceList, items: updatedItems };

      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        await fetchPriceList();
        setRowViewingIndex(null);
        setEditingItemData(null);
      } else {
        alert("Failed to update item details.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while updating.");
    } finally {
      setIsSavingRow(false);
    }
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = priceListCustom?.getCustomFieldsForSection?.(sectionKey) || [];
    if (!fields.length) return null;
    const customVals = priceList?.custom_fields || {};
    return fields.map((field) => {
      const fieldVal = customVals[field.fieldname];
      let displayVal = "—";
      if (fieldVal !== undefined && fieldVal !== null && fieldVal !== "") {
        if (field.fieldtype === "Check") {
          displayVal = fieldVal ? "Yes" : "No";
        } else {
          displayVal = String(fieldVal);
        }
      }
      return (
        <div className="data-item" key={field.fieldname}>
          <div className="item-label">{field.label || field.fieldname}</div>
          <div className="item-value">{displayVal}</div>
        </div>
      );
    });
  };

  const renderCustomSection = (section) => {
    if (!section || section.is_visible === false) return null;
    const fields = section.fields || [];
    const customVals = priceList?.custom_fields || {};
    return (
      <div className="info-card" key={section.name || section.id} data-section={section.name}>
        <div className="card-header">
          <Tag size={18} color="#0e8a66" />
          {section.label || section.title || section.name}
        </div>
        <div className="card-body">
          <div className="data-grid">
            {fields.map((field) => {
              const fieldVal = customVals[field.fieldname];
              let displayVal = "—";
              if (fieldVal !== undefined && fieldVal !== null && fieldVal !== "") {
                if (field.fieldtype === "Check") {
                  displayVal = fieldVal ? "Yes" : "No";
                } else {
                  displayVal = String(fieldVal);
                }
              }
              return (
                <div className="data-item" key={field.fieldname}>
                  <div className="item-label">{field.label || field.fieldname}</div>
                  <div className="item-value">{displayVal}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this price list?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/price-lists');
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
    </div>
  );

  if (!priceList) return null;

  return (
    <div className="price-list-detail-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .price-list-detail-page {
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

        .price-list-avatar {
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

        .price-list-avatar svg {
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

        .abbr-badge {
          background: #f1f5f9;
          color: #64748b;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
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
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        .data-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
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

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .status-active {
          background: #f0fdf4;
          color: #16a34a;
        }

        .status-inactive {
          background: #fef2f2;
          color: #dc2626;
        }

        .country-tag {
          display: inline-flex;
          align-items: center;
          padding: 4px 12px;
          background: #f1f5f9;
          border-radius: 6px;
          font-size: 13px;
          color: #1e293b;
          border: 1px solid #e2e8f0;
          margin: 4px;
        }

        .country-tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }

        .loading-screen {
          padding: 40px;
          text-align: center;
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

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .data-grid {
            grid-template-columns: 1fr;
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
          <div className="price-list-avatar">
            <Tag size={42} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{priceList.price_list_name}</div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => navigate('/price-lists')}>
              <ChevronLeft size={18} />
            </button>
            <span className="page-title">{priceList.price_list_name}</span>
            <span className="abbr-badge">{priceList.currency}</span>
          </div>
          <div className="topbar-right">
            <button className="icon-btn"><Printer size={18} /></button>
            <div style={{ position: "relative" }} ref={actionMenuRef}>
              <button
                className="icon-btn"
                onClick={() => setActionMenuOpen(!actionMenuOpen)}
                title="More Actions"
              >
                <MoreVertical size={18} />
              </button>
              {actionMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 6px)",
                    right: 0,
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
                    zIndex: 1000,
                    minWidth: "180px",
                    padding: "4px"
                  }}
                >
                  <button
                    onClick={handleOpenCustomize}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px 12px",
                      border: "none",
                      background: "none",
                      color: "#334155",
                      fontSize: "13px",
                      fontWeight: 500,
                      borderRadius: "6px",
                      cursor: "pointer",
                      textAlign: "left"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f1f5f9"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    <Settings size={15} color="#0e8a66" />
                    Customize Form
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
          {/* Basic Information */}
          {priceListCustom?.isSectionVisible("details") !== false && (
          <div className="info-card" data-section="details">
            <div className="card-header">
              <Building2 size={18} color="#0e8a66" />
              {priceListCustom?.getSectionLabel("details", "Basic Information")}
            </div>
            <div className="card-body">
              <div className="data-grid">
                {!priceListCustom?.isFieldHidden("price_list_name") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("price_list_name", "Price List Name")}</div>
                  <div className="item-value">{priceList.price_list_name}</div>
                </div>
                )}
                {!priceListCustom?.isFieldHidden("parent_price_list_id") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("parent_price_list_id", "Parent Price List")}</div>
                  <div className="item-value">{parentName || 'None (Root Level)'}</div>
                </div>
                )}
                {!priceListCustom?.isFieldHidden("currency") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("currency", "Currency")}</div>
                  <div className="item-value">{priceList.currency}</div>
                </div>
                )}
                {!priceListCustom?.isFieldHidden("description") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("description", "Description")}</div>
                  <div className="item-value">{priceList.description || 'No description'}</div>
                </div>
                )}
                {renderCustomFieldsForSection("details")}
              </div>
            </div>
          </div>
          )}

          {/* Settings */}
          {priceListCustom?.isSectionVisible("settings") !== false && (
          <div className="info-card" data-section="settings">
            <div className="card-header">
              <ShieldCheck size={18} color="#0e8a66" />
              {priceListCustom?.getSectionLabel("settings", "Settings")}
            </div>
            <div className="card-body">
              <div className="data-grid">
                {!priceListCustom?.isFieldHidden("enabled") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("enabled", "Status")}</div>
                  <div className="item-value">
                    <span className={`status-badge ${priceList.enabled ? 'status-active' : 'status-inactive'}`}>
                      {priceList.enabled ? (
                        <><CheckCircle2 size={14} /> Active</>
                      ) : (
                        <><XCircle size={14} /> Inactive</>
                      )}
                    </span>
                  </div>
                </div>
                )}
                {!priceListCustom?.isFieldHidden("is_default") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("is_default", "Default")}</div>
                  <div className="item-value">{priceList.is_default ? 'Yes' : 'No'}</div>
                </div>
                )}
                {!priceListCustom?.isFieldHidden("buying") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("buying", "Buying")}</div>
                  <div className="item-value">{priceList.buying ? 'Yes' : 'No'}</div>
                </div>
                )}
                {!priceListCustom?.isFieldHidden("selling") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("selling", "Selling")}</div>
                  <div className="item-value">{priceList.selling ? 'Yes' : 'No'}</div>
                </div>
                )}
                {!priceListCustom?.isFieldHidden("price_not_uom_dependent") && (
                <div className="data-item">
                  <div className="item-label">{priceListCustom?.getFieldLabel("price_not_uom_dependent", "Price Not UOM Dependent")}</div>
                  <div className="item-value">{priceList.price_not_uom_dependent ? 'Yes' : 'No'}</div>
                </div>
                )}
                <div className="data-item">
                  <div className="item-label">Created</div>
                  <div className="item-value">{new Date(priceList.created_at).toLocaleDateString()}</div>
                </div>
                {renderCustomFieldsForSection("settings")}
              </div>
            </div>
          </div>
          )}

          {/* Applicable for Countries */}
          {priceListCustom?.isSectionVisible("applicable_countries") !== false && (
          <div className="info-card" data-section="applicable_countries">
            <div className="card-header">
              <Globe size={18} color="#0e8a66" />
              {priceListCustom?.getSectionLabel("applicable_countries", "Applicable for Countries")}
            </div>
            <div className="card-body">
              <div style={{ marginBottom: '12px', fontSize: '13px', color: '#64748b' }}>
                Countries where this price list is applicable.
              </div>
              {priceList.applicable_for_countries?.length === 0 ? (
                <div style={{
                  padding: '40px',
                  textAlign: 'center',
                  color: '#94a3b8',
                  border: '1px dashed #e2e8f0',
                  borderRadius: '12px'
                }}>
                  <Globe size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                  No countries selected
                </div>
              ) : (
                <div className="country-tags-container">
                  {priceList.applicable_for_countries?.map(countryId => {
                    const country = countries.find(c => c.id === countryId);
                    return (
                      <span key={countryId} className="country-tag">
                        {country?.country_name || countryId}
                      </span>
                    );
                  })}
                </div>
              )}
              <div className="data-grid" style={{ marginTop: '12px' }}>
                {renderCustomFieldsForSection("applicable_countries")}
              </div>
            </div>
          </div>
          )}

          {/* Items Table */}
          {priceListCustom?.isSectionVisible("items") !== false && (
          <div className="info-card" data-section="items">
            <div className="card-header">
              <Tag size={18} color="#0e8a66" />
              {priceListCustom?.getSectionLabel("items", "Price List Items")}
            </div>
            <div className="card-body" style={{ padding: '24px', overflowX: 'auto' }}>
              <style>{`
                .pl-input {
                    width: 100%;
                    height: 34px !important;
                    padding: 0 12px !important;
                    border: 1px solid #cbd5e1 !important;
                    border-radius: 6px;
                    font-size: 13px;
                    color: #334155;
                    background-color: #ffffff;
                    outline: none;
                    box-sizing: border-box;
                    transition: border-color 0.2s, box-shadow 0.2s;
                }
                .pl-input[readonly] {
                    background-color: #f8fafc !important;
                    color: #64748b !important;
                    cursor: not-allowed;
                    border: 1px solid #e2e8f0 !important;
                }
                .pl-items-table {
                    border-collapse: separate;
                    border-spacing: 12px 8px;
                }
                .pl-items-table th {
                    background: #f8fafc;
                    padding: 12px 16px;
                    text-align: left;
                    font-size: 11px;
                    font-weight: 700;
                    color: #475569;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    border-radius: 6px;
                }
              `}</style>
              {priceList.items && priceList.items.length > 0 ? (
                <table className="pl-items-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Price</th>
                      <th>Proposed %</th>
                      <th>Actual Price</th>
                      <th>Suggested Price</th>
                      <th>Margin %</th>
                      <th>Price History</th>
                      <th style={{ width: '60px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {priceList.items.map((item, index) => (
                      <tr key={index}>
                        <td>
                          <input type="text" className="pl-input" value={item.item || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.price || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.proposed_percentage || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.actual_price || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.suggested_price || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.margin || ""} readOnly />
                        </td>
                        <td style={{ minWidth: '200px' }}>
                          <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'flex-start' }}>
                            <textarea
                              className="pl-input"
                              value={item.price_history || ""}
                              readOnly
                              style={{ height: '34px', width: '100%', padding: '4px 8px', resize: 'none', fontSize: '12px' }}
                            />
                          </div>
                        </td>
                        <td style={{ textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center', height: '100%', paddingTop: '10px' }}>
                          <button
                            className="country-action-btn edit"
                            onClick={() => {
                              setRowViewingIndex(index);
                              setEditingItemData({ ...priceList.items[index] });
                            }}
                            title="Edit {getDoctypeAlias('Item')} Details"
                            style={{ color: '#0ea5e9', border: 'none', background: 'none', cursor: 'pointer' }}
                          >
                            <Edit3 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{
                  padding: '40px',
                  textAlign: 'center',
                  color: '#94a3b8',
                  border: '1px dashed #e2e8f0',
                  borderRadius: '12px'
                }}>
                  <Tag size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                  No items in this price list
                </div>
              )}
              <div className="data-grid" style={{ marginTop: '12px' }}>
                {renderCustomFieldsForSection("items")}
              </div>
            </div>
          </div>
          )}

          {/* Custom Sections */}
          {priceListCustom?.getCustomSections?.()?.map(renderCustomSection)}
        </div>
      </div>
      {/* Edit Modal */}
      {isEditModalOpen && permissionsLoaded && canWrite && (
        <PriceListModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdate}
          initialData={priceList}
          isEditing={true}
        />
      )}

      {/* Row View Sub-Modal */}
      {rowViewingIndex !== null && editingItemData && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.5)', zIndex: 1000000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', borderRadius: '12px', width: '90%', maxWidth: '500px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#0f172a' }}> {getDoctypeAlias('Edit Item')} Details </h3>
              <button onClick={() => { setRowViewingIndex(null); setEditingItemData(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }} disabled={isSavingRow}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '24px', overflowY: 'auto', maxHeight: '70vh', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Item</label>
                <input type="text" className="pl-input" value={editingItemData.item || ''} readOnly style={{ background: '#f8fafc', color: '#64748b' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Price</label>
                  <input type="number" className="pl-input" value={editingItemData.price || ''} onChange={(e) => handleRowItemChange('price', e.target.value)} disabled={isSavingRow} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Proposed %</label>
                  <input type="number" className="pl-input" value={editingItemData.proposed_percentage || ''} onChange={(e) => handleRowItemChange('proposed_percentage', e.target.value)} disabled={isSavingRow} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Actual Price</label>
                  <input type="number" className="pl-input" value={editingItemData.actual_price || ''} onChange={(e) => handleRowItemChange('actual_price', e.target.value)} disabled={isSavingRow} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Suggested Price</label>
                  <input type="number" className="pl-input" value={editingItemData.suggested_price || ''} onChange={(e) => handleRowItemChange('suggested_price', e.target.value)} disabled={isSavingRow} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Margin %</label>
                  <input type="text" className="pl-input" value={editingItemData.margin || ''} readOnly style={{ background: '#f8fafc', color: '#64748b' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Price History</label>
                <div
                  className="pl-input"
                  style={{
                    background: '#f8fafc',
                    color: '#64748b',
                    height: 'auto',
                    minHeight: '100px',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    lineHeight: '1.5',
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word',
                    cursor: 'default'
                  }}
                >
                  {editingItemData.price_history || 'No history available.'}
                </div>
              </div>
            </div>
            <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => { setRowViewingIndex(null); setEditingItemData(null); }} style={{ padding: '8px 16px', background: 'none', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', color: '#475569' }} disabled={isSavingRow}>
                Cancel
              </button>
              <button onClick={handleSaveRowItem} style={{ padding: '8px 16px', background: '#099268', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', color: '#fff' }} disabled={isSavingRow}>
                {isSavingRow ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Customize Form Modal */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        onSave={() => {
          setShowCustomizeModal(false);
          priceListCustom?.refetch();
        }}
        docType="Price List"
        initialSections={discoveredSections}
        defaultSections={discoveredSections}
      />
    </div>
  );
};




