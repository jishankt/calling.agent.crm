// import { getDoctypeAlias } from "../../utils/doctypeAliases";
// import React, { useState, useRef, useEffect } from "react";

// const SearchableSelect = ({
//   value,
//   onChange,
//   options, // array of { value: '...', label: '...' } or strings
//   placeholder = "Select...",
//   isReadOnly = false,
//   onCreateNew,
//   createNewText = `+ Create ${getDoctypeAlias('New')}`,
//   className = "so-select", // class used for native selects in these forms
//   onLinkClick,
//   onNavigateToDetail, // alias for onLinkClick used by some components
//   canNavigate, // if true, enable the navigate icon
//   onAdvancedSearch,
//   advancedSearchText = "Advanced Search",
//   label,
//   required
// }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [search, setSearch] = useState(value != null ? String(value) : "");
//   const dropdownRef = useRef(null);

//   const getDisplayValue = () => {
//     if (value == null || value === "") return "";
//     const safeOptions = options || [];
//     const selectedOption = safeOptions.find(opt => {
//       const optVal = typeof opt === 'string' ? opt : opt.value;
//       return String(optVal) === String(value);
//     });
//     if (selectedOption) {
//       return typeof selectedOption === 'string' ? selectedOption : (selectedOption.label || String(selectedOption.value));
//     }
//     return String(value);
//   };

//   useEffect(() => {
//     if (!isOpen) {
//       setSearch(getDisplayValue());
//     }
//   }, [value, options, isOpen]);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//         setIsOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Filter options based on search
//   const safeOptions = options || [];
//   const filteredOptions = safeOptions.filter((opt) => {
//     const optLabel = String(typeof opt === 'string' ? opt : (opt.label || opt.value || ""));
//     return optLabel.toLowerCase().includes(String(search || "").toLowerCase());
//   });

//   return (
//     <div className={className ? `${className}-wrapper` : ""} style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
//       {label && (
//         <label style={{
//           fontSize: "12px",
//           fontWeight: "700",
//           color: "#475569",
//           textTransform: "uppercase",
//           letterSpacing: "0.5px"
//         }}>
//           {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
//         </label>
//       )}
//       <div ref={dropdownRef} style={{ position: "relative", width: "100%" }}>
//         {/* Main Display Input (Read Only) */}
//         <input
//           type="text"
//           className={className}
//           placeholder={placeholder}
//           value={search || ""}
//           disabled={isReadOnly}
//           readOnly={isReadOnly}
//           onChange={(e) => {
//             if (!isOpen) setIsOpen(true);
//             setSearch(e.target.value);
//             if (e.target.value === "") {
//               onChange("");
//             }
//           }}
//           onFocus={() => {
//             if (!isReadOnly) setIsOpen(true);
//           }}
//           onClick={() => {
//             if (!isReadOnly) setIsOpen(true);
//           }}
//           style={{
//             cursor: isReadOnly ? "not-allowed" : "text",
//             width: "100%",
//             paddingRight: (onLinkClick || onNavigateToDetail) && value ? "30px" : "30px", // space for link icon or dropdown arrow
//             ...(isReadOnly ? { background: "#f8fafc", color: "#64748b" } : {})
//           }}
//         />

//         {/* Dropdown Menu */}
//         {isOpen && !isReadOnly && (
//           <div
//             style={{
//               position: "absolute",
//               top: "100%",
//               left: 0,
//               right: 0,
//               background: "white",
//               border: "1px solid #e2e8f0",
//               borderRadius: "6px",
//               boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
//               marginTop: "4px",
//               zIndex: 50,
//               display: "flex",
//               flexDirection: "column",
//               maxHeight: "350px"
//             }}
//           >
//             {/* Options List */}
//             <div style={{ overflowY: "auto", flex: 1, maxHeight: "200px" }}>
//               {filteredOptions.length > 0 ? (
//                 filteredOptions.map((opt, idx) => {
//                   const optValue = typeof opt === 'string' ? opt : opt.value;
//                   const optLabel = typeof opt === 'string' ? opt : opt.label;
//                   if (optValue === "CREATE_NEW") return null;

//                   return (
//                     <div
//                       key={idx}
//                       onMouseDown={(e) => {
//                         e.preventDefault();
//                         onChange(optValue);
//                         setSearch(optLabel);
//                         setIsOpen(false);
//                       }}
//                       style={{
//                         padding: "10px 12px",
//                         cursor: "pointer",
//                         fontSize: "13px",
//                         color: "#334155",
//                         borderBottom: "1px solid #f1f5f9"
//                       }}
//                       onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f8fafc")}
//                       onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
//                     >
//                       {optLabel || String(optValue) || "Unknown Option"}
//                     </div>
//                   );
//                 })
//               ) : (
//                 <div style={{ padding: "10px 12px", color: "#94a3b8", fontSize: "13px" }}>
//                   No matches found
//                 </div>
//               )}
//             </div>

//             {/* Action Buttons (Vertically Stacked) */}
//             {(onCreateNew || onAdvancedSearch) && (
//               <div style={{
//                 display: "flex",
//                 flexDirection: "column",
//                 borderTop: "1px solid #e2e8f0",
//                 background: "#ffffff"
//               }}>
//                 {onCreateNew && (
//                   <div
//                     onMouseDown={(e) => {
//                       e.preventDefault();
//                       setIsOpen(false);
//                       onCreateNew();
//                     }}
//                     style={{
//                       padding: "12px",
//                       cursor: "pointer",
//                       fontWeight: "600",
//                       color: "#099268",
//                       fontSize: "13px",
//                       borderBottom: onAdvancedSearch ? "1px solid #f1f5f9" : "none"
//                     }}
//                     onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f8fafc")}
//                     onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
//                   >
//                     {createNewText}
//                   </div>
//                 )}
//                 {onAdvancedSearch && (
//                   <div
//                     onMouseDown={(e) => {
//                       e.preventDefault();
//                       setIsOpen(false);
//                       onAdvancedSearch();
//                     }}
//                     style={{
//                       padding: "12px",
//                       cursor: "pointer",
//                       fontWeight: "600",
//                       color: "#099268",
//                       fontSize: "13px",
//                       display: "flex",
//                       alignItems: "center",
//                       gap: "6px"
//                     }}
//                     onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f8fafc")}
//                     onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
//                   >
//                     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//                       <circle cx="11" cy="11" r="8"></circle>
//                       <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
//                     </svg>
//                     {advancedSearchText}
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SearchableSelect;

import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";

const SearchableSelect = ({
  value,
  onChange,
  options,
  placeholder = "Select...",
  isReadOnly = false,
  onCreateNew,
  createNewText = `+ Create ${getDoctypeAlias("New")}`,
  className = "so-select",
  onLinkClick,
  onNavigateToDetail,
  canNavigate,
  onAdvancedSearch,
  advancedSearchText = "Advanced Search",
  label,
  required
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState(
    value != null ? String(value) : ""
  );

  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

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
      setSearch(getDisplayValue());
    }
  }, [value, options, isOpen]);

  /*
   * Close this dropdown when clicking outside.
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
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
    if (isReadOnly) {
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
          style={{
            fontSize: "12px",
            fontWeight: "700",
            color: "#475569",
            textTransform: "uppercase",
            letterSpacing: "0.5px"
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
          className={className}
          placeholder={placeholder}
          value={search || ""}
          disabled={isReadOnly}
          readOnly={isReadOnly}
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
            if (!isReadOnly) {
              setIsOpen(true);
            }
          }}
          onClick={() => {
            if (!isReadOnly) {
              setIsOpen(true);
            }
          }}
          style={{
            cursor: isReadOnly
              ? "not-allowed"
              : "text",
            width: "100%",
            paddingRight: "30px",

            ...(isReadOnly
              ? {
                background: "#f8fafc",
                color: "#64748b"
              }
              : {})
          }}
        />

        {/* Dropdown */}
        {isOpen && !isReadOnly && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 4px)",
              left: 0,
              right: 0,

              background: "#ffffff",

              border: "1px solid #e2e8f0",
              borderRadius: "6px",

              boxShadow:
                "0 4px 6px -1px rgba(0, 0, 0, 0.1), " +
                "0 2px 4px -1px rgba(0, 0, 0, 0.06)",

              /*
               * Keep this below the sub-modal layer.
               * Do NOT use something like 999999 here.
               */
              zIndex: 1000,

              display: "flex",
              flexDirection: "column",

              maxHeight: "350px",

              overflow: "hidden"
            }}
          >
            {/* Options List */}
            <div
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
                        color: "#334155",
                        borderBottom:
                          "1px solid #f1f5f9",
                        backgroundColor:
                          "transparent"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          "#f8fafc";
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
                  style={{
                    padding: "10px 12px",
                    color: "#94a3b8",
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
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderTop:
                    "1px solid #e2e8f0",
                  background: "#ffffff"
                }}
              >
                {/* Create New */}
                {onCreateNew && (
                  <div
                    onClick={handleCreateNew}
                    style={{
                      padding: "12px",
                      cursor: "pointer",
                      fontWeight: "600",
                      color: "#099268",
                      fontSize: "13px",
                      borderBottom:
                        onAdvancedSearch
                          ? "1px solid #f1f5f9"
                          : "none",
                      backgroundColor:
                        "transparent"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "#f8fafc";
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
                    onClick={handleAdvancedSearch}
                    style={{
                      padding: "12px",
                      cursor: "pointer",
                      fontWeight: "600",
                      color: "#099268",
                      fontSize: "13px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      backgroundColor:
                        "transparent"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "#f8fafc";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "transparent";
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle
                        cx="11"
                        cy="11"
                        r="8"
                      />

                      <line
                        x1="21"
                        y1="21"
                        x2="16.65"
                        y2="16.65"
                      />
                    </svg>

                    {advancedSearchText}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchableSelect;