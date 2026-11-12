import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import {
  X,
  Folder,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Save,
  Eye,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

// Import your modal components
import CompanyCreateModal from "../company/CompanyCreateModal";
import PriceListModal from "../priceList/PriceListModal";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import TaxTemplateModal from "../tax/TaxTemplateModal";
import WarehouseModal from "../warehouse/WarehouseModal";

const INITIAL_FORM = {
  name: "",
  description: "",
  parent_group_id: "",
  is_group: false,
  is_active: true,
  defaults: [{ company_id: "", warehouse_id: "", price_list_id: "" }],
  taxes: [{ item_tax_template_id: "", tax_category: "", valid_from: "", min_net_rate: "", max_net_rate: "" }],
  custom_fields: {}
};

// SearchableSelect component - dropdown always downwards but not clipped
function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAdvancedSearch,
  onNavigateToDetail,
  canNavigate = false,
  loading = false,
  label = "",
  required = false
}) {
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
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayValue = value || searchTerm;

  const filteredOptions = (options || []).filter(opt => {
    if (!opt) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  return (
    <div className="searchable-wrapper" style={{ width: '100%', position: 'relative' }}>
      {label && (
        <label className={`itemgroup-label ${required ? 'itemgroup-label-required' : ''}`}>
          {label}
        </label>
      )}
      <div style={{ display: "flex", gap: "8px", alignItems: "center", width: '100%' }}>
        <div style={{ flex: 1, position: "relative" }}>
          <input
            ref={inputRef}
            type="text"
            className="itemgroup-input"
            value={displayValue}
            onClick={() => !loading && setIsOpen(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onChange(e.target.value);
              setIsOpen(true);
            }}
            placeholder={loading ? `Loading ${entityName}...` : placeholder}
            disabled={loading}
            style={{ width: '100%' }}
          />

          {isOpen && !loading && (
            <div
              ref={dropdownRef}
              className="dropdown-list"
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                zIndex: 999999,
                marginTop: "4px",
              }}
            >
              <div style={{ padding: "8px", borderBottom: "1px solid #e2e8f0", background: "white" }}>
                <input
                  type="text"
                  className="itemgroup-input"
                  style={{
                    width: "100%",
                    height: "36px",
                    fontSize: "13px",
                    padding: "0 12px",
                  }}
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
              </div>
              <div style={{ maxHeight: "250px", overflowY: "auto" }}>
                {filteredOptions.length > 0 ? (
                  filteredOptions.slice(0, 20).map((opt) => (
                    <div
                      key={opt}
                      className="dropdown-item"
                      onMouseDown={(e) => {
                        e.preventDefault();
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
                    className="dropdown-item"
                    style={{ color: "#868e96", fontStyle: "italic" }}
                  >
                    No results found
                  </div>
                )}
              </div>
              <div style={{ borderTop: "1px solid #e2e8f0", background: "white" }}>
                <div
                  className="dropdown-item"
                  style={{ color: "#0e8a66", fontWeight: 600 }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onCreateNew?.();
                    setIsOpen(false);
                  }}
                >
                  + Create {getDoctypeAlias('New')} {entityName}
                </div>
                <div
                  className="dropdown-item"
                  style={{ color: "#0e8a66", fontWeight: 600 }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onAdvancedSearch?.();
                    setIsOpen(false);
                  }}
                >
                  🔍 Advanced Search
                </div>
              </div>
            </div>
          )}
        </div>

        {canNavigate && onNavigateToDetail && value && (
          <button
            type="button"
            onClick={onNavigateToDetail}
            style={{
              height: "44px",
              width: "44px",
              padding: "0",
              border: "1.5px solid #e2e8f0",
              borderRadius: "10px",
              background: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
            title={`View ${value} details`}
          >
            <Eye size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

// AdvancedSearchModal Component
function AdvancedSearchModal({ title, options, onSelect, onClose }) {
  const [pattern, setPattern] = useState("");

  const filtered = (options || []).filter(opt => {
    if (!pattern.trim()) return true;
    const p = pattern.toLowerCase();
    const clean = p.replace(/%/g, "");
    const isStart = p.startsWith("%");
    const isEnd = p.endsWith("%");
    const s = opt.toString().toLowerCase();
    if (isStart && isEnd) return s.includes(clean);
    if (isStart) return s.endsWith(clean);
    if (isEnd) return s.startsWith(clean);
    return s.includes(clean);
  });

  return (
    <div className="sub-modal-overlay" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white", borderRadius: 20, width: 600,
        maxWidth: "90vw", maxHeight: "80vh", overflow: "hidden",
        display: "flex", flexDirection: "column",
        boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
      }}>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "20px 24px", borderBottom: "1px solid #e2e8f0"
        }}>
          <h4 style={{ margin: 0, fontFamily: "Sora, sans-serif", fontSize: 18, fontWeight: 600 }}>
            Advanced Search — {title}
          </h4>
          <button onClick={onClose} style={{
            background: "none", border: "none",
            fontSize: 24, cursor: "pointer", color: "#64748b"
          }}>—</button>
        </div>
        <div style={{ padding: 24, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{
              fontSize: 12, fontWeight: 600, color: "#475569",
              textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8
            }}>
              Search Pattern (use % for wildcard)
            </label>
            <input
              autoFocus
              type="text"
              className="itemgroup-input"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Examples: Tech%, %Corp, %Solutions%"
            />
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
              Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
            </div>
          </div>
          <div style={{
            flex: 1, overflowY: "auto", border: "1px solid #e2e8f0",
            borderRadius: 12, marginBottom: 16
          }}>
            {filtered.length > 0 ? filtered.map(opt => (
              <div key={opt} onClick={() => { onSelect(opt); onClose(); }}
                style={{
                  padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                  fontSize: 14, transition: "background 0.15s"
                }}
                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                onMouseLeave={e => e.currentTarget.style.background = "white"}
              >
                {opt}
              </div>
            )) : (
              <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
                No results found
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button onClick={onClose} className="itemgroup-btn itemgroup-btn-secondary">Cancel</button>
            <button onClick={onClose} className="itemgroup-btn itemgroup-btn-primary">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// CollapsibleSection component
function CollapsibleSection({ number, title, badge, children, defaultExpanded = true, dataSection, dataCustomSection }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="itemgroup-card" data-section={dataSection} data-custom-section={dataCustomSection}>
      <div className="itemgroup-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="itemgroup-card-header-left">
          <div className="itemgroup-card-number">{number}</div>
          <div className="itemgroup-card-title">{title}</div>
          {badge && <span className="itemgroup-card-badge">{badge}</span>}
        </div>
        {expanded ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
      </div>
      <div className={`itemgroup-card-body ${expanded ? '' : 'collapsed'}`}>
        {children}
      </div>
    </div>
  );
}

export default function ItemGroupCreate({ isOpen, onClose, onSuccess, initialData, isEditing }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [groups, setGroups] = useState([]);
  const [groupsData, setGroupsData] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companiesData, setCompaniesData] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [warehousesData, setWarehousesData] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [priceListsData, setPriceListsData] = useState([]);
  const [taxTemplates, setTaxTemplates] = useState([]);
  const [taxTemplatesData, setTaxTemplatesData] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [taxCategoriesData, setTaxCategoriesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Store which row is being edited for creating new items
  const [editingDefaultRowIndex, setEditingDefaultRowIndex] = useState(null);
  const [editingTaxRowIndex, setEditingTaxRowIndex] = useState(null);

  // Sub-modal visibility
  const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
  const [showCreateWarehouseModal, setShowCreateWarehouseModal] = useState(false);
  const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);
  const [showCreateTaxTemplateModal, setShowCreateTaxTemplateModal] = useState(false);
  const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] = useState(false);

  // Track which field triggered warehouse modal
  const [pendingWarehouseRowIndex, setPendingWarehouseRowIndex] = useState(null);

  // Advanced search state
  const [activeAdvSearch, setActiveAdvSearch] = useState(null);
  const [advSearchOptions, setAdvSearchOptions] = useState([]);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  // Customization & More menu states
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const itemGroupCustom = useDocTypeCustomization("Item Group", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setFormData(prev => ({
        ...prev,
        custom_fields: typeof nextCustom === 'function' ? nextCustom(prev.custom_fields || {}) : nextCustom
      }));
    }
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const formEl = document.querySelector(".itemgroup-modal") || document.querySelector(".itemgroup-body") || document.querySelector("form");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Item Group");
        const sections = Array.isArray(layout) ? layout : (layout?.sections || []);
        if (sections.length) {
          setDiscoveredSections(sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value
      }
    }));
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = itemGroupCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map(cf => (
      <div key={cf.fieldname} className="itemgroup-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
        <DynamicCustomField
          field={cf}
          value={formData.custom_fields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={Boolean(cf.read_only)}
        />
      </div>
    ));
  };

  // Helper functions
  const getGroupName = (id) => {
    if (!id) return "";
    const found = groupsData.find(g => g.id === id);
    return found?.name || id;
  };

  const getCompanyName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && companies.includes(id)) return id;
    const found = companiesData.find(c => c.id === id || c.company_name === id);
    return found?.company_name || id;
  };

  const getWarehouseName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && warehouses.includes(id)) return id;
    const found = warehousesData.find(w => w.id === id || w.warehouse_name === id);
    return found?.warehouse_name || id;
  };

  const getWarehouseId = (name) => {
    if (!name) return "";
    const found = warehousesData.find(w => w.warehouse_name === name);
    return found?.id || name;
  };

  const getPriceListName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && priceLists.includes(id)) return id;
    const found = priceListsData.find(pl => pl.id === id || pl.price_list_name === id);
    return found?.price_list_name || id;
  };

  const getTaxTemplateName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && taxTemplates.includes(id)) return id;
    const found = taxTemplatesData.find(t => t.id === id || t.name === id);
    return found?.name || id;
  };

  const getTaxCategoryName = (id) => {
    if (!id) return "";
    if (typeof id === 'string' && taxCategories.includes(id)) return id;
    const found = taxCategoriesData.find(tc => tc.id === id || (tc.title || tc.name) === id);
    return found?.title || found?.tax_category_name || found?.name || id;
  };

  // Save modal state for navigation
  const saveModalState = () => {
    const dataToSave = {
      ...formData,
      defaults: formData.defaults.map(d => ({
        ...d,
        company_id: getCompanyName(d.company_id),
        warehouse_id: getWarehouseName(d.warehouse_id),
        price_list_id: getPriceListName(d.price_list_id)
      })),
      taxes: formData.taxes.map(t => ({
        ...t,
        item_tax_template_id: getTaxTemplateName(t.item_tax_template_id),
        tax_category: getTaxCategoryName(t.tax_category)
      }))
    };
    sessionStorage.setItem('itemGroupModalFormData', JSON.stringify(dataToSave));
    sessionStorage.setItem('itemGroupModalIsOpen', 'true');
    sessionStorage.setItem('navigatingFromItemGroupModal', 'true');
  };

  // Sync IDs when data is loaded
  useEffect(() => {
    if (isDataLoaded && formData) {
      // Sync company IDs
      const syncedDefaults = formData.defaults.map(d => {
        const company = companiesData.find(c => c.company_name === d.company_id || c.id === d.company_id);
        const warehouse = warehousesData.find(w => w.warehouse_name === d.warehouse_id || w.id === d.warehouse_id);
        const priceList = priceListsData.find(pl => pl.price_list_name === d.price_list_id || pl.id === d.price_list_id);
        return {
          ...d,
          company_id: company?.id || d.company_id,
          warehouse_id: warehouse?.id || d.warehouse_id,
          price_list_id: priceList?.id || d.price_list_id
        };
      });

      // Sync tax IDs
      const syncedTaxes = formData.taxes.map(t => {
        const taxTemplate = taxTemplatesData.find(tm => tm.name === t.item_tax_template_id || tm.id === t.item_tax_template_id);
        const taxCategory = taxCategoriesData.find(tc => (tc.title || tc.name) === t.tax_category || tc.id === t.tax_category);
        return {
          ...t,
          item_tax_template_id: taxTemplate?.id || t.item_tax_template_id,
          tax_category: taxCategory?.id || t.tax_category
        };
      });

      if (JSON.stringify(syncedDefaults) !== JSON.stringify(formData.defaults) ||
        JSON.stringify(syncedTaxes) !== JSON.stringify(formData.taxes)) {
        setFormData(prev => ({
          ...prev,
          defaults: syncedDefaults,
          taxes: syncedTaxes
        }));
      }
    }
  }, [groupsData, companiesData, warehousesData, priceListsData, taxTemplatesData, taxCategoriesData, isDataLoaded]);

  useEffect(() => {
    if (isOpen) {
      const navigatingBack = sessionStorage.getItem('navigatingFromItemGroupModal') === 'true';
      const savedFormData = sessionStorage.getItem('itemGroupModalFormData');

      if (navigatingBack && savedFormData) {
        try {
          const parsedData = JSON.parse(savedFormData);
          setFormData(parsedData);
          sessionStorage.removeItem('navigatingFromItemGroupModal');
          sessionStorage.removeItem('itemGroupModalFormData');
          sessionStorage.removeItem('itemGroupModalIsOpen');

          fetchData();
        } catch (err) {
          console.error("Error restoring form data:", err);
        }
      } else {
        if (initialData && isEditing) {
          setFormData({
            name: initialData.name || "",
            description: initialData.description || "",
            parent_group_id: initialData.parent_group_id || "",
            is_group: initialData.is_group || false,
            is_active: initialData.is_active !== false,
            defaults: initialData.defaults?.length ? initialData.defaults : [{ company_id: "", warehouse_id: "", price_list_id: "" }],
            taxes: initialData.taxes?.length ? initialData.taxes : [{ item_tax_template_id: "", tax_category: "", valid_from: "", min_net_rate: "", max_net_rate: "" }],
            custom_fields: initialData.custom_fields || {}
          });
        } else {
          setFormData(INITIAL_FORM);
        }
        fetchData();
      }
      setError("");
      setSuccess("");
    }
  }, [isOpen, initialData, isEditing]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [
        groupsRes, companiesRes, warehousesRes,
        priceListsRes, taxTemplatesRes, taxCategoriesRes
      ] = await Promise.all([
        fetch(`${API_BASE_URL}/items/groups/`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/companies`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/warehouses`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/price-lists`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/tax-templates`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/tax-categories`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (groupsRes.ok) {
        const data = await groupsRes.json();
        setGroupsData(data);
        setGroups(data.map(g => g.name));
      }
      if (companiesRes.ok) {
        const data = await companiesRes.json();
        setCompaniesData(data);
        setCompanies(data.map(c => c.company_name));
      }
      if (warehousesRes.ok) {
        const data = await warehousesRes.json();
        setWarehousesData(data);
        setWarehouses(data.map(w => w.warehouse_name));
      }
      if (priceListsRes.ok) {
        const data = await priceListsRes.json();
        setPriceListsData(data);
        setPriceLists(data.map(pl => pl.price_list_name));
      }
      if (taxTemplatesRes.ok) {
        const data = await taxTemplatesRes.json();
        setTaxTemplatesData(data);
        setTaxTemplates(data.map(t => t.name));
      }
      if (taxCategoriesRes.ok) {
        const data = await taxCategoriesRes.json();
        setTaxCategoriesData(data);
        setTaxCategories(data.map(tc => tc.title || tc.name));
      }

      setIsDataLoaded(true);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Refresh functions
  const refreshCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompaniesData(data);
        setCompanies(data.map(c => c.company_name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshWarehouses = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/warehouses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setWarehousesData(data);
        setWarehouses(data.map(w => w.warehouse_name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshPriceLists = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPriceListsData(data);
        setPriceLists(data.map(pl => pl.price_list_name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshTaxTemplates = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-templates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTaxTemplatesData(data);
        setTaxTemplates(data.map(t => t.name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const refreshTaxCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTaxCategoriesData(data);
        setTaxCategories(data.map(tc => tc.title || tc.name));
        return data;
      }
    } catch (err) { console.error(err); }
    return [];
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Defaults table handlers
  const handleDefaultChange = (index, field, value) => {
    const updatedDefaults = [...formData.defaults];
    updatedDefaults[index][field] = value;
    setFormData(prev => ({ ...prev, defaults: updatedDefaults }));
  };

  const addDefaultRow = () => {
    setFormData(prev => ({
      ...prev,
      defaults: [...prev.defaults, { company_id: "", warehouse_id: "", price_list_id: "" }]
    }));
  };

  const removeDefaultRow = (index) => {
    if (formData.defaults.length === 1) return;
    const updatedDefaults = formData.defaults.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, defaults: updatedDefaults }));
  };

  // Taxes table handlers
  const handleTaxChange = (index, field, value) => {
    const updatedTaxes = [...formData.taxes];
    updatedTaxes[index][field] = value;
    setFormData(prev => ({ ...prev, taxes: updatedTaxes }));
  };

  const addTaxRow = () => {
    setFormData(prev => ({
      ...prev,
      taxes: [...prev.taxes, { item_tax_template_id: "", tax_category: "", valid_from: "", min_net_rate: "", max_net_rate: "" }]
    }));
  };

  const removeTaxRow = (index) => {
    if (formData.taxes.length === 1) return;
    const updatedTaxes = formData.taxes.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, taxes: updatedTaxes }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Item Group Name is required");
      setSaving(false);
      return;
    }

    // Resolve names ? IDs at submit time
    const resolvedDefaults = formData.defaults.map(d => ({
      ...d,
      company_id: companiesData.find(c => c.company_name === d.company_id || c.id === d.company_id)?.id || d.company_id,
      warehouse_id: warehousesData.find(w => w.warehouse_name === d.warehouse_id || w.id === d.warehouse_id)?.id || d.warehouse_id,
      price_list_id: priceListsData.find(pl => pl.price_list_name === d.price_list_id || pl.id === d.price_list_id)?.id || d.price_list_id,
    }));

    const resolvedTaxes = formData.taxes.map(t => ({
      ...t,
      item_tax_template_id: taxTemplatesData.find(tm => tm.name === t.item_tax_template_id || tm.id === t.item_tax_template_id)?.id || t.item_tax_template_id,
      tax_category: taxCategoriesData.find(tc => (tc.title || tc.name) === t.tax_category || tc.id === t.tax_category)?.id || t.tax_category,
    }));

    const filteredDefaults = resolvedDefaults
      .filter(d => d.company_id && d.company_id !== "")
      .map(d => ({
        ...d,
        price_list_id: d.price_list_id === "" ? null : d.price_list_id,
        warehouse_id: d.warehouse_id === "" ? null : d.warehouse_id,
      }));
    const filteredTaxes = resolvedTaxes
      .filter(t => t.item_tax_template_id && t.item_tax_template_id !== "")
      .map(t => ({
        ...t,
        tax_category: t.tax_category === "" ? null : t.tax_category,
        valid_from: t.valid_from === "" ? null : t.valid_from,
        min_net_rate: t.min_net_rate === "" ? null : (t.min_net_rate ? parseFloat(t.min_net_rate) : null),
        max_net_rate: t.max_net_rate === "" ? null : (t.max_net_rate ? parseFloat(t.max_net_rate) : null),
      }));

    try {
      const url = isEditing
        ? `${API_BASE_URL}/items/groups/${initialData.id}`
        : `${API_BASE_URL}/items/groups/`;
      const method = isEditing ? 'PUT' : 'POST';

      const payload = {
        name: formData.name,
        description: formData.description,
        parent_group_id: formData.parent_group_id || null,
        is_group: formData.is_group,
        is_active: formData.is_active,
        defaults: filteredDefaults,
        taxes: filteredTaxes,
        custom_fields: formData.custom_fields || {}
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const result = await response.json();

        sessionStorage.removeItem('itemGroupModalFormData');
        sessionStorage.removeItem('navigatingFromItemGroupModal');
        sessionStorage.removeItem('itemGroupModalIsOpen');

        setSuccess(isEditing ? "Item group updated successfully!" : "Item group created successfully!");
        setTimeout(() => {
          onSuccess && onSuccess(result);
          onClose();
        }, 1500);
      } else {
        const err = await response.json();
        let errMsg = "Failed to save item group";
        if (err.detail) {
          if (typeof err.detail === 'string') errMsg = err.detail;
          else if (Array.isArray(err.detail)) errMsg = err.detail.map(e => e.msg || JSON.stringify(e)).join(", ");
          else errMsg = JSON.stringify(err.detail);
        }
        setError(errMsg);
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

        .itemgroup-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          backdrop-filter: blur(5px);
        }

        .itemgroup-modal {
          background: #f4f5fa;
          width: 100vw;
          height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: itemgroupSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes itemgroupSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .itemgroup-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e2e8f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          z-index: 10;
        }

        .itemgroup-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .itemgroup-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .itemgroup-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .itemgroup-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .itemgroup-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .itemgroup-close {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f5f4fb;
          border: 1px solid #e4e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 20px;
          color: #7a788e;
          transition: all 0.15s;
        }

        .itemgroup-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .itemgroup-body {
          flex: 1;
          overflow-y: auto;
          overflow-x: visible !important;
          padding: 28px 32px;
          background: #f4f5fa;
        }

        .itemgroup-body::-webkit-scrollbar {
          width: 6px;
        }
        .itemgroup-body::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }

        .itemgroup-card {
          background: #fff;
          border: 1px solid #e9ecf2;
          border-radius: 16px;
          overflow: visible !important;
          margin-bottom: 24px;
          box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
          position: relative;
        }

        .itemgroup-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 2px solid #f1f5f9;
          background: #fefefe;
          cursor: pointer;
          user-select: none;
        }

        .itemgroup-card-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .itemgroup-card-number {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .itemgroup-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
        }

        .itemgroup-card-badge {
          font-size: 11px;
          color: #0e8a66;
          background: #ecfdf5;
          padding: 4px 10px;
          border-radius: 20px;
          font-weight: 600;
        }

        .itemgroup-card-body {
          padding: 24px;
          overflow: visible !important;
          transition: all 0.3s ease;
        }

        .itemgroup-card-body.collapsed {
          display: none;
        }

        .itemgroup-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          overflow: visible;
        }

        .itemgroup-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          overflow: visible;
          position: relative;
        }

        .itemgroup-label {
          font-size: 12px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .itemgroup-label-required::after {
          content: ' *';
          color: #ef4444;
        }

        .itemgroup-input,
        .itemgroup-select,
        .itemgroup-textarea {
          height: 46px;
          padding: 0 18px;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 15px;
          font-family: 'DM Sans', sans-serif;
          color: #1e293b;
          background: #fff;
          outline: none;
          transition: all 0.2s;
          width: 100%;
        }

        .itemgroup-textarea {
          height: auto;
          padding: 12px 18px;
          resize: vertical;
          min-height: 80px;
        }

        .itemgroup-input:focus,
        .itemgroup-select:focus,
        .itemgroup-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .itemgroup-checkbox {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          background: #faf9fd;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1.5px solid #e2e8f0;
          transition: all 0.15s;
        }

        .itemgroup-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .itemgroup-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .itemgroup-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        .child-table-container {
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          overflow: visible !important;
        }

        .child-table {
          width: 100%;
          border-collapse: collapse;
        }

        .child-table th {
          padding: 12px 16px;
          background: #f8fafc;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #e2e8f0;
        }

        .child-table td {
          padding: 12px 16px;
          font-size: 13px;
          color: #1c1b2e;
          border-bottom: 1px solid #f1f5f9;
          overflow: visible !important;
          position: relative;
        }

        .child-table tr:last-child td {
          border-bottom: none;
        }

        .child-table tr:hover {
          background: #f8fafc;
        }

        .child-table-actions {
          display: flex;
          gap: 8px;
        }

        .child-btn {
          padding: 4px 8px;
          border-radius: 6px;
          border: none;
          background: transparent;
          cursor: pointer;
          transition: all 0.15s;
          color: #94a3b8;
        }

        .child-btn:hover {
          background: #f1f5f9;
          color: #0e8a66;
        }

        .child-btn-delete:hover {
          background: #fef2f2;
          color: #e11d48;
        }

        .add-row-btn {
          margin-top: 16px;
          padding: 10px 18px;
          background: #ffffff;
          border: 1.5px dashed #0e8a66;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          color: #0e8a66;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .add-row-btn:hover {
          background: #ecfdf5;
          border-color: #087f5b;
          color: #087f5b;
          transform: translateY(-1px);
        }

        .itemgroup-footer {
          padding: 18px 32px;
          border-top: 1px solid #e2e8f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-shrink: 0;
        }

        .itemgroup-footer-hint {
          font-size: 14px;
          color: #64748b;
          font-weight: 500;
        }

        .itemgroup-footer-hint span {
          color: #ef4444;
        }

        .itemgroup-footer-actions {
          display: flex;
          gap: 14px;
        }

        .itemgroup-btn {
          height: 46px;
          padding: 0 32px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .itemgroup-btn-secondary {
          background: #fff;
          border: 1.5px solid #e2e8f0;
          color: #475569;
        }

        .itemgroup-btn-secondary:hover {
          background: #f8fafc;
          border-color: #94a3b8;
        }

        .itemgroup-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
          box-shadow: 0 4px 12px rgba(14, 138, 102, 0.25);
        }

        .itemgroup-btn-primary:hover:not(:disabled) {
          background: #0a6b50;
          transform: translateY(-1px);
        }

        .itemgroup-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .itemgroup-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        .error-banner {
          background: #fef2f2;
          color: #991b1b;
          padding: 14px 18px;
          border-radius: 12px;
          border-left: 4px solid #ef4444;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .searchable-wrapper {
          position: relative;
          width: 100%;
          overflow: visible !important;
        }

        .dropdown-list {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
          max-height: 320px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          z-index: 999999;
          margin-top: 4px;
        }

        .dropdown-item {
          padding: 12px 18px;
          cursor: pointer;
          font-size: 14px;
          border-bottom: 1px solid #f1f5f9;
          transition: all 0.15s;
        }

        .dropdown-item:hover {
          background: #f8fafc;
          color: #0e8a66;
        }

        /* More Actions Dropdown Menu */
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

        .sub-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100010;
          backdrop-filter: blur(4px);
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1024px) {
          .itemgroup-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .itemgroup-header {
            padding: 0 20px;
          }
          .itemgroup-body {
            padding: 20px;
          }
          .itemgroup-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .itemgroup-footer-actions {
            width: 100%;
          }
          .itemgroup-btn {
            flex: 1;
            justify-content: center;
          }
          .itemgroup-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="itemgroup-overlay" onClick={onClose}>
        <div className="itemgroup-modal" onClick={e => e.stopPropagation()}>
          <div className="itemgroup-header">
            <div className="itemgroup-header-left">
              <div className="itemgroup-header-icon">
                <Folder size={18} />
              </div>
              <h2 className="itemgroup-title">
                {isEditing ? `Edit ${getDoctypeAlias('Item Group')}` : "New Item Group"}
                <span className="itemgroup-subtitle">— {isEditing ? "Modify existing group" : "Create new item category"}</span>
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ position: 'relative' }} ref={moreMenuRef}>
                <button
                  type="button"
                  style={{
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    color: '#475569',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  onClick={() => setIsMoreMenuOpen(prev => !prev)}
                  title="More options"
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
                      boxShadow: "0 10px 25px rgba(0,0,0,0.18)",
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
              <button className="itemgroup-close" onClick={onClose} title="Close">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="itemgroup-body">
            {error && (
              <div className="error-banner">
                <AlertCircle size={18} color="#e74c3c" />
                <div style={{ fontSize: '13px', color: '#b02020', flex: 1 }}>{error}</div>
                <button onClick={() => setError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>—</button>
              </div>
            )}
            {success && (
              <div className="error-banner" style={{ background: '#e0f2e9', color: '#0a6b50', borderLeftColor: '#0e8a66' }}>
                <CheckCircle2 size={18} />
                <div style={{ flex: 1 }}>{success}</div>
                <button onClick={() => setSuccess('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>—</button>
              </div>
            )}

            {loading ? (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                <RefreshCw size={48} style={{ animation: 'spin 1s linear infinite', color: '#0e8a66' }} />
              </div>
            ) : (
              <>
                {/* Section 1: General Settings */}
                <CollapsibleSection
                  number="1"
                  title={itemGroupCustom?.getSectionLabel?.("general_settings", "General Settings") || "General Settings"}
                  defaultExpanded={true}
                  dataSection="general_settings"
                >
                  <div className="itemgroup-grid">
                    {!itemGroupCustom?.isFieldHidden?.("name") && (
                      <div className="itemgroup-group" data-fieldname="name" data-fieldtype="Data" data-original-label="Item Group Name">
                        <label className={`itemgroup-label ${itemGroupCustom?.isFieldRequired?.("name") !== false ? 'itemgroup-label-required' : ''}`}>
                          {itemGroupCustom?.getFieldLabel?.("name", "Item Group Name") || "Item Group Name"}
                        </label>
                        <input
                          type="text"
                          className="itemgroup-input"
                          required={itemGroupCustom?.isFieldRequired?.("name") !== false}
                          value={formData.name}
                          onChange={e => handleChange("name", e.target.value)}
                          placeholder="e.g., Electronics, Furniture"
                          disabled={itemGroupCustom?.isFieldReadOnly?.("name")}
                        />
                      </div>
                    )}

                    {!itemGroupCustom?.isFieldHidden?.("parent_group_id") && (
                      <div data-fieldname="parent_group_id" data-fieldtype="Link" data-original-label="Parent Item Group">
                        <SearchableSelect
                          options={groups}
                          value={getGroupName(formData.parent_group_id)}
                          onChange={(val) => {
                            const found = groupsData.find(g => g.name === val);
                            handleChange("parent_group_id", found?.id || val);
                          }}
                          placeholder="Select parent group..."
                          entityName="Item Group"
                          onAdvancedSearch={() => {
                            setAdvSearchOptions(groups);
                            setActiveAdvSearch("parent_group");
                          }}
                          canNavigate={true}
                          onNavigateToDetail={() => {
                            if (formData.parent_group_id && groupsData.length > 0) {
                              const found = groupsData.find(g => g.id === formData.parent_group_id);
                              if (found?.id) {
                                saveModalState();
                                navigate(`/item-groups/${found.id}`);
                              }
                            }
                          }}
                          label={itemGroupCustom?.getFieldLabel?.("parent_group_id", "Parent Item Group") || "Parent Item Group"}
                          required={Boolean(itemGroupCustom?.isFieldRequired?.("parent_group_id"))}
                          loading={itemGroupCustom?.isFieldReadOnly?.("parent_group_id")}
                        />
                      </div>
                    )}

                    {!itemGroupCustom?.isFieldHidden?.("is_group") && (
                      <div className="itemgroup-group" data-fieldname="is_group" data-fieldtype="Check" data-original-label="Group Node (Folder)">
                        <label className="itemgroup-checkbox">
                          <input
                            type="checkbox"
                            checked={formData.is_group}
                            onChange={e => handleChange("is_group", e.target.checked)}
                            disabled={itemGroupCustom?.isFieldReadOnly?.("is_group")}
                          />
                          <span>{itemGroupCustom?.getFieldLabel?.("is_group", "Is Group (Folder)") || "Is Group (Folder)"}</span>
                        </label>
                        <div style={{ fontSize: '11px', color: '#9b98b8', marginTop: '4px', marginLeft: '30px' }}>
                          Only leaf nodes (non-group) can be assigned to items.
                        </div>
                      </div>
                    )}

                    {!itemGroupCustom?.isFieldHidden?.("is_active") && (
                      <div className="itemgroup-group" data-fieldname="is_active" data-fieldtype="Check" data-original-label="Enabled (Active)">
                        <label className="itemgroup-checkbox">
                          <input
                            type="checkbox"
                            checked={formData.is_active}
                            onChange={e => handleChange("is_active", e.target.checked)}
                            disabled={itemGroupCustom?.isFieldReadOnly?.("is_active")}
                          />
                          <span>{itemGroupCustom?.getFieldLabel?.("is_active", "Enabled (Active)") || "Enabled (Active)"}</span>
                        </label>
                      </div>
                    )}

                    {/* Custom fields in general_settings */}
                    {renderCustomFieldsForSection("general_settings")}
                  </div>

                  {!itemGroupCustom?.isFieldHidden?.("description") && (
                    <div className="itemgroup-group" style={{ marginTop: '16px' }} data-fieldname="description" data-fieldtype="Text" data-original-label="Description">
                      <label className="itemgroup-label">
                        {itemGroupCustom?.getFieldLabel?.("description", "Description") || "Description"}
                        {itemGroupCustom?.isFieldRequired?.("description") && " *"}
                      </label>
                      <textarea
                        className="itemgroup-input itemgroup-textarea"
                        rows="3"
                        value={formData.description}
                        onChange={e => handleChange("description", e.target.value)}
                        placeholder="Brief description of this item group..."
                        disabled={itemGroupCustom?.isFieldReadOnly?.("description")}
                      />
                    </div>
                  )}
                </CollapsibleSection>

                {/* Section 2: Defaults Table with Warehouse as SearchableSelect */}
                {!itemGroupCustom?.isFieldHidden?.("defaults") && (
                  <CollapsibleSection
                    number="2"
                    title={itemGroupCustom?.getSectionLabel?.("defaults", "Defaults") || "Defaults"}
                    defaultExpanded={true}
                    dataSection="defaults"
                  >
                  <div className="child-table-container">
                    <table className="child-table">
                      <thead>
                        <tr>
                          <th style={{ width: '40px' }}>#</th>
                          <th>Company <span style={{ color: '#ef4444' }}>*</span></th>
                          <th>Default Warehouse</th>
                          <th>Default Price List</th>
                          <th style={{ width: '50px' }}>✕</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.defaults.map((defaultRow, index) => (
                          <tr key={index}>
                            <td style={{ textAlign: 'center', color: '#9b98b8' }}>{index + 1}</td>
                            <td style={{ minWidth: '200px', overflow: 'visible' }}>
                              <SearchableSelect
                                options={companies}
                                value={getCompanyName(defaultRow.company_id)}
                                onChange={(val) => {
                                  let found = companiesData.find(c => c.company_name === val);
                                  if (!found) found = companiesData.find(c => c.id === val);
                                  handleDefaultChange(index, 'company_id', found?.id || val);
                                }}
                                placeholder="Select Company..."
                                entityName="Company"
                                onCreateNew={() => {
                                  saveModalState();
                                  setEditingDefaultRowIndex(index);
                                  setShowCreateCompanyModal(true);
                                }}
                                onAdvancedSearch={() => {
                                  setAdvSearchOptions(companies);
                                  setActiveAdvSearch("company");
                                }}
                                canNavigate={true}
                                onNavigateToDetail={() => {
                                  if (defaultRow.company_id) {
                                    saveModalState();
                                    navigate(`/companies/${defaultRow.company_id}`);
                                  }
                                }}
                              />
                            </td>
                            <td style={{ minWidth: '200px', overflow: 'visible' }}>
                              <SearchableSelect
                                options={warehouses}
                                value={getWarehouseName(defaultRow.warehouse_id)}
                                onChange={(val) => {
                                  let found = warehousesData.find(w => w.warehouse_name === val);
                                  if (!found) found = warehousesData.find(w => w.id === val);
                                  handleDefaultChange(index, 'warehouse_id', found?.id || val);
                                }}
                                placeholder="Select Warehouse..."
                                entityName="Warehouse"
                                onCreateNew={() => {
                                  saveModalState();
                                  setPendingWarehouseRowIndex(index);
                                  setShowCreateWarehouseModal(true);
                                }}
                                onAdvancedSearch={() => {
                                  setAdvSearchOptions(warehouses);
                                  setActiveAdvSearch("warehouse");
                                }}
                                canNavigate={true}
                                onNavigateToDetail={() => {
                                  if (defaultRow.warehouse_id) {
                                    saveModalState();
                                    navigate(`/warehouses/${defaultRow.warehouse_id}`);
                                  }
                                }}
                              />
                            </td>
                            <td style={{ minWidth: '200px', overflow: 'visible' }}>
                              <SearchableSelect
                                options={priceLists}
                                value={getPriceListName(defaultRow.price_list_id)}
                                onChange={(val) => {
                                  let found = priceListsData.find(pl => pl.price_list_name === val);
                                  if (!found) found = priceListsData.find(pl => pl.id === val);
                                  handleDefaultChange(index, 'price_list_id', found?.id || val);
                                }}
                                placeholder="Select Price List..."
                                entityName="Price List"
                                onCreateNew={() => {
                                  saveModalState();
                                  setEditingDefaultRowIndex(index);
                                  setShowCreatePriceListModal(true);
                                }}
                                onAdvancedSearch={() => {
                                  setAdvSearchOptions(priceLists);
                                  setActiveAdvSearch("price_list");
                                }}
                                canNavigate={true}
                                onNavigateToDetail={() => {
                                  if (defaultRow.price_list_id) {
                                    saveModalState();
                                    navigate(`/price-lists/${defaultRow.price_list_id}`);
                                  }
                                }}
                              />
                            </td>
                            <td>
                              <button
                                className="child-btn child-btn-delete"
                                onClick={() => removeDefaultRow(index)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button className="add-row-btn" onClick={addDefaultRow}>
                    <Plus size={14} /> Add Default Row
                  </button>
                  {renderCustomFieldsForSection("defaults")}
                </CollapsibleSection>
                )}

                {/* Section 3: Item Tax Table */}
                {!itemGroupCustom?.isFieldHidden?.("taxes") && (
                <CollapsibleSection
                  number="3"
                  title={itemGroupCustom?.getSectionLabel?.("taxes", "Item Tax") || "Item Tax"}
                  defaultExpanded={true}
                  dataSection="taxes"
                >
                  <div className="child-table-container">
                    <table className="child-table">
                      <thead>
                        <tr>
                          <th style={{ width: '40px' }}>#</th>
                          <th>Item Tax Template</th>
                          <th>Tax Category</th>
                          <th>Valid From</th>
                          <th>Min Net Rate</th>
                          <th>Max Net Rate</th>
                          <th style={{ width: '50px' }}>✕</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.taxes.map((taxRow, index) => (
                          <tr key={index}>
                            <td style={{ textAlign: 'center', color: '#9b98b8' }}>{index + 1}</td>
                            <td style={{ minWidth: '200px', overflow: 'visible' }}>
                              <SearchableSelect
                                options={taxTemplates}
                                value={getTaxTemplateName(taxRow.item_tax_template_id)}
                                onChange={(val) => {
                                  let found = taxTemplatesData.find(t => t.name === val);
                                  if (!found) found = taxTemplatesData.find(t => t.id === val);
                                  handleTaxChange(index, 'item_tax_template_id', found?.id || val);
                                }}
                                placeholder="Select Tax Template..."
                                entityName="Tax Template"
                                onCreateNew={() => {
                                  saveModalState();
                                  setEditingTaxRowIndex(index);
                                  setShowCreateTaxTemplateModal(true);
                                }}
                                onAdvancedSearch={() => {
                                  setAdvSearchOptions(taxTemplates);
                                  setActiveAdvSearch("tax_template");
                                }}
                                canNavigate={true}
                                onNavigateToDetail={() => {
                                  if (taxRow.item_tax_template_id) {
                                    saveModalState();
                                    navigate(`/tax-templates/${taxRow.item_tax_template_id}`);
                                  }
                                }}
                              />
                            </td>
                            <td style={{ minWidth: '200px', overflow: 'visible' }}>
                              <SearchableSelect
                                options={taxCategories}
                                value={getTaxCategoryName(taxRow.tax_category)}
                                onChange={(val) => {
                                  let found = taxCategoriesData.find(tc => (tc.title || tc.name) === val);
                                  if (!found) found = taxCategoriesData.find(tc => tc.id === val);
                                  handleTaxChange(index, 'tax_category', found?.id || val);
                                }}
                                placeholder="Select Tax Category..."
                                entityName="Tax Category"
                                onCreateNew={() => {
                                  saveModalState();
                                  setEditingTaxRowIndex(index);
                                  setShowCreateTaxCategoryModal(true);
                                }}
                                onAdvancedSearch={() => {
                                  setAdvSearchOptions(taxCategories);
                                  setActiveAdvSearch("tax_category");
                                }}
                                canNavigate={true}
                                onNavigateToDetail={() => {
                                  if (taxRow.tax_category) {
                                    saveModalState();
                                    navigate(`/tax-categories/${taxRow.tax_category}`);
                                  }
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="date"
                                className="itemgroup-input"
                                value={taxRow.valid_from || ""}
                                onChange={e => handleTaxChange(index, 'valid_from', e.target.value)}
                                style={{ height: '46px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                className="itemgroup-input"
                                value={taxRow.min_net_rate || ""}
                                onChange={e => handleTaxChange(index, 'min_net_rate', e.target.value)}
                                placeholder="0.00"
                                step="0.01"
                                style={{ height: '46px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                className="itemgroup-input"
                                value={taxRow.max_net_rate || ""}
                                onChange={e => handleTaxChange(index, 'max_net_rate', e.target.value)}
                                placeholder="0.00"
                                step="0.01"
                                style={{ height: '46px' }}
                              />
                            </td>
                            <td>
                              <button
                                className="child-btn child-btn-delete"
                                onClick={() => removeTaxRow(index)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button className="add-row-btn" onClick={addTaxRow}>
                    <Plus size={14} /> Add Tax Row
                  </button>
                  {renderCustomFieldsForSection("taxes")}
                </CollapsibleSection>
                )}

                {/* Dynamic Custom Sections */}
                {itemGroupCustom?.getCustomSections?.()?.map((sec, idx) => (
                  <CollapsibleSection
                    key={sec.key || sec.name}
                    number={String(4 + idx)}
                    title={sec.label || sec.title || sec.name}
                    defaultExpanded={true}
                    dataSection={sec.key || sec.name}
                    dataCustomSection={true}
                  >
                    <div className="itemgroup-grid">
                      {sec.fields?.map((cf) => (
                        <div key={cf.fieldname} className="itemgroup-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                          <DynamicCustomField
                            field={cf}
                            value={formData.custom_fields?.[cf.fieldname]}
                            onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                            disabled={Boolean(cf.read_only)}
                          />
                        </div>
                      ))}
                    </div>
                  </CollapsibleSection>
                ))}
              </>
            )}
          </div>

          <div className="itemgroup-footer">
            <div className="itemgroup-footer-hint">
              Fields marked <span>*</span> are required
            </div>
            <div className="itemgroup-footer-actions">
              <button type="button" className="itemgroup-btn itemgroup-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="button" className="itemgroup-btn itemgroup-btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? (
                  <>
                    <div className="itemgroup-spinner"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    {isEditing ? "Update Group" : "Create Group"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-modals */}
      {showCreateCompanyModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreateCompanyModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <CompanyCreateModal
              isOpen={showCreateCompanyModal}
              onClose={() => setShowCreateCompanyModal(false)}
              onSubmit={async (newCompany) => {
                const updatedCompanies = await refreshCompanies();
                if (newCompany?.company_name && editingDefaultRowIndex !== null) {
                  const found = updatedCompanies?.find(c => c.company_name === newCompany.company_name);
                  if (found) {
                    handleDefaultChange(editingDefaultRowIndex, 'company_id', found.id);
                    setEditingDefaultRowIndex(null);
                  }
                }
                setShowCreateCompanyModal(false);
              }}
              isEditing={false}
            />
          </div>
        </div>
      )}

      {showCreateWarehouseModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreateWarehouseModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <WarehouseModal
              isOpen={showCreateWarehouseModal}
              onClose={() => setShowCreateWarehouseModal(false)}
              onSubmit={async (newWarehouse) => {
                const updatedWarehouses = await refreshWarehouses();
                if (newWarehouse?.warehouse_name && pendingWarehouseRowIndex !== null) {
                  const found = updatedWarehouses?.find(w => w.warehouse_name === newWarehouse.warehouse_name);
                  if (found) {
                    handleDefaultChange(pendingWarehouseRowIndex, 'warehouse_id', found.id);
                    setPendingWarehouseRowIndex(null);
                  }
                }
                setShowCreateWarehouseModal(false);
              }}
            />
          </div>
        </div>
      )}

      {showCreatePriceListModal && (
        <PriceListModal
          isOpen={showCreatePriceListModal}
          onClose={() => setShowCreatePriceListModal(false)}
          onSubmit={async (newPriceList) => {
            const updatedPriceLists = await refreshPriceLists();
            if (newPriceList?.price_list_name && editingDefaultRowIndex !== null) {
              const found = updatedPriceLists?.find(pl => pl.price_list_name === newPriceList.price_list_name);
              if (found) {
                handleDefaultChange(editingDefaultRowIndex, 'price_list_id', found.id);
                setEditingDefaultRowIndex(null);
              }
            }
            setShowCreatePriceListModal(false);
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {showCreateTaxTemplateModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreateTaxTemplateModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <TaxTemplateModal
              isOpen={showCreateTaxTemplateModal}
              onClose={() => setShowCreateTaxTemplateModal(false)}
              onSuccess={async (newTemplate) => {
                const updatedTemplates = await refreshTaxTemplates();
                if (newTemplate?.name && editingTaxRowIndex !== null) {
                  const found = updatedTemplates?.find(t => t.name === newTemplate.name);
                  if (found) {
                    handleTaxChange(editingTaxRowIndex, 'item_tax_template_id', found.id);
                    setEditingTaxRowIndex(null);
                  }
                }
                setShowCreateTaxTemplateModal(false);
              }}
              isEditing={false}
            />
          </div>
        </div>
      )}

      {showCreateTaxCategoryModal && (
        <TaxCategoryModal
          isOpen={showCreateTaxCategoryModal}
          onClose={() => setShowCreateTaxCategoryModal(false)}
          onSubmit={async (newTaxCategory) => {
            const updatedCategories = await refreshTaxCategories();
            if (newTaxCategory?.title && editingTaxRowIndex !== null) {
              const found = updatedCategories?.find(tc => (tc.title || tc.name) === newTaxCategory.title);
              if (found) {
                handleTaxChange(editingTaxRowIndex, 'tax_category', found.id);
                setEditingTaxRowIndex(null);
              }
            }
            setShowCreateTaxCategoryModal(false);
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {/* Advanced Search Modal */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={advSearchOptions}
          onSelect={(val) => {
            if (activeAdvSearch === "parent_group") {
              const found = groupsData.find(g => g.name === val);
              handleChange("parent_group_id", found?.id || val);
            } else if (activeAdvSearch === "company") {
              const found = companiesData.find(c => c.company_name === val);
              if (found && editingDefaultRowIndex !== null) {
                handleDefaultChange(editingDefaultRowIndex, 'company_id', found.id);
              }
            } else if (activeAdvSearch === "warehouse") {
              const found = warehousesData.find(w => w.warehouse_name === val);
              if (found && pendingWarehouseRowIndex !== null) {
                handleDefaultChange(pendingWarehouseRowIndex, 'warehouse_id', found.id);
              }
            } else if (activeAdvSearch === "price_list") {
              const found = priceListsData.find(pl => pl.price_list_name === val);
              if (found && editingDefaultRowIndex !== null) {
                handleDefaultChange(editingDefaultRowIndex, 'price_list_id', found.id);
              }
            } else if (activeAdvSearch === "tax_template") {
              const found = taxTemplatesData.find(t => t.name === val);
              if (found && editingTaxRowIndex !== null) {
                handleTaxChange(editingTaxRowIndex, 'item_tax_template_id', found.id);
              }
            } else if (activeAdvSearch === "tax_category") {
              const found = taxCategoriesData.find(tc => (tc.title || tc.name) === val);
              if (found && editingTaxRowIndex !== null) {
                handleTaxChange(editingTaxRowIndex, 'tax_category', found.id);
              }
            }
            setActiveAdvSearch(null);
            setAdvSearchOptions([]);
          }}
          onClose={() => {
            setActiveAdvSearch(null);
            setAdvSearchOptions([]);
          }}
        />
      )}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          onSave={() => {
            setShowCustomizeModal(false);
            itemGroupCustom?.refetch();
          }}
          docType="Item Group"
          initialSections={discoveredSections}
          defaultSections={discoveredSections}
        />
      )}
    </>
  );
}




