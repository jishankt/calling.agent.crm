import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

const SearchableSelect = ({
  value,
  onChange,
  options,
  placeholder = "Select...",
  isReadOnly = false,
  disabled = false,
  onCreateNew,
  createNewText = `+ Create ${getDoctypeAlias("New")}`,
  className = "so-select",
  onLinkClick,
  onNavigateToDetail,
  canNavigate,
  onAdvancedSearch,
  advancedSearchText = "Advanced Search",
  label,
  required,
  name,
  fieldname,
  usePortal = false
}) => {
  const actualFieldName = fieldname || name;
  const effectiveReadOnly = Boolean(isReadOnly || disabled);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState(
    value != null ? String(value) : ""
  );

  const dropdownRef = useRef(null);
  const menuRef = useRef(null);
  const inputRef = useRef(null);
  const [portalPos, setPortalPos] = useState({ top: 0, left: 0, width: 200 });

  useEffect(() => {
    if (!usePortal || !isOpen) return;
    const updatePos = () => {
      if (!inputRef.current) return;
      const rect = inputRef.current.getBoundingClientRect();
      setPortalPos({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [usePortal, isOpen]);

  /*
   * Get the text that should be displayed in the input.
   */
  const getDisplayValue = () => {
    if (value == null || value === "") {
      return "";
    }

    const safeOptions = Array.isArray(options) ? options : [];

    const selectedOption = safeOptions.find((opt) => {
      const optValue =
        typeof opt === "string"
          ? opt
          : opt?.value;

      return String(optValue) === String(value);
    });

    if (selectedOption) {
      if (typeof selectedOption === "string") {
        return selectedOption;
      }

      return (
        selectedOption.label ||
        String(selectedOption.value || "")
      );
    }

    return String(value);
  };

  /*
   * Keep displayed text synchronized with the selected value.
   */
  useEffect(() => {
    if (!isOpen) {
      const nextDisplay = getDisplayValue();
      setSearch(prev => (prev !== nextDisplay ? nextDisplay : prev));
    }
  }, [value, options, isOpen]);

  /*
   * Close this dropdown when clicking outside.
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      const inRoot = dropdownRef.current && dropdownRef.current.contains(event.target);
      const inMenu = menuRef.current && menuRef.current.contains(event.target);
      if (!inRoot && !inMenu) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  /*
   * IMPORTANT:
   *
   * When one SearchableSelect opens another modal/page
   * (for example + Create New Company), close every
   * SearchableSelect dropdown that may currently be open.
   *
   * This prevents dropdowns from the parent page from
   * floating over the newly opened modal.
   */
  useEffect(() => {
    const handleCloseAllSearchableSelects = () => {
      setIsOpen(false);
    };

    document.addEventListener(
      "close-all-searchable-selects",
      handleCloseAllSearchableSelects
    );

    return () => {
      document.removeEventListener(
        "close-all-searchable-selects",
        handleCloseAllSearchableSelects
      );
    };
  }, []);

  /*
   * Close dropdown with Escape key.
   */
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  /*
   * Filter options based on search text.
   */
  const safeOptions = Array.isArray(options)
    ? options
    : [];

  const filteredOptions = safeOptions.filter((opt) => {
    if (opt == null) {
      return false;
    }

    const optLabel =
      typeof opt === "string"
        ? opt
        : opt.label || opt.value || "";

    return String(optLabel)
      .toLowerCase()
      .includes(String(search || "").toLowerCase());
  });

  /*
   * Open dropdown.
   */
  const openDropdown = () => {
    if (effectiveReadOnly) {
      return;
    }

    setSearch("");
    setIsOpen(true);
  };

  /*
   * Select an option.
   */
  const handleOptionSelect = (opt) => {
    const optValue =
      typeof opt === "string"
        ? opt
        : opt?.value;

    const optLabel =
      typeof opt === "string"
        ? opt
        : opt?.label || opt?.value || "";

    if (optValue === "CREATE_NEW") {
      return;
    }

    onChange(optValue);

    setSearch(String(optLabel));

    if (inputRef.current) {
      inputRef.current.dispatchEvent(new Event("change", { bubbles: true }));
      inputRef.current.dispatchEvent(new Event("input", { bubbles: true }));
    }

    setIsOpen(false);
  };

  /*
   * Create New action.
   *
   * First close EVERY searchable dropdown.
   * Then open the requested modal.
   */
  const handleCreateNew = () => {
    setIsOpen(false);

    document.dispatchEvent(
      new Event("close-all-searchable-selects")
    );

    /*
     * Let React finish closing the dropdown before
     * opening the new modal.
     */
    setTimeout(() => {
      if (onCreateNew) {
        onCreateNew();
      }
    }, 0);
  };

  /*
   * Advanced Search action.
   */
  const handleAdvancedSearch = () => {
    setIsOpen(false);

    document.dispatchEvent(
      new Event("close-all-searchable-selects")
    );

    setTimeout(() => {
      if (onAdvancedSearch) {
        onAdvancedSearch();
      }
    }, 0);
  };

  return (
    <div
      className={
        className
          ? className.split(" ").map(c => `${c}-wrapper`).join(" ")
          : ""
      }
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "8px"
      }}
    >
      {/* Label */}
      {label && (
        <label
          className="searchable-select-label"
          style={{
            fontSize: "12px",
            fontWeight: "700",
            color: "var(--clp-text-secondary, #475569)",
            letterSpacing: "0.2px"
          }}
        >
          {label}

          {required && (
            <span
              style={{
                color: "#ef4444"
              }}
            >
              {" "}*
            </span>
          )}
        </label>
      )}

      {/* Input + Dropdown Wrapper */}
      <div
        ref={dropdownRef}
        style={{
          position: "relative",
          width: "100%"
        }}
      >
        {/* Main Input */}
        <input
          ref={inputRef}
          type="text"
          name={actualFieldName || undefined}
          data-fieldname={actualFieldName || undefined}
          className={className}
          placeholder={placeholder}
          value={search || ""}
          disabled={effectiveReadOnly}
          readOnly={effectiveReadOnly}
          autoComplete="off"
          onChange={(e) => {
            const newValue = e.target.value;

            setSearch(newValue);

            if (!isOpen) {
              setIsOpen(true);
            }

            /*
             * If the input is cleared,
             * clear the actual field value too.
             */
            if (newValue === "") {
              onChange("");
            }
          }}
          onFocus={() => {
            if (!effectiveReadOnly) {
              setIsOpen(true);
            }
          }}
          onClick={() => {
            if (!effectiveReadOnly) {
              setIsOpen(true);
            }
          }}
          style={{
            cursor: effectiveReadOnly
              ? "not-allowed"
              : "text",
            width: "100%",
            paddingRight: "30px",

            ...(effectiveReadOnly
              ? {
                background: "var(--clp-input-bg, #f8fafc)",
                color: "var(--clp-text-muted, #64748b)"
              }
              : {})
          }}
        />

        {/* Dropdown */}
        {isOpen && !effectiveReadOnly && (() => {
          const menuEl = (
            <div
              ref={menuRef}
              className="searchable-select-menu"
              style={{
                ...(usePortal
                  ? {
                    position: "fixed",
                    top: `${portalPos.top}px`,
                    left: `${portalPos.left}px`,
                    width: `${portalPos.width}px`,
                    zIndex: 1050
                  }
                  : {
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    left: 0,
                    right: 0,
                    zIndex: 1000
                  }),

                background: "var(--clp-card-bg, #ffffff)",

                border: "1px solid var(--clp-border, #e2e8f0)",
                borderRadius: "6px",

                boxShadow:
                  "0 4px 6px -1px rgba(0, 0, 0, 0.1), " +
                  "0 2px 4px -1px rgba(0, 0, 0, 0.06)",

                display: "flex",
                flexDirection: "column",

                maxHeight: "350px",

                overflow: "hidden"
              }}
            >
              {/* Options List */}
              <div
                className="searchable-select-options"
                style={{
                  overflowY: "auto",
                  flex: 1,
                  maxHeight: "200px"
                }}
              >
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((opt, idx) => {
                    const optValue =
                      typeof opt === "string"
                        ? opt
                        : opt?.value;

                    const optLabel =
                      typeof opt === "string"
                        ? opt
                        : opt?.label ||
                        opt?.value ||
                        "";

                    /*
                     * Don't show CREATE_NEW as a normal option.
                     */
                    if (optValue === "CREATE_NEW") {
                      return null;
                    }

                    return (
                      <div
                        key={`${String(optValue)}-${idx}`}
                        className="searchable-select-item"
                        onMouseDown={(e) => {
                          /*
                           * Prevent input blur before
                           * selecting the option.
                           */
                          e.preventDefault();
                        }}
                        onClick={() => {
                          handleOptionSelect(opt);
                        }}
                        style={{
                          padding: "10px 12px",
                          cursor: "pointer",
                          fontSize: "13px",
                          color: "var(--clp-text-primary, #334155)",
                          borderBottom:
                            "1px solid var(--clp-border-subtle, #f1f5f9)",
                          backgroundColor:
                            "transparent"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "var(--clp-card-hover, #f8fafc)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "transparent";
                        }}
                      >
                        {optLabel ||
                          String(optValue) ||
                          "Unknown Option"}
                      </div>
                    );
                  })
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

              {/* Bottom Actions */}
              {(onCreateNew || onAdvancedSearch) && (
                <div
                  className="searchable-select-footer"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    borderTop:
                      "1px solid var(--clp-border, #e2e8f0)",
                    background: "var(--clp-card-bg, #ffffff)"
                  }}
                >
                  {/* Create New */}
                  {onCreateNew && (
                    <div
                      className="searchable-select-action"
                      onClick={handleCreateNew}
                      style={{
                        padding: "12px",
                        cursor: "pointer",
                        fontWeight: "600",
                        color: "var(--clp-primary, #099268)",
                        fontSize: "13px",
                        backgroundColor:
                          "transparent"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          "var(--clp-card-hover, #f8fafc)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor =
                          "transparent";
                      }}
                    >
                      {createNewText}
                    </div>
                  )}
                  {/* Advanced Search */}
                  {onAdvancedSearch && (
                    <div
                      className="searchable-select-action"
                      onClick={handleAdvancedSearch}
                      style={{
                        padding: "12px",
                        cursor: "pointer",
                        fontWeight: "600",
                        color: "var(--clp-primary, #099268)",
                        fontSize: "13px",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        backgroundColor:
                          "transparent",
                        borderTop: onCreateNew
                          ? "1px solid var(--clp-border-subtle, #f1f5f9)"
                          : "none"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          "var(--clp-card-hover, #f8fafc)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor =
                          "transparent";
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                      {advancedSearchText}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
          return usePortal ? createPortal(menuEl, document.body) : menuEl;
        })()}
      </div>
    </div>
  );
};

export default SearchableSelect;