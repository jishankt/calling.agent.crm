
import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MoreVertical, Settings } from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .fu-page {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    z-index: 3000;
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
    transition: background 0.15s;
  }

  .fu-btn-dots:hover { background: #f4f5f7; }

  /* Three dots More options dropdown */
  .fu-more-dropdown-menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    background: white;
    border: 1px solid #e2e6ea;
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    z-index: 100;
    min-width: 160px;
    padding: 6px 0;
  }

  .fu-more-dropdown-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    font-size: 13.5px;
    font-weight: 500;
    color: #1f272e;
    cursor: pointer;
    transition: background 0.12s;
  }

  .fu-more-dropdown-item:hover {
    background: #f4f5f7;
    color: #000;
  }

  .fu-fields-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-bottom: 24px;
  }

  @media (max-width: 900px) {
    .fu-fields-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 600px) {
    .fu-fields-grid {
      grid-template-columns: 1fr;
    }
  }

  .fu-field-wrapper {
    display: flex;
    flex-direction: column;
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

  /* Selector Styles (Language, Timezone, Country) */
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
        onChange={() => { }}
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
              <button className="ls-modal-close" onClick={() => setModalOpen(false)}>—</button>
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

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

// Complete list of all timezones
const ALL_TIMEZONES = [
  { value: "UTC-12:00", label: "UTC-12:00 (Baker Island Time)", offset: -12 },
  { value: "UTC-11:00", label: "UTC-11:00 (American Samoa Time)", offset: -11 },
  { value: "UTC-10:00", label: "UTC-10:00 (Hawaii-Aleutian Time)", offset: -10 },
  { value: "UTC-09:30", label: "UTC-09:30 (Marquesas Time)", offset: -9.5 },
  { value: "UTC-09:00", label: "UTC-09:00 (Alaska Time)", offset: -9 },
  { value: "UTC-08:00", label: "UTC-08:00 (Pacific Time)", offset: -8 },
  { value: "UTC-07:00", label: "UTC-07:00 (Mountain Time)", offset: -7 },
  { value: "UTC-06:00", label: "UTC-06:00 (Central Time)", offset: -6 },
  { value: "UTC-05:00", label: "UTC-05:00 (Eastern Time)", offset: -5 },
  { value: "UTC-04:00", label: "UTC-04:00 (Atlantic Time)", offset: -4 },
  { value: "UTC-03:30", label: "UTC-03:30 (Newfoundland Time)", offset: -3.5 },
  { value: "UTC-03:00", label: "UTC-03:00 (Brasilia Time)", offset: -3 },
  { value: "UTC-02:00", label: "UTC-02:00 (South Georgia Time)", offset: -2 },
  { value: "UTC-01:00", label: "UTC-01:00 (Cape Verde Time)", offset: -1 },
  { value: "UTC+00:00", label: "UTC+00:00 (Greenwich Mean Time)", offset: 0 },
  { value: "UTC+01:00", label: "UTC+01:00 (Central European Time)", offset: 1 },
  { value: "UTC+02:00", label: "UTC+02:00 (Eastern European Time)", offset: 2 },
  { value: "UTC+03:00", label: "UTC+03:00 (Moscow Time)", offset: 3 },
  { value: "UTC+03:30", label: "UTC+03:30 (Iran Time)", offset: 3.5 },
  { value: "UTC+04:00", label: "UTC+04:00 (Gulf Standard Time)", offset: 4 },
  { value: "UTC+04:30", label: "UTC+04:30 (Afghanistan Time)", offset: 4.5 },
  { value: "UTC+05:00", label: "UTC+05:00 (Pakistan Time)", offset: 5 },
  { value: "UTC+05:30", label: "UTC+05:30 (Indian Standard Time)", offset: 5.5 },
  { value: "UTC+05:45", label: "UTC+05:45 (Nepal Time)", offset: 5.75 },
  { value: "UTC+06:00", label: "UTC+06:00 (Bangladesh Time)", offset: 6 },
  { value: "UTC+06:30", label: "UTC+06:30 (Cocos Islands Time)", offset: 6.5 },
  { value: "UTC+07:00", label: "UTC+07:00 (Indochina Time)", offset: 7 },
  { value: "UTC+08:00", label: "UTC+08:00 (Singapore Time)", offset: 8 },
  { value: "UTC+08:45", label: "UTC+08:45 (Eucla Time)", offset: 8.75 },
  { value: "UTC+09:00", label: "UTC+09:00 (Japan Standard Time)", offset: 9 },
  { value: "UTC+09:30", label: "UTC+09:30 (Australian Central Time)", offset: 9.5 },
  { value: "UTC+10:00", label: "UTC+10:00 (Australian Eastern Time)", offset: 10 },
  { value: "UTC+10:30", label: "UTC+10:30 (Lord Howe Time)", offset: 10.5 },
  { value: "UTC+11:00", label: "UTC+11:00 (Solomon Islands Time)", offset: 11 },
  { value: "UTC+12:00", label: "UTC+12:00 (New Zealand Time)", offset: 12 },
  { value: "UTC+12:45", label: "UTC+12:45 (Chatham Islands Time)", offset: 12.75 },
  { value: "UTC+13:00", label: "UTC+13:00 (Tonga Time)", offset: 13 },
  { value: "UTC+14:00", label: "UTC+14:00 (Line Islands Time)", offset: 14 }
];

// Popular timezone presets
const POPULAR_TIMEZONES = [
  "UTC-08:00", "UTC-05:00", "UTC+00:00", "UTC+01:00", "UTC+02:00",
  "UTC+03:00", "UTC+04:00", "UTC+05:30", "UTC+08:00", "UTC+09:00"
];

function TimezoneSelector({ value, onChange }) {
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
    if (!search.trim()) {
      // Show popular timezones first when no search
      const popular = POPULAR_TIMEZONES.map(tzVal => ALL_TIMEZONES.find(tz => tz.value === tzVal)).filter(Boolean);
      const others = ALL_TIMEZONES.filter(tz => !POPULAR_TIMEZONES.includes(tz.value));
      return [...popular, ...others].slice(0, 10);
    }
    const t = search.toLowerCase();
    return ALL_TIMEZONES.filter(tz =>
      tz.label.toLowerCase().includes(t) ||
      tz.value.toLowerCase().includes(t)
    ).slice(0, 10);
  }, [search]);

  const modalList = useMemo(() => {
    if (!modalSearch.trim()) return ALL_TIMEZONES;
    const t = modalSearch.toLowerCase();
    return ALL_TIMEZONES.filter(tz =>
      tz.label.toLowerCase().includes(t) ||
      tz.value.toLowerCase().includes(t)
    );
  }, [modalSearch]);

  const pick = (tzValue) => { onChange(tzValue); setOpen(false); setSearch(""); };

  const getDisplayLabel = () => {
    const selected = ALL_TIMEZONES.find(tz => tz.value === value);
    if (selected) return selected.label;
    return value || "Select Timezone";
  };

  return (
    <div className="ls-wrap" ref={ref}>
      <select
        className="ls-box"
        value={value}
        onChange={() => { }}
        onMouseDown={(e) => { e.preventDefault(); setOpen(o => !o); }}
      >
        <option value={value}>{getDisplayLabel()}</option>
      </select>

      {open && (
        <div className="ls-dropdown">
          <input
            className="ls-search"
            placeholder="Search timezone..."
            value={search}
            autoFocus
            onChange={e => setSearch(e.target.value)}
          />
          {quickList.map(tz => (
            <div
              key={tz.value}
              className={`ls-opt ${value === tz.value ? "sel" : ""}`}
              onMouseDown={() => pick(tz.value)}
            >
              {tz.label}
            </div>
          ))}
          <hr className="ls-divider" />
          <button
            className="ls-adv"
            onMouseDown={(e) => { e.stopPropagation(); setOpen(false); setModalOpen(true); setModalSearch(""); }}
          >
            ?? Browse All Timezones
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="ls-overlay" onClick={() => setModalOpen(false)}>
          <div className="ls-modal" onClick={e => e.stopPropagation()}>
            <div className="ls-modal-hdr">
              <h3>Select Timezone</h3>
              <button className="ls-modal-close" onClick={() => setModalOpen(false)}>—</button>
            </div>
            <div className="ls-modal-search">
              <label>Search Timezones</label>
              <input
                autoFocus
                placeholder="Type timezone name or UTC offset..."
                value={modalSearch}
                onChange={e => setModalSearch(e.target.value)}
              />
              <div className="hint">Example: "Eastern", "UTC+05:30", "India"</div>
            </div>
            <div className="ls-modal-list">
              {modalList.length === 0
                ? <div style={{ padding: "32px", textAlign: "center", color: "#a0aec0" }}>No timezones found</div>
                : modalList.map(tz => (
                  <div
                    key={tz.value}
                    className={`ls-modal-opt ${value === tz.value ? "sel" : ""}`}
                    onClick={() => { onChange(tz.value); setModalOpen(false); }}
                  >
                    <span>{tz.label}</span>
                    <span style={{ fontSize: 12, color: "#a0aec0", fontFamily: "monospace" }}>{tz.value}</span>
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

// Popular countries (shown first)
const POPULAR_COUNTRIES = [
  "India", "United States", "United Kingdom", "United Arab Emirates",
  "Australia", "Canada", "Singapore", "Germany", "France", "Saudi Arabia"
];

function CountrySelector({ value, onChange, countries = [], loading = false }) {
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

  const getCountryName = (country) => {
    return country.country_name || country.name;
  };

  const getDialCode = (country) => {
    return country.phone_code || country.dial_code || "";
  };

  const quickList = useMemo(() => {
    if (!search.trim()) {
      // Show popular countries first when no search
      const popular = POPULAR_COUNTRIES.map(countryName =>
        countries.find(c => getCountryName(c) === countryName)
      ).filter(Boolean);

      // Add other countries that are not in popular list
      const others = countries.filter(c => !POPULAR_COUNTRIES.includes(getCountryName(c)));
      return [...popular, ...others].slice(0, 10);
    }
    const t = search.toLowerCase();
    return countries.filter(c =>
      getCountryName(c).toLowerCase().includes(t) ||
      getDialCode(c).toLowerCase().includes(t)
    ).slice(0, 10);
  }, [search, countries]);

  const modalList = useMemo(() => {
    if (!modalSearch.trim()) return countries;
    const t = modalSearch.toLowerCase();
    return countries.filter(c =>
      getCountryName(c).toLowerCase().includes(t) ||
      getDialCode(c).toLowerCase().includes(t)
    );
  }, [modalSearch, countries]);

  const pick = (country) => {
    onChange(getCountryName(country));
    setOpen(false);
    setSearch("");
  };

  const getDisplayValue = () => {
    if (!value) return "Select Country";
    const selected = countries.find(c => getCountryName(c) === value);
    if (selected) {
      const dialCode = getDialCode(selected);
      return `${getCountryName(selected)} ${dialCode ? `(${dialCode})` : ""}`;
    }
    return value;
  };

  if (loading) {
    return (
      <div className="ls-wrap">
        <div className="ls-box" style={{ background: "#f4f5f7", cursor: "wait" }}>
          Loading countries...
        </div>
      </div>
    );
  }

  return (
    <div className="ls-wrap" ref={ref}>
      <select
        className="ls-box"
        value={value}
        onChange={() => { }}
        onMouseDown={(e) => { e.preventDefault(); setOpen(o => !o); }}
      >
        <option value={value}>{getDisplayValue()}</option>
      </select>

      {open && (
        <div className="ls-dropdown">
          <input
            className="ls-search"
            placeholder="Search country..."
            value={search}
            autoFocus
            onChange={e => setSearch(e.target.value)}
          />
          {quickList.map(country => {
            const countryName = getCountryName(country);
            const dialCode = getDialCode(country);
            return (
              <div
                key={country.id || countryName}
                className={`ls-opt ${value === countryName ? "sel" : ""}`}
                onMouseDown={() => pick(country)}
              >
                {countryName} {dialCode ? `(${dialCode})` : ""}
              </div>
            );
          })}
          <hr className="ls-divider" />
          <button
            className="ls-adv"
            onMouseDown={(e) => { e.stopPropagation(); setOpen(false); setModalOpen(true); setModalSearch(""); }}
          >
            ?? Browse All Countries
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="ls-overlay" onClick={() => setModalOpen(false)}>
          <div className="ls-modal" onClick={e => e.stopPropagation()}>
            <div className="ls-modal-hdr">
              <h3>Select Country</h3>
              <button className="ls-modal-close" onClick={() => setModalOpen(false)}>—</button>
            </div>
            <div className="ls-modal-search">
              <label>Search Countries</label>
              <input
                autoFocus
                placeholder="Type country name or dial code..."
                value={modalSearch}
                onChange={e => setModalSearch(e.target.value)}
              />
              <div className="hint">Example: "India", "+91", "United"</div>
            </div>
            <div className="ls-modal-list">
              {modalList.length === 0
                ? <div style={{ padding: "32px", textAlign: "center", color: "#a0aec0" }}>No countries found</div>
                : modalList.map(country => {
                  const countryName = getCountryName(country);
                  const dialCode = getDialCode(country);
                  return (
                    <div
                      key={country.id || countryName}
                      className={`ls-modal-opt ${value === countryName ? "sel" : ""}`}
                      onClick={() => { onChange(countryName); setModalOpen(false); }}
                    >
                      <span>{countryName}</span>
                      <span style={{ fontSize: 12, color: "#a0aec0", fontFamily: "monospace" }}>{dialCode}</span>
                    </div>
                  );
                })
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

export default function CreateUserModal({ isOpen, onClose, close, onSubmit, isEditing, initialData }) {
  const navigate = useNavigate();
  const location = useLocation();
  const finalClose = onClose || close;
  const tabs = ['User Details', "Roles & Permissions", "More Information", "Settings"];
  const [activeTab, setActiveTab] = useState('User Details');

  // Country options from API
  const [countryOptions, setCountryOptions] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(false);

  const [formData, setFormData] = useState(initialData || {
    enabled: true,
    email: "",
    mobile: "",
    language: "English",
    firstName: "",
    lastName: "",
    middleName: "",
    timezone: "UTC+05:30",
    role: "",
    roles: [],
    employee_type: "Full-time",
    designation: "",
    password: "",
    confirmPassword: "",
    country: "",
    region: "",
    location: "",
    sendWelcomeEmail: true,
    custom_fields: {}
  });

  const [availableRoles, setAvailableRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState(() => {
    if (Array.isArray(initialData?.roles) && initialData.roles.length > 0) return initialData.roles;
    if (initialData?.role) return [initialData.role];
    return [];
  });

  useEffect(() => {
    let cancelled = false;
    const loadRoles = async () => {
      setRolesLoading(true);
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      if (!token) {
        setRolesLoading(false);
        return;
      }
      try {
        let fetchedNames = [];
        const rmRes = await fetch(`${API_BASE_URL}/role-master/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (rmRes.ok) {
          const rmData = await rmRes.json();
          if (Array.isArray(rmData)) {
            fetchedNames = rmData.map(r => (typeof r === "string" ? r : r?.role_name || r?.name)).filter(Boolean);
          }
        }

        // Also query role-permissions for all configured tenant roles
        try {
          const rpRes = await fetch(`${API_BASE_URL}/role-permissions/`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (rpRes.ok) {
            const rpData = await rpRes.json();
            if (Array.isArray(rpData?.all_roles)) {
              fetchedNames = [...fetchedNames, ...rpData.all_roles];
            }
          }
        } catch (rpErr) {
          // silently fall back
        }

        if (fetchedNames.length === 0) {
          const legacyRes = await fetch(`${API_BASE_URL}/roles/`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (legacyRes.ok) {
            const legacyData = await legacyRes.json();
            if (Array.isArray(legacyData)) {
              fetchedNames = legacyData.map(r => (typeof r === "string" ? r : r?.role_name || r?.name)).filter(Boolean);
            }
          }
        }
        if (cancelled) return;
        const merged = Array.from(new Set([
          ...fetchedNames,
          ...(Array.isArray(initialData?.roles) ? initialData.roles : []),
          ...(initialData?.role ? [initialData.role] : []),
        ].filter(Boolean)));
        setAvailableRoles(merged);

        if (!formData.role && merged.length > 0) {
          const defaultRole = merged.find(r => r.toLowerCase() === "user") || merged[0];
          setFormData(prev => ({
            ...prev,
            role: prev.role || defaultRole,
            roles: prev.roles?.length > 0 ? prev.roles : [defaultRole],
          }));
          setSelectedRoles(prev => (prev.length > 0 ? prev : [defaultRole]));
        }
      } catch (err) {
        console.error("Error fetching roles in CreateUserModal:", err);
      } finally {
        if (!cancelled) setRolesLoading(false);
      }
    };
    loadRoles();
    return () => { cancelled = true; };
  }, [isOpen]);

  useEffect(() => {
    if (initialData) {
      const initRoles = Array.isArray(initialData.roles) && initialData.roles.length > 0
        ? initialData.roles
        : (initialData.role ? [initialData.role] : []);
      setFormData(prev => ({
        ...prev,
        ...initialData,
        roles: initRoles,
        enabled: initialData.is_active !== undefined ? initialData.is_active : (initialData.enabled !== undefined ? initialData.enabled : true),
        custom_fields: initialData.custom_fields || {}
      }));
      setSelectedRoles(initRoles);
    }
  }, [initialData]);

  // Customization
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('user-form') || document.querySelector('.fu-page') || document.body;
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      if (discovered && discovered.length > 0) {
        setDiscoveredSections(discovered);
      }
    }
    setShowCustomizeModal(true);
  };

  const userCustom = useDocTypeCustomization("User", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData?.custom_fields
  });

  const {
    getFieldProperty = (fn, def = {}) => ({ ...def }),
    isFieldHidden = () => false,
    isFieldRequired = () => false,
    isFieldReadOnly = () => false,
    getFieldOrder = (fn, def = 0) => def,
    isSectionHidden = () => false,
    getSectionProperty = (sec, def = {}) => ({ ...def }),
    getCustomSections = () => [],
    getSectionCustomFields = () => [],
    sections: customSectionsList = []
  } = userCustom || {};

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Fetch countries from API
  const fetchCountries = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const response = await fetch(`${API_BASE_URL}/countries`, { headers });

      if (response.ok) {
        const data = await response.json();
        // Handle both array formats
        const countries = Array.isArray(data) ? data : (data.countries || []);
        setCountryOptions(countries);
      } else {
        console.error("Failed to fetch countries");
        // Fallback to static list
        const fallbackCountries = [
          { id: 1, country_name: "India", phone_code: "+91" },
          { id: 2, country_name: "United States", phone_code: "+1" },
          { id: 3, country_name: "United Arab Emirates", phone_code: "+971" },
          { id: 4, country_name: "United Kingdom", phone_code: "+44" },
          { id: 5, country_name: "Australia", phone_code: "+61" },
          { id: 6, country_name: "Canada", phone_code: "+1" },
          { id: 7, country_name: "Singapore", phone_code: "+65" },
          { id: 8, country_name: "Germany", phone_code: "+49" },
          { id: 9, country_name: "France", phone_code: "+33" },
          { id: 10, country_name: "Italy", phone_code: "+39" },
          { id: 11, country_name: "Saudi Arabia", phone_code: "+966" },
          { id: 12, country_name: "Qatar", phone_code: "+974" },
          { id: 13, country_name: "Oman", phone_code: "+968" },
          { id: 14, country_name: "Kuwait", phone_code: "+965" },
          { id: 15, country_name: "Bahrain", phone_code: "+973" },
          { id: 16, country_name: "Sri Lanka", phone_code: "+94" },
          { id: 17, country_name: "Pakistan", phone_code: "+92" },
          { id: 18, country_name: "Bangladesh", phone_code: "+880" },
          { id: 19, country_name: "Nepal", phone_code: "+977" },
          { id: 20, country_name: "Maldives", phone_code: "+960" }
        ];
        setCountryOptions(fallbackCountries);
      }
    } catch (err) {
      console.error("Error fetching countries:", err);
      // Fallback countries
      setCountryOptions([
        { id: 1, country_name: "India", phone_code: "+91" },
        { id: 2, country_name: "United States", phone_code: "+1" },
        { id: 3, country_name: "United Arab Emirates", phone_code: "+971" },
        { id: 4, country_name: "United Kingdom", phone_code: "+44" }
      ]);
    } finally {
      setCountriesLoading(false);
    }
  };

  // Fetch countries on mount
  useEffect(() => {
    fetchCountries();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleCountryChange = (countryName) => {
    const selectedCountryObj = countryOptions.find(c => (c.country_name || c.name) === countryName);

    setFormData(prev => {
      let updatedMobile = prev.mobile || "";
      if (selectedCountryObj) {
        const newDialCode = selectedCountryObj.phone_code || selectedCountryObj.dial_code || "";

        // Find if old country has a dial code
        const oldCountryObj = countryOptions.find(c => (c.country_name || c.name) === prev.country);
        if (oldCountryObj) {
          const oldDialCode = oldCountryObj.phone_code || oldCountryObj.dial_code || "";
          if (updatedMobile.startsWith(oldDialCode)) {
            // Replace old dial code with new dial code
            updatedMobile = newDialCode + updatedMobile.slice(oldDialCode.length);
          } else if (!updatedMobile || updatedMobile.trim() === "" || updatedMobile === oldDialCode) {
            updatedMobile = newDialCode;
          } else if (!updatedMobile.startsWith("+")) {
            updatedMobile = newDialCode + " " + updatedMobile;
          }
        } else {
          if (!updatedMobile || updatedMobile.trim() === "") {
            updatedMobile = newDialCode;
          } else if (!updatedMobile.startsWith("+")) {
            updatedMobile = newDialCode + " " + updatedMobile;
          }
        }
      }

      return {
        ...prev,
        country: countryName,
        mobile: updatedMobile
      };
    });
  };

  const validate = () => {
    const errs = {};
    if (!isFieldHidden('email')) {
      if (!formData.email?.trim()) errs.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = "Enter a valid email";
    }
    if (!isFieldHidden('firstName')) {
      if ((isFieldRequired('firstName') || true) && !formData.firstName?.trim()) errs.firstName = "First name is required";
    }
    if (!isFieldHidden('lastName')) {
      if (isFieldRequired('lastName') && !formData.lastName?.trim()) errs.lastName = "Last name is required";
    }
    if (!isFieldHidden('mobile')) {
      if ((isFieldRequired('mobile') || true) && !formData.mobile?.trim()) errs.mobile = "Mobile number is required";
    }
    if (!isFieldHidden('employee_type')) {
      if ((isFieldRequired('employee_type') || true) && !formData.employee_type) errs.employee_type = "Employee type is required";
    }
    if (!isEditing && !isFieldHidden('password')) {
      if ((isFieldRequired('password') || true) && !formData.password?.trim()) errs.password = "Password is required";
      else if (formData.password && formData.password.length < 6) errs.password = "Minimum 6 characters";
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

    if (!token) {
      setError("Login session is finished");
      setLoading(false);
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      return;
    }

    try {
      const customFieldsToSave = {
        ...(formData.custom_fields || {}),
        ...(typeof userCustom?.prepareCustomFieldsForSave === 'function' ? userCustom.prepareCustomFieldsForSave() : {})
      };

      const effectiveRoles = selectedRoles.length > 0
        ? Array.from(new Set([formData.role, ...selectedRoles].filter(Boolean)))
        : (formData.role ? [formData.role] : ["user"]);

      const payload = {
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName || null,
        middleName: formData.middleName || null,
        mobile: formData.mobile,
        language: formData.language || "English",
        timezone: formData.timezone || "UTC+05:30",
        role: formData.role || effectiveRoles[0] || "user",
        roles: effectiveRoles,
        designation: formData.designation || null,
        employee_type: formData.employee_type,
        country: formData.country || null,
        region: formData.region || null,
        location: formData.location || null,
        enabled: formData.enabled !== false,
        custom_fields: customFieldsToSave,
        ...customFieldsToSave
      };

      Object.keys(payload).forEach(k => {
        if (payload[k] === null || payload[k] === "") delete payload[k];
      });

      const url = isEditing && initialData?.id
        ? `${API_BASE_URL}/users/${initialData.id}`
        : `${API_BASE_URL}/create-user`;

      const res = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        const errorMsg = errorData.detail || "Failed to save user";
        throw new Error(errorMsg);
      }

      const result = await res.json();
      window.dispatchEvent(new Event("permissions-refresh"));
      if (onSubmit) onSubmit(result);

      if (location.state?.returnUrl) {
        navigate(location.state.returnUrl, { state: { newUser: result.id || result.email }, replace: true });
      } else if (finalClose) {
        finalClose();
      } else {
        window.history.back(); // Fallback if no close provided
      }
    } catch (err) {
      console.error("Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderCustomFieldsForSection = (secKeyOrLabel, alreadyRenderedFields = []) => {
    let fields = [];
    if (userCustom && typeof userCustom.getSectionCustomFields === 'function') {
      fields = userCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && userCustom?.customFields?.length > 0) {
      fields = userCustom.customFields.filter(f => {
        const fSec = toSnake(f.section || '');
        const targetSec = toSnake(secKeyOrLabel || '');
        return fSec === targetSec;
      });
    }
    if (!fields || fields.length === 0) return null;

    const renderedSet = new Set((alreadyRenderedFields || []).map(f => toSnake(f.fieldname)));
    const unrendered = fields.filter(f => !renderedSet.has(toSnake(f.fieldname)));
    if (unrendered.length === 0) return null;

    return unrendered.map((f, i) => (
      <CustomFormField
        key={f.fieldname || i}
        fieldname={f.fieldname}
        section={secKeyOrLabel}
        customization={userCustom}
        label={f.label}
        required={f.reqd || f.required}
        readOnly={f.read_only}
        defaultOrder={100 + i}
        applyOrder={true}
        showLabel={false}
        className="fu-field-wrapper"
      >
        <div className="fu-field">
          <label className={`fu-label ${(f.reqd || f.required || isFieldRequired(f.fieldname)) ? "req" : ""}`}>
            {getFieldProperty(f.fieldname, { label: f.label || f.fieldname }).label}
          </label>
          <DynamicCustomField
            field={f}
            hideLabel={true}
            inputClassName="fu-input"
            value={formData.custom_fields?.[f.fieldname] !== undefined ? formData.custom_fields[f.fieldname] : ""}
            onChange={(val) => setFormData(prev => ({
              ...prev,
              custom_fields: { ...(prev.custom_fields || {}), [f.fieldname]: val }
            }))}
            disabled={Boolean(f.read_only || isFieldReadOnly(f.fieldname))}
          />
        </div>
      </CustomFormField>
    ));
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden || isSectionHidden(sec.key)) return null;

    return (
      <div
        key={sec.key}
        className="fu-card"
        style={{ marginTop: '24px' }}
        data-section={sec.key}
        data-section-key={sec.key}
        data-section-label={sec.label || 'Custom Section'}
        data-custom-section="true"
      >
        <div className="fu-section-title">
          {sec.label || 'Custom Section'}
          {sec.mandatory && <span style={{ color: '#e53e3e', marginLeft: 4 }}>*</span>}
        </div>
        <div className="fu-fields-grid">
          <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          {renderCustomFieldsForSection(sec.key, [])}
        </div>
      </div>
    );
  };

  const renderBasicInformationCard = () => (
    <div
      key="basic_information"
      className="fu-card"
      data-section="basic_information"
      data-section-key="basic_information"
      data-section-label="Basic Information"
      data-section-columns="3"
    >
      <CustomFormField fieldname="enabled" label="Enabled" section="basic_information" customization={userCustom} defaultOrder={0} showLabel={false} column="col_0">
        {!isFieldHidden('enabled') && (
          <div className="fu-enabled-row">
            <input
              type="checkbox"
              id="fu-enabled"
              name="enabled"
              checked={formData.enabled}
              onChange={handleChange}
              disabled={isFieldReadOnly('enabled')}
            />
            <label htmlFor="fu-enabled">
              {getFieldProperty('enabled', { label: 'Enabled' }).label}
            </label>
          </div>
        )}
      </CustomFormField>

      <div className="fu-section-title">
        {getSectionProperty('basic_information', { label: 'Basic Information' }).label}
        {getSectionProperty('basic_information', {}).mandatory && <span style={{ color: '#e53e3e', marginLeft: 4 }}>*</span>}
      </div>

      <div className="fu-fields-grid" data-columns="3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '24px' }}>
        <div id="slot-section-basic_information" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id={`slot-section-${toSnake('basic_information')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>

        {/* Row 1: Email, Mobile, Language */}
        <CustomFormField fieldname="email" label="Email Address" section="basic_information" customization={userCustom} required={true} defaultOrder={1} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_0">
          {!isFieldHidden('email') && (
            <div className="fu-field">
              <label className={`fu-label ${(isFieldRequired('email') || true) ? "req" : ""}`}>
                {getFieldProperty('email', { label: 'Email Address' }).label}
              </label>
              <input
                className={`fu-input ${fieldErrors.email ? "err" : ""}`}
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="user@company.com"
                disabled={isFieldReadOnly('email')}
                required={isFieldRequired('email') || true}
              />
              {fieldErrors.email && <div className="fu-err-msg">{fieldErrors.email}</div>}
            </div>
          )}
        </CustomFormField>

        <CustomFormField fieldname="mobile" label="Mobile Number" section="basic_information" customization={userCustom} required={true} defaultOrder={2} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_1">
          {!isFieldHidden('mobile') && (
            <div className="fu-field">
              <label className={`fu-label ${(isFieldRequired('mobile') || true) ? "req" : ""}`}>
                {getFieldProperty('mobile', { label: 'Mobile Number' }).label}
              </label>
              <input
                className={`fu-input ${fieldErrors.mobile ? "err" : ""}`}
                type="text"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="+91 XXXXX XXXXX"
                disabled={isFieldReadOnly('mobile')}
                required={isFieldRequired('mobile') || true}
              />
              {fieldErrors.mobile && <div className="fu-err-msg">{fieldErrors.mobile}</div>}
            </div>
          )}
        </CustomFormField>

        <CustomFormField fieldname="language" label="Language" section="basic_information" customization={userCustom} defaultOrder={3} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_2">
          {!isFieldHidden('language') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('language') ? "req" : ""}`}>
                {getFieldProperty('language', { label: 'Language' }).label}
              </label>
              <LanguageSelector
                value={formData.language}
                onChange={val => !isFieldReadOnly('language') && setFormData(p => ({ ...p, language: val }))}
                disabled={isFieldReadOnly('language')}
              />
            </div>
          )}
        </CustomFormField>

        {/* Row 2: First Name, Middle Name, Last Name */}
        <CustomFormField fieldname="firstName" label="First Name" section="basic_information" customization={userCustom} required={true} defaultOrder={4} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_0">
          {!isFieldHidden('firstName') && (
            <div className="fu-field">
              <label className={`fu-label ${(isFieldRequired('firstName') || true) ? "req" : ""}`}>
                {getFieldProperty('firstName', { label: 'First Name' }).label}
              </label>
              <input
                className={`fu-input ${fieldErrors.firstName ? "err" : ""}`}
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="John"
                disabled={isFieldReadOnly('firstName')}
                required={isFieldRequired('firstName') || true}
              />
              {fieldErrors.firstName && <div className="fu-err-msg">{fieldErrors.firstName}</div>}
            </div>
          )}
        </CustomFormField>

        <CustomFormField fieldname="middleName" label="Middle Name" section="basic_information" customization={userCustom} defaultOrder={5} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_1">
          {!isFieldHidden('middleName') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('middleName') ? "req" : ""}`}>
                {getFieldProperty('middleName', { label: 'Middle Name' }).label}
              </label>
              <input
                className="fu-input"
                type="text"
                name="middleName"
                value={formData.middleName || ""}
                onChange={handleChange}
                placeholder="Optional"
                disabled={isFieldReadOnly('middleName')}
                required={isFieldRequired('middleName')}
              />
            </div>
          )}
        </CustomFormField>

        <CustomFormField fieldname="lastName" label="Last Name" section="basic_information" customization={userCustom} defaultOrder={6} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_2">
          {!isFieldHidden('lastName') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('lastName') ? "req" : ""}`}>
                {getFieldProperty('lastName', { label: 'Last Name' }).label}
              </label>
              <input
                className={`fu-input ${fieldErrors.lastName ? "err" : ""}`}
                type="text"
                name="lastName"
                value={formData.lastName || ""}
                onChange={handleChange}
                placeholder="Doe"
                disabled={isFieldReadOnly('lastName')}
                required={isFieldRequired('lastName')}
              />
              {fieldErrors.lastName && <div className="fu-err-msg">{fieldErrors.lastName}</div>}
            </div>
          )}
        </CustomFormField>

        {/* Row 3: Time Zone, Role, Employee Type */}
        <CustomFormField fieldname="timezone" label="Time Zone" section="basic_information" customization={userCustom} defaultOrder={7} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_0">
          {!isFieldHidden('timezone') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('timezone') ? "req" : ""}`}>
                {getFieldProperty('timezone', { label: 'Time Zone' }).label}
              </label>
              <TimezoneSelector
                value={formData.timezone}
                onChange={val => !isFieldReadOnly('timezone') && setFormData(p => ({ ...p, timezone: val }))}
                disabled={isFieldReadOnly('timezone')}
              />
            </div>
          )}
        </CustomFormField>

        <CustomFormField fieldname="role" label="Role" section="basic_information" customization={userCustom} defaultOrder={8} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_1">
          {!isFieldHidden('role') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('role') ? "req" : ""}`}>
                {getFieldProperty('role', { label: 'Role' }).label}
              </label>
              <select
                className="fu-select"
                name="role"
                value={formData.role}
                onChange={(e) => {
                  const newRole = e.target.value;
                  handleChange(e);
                  setSelectedRoles(prev => {
                    if (!newRole) return prev;
                    const isOnlyDefault = prev.length === 0 || (prev.length === 1 && prev[0].toLowerCase() === "user");
                    if (isOnlyDefault) {
                      return [newRole];
                    }
                    return [newRole, ...prev.filter(r => r !== newRole)];
                  });
                }}
                disabled={isFieldReadOnly('role') || rolesLoading}
                required={isFieldRequired('role')}
              >
                {rolesLoading && availableRoles.length === 0 ? (
                  <option value="">Loading roles...</option>
                ) : availableRoles.length === 0 ? (
                  <option value="">Select Role...</option>
                ) : (
                  availableRoles.map((roleName) => (
                    <option key={roleName} value={roleName}>
                      {roleName}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}
        </CustomFormField>

        <CustomFormField fieldname="employee_type" label="Employee Type" section="basic_information" customization={userCustom} required={true} defaultOrder={9} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_2">
          {!isFieldHidden('employee_type') && (
            <div className="fu-field">
              <label className={`fu-label ${(isFieldRequired('employee_type') || true) ? "req" : ""}`}>
                {getFieldProperty('employee_type', { label: 'Employee Type' }).label}
              </label>
              <select
                className={`fu-select ${fieldErrors.employee_type ? "err" : ""}`}
                name="employee_type"
                value={formData.employee_type}
                onChange={handleChange}
                disabled={isFieldReadOnly('employee_type')}
                required={isFieldRequired('employee_type') || true}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
                <option value="Freelancer">Freelancer</option>
              </select>
              {fieldErrors.employee_type && <div className="fu-err-msg">{fieldErrors.employee_type}</div>}
            </div>
          )}
        </CustomFormField>

        {/* Row 4: Region, Country, Location */}
        <CustomFormField fieldname="region" label="Region" section="basic_information" customization={userCustom} defaultOrder={10} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_0">
          {!isFieldHidden('region') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('region') ? "req" : ""}`}>
                {getFieldProperty('region', { label: 'Region' }).label}
              </label>
              <input
                className="fu-input"
                type="text"
                name="region"
                value={formData.region || ""}
                onChange={handleChange}
                placeholder="e.g., North America, APAC"
                disabled={isFieldReadOnly('region')}
                required={isFieldRequired('region')}
              />
            </div>
          )}
        </CustomFormField>

        <CustomFormField fieldname="country" label="Country" section="basic_information" customization={userCustom} defaultOrder={11} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_1">
          {!isFieldHidden('country') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('country') ? "req" : ""}`}>
                {getFieldProperty('country', { label: 'Country' }).label}
              </label>
              <CountrySelector
                value={formData.country}
                onChange={handleCountryChange}
                countries={countryOptions}
                loading={countriesLoading}
                disabled={isFieldReadOnly('country')}
              />
            </div>
          )}
        </CustomFormField>

        <CustomFormField fieldname="location" label="Location" section="basic_information" customization={userCustom} defaultOrder={12} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_2">
          {!isFieldHidden('location') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('location') ? "req" : ""}`}>
                {getFieldProperty('location', { label: 'Location' }).label}
              </label>
              <input
                className="fu-input"
                type="text"
                name="location"
                value={formData.location || ""}
                onChange={handleChange}
                placeholder="e.g., Dubai, Kerala"
                disabled={isFieldReadOnly('location')}
                required={isFieldRequired('location')}
              />
            </div>
          )}
        </CustomFormField>

        {/* Row 5: Password fields (only on create) */}
        {!isEditing && (
          <>
            <CustomFormField fieldname="password" label="Password" section="basic_information" customization={userCustom} required={true} defaultOrder={13} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_0">
              {!isFieldHidden('password') && (
                <div className="fu-field">
                  <label className={`fu-label ${(isFieldRequired('password') || true) ? "req" : ""}`}>
                    {getFieldProperty('password', { label: 'Password' }).label}
                  </label>
                  <div style={{ position: "relative", width: "100%" }}>
                    <input
                      className={`fu-input ${fieldErrors.password ? "err" : ""}`}
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimum 6 characters"
                      style={{ paddingRight: "44px" }}
                      disabled={isFieldReadOnly('password')}
                      required={isFieldRequired('password') || true}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#94a3b8",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "4px"
                      }}
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                  {fieldErrors.password && <div className="fu-err-msg">{fieldErrors.password}</div>}
                </div>
              )}
            </CustomFormField>

            <CustomFormField fieldname="confirmPassword" label="Confirm Password" section="basic_information" customization={userCustom} required={true} defaultOrder={14} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_1">
              {!isFieldHidden('confirmPassword') && (
                <div className="fu-field">
                  <label className={`fu-label ${(isFieldRequired('confirmPassword') || true) ? "req" : ""}`}>
                    {getFieldProperty('confirmPassword', { label: 'Confirm Password' }).label}
                  </label>
                  <div style={{ position: "relative", width: "100%" }}>
                    <input
                      className={`fu-input ${fieldErrors.confirmPassword ? "err" : ""}`}
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter password"
                      style={{ paddingRight: "44px" }}
                      disabled={isFieldReadOnly('confirmPassword')}
                      required={isFieldRequired('confirmPassword') || true}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#94a3b8",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "4px"
                      }}
                    >
                      {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword && <div className="fu-err-msg">{fieldErrors.confirmPassword}</div>}
                </div>
              )}
            </CustomFormField>
          </>
        )}

        <CustomFormField fieldname="designation" label="Designation" section="basic_information" customization={userCustom} defaultOrder={15} applyOrder={true} showLabel={false} className="fu-field-wrapper" column="col_2">
          {!isFieldHidden('designation') && (
            <div className="fu-field">
              <label className={`fu-label ${isFieldRequired('designation') ? "req" : ""}`}>
                {getFieldProperty('designation', { label: 'Designation' }).label}
              </label>
              <input
                className="fu-input"
                type="text"
                name="designation"
                value={formData.designation || ""}
                onChange={handleChange}
                placeholder="e.g., Sales Manager, Software Engineer"
                disabled={isFieldReadOnly('designation')}
                required={isFieldRequired('designation')}
              />
            </div>
          )}
        </CustomFormField>

        {/* Row 6: Send Welcome Email */}
        <CustomFormField fieldname="sendWelcomeEmail" label="Send Welcome Email" section="basic_information" customization={userCustom} defaultOrder={16} applyOrder={true} showLabel={false} className="fu-field-wrapper" style={{ gridColumn: '1 / -1' }} column="col_0">
          {!isFieldHidden('sendWelcomeEmail') && (
            <div className="fu-check-field" style={{ margin: 0 }}>
              <input
                type="checkbox"
                id="fu-swe"
                name="sendWelcomeEmail"
                checked={formData.sendWelcomeEmail}
                onChange={handleChange}
                disabled={isFieldReadOnly('sendWelcomeEmail')}
              />
              <label htmlFor="fu-swe">
                {getFieldProperty('sendWelcomeEmail', { label: 'Send Welcome Email' }).label}
              </label>
            </div>
          )}
        </CustomFormField>

        {renderCustomFieldsForSection('basic_information', [
          { fieldname: 'email' },
          { fieldname: 'mobile' },
          { fieldname: 'language' },
          { fieldname: 'firstName' },
          { fieldname: 'middleName' },
          { fieldname: 'lastName' },
          { fieldname: 'timezone' },
          { fieldname: 'role' },
          { fieldname: 'employee_type' },
          { fieldname: 'region' },
          { fieldname: 'country' },
          { fieldname: 'location' },
          { fieldname: 'password' },
          { fieldname: 'confirmPassword' },
          { fieldname: 'designation' },
          { fieldname: 'sendWelcomeEmail' },
          { fieldname: 'enabled' }
        ])}
      </div>
    </div>
  );

  const SECTION_MAP = {
    basic_information: { id: 'basic_information', label: 'Basic Information', render: renderBasicInformationCard }
  };

  const DEFAULT_SECTIONS = [
    { key: 'basic_information', label: 'Basic Information', columns: 3 }
  ];

  const allSections = [];
  const renderedKeys = new Set();

  if (userCustom?.sections && userCustom.sections.length > 0) {
    userCustom.sections.forEach(s => {
      const k = toSnake(s.key || s.id || s.label);
      if (SECTION_MAP[k]) {
        allSections.push({ ...SECTION_MAP[k], label: s.label || SECTION_MAP[k].label, custom: false, key: k });
        renderedKeys.add(k);
      } else {
        allSections.push({ ...s, custom: true, key: k });
      }
    });
  }

  DEFAULT_SECTIONS.forEach(s => {
    if (!renderedKeys.has(s.key)) {
      allSections.push({ ...SECTION_MAP[s.key], custom: false, key: s.key });
      renderedKeys.add(s.key);
    }
  });

  const visibleSections = allSections.filter(sec => !sec.hidden && !isSectionHidden(sec.key));

  if (!isOpen) return null;

  return (
    <>
      <style>{css}</style>
      <div className="fu-page">
        <div className="fu-topbar">
          <div className="fu-topbar-left">
            <button className="fu-menu-btn" onClick={() => {
              if (location.state?.returnUrl) { navigate(location.state.returnUrl, { replace: true }); }
              else if (finalClose) finalClose();
              else window.history.back();
            }}>✕</button>
            <h1 className="fu-title">{isEditing ? "Edit User" : "New User"}</h1>
            <span className="fu-badge">Not Saved</span>
          </div>
          <div className="fu-topbar-right">
            <button className="fu-btn-ghost">Create User Email</button>
            <button className="fu-btn-ghost">Impersonate</button>

            {/* 3-Dots Action Menu */}
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                type="button"
                className="fu-btn-dots"
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                title="More Options"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '8px 12px',
                  height: '38px',
                  lineHeight: 1
                }}
              >
                <MoreVertical size={16} />
              </button>
              {showMoreMenu && (
                <div className="fu-more-dropdown-menu">
                  <div
                    className="fu-more-dropdown-item"
                    onClick={() => {
                      setShowMoreMenu(false);
                      handleOpenCustomize();
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>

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

          {activeTab === 'User Details' ? (
            <div id="user-form">
              {visibleSections.map(sec => (sec.custom ? renderCustomSection(sec) : sec.render()))}
            </div>
          ) : activeTab === 'Roles & Permissions' ? (
            <div className="fu-card" style={{ padding: 24 }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>Assigned Roles</h3>
              <p style={{ margin: '0 0 16px 0', fontSize: 13, color: '#64748b' }}>
                Select one or more roles for this user. Permissions from assigned roles combine automatically.
              </p>
              {rolesLoading && availableRoles.length === 0 ? (
                <div style={{ fontSize: 13, color: '#64748b' }}>Loading available roles...</div>
              ) : availableRoles.length === 0 ? (
                <div style={{ fontSize: 13, color: '#64748b' }}>No roles found. Create roles in Role Master first.</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                  {availableRoles.map((roleName) => {
                    const checked = selectedRoles.includes(roleName);
                    return (
                      <label
                        key={roleName}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '10px 12px',
                          border: `1px solid ${checked ? '#93c5fd' : '#e2e8f0'}`,
                          background: checked ? '#eff6ff' : '#ffffff',
                          borderRadius: 8,
                          cursor: 'pointer',
                          fontSize: 14,
                          fontWeight: checked ? 600 : 400,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setSelectedRoles(prev => {
                              let base = prev;
                              if (!checked && prev.length === 1 && prev[0].toLowerCase() === "user" && roleName.toLowerCase() !== "user") {
                                base = [];
                              }
                              const next = base.includes(roleName)
                                ? base.filter(r => r !== roleName)
                                : [...base, roleName];
                              setFormData(f => ({
                                ...f,
                                roles: next,
                                role: next.includes(f.role) ? f.role : (next[0] || f.role || ''),
                              }));
                              return next;
                            });
                          }}
                        />
                        <span>{roleName}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="fu-card fu-placeholder">{activeTab} — Coming Soon</div>
          )}
        </div>

        {/* Customize Form Modal */}
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="User"
          defaultSections={discoveredSections}
          discoveredSections={discoveredSections}
        />
      </div>
    </>
  );
}



