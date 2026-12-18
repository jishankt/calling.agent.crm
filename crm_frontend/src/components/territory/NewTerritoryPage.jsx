import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Plus,
  Trash2,
  MapPin,
  Globe,
  Layers,
  Settings,
  MoreVertical,
} from "lucide-react";
import {
  TERRITORY_TYPES,
  createTerritory,
  getAdministrativeDivisionsByCountry,
  getParentTerritories,
  isTransactionEligibleTerritory,
  listCountries,
  listRegions,
} from "../../services/territoryService";
import TerritoryGeoFields from "./TerritoryGeoFields";
import ItemGroupCreate from "../item/ItemGroupCreate";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import ToggleSwitch from "../common/ToggleSwitch";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

function SearchableDropdown({ options = [], value, onChange, placeholder, loading = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter((opt) =>
    (opt || "").toString().toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  return (
    <div style={{ position: "relative", width: "100%" }} ref={dropdownRef}>
      <input
        ref={inputRef}
        type="text"
        className="clp-input"
        value={isOpen ? searchTerm : value || ""}
        onClick={() => !loading && setIsOpen(true)}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          if (!isOpen) setIsOpen(true);
        }}
        placeholder={loading ? "Loading..." : placeholder}
        disabled={loading}
      />
      {isOpen && (
        <div
          className="terr-dropdown-menu"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            borderRadius: "8px",
            margin: "4px 0 0 0",
            zIndex: 50,
            maxHeight: "200px",
            overflowY: "auto",
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
          }}
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.slice(0, 50).map((opt) => (
              <div
                key={opt}
                className="terr-dropdown-item"
                style={{
                  padding: "9px 14px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: 500,
                }}
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                  setSearchTerm("");
                }}
              >
                {opt}
              </div>
            ))
          ) : (
            <div
              style={{
                padding: "10px 14px",
                color: "#94a3b8",
                fontSize: "12px",
              }}
            >
              No results found
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function NewTerritoryPage({ isOpen = true, onClose, close, onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [territoryName, setTerritoryName] = useState("");
  const [territoryCode, setTerritoryCode] = useState("");
  const [territoryType, setTerritoryType] = useState("");
  const [parentTerritoryId, setParentTerritoryId] = useState("");
  const [description, setDescription] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [manager, setManager] = useState("");
  const [geoState, setGeoState] = useState({
    region_id: null,
    country_id: null,
    administrative_division_id: null,
    countries: [],
  });
  const [targets, setTargets] = useState([]);
  const [allTerritories, setAllTerritories] = useState([]);
  const [regionsList, setRegionsList] = useState([]);
  const [countriesList, setCountriesList] = useState([]);
  const [divisionsList, setDivisionsList] = useState([]);
  const [divisionsLoading, setDivisionsLoading] = useState(false);
  const [customFields, setCustomFields] = useState({});
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const territoryCustom = useDocTypeCustomization("Territory", {
    form: {
      territory_name: territoryName,
      territory_code: territoryCode,
      territory_type: territoryType,
      parent_territory_id: parentTerritoryId || null,
      description,
      is_group: isGroup,
      is_active: isActive,
      effective_from: effectiveFrom || null,
      effective_to: effectiveTo || null,
      territory_manager: manager,
      targets,
      custom_fields: customFields,
    },
    setForm: (updater) => {
      if (typeof updater === "function") {
        const next = updater({
          territory_name: territoryName,
          territory_code: territoryCode,
          territory_type: territoryType,
          parent_territory_id: parentTerritoryId || null,
          description,
          is_group: isGroup,
          is_active: isActive,
          effective_from: effectiveFrom || null,
          effective_to: effectiveTo || null,
          territory_manager: manager,
          targets,
          custom_fields: customFields,
        });
        if (next && next.custom_fields) setCustomFields(next.custom_fields);
      } else if (updater && updater.custom_fields) {
        setCustomFields(updater.custom_fields);
      }
    },
    custom_fields: customFields,
  });

  const handleOpenCustomize = () => {
    const formEl = document.getElementById("territory-form");
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setCustomFields((prev) => ({
      ...(prev || {}),
      [fieldname]: value,
    }));
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = territoryCustom?.getSectionCustomFields(sectionKey) || [];
    return fields.map((cf) => (
      <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname}>
        <DynamicCustomField
          field={cf}
          value={customFields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={cf.read_only}
        />
      </div>
    ));
  };

  const [itemGroups, setItemGroups] = useState([]);
  const [itemGroupsLoading, setItemGroupsLoading] = useState(false);
  const [showItemGroupModal, setShowItemGroupModal] = useState(false);
  const [editingTargetIdx, setEditingTargetIdx] = useState(null);

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (close) {
      close();
    } else if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/territories");
    }
  };

  useEffect(() => {
    if (isOpen) {
      const draftKey = `territoryDraft:${location.pathname}`;
      const savedDraftRaw = sessionStorage.getItem(draftKey);
      let draft = null;
      if (savedDraftRaw) {
        try {
          draft = JSON.parse(savedDraftRaw);
        } catch {
          draft = null;
        }
        sessionStorage.removeItem(draftKey);
      }

      if (draft) {
        if (draft.territoryName !== undefined) setTerritoryName(draft.territoryName);
        if (draft.territoryCode !== undefined) setTerritoryCode(draft.territoryCode);
        if (draft.territoryType !== undefined) setTerritoryType(draft.territoryType);
        if (draft.parentTerritoryId !== undefined) setParentTerritoryId(draft.parentTerritoryId);
        if (draft.description !== undefined) setDescription(draft.description);
        if (draft.isGroup !== undefined) setIsGroup(draft.isGroup);
        if (draft.isActive !== undefined) setIsActive(draft.isActive);
        if (draft.effectiveFrom !== undefined) setEffectiveFrom(draft.effectiveFrom);
        if (draft.effectiveTo !== undefined) setEffectiveTo(draft.effectiveTo);
        if (draft.manager !== undefined) setManager(draft.manager);
        if (draft.geoState !== undefined) setGeoState(draft.geoState);
        if (draft.targets !== undefined) setTargets(draft.targets);
        if (draft.customFields !== undefined) setCustomFields(draft.customFields);
      } else {
        setTerritoryName("");
        setTerritoryCode("");
        setTerritoryType("");
        setParentTerritoryId("");
        setDescription("");
        setIsGroup(false);
        setIsActive(true);
        setEffectiveFrom("");
        setEffectiveTo("");
        setManager("");
        setGeoState({
          region_id: null,
          country_id: null,
          administrative_division_id: null,
          countries: [],
        });
        setTargets([]);
        setCustomFields({});
        setError("");
        setSuccess("");
      }

      const newRegionId = sessionStorage.getItem("newlyCreatedRegionId");
      if (newRegionId) {
        sessionStorage.removeItem("newlyCreatedRegionId");
        setGeoState((prev) => ({ ...prev, region_id: Number(newRegionId) }));
      }

      const newDivId = sessionStorage.getItem("newlyCreatedDivisionId");
      const newDivCountryId = sessionStorage.getItem("newlyCreatedDivisionCountryId");
      if (newDivId) {
        sessionStorage.removeItem("newlyCreatedDivisionId");
        sessionStorage.removeItem("newlyCreatedDivisionCountryId");
        setGeoState((prev) => ({
          ...prev,
          country_id: newDivCountryId ? Number(newDivCountryId) : prev.country_id,
          administrative_division_id: Number(newDivId),
        }));
      }

      fetchTerritories();
      fetchCountries();
      fetchRegions();
      fetchItemGroups();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!geoState.country_id) {
      setDivisionsList([]);
      return;
    }
    let cancelled = false;
    setDivisionsLoading(true);
    getAdministrativeDivisionsByCountry(geoState.country_id, { is_active: true })
      .then((data) => {
        if (!cancelled) setDivisionsList(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Failed to fetch administrative divisions", err);
        if (!cancelled) setDivisionsList([]);
      })
      .finally(() => {
        if (!cancelled) setDivisionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [geoState.country_id]);

  const fetchItemGroups = async () => {
    setItemGroupsLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const { API_BASE_URL } = await import("../../config");
      const response = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : data?.data || [];
        setItemGroups(list.map((g) => g.name || g.item_group_name).filter(Boolean));
      }
    } catch (err) {
      console.error("Failed to fetch item groups", err);
    } finally {
      setItemGroupsLoading(false);
    }
  };

  const fetchCountries = async () => {
    try {
      const data = await listCountries();
      setCountriesList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRegions = async () => {
    try {
      const data = await listRegions({ is_active: true });
      setRegionsList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTerritories = async () => {
    try {
      const data = await getParentTerritories({ is_active: true });
      setAllTerritories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const saveDraftAndNavigate = (targetPath, extraState = {}) => {
    const draftKey = `territoryDraft:${location.pathname}`;
    if (onClose) {
      sessionStorage.setItem("reopenNewTerritoryModal", "1");
    }
    sessionStorage.setItem(
      draftKey,
      JSON.stringify({
        territoryName,
        territoryCode,
        territoryType,
        parentTerritoryId,
        description,
        isGroup,
        isActive,
        effectiveFrom,
        effectiveTo,
        manager,
        geoState,
        targets,
        customFields,
      })
    );
    navigate(targetPath, {
      state: {
        returnUrl: location.pathname,
        ...extraState,
      },
    });
  };

  const handleTerritoryTypeChange = (nextType) => {
    setTerritoryType(nextType);
    setGeoState((prev) => {
      if (nextType === "Geographical Region") {
        return { region_id: prev.region_id, country_id: null, administrative_division_id: null, countries: [] };
      }
      if (nextType === "Country") {
        return { region_id: null, country_id: prev.country_id, administrative_division_id: null, countries: [] };
      }
      if (nextType === "Administrative Area") {
        return { region_id: null, country_id: prev.country_id, administrative_division_id: null, countries: [] };
      }
      if (nextType === "Multiple Countries") {
        return {
          region_id: null,
          country_id: null,
          administrative_division_id: null,
          countries:
            prev.countries && prev.countries.length > 0
              ? prev.countries
              : [
                  { country_id: "", remarks: "" },
                  { country_id: "", remarks: "" },
                ],
        };
      }
      if (nextType === "Custom Territory") {
        return {
          region_id: prev.region_id,
          country_id: prev.country_id,
          administrative_division_id: prev.administrative_division_id,
          countries: [],
        };
      }
      return { region_id: null, country_id: null, administrative_division_id: null, countries: [] };
    });
  };

  const addTarget = () => {
    setTargets([
      ...targets,
      {
        item_group: "",
        fiscal_year: new Date().getFullYear().toString(),
        target_qty: 0,
        target_amount: 0,
      },
    ]);
  };

  const removeTarget = (index) => {
    setTargets(targets.filter((_, i) => i !== index));
  };

  const handleTargetChange = (index, field, value) => {
    const newTargets = [...targets];
    newTargets[index][field] = value;
    setTargets(newTargets);
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!territoryName.trim()) {
      setError("Territory Name is required.");
      return;
    }
    if (!territoryType) {
      setError("Territory Type is required.");
      return;
    }
    if (effectiveFrom && effectiveTo && effectiveTo < effectiveFrom) {
      setError("Effective Until date must be on or after Effective From date.");
      return;
    }

    if (territoryType === "Geographical Region" && !geoState.region_id) {
      setError("Region is required for Geographical Region territory.");
      return;
    }
    if (territoryType === "Country" && !geoState.country_id) {
      setError("Country is required for Country territory.");
      return;
    }
    if (
      territoryType === "Administrative Area" &&
      (!geoState.country_id || !geoState.administrative_division_id)
    ) {
      setError("Both Country and Administrative Division are required for Administrative Area.");
      return;
    }

    let multipleCountriesPayload = null;
    if (territoryType === "Multiple Countries") {
      const validRows = (geoState.countries || []).filter((r) => Number(r.country_id) > 0);
      const uniqueIds = new Set(validRows.map((r) => Number(r.country_id)));
      if (uniqueIds.size < 2 || validRows.length !== uniqueIds.size) {
        setError("Multiple Countries requires at least two unique countries.");
        return;
      }
      multipleCountriesPayload = validRows.map((r) => ({
        country_id: Number(r.country_id),
        remarks: r.remarks?.trim() || null,
      }));
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        territory_name: territoryName.trim(),
        territory_code: territoryCode.trim() || null,
        territory_type: territoryType,
        parent_territory_id: parentTerritoryId ? Number(parentTerritoryId) : null,
        description: description.trim() || null,
        is_group: isGroup,
        is_active: isActive,
        effective_from: effectiveFrom || null,
        effective_to: effectiveTo || null,
        territory_manager: manager.trim() || null,
        region_id:
          territoryType === "Geographical Region" || territoryType === "Custom Territory"
            ? geoState.region_id || null
            : null,
        country_id:
          territoryType === "Country" ||
          territoryType === "Administrative Area" ||
          territoryType === "Custom Territory"
            ? geoState.country_id || null
            : null,
        administrative_division_id:
          territoryType === "Administrative Area" || territoryType === "Custom Territory"
            ? geoState.administrative_division_id || null
            : null,
        countries: territoryType === "Multiple Countries" ? multipleCountriesPayload : null,
        targets: targets.map((t) => ({
          item_group: t.item_group || "",
          fiscal_year: String(t.fiscal_year || ""),
          target_qty: Number(t.target_qty) || 0,
          target_amount: Number(t.target_amount) || 0,
        })),
        custom_fields: customFields || {},
      };

      const saved = await createTerritory(payload);
      const createdName = saved.territory_name || territoryName;
      const eligible = isTransactionEligibleTerritory(saved) ? "1" : "0";
      if (location.state?.returnUrl) {
        sessionStorage.setItem("newlyCreatedTerritory", createdName);
        sessionStorage.setItem("newlyCreatedTerritoryEligible", eligible);
      }
      if (location.state?.returnUrl || location.state?.returnTo) {
        if (saved?.id) {
          sessionStorage.setItem("newlyCreatedTerritoryId", String(saved.id));
        }
        if (createdName) {
          sessionStorage.setItem("newlyCreatedTerritoryName", createdName);
        }
        sessionStorage.setItem("newlyCreatedTerritoryEligible", eligible);
      }
      setSuccess("Territory established successfully.");
      if (onSuccess) {
        onSuccess(createdName, saved);
      }
      setTimeout(() => {
        setLoading(false);
        if (location.state?.returnUrl) {
          navigate(location.state.returnUrl);
        } else {
          handleClose();
        }
      }, 400);
    } catch (err) {
      setError(err.message || "Failed to save territory");
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      <style>{`
        /* Full-screen CLP Overlay */
        .wh-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 99999;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: var(--clp-bg, #0b0e17);
        }

        .wh-modal-overlay .clp-page {
          height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #0b0e17);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        .wh-modal-overlay .clp-container {
          width: 100% !important;
          max-width: 100% !important;
        }

        .wh-modal-overlay .clp-main-content-layout {
          display: flex !important;
          flex-direction: column !important;
          width: 100% !important;
          grid-template-columns: none !important;
        }

        .wh-modal-overlay .clp-form-column {
          width: 100% !important;
          max-width: 100% !important;
        }

        .wh-modal-overlay .clp-section-card {
          width: 100% !important;
        }

        .wh-modal-overlay .clp-label {
          display: flex !important;
          align-items: center !important;
          justify-content: flex-start !important;
          gap: 3px !important;
        }

        /* Alert notifications */
        .wh-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 12.5px;
          font-weight: 500;
          margin-bottom: 14px;
        }

        .wh-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #ecfdf5;
          border: 1px solid #a7f3d0;
          color: #047857;
          font-size: 12.5px;
          font-weight: 500;
          margin-bottom: 14px;
        }

        .wh-spinner {
          width: 13px;
          height: 13px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;
          border-top-color: #ffffff;
          animation: whSpin 0.75s linear infinite;
          display: inline-block;
        }

        @keyframes whSpin {
          to { transform: rotate(360deg); }
        }

        /* 3D Primary Button */
        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
          position: relative;
          border-radius: 100em;
          background-color: rgba(0, 0, 0, 0.75);
          box-shadow:
            -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25),
            0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }

        .primary-btn-3d::after {
          content: "";
          position: absolute;
          z-index: 0;
          width: calc(100% + 0.3em);
          height: calc(100% + 0.3em);
          top: -0.15em;
          left: -0.15em;
          border-radius: inherit;
          background: linear-gradient(
            -135deg,
            rgba(5, 5, 5, 0.5),
            transparent 20%,
            transparent 100%
          );
          filter: blur(0.0125em);
          opacity: 0.25;
          mix-blend-mode: multiply;
        }

        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          transition: box-shadow 300ms ease;
          will-change: box-shadow;
          box-shadow:
            0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1),
            0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5),
            0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
        }

        .primary-btn-3d:hover .button-outer {
          box-shadow:
            0 0 0 0 rgba(5, 5, 5, 1),
            0 0 0 0 rgba(5, 5, 5, 0.5),
            0 0 0 0 rgba(5, 5, 5, 0.25);
        }

        .primary-btn-3d .button-inner {
          --inset: 0.035em;
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 0 13px !important;
          height: 30px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          box-sizing: border-box !important;
          white-space: nowrap !important;
          background-image: linear-gradient(
            135deg,
            #1e293b,
            #0f172a
          );
          border: 1px solid rgba(255, 255, 255, 0.15);
          transition:
            box-shadow 300ms ease,
            clip-path 250ms ease,
            background-image 250ms ease,
            transform 250ms ease;
          will-change: box-shadow, clip-path, background-image, transform;
          overflow: clip;
          clip-path: inset(0 0 0 0 round 100em);
        }

        .primary-btn-3d:hover .button-inner {
          clip-path: inset(
            clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
              clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em
          );
        }

        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: "Inter", sans-serif;
          letter-spacing: -0.02em;
          font-weight: 700;
          font-size: 12px !important;
          color: #ffffff;
          display: flex;
          align-items: center;
          gap: 5px !important;
          white-space: nowrap !important;
          word-break: keep-all !important;
          flex-shrink: 0 !important;
          transition: transform 250ms ease;
          will-change: transform;
          text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
          user-select: none;
        }

        .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
        .primary-btn-3d:active .button-inner { transform: scale(0.975); }

        .terr-hint-subtle {
          font-size: 12px;
          color: #64748b;
          margin-top: 4px;
          display: block;
          font-weight: 400;
          line-height: 1.4;
        }

        /* Targets Table */
        .terr-stages-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .terr-stages-table th {
          padding: 8px 12px;
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid var(--clp-border, #1e2638);
        }

        .terr-stages-table td {
          padding: 6px 12px;
          font-size: 12px;
          border-bottom: 1px solid var(--clp-border-subtle, #1a2234);
          vertical-align: middle;
        }

        .terr-empty-state {
          text-align: center;
          padding: 16px 12px !important;
          color: #64748b;
          font-size: 12px !important;
          font-weight: 500;
          line-height: 1.4;
        }

        .terr-add-btn {
          height: 32px;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 8px;
          padding: 0 12px;
          font-size: 12px;
          font-weight: 600;
          color: #38bdf8;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
          margin-top: 12px;
        }

        .terr-add-btn:hover {
          background: #1e293b;
          border-color: #38bdf8;
        }

        .terr-del-btn {
          background: transparent;
          border: none;
          color: #64748b;
          cursor: pointer;
          padding: 6px;
          border-radius: 6px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .terr-del-btn:hover {
          color: #ef4444;
          background: rgba(239, 68, 68, 0.15);
        }

        .terr-dropdown-menu {
          background: #ffffff;
          border: 1px solid #e2e8f0;
        }

        .terr-dropdown-item {
          color: #0f172a;
          border-bottom: 1px solid #f1f5f9;
        }

        .terr-dropdown-item:hover {
          background: #f8fafc;
          color: #2563eb;
        }

        html[data-theme="dark"] .terr-dropdown-menu,
        [data-theme="dark"] .terr-dropdown-menu,
        .dark .terr-dropdown-menu {
          background: #151d27 !important;
          border-color: #263044 !important;
        }

        html[data-theme="dark"] .terr-dropdown-item,
        [data-theme="dark"] .terr-dropdown-item,
        .dark .terr-dropdown-item {
          color: #f8fafc !important;
          border-bottom-color: #1e2638 !important;
        }

        html[data-theme="dark"] .terr-dropdown-item:hover,
        [data-theme="dark"] .terr-dropdown-item:hover,
        .dark .terr-dropdown-item:hover {
          background: #1e293b !important;
          color: #38bdf8 !important;
        }

        /* Light Theme Overrides */
        html[data-theme="light"] .wh-modal-overlay .clp-page,
        [data-theme="light"] .wh-modal-overlay .clp-page {
          background: #f8fafc !important;
        }

        html[data-theme="light"] .terr-hint-subtle,
        [data-theme="light"] .terr-hint-subtle {
          color: #64748b !important;
        }

        html[data-theme="light"] .terr-stages-table th,
        [data-theme="light"] .terr-stages-table th {
          border-bottom-color: #e2e8f0 !important;
          color: #64748b !important;
        }

        html[data-theme="light"] .terr-stages-table td,
        [data-theme="light"] .terr-stages-table td {
          border-bottom-color: #f1f5f9 !important;
        }

        html[data-theme="light"] .terr-add-btn,
        [data-theme="light"] .terr-add-btn {
          background: #f8fafc !important;
          border-color: #cbd5e1 !important;
          color: #2563eb !important;
        }

        html[data-theme="light"] .terr-add-btn:hover,
        [data-theme="light"] .terr-add-btn:hover {
          background: #eff6ff !important;
          border-color: #2563eb !important;
        }

        html[data-theme="light"] .terr-dropdown-menu,
        [data-theme="light"] .terr-dropdown-menu {
          background: #ffffff !important;
          border-color: #e2e8f0 !important;
        }

        html[data-theme="light"] .terr-dropdown-item,
        [data-theme="light"] .terr-dropdown-item {
          color: #0f172a !important;
          border-bottom-color: #f1f5f9 !important;
        }

        html[data-theme="light"] .terr-dropdown-item:hover,
        [data-theme="light"] .terr-dropdown-item:hover {
          background: #f8fafc !important;
          color: #2563eb !important;
        }

        .terr-cancel-btn {
          background: #dc2626 !important;
          color: #ffffff !important;
          border: 1px solid #b91c1c !important;
          box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2) !important;
        }

        .terr-cancel-btn:hover:not(:disabled) {
          background: #b91c1c !important;
          color: #ffffff !important;
          border-color: #991b1b !important;
          box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35) !important;
        }

        [data-theme="dark"] .terr-cancel-btn,
        html[data-theme="dark"] .terr-cancel-btn {
          background: #dc2626 !important;
          color: #ffffff !important;
          border: 1px solid #ef4444 !important;
        }

        [data-theme="dark"] .terr-cancel-btn:hover:not(:disabled),
        html[data-theme="dark"] .terr-cancel-btn:hover:not(:disabled) {
          background: #ef4444 !important;
          color: #ffffff !important;
        }
      `}</style>

      <div className="wh-modal-overlay">
        <div className="clp-page">
          {/* Header */}
          <header className="clp-header">
            <div className="clp-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={handleClose}
                title="Go Back"
              >
                <div className="green-box">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 1024 1024"
                    className="back-arrow-icon"
                  >
                    <path
                      d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                      fill="#ffffff"
                    />
                    <path
                      d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                      fill="#ffffff"
                    />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <div className="clp-title-row">
                <h1 className="clp-title">
                  New {getDoctypeAlias("Territory")}
                </h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  Not Saved
                </span>
              </div>
            </div>

            <div className="clp-header-actions">
              <div style={{ position: "relative" }}>
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  style={{
                    padding: "6px 8px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "6px",
                  }}
                  onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                  title="More Actions"
                >
                  <MoreVertical size={16} />
                </button>
                {isMoreMenuOpen && (
                  <div
                    className="terr-dropdown-menu"
                    style={{
                      position: "absolute",
                      top: "100%",
                      right: 0,
                      marginTop: "4px",
                      borderRadius: "8px",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
                      zIndex: 1000,
                      minWidth: "160px",
                      overflow: "hidden",
                    }}
                  >
                    <button
                      type="button"
                      className="terr-dropdown-item"
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        background: "transparent",
                        border: "none",
                        fontSize: "13px",
                        fontWeight: 500,
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        handleOpenCustomize();
                      }}
                    >
                      <Settings size={14} />
                      <span>Customize Form</span>
                    </button>
                  </div>
                )}
              </div>
              <button
                type="button"
                className="clp-btn clp-btn-action clp-btn-cancel terr-cancel-btn"
                onClick={handleClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSave}
                disabled={loading}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {loading ? (
                        <>
                          <div className="wh-spinner" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} strokeWidth={2.5} />
                          <span>Save {getDoctypeAlias("Territory")}</span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>
            </div>
          </header>

          {/* Main scrollable workspace */}
          <div className="clp-workspace">
            <div className="clp-container">
              <div className="clp-main-content-layout">
                <div className="clp-form-column" id="territory-form">
                  {error && (
                    <div className="wh-alert-error">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span>{error}</span>
                    </div>
                  )}
                  {success && (
                    <div className="wh-alert-success">
                      <CheckCircle2 size={16} />
                      <span>{success}</span>
                    </div>
                  )}

                  {/* Section 01: Basic Information */}
                  <div className="clp-section-card" data-section="territory_details">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            Primary Information
                          </h3>
                          <p className="clp-section-desc">
                            Geographic identifiers, manager assignment, and hierarchy configuration
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div
                        className="clp-grid-2 clp-section-fields-grid"
                        data-section-grid="true"
                        style={{
                          width: "100%",
                        }}
                      >
                        {!territoryCustom?.isFieldHidden("territory_name") && (
                          <div
                            className="clp-form-group"
                            data-fieldname="territory_name"
                            data-fieldtype="Data"
                            data-original-label="Territory Identifier"
                          >
                            <label className="clp-label">
                              <span>
                                {territoryCustom?.getFieldLabel?.("territory_name", "Territory Identifier") || "Territory Identifier"}{" "}
                                {(territoryCustom?.isFieldRequired("territory_name") ?? true) && (
                                  <span className="clp-required-star">*</span>
                                )}
                              </span>
                            </label>
                            <input
                              type="text"
                              className="clp-input"
                              value={territoryName}
                              onChange={(e) => setTerritoryName(e.target.value)}
                              placeholder="e.g., North America, Western Europe, Kerala South"
                              autoFocus
                              required
                              disabled={territoryCustom?.isFieldReadOnly("territory_name")}
                            />
                            <span className="terr-hint-subtle">
                              Unique identifier for geographic sales attribution and analytics.
                            </span>
                          </div>
                        )}

                        {!territoryCustom?.isFieldHidden("territory_code") && (
                          <div
                            className="clp-form-group"
                            data-fieldname="territory_code"
                            data-fieldtype="Data"
                            data-original-label="Territory Code"
                          >
                            <label className="clp-label">
                              <span>
                                {territoryCustom?.getFieldLabel?.("territory_code", "Territory Code") || "Territory Code"}
                              </span>
                            </label>
                            <input
                              type="text"
                              className="clp-input"
                              value={territoryCode}
                              onChange={(e) => setTerritoryCode(e.target.value)}
                              placeholder="e.g., MEA-01, IN-KL"
                              disabled={territoryCustom?.isFieldReadOnly("territory_code")}
                            />
                          </div>
                        )}

                        <div
                          className="clp-form-group"
                          data-fieldname="territory_type"
                          data-fieldtype="Select"
                          data-original-label="Territory Type"
                        >
                          <label className="clp-label">
                            <span>
                              Territory Type <span className="clp-required-star">*</span>
                            </span>
                          </label>
                          <select
                            className="clp-input clp-select"
                            value={territoryType}
                            onChange={(e) => handleTerritoryTypeChange(e.target.value)}
                            required
                          >
                            <option value="">Select Territory Type...</option>
                            {TERRITORY_TYPES.map((typeOption) => (
                              <option key={typeOption} value={typeOption}>
                                {typeOption}
                              </option>
                            ))}
                          </select>
                        </div>

                        <TerritoryGeoFields
                          territoryType={territoryType}
                          values={geoState}
                          onChange={(patch) => setGeoState((prev) => ({ ...prev, ...patch }))}
                          regions={regionsList}
                          countriesList={countriesList}
                          divisions={divisionsList}
                          divisionsLoading={divisionsLoading}
                          onCreateRegion={() => saveDraftAndNavigate("/regions/new")}
                          onCreateDivision={(cid) =>
                            saveDraftAndNavigate("/administrative-divisions/new", {
                              defaultCountryId: cid || "",
                            })
                          }
                        />

                        {!territoryCustom?.isFieldHidden("territory_manager") && (
                          <div
                            className="clp-form-group"
                            data-fieldname="territory_manager"
                            data-fieldtype="Data"
                            data-original-label="Territory Manager"
                          >
                            <label className="clp-label">
                              {territoryCustom?.getFieldLabel?.("territory_manager", "Territory Manager") || "Territory Manager"}{" "}
                              {territoryCustom?.isFieldRequired("territory_manager") && (
                                <span className="clp-required-star">*</span>
                              )}
                            </label>
                            <input
                              type="text"
                              className="clp-input"
                              value={manager}
                              onChange={(e) => setManager(e.target.value)}
                              placeholder="Lead Manager Name or Email"
                              disabled={territoryCustom?.isFieldReadOnly("territory_manager")}
                            />
                          </div>
                        )}

                        {!territoryCustom?.isFieldHidden("parent_territory") && (
                          <div
                            className="clp-form-group"
                            data-fieldname="parent_territory_id"
                            data-fieldtype="Link"
                            data-original-label="Parent Territory"
                          >
                            <label className="clp-label">
                              {territoryCustom?.getFieldLabel?.("parent_territory", "Parent Territory") || "Parent Territory"}
                            </label>
                            <select
                              className="clp-input clp-select"
                              value={parentTerritoryId}
                              onChange={(e) => setParentTerritoryId(e.target.value)}
                              disabled={territoryCustom?.isFieldReadOnly("parent_territory")}
                            >
                              <option value="">Top Level (Root)</option>
                              {allTerritories.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.territory_name} ({t.territory_type})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="clp-form-group" data-fieldname="effective_from">
                          <label className="clp-label">
                            <span>Effective From</span>
                          </label>
                          <input
                            type="date"
                            className="clp-input"
                            value={effectiveFrom}
                            onChange={(e) => setEffectiveFrom(e.target.value)}
                          />
                        </div>

                        <div className="clp-form-group" data-fieldname="effective_to">
                          <label className="clp-label">
                            <span>Effective Until</span>
                          </label>
                          <input
                            type="date"
                            className="clp-input"
                            value={effectiveTo}
                            onChange={(e) => setEffectiveTo(e.target.value)}
                          />
                        </div>

                        <div className="clp-form-group" data-fieldname="description" style={{ gridColumn: "1 / -1" }}>
                          <label className="clp-label">
                            <span>Description</span>
                          </label>
                          <textarea
                            className="clp-input"
                            rows={2}
                            style={{ height: "auto", padding: "8px 12px", resize: "vertical" }}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Optional notes or scope description..."
                          />
                        </div>

                        <div className="clp-form-group" data-fieldname="is_active">
                          <ToggleSwitch
                            id="territory-new-is-active"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            label="Active Territory"
                          />
                        </div>

                        {!territoryCustom?.isFieldHidden("is_group") && (
                          <div
                            className="clp-form-group"
                            data-fieldname="is_group"
                            data-fieldtype="Check"
                            data-original-label="Group Territory"
                          >
                            <label
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                                fontSize: "13px",
                                fontWeight: 500,
                                color: "inherit",
                                marginTop: "4px",
                              }}
                            >
                              <ToggleSwitch
                                id="territory-new-is-group"
                                checked={isGroup}
                                onChange={(e) => setIsGroup(e.target.checked)}
                                disabled={territoryCustom?.isFieldReadOnly("is_group")}
                                label={
                                  territoryCustom?.getFieldLabel?.(
                                    "is_group",
                                    "Group Territory (Contains sub-sectors beneath it; cannot be directly assigned to individual leads)"
                                  ) || "Group Territory (Contains sub-sectors beneath it; cannot be directly assigned to individual leads)"
                                }
                              />
                            </label>
                          </div>
                        )}

                        {/* Custom fields for Territory Details */}
                        {renderCustomFieldsForSection("territory_details")}
                      </div>
                    </div>
                  </div>

                  {/* Section 02: Territory Targets */}
                  {!territoryCustom?.isFieldHidden("targets") && (
                    <div className="clp-section-card" data-section="territory_targets">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">02</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">
                              {territoryCustom?.getFieldLabel?.("targets", "Territory Targets") || "Territory Targets"}
                            </h3>
                            <p className="clp-section-desc">
                              Fiscal performance goals, item categories, and quota commitments
                            </p>
                          </div>
                        </div>
                      </div>

                      <div
                        className="clp-section-body"
                        data-fieldname="targets"
                        data-fieldtype="Table"
                        data-original-label="Territory Targets"
                      >
                        <div style={{ width: "100%", overflowX: "auto" }}>
                          <table className="terr-stages-table">
                            <thead>
                              <tr>
                                <th style={{ width: "50px" }}>No.</th>
                                <th>Item Group</th>
                                <th style={{ width: "140px" }}>Fiscal Year</th>
                                <th style={{ width: "140px" }}>Target Qty</th>
                                <th style={{ width: "160px" }}>Target Amount (₹)</th>
                                <th style={{ width: "50px", textAlign: "center" }}>
                                  Action
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {targets.length === 0 ? (
                                <tr>
                                  <td colSpan={6} className="terr-empty-state">
                                    No performance targets defined. Click below to add the first target row.
                                  </td>
                                </tr>
                              ) : (
                                targets.map((row, idx) => (
                                  <tr key={idx}>
                                    <td
                                      style={{
                                        fontWeight: "700",
                                        color: "#64748b",
                                      }}
                                    >
                                      #{idx + 1}
                                    </td>
                                    <td>
                                      <select
                                        className="clp-input clp-select"
                                        style={{ height: "36px", fontSize: "13px" }}
                                        value={row.item_group || ""}
                                        onChange={(e) => {
                                          if (e.target.value === "__create_new__") {
                                            setEditingTargetIdx(idx);
                                            setShowItemGroupModal(true);
                                          } else {
                                            handleTargetChange(
                                              idx,
                                              "item_group",
                                              e.target.value
                                            );
                                          }
                                        }}
                                      >
                                        <option value="">
                                          {itemGroupsLoading ? "Loading Item Groups..." : "Select Item Group..."}
                                        </option>
                                        {itemGroups.map((ig) => (
                                          <option key={ig} value={ig}>
                                            {ig}
                                          </option>
                                        ))}
                                        {row.item_group && !itemGroups.includes(row.item_group) && (
                                          <option value={row.item_group}>{row.item_group}</option>
                                        )}
                                        <option value="__create_new__" style={{ color: "var(--clp-primary, #2563eb)", fontWeight: 600 }}>
                                          + Create New Item Group
                                        </option>
                                      </select>
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className="clp-input"
                                        placeholder="e.g. 2026"
                                        value={row.fiscal_year}
                                        onChange={(e) =>
                                          handleTargetChange(
                                            idx,
                                            "fiscal_year",
                                            e.target.value
                                          )
                                        }
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="number"
                                        min="0"
                                        className="clp-input"
                                        placeholder="0"
                                        value={row.target_qty}
                                        onFocus={(e) => e.target.select()}
                                        onChange={(e) =>
                                          handleTargetChange(
                                            idx,
                                            "target_qty",
                                            e.target.value.replace(/^0+(?=\d)/, "")
                                          )
                                        }
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="number"
                                        min="0"
                                        className="clp-input"
                                        style={{ textAlign: "right" }}
                                        placeholder="0.00"
                                        value={row.target_amount}
                                        onFocus={(e) => e.target.select()}
                                        onChange={(e) =>
                                          handleTargetChange(
                                            idx,
                                            "target_amount",
                                            e.target.value.replace(/^0+(?=\d)/, "")
                                          )
                                        }
                                      />
                                    </td>
                                    <td style={{ textAlign: "center" }}>
                                      <button
                                        type="button"
                                        className="terr-del-btn"
                                        onClick={() => removeTarget(idx)}
                                        title="Remove Target"
                                      >
                                        <Trash2 size={15} />
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>

                        <button
                          type="button"
                          className="terr-add-btn"
                          onClick={addTarget}
                        >
                          <Plus size={14} /> Add Target Row
                        </button>

                        {/* Custom fields for Territory Targets */}
                        {renderCustomFieldsForSection("territory_targets")}
                      </div>
                    </div>
                  )}

                  {/* Dynamic Custom Sections */}
                  {territoryCustom?.getCustomSections()?.map((sec, idx) => (
                    <div
                      key={sec.key || sec.name || `sec-${idx}`}
                      className="clp-section-card"
                      data-section={sec.key || sec.name}
                      data-custom-section="true"
                    >
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">
                            {territoryCustom?.getSectionNumber
                              ? territoryCustom.getSectionNumber(sec.key || sec.name, idx + 3)
                              : String(idx + 3).padStart(2, "0")}
                          </div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{sec.label || sec.name}</h3>
                            {sec.description && <p className="clp-section-desc">{sec.description}</p>}
                          </div>
                        </div>
                      </div>
                      <div className="clp-section-body">
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                            gap: "16px",
                            width: "100%",
                          }}
                        >
                          {(sec.fields || []).map((cf) => (
                            <DynamicCustomField
                              key={cf.fieldname}
                              field={cf}
                              value={customFields?.[cf.fieldname]}
                              onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                              disabled={cf.read_only}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showItemGroupModal && (
        <ItemGroupCreate
          isOpen={showItemGroupModal}
          onClose={() => setShowItemGroupModal(false)}
          onSuccess={async (newGroup) => {
            await fetchItemGroups();
            setShowItemGroupModal(false);
            if (editingTargetIdx !== null) {
              const groupName = typeof newGroup === "string" ? newGroup : (newGroup?.name || newGroup?.item_group_name);
              if (groupName) {
                handleTargetChange(editingTargetIdx, "item_group", groupName);
              }
              setEditingTargetIdx(null);
            }
          }}
          navigate={navigate}
        />
      )}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Territory"
          docType="Territory"
          discoveredSections={discoveredSections}
          initialDiscoveredSections={discoveredSections}
          onSave={() => {
            territoryCustom?.refetch();
          }}
          onSaveSuccess={() => {
            territoryCustom?.refetch();
          }}
        />
      )}
    </>,
    document.body
  );
}