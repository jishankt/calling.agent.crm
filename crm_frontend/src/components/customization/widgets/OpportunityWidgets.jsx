import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { getDoctypeAlias } from "../../../utils/doctypeAliases";
import GlobalAddressSection from "../../common/GlobalAddressSection";
import ItemTable from "../../item/ItemTable";
import { registerWidgets } from "./widgetRegistry";

const DEFAULT_CURRENCY_CODES = [
  "INR", "USD", "EUR", "GBP", "AED", "SAR", "QAR", "OMR", "KWD", "BHD",
  "JPY", "AUD", "CAD", "SGD", "CNY",
];

function OpportunityCountryCodePicker({ options = [], value, onChange, disabled = false }) {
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
    (opt) => opt && opt.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: "relative", width: "80px", height: "38px", flexShrink: 0 }}>
      <div
        className="country-code-trigger"
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f1f5f9" : undefined,
          color: disabled ? "#64748b" : undefined,
        }}
      >
        {value || "+971"}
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
            autoFocus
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

function OpportunityCurrencyDropdown({ options = [], value, onChange, disabled = false }) {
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

  const allCurrencies = Array.from(
    new Set([...(options && options.length > 0 ? options : []), ...DEFAULT_CURRENCY_CODES])
  );
  const filteredOptions = allCurrencies.filter(
    (opt) => opt && opt.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: "relative", width: "100%", height: "38px", flexShrink: 0 }}>
      <div
        className="currency-dropdown-trigger"
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f1f5f9" : undefined,
          color: disabled ? "#64748b" : undefined,
        }}
      >
        <span>{value || localStorage.getItem("company_currency") || "INR"}</span>
        <ChevronDown size={14} style={{ opacity: 0.7 }} />
      </div>
      {isOpen && !disabled && (
        <div className="currency-dropdown-menu">
          <input
            type="text"
            placeholder="Search currency..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="currency-dropdown-search-input"
            autoFocus
          />
          {filteredOptions.length > 0 ? (
            filteredOptions.map((curr) => (
              <div
                key={curr}
                className={`currency-dropdown-item ${curr === value ? "is-selected" : ""}`}
                onClick={() => {
                  onChange(curr);
                  setIsOpen(false);
                  setSearchTerm("");
                }}
              >
                <span>{curr}</span>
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

function OpportunitySearchableDropdown({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAdvancedSearch,
  loading = false,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const portalRef = useRef(null);
  const [menuStyle, setMenuStyle] = useState({});

  const updatePosition = () => {
    if (dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      setMenuStyle({
        position: "fixed",
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
        zIndex: 999999,
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      window.addEventListener("resize", updatePosition);
      window.addEventListener("scroll", updatePosition, true);
    }
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        (!portalRef.current || !portalRef.current.contains(event.target))
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizedOptions = (options || [])
    .filter(Boolean)
    .map((opt) => {
      if (typeof opt === "object") {
        const val = opt.email ?? opt.value ?? opt.name ?? opt.label ?? "";
        const display = opt.name && opt.email ? `${opt.name} (${opt.email})` : String(opt.label ?? opt.name ?? val);
        return { value: String(val), label: display };
      }
      return { value: String(opt), label: String(opt) };
    })
    .filter((o) => o.value !== "");

  const filteredOptions = normalizedOptions.filter((opt) =>
    opt.label.toLowerCase().includes((searchTerm || "").toLowerCase()) ||
    opt.value.toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  const displayValue = searchTerm !== "" ? searchTerm : (value || "");
  const portalTarget =
    typeof document !== "undefined" ? (document.querySelector(".clp-page") || document.body) : null;

  return (
    <div className="searchable-wrapper" ref={dropdownRef}>
      <input
        type="text"
        className="searchable-input"
        value={displayValue}
        onClick={() => {
          if (!loading && !disabled) {
            setSearchTerm("");
            setIsOpen(true);
          }
        }}
        onChange={(e) => {
          if (disabled) return;
          setSearchTerm(e.target.value);
          onChange(e.target.value);
          setIsOpen(true);
        }}
        placeholder={loading ? `Loading ${entityName}...` : placeholder}
        disabled={loading || disabled}
        readOnly={disabled}
      />
      {isOpen && !loading && !disabled && portalTarget && createPortal(
        <div ref={portalRef} className="searchable-dropdown-portal-menu" style={menuStyle}>
          <div className="searchable-dropdown-list-inner">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, index) => (
                <div
                  key={`${opt.value}-${index}`}
                  className="searchable-dropdown-item"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                >
                  {opt.label}
                </div>
              ))
            ) : (
              <div className="searchable-dropdown-empty">No results found</div>
            )}
          </div>
          {onCreateNew && (
            <div
              className="searchable-dropdown-create"
              onClick={() => {
                onCreateNew();
                setIsOpen(false);
              }}
            >
              + Create New {entityName}
            </div>
          )}
          {onAdvancedSearch && (
            <div
              className="searchable-dropdown-adv"
              onClick={() => {
                onAdvancedSearch();
                setIsOpen(false);
              }}
            >
              Advanced Search
            </div>
          )}
        </div>,
        portalTarget
      )}
    </div>
  );
}

function SeriesWidget({ value, onChange, label, required, readOnly, context = {} }) {
  const customRenderer = context?.fieldRenderers?.series;
  if (typeof customRenderer === "function") {
    return customRenderer({ fieldname: "series", label, required, readOnly, value, onChange });
  }
  const seriesOptions = context?.seriesOptions || [];
  return (
    <div className="clp-form-group" key="series">
      <label className="clp-label">
        <span>
          {label || "Series"}
          {required && <span className="clp-required-star">*</span>}
        </span>
      </label>
      <select
        className="clp-select"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={readOnly}
      >
        {seriesOptions.length === 0 && value && <option value={value}>{value}</option>}
        {seriesOptions.map((opt, i) => (
          <option key={i} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}

function OpportunityFromWidget({ value, onChange, onFieldChange, label, required, readOnly }) {
  return (
    <div className="clp-form-group" key="opportunity_from">
      <label className="clp-label">
        <span>
          {label || "Opportunity From"}
          {required && <span className="clp-required-star">*</span>}
        </span>
      </label>
      <select
        className="clp-select"
        value={value || ""}
        onChange={(e) => {
          const val = e.target.value;
          onChange(val);
          if (typeof onFieldChange === "function") {
            onFieldChange("lead_name", "");
          }
        }}
        disabled={readOnly}
      >
        <option value="">Select Party Type...</option>
        <option value="Lead">{getDoctypeAlias("Lead")}</option>
        <option value="Customer">{getDoctypeAlias("Customer")}</option>
      </select>
    </div>
  );
}

function LeadNameWidget({ value, onChange, formData, label, required, readOnly, context = {} }) {
  const customRenderer = context?.fieldRenderers?.lead_name || context?.fieldRenderers?.leadName;
  if (typeof customRenderer === "function") {
    return customRenderer({ fieldname: "lead_name", label, required, readOnly, value, onChange });
  }
  const isCustomer = formData?.opportunityFrom === "Customer";
  const options = isCustomer ? (context?.customerOptions || []) : (context?.leadOptions || []);
  const resolvedLabel = isCustomer ? "Customer Name" : (label || "Lead Name");

  return (
    <div className="clp-form-group" key="lead_name">
      <label className="clp-label">
        <span>
          {resolvedLabel}
          {required && <span className="clp-required-star">*</span>}
        </span>
      </label>
      <OpportunitySearchableDropdown
        options={options}
        value={value}
        onChange={(val) => {
          if (typeof context?.onPartySelect === "function") {
            context.onPartySelect(val);
          } else {
            onChange(val);
          }
        }}
        placeholder={isCustomer ? "Select Customer..." : "Select Lead..."}
        entityName={isCustomer ? "Customer" : "Lead"}
        onCreateNew={
          context?.onNavigatePartyCreate
            ? () => context.onNavigatePartyCreate(isCustomer ? "Customer" : "Lead")
            : undefined
        }
        disabled={readOnly}
      />
    </div>
  );
}

function createOppPhoneWidget(codeFieldSnake, codeFieldCamel, placeholderText) {
  return function OpportunityPhoneWidget({
    field,
    value,
    onChange,
    formData,
    onFieldChange,
    readOnly,
    required,
    label,
    context = {},
  }) {
    const fn = field?.fieldname;
    const countryCodes = context?.countryCodes || [];
    const codeValue =
      formData?.[codeFieldCamel] ||
      formData?.[codeFieldSnake] ||
      formData?.contactPhoneCode ||
      "";

    return (
      <div className="clp-form-group" key={fn}>
        <label className="clp-label">
          <span>
            {label}
            {required && <span className="clp-required-star">*</span>}
          </span>
        </label>
        <div style={{ display: "flex", width: "100%" }}>
          <OpportunityCountryCodePicker
            options={countryCodes}
            value={codeValue}
            onChange={(nextCode) => onFieldChange && onFieldChange(codeFieldSnake, nextCode)}
            disabled={readOnly}
          />
          <input
            type="tel"
            className="clp-input"
            style={{ borderRadius: "0 8px 8px 0" }}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholderText}
            disabled={readOnly}
            readOnly={readOnly}
          />
        </div>
      </div>
    );
  };
}

function CurrencyWidget({ value, onChange, label, required, readOnly, context = {} }) {
  return (
    <div className="clp-form-group" key="currency">
      <label className="clp-label">
        <span>
          {label || "Currency"}
          {required && <span className="clp-required-star">*</span>}
        </span>
      </label>
      <OpportunityCurrencyDropdown
        options={context?.currencyOptions || []}
        value={value}
        onChange={onChange}
        disabled={readOnly}
      />
    </div>
  );
}

function ProbabilityWidget({ value, onChange, label, required, readOnly }) {
  const normalizedVal =
    value !== undefined && value !== null && value !== "" ? String(value) : "";
  return (
    <div className="clp-form-group" key="probability">
      <label className="clp-label">
        <span>
          {(label || "Probability").replace(/\s*\(%\)/, "")}
          {required && <span className="clp-required-star">*</span>}
        </span>
      </label>
      <select
        className="clp-select"
        value={normalizedVal}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        disabled={readOnly}
      >
        <option value="">Select Probability...</option>
        <option value="25">Cool</option>
        <option value="50">Warm</option>
        <option value="75">Hot</option>
      </select>
    </div>
  );
}

function createMasterDropdownWidget({
  optionsKey,
  placeholder,
  entityName,
  createHandlerKey,
  advSearchKey,
  dynamicLabel,
}) {
  return function OpportunityMasterDropdownWidget({
    field,
    value,
    onChange,
    formData,
    readOnly,
    required,
    label,
    context = {},
  }) {
    const fn = field?.fieldname;
    const displayLabel =
      typeof dynamicLabel === "function" ? dynamicLabel(formData, label) : label;
    return (
      <div className="clp-form-group" key={fn}>
        <label className="clp-label">
          <span>
            {displayLabel}
            {required && <span className="clp-required-star">*</span>}
          </span>
        </label>
        <OpportunitySearchableDropdown
          options={context?.[optionsKey] || []}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          entityName={entityName}
          onCreateNew={
            createHandlerKey && context?.[createHandlerKey]
              ? () => context[createHandlerKey](field?.fieldname)
              : undefined
          }
          onAdvancedSearch={advSearchKey ? context?.[advSearchKey] : undefined}
          disabled={readOnly}
        />
      </div>
    );
  };
}

function AddressesWidget({ readOnly, context = {} }) {
  return (
    <GlobalAddressSection
      addresses={context?.addresses || []}
      setAddresses={context?.setAddresses || (() => { })}
      isReadOnly={readOnly}
    />
  );
}

function ItemsWidget({ formData, readOnly, context = {} }) {
  return (
    <ItemTable
      items={context?.items || []}
      setItems={context?.setItems || (() => { })}
      onLaunchCreateItem={context?.onLaunchCreateItem}
      currency={formData?.currency || context?.companyCurrency || "INR"}
      parentDocType="Opportunity"
      isReadOnly={readOnly}
    />
  );
}

let registered = false;
export function registerOpportunityWidgets() {
  if (registered) return;
  registered = true;

  registerWidgets({
    "Opportunity.series": { component: SeriesWidget, ownsFields: ["series"] },
    "Opportunity.opportunity_from": { component: OpportunityFromWidget, ownsFields: ["opportunity_from"] },
    "Opportunity.lead_name": { component: LeadNameWidget, ownsFields: ["lead_name"] },
    "Opportunity.contact_phone": {
      component: createOppPhoneWidget("contact_phone_code", "contactPhoneCode", "50 123 4567"),
      ownsFields: ["contact_phone"],
    },
    "Opportunity.whatsapp": {
      component: createOppPhoneWidget("whatsapp_code", "whatsappCode", "50 123 4567"),
      ownsFields: ["whatsapp"],
    },
    "Opportunity.primary_contact_number": {
      component: createOppPhoneWidget("primary_contact_code", "primaryContactCode", "Primary Contact Number"),
      ownsFields: ["primary_contact_number"],
    },
    "Opportunity.alternative_number": {
      component: createOppPhoneWidget("alternative_number_code", "alternativeNumberCode", "Alternative Number"),
      ownsFields: ["alternative_number"],
    },
    "Opportunity.territory": {
      component: createMasterDropdownWidget({
        optionsKey: "territoryOptions",
        placeholder: "Select territory...",
        entityName: "Territory",
        createHandlerKey: "onCreateTerritory",
      }),
      ownsFields: ["territory"],
    },
    "Opportunity.currency": { component: CurrencyWidget, ownsFields: ["currency"] },
    "Opportunity.stage": {
      component: createMasterDropdownWidget({
        optionsKey: "stageOptions",
        placeholder: "Select sales stage...",
        entityName: "Sales Stage",
        createHandlerKey: "onCreateStage",
        advSearchKey: "onAdvSearchStage",
      }),
      ownsFields: ["stage"],
    },
    "Opportunity.probability": { component: ProbabilityWidget, ownsFields: ["probability"] },
    "Opportunity.source": {
      component: createMasterDropdownWidget({
        optionsKey: "leadSourceOptions",
        placeholder: "Select lead source...",
        entityName: "Source",
        createHandlerKey: "onCreateSource",
        advSearchKey: "onAdvSearchSource",
      }),
      ownsFields: ["source"],
    },
    "Opportunity.opportunity_type": {
      component: createMasterDropdownWidget({
        optionsKey: "oppTypeOptions",
        placeholder: "Select type...",
        entityName: "Opportunity Type",
        createHandlerKey: "onCreateOppType",
        advSearchKey: "onAdvSearchOppType",
      }),
      ownsFields: ["opportunity_type"],
    },
    "Opportunity.opportunity_owner": {
      component: createMasterDropdownWidget({
        optionsKey: "ownerOptions",
        placeholder: "Select owner...",
        entityName: "User",
        createHandlerKey: "onCreateUser",
      }),
      ownsFields: ["opportunity_owner"],
    },
    "Opportunity.assigned_to": {
      component: createMasterDropdownWidget({
        optionsKey: "ownerOptions",
        placeholder: "Select user...",
        entityName: "User",
        createHandlerKey: "onCreateUser",
      }),
      ownsFields: ["assigned_to"],
    },
    "Opportunity.industry": {
      component: createMasterDropdownWidget({
        optionsKey: "industryOptions",
        placeholder: "Select industry...",
        entityName: "Industry",
        createHandlerKey: "onCreateIndustry",
      }),
      ownsFields: ["industry"],
    },
    "Opportunity.market_segment": {
      component: createMasterDropdownWidget({
        optionsKey: "marketSegmentOptions",
        placeholder: "Select market segment...",
        entityName: "Market Segment",
        createHandlerKey: "onCreateMarketSegment",
      }),
      ownsFields: ["market_segment"],
    },
    "Opportunity.country": {
      component: createMasterDropdownWidget({
        optionsKey: "countryOptions",
        placeholder: "Select country...",
        entityName: "Country",
      }),
      ownsFields: ["country"],
    },
    "Opportunity.state_province": {
      component: createMasterDropdownWidget({
        optionsKey: "stateProvinceOptions",
        placeholder: "Select state...",
        entityName: "State",
        createHandlerKey: "onCreateState",
        dynamicLabel: (fd, defaultLabel) =>
          fd?.country === "United Arab Emirates" ? "Emirate" : defaultLabel,
      }),
      ownsFields: ["state_province"],
    },
    "Opportunity.addresses": {
      component: AddressesWidget,
      ownsFields: ["addresses"],
      fullWidth: true,
    },
    "Opportunity.items": {
      component: ItemsWidget,
      ownsFields: ["items"],
      fullWidth: true,
    },
  });
}

registerOpportunityWidgets();