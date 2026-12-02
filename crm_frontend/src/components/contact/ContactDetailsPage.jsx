import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Mail, Briefcase, Phone, Globe, Shield, ArrowLeft, Loader2, Plus, Trash2, CheckCircle2, ExternalLink, X } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import RecordSidebar from '../common/RecordSidebar';

function ContactDetailsPage() {

  const { id } = useParams();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const initialSnapshotRef = useRef(null);

  // Status & loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Primary form data structure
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
    supplier_id: '',
    phone_numbers: [],
    social_links: []
  });

  // Master lists for dropdowns & search
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [filteredAddresses, setFilteredAddresses] = useState([]);
  const [savedSuppliers, setSavedSuppliers] = useState([]);

  // Address search & preview states
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [selectedAddressPreview, setSelectedAddressPreview] = useState('');

  const [openSections, setOpenSections] = useState({
    overview: true,
    communication: false,
    location: false,
  });
  const toggleSidebarSection = (sectionKey) => {
    setOpenSections(prev => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

  const buildNormalizedPayload = (data) => ({
    first_name: (data.first_name || '').trim(),
    middle_name: data.middle_name ? data.middle_name.trim() : null,
    last_name: (data.last_name || '').trim(),
    email_address: (data.email_address || '').toLowerCase().trim(),
    designation: data.designation ? data.designation.trim() : null,
    gender: data.gender || 'Prefer not to say',
    status: data.status || 'Open',
    company_name: data.company_name ? data.company_name.trim() : null,
    address_id: data.address_id || null,
    supplier_id: data.supplier_id ? parseInt(data.supplier_id) : null,
    phone_numbers: (data.phone_numbers || []).map(p => ({
      phone_type: p.phone_type,
      phone_number: (p.phone_number || '').trim()
    })),
    social_links: (data.social_links || []).map(s => ({
      platform: s.platform,
      profile_url: (s.profile_url || '').trim()
    }))
  });

  // Click outside listener for the address dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowAddressDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch initial details and relational dependencies
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');

        // 1. Fetch addresses and suppliers first
        const [addrRes, suppRes] = await Promise.all([
          fetch(`${API_BASE_URL}/addresses?skip=0&limit=100`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/suppliers?skip=0&limit=100`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ]);

        let addrList = [];
        let suppList = [];

        if (addrRes.ok) {
          const addrResult = await addrRes.json();
          addrList = addrResult.data || addrResult || [];
          setSavedAddresses(addrList);
          setFilteredAddresses(addrList);
        }

        if (suppRes.ok) {
          const suppResult = await suppRes.json();
          suppList = suppResult.data || suppResult || [];
          setSavedSuppliers(suppList);
        }

        // 2. Fetch contact profile details
        const contactRes = await fetch(`${API_BASE_URL}/contacts/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!contactRes.ok) {
          if (contactRes.status === 404) throw new Error('Contact profile not found.');
          throw new Error('Failed to retrieve contact data records.');
        }

        const contactData = await contactRes.json();
        
        // Map fetched contact to editable form state
        const initialFormState = {
          first_name: contactData.first_name || '',
          middle_name: contactData.middle_name || '',
          last_name: contactData.last_name || '',
          email_address: contactData.email_address || '',
          designation: contactData.designation || '',
          gender: contactData.gender || 'Prefer not to say',
          status: contactData.status || 'Open',
          company_name: contactData.company_name || '',
          address_id: contactData.address_id || '',
          supplier_id: contactData.supplier_id || '',
          phone_numbers: contactData.phone_numbers || [],
          social_links: contactData.social_links || []
        };
        setFormData(initialFormState);
        initialSnapshotRef.current = JSON.stringify(buildNormalizedPayload(initialFormState));
        if (contactData.assigned_to) setAssignedTo(contactData.assigned_to);
        if (contactData.tags) {
          setTags(Array.isArray(contactData.tags) ? contactData.tags : String(contactData.tags).split(",").map(t => t.trim()).filter(Boolean));
        }

        try {
          const usersRes = await fetch(`${API_BASE_URL}/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (usersRes.ok) {
            const usersData = await usersRes.json();
            const list = Array.isArray(usersData) ? usersData : (usersData.data || []);
            setOwnerOptions(list.map(u => ({ email: u.email, name: u.full_name || u.name || u.email })));
          }
        } catch (userErr) {
          console.error("Error fetching users for record sidebar:", userErr);
        }

        // Set address search text and preview if linked
        if (contactData.address_id) {
          const matchedAddress = addrList.find(a => a.id === contactData.address_id);
          if (matchedAddress) {
            setAddressSearchQuery(matchedAddress.address_title);
            const addressLines = [
              matchedAddress.address_title,
              `Type: ${matchedAddress.address_type}`,
              matchedAddress.address_line1,
              matchedAddress.address_line2,
              matchedAddress.city,
              matchedAddress.state,
              `${matchedAddress.country} - ${matchedAddress.postal_code}`
            ].filter(line => line && line.trim() !== '');
            setSelectedAddressPreview(addressLines.join('\n'));
          } else {
            setAddressSearchQuery(`Address ID: ${contactData.address_id}`);
          }
        }

      } catch (err) {
        alert(err.message || 'Failed to load contact details.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [id]);

  // Handle standard input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Address Autocomplete handlers
  const handleAddressSearchChange = (e) => {
    const query = e.target.value;
    setAddressSearchQuery(query);
    setShowAddressDropdown(true);

    if (!query.trim()) {
      setFilteredAddresses(savedAddresses);
      setFormData({ ...formData, address_id: '' });
      setSelectedAddressPreview('');
      return;
    }

    const matched = savedAddresses.filter(addr =>
      addr.address_title?.toLowerCase().includes(query.toLowerCase()) ||
      addr.address_type?.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredAddresses(matched);

    setFormData({
      ...formData,
      address_id: ''
    });
    setSelectedAddressPreview(`Custom search text: ${query}`);
  };

  const selectAddressItem = (addr) => {
    setFormData({ ...formData, address_id: addr.id });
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

  // Phone numbers array handlers
  const handlePhoneRowChange = (index, field, value) => {
    const updatedPhones = [...formData.phone_numbers];
    updatedPhones[index][field] = value;
    setFormData({ ...formData, phone_numbers: updatedPhones });
  };

  const addPhoneRow = () => {
    setFormData({ ...formData, phone_numbers: [...formData.phone_numbers, { phone_type: 'Mobile', phone_number: '' }] });
  };

  const removePhoneRow = (index) => {
    setFormData({ ...formData, phone_numbers: formData.phone_numbers.filter((_, idx) => idx !== index) });
  };

  // Social links array handlers
  const handleSocialRowChange = (index, field, value) => {
    const updatedSocials = [...formData.social_links];
    updatedSocials[index][field] = value;
    setFormData({ ...formData, social_links: updatedSocials });
  };

  const addSocialRow = () => {
    setFormData({ ...formData, social_links: [...formData.social_links, { platform: 'LinkedIn', profile_url: '' }] });
  };

  const removeSocialRow = (index) => {
    setFormData({ ...formData, social_links: formData.social_links.filter((_, idx) => idx !== index) });
  };

  // Submit PUT request to update details
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payloadData = buildNormalizedPayload(formData);
    if (initialSnapshotRef.current !== null && JSON.stringify(payloadData) === initialSnapshotRef.current) {
      alert('No changes to save.');
      return;
    }

    setSaving(true);

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');

      const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payloadData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update contact records.');
      }

      initialSnapshotRef.current = JSON.stringify(payloadData);
      alert('Changes saved successfully!');

    } catch (err) {
      alert(err.message || 'Failed to update contact records.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', gap: '8px', fontFamily: 'sans-serif' }}>
        <Loader2 className="animate-spin" size={24} color="#0e8a66" />
        <span style={{ color: '#6b6884', fontSize: '15px' }}>Loading profile directory...</span>
      </div>
    );
  }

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
        .clp-status-pill.status-submitted {
          background: #ecfdf5;
          color: #065f46;
          border-color: #a7f3d0;
        }
        .clp-status-dot.status-submitted { background: #10b981; }
        .clp-status-pill.status-open {
          background: #eff6ff;
          color: #1d4ed8;
          border-color: #bfdbfe;
        }
        .clp-status-dot.status-open { background: #3b82f6; }

        html[data-theme="dark"] .clp-status-pill,
        [data-theme="dark"] .clp-status-pill {
          background: #1e293b;
          border-color: #334155;
          color: #94a3b8;
        }
        html[data-theme="dark"] .clp-status-pill.status-submitted {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          border-color: rgba(16, 185, 129, 0.3);
        }
        html[data-theme="dark"] .clp-status-pill.status-open {
          background: rgba(56, 189, 248, 0.15);
          color: #38bdf8;
          border-color: rgba(56, 189, 248, 0.3);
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
        .pl-btn-secondary:disabled { opacity: 0.55; cursor: not-allowed; }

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
        .primary-btn-3d:disabled { opacity: 0.6; cursor: not-allowed; }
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
        .contact-autocomplete-item:hover {
          background-color: var(--pl-btn-secondary-hover-bg);
          color: #2563eb;
          font-weight: 600;
        }
        html[data-theme="dark"] .contact-autocomplete-item:hover {
          color: #34d399;
        }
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
        .trash-btn:hover {
          color: #ef4444;
          background: rgba(239, 68, 68, 0.15);
        }

        .pl-alert-banner {
          padding: 10px 14px;
          border-radius: 8px;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 12.5px;
          font-weight: 600;
        }
        .pl-alert-banner.success {
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #10b981;
        }
        .pl-alert-banner.error {
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
        }

        .pl-footer-bar {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 10px;
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid var(--pl-card-border);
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
          border-bottom: 1px solid #f1f5f9;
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
          max-width: 145px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .ls-section { border-bottom: 1px solid #f1f5f9; }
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
        .ls-body-inner { padding: 4px 16px 12px; border-top: 1px solid #f1f5f9; }
        .ls-kv { display: flex; justify-content: space-between; align-items: baseline; padding: 6px 0; border-bottom: 1px solid #f8fafc; gap: 8px; }
        .ls-kv:last-child { border-bottom: none; }
        .ls-k { font-size: 11px; color: var(--pl-text-muted); font-weight: 500; white-space: nowrap; }
        .ls-v { font-size: 12px; font-weight: 600; color: var(--pl-input-text); text-align: right; word-break: break-word; max-width: 170px; }

        html[data-theme="dark"] .ls-panel-head, [data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
        html[data-theme="dark"] .ls-section, [data-theme="dark"] .ls-section { border-color: #1E293B; }
        html[data-theme="dark"] .ls-body-inner, [data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
        html[data-theme="dark"] .ls-kv, [data-theme="dark"] .ls-kv { border-color: #182330; }

        /* Record Actions in sidebar */
        .ls-record-wrap {
          background: transparent;
          border: none;
          box-shadow: none;
          border-radius: 0;
          margin-top: 0;
          border-top: none;
        }
        .ls-record-head {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 13px 16px 8px;
          border-bottom: none;
        }
        .ls-record-heading {
          font-size: 11px;
          font-weight: 800;
          color: #0f172a;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          font-family: 'DM Sans', sans-serif;
        }
        .ls-record-body {
          padding: 4px 0 6px;
        }
        html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #CBD5E1; }
        .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
        .ls-record-body > div > div { border-bottom-color: #f1f5f9 !important; }
        html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
        html[data-theme="dark"] .ls-record-body span { color: #CBD5E1 !important; }
        html[data-theme="dark"] .ls-record-body svg { stroke: #94A3B8 !important; }
        html[data-theme="dark"] .ls-record-body button { background: #1E293B !important; }
        html[data-theme="dark"] .ls-record-body button svg { stroke: #94A3B8 !important; }
        html[data-theme="dark"] .ls-record-body button:hover { background: #334155 !important; }

        @media (max-width: 1080px) {
          .pl-layout { flex-direction: column; gap: 20px; }
          .pl-summary-column { flex: 1 1 auto; width: 100%; min-width: 0; position: static; }
        }
        @media (max-width: 768px) {
          .pl-grid-2, .pl-grid-3, .pl-target-row { grid-template-columns: 1fr !important; column-gap: 0 !important; }
          .pl-body { padding: 12px !important; }
          .pl-main-column { width: 100%; max-width: 100%; min-width: 0; }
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
        {/* Sticky Top Header (Matching Delivery Trips Detail Page) */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate('/contact-list')}
              >
                <div className="back-arrow-box green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24">
                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {`${formData.first_name} ${formData.middle_name ? formData.middle_name + ' ' : ''}${formData.last_name}`.trim() || 'Contact Profile'}
              </h1>
              <div className={`clp-status-pill pl-status-pill ${
                formData.status === 'Replied' ? 'status-submitted' :
                formData.status === 'Open' ? 'status-open' : ''
              }`}>
                <div className={`clp-status-dot ${
                  formData.status === 'Replied' ? 'status-submitted' :
                  formData.status === 'Open' ? 'status-open' : ''
                }`} />
                {formData.status || 'Open'}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button
              type="submit"
              form="contact-detail-form"
              className="primary-btn-3d clp-save-btn-compact"
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <CheckCircle2 size={12} />
                    {saving ? 'Saving...' : 'Save'}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* 2-Column Workspace Layout */}
        <div className="pl-body">
          <div className="pl-layout">
            {/* Left Column: Separated Section Cards */}
            <div className="pl-main-column">
              <form id="contact-detail-form" onSubmit={handleSubmit} className="clp-section-stack">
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
                    <div className="pl-field-group">
                      <label className="pl-field-label">Pipeline Status Context <span className="req">*</span></label>
                      <select name="status" value={formData.status} onChange={handleInputChange} className="pl-select">
                        <option value="Open">Open</option>
                        <option value="Passive">Passive</option>
                        <option value="Replied">Replied</option>
                      </select>
                    </div>
                    <div className="pl-field-group">
                      <label className="pl-field-label">Gender Classification</label>
                      <select name="gender" value={formData.gender} onChange={handleInputChange} className="pl-select">
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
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
                    <div className="pl-field-group">
                      <label className="pl-field-label">Company Name Fallback</label>
                      <input
                        type="text"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleInputChange}
                        className="pl-input"
                        placeholder="Textual reference fallback title"
                      />
                    </div>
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
                            placeholder="Type to search saved rows..."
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
                                <div className="contact-autocomplete-no-results">No saved database match found.</div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pl-field-group">
                        <label className="pl-field-label">Relational Supplier Master Anchor</label>
                        <select name="supplier_id" value={formData.supplier_id} onChange={handleInputChange} className="pl-select">
                          <option value="">-- No Supplier Mapping Link --</option>
                          {savedSuppliers.map(supp => (
                            <option key={supp.id} value={supp.id}>{supp.supplier_name}</option>
                          ))}
                        </select>
                      </div>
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
                          onClick={() => removePhoneRow(idx)}
                          className="trash-btn"
                          title="Remove Phone Row"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    {formData.phone_numbers.length === 0 && (
                      <div style={{ color: 'var(--pl-text-muted)', fontSize: '12.5px', fontStyle: 'italic', textAlign: 'center', padding: '12px' }}>
                        No phone lines registered. Click "Add Phone Row" to link telephone records.
                      </div>
                    )}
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
                          onClick={() => removeSocialRow(idx)}
                          className="trash-btn"
                          title="Remove Platform Link"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    {formData.social_links.length === 0 && (
                      <div style={{ color: 'var(--pl-text-muted)', fontSize: '12.5px', fontStyle: 'italic', textAlign: 'center', padding: '12px' }}>
                        No social footprint channels registered. Click "Add Platform Link" to start.
                      </div>
                    )}
                  </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Right Column: Live Summary Sidebar (Matching Delivery Trips) */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon">
                      <User size={13} />
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span className="ls-panel-id" title={`${formData.first_name} ${formData.middle_name ? formData.middle_name + ' ' : ''}${formData.last_name}`.trim() || `#${id}`}>
                    {`${formData.first_name} ${formData.middle_name ? formData.middle_name + ' ' : ''}${formData.last_name}`.trim() || `#${id}`}
                  </span>
                </div>

                {/* Section 1: Contact Overview */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('overview')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <User size={12} />
                      </div>
                      <span className="ls-row-label">Contact Overview</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.status || 'Open'}</span>
                      <svg className={`ls-chevron${openSections.overview ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.overview ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Full Name</span>
                        <span className="ls-v">
                          {`${formData.first_name} ${formData.middle_name ? formData.middle_name + ' ' : ''}${formData.last_name}`.trim() || '—'}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Email</span>
                        <span className="ls-v">{formData.email_address || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span className="ls-v">{formData.status || 'Open'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Designation</span>
                        <span className="ls-v">{formData.designation || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company</span>
                        <span className="ls-v">{formData.company_name || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Gender</span>
                        <span className="ls-v">{formData.gender || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Communication & Social */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('communication')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <Phone size={12} />
                      </div>
                      <span className="ls-row-label">Channels & Social</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">
                        {formData.phone_numbers.filter(p => p.phone_number?.trim()).length} / {formData.social_links.filter(s => s.profile_url?.trim()).length}
                      </span>
                      <svg className={`ls-chevron${openSections.communication ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.communication ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Phone Numbers</span>
                        <span className="ls-v">{formData.phone_numbers.filter(p => p.phone_number?.trim()).length}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Primary Number</span>
                        <span className="ls-v">{formData.phone_numbers.find(p => p.phone_number?.trim())?.phone_number || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Social Links</span>
                        <span className="ls-v">{formData.social_links.filter(s => s.profile_url?.trim()).length}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: Location & Supplier */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('location')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <Globe size={12} />
                      </div>
                      <span className="ls-row-label">Location & Supplier</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.address_id ? 'Linked' : 'None'}</span>
                      <svg className={`ls-chevron${openSections.location ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.location ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Address Record</span>
                        <span className="ls-v">{addressSearchQuery || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Supplier Anchor</span>
                        <span className="ls-v">
                          {savedSuppliers.find(s => String(s.id) === String(formData.supplier_id))?.supplier_name || '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Record Actions Section in Live Summary */}
                <div className="ls-record-wrap">
                  <div className="ls-record-head">
                    <div className="ls-panel-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    </div>
                    <span className="ls-record-heading">Record Actions</span>
                  </div>
                  <div className="ls-record-body">
                    <RecordSidebar
                      doctype="contacts"
                      docId={id}
                      assignedTo={assignedTo}
                      onAssignedTo={(email) => setAssignedTo(email)}
                      ownerOptions={ownerOptions}
                      tags={Array.isArray(tags) ? tags.join(", ") : (tags || "")}
                      onTagsChange={(newTags) => {
                        setTags(typeof newTags === 'string' ? newTags.split(",").map(t => t.trim()).filter(Boolean) : newTags);
                      }}
                    />
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}

export default ContactDetailsPage;



