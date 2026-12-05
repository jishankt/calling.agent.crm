import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CreateUserModal from "../../user/CreateUserModal";
import { registerWidgets } from "./widgetRegistry";

/**
 * Searchable country calling code picker used by composite phone widgets.
 */
function CountryCodePicker({ options = [], value, onChange, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = (options || []).filter(
    (opt) => opt && opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: "relative", width: "80px", height: "40px", flexShrink: 0 }}>
      <div
        className="country-code-trigger"
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f1f5f9" : undefined,
          color: disabled ? "#64748b" : undefined,
          pointerEvents: disabled ? "none" : "auto",
        }}
      >
        {value || "+91"}
      </div>
      {isOpen && !disabled && (
        <div className="country-code-menu">
          <input
            type="text"
            placeholder="Search code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="country-code-search-input"
          />
          {filteredOptions.length > 0 ? (
            filteredOptions.map((code) => (
              <div
                key={code}
                className="country-code-item"
                onClick={() => {
                  onChange(code);
                  setIsOpen(false);
                  setSearchTerm("");
                }}
              >
                {code}
              </div>
            ))
          ) : (
            <div style={{ padding: "8px", fontSize: "11px", color: "var(--clp-text-muted)" }}>
              No match
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Composite Lead Owner widget ("Lead.lead_owner").
 * Supports searching existing users and invoking CreateUserModal inline.
 */
export function LeadOwnerWidget({ value, onChange, label, required, readOnly, context = {} }) {
  const customRenderer = context?.fieldRenderers?.lead_owner || context?.fieldRenderers?.leadOwner;
  if (typeof customRenderer === "function") {
    return customRenderer({ fieldname: "lead_owner", label, required, readOnly, value, onChange });
  }

  const { users = [], usersLoading = false, onRefreshUsers } = context;
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const isCreateUserModalOpen = searchParams.get("modal") === "new-user";

  const openCreateUserModal = () => {
    if (readOnly) return;
    const next = new URLSearchParams(searchParams);
    next.set("modal", "new-user");
    setSearchParams(next);
  };

  const closeCreateUserModal = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("modal");
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredUsers = (users || []).filter(
    (u) =>
      u.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="clp-form-group" key="lead_owner">
      <label className="clp-label">
        <span>
          {label || "Lead Owner"}
          {required && <span className="clp-required-star">*</span>}
        </span>
      </label>
      <div className="searchable-wrapper" ref={dropdownRef}>
        <input
          type="text"
          className="searchable-input"
          value={value || searchTerm}
          onClick={() => !usersLoading && !readOnly && setIsOpen(true)}
          onChange={(e) => {
            if (!readOnly) {
              setSearchTerm(e.target.value);
              onChange(e.target.value);
              setIsOpen(true);
            }
          }}
          placeholder={usersLoading ? "Loading owners..." : "Select lead owner..."}
          disabled={usersLoading || readOnly}
          readOnly={readOnly}
          style={readOnly ? { backgroundColor: "#f1f5f9", cursor: "not-allowed", color: "#64748b" } : {}}
        />
        {isOpen && !usersLoading && !readOnly && (
          <div className="dropdown-list">
            {filteredUsers.map((user) => (
              <div
                key={user.id || user.email}
                className="dropdown-item"
                onClick={() => {
                  onChange(user.email);
                  setSearchTerm("");
                  setIsOpen(false);
                }}
              >
                <div style={{ fontWeight: 600 }}>{user.email}</div>
                <div style={{ fontSize: "11px", color: "var(--clp-text-muted)" }}>
                  {user.first_name} {user.last_name || ""} • {user.role || "User"}
                </div>
              </div>
            ))}
            <div
              className="dropdown-item"
              style={{ color: "var(--clp-primary)", fontWeight: 700 }}
              onClick={() => {
                openCreateUserModal();
                setIsOpen(false);
              }}
            >
              + Create New User
            </div>
          </div>
        )}
      </div>

      {isCreateUserModalOpen && (
        <div className="sub-modal-overlay" onClick={closeCreateUserModal}>
          <div onClick={(e) => e.stopPropagation()}>
            <CreateUserModal
              isOpen={true}
              onClose={closeCreateUserModal}
              onSubmit={async (newUser) => {
                if (typeof onRefreshUsers === "function") await onRefreshUsers();
                onChange(newUser.email);
                closeCreateUserModal();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function createPhoneCodeWidget(codeFieldSnake, codeFieldCamel, placeholderText) {
  return function LeadPhoneWidget({ field, value, onChange, formData, onFieldChange, readOnly, required, label, context = {} }) {
    const fn = field?.fieldname;
    const camelFn = fn?.replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());
    const customRenderer = context?.fieldRenderers?.[fn] || (camelFn && context?.fieldRenderers?.[camelFn]);
    if (typeof customRenderer === "function") {
      return customRenderer({ fieldname: fn, field, label, required, readOnly, value, onChange });
    }

    const countryCodes = context?.countryCodes || [];
    const codeValue =
      formData?.[codeFieldSnake] ??
      formData?.[codeFieldCamel] ??
      formData?.country_code ??
      formData?.countryCode ??
      "+91";
    const readOnlyStyle = readOnly
      ? { backgroundColor: "#f1f5f9", cursor: "not-allowed", color: "#64748b" }
      : {};

    return (
      <div className="clp-form-group" key={fn}>
        <label className="clp-label">
          <span>
            {label}
            {required && <span className="clp-required-star">*</span>}
          </span>
        </label>
        <div style={{ display: "flex", width: "100%" }}>
          {Array.isArray(countryCodes) && countryCodes.length > 0 && (
            <CountryCodePicker
              options={countryCodes}
              value={codeValue}
              onChange={(nextCode) => onFieldChange && onFieldChange(codeFieldSnake, nextCode)}
              disabled={readOnly}
            />
          )}
          <input
            type="text"
            className="clp-input"
            style={{
              ...(Array.isArray(countryCodes) && countryCodes.length > 0
                ? { borderRadius: "0 8px 8px 0" }
                : {}),
              ...readOnlyStyle,
            }}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholderText}
            required={required}
            disabled={readOnly}
            readOnly={readOnly}
          />
        </div>
      </div>
    );
  };
}

export const LeadMobileWidget = createPhoneCodeWidget("country_code", "countryCode", "98765 43210");
export const LeadWhatsAppWidget = createPhoneCodeWidget("whatsapp_code", "whatsappCode", "WhatsApp number");
export const LeadPrimaryContactWidget = createPhoneCodeWidget("primary_contact_code", "primaryContactCode", "Alternative phone");
export const LeadPhoneWidget = createPhoneCodeWidget("country_code", "countryCode", "Phone number");
export const LeadPhoneExtWidget = createPhoneCodeWidget("country_code", "countryCode", "Phone ext.");

let registered = false;
export function registerLeadWidgets() {
  if (registered) return;
  registered = true;
  registerWidgets({
    "Lead.lead_owner": {
      component: LeadOwnerWidget,
      ownsFields: ["lead_owner"],
      companionFields: [],
    },
    "Lead.mobile_no": {
      component: LeadMobileWidget,
      ownsFields: ["mobile_no"],
      companionFields: ["country_code"],
    },
    "Lead.whatsapp": {
      component: LeadWhatsAppWidget,
      ownsFields: ["whatsapp"],
      companionFields: ["whatsapp_code"],
    },
    "Lead.primary_contact_number": {
      component: LeadPrimaryContactWidget,
      ownsFields: ["primary_contact_number"],
      companionFields: ["primary_contact_code"],
    },
    "Lead.phone": {
      component: LeadPhoneWidget,
      ownsFields: ["phone"],
      companionFields: ["country_code"],
    },
    "Lead.phone_ext": {
      component: LeadPhoneExtWidget,
      ownsFields: ["phone_ext"],
      companionFields: ["country_code"],
    },
  });
}

registerLeadWidgets();
