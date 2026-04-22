import { useState, useMemo, useRef, useEffect } from "react";
import { API_BASE_URL } from "../../config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .fu-page {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    z-index: 1000;
    overflow-y: auto;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #f4f5f7;
    color: #1f272e;
    font-size: 14px;
  }

  .fu-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 28px;
    background: white;
    border-bottom: 1px solid #e2e6ea;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .fu-topbar-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .fu-menu-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #6c7680;
    font-size: 20px;
    padding: 6px;
    display: flex;
    align-items: center;
    border-radius: 6px;
  }

  .fu-menu-btn:hover { background: #f4f5f7; }

  .fu-title {
    font-size: 22px;
    font-weight: 700;
    color: #1f272e;
    margin: 0;
  }

  .fu-badge {
    background: #fff4e5;
    color: #c07500;
    font-size: 12px;
    font-weight: 500;
    padding: 4px 10px;
    border-radius: 4px;
    border: 1px solid #ffd580;
  }

  .fu-topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .fu-btn-ghost {
    background: white;
    border: 1px solid #e2e6ea;
    color: #4a5568;
    font-size: 14px;
    font-weight: 500;
    padding: 8px 18px;
    border-radius: 6px;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s;
  }

  .fu-btn-ghost:hover { background: #f4f5f7; }

  .fu-btn-dots {
    background: white;
    border: 1px solid #e2e6ea;
    color: #4a5568;
    font-size: 18px;
    padding: 6px 14px;
    border-radius: 6px;
    cursor: pointer;
    font-family: inherit;
  }

  .fu-btn-save {
    background: #171717;
    color: white;
    border: none;
    font-size: 14px;
    font-weight: 600;
    padding: 8px 24px;
    border-radius: 6px;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s;
  }

  .fu-btn-save:hover { background: #333; }
  .fu-btn-save:disabled { background: #a0aec0; cursor: not-allowed; }

  .fu-tabs {
    background: white;
    border-bottom: 1px solid #e2e6ea;
    padding: 0 28px;
    display: flex;
    position: sticky;
    top: 53px;
    z-index: 9;
  }

  .fu-tab {
    padding: 12px 20px;
    font-size: 14px;
    font-weight: 500;
    color: #6c7680;
    cursor: pointer;
    border: none;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    background: none;
    font-family: inherit;
    transition: color 0.15s, border-color 0.15s;
  }

  .fu-tab.active {
    color: #1f272e;
    border-bottom-color: #1f272e;
  }

  .fu-tab:hover:not(.active) { color: #1f272e; }

  .fu-body {
    padding: 24px 28px;
  }

  .fu-card {
    background: white;
    border: 1px solid #e2e6ea;
    border-radius: 10px;
    padding: 28px 32px;
  }

  .fu-enabled-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f2f4;
  }

  .fu-enabled-row input {
    width: 16px;
    height: 16px;
    accent-color: #1f272e;
    cursor: pointer;
  }

  .fu-enabled-row label {
    font-size: 15px;
    font-weight: 600;
    color: #1f272e;
    cursor: pointer;
  }

  .fu-section-title {
    font-size: 17px;
    font-weight: 700;
    color: #1f272e;
    margin: 0 0 24px 0;
    padding-bottom: 12px;
    border-bottom: 2px solid #eef2f4;
  }

  /* Clean grid layout - each row is properly separated */
  .fu-form-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-bottom: 24px;
  }

  .fu-form-row.double {
    grid-template-columns: repeat(2, 1fr);
  }

  .fu-form-row.single {
    grid-template-columns: 1fr;
  }

  .fu-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .fu-label {
    font-size: 13px;
    font-weight: 600;
    color: #5a6a7a;
    letter-spacing: 0.3px;
  }

  .fu-label.req::after {
    content: ' *';
    color: #e53e3e;
    font-weight: 700;
  }

  .fu-input, .fu-select {
    width: 100%;
    height: 44px;
    padding: 0 14px;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    font-size: 15px;
    font-family: inherit;
    color: #1f272e;
    background: white;
    box-sizing: border-box;
    transition: all 0.2s;
  }

  .fu-input:focus, .fu-select:focus {
    outline: none;
    border-color: #5b8cff;
    box-shadow: 0 0 0 3px rgba(91, 140, 255, 0.1);
  }

  .fu-input.err, .fu-select.err {
    border-color: #e53e3e;
    background: #fff5f5;
  }

  .fu-input::placeholder {
    color: #b0bec5;
    font-size: 14px;
  }

  .fu-err-msg {
    font-size: 12px;
    color: #e53e3e;
    margin-top: 4px;
    font-weight: 500;
  }

  .fu-check-field {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
  }

  .fu-check-field input {
    width: 18px;
    height: 18px;
    accent-color: #1f272e;
    cursor: pointer;
  }

  .fu-check-field label {
    font-size: 15px;
    color: #1f272e;
    font-weight: 500;
    cursor: pointer;
  }

  .fu-error {
    background: #fff5f5;
    border: 1px solid #fed7d7;
    color: #c53030;
    padding: 14px 18px;
    border-radius: 8px;
    font-size: 14px;
    margin-bottom: 20px;
    font-weight: 500;
  }

  .fu-placeholder {
    color: #a0aec0;
    text-align: center;
    padding: 60px;
    font-size: 15px;
  }

  /* Language Selector */
  .ls-wrap { position: relative; }
  .ls-box {
    width: 100%;
    height: 44px;
    padding: 0 32px 0 14px;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    font-size: 15px;
    font-family: inherit;
    color: #1f272e;
    background: white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236c7680' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") no-repeat right 12px center;
    box-sizing: border-box;
    cursor: pointer;
    appearance: none;
  }
  .ls-box:focus {
    outline: none;
    border-color: #5b8cff;
    box-shadow: 0 0 0 3px rgba(91, 140, 255, 0.1);
  }
  .ls-dropdown {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: white;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    box-shadow: 0 6px 20px rgba(0,0,0,0.12);
    z-index: 300;
    max-height: 280px;
    overflow-y: auto;
  }
  .ls-search {
    width: 100%;
    padding: 10px 12px;
    border: none;
    border-bottom: 1px solid #e2e6ea;
    font-size: 14px;
    font-family: inherit;
    box-sizing: border-box;
    outline: none;
  }
  .ls-opt {
    padding: 10px 14px;
    cursor: pointer;
    color: #1f272e;
    transition: background 0.1s;
    font-size: 14px;
  }
  .ls-opt:hover { background: #f4f5f7; }
  .ls-opt.sel { background: #eef2ff; color: #3b5bdb; font-weight: 600; }
  .ls-divider {
    border: none;
    border-top: 1px solid #e2e6ea;
    margin: 4px 0;
  }
  .ls-adv {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 10px 14px;
    background: none;
    border: none;
    font-size: 14px;
    font-family: inherit;
    color: #3b5bdb;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
  }
  .ls-adv:hover { background: #f4f5f7; }

  .ls-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
  }
  .ls-modal {
    background: white;
    border-radius: 12px;
    width: 90%;
    max-width: 560px;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 25px 50px rgba(0,0,0,0.25);
    animation: fadeUp 0.2s ease;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .ls-modal-hdr {
    padding: 18px 24px;
    border-bottom: 1px solid #e2e6ea;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .ls-modal-hdr h3 {
    font-size: 18px;
    font-weight: 700;
    margin: 0;
    color: #1f272e;
  }
  .ls-modal-close {
    background: none;
    border: none;
    font-size: 24px;
    color: #6c7680;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 6px;
  }
  .ls-modal-close:hover { background: #f4f5f7; }
  .ls-modal-search {
    padding: 16px 24px;
    border-bottom: 1px solid #f0f2f4;
  }
  .ls-modal-search label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: #6c7680;
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }
  .ls-modal-search .hint {
    font-size: 12px;
    color: #a0aec0;
    margin-top: 6px;
  }
  .ls-modal-search input {
    width: 100%;
    padding: 10px 12px;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    font-size: 15px;
    font-family: inherit;
    outline: none;
  }
  .ls-modal-search input:focus { border-color: #5b8cff; }
  .ls-modal-list {
    flex: 1;
    overflow-y: auto;
  }
  .ls-modal-opt {
    padding: 12px 24px;
    cursor: pointer;
    border-bottom: 1px solid #f8f9fa;
    font-size: 15px;
    color: #1f272e;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .ls-modal-opt:hover { background: #f4f5f7; }
  .ls-modal-opt.sel { background: #eef2ff; color: #3b5bdb; font-weight: 600; }
  .ls-modal-ftr {
    padding: 16px 24px;
    border-top: 1px solid #e2e6ea;
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }

  @media (max-width: 860px) {
    .fu-form-row {
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }
    .fu-body { padding: 20px; }
    .fu-card { padding: 20px; }
  }

  @media (max-width: 560px) {
    .fu-form-row {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    .fu-topbar { flex-direction: column; gap: 12px; align-items: flex-start; }
    .fu-topbar-right { width: 100%; justify-content: flex-end; }
    .fu-tabs { padding: 0 16px; overflow-x: auto; }
    .fu-body { padding: 16px; }
    .fu-card { padding: 16px; }
  }
`;

const ALL_LANGUAGES = [
  { code: "en", name: "English" }, { code: "en-US", name: "English (United States)" },
  { code: "en-GB", name: "English (United Kingdom)" }, { code: "af", name: "Afrikaans" },
  { code: "am", name: "Amharic" }, { code: "ar", name: "Arabic" },
  { code: "bg", name: "Bulgarian" }, { code: "bn", name: "Bengali" },
  { code: "bs", name: "Bosnian" }, { code: "ca", name: "Catalan" },
  { code: "cs", name: "Czech" }, { code: "da", name: "Danish" },
  { code: "de", name: "German" }, { code: "el", name: "Greek" },
  { code: "eo", name: "Esperanto" }, { code: "es", name: "Spanish" },
  { code: "es-AR", name: "Spanish (Argentina)" }, { code: "es-MX", name: "Spanish (Mexico)" },
  { code: "et", name: "Estonian" }, { code: "fa", name: "Persian" },
  { code: "fi", name: "Finnish" }, { code: "fil", name: "Filipino" },
  { code: "fr", name: "French" }, { code: "fr-CA", name: "French (Canada)" },
  { code: "gu", name: "Gujarati" }, { code: "he", name: "Hebrew" },
  { code: "hi", name: "Hindi" }, { code: "hr", name: "Croatian" },
  { code: "hu", name: "Hungarian" }, { code: "id", name: "Indonesian" },
  { code: "it", name: "Italian" }, { code: "ja", name: "Japanese" },
  { code: "kn", name: "Kannada" }, { code: "ko", name: "Korean" },
  { code: "lt", name: "Lithuanian" }, { code: "lv", name: "Latvian" },
  { code: "ml", name: "Malayalam" }, { code: "mr", name: "Marathi" },
  { code: "ms", name: "Malay" }, { code: "my", name: "Burmese" },
  { code: "nl", name: "Dutch" }, { code: "no", name: "Norwegian" },
  { code: "pl", name: "Polish" }, { code: "pt", name: "Portuguese" },
  { code: "pt-BR", name: "Portuguese (Brazil)" }, { code: "ro", name: "Romanian" },
  { code: "ru", name: "Russian" }, { code: "si", name: "Sinhala" },
  { code: "sk", name: "Slovak" }, { code: "sl", name: "Slovene" },
  { code: "sq", name: "Albanian" }, { code: "sr", name: "Serbian" },
  { code: "sv", name: "Swedish" }, { code: "sw", name: "Swahili" },
  { code: "ta", name: "Tamil" }, { code: "te", name: "Telugu" },
  { code: "th", name: "Thai" }, { code: "tr", name: "Turkish" },
  { code: "uk", name: "Ukrainian" }, { code: "ur", name: "Urdu" },
  { code: "uz", name: "Uzbek" }, { code: "vi", name: "Vietnamese" },
  { code: "zh", name: "Chinese (Simplified)" }, { code: "zh-TW", name: "Chinese (Traditional)" },
];

function LanguageSelector({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const quickList = useMemo(() => {
    if (!search.trim()) return ALL_LANGUAGES.slice(0, 8);
    const t = search.toLowerCase();
    return ALL_LANGUAGES.filter(l => l.name.toLowerCase().includes(t) || l.code.toLowerCase().includes(t));
  }, [search]);

  const modalList = useMemo(() => {
    if (!modalSearch.trim()) return ALL_LANGUAGES;
    const t = modalSearch.toLowerCase();
    return ALL_LANGUAGES.filter(l => l.name.toLowerCase().includes(t) || l.code.toLowerCase().includes(t));
  }, [modalSearch]);

  const pick = (name) => { onChange(name); setOpen(false); setSearch(""); };

  return (
    <div className="ls-wrap" ref={ref}>
      <select
        className="ls-box"
        value={value}
        onChange={() => {}}
        onMouseDown={(e) => { e.preventDefault(); setOpen(o => !o); }}
      >
        <option value={value}>{value || "Select Language"}</option>
      </select>

      {open && (
        <div className="ls-dropdown">
          <input className="ls-search" placeholder="Search..." value={search} autoFocus onChange={e => setSearch(e.target.value)} />
          {quickList.map(l => (
            <div key={l.code} className={`ls-opt ${value === l.name ? "sel" : ""}`} onMouseDown={() => pick(l.name)}>
              {l.name}
            </div>
          ))}
          <hr className="ls-divider" />
          <button className="ls-adv" onMouseDown={(e) => { e.stopPropagation(); setOpen(false); setModalOpen(true); setModalSearch(""); }}>
            🔍 Advanced Search
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="ls-overlay" onClick={() => setModalOpen(false)}>
          <div className="ls-modal" onClick={e => e.stopPropagation()}>
            <div className="ls-modal-hdr">
              <h3>Select Language</h3>
              <button className="ls-modal-close" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <div className="ls-modal-search">
              <label>Search Languages</label>
              <input autoFocus placeholder="Type language name or code..." value={modalSearch} onChange={e => setModalSearch(e.target.value)} />
              <div className="hint">You can use wildcard % for partial matching</div>
            </div>
            <div className="ls-modal-list">
              {modalList.length === 0
                ? <div style={{ padding: "32px", textAlign: "center", color: "#a0aec0" }}>No languages found</div>
                : modalList.map(l => (
                  <div key={l.code} className={`ls-modal-opt ${value === l.name ? "sel" : ""}`} onClick={() => { onChange(l.name); setModalOpen(false); }}>
                    <span>{l.name}</span>
                    <span style={{ fontSize: 12, color: "#a0aec0", fontFamily: "monospace" }}>{l.code}</span>
                  </div>
                ))
              }
            </div>
            <div className="ls-modal-ftr">
              <button className="fu-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="fu-btn-save" onClick={() => setModalOpen(false)}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreateUserModal({ isOpen, onClose, onSubmit, isEditing, initialData }) {
  const tabs = ["User Details", "Roles & Permissions", "More Information", "Settings"];
  const [activeTab, setActiveTab] = useState("User Details");

  const [formData, setFormData] = useState(initialData || {
    enabled: true,
    email: "",
    mobile: "",
    language: "English",
    firstName: "",
    lastName: "",
    middleName: "",
    timezone: "Asia/Kolkata",
    role: "user",
    employee_type: "Full-time",
    designation: "",
    password: "",
    confirmPassword: "",
    sendWelcomeEmail: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.email?.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = "Enter a valid email";
    if (!formData.firstName?.trim()) errs.firstName = "First name is required";
    if (!formData.lastName?.trim()) errs.lastName = "Last name is required";
    if (!formData.mobile?.trim()) errs.mobile = "Mobile number is required";
    if (!formData.employee_type) errs.employee_type = "Employee type is required";
    if (!isEditing) {
      if (!formData.password?.trim()) errs.password = "Password is required";
      else if (formData.password.length < 6) errs.password = "Minimum 6 characters";
      if (formData.password !== formData.confirmPassword) errs.confirmPassword = "Passwords do not match";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    if (!validate()) { setLoading(false); return; }

    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    if (!token) { setError("Not logged in. Please login again."); setLoading(false); return; }

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        middleName: formData.middleName || null,
        mobile: formData.mobile,
        language: formData.language || "English",
        timezone: formData.timezone || "Asia/Kolkata",
        role: formData.role || "user",
        designation: formData.designation || null,
        employee_type: formData.employee_type,
      };

      Object.keys(payload).forEach(k => {
        if (payload[k] === null || payload[k] === "") delete payload[k];
      });

      const url = isEditing && initialData?.id
        ? `${API_BASE_URL}/api/users/${initialData.id}`
        : `${API_BASE_URL}/api/create-user`;

      const res = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        if (Array.isArray(errData.detail)) {
          const msgs = errData.detail.map(e => {
            const field = e.loc?.slice(-1)[0] || "field";
            return `${field}: ${e.msg}`;
          }).join(", ");
          throw new Error(msgs);
        }
        throw new Error(errData.detail || "Failed to save user");
      }

      const saved = await res.json();
      onSubmit(saved);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{css}</style>
      <div className="fu-page">

        <div className="fu-topbar">
          <div className="fu-topbar-left">
            <button className="fu-menu-btn" onClick={onClose}>☰</button>
            <h1 className="fu-title">{isEditing ? "Edit User" : "New User"}</h1>
            <span className="fu-badge">Not Saved</span>
          </div>
          <div className="fu-topbar-right">
            <button className="fu-btn-ghost">Create User Email</button>
            <button className="fu-btn-ghost">Impersonate</button>
            <button className="fu-btn-dots">···</button>
            <button className="fu-btn-save" onClick={handleSubmit} disabled={loading}>
              {loading ? (isEditing ? "Updating..." : "Saving...") : "Save"}
            </button>
          </div>
        </div>

        <div className="fu-tabs">
          {tabs.map(t => (
            <button key={t} className={`fu-tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>
              {t}
            </button>
          ))}
        </div>

        <div className="fu-body">
          {error && <div className="fu-error"><strong>Error:</strong> {error}</div>}

          {activeTab === "User Details" ? (
            <div className="fu-card">

              <div className="fu-enabled-row">
                <input type="checkbox" id="fu-enabled" name="enabled" checked={formData.enabled} onChange={handleChange} />
                <label htmlFor="fu-enabled">Enabled</label>
              </div>

              <div className="fu-section-title">Basic Information</div>

              {/* Row 1: Email, Mobile, Language */}
              <div className="fu-form-row">
                <div className="fu-field">
                  <label className="fu-label req">Email Address</label>
                  <input className={`fu-input ${fieldErrors.email ? "err" : ""}`} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="user@company.com" />
                  {fieldErrors.email && <div className="fu-err-msg">{fieldErrors.email}</div>}
                </div>
                <div className="fu-field">
                  <label className="fu-label req">Mobile Number</label>
                  <input className={`fu-input ${fieldErrors.mobile ? "err" : ""}`} type="text" name="mobile" value={formData.mobile} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
                  {fieldErrors.mobile && <div className="fu-err-msg">{fieldErrors.mobile}</div>}
                </div>
                <div className="fu-field">
                  <label className="fu-label">Language</label>
                  <LanguageSelector value={formData.language} onChange={val => setFormData(p => ({ ...p, language: val }))} />
                </div>
              </div>

              {/* Row 2: First Name, Middle Name, Last Name */}
              <div className="fu-form-row">
                <div className="fu-field">
                  <label className="fu-label req">First Name</label>
                  <input className={`fu-input ${fieldErrors.firstName ? "err" : ""}`} type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="John" />
                  {fieldErrors.firstName && <div className="fu-err-msg">{fieldErrors.firstName}</div>}
                </div>
                <div className="fu-field">
                  <label className="fu-label">Middle Name</label>
                  <input className="fu-input" type="text" name="middleName" value={formData.middleName} onChange={handleChange} placeholder="Optional" />
                </div>
                <div className="fu-field">
                  <label className="fu-label req">Last Name</label>
                  <input className={`fu-input ${fieldErrors.lastName ? "err" : ""}`} type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Doe" />
                  {fieldErrors.lastName && <div className="fu-err-msg">{fieldErrors.lastName}</div>}
                </div>
              </div>

              {/* Row 3: Time Zone, Role, Employee Type */}
              <div className="fu-form-row">
                <div className="fu-field">
                  <label className="fu-label">Time Zone</label>
                  <select className="fu-select" name="timezone" value={formData.timezone} onChange={handleChange}>
                    <option value="Asia/Kolkata">Asia/Kolkata (IST) +5:30</option>
                    <option value="America/New_York">America/New_York (EST) -5:00</option>
                    <option value="America/Los_Angeles">America/Los_Angeles (PST) -8:00</option>
                    <option value="Europe/London">Europe/London (GMT) +0:00</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST) +4:00</option>
                    <option value="Asia/Singapore">Asia/Singapore (SGT) +8:00</option>
                  </select>
                </div>
                <div className="fu-field">
                  <label className="fu-label">Role</label>
                  <select className="fu-select" name="role" value={formData.role} onChange={handleChange}>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="manager">Manager</option>
                  </select>
                </div>
                <div className="fu-field">
                  <label className="fu-label req">Employee Type</label>
                  <select className={`fu-select ${fieldErrors.employee_type ? "err" : ""}`} name="employee_type" value={formData.employee_type} onChange={handleChange}>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Intern">Intern</option>
                    <option value="Freelancer">Freelancer</option>
                  </select>
                  {fieldErrors.employee_type && <div className="fu-err-msg">{fieldErrors.employee_type}</div>}
                </div>
              </div>

              {/* Row 4: Designation (only on create) */}
              {!isEditing && (
                <div className="fu-form-row">
                  <div className="fu-field">
                    <label className="fu-label">Designation</label>
                    <input className="fu-input" type="text" name="designation" value={formData.designation} onChange={handleChange} placeholder="e.g., Sales Manager, Software Engineer" />
                  </div>
                </div>
              )}

              {/* Row 5: Password fields (only on create) */}
              {!isEditing && (
                <div className="fu-form-row">
                  <div className="fu-field">
                    <label className="fu-label req">Password</label>
                    <input className={`fu-input ${fieldErrors.password ? "err" : ""}`} type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Minimum 6 characters" />
                    {fieldErrors.password && <div className="fu-err-msg">{fieldErrors.password}</div>}
                  </div>
                  <div className="fu-field">
                    <label className="fu-label req">Confirm Password</label>
                    <input className={`fu-input ${fieldErrors.confirmPassword ? "err" : ""}`} type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Re-enter password" />
                    {fieldErrors.confirmPassword && <div className="fu-err-msg">{fieldErrors.confirmPassword}</div>}
                  </div>
                </div>
              )}

              {/* Send Welcome Email */}
              <div className="fu-check-field">
                <input type="checkbox" id="fu-swe" name="sendWelcomeEmail" checked={formData.sendWelcomeEmail} onChange={handleChange} />
                <label htmlFor="fu-swe">Send Welcome Email</label>
              </div>

            </div>
          ) : (
            <div className="fu-card fu-placeholder">{activeTab} — Coming Soon</div>
          )}
        </div>
      </div>
    </>
  );
}