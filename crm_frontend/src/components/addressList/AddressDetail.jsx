import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  ChevronLeft,
  Edit3,
  Trash2,
  Home,
  Building2,
  Phone,
  Mail,
  Globe,
  Calendar,
  Link as LinkIcon,
  CheckCircle2,
  XCircle,
  Printer,
  MoreVertical,
  Tag,
  Briefcase,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import AddressModal from "./AddressModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";

export default function AddressDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const actionMenuRef = useRef(null);

  const addressCustom = useDocTypeCustomization("Address", {
    entityType: "Address",
    entityId: id,
    form: address,
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchAddress = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/addresses/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAddress(data);
      }
    } catch (err) {
      console.error(err);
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
        const perm = data.permissions?.find(p => p.doctype === "Address");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
    fetchAddress();
  }, [id]);

  const handleUpdate = () => {
    fetchAddress();
    setIsEditModalOpen(false);
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/addresses/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/addresses');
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

  if (!address) return null;

  return (
    <div className="address-detail-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .address-detail-page {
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

        .address-avatar {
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

        .address-avatar svg {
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

        .flag-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          margin-right: 8px;
          margin-bottom: 8px;
        }

        .flag-billing {
          background: #dbeafe;
          color: #2563eb;
        }

        .flag-shipping {
          background: #fef3c7;
          color: #d97706;
        }

        .flag-company {
          background: #f3e8ff;
          color: #9333ea;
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
          <div className="address-avatar">
            <MapPin size={42} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{address.address_title || 'Address'}</div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => {
              if (window.history.state && window.history.state.idx > 0) {
                navigate(-1);
              } else {
                navigate('/addresses');
              }
            }}>
              <ChevronLeft size={18} />
            </button>
            <span className="page-title">{address.address_title || 'Address'}</span>
            <span className="type-badge">{address.address_type}</span>
          </div>
          <div className="topbar-right">
            <button className="icon-btn"><Printer size={18} /></button>
            <div ref={actionMenuRef} style={{ position: "relative" }}>
              <button
                className="icon-btn"
                onClick={() => setActionMenuOpen(prev => !prev)}
                title="More Options"
              >
                <MoreVertical size={18} />
              </button>
              {actionMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "100%",
                    marginTop: "4px",
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                    zIndex: 50,
                    minWidth: "160px",
                    overflow: "hidden"
                  }}
                >
                  <button
                    type="button"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      width: "100%",
                      padding: "10px 14px",
                      border: "none",
                      background: "none",
                      fontSize: "13px",
                      color: "#1e293b",
                      cursor: "pointer",
                      textAlign: "left"
                    }}
                    onClick={() => {
                      setActionMenuOpen(false);
                      setShowCustomizeModal(true);
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}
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
          {/* Address Details & Contact Information (Basic Information) */}
          {!addressCustom?.isSectionHidden("basic_information") && (
            <>
              <div className="info-card">
                <div className="card-header">
                  <Home size={18} color="#0e8a66" /> {addressCustom?.getSectionLabel("basic_information", `${getDoctypeAlias('Address')} Details`)}
                </div>
                <div className="card-body">
                  <div className="data-grid">
                    {!addressCustom?.isFieldHidden("address_title") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("address_title", "Address Title")}</div>
                        <div className="item-value">{address.address_title || '—'}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("address_type") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("address_type", "Address Type")}</div>
                        <div className="item-value">{address.address_type}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("address_line1") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("address_line1", "Address Line 1")}</div>
                        <div className="item-value">{address.address_line1}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("address_line2") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("address_line2", "Address Line 2")}</div>
                        <div className="item-value">{address.address_line2 || '—'}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("city") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("city", "City/Town")}</div>
                        <div className="item-value">{address.city}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("county") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("county", "County")}</div>
                        <div className="item-value">{address.county || '—'}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("state") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("state", "State/Province")}</div>
                        <div className="item-value">{address.state || '—'}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("emirate") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("emirate", "Emirate")}</div>
                        <div className="item-value">{address.emirate || '—'}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("country") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("country", "Country")}</div>
                        <div className="item-value">{address.country}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("postal_code") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("postal_code", "Postal Code")}</div>
                        <div className="item-value">{address.postal_code || '—'}</div>
                      </div>
                    )}
                    {addressCustom?.getSectionCustomFields?.("basic_information")?.map(cf => (
                      <div key={cf.fieldname} className="data-item">
                        <div className="item-label">{cf.label || cf.fieldname}</div>
                        <div className="item-value">{String(address?.custom_fields?.[cf.fieldname] ?? '—')}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="info-card">
                <div className="card-header">
                  <Phone size={18} color="#0e8a66" />
                  Contact Information
                </div>
                <div className="card-body">
                  <div className="data-grid">
                    {!addressCustom?.isFieldHidden("email_id") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("email_id", "Email")}</div>
                        <div className="item-value">{address.email_id || '—'}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("phone") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("phone", "Phone")}</div>
                        <div className="item-value">{address.phone || '—'}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("fax") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("fax", "Fax")}</div>
                        <div className="item-value">{address.fax || '—'}</div>
                      </div>
                    )}
                    {!addressCustom?.isFieldHidden("tax_category") && (
                      <div className="data-item">
                        <div className="item-label">{addressCustom?.getFieldLabel("tax_category", "Tax Category")}</div>
                        <div className="item-value">{address.tax_category || '—'}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Flags & Status */}
          {!addressCustom?.isSectionHidden("flags_status") && (
            <div className="info-card">
              <div className="card-header">
                <Building2 size={18} color="#0e8a66" />
                {addressCustom?.getSectionLabel("flags_status", "Flags & Status")}
              </div>
              <div className="card-body">
                <div style={{ marginBottom: '16px' }}>
                  {!addressCustom?.isFieldHidden("is_primary_address") && address.is_primary_address && (
                    <span className="flag-badge flag-billing">
                      <CheckCircle2 size={14} /> {addressCustom?.getFieldLabel("is_primary_address", "Preferred Billing")}
                    </span>
                  )}
                  {!addressCustom?.isFieldHidden("is_shipping_address") && address.is_shipping_address && (
                    <span className="flag-badge flag-shipping">
                      <CheckCircle2 size={14} /> {addressCustom?.getFieldLabel("is_shipping_address", "Preferred Shipping")}
                    </span>
                  )}
                  {!addressCustom?.isFieldHidden("is_company_address") && address.is_company_address && (
                    <span className="flag-badge flag-company">
                      <Building2 size={14} /> {addressCustom?.getFieldLabel("is_company_address", "Company Address")}
                    </span>
                  )}
                  {!address.is_primary_address && !address.is_shipping_address && !address.is_company_address && (
                    <div style={{ color: '#94a3b8', fontSize: '14px' }}>No flags set</div>
                  )}
                </div>
                {!addressCustom?.isFieldHidden("disabled") && (
                  <div className="data-item">
                    <div className="item-label">{addressCustom?.getFieldLabel("disabled", "Status")}</div>
                    <div className="item-value">
                      <span className={`status-badge ${address.disabled ? 'status-inactive' : 'status-active'}`}>
                        {address.disabled ? (
                          <><XCircle size={14} /> Disabled</>
                        ) : (
                          <><CheckCircle2 size={14} /> Active</>
                        )}
                      </span>
                    </div>
                  </div>
                )}
                <div className="data-grid" style={{ marginTop: '16px' }}>
                  {addressCustom?.getSectionCustomFields?.("flags_status")?.map(cf => (
                    <div key={cf.fieldname} className="data-item">
                      <div className="item-label">{cf.label || cf.fieldname}</div>
                      <div className="item-value">{String(address?.custom_fields?.[cf.fieldname] ?? '—')}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Linked Entities */}
          {!addressCustom?.isSectionHidden("links") && (
            <div className="info-card">
              <div className="card-header">
                <LinkIcon size={18} color="#0e8a66" />
                {addressCustom?.getSectionLabel("links", "Linked Entities")}
              </div>
              <div className="card-body">
                {address.links?.length > 0 ? (
                  <div className="data-grid">
                    {address.links.map((link, idx) => (
                      <div key={idx} className="data-item">
                        <div className="item-label">{link.link_doctype}</div>
                        <div className="item-value">{link.link_name}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>No linked entities</div>
                )}
                <div className="data-grid" style={{ marginTop: '16px' }}>
                  {addressCustom?.getSectionCustomFields?.("links")?.map(cf => (
                    <div key={cf.fieldname} className="data-item">
                      <div className="item-label">{cf.label || cf.fieldname}</div>
                      <div className="item-value">{String(address?.custom_fields?.[cf.fieldname] ?? '—')}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Custom Sections */}
          {addressCustom?.getCustomSections?.()?.map(sec => {
            if (sec.hidden) return null;
            const cfs = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
            if (!cfs.length) return null;
            return (
              <div key={sec.key || sec._uid} className="info-card">
                <div className="card-header">
                  <Briefcase size={18} color="#0e8a66" />
                  {sec.label || "Custom Section"}
                </div>
                <div className="card-body">
                  <div className="data-grid">
                    {cfs.map(cf => (
                      <div key={cf.fieldname} className="data-item">
                        <div className="item-label">{cf.label || cf.fieldname}</div>
                        <div className="item-value">{String(address?.custom_fields?.[cf.fieldname] ?? '—')}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && permissionsLoaded && canWrite && (
        <AddressModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdate}
          initialData={address}
          isEditing={true}
        />
      )}

      {/* Customize Form Modal */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Address"
        onSave={() => {
          setShowCustomizeModal(false);
          addressCustom?.refetch?.();
        }}
        onLayoutSaved={() => {
          addressCustom?.refresh?.();
        }}
      />
    </div>
  );
}


