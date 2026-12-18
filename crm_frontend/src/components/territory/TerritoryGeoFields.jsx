import React, { useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";

export default function TerritoryGeoFields({
  territoryType,
  values,
  onChange,
  regions = [],
  countriesList = [],
  divisions = [],
  divisionsLoading = false,
  savedFallback = null,
  disabled = false,
  onCreateRegion = null,
  onCreateDivision = null,
}) {
  const { region_id, country_id, administrative_division_id, countries = [] } = values || {};

  const countryById = useMemo(() => {
    const map = new Map();
    countriesList.forEach((c) => map.set(Number(c.id), c));
    return map;
  }, [countriesList]);

  const selectedDivision = useMemo(() => {
    if (!administrative_division_id) return null;
    const found = divisions.find((d) => Number(d.id) === Number(administrative_division_id));
    if (found) return found;
    if (
      savedFallback &&
      Number(savedFallback.administrative_division_id) === Number(administrative_division_id)
    ) {
      return {
        id: savedFallback.administrative_division_id,
        official_name: savedFallback.administrative_division_name || `Division #${savedFallback.administrative_division_id}`,
        administrative_level: savedFallback.administrative_level,
      };
    }
    return null;
  }, [administrative_division_id, divisions, savedFallback]);

  const hasSavedRegionFallback =
    region_id &&
    !regions.some((r) => Number(r.id) === Number(region_id)) &&
    savedFallback &&
    Number(savedFallback.region_id) === Number(region_id);

  const hasSavedDivisionFallback =
    administrative_division_id &&
    !divisions.some((d) => Number(d.id) === Number(administrative_division_id)) &&
    savedFallback &&
    Number(savedFallback.administrative_division_id) === Number(administrative_division_id);

  if (!territoryType) {
    return (
      <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
        <div
          style={{
            padding: "12px 14px",
            borderRadius: "8px",
            border: "1px dashed var(--clp-border, #cbd5e1)",
            fontSize: "12.5px",
            color: "var(--lp-text-muted, #64748b)",
          }}
        >
          Select a <strong>Territory Type</strong> above to configure its geographical mapping.
        </div>
      </div>
    );
  }

  const handleCountryChange = (nextCountryId) => {
    const parsed = nextCountryId ? Number(nextCountryId) : null;
    onChange({
      country_id: parsed,
      administrative_division_id: null,
    });
  };

  const handleAddCountryRow = () => {
    onChange({
      countries: [...countries, { country_id: "", remarks: "" }],
    });
  };

  const handleRemoveCountryRow = (idx) => {
    onChange({
      countries: countries.filter((_, i) => i !== idx),
    });
  };

  const handleCountryRowChange = (idx, field, val) => {
    const next = countries.map((row, i) => {
      if (i !== idx) return row;
      return {
        ...row,
        [field]: field === "country_id" ? (val ? Number(val) : "") : val,
      };
    });
    onChange({ countries: next });
  };

  const usedCountryIds = new Set(
    countries.map((c) => Number(c.country_id)).filter((id) => !Number.isNaN(id) && id > 0)
  );

  if (territoryType === "Geographical Region") {
    return (
      <div className="clp-form-group" data-fieldname="region_id" style={{ gridColumn: "1 / -1" }}>
        <label className="clp-label">
          <span>
            Region <span className="clp-required-star">*</span>
          </span>
        </label>
        <select
          className="clp-input clp-select"
          value={region_id || ""}
          onChange={(e) => {
            if (e.target.value === "__create_new__") {
              if (onCreateRegion) onCreateRegion();
            } else {
              onChange({ region_id: e.target.value ? Number(e.target.value) : null });
            }
          }}
          disabled={disabled}
          required
        >
          <option value="">Select Region...</option>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.region_name}
              {r.region_code ? ` (${r.region_code})` : ""}
              {r.is_active === false ? " [Inactive]" : ""}
            </option>
          ))}
          {hasSavedRegionFallback && (
            <option value={savedFallback.region_id}>
              {savedFallback.region_name || `Region #${savedFallback.region_id}`} [Saved / Inactive]
            </option>
          )}
          {!disabled && onCreateRegion && (
            <option value="__create_new__" style={{ color: "#2563eb", fontWeight: 600 }}>
              + Create New Region
            </option>
          )}
        </select>
        <span className="terr-hint-subtle">
          Shared geographical or commercial region from the global Region master.
        </span>
      </div>
    );
  }

  if (territoryType === "Country") {
    return (
      <div className="clp-form-group" data-fieldname="country_id" style={{ gridColumn: "1 / -1" }}>
        <label className="clp-label">
          <span>
            Country <span className="clp-required-star">*</span>
          </span>
        </label>
        <select
          className="clp-input clp-select"
          value={country_id || ""}
          onChange={(e) => handleCountryChange(e.target.value)}
          disabled={disabled}
          required
        >
          <option value="">Select Country...</option>
          {countriesList.map((c) => (
            <option key={c.id} value={c.id}>
              {c.country_name}
              {c.code ? ` (${c.code})` : ""}
            </option>
          ))}
        </select>
        <span className="terr-hint-subtle">
          Links this territory directly to a Country Master record.
        </span>
      </div>
    );
  }

  if (territoryType === "Administrative Area") {
    return (
      <>
        <div className="clp-form-group" data-fieldname="country_id">
          <label className="clp-label">
            <span>
              Country <span className="clp-required-star">*</span>
            </span>
          </label>
          <select
            className="clp-input clp-select"
            value={country_id || ""}
            onChange={(e) => handleCountryChange(e.target.value)}
            disabled={disabled}
            required
          >
            <option value="">Select Country...</option>
            {countriesList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.country_name}
                {c.code ? ` (${c.code})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="clp-form-group" data-fieldname="administrative_division_id">
          <label className="clp-label">
            <span>
              Administrative Division <span className="clp-required-star">*</span>
            </span>
          </label>
          <select
            className="clp-input clp-select"
            value={administrative_division_id || ""}
            onChange={(e) => {
              if (e.target.value === "__create_new__") {
                if (onCreateDivision) onCreateDivision(country_id);
              } else {
                onChange({
                  administrative_division_id: e.target.value ? Number(e.target.value) : null,
                });
              }
            }}
            disabled={disabled || !country_id || divisionsLoading}
            required
          >
            <option value="">
              {!country_id
                ? "Select Country first..."
                : divisionsLoading
                ? "Loading divisions..."
                : "Select Administrative Division..."}
            </option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.official_name}
                {d.official_code ? ` (${d.official_code})` : ""}
                {d.level_label ? ` - ${d.level_label}` : ` - Level ${d.administrative_level}`}
              </option>
            ))}
            {hasSavedDivisionFallback && (
              <option value={savedFallback.administrative_division_id}>
                {savedFallback.administrative_division_name ||
                  `Division #${savedFallback.administrative_division_id}`}{" "}
                [Saved / Inactive]
              </option>
            )}
            {!disabled && country_id && onCreateDivision && (
              <option value="__create_new__" style={{ color: "#2563eb", fontWeight: 600 }}>
                + Create New Administrative Division
              </option>
            )}
          </select>
        </div>

        <div className="clp-form-group" data-fieldname="administrative_level">
          <label className="clp-label">
            <span>Administrative Level</span>
          </label>
          <input
            type="text"
            className="clp-input"
            value={
              selectedDivision?.administrative_level != null
                ? `Level ${selectedDivision.administrative_level}${
                    selectedDivision.level_label ? ` (${selectedDivision.level_label})` : ""
                  }`
                : ""
            }
            placeholder="Auto-populated from division"
            readOnly
            disabled
          />
        </div>
      </>
    );
  }

  if (territoryType === "Multiple Countries") {
    return (
      <div className="clp-form-group" data-fieldname="countries" style={{ gridColumn: "1 / -1" }}>
        <label className="clp-label">
          <span>
            Member Countries <span className="clp-required-star">*</span>
          </span>
        </label>
        <div style={{ width: "100%", overflowX: "auto" }}>
          <table className="terr-stages-table">
            <thead>
              <tr>
                <th style={{ width: "44px" }}>No.</th>
                <th>Country *</th>
                <th style={{ width: "130px" }}>Country Code</th>
                <th>Remarks</th>
                {!disabled && <th style={{ width: "54px", textAlign: "center" }}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {countries.length === 0 ? (
                <tr>
                  <td colSpan={disabled ? 4 : 5} className="terr-empty-state">
                    No countries added. At least two unique countries are required.
                  </td>
                </tr>
              ) : (
                countries.map((row, idx) => {
                  const selectedCountry = row.country_id ? countryById.get(Number(row.country_id)) : null;
                  return (
                    <tr key={idx}>
                      <td style={{ fontWeight: 700, color: "#64748b" }}>#{idx + 1}</td>
                      <td>
                        <select
                          className="clp-input clp-select"
                          style={{ height: "36px", fontSize: "13px" }}
                          value={row.country_id || ""}
                          onChange={(e) => handleCountryRowChange(idx, "country_id", e.target.value)}
                          disabled={disabled}
                        >
                          <option value="">Select Country...</option>
                          {countriesList.map((c) => {
                            const takenElsewhere =
                              usedCountryIds.has(Number(c.id)) && Number(row.country_id) !== Number(c.id);
                            return (
                              <option key={c.id} value={c.id} disabled={takenElsewhere}>
                                {c.country_name}
                                {takenElsewhere ? " (Already added)" : ""}
                              </option>
                            );
                          })}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          className="clp-input"
                          style={{ height: "36px", fontSize: "13px" }}
                          value={selectedCountry?.code || row.country_code || ""}
                          placeholder="-"
                          readOnly
                          disabled
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="clp-input"
                          style={{ height: "36px", fontSize: "13px" }}
                          value={row.remarks || ""}
                          onChange={(e) => handleCountryRowChange(idx, "remarks", e.target.value)}
                          placeholder="Optional remarks..."
                          disabled={disabled}
                        />
                      </td>
                      {!disabled && (
                        <td style={{ textAlign: "center" }}>
                          <button
                            type="button"
                            className="terr-del-btn terr-btn-remove"
                            onClick={() => handleRemoveCountryRow(idx)}
                            title="Remove Country"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {!disabled && (
          <div style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "12px" }}>
            <button type="button" className="terr-add-btn" onClick={handleAddCountryRow}>
              <Plus size={14} strokeWidth={2.5} />
              Add Country
            </button>
            <span className="terr-hint-subtle" style={{ margin: 0 }}>
              Select at least 2 unique countries.
            </span>
          </div>
        )}
      </div>
    );
  }

  // Custom Territory: optional Region, Country, and Administrative Division
  return (
    <>
      <div className="clp-form-group" data-fieldname="region_id">
        <label className="clp-label">
          <span>Region (Optional)</span>
        </label>
        <select
          className="clp-input clp-select"
          value={region_id || ""}
          onChange={(e) => {
            if (e.target.value === "__create_new__") {
              if (onCreateRegion) onCreateRegion();
            } else {
              onChange({ region_id: e.target.value ? Number(e.target.value) : null });
            }
          }}
          disabled={disabled}
        >
          <option value="">None</option>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.region_name}
              {r.is_active === false ? " [Inactive]" : ""}
            </option>
          ))}
          {hasSavedRegionFallback && (
            <option value={savedFallback.region_id}>
              {savedFallback.region_name || `Region #${savedFallback.region_id}`} [Saved / Inactive]
            </option>
          )}
          {!disabled && onCreateRegion && (
            <option value="__create_new__" style={{ color: "#2563eb", fontWeight: 600 }}>
              + Create New Region
            </option>
          )}
        </select>
      </div>

      <div className="clp-form-group" data-fieldname="country_id">
        <label className="clp-label">
          <span>Country (Optional)</span>
        </label>
        <select
          className="clp-input clp-select"
          value={country_id || ""}
          onChange={(e) => handleCountryChange(e.target.value)}
          disabled={disabled}
        >
          <option value="">None</option>
          {countriesList.map((c) => (
            <option key={c.id} value={c.id}>
              {c.country_name}
              {c.code ? ` (${c.code})` : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="clp-form-group" data-fieldname="administrative_division_id">
        <label className="clp-label">
          <span>Administrative Division (Optional)</span>
        </label>
        <select
          className="clp-input clp-select"
          value={administrative_division_id || ""}
          onChange={(e) => {
            if (e.target.value === "__create_new__") {
              if (onCreateDivision) onCreateDivision(country_id);
            } else {
              onChange({
                administrative_division_id: e.target.value ? Number(e.target.value) : null,
              });
            }
          }}
          disabled={disabled || !country_id || divisionsLoading}
        >
          <option value="">
            {!country_id
              ? "Select Country first (optional)..."
              : divisionsLoading
              ? "Loading divisions..."
              : "None"}
          </option>
          {divisions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.official_name}
              {d.official_code ? ` (${d.official_code})` : ""}
            </option>
          ))}
          {hasSavedDivisionFallback && (
            <option value={savedFallback.administrative_division_id}>
              {savedFallback.administrative_division_name ||
                `Division #${savedFallback.administrative_division_id}`}{" "}
              [Saved / Inactive]
            </option>
          )}
          {!disabled && country_id && onCreateDivision && (
            <option value="__create_new__" style={{ color: "#2563eb", fontWeight: 600 }}>
              + Create New Administrative Division
            </option>
          )}
        </select>
      </div>
    </>
  );
}
