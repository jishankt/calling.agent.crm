import React, { useState, useRef, useEffect, useMemo } from 'react';
import JoditEditor from 'jodit-react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, Settings, Eye, EyeOff, Plus, X } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import CompanyCreateModal from '../company/CompanyCreateModal';

const emailServices = [
  {
    id: "GMail",
    label: "GMail",
    incoming_server: "imap.gmail.com",
    incoming_port: "993",
    use_imap: true,
    incoming_use_ssl: true,
    outgoing_server: "smtp.gmail.com",
    outgoing_port: "587",
    use_tls: true,
    enable_incoming: true,
    enable_outgoing: true
  },
  {
    id: "Outlook.com",
    label: "Outlook.com / Office 365",
    incoming_server: "outlook.office365.com",
    incoming_port: "993",
    use_imap: true,
    incoming_use_ssl: true,
    outgoing_server: "smtp.office365.com",
    outgoing_port: "587",
    use_tls: true,
    enable_incoming: true,
    enable_outgoing: true
  },
  {
    id: "Yahoo Mail",
    label: "Yahoo Mail",
    incoming_server: "imap.mail.yahoo.com",
    incoming_port: "993",
    use_imap: true,
    incoming_use_ssl: true,
    outgoing_server: "smtp.mail.yahoo.com",
    outgoing_port: "465",
    use_ssl: true,
    enable_incoming: true,
    enable_outgoing: true
  },
  {
    id: "Sendgrid",
    label: "Sendgrid",
    outgoing_server: "smtp.sendgrid.net",
    outgoing_port: "587",
    use_tls: true,
    enable_outgoing: true
  },
  {
    id: "SparkPost",
    label: "SparkPost",
    outgoing_server: "smtp.sparkpostmail.com",
    outgoing_port: "587",
    use_tls: true,
    enable_outgoing: true
  },
  {
    id: "Yandex.Mail",
    label: "Yandex.Mail",
    incoming_server: "imap.yandex.com",
    incoming_port: "993",
    use_imap: true,
    incoming_use_ssl: true,
    outgoing_server: "smtp.yandex.com",
    outgoing_port: "465",
    use_ssl: true,
    enable_incoming: true,
    enable_outgoing: true
  }
];

const appendToDocTypes = [
  "Communication",
  "Lead",
  "Opportunity",
  "Issue",
  "Customer",
  "Supplier",
  "Job Applicant",
  "Task",
  "Project"
];

// --- REUSABLE SEARCHABLE SELECT WITH CREATE NEW OPTION ---
function EmailSearchableSelect({
  label,
  required = false,
  value,
  options = [],
  placeholder = "Select...",
  onChange,
  onCreateNew,
  createNewText = "Create New",
  allowCustom = false,
  disabled = false,
  hint = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    return (options || []).map(opt => {
      if (typeof opt === 'object' && opt !== null) {
        return {
          id: opt.id ?? opt.value ?? opt.company_name ?? opt.domain_name ?? opt.name,
          label: opt.label ?? opt.domain_name ?? opt.company_name ?? opt.name ?? String(opt.id ?? opt.value),
          sublabel: opt.sublabel ?? (opt.country ? `${opt.country}` : (opt.incoming_server ? `${opt.incoming_server}` : '')) ?? ""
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
    <div className={label ? "form-group" : ""} ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      {label && (
        <label>
          {label} {required && <span className="required">*</span>}
        </label>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
          <input
            type="text"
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
              width: '100%',
              padding: '8px 12px',
              paddingRight: '60px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
              color: '#111827',
              backgroundColor: '#ffffff',
              cursor: disabled ? 'not-allowed' : 'text',
              outline: 'none'
            }}
          />

          <div
            style={{
              position: 'absolute',
              right: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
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
                  color: '#9ca3af',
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
                color: '#9ca3af',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <ChevronDown
                size={15}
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
              minWidth: '220px',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
              zIndex: 1050,
              maxHeight: '220px',
              overflowY: 'auto',
              padding: '4px 0'
            }}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = selectedItem && String(selectedItem.id) === String(opt.id);
                return (
                  <div
                    key={String(opt.id)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(opt);
                    }}
                    style={{
                      padding: '8px 12px',
                      fontSize: '13px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#f8fafc' : 'transparent',
                      color: isSelected ? '#099268' : '#111827',
                      fontWeight: isSelected ? '600' : '400',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'background-color 0.12s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = '#f8fafc';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <span>{opt.label}</span>
                    {opt.sublabel && (
                      <span style={{ fontSize: '11px', color: '#9ca3af', marginLeft: '8px' }}>
                        {opt.sublabel}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div
                style={{
                  padding: '10px 12px',
                  fontSize: '12.5px',
                  color: '#9ca3af',
                  fontStyle: 'italic'
                }}
              >
                {allowCustom && searchTerm.trim()
                  ? `Press enter or click outside to use "${searchTerm}"`
                  : 'No matches found.'}
              </div>
            )}

            {/* Create New option placed at the END of dropdown */}
            {onCreateNew && (
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  onCreateNew();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 12px',
                  fontWeight: 600,
                  fontSize: '13px',
                  color: '#099268',
                  backgroundColor: '#ffffff',
                  borderTop: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'background-color 0.12s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
              >
                <Plus size={14} />
                <span>{createNewText.replace(/^\+\s*/, '')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {hint && <span className="help-text" style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>{hint}</span>}
    </div>
  );
}

const DetailEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    email_address: '',
    domain: '',
    company: '',
    service: '',
    email_account_name: '',
    method: 'Basic',
    password: '',
    awaiting_password: false,
    use_different_email_id: false,
    alternative_email_id: '',
    use_ascii_encoding: false,
    enable_incoming: false,
    default_incoming: false,
    use_imap: true,
    incoming_use_ssl: false,
    use_starttls: false,
    email_sync_option: 'UNSEEN',
    initial_sync_count: '250',
    imap_folder: [],
    incoming_server: '',
    incoming_port: '',
    attachment_limit: '',
    create_contacts_from_incoming: true,
    enable_automatic_linking: false,
    notify_if_unreplied: false,
    enable_outgoing: false,
    use_tls: false,
    use_ssl: false,
    outgoing_server: '',
    outgoing_port: '',
    default_outgoing: false,
    always_use_sender_address: false,
    always_use_sender_name: false,
    send_unsubscribe_message: true,
    track_email_status: true,
    disable_smtp_server_auth: false,
    always_bcc_address: '',
    signature: '',
    add_signature: false,
    auto_reply: '',
    enable_auto_reply: false,
    footer: ''
  });

  const [expandedSections, setExpandedSections] = useState({
    signature: false,
    auto_reply: false,
    footer: false
  });

  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showIncomingWarning, setShowIncomingWarning] = useState(false);
  const [domains, setDomains] = useState([]);
  const [domainsData, setDomainsData] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const editor = useRef(null);

  useEffect(() => {
    const fetchDependencies = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

        const [domainRes, compRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/email-domains/`).catch(() => null),
          fetch(`${API_BASE_URL}/companies?limit=200`, { headers }).catch(() => null)
        ]);

        if (domainRes && domainRes.data) {
          const domainList = domainRes.data || [];
          setDomainsData(domainList);
          setDomains(domainList.map(d => ({
            value: d.id || d.domain_name,
            label: d.domain_name,
            sublabel: d.incoming_server ? `${d.incoming_server}` : ''
          })));
        }

        if (compRes && compRes.ok) {
          const compData = await compRes.json();
          const list = compData.data || compData || [];
          setCompanies(Array.isArray(list) ? list : []);
        }
      } catch (error) {
        console.error("Error fetching email dependencies in detail:", error);
      }
    };
    fetchDependencies();
  }, []);

  const handleCompanyCreated = (newComp) => {
    if (!newComp) return;
    const compName = newComp.company_name || newComp.name || '';
    setCompanies(prev => [newComp, ...prev.filter(c => (c.company_name || c.name) !== compName)]);
    setFormData(prev => ({ ...prev, company: compName }));
    setShowCompanyModal(false);
  };

  const handleNavigateToCreateDomain = () => {
    navigate('/email-domain/new', { state: { returnTo: location.pathname } });
  };

  const handleDomainSelect = (domainName) => {
    const domainObj = domainsData.find(d => (d.domain_name === domainName || d.id === domainName));
    setFormData(prev => {
      const updated = { ...prev, domain: domainName };
      if (domainObj) {
        if (domainObj.incoming_server) {
          updated.incoming_server = domainObj.incoming_server;
          updated.enable_incoming = true;
        }
        if (domainObj.incoming_port) updated.incoming_port = domainObj.incoming_port;
        if (domainObj.use_imap !== undefined && domainObj.use_imap !== null) updated.use_imap = domainObj.use_imap;
        if (domainObj.incoming_use_ssl !== undefined && domainObj.incoming_use_ssl !== null) updated.incoming_use_ssl = domainObj.incoming_use_ssl;
        if (domainObj.use_starttls !== undefined && domainObj.use_starttls !== null) updated.use_starttls = domainObj.use_starttls;
        if (domainObj.attachment_limit) updated.attachment_limit = domainObj.attachment_limit;
        if (domainObj.outgoing_server) {
          updated.outgoing_server = domainObj.outgoing_server;
          updated.enable_outgoing = true;
        }
        if (domainObj.outgoing_port) updated.outgoing_port = domainObj.outgoing_port;
        if (domainObj.use_tls !== undefined && domainObj.use_tls !== null) updated.use_tls = domainObj.use_tls;
        if (domainObj.outgoing_use_ssl !== undefined && domainObj.outgoing_use_ssl !== null) updated.use_ssl = domainObj.outgoing_use_ssl;
      }
      return updated;
    });
  };

  const handleServiceSelect = (serviceId) => {
    const preset = emailServices.find(s => s.id === serviceId);
    setFormData(prev => {
      const updated = { ...prev, service: serviceId };
      if (preset) {
        if (preset.incoming_server) {
          updated.incoming_server = preset.incoming_server;
          updated.enable_incoming = true;
        }
        if (preset.incoming_port) updated.incoming_port = preset.incoming_port;
        if (preset.use_imap !== undefined) updated.use_imap = preset.use_imap;
        if (preset.incoming_use_ssl !== undefined) updated.incoming_use_ssl = preset.incoming_use_ssl;
        if (preset.outgoing_server) {
          updated.outgoing_server = preset.outgoing_server;
          updated.enable_outgoing = true;
        }
        if (preset.outgoing_port) updated.outgoing_port = preset.outgoing_port;
        if (preset.use_tls !== undefined) updated.use_tls = preset.use_tls;
        if (preset.use_ssl !== undefined) updated.use_ssl = preset.use_ssl;
      }
      return updated;
    });
  };

  const joditConfig = {
    readonly: false,
    placeholder: 'Enter footer HTML or text...',
    toolbarAdaptive: false,
    minHeight: 300,
    buttons: ['paragraph', 'bold', 'italic', 'underline', 'strikethrough', 'font', 'brush', 'quote', 'source', 'align', 'link', 'image', 'ul', 'ol', 'indent', 'outdent', 'table']
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'enable_incoming' && checked) {
      setShowIncomingWarning(true);
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  useEffect(() => {
    if (id) {
      fetchEmailDetails();
    }
  }, [id]);

  const fetchEmailDetails = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/email-accounts/${id}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to fetch details");
      const data = await res.json();
      
      // Ensure imap_folder is an array
      if (!data.imap_folder || !Array.isArray(data.imap_folder)) {
        data.imap_folder = [];
      }
      
      setFormData(data);
    } catch (err) {
      console.error(err);
      alert("Error fetching email account details.");
    }
  };

  const handleIMAPFolderChange = (index, field, value) => {
    const newFolders = [...formData.imap_folder];
    newFolders[index][field] = value;
    setFormData(prev => ({ ...prev, imap_folder: newFolders }));
  };

  const addIMAPFolderRow = () => {
    setFormData(prev => ({
      ...prev,
      imap_folder: [...prev.imap_folder, { folder_name: '', append_to: '' }]
    }));
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSave = async () => {
    if (!formData.email_address) {
      alert("Email Address is required.");
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/email-accounts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        alert("Email Account updated successfully!");
        navigate("/email-accounts"); // Assume this route exists or they can navigate back
      } else {
        const errData = await res.json();
        alert(`Failed to save: ${errData.detail || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="email-account-container">
      <style>{`
.email-account-container {
  padding: 24px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

.email-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.breadcrumb {
  font-size: 14px;
  color: #6b7280;
}

.breadcrumb .current {
  font-weight: 600;
  color: #111827;
}

.save-btn {
  background-color: #111827;
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.save-btn:hover {
  background-color: #374151;
}

.save-btn:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.email-form-card {
  background-color: transparent;
  border-radius: 0;
  box-shadow: none;
  padding: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.email-section-card {
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  overflow: visible;
}

.email-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  border-bottom: 1px solid #f1f5f9;
}

.email-section-badge {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.email-section-header h3 {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.email-section-body {
  padding: 20px 24px 24px;
}

.status-badge {
  position: absolute;
  top: 32px;
  left: 210px;
  background-color: #fee2e2;
  color: #b91c1c;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.form-title {
  margin: 0 0 32px 0;
  font-size: 24px;
  font-weight: 600;
  color: #111827;
}

.form-section {
  margin-bottom: 32px;
}

.form-section h3 {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 24px 0;
  color: #111827;
}

.form-row {
  display: flex;
  gap: 24px;
  margin-bottom: 20px;
}

.form-row.flex-start {
  align-items: flex-start;
}

.form-group {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

.form-group label .required {
  color: #ef4444;
}

.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="password"],
.form-group select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  color: #111827;
  outline: none;
  transition: border-color 0.2s;
  background-color: #ffffff;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.help-text {
  font-size: 12px;
  color: #6b7280;
  margin-top: 6px;
}

.help-text.block {
  display: block;
}

.checkbox-align {
  justify-content: flex-end;
  padding-bottom: 10px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
  user-select: none;
  margin-bottom: 8px;
}

.checkbox-label input[type="checkbox"] {
  margin-right: 8px;
  width: 16px;
  height: 16px;
  accent-color: #2563eb;
  cursor: pointer;
}

.checkbox-stack {
  display: flex;
  flex-direction: column;
  margin-top: 16px;
}

.mt-0 { margin-top: 0 !important; }
.mt-sm { margin-top: 8px; }
.mt-md { margin-top: 16px; }
.mb-md { margin-bottom: 16px; }

.divider {
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 32px 0;
}

.collapsible-group {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background-color: #ffffff;
  overflow: hidden;
}

.collapsible-section {
  margin-bottom: 0;
  border-bottom: 1px solid #e5e7eb;
}

.collapsible-section:last-child {
  border-bottom: none;
}

.collapsible-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 16px 20px;
  user-select: none;
  color: #374151;
  background-color: #ffffff;
}

.collapsible-title {
  font-size: 15px;
  font-weight: 600;
}

.collapsible-content {
  padding: 16px 20px;
  background-color: #ffffff;
}

.collapsible-content textarea {
  width: 100%;
  min-height: 120px;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  resize: vertical;
  outline: none;
  font-family: inherit;
}

.collapsible-content textarea:focus {
  border-color: #3b82f6;
}
.editor-container {
  border: 1px solid #d1d5db;
  border-radius: 6px;
  overflow: hidden;
}

.attach-btn {
  padding: 6px 16px;
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 14px;
  color: #374151;
  cursor: pointer;
}

.attach-btn:hover {
  background-color: #e5e7eb;
}

.mt-sm { margin-top: 4px; }
.mt-md { margin-top: 12px; }
.mt-lg { margin-top: 24px; }
.mb-sm { margin-bottom: 4px; }
.mb-md { margin-bottom: 12px; }
.block { display: block; }
.text-sm { font-size: 13px; }
.text-gray-500 { color: #6b7280; }

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
      `}</style>
      <div className="email-header" style={{ justifyContent: 'flex-end' }}>
        <div className="header-actions">
          <button className="save-btn" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="email-form-card">
        <h2 className="form-title" style={{ marginBottom: 4 }}>{formData.email_account_name || 'Edit Email Account'}</h2>

        {/* ACCOUNT SECTION */}
        <div className="email-section-card">
          <div className="email-section-header">
            <span className="email-section-badge">01</span>
            <h3>Account</h3>
          </div>
          <div className="email-section-body">
            <div className="form-section" style={{ marginBottom: 0 }}>
          <div className="form-row">
            <div className="form-group">
              <label>Email Address <span className="required">*</span></label>
              <input
                type="email"
                name="email_address"
                value={formData.email_address}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>
            <div className="form-group" style={{ marginTop: '-4px' }}>
              <EmailSearchableSelect
                label="Domain"
                value={formData.domain}
                options={domains}
                onChange={handleDomainSelect}
                onCreateNew={handleNavigateToCreateDomain}
                createNewText="Create New Email Domain"
                placeholder="Select Domain..."
                allowCustom={true}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <EmailSearchableSelect
                label="Company"
                value={formData.company}
                placeholder="Select or enter company..."
                options={companies.map(c => ({
                  id: c.company_name || c.name,
                  label: c.company_name || c.name,
                  sublabel: c.country ? `${c.country}` : ''
                }))}
                onChange={(val) => setFormData(prev => ({ ...prev, company: val }))}
                onCreateNew={() => setShowCompanyModal(true)}
                createNewText="Create New Company"
                allowCustom={true}
              />
            </div>
            <div className="form-group">
              <EmailSearchableSelect
                label="Service"
                value={formData.service}
                placeholder="Select Email Service (Optional)..."
                options={emailServices.map(s => ({
                  id: s.id,
                  label: s.label,
                  sublabel: s.incoming_server ? `${s.incoming_server}` : ''
                }))}
                onChange={handleServiceSelect}
                allowCustom={true}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email Account Name</label>
              <input
                type="text"
                name="email_account_name"
                value={formData.email_account_name}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <span className="help-text">e.g. "Support", "Sales", "Jerry Yang"</span>
            </div>
          </div>
            </div>
          </div>
        </div>

        {/* AUTHENTICATION SECTION */}
        <div className="email-section-card">
          <div className="email-section-header">
            <span className="email-section-badge">02</span>
            <h3>Authentication</h3>
          </div>
          <div className="email-section-body">
            <div className="form-section" style={{ marginBottom: 0 }}>
          <div className="form-row">
            <div className="form-group">
              <label>Method</label>
              <select name="method" value={formData.method} onChange={handleChange}>
                <option value="Basic">Basic</option>
                <option value="OAuth">OAuth</option>
              </select>
            </div>
            <div className="form-group checkbox-align" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <label className="checkbox-label" style={{ marginBottom: formData.use_different_email_id ? '16px' : '0' }}>
                <input
                  type="checkbox"
                  name="use_different_email_id"
                  checked={formData.use_different_email_id}
                  onChange={handleChange}
                />
                Use different Email ID
              </label>
              {formData.use_different_email_id && (
                <div style={{ width: '100%' }}>
                  <label className="section-label block mb-sm text-sm text-gray-500">Alternative Email ID</label>
                  <input
                    type="email"
                    name="alternative_email_id"
                    value={formData.alternative_email_id}
                    onChange={handleChange}
                    style={{ width: '100%' }}
                  />
                </div>
              )}
            </div>
          </div>
            <div className="form-row">
              <div className="form-group" style={{ position: 'relative' }}>
                <label>Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  style={{ paddingRight: '40px' }}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '38px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#6b7280',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            </div>
          <div className="checkbox-stack">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="awaiting_password"
                checked={formData.awaiting_password}
                onChange={handleChange}
              />
              Awaiting password
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="use_ascii_encoding"
                checked={formData.use_ascii_encoding}
                onChange={handleChange}
              />
              Use ASCII encoding for password
            </label>
          </div>
            </div>
          </div>
        </div>

        {/* INCOMING SETTINGS */}
        <div className="email-section-card">
          <div className="email-section-header">
            <span className="email-section-badge">03</span>
            <h3>Incoming (POP/IMAP) Settings</h3>
          </div>
          <div className="email-section-body">
            <div className="form-section" style={{ marginBottom: 0 }}>
          <div className="form-row flex-start">
            <div className="form-group" style={{ flex: 1, paddingRight: '20px' }}>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="enable_incoming"
                  checked={formData.enable_incoming}
                  onChange={handleChange}
                />
                Enable Incoming
              </label>
              {formData.enable_incoming && (
                <div className="mt-lg">
                  <div className="mb-md">
                    <label className="checkbox-label">
                      <input type="checkbox" name="default_incoming" checked={formData.default_incoming} onChange={handleChange} />
                      Default Incoming
                    </label>
                    <span className="help-text block mt-sm">e.g. replies@yourcompany.com. All replies will come to this inbox.</span>
                  </div>
                  <label className="checkbox-label mb-md block">
                    <input type="checkbox" name="use_imap" checked={formData.use_imap} onChange={handleChange} />
                    Use IMAP
                  </label>
                  <label className="checkbox-label mb-md block">
                    <input type="checkbox" name="incoming_use_ssl" checked={formData.incoming_use_ssl} onChange={handleChange} />
                    Use SSL
                  </label>
                  {formData.use_imap && !formData.incoming_use_ssl && (
                    <label className="checkbox-label mb-lg block">
                      <input type="checkbox" name="use_starttls" checked={formData.use_starttls} onChange={handleChange} />
                      Use STARTTLS
                    </label>
                  )}
                  <div className="form-group mb-md">
                    <label>Incoming Server</label>
                    <input type="text" name="incoming_server" value={formData.incoming_server} onChange={handleChange} style={{ width: '100%' }} />
                    <span className="help-text block mt-sm">e.g. pop.gmail.com / imap.gmail.com</span>
                  </div>
                  <div className="form-group">
                    <label>Port</label>
                    <input type="text" name="incoming_port" value={formData.incoming_port} onChange={handleChange} style={{ width: '100%' }} />
                    <span className="help-text block mt-sm">If non-standard port (e.g. POP3: 995/110, IMAP: 993/143)</span>
                  </div>
                </div>
              )}
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              {formData.enable_incoming && (
                <div className="mt-lg">
                  <div className="form-group mb-md">
                    <label>Attachment Limit (MB)</label>
                    <input type="number" name="attachment_limit" value={formData.attachment_limit} onChange={handleChange} style={{ width: '100%' }} />
                    <span className="help-text block mt-sm">Ignore attachments over this size</span>
                  </div>
                  
                  {formData.use_imap && (
                    <>
                      <div className="form-group mb-md">
                        <label>Email Sync Option</label>
                        <select name="email_sync_option" value={formData.email_sync_option} onChange={handleChange} style={{ width: '100%' }}>
                          <option value="ALL">ALL</option>
                          <option value="UNSEEN">UNSEEN</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Initial Sync Count</label>
                        <select name="initial_sync_count" value={formData.initial_sync_count} onChange={handleChange} style={{ width: '100%' }}>
                          <option value="100">100</option>
                          <option value="250">250</option>
                          <option value="500">500</option>
                        </select>
                        <span className="help-text block mt-sm">Total number of emails to sync in initial sync process</span>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {formData.enable_incoming && formData.use_imap && (
            <div className="mt-xl" style={{ marginTop: '32px' }}>
              <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#374151', marginBottom: '16px' }}>IMAP Details</h4>
              <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>IMAP Folder</p>
              
              <div style={{ border: '1px solid #d1d5db', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #d1d5db' }}>
                    <tr>
                      <th style={{ padding: '8px 12px', width: '40px', borderRight: '1px solid #d1d5db' }}>
                        <input type="checkbox" />
                      </th>
                      <th style={{ padding: '8px 12px', width: '40px', borderRight: '1px solid #d1d5db', color: '#6b7280', fontWeight: 'normal' }}>No.</th>
                      <th style={{ padding: '8px 12px', borderRight: '1px solid #d1d5db', color: '#6b7280', fontWeight: 'normal' }}>Folder Name <span style={{ color: '#ef4444' }}>*</span></th>
                      <th style={{ padding: '8px 12px', borderRight: '1px solid #d1d5db', color: '#6b7280', fontWeight: 'normal' }}>Append To</th>
                      <th style={{ padding: '8px 12px', width: '40px', textAlign: 'center' }}>
                        <Settings size={14} style={{ color: '#9ca3af' }} />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.imap_folder.map((folder, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '8px 12px', borderRight: '1px solid #e5e7eb', textAlign: 'center' }}>
                          <input type="checkbox" />
                        </td>
                        <td style={{ padding: '8px 12px', borderRight: '1px solid #e5e7eb', color: '#6b7280' }}>
                          {idx + 1}
                        </td>
                        <td style={{ padding: '8px 12px', borderRight: '1px solid #e5e7eb' }}>
                          <input 
                            type="text" 
                            value={folder.folder_name} 
                            onChange={(e) => handleIMAPFolderChange(idx, 'folder_name', e.target.value)}
                            style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontWeight: 600, color: '#111827' }} 
                          />
                        </td>
                        <td style={{ padding: '4px 8px', borderRight: '1px solid #e5e7eb', minWidth: '180px' }}>
                          <EmailSearchableSelect
                            value={folder.append_to}
                            placeholder="Append to DocType..."
                            options={appendToDocTypes}
                            onChange={(val) => handleIMAPFolderChange(idx, 'append_to', val)}
                            allowCustom={true}
                          />
                        </td>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                          <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: 0 }}>✎</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <button 
                type="button" 
                onClick={addIMAPFolderRow}
                style={{ padding: '6px 12px', background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '13px', cursor: 'pointer', color: '#374151' }}
              >
                Add Row
              </button>
            </div>
          )}
            </div>
          </div>
        </div>

        {/* DOCUMENT LINKING */}
        <div className="email-section-card">
          <div className="email-section-header">
            <span className="email-section-badge">04</span>
            <h3>Document Linking</h3>
          </div>
          <div className="email-section-body">
            <div className="form-section" style={{ marginBottom: 0 }}>
          <div className="form-row">
            <div className="form-group checkbox-align">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="create_contacts_from_incoming"
                  checked={formData.create_contacts_from_incoming}
                  onChange={handleChange}
                />
                Create Contacts from Incoming Emails
              </label>
            </div>
            <div className="form-group checkbox-align">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="notify_if_unreplied"
                  checked={formData.notify_if_unreplied}
                  onChange={handleChange}
                />
                Notify if unreplied
              </label>
            </div>
          </div>
          <div className="checkbox-stack">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="enable_automatic_linking"
                checked={formData.enable_automatic_linking}
                onChange={handleChange}
              />
              Enable Automatic Linking in Documents
            </label>
            <span className="help-text">For more information, click here.</span>
          </div>
            </div>
          </div>
        </div>

        {/* OUTGOING SETTINGS */}
        <div className="email-section-card">
          <div className="email-section-header">
            <span className="email-section-badge">05</span>
            <h3>Outgoing (SMTP) Settings</h3>
          </div>
          <div className="email-section-body">
            <div className="form-section" style={{ marginBottom: 0 }}>
          <div className="form-row flex-start">
            <div className="form-group" style={{ flex: 1, paddingRight: '20px' }}>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="enable_outgoing"
                  checked={formData.enable_outgoing}
                  onChange={handleChange}
                />
                Enable Outgoing
              </label>
              <span className="help-text block">SMTP Settings for outgoing emails</span>
              
              {formData.enable_outgoing && (
                <div className="mt-lg">
                  <label className="checkbox-label mb-md block">
                    <input type="checkbox" name="use_tls" checked={formData.use_tls} onChange={handleChange} />
                    Use TLS
                  </label>
                  <label className="checkbox-label mb-lg block">
                    <input type="checkbox" name="use_ssl" checked={formData.use_ssl} onChange={handleChange} />
                    Use SSL
                  </label>
                  <div className="form-group mb-md">
                    <label>Outgoing Server</label>
                    <input type="text" name="outgoing_server" value={formData.outgoing_server} onChange={handleChange} style={{ width: '100%' }} />
                    <span className="help-text block mt-sm">e.g. smtp.gmail.com</span>
                  </div>
                  <div className="form-group">
                    <label>Port</label>
                    <input type="text" name="outgoing_port" value={formData.outgoing_port} onChange={handleChange} style={{ width: '100%' }} />
                    <span className="help-text block mt-sm">If non standard port (e.g. 587). If on Google Cloud, try port 2525.</span>
                  </div>
                </div>
              )}
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <div className="checkbox-stack mt-0">
                {formData.enable_outgoing && (
                  <>
                    <div className="mb-md">
                      <label className="checkbox-label">
                        <input type="checkbox" name="default_outgoing" checked={formData.default_outgoing} onChange={handleChange} />
                        Default Outgoing
                      </label>
                      <span className="help-text block mt-sm">Notifications and bulk mails will be sent from this outgoing server.</span>
                    </div>
                    <label className="checkbox-label mb-md block">
                      <input type="checkbox" name="always_use_sender_address" checked={formData.always_use_sender_address} onChange={handleChange} />
                      Always use this email address as sender address
                    </label>
                    <label className="checkbox-label mb-lg block">
                      <input type="checkbox" name="always_use_sender_name" checked={formData.always_use_sender_name} onChange={handleChange} />
                      Always use this name as sender name
                    </label>
                  </>
                )}

                <label className="checkbox-label mb-md block">
                  <input
                    type="checkbox"
                    name="send_unsubscribe_message"
                    checked={formData.send_unsubscribe_message}
                    onChange={handleChange}
                  />
                  Send unsubscribe message in email
                </label>
                
                <div className="mb-md">
                  <label className="checkbox-label block">
                    <input
                      type="checkbox"
                      name="track_email_status"
                      checked={formData.track_email_status}
                      onChange={handleChange}
                    />
                    Track Email Status
                  </label>
                  <span className="help-text block mt-sm">
                    Track if your email has been opened by the recipient.<br/>
                    Note: If you're sending to multiple recipients, even if 1 recipient reads the email, it'll be considered "Opened"
                  </span>
                </div>

                <label className="checkbox-label mb-md block">
                  <input
                    type="checkbox"
                    name="disable_smtp_server_auth"
                    checked={formData.disable_smtp_server_auth}
                    onChange={handleChange}
                  />
                  Disable SMTP server authentication
                </label>

                <div className="mt-md">
                  <label>Always BCC Address</label>
                  <input
                    type="text"
                    name="always_bcc_address"
                    value={formData.always_bcc_address}
                    onChange={handleChange}
                    style={{ width: '100%' }}
                  />
                  <span className="help-text block mt-sm">Use this, for example, if all sent emails should also be sent to an archive.</span>
                </div>
              </div>
            </div>
          </div>
            </div>
          </div>
        </div>

        {/* COLLAPSIBLE SECTIONS */}
        <div className="email-section-card">
          <div className="email-section-header">
            <span className="email-section-badge">06</span>
            <h3>Signature, Auto Reply &amp; Footer</h3>
          </div>
          <div className="email-section-body">
            <div className="collapsible-group">
          <div className="collapsible-section">
            <div className="collapsible-header" onClick={() => toggleSection('signature')}>
              <span className="collapsible-title">Signature</span>
              {expandedSections.signature ? <ChevronDown size={16} color="#6b7280" /> : <ChevronRight size={16} color="#6b7280" />}
            </div>
            {expandedSections.signature && (
              <div className="collapsible-content">
                <label className="checkbox-label mb-md block">
                  <input
                    type="checkbox"
                    name="add_signature"
                    checked={formData.add_signature}
                    onChange={handleChange}
                  />
                  Add Signature
                </label>
                {formData.add_signature && (
                  <div className="mb-md">
                    <label className="section-label block mb-sm text-sm text-gray-500">Signature</label>
                    <div className="editor-container">
                      <JoditEditor
                        ref={editor}
                        value={formData.signature}
                        config={{ ...joditConfig, placeholder: '' }}
                        tabIndex={1}
                        onBlur={newContent => setFormData(prev => ({ ...prev, signature: newContent }))}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="collapsible-section">
            <div className="collapsible-header" onClick={() => toggleSection('auto_reply')}>
              <span className="collapsible-title">Auto Reply</span>
              {expandedSections.auto_reply ? <ChevronDown size={16} color="#6b7280" /> : <ChevronRight size={16} color="#6b7280" />}
            </div>
            {expandedSections.auto_reply && (
              <div className="collapsible-content">
                <label className="checkbox-label mb-md block">
                  <input
                    type="checkbox"
                    name="enable_auto_reply"
                    checked={formData.enable_auto_reply}
                    onChange={handleChange}
                  />
                  Enable Auto Reply
                </label>
                {formData.enable_auto_reply && (
                  <div className="mb-md">
                    <label className="section-label block mb-sm text-sm text-gray-500">Auto Reply Message</label>
                    <div className="editor-container">
                      <JoditEditor
                        ref={editor}
                        value={formData.auto_reply}
                        config={{ ...joditConfig, placeholder: '' }}
                        tabIndex={1}
                        onBlur={newContent => setFormData(prev => ({ ...prev, auto_reply: newContent }))}
                      />
                    </div>
                    <span className="help-text block mt-sm">ProTip: Add Reference: {'{{ reference_doctype }} {{ reference_name }}'} to send document reference</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="collapsible-section">
            <div className="collapsible-header" onClick={() => toggleSection('footer')}>
              <span className="collapsible-title">Footer</span>
              {expandedSections.footer ? <ChevronDown size={16} color="#6b7280" /> : <ChevronRight size={16} color="#6b7280" />}
            </div>
            {expandedSections.footer && (
              <div className="collapsible-content">
                <div className="mb-md">
                  <label className="section-label block mb-sm text-sm text-gray-500">Footer Content</label>
                  <div className="editor-container">
                    <JoditEditor
                      ref={editor}
                      value={formData.footer}
                      config={joditConfig}
                      tabIndex={1}
                      onBlur={newContent => setFormData(prev => ({ ...prev, footer: newContent }))}
                    />
                  </div>
                </div>
                <div className="mt-lg">
                  <label className="section-label block mb-sm text-sm text-gray-500">Brand Logo</label>
                  <button className="attach-btn">Attach</button>
                </div>
              </div>
            )}
          </div>
        </div>
          </div>
        </div>
      </div>

      {showIncomingWarning && (
        <div className="modal-overlay">
          <div className="modal-content confirm-modal" style={{ maxWidth: '500px', background: '#fff', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Confirm</h3>
              <button onClick={() => { setShowIncomingWarning(false); setFormData(prev => ({ ...prev, enable_incoming: false })); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#6b7280' }}>&times;</button>
            </div>
            <div style={{ padding: '24px', color: '#4b5563', fontSize: '14px', lineHeight: '1.5' }}>
              Enabling auto reply on an incoming email account will send automated replies to all the synchronized emails. Do you wish to continue?
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '16px 24px', borderTop: '1px solid #e5e7eb', background: '#f9fafb' }}>
              <button
                onClick={() => { setShowIncomingWarning(false); setFormData(prev => ({ ...prev, enable_incoming: false })); }}
                style={{ padding: '6px 16px', border: '1px solid #d1d5db', background: '#fff', borderRadius: '4px', cursor: 'pointer', color: '#374151' }}
              >
                No
              </button>
              <button
                onClick={() => setShowIncomingWarning(false)}
                style={{ padding: '6px 16px', border: 'none', background: '#0f172a', color: '#fff', borderRadius: '4px', cursor: 'pointer' }}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Company Modal */}
      <CompanyCreateModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        onSubmit={handleCompanyCreated}
        isEditing={false}
      />
    </div>
  );
};

export default DetailEmailPage;
