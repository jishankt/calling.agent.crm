import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Globe,
  MapPin,
  Briefcase,
  Trash2,
  Plus,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronDown,
  Building2,
  Search
} from "lucide-react";
import { API_BASE_URL } from "../../config";

// Sub-modals for inline entity creation
import AddressModal from "../addressList/AddressModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import NewGenderPage from "../subModals/NewGenderPage";

// --- REUSABLE SEARCHABLE SELECT WITH CREATE NEW OPTION ---
function ContactSearchableSelect({
  label,
  required = false,
  value,
  options = [], // array of { id, label, sublabel } or string[]
  placeholder = "Select...",
  onChange,
  onCreateNew,
  createNewText = "Create New",
  allowCustom = false,
  disabled = false,
  extraHeaderAction = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    return (options || []).map(opt => {
      if (typeof opt === 'object' && opt !== null) {
        return {
          id: opt.id ?? opt.value ?? opt.name ?? opt.company_name ?? opt.supplier_name,
          label: opt.label ?? opt.supplier_name ?? opt.company_name ?? opt.name ?? String(opt.id),
          sublabel: opt.sublabel ?? opt.supplier_type ?? opt.country ?? ""
        };
      }
      return { id: opt, label: String(opt), sublabel: "" };
    });
  }, [options]);

  const selectedItem = useMemo(() => {
    if (value === undefined || value === null || value === "") return null;
    return normalizedOptions.find(o => String(o.id) === String(value) || String(o.label) === String(value));
  }, [normalizedOptions, value]);

  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return normalizedOptions;
    const term = searchTerm.toLowerCase();
    return normalizedOptions.filter(o =>
      o.label.toLowerCase().includes(term) ||
      (o.sublabel && o.sublabel.toLowerCase().includes(term))
    );
  }, [normalizedOptions, searchTerm]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        if (allowCustom && searchTerm.trim() && (!selectedItem || selectedItem.label !== searchTerm)) {
          onChange(searchTerm.trim(), { id: searchTerm.trim(), label: searchTerm.trim() });
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [allowCustom, searchTerm, selectedItem, onChange]);

  useEffect(() => {
    if (!isOpen) {
      if (selectedItem) {
        setSearchTerm(selectedItem.label);
      } else if (allowCustom && value) {
        setSearchTerm(String(value));
      } else {
        setSearchTerm("");
      }
    }
  }, [isOpen, selectedItem, value, allowCustom]);

  const handleSelect = (item) => {
    onChange(item.id, item);
    setSearchTerm(item.label);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("", null);
    setSearchTerm("");
    setIsOpen(false);
  };

  return (
    <div className="pl-field-group" ref={containerRef} style={{ position: 'relative' }}>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label className="pl-field-label">
            {label} {required && <span className="req">*</span>}
          </label>
          {extraHeaderAction}
        </div>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            width: '100%'
          }}
        >
          <input
            type="text"
            className="pl-input"
            disabled={disabled}
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (!isOpen) setIsOpen(true);
              if (allowCustom) {
                onChange(e.target.value, { id: e.target.value, label: e.target.value });
              }
            }}
            onFocus={() => setIsOpen(true)}
            style={{
              paddingRight: '34px',
              cursor: disabled ? 'not-allowed' : 'text'
            }}
          />

          {value && !disabled && (
            <div
              style={{
                position: 'absolute',
                right: '12px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <button
                type="button"
                onClick={handleClear}
                title="Clear selection"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '2px',
                  cursor: 'pointer',
                  color: '#9b98b8',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {isOpen && !disabled && (
          <div className="contact-autocomplete-dropdown">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = selectedItem && String(selectedItem.id) === String(opt.id);
                return (
                  <div
                    key={String(opt.id)}
                    className={`contact-autocomplete-item ${isSelected ? 'selected' : ''}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(opt);
                    }}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <span>{opt.label}</span>
                    {opt.sublabel && (
                      <span style={{ fontSize: '11px', color: 'var(--pl-text-muted)', marginLeft: '8px' }}>
                        {opt.sublabel}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="contact-autocomplete-no-results">
                {allowCustom && searchTerm.trim()
                  ? `Press enter or click outside to use "${searchTerm}"`
                  : 'No matches found.'}
              </div>
            )}

            {/* Create New option at the end of dropdown */}
            {onCreateNew && (
              <div
                className="contact-autocomplete-create-btn"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  onCreateNew();
                }}
              >
                <Plus size={14} />
                <span>{createNewText.replace(/^\+\s*/, '')}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// --- MAIN CREATE CONTACT COMPONENT ---
export default function CreateContact({ isModal = false, onClose, onSuccess, initialData = null } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Core Dropdown Dependencies lists arrays
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [savedSuppliers, setSavedSuppliers] = useState([]);
  const [savedCompanies, setSavedCompanies] = useState([]);
  const [genderOptions, setGenderOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAddressPreview, setSelectedAddressPreview] = useState('');

  // Sub-modal visibility states
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);

  // Autocomplete query and filter states for Address
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [filteredAddresses, setFilteredAddresses] = useState([]);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);

  const [openSections, setOpenSections] = useState({
    overview: true,
    communication: false,
    location: false,
  });
  const toggleSidebarSection = (sectionKey) => {
    setOpenSections(prev => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };

  // Consolidated form data state
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    email_address: '',
    designation: '',
    gender: '',
    status: '',
    company_name: '',
    address_id: '',
    custom_address_text: '',
    supplier_id: '',
    phone_numbers: [{ phone_type: 'Mobile', phone_number: '' }],
    social_links: [{ platform: 'LinkedIn', profile_url: '' }]
  });

  // Apply initial data if editing or pre-populating
  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        ...initialData,
        phone_numbers: initialData.phone_numbers && initialData.phone_numbers.length > 0
          ? initialData.phone_numbers
          : [{ phone_type: 'Mobile', phone_number: '' }],
        social_links: initialData.social_links && initialData.social_links.length > 0
          ? initialData.social_links
          : [{ platform: 'LinkedIn', profile_url: '' }]
      }));
    }
  }, [initialData]);

  // Fetch available addresses, suppliers, companies, and genders
  const fetchCRMDependencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

      const [addrRes, suppRes, compRes, genRes] = await Promise.all([
        fetch(`${API_BASE_URL}/addresses?skip=0&limit=200`, { headers }).catch(() => null),
        fetch(`${API_BASE_URL}/suppliers?skip=0&limit=200`, { headers }).catch(() => null),
        fetch(`${API_BASE_URL}/companies?limit=200`, { headers }).catch(() => null),
        fetch(`${API_BASE_URL}/genders`, { headers }).catch(() => null)
      ]);

      if (addrRes && addrRes.ok) {
        const addrResult = await addrRes.json();
        const addrList = addrResult.data || addrResult || [];
        const safeAddrList = Array.isArray(addrList) ? addrList : [];
        setSavedAddresses(safeAddrList);
        setFilteredAddresses(safeAddrList);

        // Auto-restore draft text if returning backwards
        const cachedForm = sessionStorage.getItem('contact_form_draft');
        if (cachedForm) {
          const parsedForm = JSON.parse(cachedForm);
          sessionStorage.removeItem('contact_form_draft');

          const newlyCreatedId = location.state?.newlyCreatedId || parsedForm.address_id;
          if (newlyCreatedId) {
            const targetedObj = safeAddrList.find(a => String(a.id) === String(newlyCreatedId));
            if (targetedObj) {
              parsedForm.address_id = targetedObj.id;
              setAddressSearchQuery(targetedObj.address_title);

              const addressLines = [
                targetedObj.address_title,
                `Type: ${targetedObj.address_type}`,
                targetedObj.address_line1,
                targetedObj.address_line2,
                targetedObj.city,
                targetedObj.state,
                `${targetedObj.country} - ${targetedObj.postal_code}`
              ].filter(line => line && line.trim() !== '');

              setSelectedAddressPreview(addressLines.join('\n'));
            }
          } else if (parsedForm.custom_address_text) {
            setAddressSearchQuery(parsedForm.custom_address_text);
          }
          setFormData(parsedForm);
        }
      }

      if (suppRes && suppRes.ok) {
        const suppResult = await suppRes.json();
        const suppList = suppResult.data || suppResult || [];
        const safeSuppList = Array.isArray(suppList) ? suppList : [];
        setSavedSuppliers(safeSuppList);

        // Check if returning from SupplierPage with a newly created supplier
        const newlyCreatedSupplierName = location.state?.newSupplierValue || sessionStorage.getItem('newlyCreatedSupplier');
        let newSupplierId = location.state?.newlyCreatedSupplierId;
        try {
          const raw = sessionStorage.getItem('itemCreatedSupplier');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.id) newSupplierId = parsed.id;
          }
        } catch (e) { }

        if (newSupplierId || newlyCreatedSupplierName) {
          const targetedSupp = safeSuppList.find(s =>
            (newSupplierId && String(s.id) === String(newSupplierId)) ||
            (newlyCreatedSupplierName && s.supplier_name?.toLowerCase() === newlyCreatedSupplierName.toLowerCase())
          );
          if (targetedSupp) {
            setFormData(prev => ({ ...prev, supplier_id: String(targetedSupp.id) }));
          } else if (newSupplierId) {
            setFormData(prev => ({ ...prev, supplier_id: String(newSupplierId) }));
          }
          sessionStorage.removeItem('newlyCreatedSupplier');
          sessionStorage.removeItem('itemCreatedSupplier');
        }
      }

      if (compRes && compRes.ok) {
        const compResult = await compRes.json();
        const compList = compResult.data || compResult || [];
        setSavedCompanies(Array.isArray(compList) ? compList : []);
      }

      if (genRes && genRes.ok) {
        const genResult = await genRes.json();
        const list = Array.isArray(genResult) ? genResult : (genResult.data || []);
        if (list.length > 0) {
          const names = list.map(g => (typeof g === 'string' ? g : g.name || g.gender_name || g.gender)).filter(Boolean);
          setGenderOptions(Array.from(new Set(names)));
        }
      }
    } catch (err) {
      console.error("Failed to sync structural dependencies arrays:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCRMDependencies();
  }, [location.state]);

  // Click outside for address dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowAddressDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Address search query and filter
  const handleAddressSearchChange = (e) => {
    const query = e.target.value;
    setAddressSearchQuery(query);
    setShowAddressDropdown(true);

    if (!query.trim()) {
      setFilteredAddresses(savedAddresses);
      setFormData(prev => ({ ...prev, address_id: '', custom_address_text: '' }));
      setSelectedAddressPreview('');
      return;
    }

    const matched = savedAddresses.filter(addr =>
      addr.address_title?.toLowerCase().includes(query.toLowerCase()) ||
      addr.address_type?.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredAddresses(matched);

    setFormData(prev => ({
      ...prev,
      address_id: '',
      custom_address_text: query
    }));
    setSelectedAddressPreview(`Custom address input entered:\n${query}`);
  };

  // Select Item Handler from search list
  const selectAddressItem = (addr) => {
    setFormData(prev => ({ ...prev, address_id: addr.id, custom_address_text: '' }));
    setAddressSearchQuery(addr.address_title);
    setShowAddressDropdown(false);

    const addressLines = [
      addr.address_title,
      `Type: ${addr.address_type}`,
      addr.address_line1,
      addr.address_line2,
      addr.city,
      addr.state,
      `${addr.country} - ${addr.postal_code}`
    ].filter(line => line && line.trim() !== '');

    setSelectedAddressPreview(addressLines.join('\n'));
  };

  // Sub-modal creation callbacks
  const handleAddressCreated = (newAddr) => {
    if (!newAddr) return;
    setSavedAddresses(prev => {
      const filtered = prev.filter(a => a.id !== newAddr.id);
      return [newAddr, ...filtered];
    });
    setFilteredAddresses(prev => {
      const filtered = prev.filter(a => a.id !== newAddr.id);
      return [newAddr, ...filtered];
    });
    selectAddressItem(newAddr);
    setShowAddressModal(false);
  };

  const handleNavigateToCreateSupplier = () => {
    sessionStorage.setItem('contact_form_draft', JSON.stringify(formData));
    navigate('/create-supplier', {
      state: {
        returnTo: location.pathname || '/create-contact',
        returnUrl: location.pathname || '/create-contact'
      }
    });
  };

  const handleCompanyCreated = (newComp) => {
    if (!newComp) return;
    const compName = newComp.company_name || newComp.name || '';
    setSavedCompanies(prev => {
      const filtered = prev.filter(c => (c.company_name || c.name) !== compName);
      return [newComp, ...filtered];
    });
    setFormData(prev => ({ ...prev, company_name: compName }));
    setShowCompanyModal(false);
  };

  const handleGenderCreated = (newGenderName) => {
    if (!newGenderName) return;
    const trimmed = typeof newGenderName === 'string' ? newGenderName.trim() : (newGenderName.name || '');
    if (!trimmed) return;
    setGenderOptions(prev => {
      if (prev.includes(trimmed)) return prev;
      return [...prev, trimmed];
    });
    setFormData(prev => ({ ...prev, gender: trimmed }));
    setShowGenderModal(false);
  };

  // Dynamic Child Tables Matrix Handlers
  const handlePhoneRowChange = (index, field, value) => {
    const updatedPhones = [...formData.phone_numbers];
    updatedPhones[index][field] = value;
    setFormData({ ...formData, phone_numbers: updatedPhones });
  };

  const addPhoneRow = () => {
    setFormData({ ...formData, phone_numbers: [...formData.phone_numbers, { phone_type: 'Mobile', phone_number: '' }] });
  };

  const removePhoneRow = (index) => {
    if (formData.phone_numbers.length === 1) return;
    setFormData({ ...formData, phone_numbers: formData.phone_numbers.filter((_, idx) => idx !== index) });
  };

  const handleSocialRowChange = (index, field, value) => {
    const updatedSocials = [...formData.social_links];
    updatedSocials[index][field] = value;
    setFormData({ ...formData, social_links: updatedSocials });
  };

  const addSocialRow = () => {
    setFormData({ ...formData, social_links: [...formData.social_links, { platform: 'LinkedIn', profile_url: '' }] });
  };

  const removeSocialRow = (index) => {
    if (formData.social_links.length === 1) return;
    setFormData({ ...formData, social_links: formData.social_links.filter((_, idx) => idx !== index) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const missingFields = [];
    if (!formData.first_name || !formData.first_name.trim()) missingFields.push('First Name');
    if (!formData.last_name || !formData.last_name.trim()) missingFields.push('Last Name');
    if (!formData.email_address || !formData.email_address.trim()) missingFields.push('Email Address');
    if (!formData.status || !formData.status.trim()) missingFields.push('Pipeline Status Context');
    if (!formData.gender || !formData.gender.trim()) missingFields.push('Gender Classification');
    if (formData.phone_numbers.some(p => !p.phone_number || !p.phone_number.trim())) {
      missingFields.push('Phone Number');
    }
    if (formData.social_links.some(s => !s.profile_url || !s.profile_url.trim())) {
      missingFields.push('Social Profile URL');
    }

    if (missingFields.length > 0) {
      alert(`Please fill in all required fields:\n• ${missingFields.join('\n• ')}`);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email_address.trim())) {
      alert('Please enter a valid Email Address.');
      return;
    }

    try {
      const token = localStorage.getItem('access_token');

      const payloadData = {
        first_name: formData.first_name.trim(),
        middle_name: formData.middle_name ? formData.middle_name.trim() : null,
        last_name: formData.last_name.trim(),
        email_address: formData.email_address.toLowerCase().trim(),
        designation: formData.designation ? formData.designation.trim() : null,
        gender: formData.gender.trim(),
        status: formData.status || 'Open',
        company_name: formData.company_name ? formData.company_name.trim() : null,

        address_id: formData.address_id || null,
        supplier_id: formData.supplier_id ? parseInt(formData.supplier_id) : null,

        phone_numbers: formData.phone_numbers
          .filter(p => p.phone_number && p.phone_number.trim())
          .map(p => ({
            phone_type: p.phone_type,
            phone_number: p.phone_number.trim()
          })),
        social_links: formData.social_links
          .filter(s => s.profile_url && s.profile_url.trim())
          .map(s => ({
            platform: s.platform,
            profile_url: s.profile_url.trim()
          }))
      };

      const response = await fetch(`${API_BASE_URL}/contacts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payloadData)
      });

      if (response.ok) {
        const result = await response.json();
        const newContactId = result.id || result.contact_id || result.data?.id;

        alert("Contact Created!");

        if (isModal && onSuccess) {
          onSuccess(result);
          if (onClose) onClose();
          return;
        }

        const isFromCustomerModal = sessionStorage.getItem('navigatingFromCustomerModal') === 'true';
        const returnUrl = location.state?.returnUrl;

        if (returnUrl) {
          if (newContactId) {
            const fullName = `${payloadData.first_name} ${payloadData.last_name}`.trim() || newContactId;
            sessionStorage.setItem('newlyCreatedContact', fullName);
          }
          navigate(returnUrl, { state: { ...location.state } });
        } else if (isFromCustomerModal) {
          if (newContactId) {
            sessionStorage.setItem('newlyCreatedContactId', newContactId);
          }
          navigate(-1);
        } else {
          navigate('/contact-list');
        }
      } else {
        const result = await response.json().catch(() => ({ detail: response.statusText || "Internal Server Error" }));
        console.error("Validation Details:", result.detail);
        alert(`API Error: ${JSON.stringify(result.detail)}`);
      }
    } catch (err) {
      console.error("Network communication fault:", err);
    }
  };

  if (loading) return <div className="crm-details-status-msg">Loading application models...</div>;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');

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
          --pl-field-label: #334155;
          --pl-input-bg: #ffffff;
          --pl-input-border: #cbd5e1;
          --pl-input-text: #0f172a;
          --pl-btn-secondary-bg: #ffffff;
          --pl-btn-secondary-border: #cbd5e1;
          --pl-btn-secondary-text: #334155;
          --pl-btn-secondary-hover-bg: #f8fafc;
          --pl-scrollbar-thumb: #cbd5e1;
          --pl-row-bg: #f8fafc;

          background: var(--pl-bg);
          height: calc(100vh - 72px);
          min-height: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          color: var(--pl-text);
          font-size: 13.5px;
        }

        html[data-theme="dark"] .pl-form-shell,
        [data-theme="dark"] .pl-form-shell {
          --pl-bg: #0b131e;
          --pl-header-bg: #111A24;
          --pl-header-border: #263445;
          --pl-card-bg: #111A24;
          --pl-card-border: #263445;
          --pl-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
          --pl-card-title-color: #ffffff;
          --pl-text: #f1f5f9;
          --pl-text-muted: #94a3b8;
          --pl-field-label: #CBD5E1;
          --pl-input-bg: #1B2430;
          --pl-input-border: #263445;
          --pl-input-text: #ffffff;
          --pl-btn-secondary-bg: #1B2430;
          --pl-btn-secondary-border: #263445;
          --pl-btn-secondary-text: #CBD5E1;
          --pl-btn-secondary-hover-bg: #222d3d;
          --pl-scrollbar-thumb: #263445;
          --pl-row-bg: #151e29;
        }

        /* Sticky Top Header */
        .clp-header, .pl-header {
          height: 52px;
          background: var(--pl-header-bg);
          border-bottom: 1px solid var(--pl-header-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          flex-shrink: 0;
          z-index: 40;
          box-sizing: border-box;
          width: 100%;
        }

        .clp-header-left, .pl-header-left {
          display: flex;
          align-items: center;
          gap: 16px;
          min-width: 0;
          flex: 1 1 auto;
        }

        /* Back Button */
        .uiverse-back-btn {
          position: relative;
          height: 28px;
          width: 88px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          padding-right: 9px;
          cursor: pointer;
          outline: none;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
          flex-shrink: 0;
          box-sizing: border-box;
        }
        .uiverse-back-btn:hover {
          border-color: #2563eb;
          box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
        }
        .uiverse-back-btn .green-box,
        .uiverse-back-btn .back-arrow-box {
          position: absolute;
          left: 2.5px;
          top: 2.5px;
          height: 21px;
          width: 21px;
          background: #2563eb;
          border-radius: 5px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          padding-left: 4.5px;
          transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
          z-index: 10;
          box-sizing: border-box;
        }
        .uiverse-back-btn:hover .green-box,
        .uiverse-back-btn:hover .back-arrow-box {
          width: calc(100% - 5px);
          background: #2563eb;
        }
        .uiverse-back-btn .back-arrow-icon {
          width: 11px;
          height: 11px;
          fill: #ffffff;
          stroke: none;
          flex-shrink: 0;
        }
        .uiverse-back-btn .btn-label {
          font-size: 11px;
          font-weight: 600;
          color: #1e293b;
          z-index: 11;
          transition: color 0.3s ease;
          user-select: none;
          position: relative;
          pointer-events: none;
          padding-left: 18px;
          font-family: 'DM Sans', sans-serif;
        }
        .uiverse-back-btn:hover .btn-label { color: #ffffff; }
        html[data-theme="dark"] .uiverse-back-btn,
        [data-theme="dark"] .uiverse-back-btn {
          background: #111A24;
          border-color: #263445;
        }
        html[data-theme="dark"] .uiverse-back-btn:hover,
        [data-theme="dark"] .uiverse-back-btn:hover {
          border-color: #00A878;
          box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
        }
        html[data-theme="dark"] .uiverse-back-btn .green-box,
        [data-theme="dark"] .uiverse-back-btn .green-box,
        html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
        [data-theme="dark"] .uiverse-back-btn .back-arrow-box {
          background: #00A878;
        }
        html[data-theme="dark"] .uiverse-back-btn .btn-label,
        [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
        html[data-theme="dark"] .uiverse-back-btn:hover .btn-label,
        [data-theme="dark"] .uiverse-back-btn:hover .btn-label { color: #ffffff; }

        .clp-title-row, .pl-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          flex: 1 1 auto;
        }
        .clp-title, .pl-title {
          font-size: 14.5px !important;
          font-weight: 700 !important;
          color: var(--pl-card-title-color) !important;
          letter-spacing: -0.01em;
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-family: 'DM Sans', sans-serif !important;
        }
        .clp-status-pill, .pl-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 2px 7px;
          border-radius: 6px;
          font-size: 9.5px;
          font-weight: 700;
          background: #f1f5f9;
          color: #475569;
          border: 1px solid #e2e8f0;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          flex-shrink: 0;
        }
        .clp-status-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #f59e0b;
          flex-shrink: 0;
        }
        html[data-theme="dark"] .clp-status-pill,
        [data-theme="dark"] .clp-status-pill {
          background: #1e293b;
          border-color: #334155;
          color: #94a3b8;
        }

        .clp-header-actions, .pl-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .pl-btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 28px;
          min-height: 28px;
          padding: 0 11px;
          border-radius: 6px;
          border: 1px solid var(--pl-btn-secondary-border);
          background: var(--pl-btn-secondary-bg);
          color: var(--pl-btn-secondary-text);
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
          font-family: 'DM Sans', sans-serif;
        }
        .pl-btn-secondary:hover:not(:disabled) {
          background: var(--pl-btn-secondary-hover-bg);
          border-color: #94a3b8;
        }

        /* 3D Primary Button */
        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          position: relative;
          border-radius: 6px;
          background-color: rgba(0, 0, 0, 0.35);
          box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }
        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          transition: box-shadow 300ms ease;
          box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12);
        }
        .primary-btn-3d:hover .button-outer {
          box-shadow: 0 0 0 0 rgba(5, 5, 5, 1);
        }
        .primary-btn-3d .button-inner {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 0 11px !important;
          height: 27px !important;
          min-height: 27px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          box-sizing: border-box !important;
          white-space: nowrap !important;
          background-image: linear-gradient(135deg, #1e293b, #0f172a);
          border: 1px solid rgba(255, 255, 255, 0.15);
          transition: box-shadow 300ms ease, clip-path 250ms ease, transform 250ms ease;
          overflow: clip;
          clip-path: inset(0 0 0 0 round 6px);
        }
        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: "Inter", sans-serif;
          font-weight: 600;
          font-size: 11px;
          color: #ffffff;
          display: flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap !important;
          text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
        }
        html[data-theme="light"] .clp-save-btn-compact .button-inner,
        :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner {
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
          border: 1px solid rgba(255, 255, 255, 0.45) !important;
        }

        /* Body & 2-Column Layout */
        .pl-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px 24px 40px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          margin: 0;
          box-sizing: border-box;
        }
        .pl-body::-webkit-scrollbar { width: 6px; }
        .pl-body::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

        .pl-layout {
          display: flex;
          gap: 24px;
          width: 100%;
          align-items: flex-start;
          box-sizing: border-box;
        }
        .pl-main-column { flex: 1 1 0; min-width: 0; }
        .pl-summary-column {
          flex: 0 0 310px;
          min-width: 290px;
          position: sticky;
          top: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .pl-form-container {
          background: var(--pl-card-bg);
          border: 1px solid var(--pl-card-border);
          border-radius: 12px;
          padding: 24px 28px;
          box-shadow: var(--pl-card-shadow);
        }

        .clp-section-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }

        .clp-section-card {
          background: var(--pl-card-bg);
          border: 1px solid var(--pl-card-border);
          border-radius: 12px;
          box-shadow: var(--pl-card-shadow);
          overflow: visible;
        }

        .clp-section-header {
          padding: 12px 22px;
          border-bottom: 1px solid var(--pl-card-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          background: var(--pl-card-bg);
          border-radius: 11px 11px 0 0;
        }

        .clp-section-header-left {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .clp-section-title-wrap {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }

        .clp-section-title {
          font-size: 13.5px;
          font-weight: 700;
          color: var(--pl-card-title-color);
          margin: 0;
          font-family: 'DM Sans', sans-serif;
        }

        .clp-section-body {
          padding: 20px 24px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        @media (max-width: 768px) {
          .clp-section-header { padding: 10px 14px; }
          .clp-section-body { padding: 14px; }
        }

        .card-header {
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .card-header-left {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .clp-section-number-badge {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          background: #eff6ff !important;
          color: #2563eb !important;
          font-size: 11px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(37, 99, 235, 0.25) !important;
          flex-shrink: 0;
          font-family: 'DM Sans', sans-serif;
        }
        html[data-theme="dark"] .clp-section-number-badge,
        [data-theme="dark"] .clp-section-number-badge {
          background: rgba(0, 168, 120, 0.15) !important;
          color: #34d399 !important;
          border: 1px solid rgba(0, 168, 120, 0.3) !important;
        }
        .pl-section-title {
          font-size: 13px;
          font-weight: 700;
          color: var(--pl-card-title-color);
          margin: 0 !important;
          font-family: 'DM Sans', sans-serif;
          letter-spacing: -0.01em;
        }
        .pl-section-divider {
          border-top: 1px solid var(--pl-card-border);
          margin: 22px 0;
        }

        .pl-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          column-gap: 24px;
          row-gap: 18px;
        }
        .pl-grid-3 {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          column-gap: 24px;
          row-gap: 18px;
        }
        .pl-field-group {
          display: flex;
          flex-direction: column;
          gap: 5px;
          position: relative;
        }
        .pl-field-label {
          font-size: 11.5px;
          font-weight: 600;
          color: var(--pl-field-label);
        }
        .pl-field-label .req {
          color: #ef4444;
          margin-left: 2px;
          font-weight: 700;
        }

        .pl-input, .pl-select, .pl-textarea {
          height: 34px !important;
          background: var(--pl-input-bg) !important;
          border: 1px solid var(--pl-input-border) !important;
          border-radius: 7px !important;
          padding: 0 10px !important;
          color: var(--pl-input-text) !important;
          font-size: 12.5px !important;
          outline: none !important;
          transition: border-color 0.2s, box-shadow 0.2s !important;
          width: 100% !important;
          box-sizing: border-box !important;
          font-family: 'Inter', sans-serif !important;
        }
        .pl-textarea {
          height: auto !important;
          padding: 10px 12px !important;
          line-height: 1.5 !important;
          resize: none;
        }
        .pl-input:focus, .pl-select:focus, .pl-textarea:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
        }
        html[data-theme="dark"] .pl-input:focus,
        html[data-theme="dark"] .pl-select:focus,
        html[data-theme="dark"] .pl-textarea:focus {
          border-color: #00A878 !important;
          box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.2) !important;
        }

        /* Autocomplete Dropdown */
        .contact-autocomplete-container { position: relative; width: 100%; }
        .contact-autocomplete-dropdown {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          width: 100%;
          background: var(--pl-card-bg);
          border: 1px solid var(--pl-card-border);
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.18);
          z-index: 1050;
          max-height: 240px;
          overflow-y: auto;
          padding: 4px 0;
        }
        .contact-autocomplete-item {
          padding: 8px 12px;
          font-size: 12.5px;
          color: var(--pl-input-text);
          cursor: pointer;
          transition: background-color 0.15s ease;
          text-align: left;
        }
        .contact-autocomplete-item:hover,
        .contact-autocomplete-item.selected {
          background-color: var(--pl-btn-secondary-hover-bg);
          color: #2563eb;
          font-weight: 600;
        }
        html[data-theme="dark"] .contact-autocomplete-item:hover,
        html[data-theme="dark"] .contact-autocomplete-item.selected {
          color: #34d399;
        }
        .contact-autocomplete-create-btn {
          padding: 9px 12px;
          font-size: 12px;
          font-weight: 600;
          color: #2563eb;
          border-top: 1px solid var(--pl-card-border);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .contact-autocomplete-create-btn:hover { background: var(--pl-btn-secondary-hover-bg); }
        html[data-theme="dark"] .contact-autocomplete-create-btn { color: #34d399; }
        .contact-autocomplete-no-results {
          padding: 10px 12px;
          font-size: 12px;
          color: var(--pl-text-muted);
          font-style: italic;
        }

        /* Dynamic Rows (Phone / Social) */
        .pl-target-row {
          display: grid;
          grid-template-columns: 1fr 2fr auto;
          gap: 12px;
          align-items: center;
          padding: 10px 12px;
          background: var(--pl-row-bg);
          border: 1px solid var(--pl-card-border);
          border-radius: 8px;
          margin-bottom: 10px;
        }
        .pl-target-row:last-child { margin-bottom: 0; }
        .trash-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: #94a3b8;
          padding: 6px;
          border-radius: 6px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .trash-btn:hover:not(:disabled) {
          color: #ef4444;
          background: rgba(239, 68, 68, 0.15);
        }
        .trash-btn:disabled { opacity: 0.35; cursor: not-allowed; }

        .pl-footer-bar {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 10px;
        }

        /* Accordion Live Summary */
        .ls-panel {
          background: var(--pl-card-bg);
          border: 1px solid var(--pl-card-border);
          border-radius: 12px;
          overflow-y: auto;
          max-height: calc(100vh - 120px);
          box-shadow: var(--pl-card-shadow);
          scrollbar-width: none;
        }
        .ls-panel::-webkit-scrollbar { display: none; }
        .ls-panel-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 13px 16px 11px;
          border-bottom: 1px solid var(--pl-card-border);
        }
        .ls-panel-title-wrap { display: flex; align-items: center; gap: 7px; }
        .ls-panel-icon, .ls-row-icon {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          flex-shrink: 0;
          background: #eff6ff;
          color: #2563eb;
        }
        .ls-row-icon { width: 22px; height: 22px; border-radius: 5px; }
        html[data-theme="dark"] .ls-panel-icon,
        html[data-theme="dark"] .ls-row-icon {
          background: rgba(0, 168, 120, 0.18) !important;
          color: #00A878 !important;
        }
        .ls-panel-heading {
          font-size: 11px;
          font-weight: 800;
          color: var(--pl-card-title-color);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .ls-panel-id {
          font-size: 11px;
          font-weight: 600;
          color: var(--pl-text-muted);
        }
        .ls-section { border-bottom: 1px solid var(--pl-card-border); }
        .ls-section:last-child { border-bottom: none; }
        .ls-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 16px;
          cursor: pointer;
          gap: 8px;
          user-select: none;
        }
        .ls-row:hover { background: var(--pl-btn-secondary-hover-bg); }
        .ls-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
        .ls-row-label { font-size: 12.5px; font-weight: 600; color: var(--pl-field-label); white-space: nowrap; }
        .ls-row-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .ls-row-preview { font-size: 11.5px; font-weight: 600; color: var(--pl-text-muted); max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ls-chevron { width: 14px; height: 14px; color: var(--pl-text-muted); transition: transform 0.22s ease; }
        .ls-chevron.open { transform: rotate(90deg); }
        .ls-body { overflow: hidden; max-height: 0; transition: max-height 0.28s ease; }
        .ls-body.open { max-height: 600px; }
        .ls-body-inner { padding: 4px 16px 12px; border-top: 1px solid var(--pl-card-border); }
        .ls-kv { display: flex; justify-content: space-between; align-items: baseline; padding: 6px 0; border-bottom: 1px solid var(--pl-card-border); gap: 8px; }
        .ls-kv:last-child { border-bottom: none; }
        .ls-k { font-size: 11px; color: var(--pl-text-muted); font-weight: 500; white-space: nowrap; }
        .ls-v { font-size: 12px; font-weight: 600; color: var(--pl-input-text); text-align: right; word-break: break-word; max-width: 170px; }

        @media (max-width: 1080px) {
          .pl-layout { flex-direction: column; gap: 20px; }
          .pl-summary-column { flex: 1 1 auto; width: 100%; min-width: 0; position: static; }
        }
        @media (max-width: 768px) {
          .pl-grid-2, .pl-grid-3, .pl-target-row { grid-template-columns: 1fr !important; column-gap: 0 !important; }
          .pl-body { padding: 12px !important; }
          .pl-form-container { padding: 16px 14px; }
          .clp-header, .pl-header {
            padding: 8px 12px !important;
            height: auto !important;
            min-height: 52px !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
          }
          .clp-header-left, .pl-header-left, .clp-title-row, .pl-title-row {
            gap: 6px !important;
            min-width: 0 !important;
            flex: 1 1 auto !important;
            flex-wrap: nowrap !important;
            overflow: hidden !important;
          }
          .uiverse-back-btn { width: 78px !important; padding-right: 7px !important; }
          .clp-title, .pl-title { font-size: 13px !important; min-width: 0 !important; }
          .clp-header-actions, .pl-header-actions {
            width: auto !important;
            flex-shrink: 0 !important;
          }
          .clp-section-card { width: 100%; max-width: 100%; }
          .pl-footer-bar { flex-direction: column-reverse; align-items: stretch; }
        }
      `}</style>

      <div className="pl-form-shell">
        {/* Sticky Top Header (Matching Delivery Trips Create Page) */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => {
                  if (isModal && onClose) onClose();
                  else if (
                    sessionStorage.getItem('navigatingFromCustomerModal') === 'true' ||
                    sessionStorage.getItem('returnToCustomerModal') === 'true'
                  ) {
                    navigate(-1);
                  } else if (location.state?.returnUrl) {
                    navigate(location.state.returnUrl, { state: { ...location.state } });
                  } else {
                    navigate('/contact-list');
                  }
                }}
              >
                <div className="back-arrow-box green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24">
                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">New Contact Master Profile</h1>
              <div className="clp-status-pill pl-status-pill">
                <div className="clp-status-dot" />
                {formData.status || 'Open'}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button
              type="submit"
              form="contact-create-form"
              className="primary-btn-3d clp-save-btn-compact"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <CheckCircle2 size={12} />
                    Save
                  </span>
                </div>
              </div>
            </button>

            {isModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="pl-btn-secondary"
                title="Close Modal"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Section Cards Stack */}
        <div className="pl-body">
          <form id="contact-create-form" onSubmit={handleSubmit} noValidate className="clp-section-stack">
            {/* SECTION 01: PERSONAL IDENTITY COORDINATES */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">Personal Identity Coordinates</h3>
                  </div>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pl-grid-3">
                  <div className="pl-field-group">
                    <label className="pl-field-label">First Name <span className="req">*</span></label>
                    <input
                      type="text"
                      name="first_name"
                      required
                      value={formData.first_name}
                      onChange={handleInputChange}
                      className="pl-input"
                      placeholder="e.g. John"
                      autoFocus
                    />
                  </div>
                  <div className="pl-field-group">
                    <label className="pl-field-label">Middle Name</label>
                    <input
                      type="text"
                      name="middle_name"
                      value={formData.middle_name}
                      onChange={handleInputChange}
                      className="pl-input"
                      placeholder="e.g. Robert"
                    />
                  </div>
                  <div className="pl-field-group">
                    <label className="pl-field-label">Last Name <span className="req">*</span></label>
                    <input
                      type="text"
                      name="last_name"
                      required
                      value={formData.last_name}
                      onChange={handleInputChange}
                      className="pl-input"
                      placeholder="e.g. Doe"
                    />
                  </div>
                </div>

                <div className="pl-grid-3">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Email Address <span className="req">*</span></label>
                    <input
                      type="email"
                      name="email_address"
                      required
                      value={formData.email_address}
                      onChange={handleInputChange}
                      className="pl-input"
                      placeholder="john.doe@company.com"
                    />
                  </div>

                  <ContactSearchableSelect
                    label="Pipeline Status Context"
                    required={true}
                    value={formData.status}
                    placeholder="Select status..."
                    options={['Open', 'Passive', 'Replied']}
                    onChange={(val) => setFormData(prev => ({ ...prev, status: val }))}
                  />

                  <ContactSearchableSelect
                    label="Gender Classification"
                    required={true}
                    value={formData.gender}
                    placeholder="Select gender..."
                    options={genderOptions}
                    onChange={(val) => setFormData(prev => ({ ...prev, gender: val }))}
                    onCreateNew={() => setShowGenderModal(true)}
                    createNewText="Create New Gender"
                  />
                </div>

                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Designation / Corporate Role</label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      className="pl-input"
                      placeholder="e.g. Chief Procurement Analyst"
                    />
                  </div>

                  <ContactSearchableSelect
                    label="Company Name"
                    value={formData.company_name}
                    placeholder="Select or enter company name..."
                    options={savedCompanies.map(c => ({
                      id: c.company_name || c.name,
                      label: c.company_name || c.name,
                      sublabel: c.country ? `${c.country}` : ''
                    }))}
                    onChange={(val) => setFormData(prev => ({ ...prev, company_name: val }))}
                    onCreateNew={() => setShowCompanyModal(true)}
                    createNewText="Create New Company"
                    allowCustom={true}
                  />
                </div>
              </div>
            </div>

            {/* SECTION 02: LOCATION REGISTRY COORDINATES */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">02</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">Location Registry Coordinates</h3>
                  </div>
                </div>
              </div>
              <div className="clp-section-body">

                <div className="pl-grid-2" style={{ alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    <div className="pl-field-group" ref={dropdownRef}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label className="pl-field-label">Link Global Address Record</label>
                        {formData.address_id && (
                          <button
                            type="button"
                            onClick={() => navigate(`/addresses/${formData.address_id}`)}
                            title="Navigate to Address Details"
                            className="pl-btn-secondary"
                            style={{ height: '22px', minHeight: '22px', padding: '0 8px', fontSize: '10.5px' }}
                          >
                            Details ↗
                          </button>
                        )}
                      </div>

                      <div className="contact-autocomplete-container">
                        <input
                          type="text"
                          value={addressSearchQuery}
                          onChange={handleAddressSearchChange}
                          onFocus={() => setShowAddressDropdown(true)}
                          className="pl-input"
                          placeholder="Type to search saved addresses..."
                        />

                        {showAddressDropdown && (
                          <div className="contact-autocomplete-dropdown">
                            {filteredAddresses.length > 0 ? (
                              filteredAddresses.map(addr => (
                                <div key={addr.id} className="contact-autocomplete-item" onClick={() => selectAddressItem(addr)}>
                                  {addr.address_title} {addr.address_type ? `(${addr.address_type})` : ''}
                                </div>
                              ))
                            ) : (
                              <div className="contact-autocomplete-no-results">No saved database match. Keeping custom text mode...</div>
                            )}

                            <div
                              className="contact-autocomplete-create-btn"
                              onClick={() => {
                                setShowAddressDropdown(false);
                                setShowAddressModal(true);
                              }}
                            >
                              <Plus size={14} />
                              <span>Create New {getDoctypeAlias('Address Wizard')}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <ContactSearchableSelect
                      label="Relational Supplier Master Anchor"
                      value={formData.supplier_id}
                      placeholder="-- Select or search supplier --"
                      options={savedSuppliers.map(supp => ({
                        id: String(supp.id),
                        label: supp.supplier_name,
                        sublabel: supp.supplier_type ? `(${supp.supplier_type})` : ''
                      }))}
                      onChange={(val) => setFormData(prev => ({ ...prev, supplier_id: val }))}
                      onCreateNew={handleNavigateToCreateSupplier}
                      createNewText="Create New Supplier"
                    />
                  </div>

                  <div className="pl-field-group" style={{ height: '100%' }}>
                    <label className="pl-field-label">Full Address Profile Summary Preview</label>
                    <textarea
                      readOnly
                      value={selectedAddressPreview}
                      placeholder="Search and select an address name to populate properties here..."
                      className="pl-textarea"
                      style={{ height: '126px', opacity: 0.85, cursor: 'not-allowed' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 03: COMMUNICATION CHANNELS MATRIX */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">03</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">Communication Channels Matrix</h3>
                  </div>
                </div>
                <button type="button" onClick={addPhoneRow} className="pl-btn-secondary">
                  <Plus size={13} /> Add Phone Row
                </button>
              </div>
              <div className="clp-section-body">

                <div>
                  {formData.phone_numbers.map((phone, idx) => (
                    <div key={idx} className="pl-target-row">
                      <select value={phone.phone_type} onChange={(e) => handlePhoneRowChange(idx, 'phone_type', e.target.value)} className="pl-select">
                        <option value="Mobile">Mobile Line</option>
                        <option value="Office">Office Extension</option>
                        <option value="WhatsApp">WhatsApp Business</option>
                        <option value="Landline">Home Landline</option>
                      </select>
                      <input
                        type="text"
                        required
                        value={phone.phone_number}
                        onChange={(e) => handlePhoneRowChange(idx, 'phone_number', e.target.value)}
                        className="pl-input"
                        placeholder="Enter contact digits (e.g. +919445011223)"
                      />
                      <button
                        type="button"
                        disabled={formData.phone_numbers.length === 1}
                        onClick={() => removePhoneRow(idx)}
                        className="trash-btn"
                        title="Remove Phone Row"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SECTION 04: DIGITAL IDENTITY MATRIX */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">04</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">Digital Identity Matrix</h3>
                  </div>
                </div>
                <button type="button" onClick={addSocialRow} className="pl-btn-secondary">
                  <Plus size={13} /> Add Platform Link
                </button>
              </div>
              <div className="clp-section-body">

                <div>
                  {formData.social_links.map((social, idx) => (
                    <div key={idx} className="pl-target-row">
                      <select value={social.platform} onChange={(e) => handleSocialRowChange(idx, 'platform', e.target.value)} className="pl-select">
                        <option value="LinkedIn">LinkedIn Profile</option>
                        <option value="Twitter">Twitter / X Link</option>
                        <option value="GitHub">GitHub Handle</option>
                        <option value="Portfolio">Professional Portfolio</option>
                      </select>
                      <input
                        type="url"
                        required
                        value={social.profile_url}
                        onChange={(e) => handleSocialRowChange(idx, 'profile_url', e.target.value)}
                        className="pl-input"
                        placeholder="https://platform.com/username"
                      />
                      <button
                        type="button"
                        disabled={formData.social_links.length === 1}
                        onClick={() => removeSocialRow(idx)}
                        className="trash-btn"
                        title="Remove Platform Link"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </form>
        </div>
      </div>

      {/* Sub-modals for inline entity creation */}
      <AddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        onSubmit={handleAddressCreated}
      />

      <CompanyCreateModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        onSubmit={handleCompanyCreated}
        isEditing={false}
      />

      <NewGenderPage
        isOpen={showGenderModal}
        onClose={() => setShowGenderModal(false)}
        onSuccess={handleGenderCreated}
      />
    </>
  );
}