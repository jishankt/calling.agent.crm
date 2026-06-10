import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Mail, Briefcase, Phone, Globe, Shield, ArrowLeft, Loader2, Plus, Trash2, CheckCircle2, ExternalLink, X } from 'lucide-react';

function ContactDetailsPage() {
  // Environment-aware API base URL
  const API_BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:8000/api"
    : "/api";

  const { id } = useParams();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Status & loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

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
        setFormData({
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
        });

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
        setError(err.message);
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
    setError('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');

      const payloadData = {
        first_name: formData.first_name.trim(),
        middle_name: formData.middle_name ? formData.middle_name.trim() : null,
        last_name: formData.last_name.trim(),
        email_address: formData.email_address.toLowerCase().trim(),
        designation: formData.designation ? formData.designation.trim() : null,
        gender: formData.gender,
        status: formData.status,
        company_name: formData.company_name ? formData.company_name.trim() : null,
        address_id: formData.address_id || null,
        supplier_id: formData.supplier_id ? parseInt(formData.supplier_id) : null,
        phone_numbers: formData.phone_numbers.map(p => ({
          phone_type: p.phone_type,
          phone_number: p.phone_number.trim()
        })),
        social_links: formData.social_links.map(s => ({
          platform: s.platform,
          profile_url: s.profile_url.trim()
        }))
      };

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

      setSuccessMsg('Contact Master Profile has been updated successfully!');
      
      // Auto-clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMsg('');
      }, 3000);

    } catch (err) {
      setError(err.message);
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

        .back-btn-hover {
          transition: background-color 0.2s;
        }
        .back-btn-hover:hover {
          background-color: #f5f4fb !important;
        }

        /* Body */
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
          overflow: hidden;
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
          box-shadow: 0 10px 25px rgba(0,0,0,0.08);
          z-index: 999;
          max-height: 240px;
          overflow-y: auto;
          padding: 8px 0;
        }

        .contact-autocomplete-create-btn {
          padding: 12px 18px;
          font-size: 13.5px;
          font-weight: 600;
          color: #0e8a66;
          background-color: #e8f5e0;
          border-bottom: 1.5px solid #f0eef8;
          cursor: pointer;
          transition: background-color 0.15s ease;
          text-align: left;
        }

        .contact-autocomplete-create-btn:hover {
          background-color: #d8ebd0;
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
            <button 
              onClick={() => navigate('/contact-list')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '8px',
                borderRadius: '50%',
                marginRight: '8px'
              }}
              className="back-btn-hover"
              title="Return to list view"
            >
              <ArrowLeft size={20} color="#6b6884" />
            </button>
            <div className="contact-header-icon">
              <User size={18} />
            </div>
            <h2 className="contact-title">
              {formData.first_name} {formData.middle_name ? formData.middle_name + ' ' : ''}{formData.last_name}
              <span className="contact-subtitle">· Profile Master Coordinates</span>
            </h2>
          </div>
          
          {/* Status Badge Tag */}
          <span style={{ 
            padding: '6px 14px', borderRadius: '9999px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase',
            backgroundColor: formData.status === 'Open' ? '#e8f5e0' : formData.status === 'Passive' ? '#f5f4fb' : '#eff6ff',
            color: formData.status === 'Open' ? '#0e8a66' : formData.status === 'Passive' ? '#6b6884' : '#2563eb',
            border: `1.5px solid ${formData.status === 'Open' ? '#d8ebd0' : formData.status === 'Passive' ? '#e4e2f0' : '#bfdbfe'}`
          }}>
            {formData.status}
          </span>
        </div>

        {/* BODY WORKSPACE */}
        <div className="contact-body">
          <div className="contact-container">
            
            {/* Top notification banners for Success/Error feedback */}
            {successMsg && (
              <div style={{ backgroundColor: '#e8f5e0', color: '#0e8a66', padding: '16px 20px', borderRadius: '12px', marginBottom: '24px', border: '1.5px solid #d8ebd0', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500' }}>
                <CheckCircle2 size={18} />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div style={{ backgroundColor: '#fdecea', color: '#e74c3c', padding: '16px 20px', borderRadius: '12px', marginBottom: '24px', border: '1.5px solid #f9d2cd', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500' }}>
                <X size={18} />
                <span>{error}</span>
              </div>
            )}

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
                    <div className="contact-group">
                      <label className="contact-label contact-label-required">Pipeline Status Context</label>
                      <select name="status" value={formData.status} onChange={handleInputChange} className="contact-select">
                        <option value="Open">Open</option>
                        <option value="Passive">Passive</option>
                        <option value="Replied">Replied</option>
                      </select>
                    </div>
                    <div className="contact-group">
                      <label className="contact-label">Gender Classification</label>
                      <select name="gender" value={formData.gender} onChange={handleInputChange} className="contact-select">
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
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
                    <div className="contact-group">
                      <label className="contact-label">Company Name Fallback</label>
                      <input
                        type="text"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleInputChange}
                        className="contact-input"
                        placeholder="Textual reference fallback title"
                      />
                    </div>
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
                              Details ➜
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
                            placeholder="Type to search saved rows..."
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
                                <div className="contact-autocomplete-no-results">No saved database match found.</div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="contact-group">
                        <label className="contact-label">Relational Supplier Master Anchor</label>
                        <select name="supplier_id" value={formData.supplier_id} onChange={handleInputChange} className="contact-select">
                          <option value="">-- No Supplier Mapping Link --</option>
                          {savedSuppliers.map(supp => (
                            <option key={supp.id} value={supp.id}>{supp.supplier_name}</option>
                          ))}
                        </select>
                      </div>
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

              {/* SECTION 3: COMMUNICATION CHANNELS MATRIX */}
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
                        onClick={() => removePhoneRow(idx)}
                        className="contact-remove-btn"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {formData.phone_numbers.length === 0 && (
                    <div style={{ color: '#9b98b8', fontSize: '13px', fontStyle: 'italic', textAlign: 'center', padding: '12px' }}>
                      No phone lines registered. Click "Add Phone Row" to link telephone records.
                    </div>
                  )}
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
                        onClick={() => removeSocialRow(idx)}
                        className="contact-remove-btn"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {formData.social_links.length === 0 && (
                    <div style={{ color: '#9b98b8', fontSize: '13px', fontStyle: 'italic', textAlign: 'center', padding: '12px' }}>
                      No social footprint channels registered. Click "Add Platform Link" to start.
                    </div>
                  )}
                </div>
              </div>

              {/* ACTION FOOTER */}
              <div className="contact-footer">
                <button 
                  type="button" 
                  onClick={() => navigate('/contact-list')} 
                  className="contact-btn contact-btn-secondary"
                  disabled={saving}
                >
                  <ArrowLeft size={16} /> Return to List
                </button>
                <button 
                  type="submit" 
                  className="contact-btn contact-btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin" size={16} /> Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} /> Save Changes & Update
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default ContactDetailsPage;
