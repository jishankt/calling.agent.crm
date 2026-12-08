import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import "../item/ItemTable.css";

const SalesPersonSelect = ({ value, onChange, options, prefix, isReadOnly, onCreateNew }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setSearch(value || "");
  }, [value]);

  const updateDropdownPosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
        inputRef.current && !inputRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearch(value || "");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value]);

  useEffect(() => {
    if (!isOpen) return;
    updateDropdownPosition();
    const handleScroll = () => updateDropdownPosition();
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isOpen]);

  const filteredOptions = options.filter(opt =>
    opt.sales_person_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`${prefix}-autocomplete-wrapper`} style={{ position: "relative" }}>
      <input
        ref={inputRef}
        className={`so-ti ${prefix}-ti`}
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder="Select Sales Person..."
        disabled={isReadOnly}
        style={{ width: "100%" }}
      />
      {isOpen && !isReadOnly && (
        <div ref={dropdownRef} className={`${prefix}-autocomplete-dropdown`} style={{
          position: "fixed",
          top: dropdownPosition.top + "px",
          left: dropdownPosition.left + "px",
          width: dropdownPosition.width + "px",
          backgroundColor: "var(--clp-card-bg, #fff)",
          border: "1px solid var(--clp-border, #e2e8f0)",
          borderRadius: "6px",
          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.2), 0 4px 6px -2px rgba(0, 0, 0, 0.1)",
          zIndex: 9999,
          maxHeight: "250px",
          display: "flex",
          flexDirection: "column"
        }}>
          <div style={{ overflowY: "auto", flex: 1, padding: "4px" }}>
            {filteredOptions.length > 0 ? filteredOptions.map(opt => (
              <div
                key={opt.id}
                onClick={() => {
                  onChange(opt.sales_person_name);
                  setIsOpen(false);
                }}
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  borderRadius: "4px",
                  fontSize: "14px",
                  color: "var(--clp-text-primary, #334155)",
                  transition: "background-color 0.1s"
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = "var(--clp-card-hover, #f8fafc)"}
                onMouseLeave={(e) => e.target.style.backgroundColor = "transparent"}
              >
                {opt.sales_person_name}
              </div>
            )) : (
              <div style={{ padding: "8px 12px", fontSize: "14px", color: "var(--clp-text-muted, #94a3b8)" }}>No matches found</div>
            )}
          </div>
          <div
            onClick={() => {
              if (onCreateNew) onCreateNew();
            }}
            style={{
              padding: "10px 12px",
              borderTop: "1px solid var(--clp-border, #e2e8f0)",
              color: "var(--clp-primary, #099268)",
              fontWeight: 500,
              cursor: "pointer",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor: "var(--clp-card-subtle, var(--clp-card-bg, #fff))",
              borderBottomLeftRadius: "6px",
              borderBottomRightRadius: "6px",
              transition: "background-color 0.1s"
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = "var(--clp-card-hover, #f0fdf4)"}
            onMouseLeave={(e) => e.target.style.backgroundColor = "var(--clp-card-subtle, var(--clp-card-bg, #fff))"}
          >
            + Create New {getDoctypeAlias('Sales Person')}
          </div>
        </div>
      )}
    </div>
  );
};

export default function SalesPersonTable({
  salesTeam,
  setSalesTeam,
  isReadOnly,
  prefix = "so",
  netTotal = 0,
  onBeforeCreateNew,
}) {
  const [salesPersonsList, setSalesPersonsList] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const tableRef = useRef(null);

  useEffect(() => {
    let hasChanges = false;
    const updatedTeam = salesTeam.map(row => {
      const contribution = parseFloat(row.contribution) || 0;
      const commissionRate = parseFloat(row.commission_rate) || 0;

      const calcContributionNetTotal = (netTotal * contribution) / 100;
      const calcIncentives = (calcContributionNetTotal * commissionRate) / 100;

      if (
        Math.abs((row.contribution_net_total || 0) - calcContributionNetTotal) > 0.001 ||
        Math.abs((row.incentives || 0) - calcIncentives) > 0.001
      ) {
        hasChanges = true;
        return {
          ...row,
          contribution_net_total: calcContributionNetTotal,
          incentives: calcIncentives
        };
      }
      return row;
    });

    if (hasChanges) {
      setSalesTeam(updatedTeam);
    }
  }, [salesTeam, netTotal, setSalesTeam]);

  useEffect(() => {
    // If we have saved sales team state, restore it.
    const savedTeamStr = sessionStorage.getItem("savedSalesTeam");
    let currentTeam = salesTeam; // fallback

    if (savedTeamStr) {
      try {
        currentTeam = JSON.parse(savedTeamStr);
        setSalesTeam(currentTeam);
      } catch (e) {
        console.error("Failed to parse savedSalesTeam", e);
      }
      sessionStorage.removeItem("savedSalesTeam");
    }

    const newSalesPerson = sessionStorage.getItem("newlyCreatedSalesPerson") || location.state?.newSalesPerson;
    if (newSalesPerson) {
      const pendingRowId = sessionStorage.getItem("pendingSalesPersonRowId");
      setSalesTeam((prev) => {
        const baseTeam = savedTeamStr ? currentTeam : prev;
        const hasMatch = pendingRowId && baseTeam.some((r) => r.id.toString() === pendingRowId);
        if (hasMatch) {
          return baseTeam.map((r) =>
            r.id.toString() === pendingRowId
              ? { ...r, sales_person: newSalesPerson }
              : r
          );
        }
        if (baseTeam.length > 0) {
          return baseTeam.map((r, idx) =>
            idx === 0 ? { ...r, sales_person: newSalesPerson } : r
          );
        }
        return [{ id: Date.now(), sales_person: newSalesPerson, contribution: 100, contribution_net_total: 0, commission_rate: 0, incentives: 0 }];
      });
      sessionStorage.removeItem("pendingSalesPersonRowId");
      sessionStorage.removeItem("newlyCreatedSalesPerson");

      // Scroll to the table gracefully
      setTimeout(() => {
        if (tableRef.current) {
          tableRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);
    }
  }, [location.state, location.pathname, navigate, setSalesTeam]);

  useEffect(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    axios
      .get(`${API_BASE_URL}/sales-persons/`, {
        params: { limit: 200 },
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setSalesPersonsList(res.data))
      .catch((err) => console.error("Error fetching sales persons:", err));
  }, []);

  const handleAddSalesTeamRow = () => {
    setSalesTeam([
      ...salesTeam,
      {
        id: Date.now(),
        sales_person: "",
        contribution: "",
        contribution_net_total: 0,
        commission_rate: "",
        incentives: 0,
      },
    ]);
  };

  const handleRemoveSalesTeamRow = (id) => {
    setSalesTeam(salesTeam.filter((row) => row.id !== id));
  };

  const handleSalesTeamChange = (id, field, value) => {
    setSalesTeam((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        return { ...row, [field]: value };
      })
    );
  };

  return (
    <div ref={tableRef}>
      <div className={`so-table-wrap ${prefix}-table-wrap`}>
        <table className={`so-table ${prefix}-table`}>
          <thead>
            <tr>
              <th style={{ width: 36, textAlign: "center" }}>
                <input type="checkbox" disabled={isReadOnly} />
              </th>
              <th style={{ width: 44, textAlign: "center" }}>No.</th>
              <th style={{ minWidth: 200 }}>
                Sales Person <span className={`${prefix}-star`} style={{ color: 'red' }}>*</span>
              </th>
              <th style={{ textAlign: "right", minWidth: 140 }}>Contribution (%)</th>
              <th style={{ textAlign: "right", minWidth: 180 }}>Contribution to Net Total</th>
              <th style={{ textAlign: "right", minWidth: 140 }}>Commission Rate</th>
              <th style={{ textAlign: "right", minWidth: 120 }}>Incentives</th>
              <th style={{ width: 44, textAlign: "center" }}>✕</th>
            </tr>
          </thead>
          <tbody>
            {salesTeam.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  style={{ textAlign: "center", padding: "32px 16px", color: "var(--clp-text-muted, #94a3b8)", fontSize: "13px" }}
                >
                  No Sales Team Added
                </td>
              </tr>
            ) : (
              salesTeam.map((row, idx) => (
                <tr key={row.id}>
                  <td>
                    <input type="checkbox" disabled={isReadOnly} />
                  </td>
                  <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>

                  <td>
                    <SalesPersonSelect
                      value={row.sales_person}
                      options={salesPersonsList}
                      prefix={prefix}
                      isReadOnly={isReadOnly}
                      onCreateNew={() => {
                        if (onBeforeCreateNew) onBeforeCreateNew();
                        sessionStorage.setItem("savedSalesTeam", JSON.stringify(salesTeam));
                        sessionStorage.setItem("pendingSalesPersonRowId", row.id);
                        sessionStorage.setItem("salesPersonReturnUrl", location.pathname);
                        navigate("/salesperson/new", { state: { returnUrl: location.pathname } });
                      }}
                      onChange={(val) => {
                        const person = salesPersonsList.find((p) => p.sales_person_name === val);
                        setSalesTeam((prev) =>
                          prev.map((r) => {
                            if (r.id !== row.id) return r;
                            return {
                              ...r,
                              sales_person: val,
                              commission_rate: person?.commission_rate ?? r.commission_rate
                            };
                          })
                        );
                      }}
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      className={`so-ti ${prefix}-ti num`}
                      value={row.contribution === "" ? "" : row.contribution}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) =>
                        handleSalesTeamChange(
                          row.id,
                          "contribution",
                          e.target.value === "" ? "" : (parseFloat(e.target.value.replace(/^(-?)0+(?=\d)/, '$1')) || 0)
                        )
                      }
                      disabled={isReadOnly}
                    />
                  </td>

                  <td>
                    <div
                      className="ro-cell"
                      style={{ justifyContent: "flex-end" }}
                    >
                      {row.contribution_net_total ? row.contribution_net_total.toFixed(2) : "0.00"}
                    </div>
                  </td>

                  <td>
                    <input
                      type="number"
                      className={`so-ti ${prefix}-ti num`}
                      value={row.commission_rate === "" ? "0.00" : Number(row.commission_rate || 0).toFixed(2)}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) =>
                        handleSalesTeamChange(
                          row.id,
                          "commission_rate",
                          e.target.value === "" ? "" : (parseFloat(e.target.value.replace(/^(-?)0+(?=\d)/, '$1')) || 0)
                        )
                      }
                      disabled={isReadOnly}
                    />
                  </td>

                  <td>
                    <div
                      className="ro-cell"
                      style={{ justifyContent: "flex-end" }}
                    >
                      {row.incentives.toFixed(2)}
                    </div>
                  </td>

                  <td>
                    {!isReadOnly && (
                      <button
                        type="button"
                        className="del-btn"
                        onClick={() => handleRemoveSalesTeamRow(row.id)}
                      >
                        ✖
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 12 }}>
        {!isReadOnly && (
          <button
            type="button"
            className="so-btn-ghost"
            onClick={handleAddSalesTeamRow}
          >
            + Add row
          </button>
        )}
      </div>
    </div>
  );
}