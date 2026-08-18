import React, { useState, useRef, useEffect } from "react";

const SearchableSelect = ({ 
  value, 
  onChange, 
  options, // array of { value: '...', label: '...' } or strings
  placeholder = "Select...",
  isReadOnly = false,
  onCreateNew,
  createNewText = "+ Create New",
  className = "so-select", // class used for native selects in these forms
  onLinkClick
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState(value != null ? String(value) : "");
  const dropdownRef = useRef(null);

  const getDisplayValue = () => {
    if (value == null || value === "") return "";
    const selectedOption = options.find(opt => {
       const optVal = typeof opt === 'string' ? opt : opt.value;
       return String(optVal) === String(value);
    });
    if (selectedOption) {
       return typeof selectedOption === 'string' ? selectedOption : (selectedOption.label || String(selectedOption.value));
    }
    return String(value);
  };

  useEffect(() => {
    if (!isOpen) {
      setSearch(getDisplayValue());
    }
  }, [value, options, isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter options based on search
  const filteredOptions = options.filter((opt) => {
    const optLabel = String(typeof opt === 'string' ? opt : (opt.label || opt.value || ""));
    return optLabel.toLowerCase().includes(String(search || "").toLowerCase());
  });

  return (
    <div ref={dropdownRef} style={{ position: "relative", width: "100%" }}>
      {/* The input behaves as both display value and search bar */}
      <input
        type="text"
        className={className}
        placeholder={placeholder}
        value={search || ""}
        disabled={isReadOnly}
        readOnly={isReadOnly}
        onChange={(e) => {
          if (!isOpen) setIsOpen(true);
          setSearch(e.target.value);
          // Allow backspacing to completely clear the selection
          if (e.target.value === "") {
             onChange("");
          }
        }}
        onFocus={() => {
          if (!isReadOnly) setIsOpen(true);
        }}
        onClick={() => {
          if (!isReadOnly) setIsOpen(true);
        }}
        style={{
          cursor: isReadOnly ? "not-allowed" : "text",
          width: "100%",
          paddingRight: (onLinkClick && value) ? "30px" : undefined,
          ...(isReadOnly ? { background: "#f8fafc", color: "#64748b" } : {})
        }}
      />
      
      {/* Link Icon */}
      {onLinkClick && value && (
        <div
          onClick={(e) => {
             e.preventDefault();
             e.stopPropagation();
             onLinkClick(value);
          }}
          style={{
            position: "absolute",
            right: "8px",
            top: "50%",
            transform: "translateY(-50%)",
            cursor: "pointer",
            color: "#099268",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "transparent",
            padding: "0 4px",
            zIndex: 10
          }}
          title="Go to detail"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </div>
      )}
      
      {/* Dropdown Menu */}
      {isOpen && !isReadOnly && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: "6px",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
            marginTop: "4px",
            zIndex: 50,
            maxHeight: "250px",
            overflowY: "auto"
          }}
        >
          {/* Options List */}
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt, idx) => {
              const optValue = typeof opt === 'string' ? opt : opt.value;
              const optLabel = typeof opt === 'string' ? opt : opt.label;
              // Skip rendering "CREATE_NEW" if it accidentally slipped into the options list
              if (optValue === "CREATE_NEW") return null;

              return (
                <div
                  key={idx}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(optValue);
                    setSearch(optLabel);
                    setIsOpen(false);
                  }}
                  style={{
                    padding: "10px 12px",
                    cursor: "pointer",
                    fontSize: "13px",
                    color: "#334155",
                    borderBottom: "1px solid #f1f5f9"
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#e2e8f0")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  {optLabel || String(optValue) || "Unknown Option"}
                </div>
              );
            })
          ) : (
            <div style={{ padding: "10px 12px", color: "#94a3b8", fontSize: "13px" }}>
              No matches found
            </div>
          )}
          
          {/* Sticky Create New Button */}
          {onCreateNew && (
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                setIsOpen(false);
                onCreateNew();
              }}
              style={{
                padding: "10px 12px",
                cursor: "pointer",
                fontWeight: "bold",
                color: "#099268",
                fontSize: "13px",
                borderTop: "1px solid #e2e8f0",
                background: "#f8fafc"
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#e2e8f0")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#f8fafc")}
            >
              {createNewText}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
