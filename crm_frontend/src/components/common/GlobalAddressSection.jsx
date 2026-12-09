import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Trash2, Edit2 } from "lucide-react";
import AddressFormFields from "../addressList/AddressFormFields";
import AddressModal from "../addressList/AddressModal";
import { API_BASE_URL } from "../../config";

const AddressAccordionItem = ({ address, index, onRemove, onEdit, isReadOnly = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="gas-item-card" style={{ border: "1px solid var(--clp-border, var(--lp-border, #e2e8f0))", borderRadius: "8px", background: "var(--clp-card-bg, var(--lp-bg-card, #ffffff))", overflow: "hidden" }}>
      <div
        className="gas-item-header"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", cursor: "pointer", background: "var(--clp-card-subtle, var(--lp-bg-input, #f8fafc))" }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span className="gas-item-title" style={{ fontSize: "14px", fontWeight: "600", color: "var(--clp-text-primary, var(--lp-text-primary, #1e293b))" }}>{address.address_type || 'Address'} Details</span>
          {!isOpen && (address.address_title || address.address_line1) && (
            <span className="gas-item-badge" style={{ fontSize: "13px", color: "var(--clp-text-secondary, var(--lp-text-secondary, #64748b))", background: "var(--clp-border, var(--lp-border, #e2e8f0))", padding: "4px 8px", borderRadius: "4px" }}>
              {[address.address_title, address.address_line1].filter(Boolean).join(" - ")}
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {!isReadOnly && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onEdit(); }}
                style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px', marginRight: '4px' }}
                title="Edit Address"
              >
                <Edit2 size={16} />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onRemove(); }}
                style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}
                title="Remove Address"
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
          <ChevronDown size={18} color="#64748b" style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.2s" }} />
        </div>
      </div>
      {isOpen && (
        <div style={{ padding: "16px", borderTop: "1px solid var(--clp-border, var(--lp-border, #e2e8f0))", background: "var(--clp-card-bg, var(--lp-bg-card, #ffffff))" }}>
          <AddressFormFields
            formData={{
              ...address,
              address_line1: address.address_line1 || address.street || address.building_name || "",
              address_line2: address.address_line2 || address.area || ""
            }}
            isReadOnly={true}
            showLinks={false}
            handleChange={() => { }}
            handleLinkChange={() => { }}
            addLinkRow={() => { }}
            removeLinkRow={() => { }}
          />
        </div>
      )}
    </div>
  );
};

export default function GlobalAddressSection({ addresses, setAddresses, isReadOnly = false }) {
  const navigate = useNavigate();
  const [addressOptions, setAddressOptions] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState("");
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [isAddressModalEditing, setIsAddressModalEditing] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowAddressDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleCloseAll = () => {
      setShowAddressDropdown(false);
    };
    document.addEventListener("close-all-searchable-selects", handleCloseAll);
    return () => document.removeEventListener("close-all-searchable-selects", handleCloseAll);
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowAddressDropdown(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/addresses/?limit=500`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        if (response.ok) {
          const data = await response.json();
          setAddressOptions(data.data || data);
        }
      } catch (err) {
        console.error("Error fetching addresses:", err);
      }
    };
    fetchAddresses();
  }, []);

  const filteredSearchOptions = addressOptions.filter(addr => {
    const searchStr = addressSearchQuery.toLowerCase();
    if (!searchStr) return true;

    return (
      addr.address_title?.toLowerCase().includes(searchStr) ||
      addr.city?.toLowerCase().includes(searchStr) ||
      addr.address_type?.toLowerCase().includes(searchStr) ||
      addr.country?.toLowerCase().includes(searchStr)
    );
  });

  const selectExistingAddressRow = (selectedAddr) => {
    setAddresses(prev => [...prev, {
      address_id: selectedAddr.id,
      address_title: selectedAddr.address_title,
      address_line1: selectedAddr.address_line1 || "",
      address_line2: selectedAddr.address_line2 || "",
      city: selectedAddr.city || "",
      state: selectedAddr.state || "",
      postal_code: selectedAddr.postal_code || "",
      country: selectedAddr.country || "",
      tax_category: selectedAddr.tax_category || "",
      email_id: selectedAddr.email_id || "",
      phone: selectedAddr.phone || "",
      fax: selectedAddr.fax || "",
      county: selectedAddr.county || "",
      emirate: selectedAddr.emirate || "",
      address_type: selectedAddr.address_type || "Office",
      is_primary_address: true,
      is_shipping_address: true
    }]);
    setAddressSearchQuery('');
    setShowAddressDropdown(false);
  };

  const launchDirectAddressCreationForm = () => {
    setShowAddressDropdown(false);
    document.dispatchEvent(new Event("close-all-searchable-selects"));
    setEditingAddress(null);
    setIsAddressModalEditing(false);
    setShowAddressModal(true);
  };

  return (
    <>
      {!isReadOnly && (
        <div className="clp-form-group" style={{ position: "relative", marginBottom: "16px" }} ref={dropdownRef}>
          <label className="clp-label">
            Select Address (Billing/Shipping)
          </label>
          <div style={{ position: "relative", width: "100%" }}>
            <input
              type="text"
              className="clp-input searchable-input"
              placeholder="Select Address..."
              value={addressSearchQuery}
              onFocus={() => setShowAddressDropdown(true)}
              onClick={() => setShowAddressDropdown(true)}
              onChange={(e) => {
                setAddressSearchQuery(e.target.value);
                setShowAddressDropdown(true);
              }}
              style={{
                width: "100%",
                paddingRight: "30px",
                cursor: "text"
              }}
            />
            <ChevronDown
              size={14}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: `translateY(-50%) ${showAddressDropdown ? "rotate(180deg)" : "rotate(0deg)"}`,
                transition: "transform 0.2s ease",
                pointerEvents: "none",
                color: "var(--clp-text-muted, #94a3b8)"
              }}
            />

            {showAddressDropdown && (
              <div
                className="searchable-select-menu"
                style={{
                  position: "absolute",
                  top: "calc(100% + 4px)",
                  left: 0,
                  right: 0,
                  background: "var(--clp-card-bg, #ffffff)",
                  border: "1px solid var(--clp-border, #e2e8f0)",
                  borderRadius: "6px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  zIndex: 1000,
                  display: "flex",
                  flexDirection: "column",
                  maxHeight: "350px",
                  overflow: "hidden"
                }}
              >
                <div
                  className="searchable-select-options"
                  style={{
                    overflowY: "auto",
                    flex: 1,
                    minHeight: 0,
                    maxHeight: "200px"
                  }}
                >
                  {filteredSearchOptions.length > 0 ? (
                    filteredSearchOptions.map(mAddr => (
                      <div
                        key={mAddr.id}
                        className="searchable-select-item"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          selectExistingAddressRow(mAddr);
                        }}
                        style={{
                          padding: "10px 12px",
                          cursor: "pointer",
                          borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                          backgroundColor: "transparent"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: "13px", color: "var(--clp-text-primary, #1e293b)" }}>
                          {mAddr.address_title || mAddr.address_type || "Address"}
                        </div>
                        <div style={{ fontSize: "12px", color: "var(--clp-text-muted, #64748b)", marginTop: "2px" }}>
                          {[mAddr.address_line1, mAddr.city, mAddr.country].filter(Boolean).join(", ") || "No additional details"}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div
                      className="searchable-select-empty"
                      style={{
                        padding: "10px 12px",
                        color: "var(--clp-text-muted, #94a3b8)",
                        fontSize: "13px"
                      }}
                    >
                      No matches found
                    </div>
                  )}
                </div>

                <div
                  className="searchable-select-footer"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    borderTop: "1px solid var(--clp-border, #e2e8f0)",
                    background: "var(--clp-card-bg, #ffffff)",
                    flexShrink: 0
                  }}
                >
                  <div
                    className="searchable-select-action"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      launchDirectAddressCreationForm();
                    }}
                    style={{
                      padding: "12px",
                      cursor: "pointer",
                      fontWeight: 600,
                      color: "var(--clp-primary, #099268)",
                      fontSize: "13px",
                      backgroundColor: "transparent"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    + Create a new {getDoctypeAlias('Address')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="workspace-empty-grid-notice" style={{
          padding: "20px",
          background: "var(--clp-card-subtle, var(--lp-bg-input, #f8fafc))",
          border: "1px dashed var(--clp-border, var(--lp-border, #cbd5e1))",
          borderRadius: "8px",
          textAlign: "center",
          fontSize: "13px",
          color: "var(--clp-text-secondary, var(--lp-text-secondary, #64748b))"
        }}>
          {isReadOnly ? "No address registered." : "No address selected yet. Use the search input box above to select an address."}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {addresses.map((address, index) => (
            <AddressAccordionItem
              key={index}
              address={address}
              index={index}
              isReadOnly={isReadOnly}
              onRemove={() => setAddresses(addresses.filter((_, i) => i !== index))}
              onEdit={() => {
                const targetId = address.address_id || address.id;
                if (targetId) {
                  const fullAddress = addressOptions.find(a => a.id === targetId) || address;
                  setEditingAddress({ ...fullAddress, id: targetId });
                  setIsAddressModalEditing(true);
                  setShowAddressModal(true);
                }
              }}
            />
          ))}
        </div>
      )}

      {showAddressModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99999 }}>
          <AddressModal
            isOpen={showAddressModal}
            isEditing={isAddressModalEditing}
            initialData={editingAddress}
            onClose={() => {
              setShowAddressModal(false);
              setEditingAddress(null);
              setIsAddressModalEditing(false);
            }}
            onSubmit={(newAddress) => {
              if (newAddress) {
                if (isAddressModalEditing) {
                  // Update the address in options
                  setAddressOptions(prev => prev.map(a => a.id === newAddress.id ? newAddress : a));
                  // Update the address in selected addresses
                  setAddresses(prev => prev.map(a => (a.address_id === newAddress.id || a.id === newAddress.id) ? {
                    ...a,
                    ...newAddress,
                    address_id: newAddress.id
                  } : a));
                } else {
                  setAddressOptions(prev => [...prev, newAddress]);
                  selectExistingAddressRow(newAddress);
                  setAddressSearchQuery(newAddress.address_title || newAddress.name || newAddress.address_line1 || '');
                }
              }
              setShowAddressModal(false);
              setEditingAddress(null);
              setIsAddressModalEditing(false);
            }}
          />
        </div>
      )}
    </>
  );
}