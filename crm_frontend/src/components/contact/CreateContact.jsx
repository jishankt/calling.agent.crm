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
    <div className="contact-group" ref={containerRef}>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label className={`contact-label ${required ? 'contact-label-required' : ''}`}>
            {label}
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
            className="contact-input"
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
              paddingRight: '64px',
              cursor: disabled ? 'not-allowed' : 'text'
            }}
          />

          <div
            style={{
              position: 'absolute',
              right: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {value && !disabled && (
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
            )}
            <button
              type="button"
              onClick={() => setIsOpen(prev => !prev)}
              tabIndex={-1}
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
              <ChevronDown
                size={16}
                style={{
                  transform: isOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.15s ease'
                }}
              />
            </button>
          </div>
        </div>

        {isOpen && !disabled && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 4px)',
              left: 0,
              width: '100%',
              backgroundColor: '#ffffff',
              border: '1.5px solid #e4e2f0',
              borderRadius: '12px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
              zIndex: 1050,
              maxHeight: '250px',
              overflowY: 'auto',
              padding: '6px 0'
            }}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = selectedItem && String(selectedItem.id) === String(opt.id);
                return (
                  <div
                    key={String(opt.id)}
                    className="contact-autocomplete-item"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(opt);
                    }}
                    style={{
                      padding: '10px 16px',
                      fontSize: '13.5px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#f8fafc' : 'transparent',
                      color: isSelected ? '#0e8a66' : '#1c1b2e',
                      fontWeight: isSelected ? '600' : '400',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <span>{opt.label}</span>
                    {opt.sublabel && (
                      <span style={{ fontSize: '11px', color: '#9b98b8', marginLeft: '8px' }}>
                        {opt.sublabel}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div
                style={{
                  padding: '12px 16px',
                  fontSize: '13px',
                  color: '#9b98b8',
                  fontStyle: 'italic'
                }}
              >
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
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '11px 16px',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  color: '#0e8a66',
                  backgroundColor: '#ffffff',
                  borderTop: '1px solid #e4e2f0',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease'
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
  const [genderOptions, setGenderOptions] = useState([
    'Male',
    'Female',
    'Other',
    'Prefer not to say'
  ]);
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

  // Consolidated form data state
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    email_address: '',
    designation: '',
    gender: 'Prefer not to say',
    status: 'Open',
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
        } catch (e) {}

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
          const names = list.map(g => (typeof g === 'string' ? g : g.name)).filter(Boolean);
          setGenderOptions(prev => Array.from(new Set([...prev, ...names])));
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
    try {
      const token = localStorage.getItem('access_token');

      const payloadData = {
        first_name: formData.first_name.trim(),
        middle_name: formData.middle_name ? formData.middle_name.trim() : null,
        last_name: formData.last_name.trim(),
        email_address: formData.email_address.toLowerCase().trim(),
        designation: formData.designation ? formData.designation.trim() : null,
        gender: formData.gender || 'Prefer not to say',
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
        const result = await response.json();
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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .contact-workspace {
          background: #f5f4fb;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          font-family: 'DM Sans', sans-serif;
        }

        /* Header */
        .contact-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .contact-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .contact-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .contact-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .contact-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .contact-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        /* body */
        .contact-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
        }

        .contact-container {
          width: 100%;
          margin: 0 auto;
        }

        /* Cards */
        .contact-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: visible;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .contact-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
          border-top-left-radius: 20px;
          border-top-right-radius: 20px;
        }

        .contact-card-number {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .contact-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .contact-card-body {
          padding: 28px;
        }

        /* Form elements */
        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
        }

        .contact-grid-2col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .contact-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          position: relative;
        }

        .contact-group-full {
          grid-column: span 3;
        }

        .contact-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .contact-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .contact-input,
        .contact-select,
        .contact-textarea {
          height: 48px;
          padding: 0 16px;
          border: 1.5px solid #e4e2f0;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .contact-input:focus,
        .contact-select:focus,
        .contact-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .contact-textarea.uneditable {
          background-color: #faf9fd !important;
          color: #6b6884;
          border: 1.5px solid #e4e2f0;
          cursor: not-allowed;
          resize: none;
          padding: 12px 16px;
          line-height: 1.6;
        }

        .contact-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 38px;
          cursor: pointer;
        }

        /* Autocomplete suggestions dropdown styling */
        .contact-autocomplete-container {
          position: relative;
          width: 100%;
        }

        .contact-autocomplete-dropdown {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          width: 100%;
          background-color: #ffffff;
          border: 1.5px solid #e4e2f0;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.12);
          z-index: 1050;
          max-height: 240px;
          overflow-y: auto;
          padding: 8px 0;
        }

        .contact-autocomplete-create-btn {
          padding: 11px 16px;
          font-size: 13.5px;
          font-weight: 600;
          color: #0e8a66;
          background-color: #ffffff;
          border-top: 1px solid #e4e2f0;
          cursor: pointer;
          transition: background-color 0.15s ease;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .contact-autocomplete-create-btn:hover {
          background-color: #f8fafc;
        }

        .contact-autocomplete-item {
          padding: 12px 18px;
          font-size: 14px;
          color: #1c1b2e;
          cursor: pointer;
          transition: all 0.15s ease;
          text-align: left;
          border-bottom: 1px solid #f8f6fc;
        }

        .contact-autocomplete-item:hover {
          background-color: #f8fafc;
          color: #0e8a66;
        }

        .contact-autocomplete-no-results {
          padding: 12px 18px;
          font-size: 13px;
          color: #9b98b8;
          font-style: italic;
        }

        /* Dynamic target row matrix style */
        .contact-target-row {
          display: grid;
          grid-template-columns: 1fr 2fr auto;
          gap: 16px;
          align-items: center;
          padding: 16px;
          background: #faf9fd;
          border-radius: 12px;
          margin-bottom: 12px;
          border: 1px solid #e4e2f0;
        }

        .contact-remove-btn {
          background: none;
          border: none;
          color: #c0bde0;
          cursor: pointer;
          padding: 10px;
          border-radius: 8px;
          transition: all 0.15s;
        }

        .contact-remove-btn:hover:not(:disabled) {
          color: #e74c3c;
          background: #fdecea;
        }

        .contact-remove-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .contact-add-btn {
          padding: 8px 16px;
          background: #faf9fd;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 600;
          color: #0e8a66;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s;
        }

        .contact-add-btn:hover {
          background: #f5f4fb;
          border-color: #0e8a66;
        }

        /* Footer & Buttons */
        .contact-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
          margin-top: 32px;
        }

        .contact-btn {
          height: 48px;
          padding: 0 32px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .contact-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .contact-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .contact-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
          box-shadow: 0 4px 12px rgba(14, 138, 102, 0.25);
        }

        .contact-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .contact-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Responsive options */
        @media (max-width: 768px) {
          .contact-header { padding: 0 20px; }
          .contact-body { padding: 20px; }
          .contact-footer { padding: 16px 20px; flex-direction: column-reverse; }
          .contact-btn { width: 100%; justify-content: center; }
          .contact-grid { grid-template-columns: 1fr; }
          .contact-grid-2col { grid-template-columns: 1fr; }
          .contact-target-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="contact-workspace">
        {/* HEADER PANEL */}
        <div className="contact-header">
          <div className="contact-header-left">
            <div className="contact-header-icon">
              <User size={18} />
            </div>
            <h2 className="contact-title">
              New Contact Master Profile
              <span className="contact-subtitle">— Define contact specifications</span>
            </h2>
          </div>
          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#6b6884',
                padding: '8px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Close Modal"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* BODY WORKSPACE */}
        <div className="contact-body">
          <div className="contact-container">
            <form onSubmit={handleSubmit}>

              {/* SECTION 1: IDENTITY SPECIFICATIONS */}
              <div className="contact-card">
                <div className="contact-card-header">
                  <div className="contact-card-number">1</div>
                  <div className="contact-card-title">Personal Identity Coordinates</div>
                </div>

                <div className="contact-card-body">
                  <div className="contact-grid" style={{ marginBottom: '20px' }}>
                    <div className="contact-group">
                      <label className="contact-label contact-label-required">First Name</label>
                      <input
                        type="text"
                        name="first_name"
                        required
                        value={formData.first_name}
                        onChange={handleInputChange}
                        className="contact-input"
                        placeholder="e.g. John"
                        autoFocus
                      />
                    </div>
                    <div className="contact-group">
                      <label className="contact-label">Middle Name</label>
                      <input
                        type="text"
                        name="middle_name"
                        value={formData.middle_name}
                        onChange={handleInputChange}
                        className="contact-input"
                        placeholder="e.g. Robert"
                      />
                    </div>
                    <div className="contact-group">
                      <label className="contact-label contact-label-required">Last Name</label>
                      <input
                        type="text"
                        name="last_name"
                        required
                        value={formData.last_name}
                        onChange={handleInputChange}
                        className="contact-input"
                        placeholder="e.g. Doe"
                      />
                    </div>
                  </div>

                  <div className="contact-grid" style={{ marginBottom: '20px' }}>
                    <div className="contact-group">
                      <label className="contact-label contact-label-required">Email Address</label>
                      <input
                        type="email"
                        name="email_address"
                        required
                        value={formData.email_address}
                        onChange={handleInputChange}
                        className="contact-input"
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
                      value={formData.gender}
                      placeholder="Select gender..."
                      options={genderOptions}
                      onChange={(val) => setFormData(prev => ({ ...prev, gender: val }))}
                      onCreateNew={() => setShowGenderModal(true)}
                      createNewText="Create New Gender"
                    />
                  </div>

                  <div className="contact-grid-2col">
                    <div className="contact-group">
                      <label className="contact-label">Designation / Corporate Role</label>
                      <input
                        type="text"
                        name="designation"
                        value={formData.designation}
                        onChange={handleInputChange}
                        className="contact-input"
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

              {/* SECTION 2: LOCATION COORDINATES */}
              <div className="contact-card">
                <div className="contact-card-header">
                  <div className="contact-card-number">2</div>
                  <div className="contact-card-title">Location Registry Coordinates</div>
                </div>

                <div className="contact-card-body">
                  <div className="contact-grid-2col" style={{ alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div className="contact-group" ref={dropdownRef}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label className="contact-label" style={{ color: '#0e8a66', fontWeight: '700' }}>Link Global Address Record</label>
                          {formData.address_id && (
                            <button
                              type="button"
                              onClick={() => navigate(`/addresses/${formData.address_id}`)}
                              title="Navigate to Address Details"
                              style={{
                                height: '24px',
                                padding: '0 8px',
                                backgroundColor: '#fff',
                                border: '1.5px solid #0e8a66',
                                borderRadius: '6px',
                                color: '#0e8a66',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                transition: 'all 0.15s'
                              }}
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
                            className="contact-input"
                            placeholder="Type to search saved addresses..."
                            style={{ borderColor: '#0e8a66' }}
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

                              {/* Create New option at the end of dropdown */}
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

                    <div className="contact-group" style={{ height: '100%' }}>
                      <label className="contact-label">Full Address Profile Summary Preview</label>
                      <textarea
                        readOnly
                        value={selectedAddressPreview}
                        placeholder="Search and select an address name to populate properties here..."
                        className="contact-textarea uneditable"
                        style={{ height: '160px' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: COMMUNICATION CHANNELS */}
              <div className="contact-card">
                <div className="contact-card-header" style={{ justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="contact-card-number">3</div>
                    <div className="contact-card-title">Communication Channels Matrix</div>
                  </div>
                  <button type="button" onClick={addPhoneRow} className="contact-add-btn">
                    <Plus size={14} /> Add Phone Row
                  </button>
                </div>

                <div className="contact-card-body">
                  {formData.phone_numbers.map((phone, idx) => (
                    <div key={idx} className="contact-target-row">
                      <select value={phone.phone_type} onChange={(e) => handlePhoneRowChange(idx, 'phone_type', e.target.value)} className="contact-select">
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
                        className="contact-input"
                        style={{ height: '40px' }}
                        placeholder="Enter contact digits (e.g. +919445011223)"
                      />
                      <button
                        type="button"
                        disabled={formData.phone_numbers.length === 1}
                        onClick={() => removePhoneRow(idx)}
                        className="contact-remove-btn"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 4: DIGITAL IDENTITY MATRICES */}
              <div className="contact-card">
                <div className="contact-card-header" style={{ justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="contact-card-number">4</div>
                    <div className="contact-card-title">Digital Identity Matrix</div>
                  </div>
                  <button type="button" onClick={addSocialRow} className="contact-add-btn">
                    <Plus size={14} /> Add Platform Link
                  </button>
                </div>

                <div className="contact-card-body">
                  {formData.social_links.map((social, idx) => (
                    <div key={idx} className="contact-target-row">
                      <select value={social.platform} onChange={(e) => handleSocialRowChange(idx, 'platform', e.target.value)} className="contact-select">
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
                        className="contact-input"
                        style={{ height: '40px' }}
                        placeholder="https://platform.com/username"
                      />
                      <button
                        type="button"
                        disabled={formData.social_links.length === 1}
                        onClick={() => removeSocialRow(idx)}
                        className="contact-remove-btn"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* ACTION FOOTER */}
              <div className="contact-footer">
                <button
                  type="button"
                  onClick={() => {
                    if (isModal && onClose) onClose();
                    else navigate('/contact-list');
                  }}
                  className="contact-btn contact-btn-secondary"
                >
                  <X size={16} /> Cancel Process
                </button>
                <button type="submit" className="contact-btn contact-btn-primary">
                  <CheckCircle2 size={16} /> Confirm & Save Contact Card
                </button>
              </div>

            </form>
          </div>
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
