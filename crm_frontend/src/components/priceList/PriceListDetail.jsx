import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import {
  Edit3,
  Trash2,
  Globe,
  ShieldCheck,
  Tag,
  X,
  Plus
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import RecordSidebar from "../common/RecordSidebar";
import SearchableSelect from "../common/SearchableSelect";
import ActivityLog from "../common/ActivityLog";
import ToggleSwitch from "../common/ToggleSwitch";

function DetailItemDropdown({ value, itemsData = [], onChange, onCreateNew }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, bottom: "auto", left: 0, width: 200, maxHeight: 240 });

  useEffect(() => {
    const handleOutside = (e) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        menuRef.current && !menuRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) {
      setIsOpen(false);
      return;
    }
    const spaceBelow = window.innerHeight - r.bottom - 12;
    const spaceAbove = r.top - 72;
    const openUpward = spaceBelow < 220 && spaceAbove > spaceBelow;
    setPos({
      top: openUpward ? "auto" : `${r.bottom + 4}px`,
      bottom: openUpward ? `${window.innerHeight - r.top + 4}px` : "auto",
      left: `${r.left}px`,
      width: `${Math.max(r.width, 210)}px`,
      maxHeight: Math.min(240, Math.max(120, openUpward ? spaceAbove : spaceBelow))
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const handleScroll = (e) => {
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      updatePosition();
    };
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  const toggleOpen = () => {
    if (!isOpen) {
      updatePosition();
    }
    setIsOpen(v => !v);
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <div
        ref={triggerRef}
        onClick={toggleOpen}
        className="pl-input"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
          color: value ? "var(--pl-input-text)" : "var(--pl-text-muted)"
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {value || "Select item..."}
        </span>
        <span style={{ fontSize: "10px", opacity: 0.7, marginLeft: "6px" }}>▾</span>
      </div>
      {isOpen && createPortal(
        <div
          ref={menuRef}
          style={{
            position: "fixed",
            top: pos.top,
            bottom: pos.bottom,
            left: pos.left,
            width: pos.width,
            background: "var(--pl-card-bg, #ffffff)",
            border: "1px solid var(--pl-card-border, #e2e8f0)",
            borderRadius: "8px",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)",
            zIndex: 999999,
            maxHeight: `${pos.maxHeight}px`,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden"
          }}
        >
          <div style={{ overflowY: "auto", flex: 1, maxHeight: `${Math.max(80, pos.maxHeight - 44)}px` }}>
            {itemsData.length > 0 ? itemsData.map((it) => {
              const code = it.item_code || it.name || it.item_name;
              return (
                <div
                  key={it.id || code}
                  onClick={() => {
                    onChange(code);
                    setIsOpen(false);
                  }}
                  style={{
                    padding: "7px 12px",
                    fontSize: "12.5px",
                    cursor: "pointer",
                    fontWeight: value === code ? 700 : 500,
                    color: "var(--pl-text, #0f172a)",
                    background: value === code ? "rgba(37, 99, 235, 0.1)" : "transparent"
                  }}
                >
                  {code}
                </div>
              );
            }) : (
              <div style={{ padding: "10px 12px", fontSize: "12px", color: "var(--pl-text-muted, #64748b)" }}>
                No items available
              </div>
            )}
          </div>
          {onCreateNew && (
            <div style={{ borderTop: "1px solid var(--pl-card-border, #e2e8f0)", padding: "4px", background: "var(--pl-bg, #f8fafc)" }}>
              <div
                onClick={() => {
                  setIsOpen(false);
                  onCreateNew();
                }}
                style={{
                  padding: "7px 10px",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#2563eb",
                  cursor: "pointer",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                <span style={{ fontSize: "14px", fontWeight: 700 }}>+</span> Create New {getDoctypeAlias('Item')}
              </div>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

export default function PriceListDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [priceList, setPriceList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [countries, setCountries] = useState([]);
  const [territories, setTerritories] = useState([]);
  const [customerGroups, setCustomerGroups] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    fetch(`${API_BASE_URL}/territories`, { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setTerritories(Array.isArray(d) ? d : (d?.data || [])))
      .catch(() => { });
    fetch(`${API_BASE_URL}/customer-groups`, { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setCustomerGroups(Array.isArray(d) ? d : (d?.customer_groups || d?.items || d?.data || [])))
      .catch(() => { });
  }, []);
  const [currencies, setCurrencies] = useState([]);
  const [parentPriceLists, setParentPriceLists] = useState([]);
  const [itemsData, setItemsData] = useState([]);
  const [parentName, setParentName] = useState("—");
  const [formData, setFormData] = useState({
    price_list_name: "",
    parent_price_list_id: "",
    currency: "",
    description: "",
    enabled: true,
    is_default: false,
    buying: false,
    selling: false,
    price_not_uom_dependent: false,
    applicable_for_countries: [],
    items: []
  });
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  // Customization
  const priceListCustom = useDocTypeCustomization("Price List", {
    entityType: "Price List",
    entityId: id,
  });
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const actionMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const layout = discoverFormLayoutFromDOM();
      if (layout && layout.length > 0) {
        setDiscoveredSections(layout);
      }
    } catch (e) {
      console.warn("Could not discover layout from DOM:", e);
    }
    setActionMenuOpen(false);
    setShowCustomizeModal(true);
  };

  const [activeHistoryDropdownIndex, setActiveHistoryDropdownIndex] = useState(null);
  const [historyDropdownPos, setHistoryDropdownPos] = useState({ top: 0, left: 0, width: 350 });
  const historyInputRefs = useRef({});
  const [rowViewingIndex, setRowViewingIndex] = useState(null);
  const [editingItemData, setEditingItemData] = useState(null);
  const [isSavingRow, setIsSavingRow] = useState(false);

  const [openSummarySections, setOpenSummarySections] = useState({
    overview: true,
    settings: false,
    coverage: false
  });
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState("");
  const toggleSummarySection = (key) => {
    setOpenSummarySections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchPriceList = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPriceList(data);
        const savedDraftRaw = sessionStorage.getItem(`priceListDetailFormData_${id}`);
        if (savedDraftRaw) {
          try {
            const parsedDraft = JSON.parse(savedDraftRaw);
            const createdItemRaw = sessionStorage.getItem('itemTableCreatedItem');
            const pendingIdxRaw = sessionStorage.getItem('priceListDetailPendingItemIndex');
            if (createdItemRaw && pendingIdxRaw !== null && Array.isArray(parsedDraft.items)) {
              const created = JSON.parse(createdItemRaw);
              const idx = parseInt(pendingIdxRaw, 10);
              const code = created.item_code || created.name || created.item_name || "";
              const rate = created.selling_price || created.standard_rate || 0;
              if (code && idx >= 0 && idx < parsedDraft.items.length) {
                parsedDraft.items[idx] = {
                  ...parsedDraft.items[idx],
                  item: code,
                  price: rate || parsedDraft.items[idx].price,
                  actual_price: rate || parsedDraft.items[idx].actual_price
                };
              }
            }
            const newTerritory = sessionStorage.getItem('newlyCreatedTerritory') || sessionStorage.getItem('newlyCreatedTerritoryName');
            if (newTerritory) {
              const prevTerrs = Array.isArray(parsedDraft.custom_fields?.applicable_territories)
                ? parsedDraft.custom_fields.applicable_territories
                : (parsedDraft.custom_fields?.applicable_territory ? [parsedDraft.custom_fields.applicable_territory] : []);
              const nextTerrs = prevTerrs.includes(newTerritory) ? prevTerrs : [...prevTerrs, newTerritory];
              parsedDraft.custom_fields = {
                ...(parsedDraft.custom_fields || {}),
                applicable_territories: nextTerrs,
                applicable_territory: nextTerrs[0] || ""
              };
              setTerritories(prev => {
                const exists = prev.some(t => (typeof t === "string" ? t : (t.territory_name || t.name)) === newTerritory);
                return exists ? prev : [...prev, { territory_name: newTerritory, name: newTerritory }];
              });
            }
            const newCustomerGroup = sessionStorage.getItem('newlyCreatedCustomerGroup');
            if (newCustomerGroup) {
              const prevGroups = Array.isArray(parsedDraft.custom_fields?.applicable_customer_groups)
                ? parsedDraft.custom_fields.applicable_customer_groups
                : (parsedDraft.custom_fields?.applicable_customer_group ? [parsedDraft.custom_fields.applicable_customer_group] : []);
              const nextGroups = prevGroups.includes(newCustomerGroup) ? prevGroups : [...prevGroups, newCustomerGroup];
              parsedDraft.custom_fields = {
                ...(parsedDraft.custom_fields || {}),
                applicable_customer_groups: nextGroups,
                applicable_customer_group: nextGroups[0] || ""
              };
              setCustomerGroups(prev => {
                const exists = prev.some(g => (typeof g === "string" ? g : (g.group_name || g.customer_group_name || g.name)) === newCustomerGroup);
                return exists ? prev : [...prev, { group_name: newCustomerGroup, name: newCustomerGroup }];
              });
            }
            setFormData(parsedDraft);
            setIsDirty(true);
          } catch (e) {
            console.error("Failed to restore detail draft:", e);
          } finally {
            sessionStorage.removeItem(`priceListDetailFormData_${id}`);
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('priceListDetailPendingItemIndex');
            sessionStorage.removeItem('newlyCreatedTerritory');
            sessionStorage.removeItem('newlyCreatedTerritoryName');
            sessionStorage.removeItem('newlyCreatedTerritoryId');
            sessionStorage.removeItem('newlyCreatedCustomerGroup');
          }
        } else {
          setFormData({
            price_list_name: data.price_list_name || "",
            parent_price_list_id: data.parent_price_list_id ? String(data.parent_price_list_id) : "",
            currency: data.currency || "",
            description: data.description || "",
            enabled: data.enabled !== false,
            is_default: Boolean(data.is_default),
            buying: Boolean(data.buying),
            selling: Boolean(data.selling),
            price_not_uom_dependent: Boolean(data.price_not_uom_dependent),
            applicable_for_countries: Array.isArray(data.applicable_for_countries) ? data.applicable_for_countries : [],
            custom_fields: data.custom_fields || {},
            items: Array.isArray(data.items) ? data.items : []
          });
          setIsDirty(false);
        }

        // Fetch parent name
        if (data.parent_price_list_id) {
          const parentRes = await fetch(`${API_BASE_URL}/price-lists/${data.parent_price_list_id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (parentRes.ok) {
            const parentData = await parentRes.json();
            setParentName(parentData.price_list_name);
          }
        } else {
          setParentName("—");
        }

        // Fetch countries, currencies, parent price lists, and items
        const [countriesRes, currenciesRes, listsRes, itemsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/countries`, { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/currencies`, { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/price-lists`, { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/items`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);
        if (countriesRes.ok) {
          const countriesData = await countriesRes.json();
          setCountries(Array.isArray(countriesData) ? countriesData : (countriesData.data || []));
        }
        if (currenciesRes.ok) {
          const currData = await currenciesRes.json();
          const list = Array.isArray(currData) ? currData : (currData.currencies || currData.data || []);
          setCurrencies(list.map(c => c.currency_name || c.name || c).filter(Boolean));
        }
        if (listsRes.ok) {
          const plData = await listsRes.json();
          const list = Array.isArray(plData) ? plData : (plData.data || []);
          setParentPriceLists(list.filter(pl => String(pl.id) !== String(id)));
        }
        if (itemsRes.ok) {
          const itData = await itemsRes.json();
          const list = Array.isArray(itData) ? itData : (itData.data || []);
          setItemsData(list);
        }
      }
    } catch (error) {
      console.error("Error fetching price list:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "PriceList");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

  useEffect(() => {
    fetchPriceList();
  }, [id]);

  const handleFieldChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleItemFieldChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.items || [])];
      const item = { ...updated[index], [field]: value };

      if (field === "item") {
        const matched = itemsData.find(it => (it.item_code || it.name) === value);
        if (matched) {
          const rate = matched.selling_price || matched.standard_rate || 0;
          if (!item.price) item.price = Number(rate || 0).toFixed(2);
          if (!item.actual_price) item.actual_price = Number(rate || 0).toFixed(2);
        }
      }

      const basePrice = parseFloat(item.price);
      const proposedPct = parseFloat(item.proposed_percentage);
      if (!isNaN(basePrice) && !isNaN(proposedPct)) {
        item.actual_price = (basePrice + (basePrice * (proposedPct / 100))).toFixed(2);
      }

      const suggested = parseFloat(item.suggested_price);
      if (!isNaN(basePrice) && !isNaN(suggested) && suggested !== 0) {
        item.margin = (((suggested - basePrice) / suggested) * 100).toFixed(2) + "% Margin";
      }

      updated[index] = item;
      return { ...prev, items: updated };
    });
    setIsDirty(true);
  };

  const handleAddItemRow = () => {
    setFormData(prev => ({
      ...prev,
      items: [...(prev.items || []), { item: "", price: "", proposed_percentage: "", actual_price: "", suggested_price: "", margin: "", price_history: "" }]
    }));
    setIsDirty(true);
  };

  const handleRemoveItemRow = (index) => {
    setFormData(prev => ({
      ...prev,
      items: (prev.items || []).filter((_, i) => i !== index)
    }));
    setIsDirty(true);
  };

  const handleAddCountryRow = () => {
    setFormData(prev => ({
      ...prev,
      applicable_for_countries: [...(prev.applicable_for_countries || []), ""]
    }));
    setIsDirty(true);
  };

  const handleCountryChange = (index, val) => {
    setFormData(prev => {
      const updated = [...(prev.applicable_for_countries || [])];
      updated[index] = val;
      return { ...prev, applicable_for_countries: updated };
    });
    setIsDirty(true);
  };

  const handleRemoveCountryRow = (index) => {
    setFormData(prev => ({
      ...prev,
      applicable_for_countries: (prev.applicable_for_countries || []).filter((_, i) => i !== index)
    }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!formData.price_list_name.trim()) {
      alert("Price List Name is required");
      return;
    }
    setSaving(true);
    try {
      const countryNames = (formData.applicable_for_countries || [])
        .filter(Boolean)
        .map(val => {
          const found = countries.find(c => String(c.id) === String(val) || c.country_name === val);
          return found ? found.country_name : val;
        });

      const validItems = (formData.items || [])
        .filter(i => i.item && i.item.trim() !== "")
        .map(i => ({
          item: i.item,
          price: parseFloat(i.price) || 0,
          proposed_percentage: parseFloat(i.proposed_percentage) || 0,
          actual_price: parseFloat(i.actual_price) || 0,
          suggested_price: parseFloat(i.suggested_price) || 0,
          margin: i.margin || "",
          price_history: i.price_history || ""
        }));

      const payload = {
        ...priceList,
        price_list_name: formData.price_list_name.trim(),
        parent_price_list_id: formData.parent_price_list_id ? parseInt(formData.parent_price_list_id, 10) : null,
        currency: formData.currency,
        description: formData.description || "",
        enabled: Boolean(formData.enabled),
        is_default: Boolean(formData.is_default),
        buying: Boolean(formData.buying),
        selling: Boolean(formData.selling),
        price_not_uom_dependent: Boolean(formData.price_not_uom_dependent),
        applicable_for_countries: countryNames,
        custom_fields: formData.custom_fields || {},
        items: validItems
      };

      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        await fetchPriceList();
        priceListCustom?.refetch?.();
        setIsDirty(false);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Failed to save price list.");
      }
    } catch (err) {
      console.error("Save price list error:", err);
      alert("An error occurred while saving.");
    } finally {
      setRefreshTrigger((t) => t + 1);
      setSaving(false);
    }
  };

  const handleRowItemChange = (field, value) => {
    if (!editingItemData) return;
    let item = { ...editingItemData };
    item[field] = value;

    // Auto-calculations
    const basePrice = parseFloat(item.price);
    const proposedPct = parseFloat(item.proposed_percentage);

    if (!isNaN(basePrice) && !isNaN(proposedPct)) {
      const actual = basePrice + (basePrice * (proposedPct / 100));
      item.actual_price = actual.toFixed(2);
    }

    const suggested = parseFloat(item.suggested_price);
    if (!isNaN(basePrice) && !isNaN(suggested) && suggested !== 0) {
      const margin = ((suggested - basePrice) / suggested) * 100;
      item.margin = margin.toFixed(2) + "% Margin";
    }

    setEditingItemData(item);
  };

  const handleSaveRowItem = async () => {
    if (rowViewingIndex === null || !editingItemData) return;
    setIsSavingRow(true);
    try {
      const updatedItems = [...(formData.items || [])];

      // Add history entry if price changed
      const oldPrice = parseFloat(updatedItems[rowViewingIndex]?.price) || 0;
      const newPrice = parseFloat(editingItemData.price) || 0;
      let historyStr = editingItemData.price_history || "";
      if (oldPrice !== newPrice) {
        const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
        const newHistoryLine = `[${dateStr}] Changed from ${oldPrice.toFixed(2)} to ${newPrice.toFixed(2)}`;
        historyStr = historyStr ? `${newHistoryLine}\n${historyStr}` : newHistoryLine;
        editingItemData.price_history = historyStr;
      }

      updatedItems[rowViewingIndex] = editingItemData;
      const payload = { ...formData, items: updatedItems };

      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        await fetchPriceList();
        setRowViewingIndex(null);
        setEditingItemData(null);
        alert("Item details saved successfully.");
      } else {
        alert("Failed to update item details.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while updating.");
    } finally {
      setIsSavingRow(false);
    }
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = priceListCustom?.getCustomFieldsForSection?.(sectionKey) || [];
    if (!fields.length) return null;
    const customVals = priceList?.custom_fields || {};
    return fields.map((field) => {
      const fieldVal = customVals[field.fieldname];
      let displayVal = "—";
      if (fieldVal !== undefined && fieldVal !== null && fieldVal !== "") {
        if (field.fieldtype === "Check") {
          displayVal = fieldVal ? "Yes" : "No";
        } else {
          displayVal = String(fieldVal);
        }
      }
      return (
        <div className="data-item" key={field.fieldname}>
          <div className="item-label">{field.label || field.fieldname}</div>
          <div className="item-value">{displayVal}</div>
        </div>
      );
    });
  };

  const renderCustomSection = (section) => {
    if (!section || section.is_visible === false) return null;
    const fields = section.fields || [];
    const customVals = priceList?.custom_fields || {};
    return (
      <div className="info-card" key={section.name || section.id} data-section={section.name}>
        <div className="card-header">
          <Tag size={18} color="#0e8a66" />
          {section.label || section.title || section.name}
        </div>
        <div className="card-body">
          <div className="data-grid">
            {fields.map((field) => {
              const fieldVal = customVals[field.fieldname];
              let displayVal = "—";
              if (fieldVal !== undefined && fieldVal !== null && fieldVal !== "") {
                if (field.fieldtype === "Check") {
                  displayVal = fieldVal ? "Yes" : "No";
                } else {
                  displayVal = String(fieldVal);
                }
              }
              return (
                <div className="data-item" key={field.fieldname}>
                  <div className="item-label">{field.label || field.fieldname}</div>
                  <div className="item-value">{displayVal}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this price list?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/price-lists');
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return (
    <div className="pl-form-shell" style={{ alignItems: "center", justifyContent: "center", minHeight: "calc(100vh - 72px)" }}>
      <div style={{ color: "#64748b", fontSize: 13, fontWeight: 600 }}>
        Loading Price List Details...
      </div>
    </div>
  );

  if (!priceList) return null;

  return (
    <div className="pl-form-shell">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .pl-form-shell {
          --pl-bg: #f8fafc;
          --pl-header-bg: #ffffff;
          --pl-header-border: #e2e8f0;
          --pl-card-bg: #ffffff;
          --pl-card-border: #e2e8f0;
          --pl-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          --pl-card-title-color: #0f172a;
          --pl-text: #0f172a;
          --pl-text-muted: #64748b;
          --pl-field-label: #475569;
          --pl-input-bg: #ffffff;
          --pl-input-border: #cbd5e1;
          --pl-input-text: #0f172a;
          --pl-btn-secondary-bg: #ffffff;
          --pl-btn-secondary-border: #cbd5e1;
          --pl-btn-secondary-text: #334155;
          --pl-btn-secondary-hover-bg: #f1f5f9;
          background: var(--pl-bg);
          min-height: calc(100vh - 72px);
          display: flex;
          flex-direction: column;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: var(--pl-text);
          font-size: 13.5px;
          width: 100%;
        }

        html[data-theme="dark"] .pl-form-shell,
        [data-theme="dark"] .pl-form-shell {
          --pl-bg: #0b0f19;
          --pl-header-bg: #111726;
          --pl-header-border: #1e293b;
          --pl-card-bg: #111726;
          --pl-card-border: #1e293b;
          --pl-card-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          --pl-card-title-color: #ffffff;
          --pl-text: #f1f5f9;
          --pl-text-muted: #94a3b8;
          --pl-field-label: #94a3b8;
          --pl-input-bg: #0b0e17;
          --pl-input-border: #263445;
          --pl-input-text: #ffffff;
          --pl-btn-secondary-bg: #151d30;
          --pl-btn-secondary-border: #263445;
          --pl-btn-secondary-text: #cbd5e1;
          --pl-btn-secondary-hover-bg: #1c2744;
        }

        .pl-form-shell .clp-header,
        .pl-form-shell .pl-header {
          height: 48px !important;
          min-height: 48px !important;
          position: sticky;
          top: 0;
          z-index: 100;
          background: var(--pl-header-bg);
          border-bottom: 1px solid var(--pl-header-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          gap: 12px;
        }

        .pl-header-left {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .pl-title {
          font-size: 14.5px;
          font-weight: 700;
          color: var(--pl-card-title-color);
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .abbr-badge {
          background: rgba(37, 99, 235, 0.12);
          color: #2563eb;
          padding: 2px 9px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          font-family: 'JetBrains Mono', monospace;
          flex-shrink: 0;
        }
        .clp-status-pill {
          border-radius: 6px !important;
        }
        html[data-theme="dark"] .abbr-badge,
        [data-theme="dark"] .abbr-badge {
          background: rgba(59, 130, 246, 0.18);
          color: #60a5fa;
        }

        .pl-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .pl-icon-btn {
          width: 30px;
          height: 30px;
          border-radius: 6px;
          border: 1px solid var(--pl-btn-secondary-border);
          background: var(--pl-btn-secondary-bg);
          color: var(--pl-btn-secondary-text);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s;
        }
        .pl-icon-btn:hover {
          background: var(--pl-btn-secondary-hover-bg);
        }

        .pl-more-menu {
          position: absolute;
          top: calc(100% + 4px);
          right: 0;
          min-width: 170px;
          background: var(--pl-card-bg);
          border: 1px solid var(--pl-card-border);
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.18);
          padding: 4px;
          z-index: 500;
        }

        .pl-more-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 7px 10px;
          border: none;
          background: transparent;
          color: var(--pl-text);
          font-size: 12.5px;
          font-weight: 500;
          border-radius: 6px;
          cursor: pointer;
          text-align: left;
        }
        .pl-more-item:hover {
          background: var(--pl-btn-secondary-hover-bg);
        }
        .pl-more-item.danger {
          color: #ef4444;
        }

        .pl-body {
          flex: 1;
          padding: 16px 20px 32px;
          width: 100%;
        }

        .pl-form-shell .clp-status-dot {
          background: #10b981;
        }
        .pl-form-shell .clp-status-dot.not-saved {
          background: #f59e0b;
        }

        .pl-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px;
          gap: 18px;
          align-items: start;
        }

        .pl-main-column {
          min-width: 0;
        }

        .clp-section-stack {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .pl-form-shell .clp-section-card {
          background: var(--pl-card-bg);
          border: 1px solid var(--pl-card-border);
          border-radius: 10px;
          box-shadow: var(--pl-card-shadow);
          overflow: hidden;
        }

        .pl-form-shell .clp-section-header {
          padding: 12px 18px;
          border-bottom: 1px solid var(--pl-card-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .pl-form-shell .clp-section-header-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .pl-form-shell .clp-section-number-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 6px;
          background: rgba(37, 99, 235, 0.1);
          color: #2563eb;
          font-size: 11px;
          font-weight: 700;
          font-family: 'JetBrains Mono', monospace;
          flex-shrink: 0;
        }

        .pl-section-title {
          font-size: 13.5px;
          font-weight: 700;
          color: var(--pl-card-title-color);
          margin: 0;
        }

        .pl-form-shell .clp-section-body {
          padding: 18px;
        }

        .data-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px 24px;
        }

        .data-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .item-label {
          font-size: 11px;
          font-weight: 600;
          color: var(--pl-field-label);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .item-value {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--pl-text);
          word-break: break-word;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 600;
          width: fit-content;
        }
        .status-active {
          background: rgba(22, 163, 74, 0.14);
          color: #16a34a;
        }
        .status-inactive {
          background: rgba(220, 38, 38, 0.14);
          color: #dc2626;
        }

        .country-tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .country-tag {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          background: var(--pl-btn-secondary-bg);
          border-radius: 6px;
          font-size: 12.5px;
          font-weight: 500;
          color: var(--pl-text);
          border: 1px solid var(--pl-card-border);
        }

        .pl-input {
          width: 100%;
          height: 32px;
          padding: 0 10px;
          border: 1px solid var(--pl-input-border);
          border-radius: 6px;
          font-size: 12.5px;
          color: var(--pl-input-text);
          background-color: var(--pl-input-bg);
          outline: none;
          box-sizing: border-box;
        }
        .pl-input[readonly] {
          background-color: var(--pl-bg);
          color: var(--pl-text-muted);
          cursor: default;
        }

        .pl-items-table {
          width: 100%;
          border-collapse: collapse;
        }
        .pl-items-table th {
          padding: 9px 10px;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: var(--pl-field-label);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          border-bottom: 1px solid var(--pl-card-border);
        }
        .pl-items-table td {
          padding: 8px 6px;
          border-bottom: 1px solid var(--pl-card-border);
          vertical-align: middle;
        }

        /* Live Summary Sidebar (Matching CustomerGroupDetail.jsx) */
        .pl-summary-column {
          position: sticky;
          top: 64px;
        }

        .ls-panel {
          background: var(--pl-card-bg);
          border: 1px solid var(--pl-card-border);
          border-radius: 10px;
          box-shadow: var(--pl-card-shadow);
          overflow: hidden;
        }

        .ls-panel-head {
          padding: 12px 14px;
          border-bottom: 1px solid var(--pl-card-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .ls-panel-title-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ls-panel-icon {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          background: rgba(37, 99, 235, 0.1);
          color: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ls-panel-heading {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: var(--pl-card-title-color);
        }

        .ls-record-section {
          border-top: 1px solid var(--pl-card-border);
          padding: 12px 14px 14px;
        }
        .ls-record-head {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 10px;
        }
        .ls-record-heading {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: var(--pl-card-title-color);
        }

        .ls-panel-id {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 600;
          color: var(--pl-text-muted);
        }

        .ls-section {
          border-bottom: 1px solid var(--pl-card-border);
        }
        .ls-section:last-child {
          border-bottom: none;
        }

        .ls-row {
          padding: 10px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          user-select: none;
        }
        .ls-row:hover {
          background: rgba(37, 99, 235, 0.04);
        }

        .ls-row-left {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ls-row-icon {
          color: #2563eb;
          display: flex;
          align-items: center;
        }

        .ls-row-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--pl-text);
        }

        .ls-row-right {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .ls-row-preview {
          font-size: 11.5px;
          color: var(--pl-text-muted);
          max-width: 110px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .ls-chevron {
          width: 12px;
          height: 12px;
          color: var(--pl-text-muted);
          transition: transform 0.2s;
        }
        .ls-chevron.open {
          transform: rotate(90deg);
        }

        .ls-body {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 0.2s ease;
        }
        .ls-body.open {
          grid-template-rows: 1fr;
        }
        .ls-body-inner {
          overflow: hidden;
          padding: 0 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ls-body.open .ls-body-inner {
          padding: 2px 14px 12px;
        }

        .ls-kv {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 11.5px;
        }
        .ls-k {
          color: var(--pl-text-muted);
        }
        .ls-v {
          color: var(--pl-text);
          font-weight: 600;
          text-align: right;
        }

        @media (max-width: 1024px) {
          .pl-layout { grid-template-columns: 1fr; }
          .pl-summary-column { position: static; }
        }
        @media (max-width: 768px) {
          .data-grid { grid-template-columns: 1fr; }
          .pl-body { padding: 14px; }
        }
      `}</style>

      {/* Header matching CustomerGroupDetail */}
      <div className="clp-header pl-header">
        <div className="pl-header-left">
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={() => navigate('/price-lists')}
            title="Back to Price Lists"
          >
            <div className="green-box">
              <svg className="back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="btn-label">Go Back</span>
          </button>

          <h1 className="clp-title pl-title">{formData.price_list_name || priceList.price_list_name}</h1>
          {formData.currency && <span className="abbr-badge">{formData.currency}</span>}
          <div className="clp-status-pill">
            <div className={`clp-status-dot ${isDirty ? "not-saved" : ""}`} />
            {isDirty ? "Not Saved" : "Saved"}
          </div>
        </div>

        <div className="pl-header-actions">
          {permissionsLoaded && canWrite && (
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Main Body */}
      <div className="pl-body">
        <div className="pl-layout">
          <div className="pl-main-column">
            <div className="clp-section-stack">
              {/* 01: Basic Information */}
              {priceListCustom?.isSectionVisible("details") !== false && (
                <div className="clp-section-card" data-section="details" style={{ overflow: "visible", position: "relative", zIndex: 20 }}>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <h3 className="pl-section-title">{priceListCustom?.getSectionLabel("details", "Basic Information")}</h3>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="data-grid">
                      {!priceListCustom?.isFieldHidden("price_list_name") && (
                        <div className="data-item">
                          <label className="item-label">
                            {priceListCustom?.getFieldLabel("price_list_name", "Price List Name")} <span style={{ color: "#ef4444" }}>*</span>
                          </label>
                          <input
                            type="text"
                            className="pl-input"
                            value={formData.price_list_name}
                            onChange={(e) => handleFieldChange("price_list_name", e.target.value)}
                            placeholder="e.g., Standard Pricing"
                          />
                        </div>
                      )}
                      {!priceListCustom?.isFieldHidden("parent_price_list_id") && (
                        <div className="data-item">
                          <label className="item-label">{priceListCustom?.getFieldLabel("parent_price_list_id", "Parent Price List")}</label>
                          <select
                            className="pl-input"
                            value={formData.parent_price_list_id}
                            onChange={(e) => handleFieldChange("parent_price_list_id", e.target.value)}
                          >
                            <option value="">None (Root Level)</option>
                            {parentPriceLists.map(pl => (
                              <option key={pl.id} value={String(pl.id)}>{pl.price_list_name}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      {!priceListCustom?.isFieldHidden("currency") && (
                        <div className="data-item">
                          <label className="item-label">{priceListCustom?.getFieldLabel("currency", "Currency")}</label>
                          <SearchableSelect
                            options={Array.from(new Set([formData.currency, ...currencies].filter(Boolean)))}
                            value={formData.currency || ""}
                            onChange={(val) => handleFieldChange("currency", val)}
                            placeholder="Select currency..."
                            usePortal={true}
                          />
                        </div>
                      )}
                      {!priceListCustom?.isFieldHidden("description") && (
                        <div className="data-item">
                          <label className="item-label">{priceListCustom?.getFieldLabel("description", "Description")}</label>
                          <input
                            type="text"
                            className="pl-input"
                            value={formData.description}
                            onChange={(e) => handleFieldChange("description", e.target.value)}
                            placeholder="Enter description..."
                          />
                        </div>
                      )}
                      {renderCustomFieldsForSection("details")}
                    </div>
                  </div>
                </div>
              )}

              {/* 02: Settings */}
              {priceListCustom?.isSectionVisible("settings") !== false && (
                <div className="clp-section-card" data-section="settings">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">02</div>
                      <h3 className="pl-section-title">{priceListCustom?.getSectionLabel("settings", "Settings")}</h3>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="data-grid">
                      {!priceListCustom?.isFieldHidden("enabled") && (
                        <div className="data-item">
                          <label className="item-label">{priceListCustom?.getFieldLabel("enabled", "Status")}</label>
                          <ToggleSwitch
                            id="pl-detail-enabled"
                            checked={Boolean(formData.enabled)}
                            onChange={(e) => handleFieldChange("enabled", e.target.checked)}
                            label={formData.enabled ? "Active" : "Inactive"}
                          />
                        </div>
                      )}
                      {!priceListCustom?.isFieldHidden("is_default") && (
                        <div className="data-item">
                          <label className="item-label">{priceListCustom?.getFieldLabel("is_default", "Default")}</label>
                          <ToggleSwitch
                            id="pl-detail-default"
                            checked={Boolean(formData.is_default)}
                            onChange={(e) => handleFieldChange("is_default", e.target.checked)}
                            label={formData.is_default ? "Yes" : "No"}
                          />
                        </div>
                      )}
                      {!priceListCustom?.isFieldHidden("buying") && (
                        <div className="data-item">
                          <label className="item-label">{priceListCustom?.getFieldLabel("buying", "Buying")}</label>
                          <ToggleSwitch
                            id="pl-detail-buying"
                            checked={Boolean(formData.buying)}
                            onChange={(e) => handleFieldChange("buying", e.target.checked)}
                            label={formData.buying ? "Yes" : "No"}
                          />
                        </div>
                      )}
                      {!priceListCustom?.isFieldHidden("selling") && (
                        <div className="data-item">
                          <label className="item-label">{priceListCustom?.getFieldLabel("selling", "Selling")}</label>
                          <ToggleSwitch
                            id="pl-detail-selling"
                            checked={Boolean(formData.selling)}
                            onChange={(e) => handleFieldChange("selling", e.target.checked)}
                            label={formData.selling ? "Yes" : "No"}
                          />
                        </div>
                      )}
                      {!priceListCustom?.isFieldHidden("price_not_uom_dependent") && (
                        <div className="data-item">
                          <label className="item-label">{priceListCustom?.getFieldLabel("price_not_uom_dependent", "Price Not UOM Dependent")}</label>
                          <ToggleSwitch
                            id="pl-detail-uom"
                            checked={Boolean(formData.price_not_uom_dependent)}
                            onChange={(e) => handleFieldChange("price_not_uom_dependent", e.target.checked)}
                            label={formData.price_not_uom_dependent ? "Yes" : "No"}
                          />
                        </div>
                      )}
                      {renderCustomFieldsForSection("settings")}
                    </div>
                  </div>
                </div>
              )}

              {/* 03: Applicable for Countries */}
              {priceListCustom?.isSectionVisible("applicable_countries") !== false && (
                <div className="clp-section-card" data-section="applicable_countries">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">03</div>
                      <h3 className="pl-section-title">{priceListCustom?.getSectionLabel("applicable_countries", "Applicable for Countries")}</h3>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    {(formData.applicable_for_countries || []).length === 0 ? (
                      <div style={{
                        padding: '24px',
                        textAlign: 'center',
                        color: 'var(--pl-text-muted)',
                        border: '1px dashed var(--pl-card-border)',
                        borderRadius: '10px',
                        fontSize: '12.5px'
                      }}>
                        <Globe size={24} style={{ margin: '0 auto 6px', display: 'block', opacity: 0.5 }} />
                        No countries selected
                      </div>
                    ) : (
                      <table className="pl-items-table">
                        <thead>
                          <tr>
                            <th style={{ width: '44px', textAlign: 'center' }}>#</th>
                            <th>Country</th>
                            <th style={{ width: '52px', textAlign: 'right' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(formData.applicable_for_countries || []).map((countryVal, idx) => {
                            const matched = countries.find(c => String(c.id) === String(countryVal) || c.country_name === countryVal);
                            const selectVal = matched ? matched.country_name : (countryVal || "");
                            return (
                              <tr key={idx}>
                                <td style={{ textAlign: 'center', color: 'var(--pl-text-muted)', fontSize: '12px' }}>{idx + 1}</td>
                                <td>
                                  <select
                                    className="pl-input"
                                    value={selectVal}
                                    onChange={(e) => handleCountryChange(idx, e.target.value)}
                                  >
                                    <option value="">Select country...</option>
                                    {countries.map(c => (
                                      <option key={c.id || c.country_name} value={c.country_name}>{c.country_name}</option>
                                    ))}
                                  </select>
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                  <button
                                    type="button"
                                    className="pl-icon-btn"
                                    onClick={() => handleRemoveCountryRow(idx)}
                                    title="Remove Country"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                    <button
                      type="button"
                      onClick={handleAddCountryRow}
                      style={{
                        marginTop: '10px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        borderRadius: '6px',
                        border: '1px solid var(--pl-btn-secondary-border)',
                        background: 'var(--pl-btn-secondary-bg)',
                        color: 'var(--pl-btn-secondary-text)',
                        cursor: 'pointer'
                      }}
                    >
                      <Plus size={13} /> Add Row
                    </button>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--pl-border-subtle, #e2e8f0)" }}>
                      <div>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--pl-text-secondary, #64748b)", marginBottom: 6 }}>
                          Territories
                        </label>
                        {(() => {
                          const selected = Array.isArray(formData.custom_fields?.applicable_territories)
                            ? formData.custom_fields.applicable_territories
                            : (formData.custom_fields?.applicable_territory ? [formData.custom_fields.applicable_territory] : []);
                          return (
                            <>
                              {selected.length > 0 && (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                                  {selected.map((item) => (
                                    <span key={item} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 999, background: "rgba(37,99,235,0.1)", color: "#2563eb", fontSize: 12, fontWeight: 600 }}>
                                      {item}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const next = selected.filter((x) => x !== item);
                                          setFormData((prev) => ({
                                            ...prev,
                                            custom_fields: { ...(prev.custom_fields || {}), applicable_territories: next, applicable_territory: next[0] || "" },
                                          }));
                                          setIsDirty(true);
                                        }}
                                        style={{ border: "none", background: "transparent", color: "#2563eb", cursor: "pointer", padding: 0, fontWeight: 700 }}
                                      >
                                        ×
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              )}
                              <SearchableSelect
                                value=""
                                onChange={(val) => {
                                  if (!val || selected.includes(val)) return;
                                  const next = [...selected, val];
                                  setFormData((prev) => ({
                                    ...prev,
                                    custom_fields: { ...(prev.custom_fields || {}), applicable_territories: next, applicable_territory: next[0] || "" },
                                  }));
                                  setIsDirty(true);
                                }}
                                options={territories
                                  .map((t) => (typeof t === "string" ? t : (t.territory_name || t.name)))
                                  .filter((name) => name && !selected.includes(name))}
                                placeholder="+ Add territory..."
                                usePortal={true}
                                onCreateNew={() => {
                                  sessionStorage.setItem(`priceListDetailFormData_${id}`, JSON.stringify(formData));
                                  navigate("/territories/new", { state: { returnUrl: `/price-lists/${id}` } });
                                }}
                                createNewText="+ Create a new Territory"
                              />
                            </>
                          );
                        })()}
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--pl-text-secondary, #64748b)", marginBottom: 6 }}>
                          Customer Groups
                        </label>
                        {(() => {
                          const selected = Array.isArray(formData.custom_fields?.applicable_customer_groups)
                            ? formData.custom_fields.applicable_customer_groups
                            : (formData.custom_fields?.applicable_customer_group ? [formData.custom_fields.applicable_customer_group] : []);
                          return (
                            <>
                              {selected.length > 0 && (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                                  {selected.map((item) => (
                                    <span key={item} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 999, background: "rgba(139,92,246,0.1)", color: "#7c3aed", fontSize: 12, fontWeight: 600 }}>
                                      {item}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const next = selected.filter((x) => x !== item);
                                          setFormData((prev) => ({
                                            ...prev,
                                            custom_fields: { ...(prev.custom_fields || {}), applicable_customer_groups: next, applicable_customer_group: next[0] || "" },
                                          }));
                                          setIsDirty(true);
                                        }}
                                        style={{ border: "none", background: "transparent", color: "#7c3aed", cursor: "pointer", padding: 0, fontWeight: 700 }}
                                      >
                                        ×
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              )}
                              <SearchableSelect
                                value=""
                                onChange={(val) => {
                                  if (!val || selected.includes(val)) return;
                                  const next = [...selected, val];
                                  setFormData((prev) => ({
                                    ...prev,
                                    custom_fields: { ...(prev.custom_fields || {}), applicable_customer_groups: next, applicable_customer_group: next[0] || "" },
                                  }));
                                  setIsDirty(true);
                                }}
                                options={customerGroups
                                  .map((g) => (typeof g === "string" ? g : (g.group_name || g.customer_group_name || g.name)))
                                  .filter((name) => name && !selected.includes(name))}
                                placeholder="+ Add customer group..."
                                usePortal={true}
                                onCreateNew={() => {
                                  sessionStorage.setItem(`priceListDetailFormData_${id}`, JSON.stringify(formData));
                                  navigate("/customer-groups/new", { state: { returnUrl: `/price-lists/${id}` } });
                                }}
                                createNewText="+ Create a new Customer Group"
                              />
                            </>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="data-grid" style={{ marginTop: '12px' }}>
                      {renderCustomFieldsForSection("applicable_countries")}
                    </div>
                  </div>
                </div>
              )}

              {/* 04: Price List Items */}
              {priceListCustom?.isSectionVisible("items") !== false && (
                <div className="clp-section-card" data-section="items">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">04</div>
                      <h3 className="pl-section-title">{priceListCustom?.getSectionLabel("items", "Price List Items")}</h3>
                    </div>
                  </div>
                  <div className="clp-section-body" style={{ overflowX: 'auto' }}>
                    {(formData.items || []).length > 0 ? (
                      <table className="pl-items-table">
                        <thead>
                          <tr>
                            <th style={{ minWidth: '180px' }}>Item</th>
                            <th style={{ textAlign: 'right' }}>Price</th>
                            <th style={{ textAlign: 'right' }}>Proposed %</th>
                            <th style={{ textAlign: 'right' }}>Actual Price</th>
                            <th style={{ textAlign: 'right' }}>Suggested Price</th>
                            <th style={{ textAlign: 'right' }}>Margin %</th>
                            <th>Price History</th>
                            <th style={{ width: '76px', textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(formData.items || []).map((item, index) => (
                            <tr key={index}>
                              <td>
                                <DetailItemDropdown
                                  value={item.item || ""}
                                  itemsData={itemsData}
                                  onChange={(val) => handleItemFieldChange(index, "item", val)}
                                  onCreateNew={() => {
                                    const returnPath = `/price-lists/${id}`;
                                    sessionStorage.setItem(`priceListDetailFormData_${id}`, JSON.stringify(formData));
                                    sessionStorage.setItem('priceListDetailPendingItemIndex', String(index));
                                    sessionStorage.setItem('itemTableReturnUrl', returnPath);
                                    sessionStorage.removeItem('itemReturnUrl');
                                    sessionStorage.removeItem('returnUrl');
                                    navigate('/items/new', { state: { returnUrl: returnPath } });
                                  }}
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  className="pl-input"
                                  style={{ textAlign: 'right', fontWeight: 400, color: 'var(--pl-text-primary, #1e293b)' }}
                                  value={item.price ?? ""}
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) => handleItemFieldChange(index, "price", e.target.value)}
                                  onBlur={(e) => { const v = parseFloat(e.target.value); handleItemFieldChange(index, "price", isNaN(v) ? "0.00" : v.toFixed(2)); }}
                                  placeholder="0.00"
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  className="pl-input"
                                  style={{ textAlign: 'right', fontWeight: 400, color: 'var(--pl-text-primary, #1e293b)' }}
                                  value={item.proposed_percentage ?? ""}
                                  onChange={(e) => handleItemFieldChange(index, "proposed_percentage", e.target.value)}
                                  placeholder="0"
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  className="pl-input"
                                  style={{ textAlign: 'right', fontWeight: 400, color: 'var(--pl-text-primary, #1e293b)' }}
                                  value={item.actual_price ?? ""}
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) => handleItemFieldChange(index, "actual_price", e.target.value)}
                                  onBlur={(e) => { const v = parseFloat(e.target.value); handleItemFieldChange(index, "actual_price", isNaN(v) ? "0.00" : v.toFixed(2)); }}
                                  placeholder="0.00"
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  className="pl-input"
                                  style={{ textAlign: 'right', fontWeight: 400, color: 'var(--pl-text-primary, #1e293b)' }}
                                  value={item.suggested_price ?? ""}
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) => handleItemFieldChange(index, "suggested_price", e.target.value)}
                                  onBlur={(e) => { const v = parseFloat(e.target.value); handleItemFieldChange(index, "suggested_price", isNaN(v) ? "0.00" : v.toFixed(2)); }}
                                  placeholder="0.00"
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="pl-input"
                                  style={{ textAlign: 'right', fontWeight: 400, color: 'var(--pl-text-primary, #1e293b)' }}
                                  value={item.margin || ""}
                                  readOnly
                                />
                              </td>
                              <td style={{ minWidth: '170px' }}>
                                <textarea
                                  className="pl-input"
                                  value={item.price_history || ""}
                                  readOnly
                                  style={{ height: '32px', width: '100%', padding: '5px 8px', resize: 'none', fontSize: '12px' }}
                                />
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '4px', justifyContent: 'flex-end' }}>
                                  <button
                                    type="button"
                                    className="pl-icon-btn"
                                    onClick={() => {
                                      setRowViewingIndex(index);
                                      setEditingItemData({ ...formData.items[index] });
                                    }}
                                    title={`View ${getDoctypeAlias('Item')} Details`}
                                  >
                                    <Edit3 size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    className="pl-icon-btn"
                                    onClick={() => handleRemoveItemRow(index)}
                                    title="Remove Row"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div style={{
                        padding: '24px',
                        textAlign: 'center',
                        color: 'var(--pl-text-muted)',
                        border: '1px dashed var(--pl-card-border)',
                        borderRadius: '10px',
                        fontSize: '12.5px'
                      }}>
                        <Tag size={24} style={{ margin: '0 auto 6px', display: 'block', opacity: 0.5 }} />
                        No items in this price list
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleAddItemRow}
                      style={{
                        marginTop: '10px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        borderRadius: '6px',
                        border: '1px solid var(--pl-btn-secondary-border)',
                        background: 'var(--pl-btn-secondary-bg)',
                        color: 'var(--pl-btn-secondary-text)',
                        cursor: 'pointer'
                      }}
                    >
                      <Plus size={13} /> Add Row
                    </button>
                    <div className="data-grid" style={{ marginTop: '12px' }}>
                      {renderCustomFieldsForSection("items")}
                    </div>
                  </div>
                </div>
              )}

              {/* Custom Sections */}
              {priceListCustom?.getCustomSections?.()?.map(renderCustomSection)}
            </div>
          </div>

          {/* Right: Live Summary Sidebar */}
          <aside className="pl-summary-column">
            <div className="ls-panel">
              <div className="ls-panel-head">
                <div className="ls-panel-title-wrap">
                  <div className="ls-panel-icon">
                    <Tag size={13} />
                  </div>
                  <span className="ls-panel-heading">Live Summary</span>
                </div>
                <span className="ls-panel-id">#{id}</span>
              </div>

              {/* Quick Overview */}
              <div className="ls-section">
                <div className="ls-row" onClick={() => toggleSummarySection("overview")}>
                  <div className="ls-row-left">
                    <div className="ls-row-icon"><Tag size={12} /></div>
                    <span className="ls-row-label">Quick Overview</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.enabled ? "Active" : "Inactive"}</span>
                    <svg className={`ls-chevron ${openSummarySections.overview ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>
                <div className={`ls-body ${openSummarySections.overview ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Name</span>
                      <span className="ls-v">{formData.price_list_name || "—"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Currency</span>
                      <span className="ls-v">{formData.currency || "—"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Parent</span>
                      <span className="ls-v">{parentName || "None"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing Rules */}
              <div className="ls-section">
                <div className="ls-row" onClick={() => toggleSummarySection("settings")}>
                  <div className="ls-row-left">
                    <div className="ls-row-icon"><ShieldCheck size={12} /></div>
                    <span className="ls-row-label">Pricing Rules</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">
                      {[formData.buying && "Buying", formData.selling && "Selling"].filter(Boolean).join(", ") || "None"}
                    </span>
                    <svg className={`ls-chevron ${openSummarySections.settings ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>
                <div className={`ls-body ${openSummarySections.settings ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Buying</span>
                      <span className="ls-v">{formData.buying ? "Yes" : "No"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Selling</span>
                      <span className="ls-v">{formData.selling ? "Yes" : "No"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Non-UOM</span>
                      <span className="ls-v">{formData.price_not_uom_dependent ? "Yes" : "No"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Coverage */}
              <div className="ls-section">
                <div className="ls-row" onClick={() => toggleSummarySection("coverage")}>
                  <div className="ls-row-left">
                    <div className="ls-row-icon"><Globe size={12} /></div>
                    <span className="ls-row-label">Coverage &amp; Items</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{(formData.items || []).length} items</span>
                    <svg className={`ls-chevron ${openSummarySections.coverage ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>
                <div className={`ls-body ${openSummarySections.coverage ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Countries</span>
                      <span className="ls-v">{(formData.applicable_for_countries || []).length}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Items</span>
                      <span className="ls-v">{(formData.items || []).length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Record Actions (Matching CustomerGroupDetail) */}
              <div className="ls-record-section">
                <div className="ls-record-head">
                  <div className="ls-panel-icon">
                    <Tag size={12} />
                  </div>
                  <span className="ls-record-heading">Record Actions</span>
                </div>
                <RecordSidebar
                  doctype="price-lists"
                  docId={String(id)}
                  assignedTo={assignedTo || ""}
                  onAssignedTo={(email) => setAssignedTo(email)}
                  tags={tags || ""}
                  onTagsChange={(newTags) => setTags(typeof newTags === 'string' ? newTags : (Array.isArray(newTags) ? newTags.join(', ') : ''))}
                />
                <ActivityLog doctype="Price List" docId={String(id)} refreshKey={refreshTrigger} />
              </div>
            </div>
          </aside>
        </div>
      </div>
      {/* Row View Sub-Modal */}
      {rowViewingIndex !== null && editingItemData && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.5)', zIndex: 1000000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', borderRadius: '12px', width: '90%', maxWidth: '500px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#0f172a' }}> {getDoctypeAlias('Edit Item')} Details </h3>
              <button onClick={() => { setRowViewingIndex(null); setEditingItemData(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }} disabled={isSavingRow}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '24px', overflowY: 'auto', maxHeight: '70vh', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Item</label>
                <input type="text" className="pl-input" value={editingItemData.item || ''} readOnly style={{ background: '#f8fafc', color: '#64748b' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Price</label>
                  <input type="number" className="pl-input" style={{ textAlign: 'right' }} value={editingItemData.price || ''} onChange={(e) => handleRowItemChange('price', e.target.value)} disabled={isSavingRow} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Proposed %</label>
                  <input type="number" className="pl-input" style={{ textAlign: 'right' }} value={editingItemData.proposed_percentage || ''} onChange={(e) => handleRowItemChange('proposed_percentage', e.target.value)} disabled={isSavingRow} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Actual Price</label>
                  <input type="number" className="pl-input" style={{ textAlign: 'right' }} value={editingItemData.actual_price || ''} onChange={(e) => handleRowItemChange('actual_price', e.target.value)} disabled={isSavingRow} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Suggested Price</label>
                  <input type="number" className="pl-input" style={{ textAlign: 'right' }} value={editingItemData.suggested_price || ''} onChange={(e) => handleRowItemChange('suggested_price', e.target.value)} disabled={isSavingRow} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Margin %</label>
                  <input type="text" className="pl-input" value={editingItemData.margin || ''} readOnly style={{ textAlign: 'right', background: '#f8fafc', color: '#64748b' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Price History</label>
                <div
                  className="pl-input"
                  style={{
                    background: '#f8fafc',
                    color: '#64748b',
                    height: 'auto',
                    minHeight: '100px',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    lineHeight: '1.5',
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word',
                    cursor: 'default'
                  }}
                >
                  {editingItemData.price_history || 'No history available.'}
                </div>
              </div>
            </div>
            <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => { setRowViewingIndex(null); setEditingItemData(null); }} style={{ padding: '8px 16px', background: 'none', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', color: '#475569' }} disabled={isSavingRow}>
                Cancel
              </button>
              <button onClick={handleSaveRowItem} style={{ padding: '8px 16px', background: '#099268', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', color: '#fff' }} disabled={isSavingRow}>
                {isSavingRow ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


