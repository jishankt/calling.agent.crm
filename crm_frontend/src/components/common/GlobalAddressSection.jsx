import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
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
          {!isOpen && address.address_title && address.address_title.trim() !== '' && (
            <span className="gas-item-badge" style={{ fontSize: "13px", color: "var(--clp-text-secondary, var(--lp-text-secondary, #64748b))", background: "var(--clp-border, var(--lp-border, #e2e8f0))", padding: "4px 8px", borderRadius: "4px" }}>
              {address.address_title}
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

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/addresses/`, {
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
    setEditingAddress(null);
    setIsAddressModalEditing(false);
    setShowAddressModal(true);
  };

  return (
    <>
      {!isReadOnly && (
        <div style={{ position: "relative", marginBottom: "20px" }}>
          <label className="customer-label customer-label-required" style={{ marginBottom: "8px", display: "block", color: "var(--clp-text-secondary, var(--lp-text-secondary, inherit))" }}>
            SELECT ADDRESS (BILLING/SHIPPING) *
          </label>
          <input
            type="text"
            className="search-as-you-type-input-box"
            placeholder=" Search address title or city locations..."
            value={addressSearchQuery}
            onFocus={() => setShowAddressDropdown(true)}
            onClick={() => setShowAddressDropdown(true)}
            onBlur={() => setTimeout(() => setShowAddressDropdown(false), 200)}
            onChange={(e) => {
              setAddressSearchQuery(e.target.value);
              setShowAddressDropdown(true);
            }}
            style={{
              width: "100%",
              height: "40px",
              padding: "0 12px",
              border: "1px solid var(--clp-input-border, var(--lp-border-input, #cbd5e1))",
              borderRadius: "6px",
              fontSize: "13px",
              background: "var(--clp-input-bg, var(--lp-bg-input, #ffffff))",
              color: "var(--clp-text-primary, var(--lp-text-primary, #1e293b))",
              outline: "none"
            }}
          />

          {showAddressDropdown && (
            <div className="dropdown-options-floating-matrix-box" style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              marginTop: "4px",
              background: "var(--clp-header-bg, var(--lp-dropdown-bg, #ffffff))",
              border: "1px solid var(--clp-border, var(--lp-dropdown-border, #cbd5e1))",
              borderRadius: "8px",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
              zIndex: 50,
              maxHeight: "250px",
              overflowY: "auto"
            }}>
              {filteredSearchOptions.length > 0 ? (
                filteredSearchOptions.map(mAddr => (
                  <div key={mAddr.id} className="dropdown-option-row-item" onMouseDown={(e) => { e.preventDefault(); selectExistingAddressRow(mAddr); }} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid var(--clp-border-subtle, var(--lp-border-subtle, #f1f5f9))" }}>
                    <div className="title-bold" style={{ fontWeight: 600, fontSize: "13px", color: "var(--clp-text-primary, var(--lp-text-primary, #1e293b))" }}>{mAddr.address_title || mAddr.address_type || "Address"}</div>
                    <div className="sub-details" style={{ fontSize: "12px", color: "var(--clp-text-muted, var(--lp-text-muted, #64748b))", marginTop: "4px" }}>
                      {[mAddr.address_line1, mAddr.city, mAddr.country].filter(Boolean).join(", ") || "No additional details"}
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-records-matched-row" style={{ padding: "12px 16px", fontSize: "13px", color: "var(--clp-text-muted, var(--lp-text-muted, #64748b))" }}>No matching records registered in data rows.</div>
              )}
              <div className="dropdown-action-option-footer-row" onMouseDown={(e) => { e.preventDefault(); launchDirectAddressCreationForm(); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "var(--clp-primary, var(--lp-accent-primary, #099268))", cursor: "pointer", background: "var(--clp-card-subtle, var(--lp-bg-main, #f8fafc))", borderTop: "1px solid var(--clp-border, var(--lp-border, #e2e8f0))" }}>
                ✨ Create New {getDoctypeAlias('Address Node Inline')} ✨
              </div>
            </div>
          )}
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
