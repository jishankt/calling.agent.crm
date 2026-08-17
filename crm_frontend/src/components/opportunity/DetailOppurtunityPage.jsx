import { API_BASE_URL } from "../../config";
import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CustomizeFormModal from "../CustomizeFormModal";
import AddToDoModal from "../lead/AddToDoModal";
import ShareModal from "../lead/ShareModal";
import {
  User, Paperclip, Plus, Tag, Share2, Heart, MessageSquare,
  Image as ImageIcon, FileText, FileSpreadsheet, X, ChevronDown,
  ChevronRight, Link as LinkIcon, Globe, Mail, Phone
} from "lucide-react";
import ItemTable from "../item/ItemTable";
import AddressModal from "../addressList/AddressModal";
import RecordSidebar from "../common/RecordSidebar";
import ClickToCopy from "../common/ClickToCopy";

const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── HIDE DEFAULT CALENDAR ICON ── */
  input[type="date"]::-webkit-calendar-picker-indicator {
    display: none;
    -webkit-appearance: none;
  }

  /* ── REMOVE NUMBER INPUT ARROWS ── */
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  input[type="number"] {
    -moz-appearance: textfield; /* For Firefox */
  }

.left-panel {
    width: 280px;
    background: white;
    border-right: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    height: calc(100vh - 64px); /* Header-ന്റെ ഹൈറ്റ് കുറച്ചു */
    position: sticky; /* താഴേക്ക് പോകാതിരിക്കാൻ */
    top: 0;
    overflow-y: auto; /* കണ്ടന്റ് വലുതാണെങ്കിൽ ലെഫ്റ്റ് പാനലിന് മാത്രം ഉള്ളിൽ സ്ക്രോൾ ചെയ്യാൻ */
  }
  .avatar-box { padding: 40px 24px 32px; display: flex; flex-direction: column; align-items: center; gap: 16px; border-bottom: 1px solid #e2e8f0; }
  .avatar-circle { width: 140px; height: 140px; background: linear-gradient(135deg, #e2e8f0, #cbd5e1); border-radius: 24px; display: flex; align-items: center; justify-content: center; font-size: 48px; font-weight: 700; color: #64748b; box-shadow: 0 4px 12px rgba(0,0,0,0.08); flex-direction: column; gap: 10px; }
  .meta-items { padding: 16px 0; flex: 1; }
  .meta-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; cursor: pointer; transition: all 0.2s; color: #1e293b; font-size: 14px; font-weight: 500; }
  .meta-row:hover { background: #f8fafc; }
  .meta-row-left { display: flex; align-items: center; gap: 12px; }
  .meta-add { background: #f1f5f9; border: none; cursor: pointer; color: #64748b; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 8px; transition: all 0.2s; }
  .meta-add:hover { background: #099268; color: white; }
  .meta-divider { height: 1px; background: #f1f3f5; margin: 8px 24px; }
  .meta-footer { padding: 20px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; }
  .follow-btn { width: 100%; padding: 10px; background: white; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 13px; font-weight: 700; color: #1e293b; cursor: pointer; transition: all 0.2s; }
  .follow-btn:hover { border-color: #099268; color: #099268; }

.page-container {
    background: #f4f5fa;
    width: 100%;
    height: 100vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    font-family: 'Inter', sans-serif; /* 👈 Changed */
    line-height: 1.5; /* 👈 Added */
    position: relative;
  }

  .page-header {
    height: 64px;
    padding: 0 24px;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 10;
  }

  .back-btn {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #64748b;
    font-weight: 700;
    transition: all 0.2s ease;
  }

  .back-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
    transform: translateX(-2px);
    border-color: #94a3b8;
  }


  .sidebar-tabs {
    display: flex;
    flex-direction: column;
    padding: 16px 24px 0px 24px;
    gap: 8px;
  }
  
  .sidebar-tab-button {
    background: transparent;
    border: none;
    padding: 12px 16px;
    font-size: 14px;
    font-weight: 500; /* 👈 Changed to Medium */
    color: #64748b;
    cursor: pointer;
    font-family: 'Inter', sans-serif; /* 👈 Changed */
    text-align: left;
    border-radius: 8px;
    transition: all 0.2s ease;
  }
  
  .sidebar-tab-button:hover {
    background: #f8fafc;
    color: #0f172a;
  }
  
  .sidebar-tab-button.active {
    background: #ecfdf5;
    color: #099268;
  }

  .page-body {
    flex: 1;
    overflow-y: auto;
    padding: 24px 24px 20px;
    scroll-behavior: smooth;
    background: #f4f5fa;
  }

  .page-body::-webkit-scrollbar { width: 6px; }
  .page-body::-webkit-scrollbar-track { background: transparent; }
  .page-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  .page-body::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

  .two-column-dashboard {
    display: flex;
    flex-direction: column;
    gap: 24px;
    width: 100%;
    margin: 0;
  }

  .dashboard-column {
    display: contents; /* കോളങ്ങളെ ഒഴിവാക്കി കണ്ടന്റ് നേരിട്ട് കാണിക്കാൻ */
  }

  .form-section-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .form-section-card:hover {
    box-shadow: 0 12px 30px rgba(15, 14, 30, 0.04);
  }

  .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f1f5f9;
  }

  .section-icon {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #099268;
    color: #ffffff;
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 2px 6px rgba(9, 146, 104, 0.2);
  }

  .section-title {
    font-family: 'Inter', sans-serif; /* 👈 Changed */
    font-size: 18px; /* 👈 Changed to 18px */
    font-weight: 600; /* 👈 Changed to SemiBold */
    color: #0f172a;
    letter-spacing: -0.3px;
  }

  .four-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr; 
    gap: 24px 32px;
  }

  .full-width {
    grid-column: span 2;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-group label {
    font-family: 'Inter', sans-serif;
    font-size: 14px; /* 👈 Changed to 14px */
    font-weight: 500; /* 👈 Changed to Medium */
    color: #334155;
    display: flex;
    align-items: center;
    gap: 4px;
    /* text-transform: uppercase ഉം letter-spacing ഉം ഒഴിവാക്കി */
  }

  .required-star {
    color: #ef4444;
    font-size: 14px;
    font-weight: 700;
  }

  .form-group input,
  .form-group select,
  .form-group textarea {
    height: 44px;
    padding: 0 16px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 14px; /* 👈 14px */
    font-family: 'Inter', sans-serif; /* 👈 Changed */
    font-weight: 400; /* 👈 Regular */
    font-variant-numeric: tabular-nums; /* 👈 For number alignment */
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
  }

  .form-group textarea {
    height: auto;
    padding: 12px 16px;
    resize: vertical;
    min-height: 100px;
    line-height: 1.6;
  }

  .form-group input:focus,
  .form-group select:focus,
  .form-group textarea:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
  }

  .revenue-display {
    height: 44px; padding: 0 16px; border: 1px solid #a7f3d0; border-radius: 8px;
    font-size: 15px; font-family: 'Sora', sans-serif; font-weight: 700;
    color: #047857; background: #ecfdf5; display: flex; align-items: center; letter-spacing: -0.3px;
  }

  .priority-pills { display: flex; gap: 12px; width: 100%; }
  .pri-pill {
    flex: 1; height: 44px; display: flex; align-items: center; justify-content: center;
    border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;
    border: 1px solid #cbd5e1; background: #ffffff; color: #475569;
    transition: all 0.2s ease; font-family: 'DM Sans', sans-serif; user-select: none; outline: none;
  }
  .pri-pill:hover { border-color: #94a3b8; background: #f8fafc; }
  .pri-pill.pri-High   { background: #fef2f2; border-color: #fca5a5; color: #b91c1c; font-weight: 700; }
  .pri-pill.pri-Medium { background: #fefce8; border-color: #fde047; color: #854d0e; font-weight: 700; }
  .pri-pill.pri-Low    { background: #ecfdf5; border-color: #a7f3d0; color: #047857; font-weight: 700; }

  .page-footer {
    height: 76px; padding: 0 24px; border-top: 1px solid #e2e8f0; background: #ffffff;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 10;
  }
  .page-footer-hint { font-size: 13px; color: #64748b; font-weight: 500; }
  .page-footer-hint span { color: #ef4444; font-weight: 700; }
  .page-footer-actions { display: flex; gap: 12px; }

  .btn {
    height: 44px; padding: 0 24px; border-radius: 8px; font-size: 14px; font-weight: 600;
    cursor: pointer; font-family: 'Inter', sans-serif; /* 👈 Changed */
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none; display: flex; align-items: center; gap: 8px; outline: none;
  }
  .btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
  .btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; color: #0f172a; }
 .btn-primary { background: #099268; color: #ffffff; font-family: 'Inter', sans-serif; box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2); }
  .btn-primary:hover { background: #087f5b; box-shadow: 0 6px 16px rgba(9, 146, 104, 0.3); transform: translateY(-1px); }
  .btn-primary:disabled { background: #94a3b8; cursor: not-allowed; box-shadow: none; transform: none; }

  .modal-overlay {
    position: fixed; inset: 0; background: rgba(15, 14, 30, 0.35); display: flex; align-items: center; justify-content: center; z-index: 1100; backdrop-filter: blur(8px);
  }

  @media (max-width: 1024px) {
    .two-column-dashboard { grid-template-columns: 1fr; gap: 16px; }
    .page-body { padding: 20px; }
    .page-header, .page-footer { padding: 0 20px; }
  }


  /* ── RIGHT SIDEBAR ── */
  .right-sidebar {
    width: 320px;
    background: white;
    border-left: 1px solid #e2e8f0;
    overflow-y: auto;
    flex-shrink: 0;
    padding: 24px;
    height: calc(100vh - 64px);
    position: sticky;
    top: 0;
  }
  .sidebar-section-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin: 20px 0 12px;
    cursor: pointer;
    padding-bottom: 8px;
    border-bottom: 1px solid #e2e8f0;
  }
  .sidebar-field-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    font-size: 13px;
    border-bottom: 1px solid #f1f5f9;
    transition: all 0.2s;
  }
  .sidebar-field-row:hover { background: #f8fafc; }
  .sidebar-field-label { color: #64748b; font-size: 12px; font-weight: 500; }
  .sidebar-field-value {
    color: #1e293b; cursor: pointer; padding: 4px 8px; border-radius: 6px;
    max-width: 180px; text-align: right; overflow: hidden; text-overflow: ellipsis;
    font-size: 13px; transition: all 0.2s;
  }
  .sidebar-field-value:hover { background: #f1f5f9; }
  .sidebar-field-value.empty { color: #94a3b8; font-style: italic; }
  .sidebar-field-input {
    height: 36px; font-size: 13px; padding: 0 12px; border: 1.5px solid #099268;
    border-radius: 8px; outline: none; background: #f8fafc; width: 100%;
    color: #1e293b; font-family: 'Inter', sans-serif;
  }
  .sidebar-field-input:focus { box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1); }
  @media (max-width: 1200px) { .right-sidebar { display: none; } }
`;


const CLOSED_LOST = "Closed Lost";


const defaultFormState = {
  series: 'CRM-OPP-.YYYY.-',
  title: '',
  opportunityFrom: '',
  leadName: '',
  leadId: '',
  status: 'Open',
  visitId: '',
  company: '',

  // ── Contact Information ──
  contactPerson: '',
  jobTitle: '',
  contactEmail: '',

  contactPhoneCode: '',
  contactPhone: '',

  primaryContactCode: '',
  primaryContactNumber: '',

  alternativeNumberCode: '',
  alternativeNumber: '',

  whatsappCode: '',
  whatsapp: '',
  // ─────────────────────────

  opportunityDate: new Date().toISOString().split('T')[0],
  dealValue: '',
  currency: '',
  stage: '',
  probability: 50,
  closingDate: '',
  lossReason: '',
  pipeline: 'Sales',
  opportunityType: 'New Business',
  leadSource: '',
  assignedTo: '',
  priority: 'Medium',
  noOfEmployees: '',
  industry: '',
  city: '',
  annualRevenue: '',
  marketSegment: '',
  stateProvince: '',
  website: '',
  country: '',
  territory: '',
  printLanguage: 'English',
  products: '',
  tags: '',
  notes: '',
  address: '',
};


function EditableField({ label, value, onChange, type = "text", options = null, placeholder = "Add..." }) {
  const [editing, setEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value || "");
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus();
  }, [editing]);

  const commit = () => {
    setEditing(false);
    if (tempValue !== value) onChange(tempValue);
  };

  if (editing) {
    if (options) {
      return (
        <div className="sidebar-field-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '4px' }}>
          <span className="sidebar-field-label">{label}</span>
          <select ref={inputRef} className="sidebar-field-input" value={tempValue} onChange={e => setTempValue(e.target.value)} onBlur={commit} onKeyDown={e => e.key === "Enter" && commit()}>
            <option value="">Select...</option>
            {options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      );
    }
    return (
      <div className="sidebar-field-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '4px' }}>
        <span className="sidebar-field-label">{label}</span>
        <input ref={inputRef} className="sidebar-field-input" type={type} value={tempValue} onChange={e => setTempValue(e.target.value)} onBlur={commit} onKeyDown={e => e.key === "Enter" && commit()} />
      </div>
    );
  }

  return (
    <div className="sidebar-field-row">
      <span className="sidebar-field-label">{label}</span>
      <div className="sidebar-field-value-wrapper" onClick={() => { setTempValue(value || ""); setEditing(true); }} style={{ display: "flex", flex: 1, justifyContent: 'flex-end' }}>
        <span className={`sidebar-field-value ${!value ? "empty" : ""}`}>{value || placeholder}</span>
      </div>
    </div>
  );
}



export default function DetailOpportunityPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isTopCreateMenuOpen, setIsTopCreateMenuOpen] = useState(false);

  const [isCustomizeMode, setIsCustomizeMode] = useState(false);


  const [activeTab, setActiveTab] = useState("Details");
  const [isConnectionsOpen, setIsConnectionsOpen] = useState(true);
  const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
  const [formData, setFormData] = useState(defaultFormState);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [items, setItems] = useState([{ item_code: '', item_name: '', uom: '', stock_uom: '', conversion_factor: 1.0, warehouse: '', valuation_rate: 0, qty: 0, rate: 0, amount: 0 }]);
  const [addresses, setAddresses] = useState([]);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [itemsFullData, setItemsFullData] = useState([]);
  const [itemsOptions, setItemsOptions] = useState([]);
  const [activeItemRowId, setActiveItemRowId] = useState(null);
  const [itemSearchTerm, setItemSearchTerm] = useState("");
  const [isItemAdvSearchOpen, setIsItemAdvSearchOpen] = useState(false);
  const [activeItemAdvSearch, setActiveItemAdvSearch] = useState(null);
  const [itemAdvSearchTerm, setItemAdvSearchTerm] = useState("");

  // Lead Source States
  const [leadSourceOptions, setLeadSourceOptions] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdvSearchOpen, setIsAdvSearchOpen] = useState(false);
  const [advSearchTerm, setAdvSearchTerm] = useState("");

  // Opportunity Type States
  const [oppTypeOptions, setOppTypeOptions] = useState([]);
  const [isOppTypeDropdownOpen, setIsOppTypeDropdownOpen] = useState(false);
  const [oppTypeSearchTerm, setOppTypeSearchTerm] = useState("");
  const [isOppTypeAdvSearchOpen, setIsOppTypeAdvSearchOpen] = useState(false);
  const [oppTypeAdvSearchTerm, setOppTypeAdvSearchTerm] = useState("");

  // Stage Dropdown States
  const [stageOptions, setStageOptions] = useState([]);
  const [isStageDropdownOpen, setIsStageDropdownOpen] = useState(false);
  const [stageSearchTerm, setStageSearchTerm] = useState("");
  const [isStageAdvSearchOpen, setIsStageAdvSearchOpen] = useState(false);
  const [stageAdvSearchTerm, setStageAdvSearchTerm] = useState("");

  // Party / Lead / Customer States
  const [leadOptions, setLeadOptions] = useState([]);
  const [leadFullData, setLeadFullData] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [customerFullData, setCustomerFullData] = useState([]);
  const [isPartyDropdownOpen, setIsPartyDropdownOpen] = useState(false);
  const [partySearchTerm, setPartySearchTerm] = useState("");

  // Opportunity From States
  const [isOppFromDropdownOpen, setIsOppFromDropdownOpen] = useState(false);
  const [oppFromSearchTerm, setOppFromSearchTerm] = useState("");

  // Opportunity Owner (Assigned To) States
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [isOwnerDropdownOpen, setIsOwnerDropdownOpen] = useState(false);
  const [ownerSearchTerm, setOwnerSearchTerm] = useState("");
  const [isOwnerAdvSearchOpen, setIsOwnerAdvSearchOpen] = useState(false);
  const [ownerAdvSearchTerm, setOwnerAdvSearchTerm] = useState("");

  // Industry Dropdown States
  const [industryOptions, setIndustryOptions] = useState([]);
  const [isIndustryDropdownOpen, setIsIndustryDropdownOpen] = useState(false);
  const [industrySearchTerm, setIndustrySearchTerm] = useState("");
  const [isIndustryAdvSearchOpen, setIsIndustryAdvSearchOpen] = useState(false);
  const [industryAdvSearchTerm, setIndustryAdvSearchTerm] = useState("");

  // Market Segment Dropdown States
  const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
  const [isMarketSegmentDropdownOpen, setIsMarketSegmentDropdownOpen] = useState(false);
  const [marketSegmentSearchTerm, setMarketSegmentSearchTerm] = useState("");
  const [isMarketSegmentAdvSearchOpen, setIsMarketSegmentAdvSearchOpen] = useState(false);
  const [marketSegmentAdvSearchTerm, setMarketSegmentAdvSearchTerm] = useState("");

  // State/Province Dropdown States
  const [stateProvinceOptions, setStateProvinceOptions] = useState([]);
  const [isStateProvinceDropdownOpen, setIsStateProvinceDropdownOpen] = useState(false);
  const [stateProvinceSearchTerm, setStateProvinceSearchTerm] = useState("");
  const [isStateAdvSearchOpen, setIsStateAdvSearchOpen] = useState(false);
  const [stateAdvSearchTerm, setStateAdvSearchTerm] = useState("");

  // Country Dropdown States
  const [countryOptions, setCountryOptions] = useState([]);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearchTerm, setCountrySearchTerm] = useState("");
  const [isCountryAdvSearchOpen, setIsCountryAdvSearchOpen] = useState(false);
  const [countryAdvSearchTerm, setCountryAdvSearchTerm] = useState("");

  // Territory Dropdown States
  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [isTerritoryDropdownOpen, setIsTerritoryDropdownOpen] = useState(false);
  const [territorySearchTerm, setTerritorySearchTerm] = useState("");
  const [isTerritoryAdvSearchOpen, setIsTerritoryAdvSearchOpen] = useState(false);
  const [territoryAdvSearchTerm, setTerritoryAdvSearchTerm] = useState("");

  // Currency Dropdown States
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [currencySearchTerm, setCurrencySearchTerm] = useState("");
  const [isCurrencyAdvSearchOpen, setIsCurrencyAdvSearchOpen] = useState(false);
  const [currencyAdvSearchTerm, setCurrencyAdvSearchTerm] = useState("");

  // Company Dropdown States
  const [companyOptions, setCompanyOptions] = useState([]);
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [companySearchTerm, setCompanySearchTerm] = useState("");
  const [isCompanyAdvSearchOpen, setIsCompanyAdvSearchOpen] = useState(false);
  const [companyAdvSearchTerm, setCompanyAdvSearchTerm] = useState("");

  const [addressOptions, setAddressOptions] = useState([]);
  const [isAddressDropdownOpen, setIsAddressDropdownOpen] = useState(false);
  const [addressSearchTerm, setAddressSearchTerm] = useState("");
  const [isAddressAdvSearchOpen, setIsAddressAdvSearchOpen] = useState(false);
  const [addressAdvSearchTerm, setAddressAdvSearchTerm] = useState("");
  const [addressLoading, setAddressLoading] = useState(false);

  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const [attachments, setAttachments] = useState([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);

  const [customerCount, setCustomerCount] = useState(0);
  const [quotationCount, setQuotationCount] = useState(0);

  const [isTagInputOpen, setIsTagInputOpen] = useState(false);
  const [newTagValue, setNewTagValue] = useState("");
  const tagsList = formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [];


  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState({
    deal: false,
    contact: false,
    org: true,
    additional: true,
  });

  const toggleSidebarSection = (key) => {
    setSidebarCollapsed(prev => ({ ...prev, [key]: !prev[key] }));
  };


  // Helper variables for Left Panel
  const companyNameForAvatar = formData.company || formData.leadName || 'No Name';
  const initials = companyNameForAvatar.substring(0, 2).toUpperCase();

  const handleAddTag = async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (newTagValue.trim()) {
        const updatedTags = tagsList.length > 0 ? `${formData.tags}, ${newTagValue.trim()}` : newTagValue.trim();
        setFormData(prev => ({ ...prev, tags: updatedTags }));
        setNewTagValue("");
        setIsTagInputOpen(false);

        // Auto-save the tag
        autoSaveTags(updatedTags);
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    const updatedTags = tagsList.filter(t => t !== tagToRemove).join(', ');
    setFormData(prev => ({ ...prev, tags: updatedTags }));

    // Auto-save the tag
    autoSaveTags(updatedTags);
  };

  const autoSaveTags = async (newTagsString) => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token || id === 'new') return;

      const payload = {
        series: formData.series,
        title: formData.title,
        opportunity_from: formData.opportunityFrom,
        lead_name: formData.leadName,
        status: formData.status,
        company: formData.company,
        stage: formData.stage,
        closing_date: formData.closingDate || new Date().toISOString().split('T')[0],
        tags: newTagsString,
        // Include items as required by backend (even if empty, or just what we have)
        items: items.map(item => ({
          item_code: item.item_code || item.itemCode,
          description: item.description || item.item_name || '',
          qty: item.qty,
          rate: item.rate,
          amount: item.qty * item.rate
        }))
      };

      await fetch(`${API_BASE_URL}/opportunities/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      console.error("Error auto-saving tags:", error);
    }
  };

  const oppFromOptionsList = [
    { label: "Customer", category: "Selling" },
    { label: "Lead", category: "CRM" }
  ];

  // Item handlers
  const handleAddRow = () => {
    const newItem = {
      id: Date.now(),
      item_code: '',
      item_name: '',
      description: '',
      qty: 0,
      rate: 0,
    };
    setItems([...items, newItem]);
  };

  const handleItemChange = (id, field, value) => {
    setItems(prevItems => prevItems.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleRemoveRow = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  useEffect(() => {
    const fetchAddresses = async () => {
      setAddressLoading(true);
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/addresses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          // Store the full objects for the new UI mapping component
          setAddressOptions(data.data || data);
        }
      } catch (err) { console.error("Error fetching addresses:", err); }
      finally { setAddressLoading(false); }
    };

    if (activeTab === "Address") fetchAddresses(); // Address ടാബ് തുറക്കുമ്പോൾ മാത്രം ഫെച്ച് ചെയ്യുക
  }, [activeTab]);

  // Fetch items for dropdown
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/items`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          const rawItems = data.data || data.items || (Array.isArray(data) ? data : []);
          setItemsFullData(rawItems);
          setItemsOptions(rawItems.map(item => item.item_code || item.name || ""));
        }
      } catch (error) {
        console.error("Error fetching items:", error);
      }
    };
    fetchItems();
  }, []);

  // Fetch opportunity details (including items)
  useEffect(() => {
    const fetchOpportunityDetails = async () => {
      if (!id) return;
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/opportunities/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const result = await response.json();
          const initialData = result.data || result;

          let formattedDate = '';
          if (initialData.closing_date || initialData.closingDate) {
            const dateObj = new Date(initialData.closing_date || initialData.closingDate);
            formattedDate = dateObj.toISOString().split('T')[0];
          }

          let formattedOppDate = new Date().toISOString().split('T')[0];
          if (initialData.opportunity_date || initialData.opportunityDate) {
            const oppDateObj = new Date(initialData.opportunity_date || initialData.opportunityDate);
            formattedOppDate = oppDateObj.toISOString().split('T')[0];
          }

          const parsePhoneNumber = (phoneStr) => {
            if (!phoneStr || typeof phoneStr !== 'string') return { code: "", number: "" };
            phoneStr = phoneStr.replace(/(\+\d{1,4})+/, (match) => {
              const matches = match.match(/\+(\d{1,4})/g);
              return matches ? matches[0] : match;
            });

            if (phoneStr.includes(" ")) {
              const parts = phoneStr.split(" ");
              return { code: parts[0], number: parts.slice(1).join("").replace(/[^\d\s]/g, '') };
            }
            if (phoneStr.startsWith('+')) {
              const match = phoneStr.match(/^\+(\d{1,4})/);
              if (match) {
                return { code: match[0], number: phoneStr.substring(match[0].length).replace(/[^\d\s]/g, '') };
              }
            }
            return { code: "", number: phoneStr.replace(/[^\d\s]/g, '') };
          };

          const contactPhoneObj = parsePhoneNumber(initialData.contact_phone);
          const primaryContactObj = parsePhoneNumber(initialData.primary_contact_number);
          const alternativeObj = parsePhoneNumber(initialData.alternative_number);
          const whatsappObj = parsePhoneNumber(initialData.whatsapp);

          setAddresses(initialData.addresses || []);

          setFormData({
            series: initialData.series || 'CRM-OPP-.YYYY.-',
            title: initialData.title || '',
            opportunityFrom: initialData.opportunity_from || '',
            leadName: initialData.lead_name || '',
            leadId: initialData.lead_id || initialData.party_id || '',
            status: initialData.status || 'Open',
            visitId: initialData.visit_id || '',
            company: initialData.company || '',
            contactPerson: initialData.contact_person || '',
            jobTitle: initialData.job_title || '',
            contactEmail: initialData.contact_email || '',
            address: initialData.address || (initialData.addresses && initialData.addresses.length > 0 ? (initialData.addresses[0].address_title || initialData.addresses[0].address_line1 || initialData.addresses[0].name || '') : ''),

            contactPhoneCode: contactPhoneObj.code,
            contactPhone: contactPhoneObj.number,

            primaryContactCode: primaryContactObj.code,
            primaryContactNumber: primaryContactObj.number,

            alternativeNumberCode: alternativeObj.code,
            alternativeNumber: alternativeObj.number,

            whatsappCode: whatsappObj.code,
            whatsapp: whatsappObj.number,

            opportunityDate: formattedOppDate,
            dealValue: initialData.deal_value || '',
            currency: initialData.currency || '',
            stage: initialData.stage || 'Qualification',
            probability: initialData.probability || 50,
            closingDate: formattedDate,
            lossReason: initialData.loss_reason || '',
            pipeline: initialData.pipeline || 'Sales',
            opportunityType: initialData.opportunity_type || '',
            leadSource: initialData.source || '',
            assignedTo: initialData.assigned_to || '',
            opportunityOwner: initialData.opportunity_owner || '',
            priority: initialData.priority || 'Medium',
            noOfEmployees: initialData.no_of_employees || '',
            industry: initialData.industry || '',
            city: initialData.city || '',
            annualRevenue: initialData.annual_revenue || '',
            marketSegment: initialData.market_segment || '',
            stateProvince: initialData.state_province || '',
            website: initialData.website || '',
            country: initialData.country || '',
            territory: initialData.territory || '',
            printLanguage: initialData.print_language || '',
            products: initialData.products || '',
            tags: initialData.tags || '',
            notes: initialData.notes || '',
          });

          // Fetch associated items from initialData
          const rawItems = initialData.items || [];
          if (rawItems.length > 0) {
            setItems(rawItems.map((item, idx) => ({
              item_code: item.item_code || '',
              item_name: item.description || item.item_name || '',
              description: item.description || '',
              qty: item.qty || 0,
              rate: item.rate || 0,
              amount: item.amount || 0,
              tax: item.tax || 0,
              discount: item.discount || 0,
              total: item.total || item.amount || 0,
            })));
          } else {
            setItems([{ item_code: '', item_name: '', uom: '', stock_uom: '', conversion_factor: 1.0, warehouse: '', valuation_rate: 0, qty: 0, rate: 0, amount: 0 }]);
          }

        }
      } catch (error) {
        console.error("Error fetching opportunity details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOpportunityDetails();
    fetchAttachments();
  }, [id]);


  // 🟢 പുതിയ ഫങ്ഷൻ: എണ്ണം എടുക്കാൻ
  useEffect(() => {
    const fetchCounts = async () => {
      if (!id || id === 'new') return;
      try {
        const token = localStorage.getItem('access_token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const quotRes = await fetch(`${API_BASE_URL}/quotations`, { headers });
        if (quotRes.ok) {
          const quotData = await quotRes.json();
          const allQuots = Array.isArray(quotData) ? quotData : (quotData.data || []);
          const linkedQuots = allQuots.filter(q => String(q.opportunity) === String(id) || String(q.opportunity_id) === String(id));
          setQuotationCount(linkedQuots.length);
        }

        // 2. Customers എണ്ണം എടുക്കാൻ (Opportunity-യിൽ നിന്ന് Customer ആയവരുടെ എണ്ണം)
        // Customer model does not have opportunity_id, so a customer is linked if this Opportunity is for a Customer
        const oppRes = await fetch(`${API_BASE_URL}/opportunities/${id}`, { headers });
        if (oppRes.ok) {
          const oppData = await oppRes.json();
          setCustomerCount(oppData.opportunity_from === 'Customer' ? 1 : 0);
        }

      } catch (error) {
        console.error("Error fetching connection counts:", error);
      }
    };

    fetchCounts();
  }, [id, activeTab]); // activeTab മാറുമ്പോഴും റിഫ്രഷ് ആവാൻ



  // Fetch all dropdown options (same as modal)
  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const url = `${API_BASE_URL}/currencies?t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}`, 'Cache-Control': 'no-cache' }
        });
        if (response.ok) {
          const data = await response.json();
          const rawCurrencies = data.currencies || data.data || data.message || (Array.isArray(data) ? data : []);
          setCurrencyOptions(rawCurrencies.map(c => c.name || c.currency_name || c));
        }
      } catch (error) { console.error(error); }
    };
    fetchCurrencies();
  }, []);

  useEffect(() => {
    const fetchTerritories = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const url = `${API_BASE_URL}/territories?t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}`, 'Cache-Control': 'no-cache' }
        });
        if (response.ok) {
          const data = await response.json();
          const rawTerritories = data.territories || data.data || data.message || (Array.isArray(data) ? data : []);
          setTerritoryOptions(rawTerritories.map(t => t.name || t.territory_name || t));
        }
      } catch (error) { console.error(error); }
    };
    fetchTerritories();
  }, []);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const url = `${API_BASE_URL}/countries?t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}`, 'Cache-Control': 'no-cache' }
        });
        if (response.ok) {
          const data = await response.json();
          const rawCountries = data.countries || data.data || data.message || (Array.isArray(data) ? data : []);
          setCountryOptions(rawCountries.map(c => c.name || c.country_name || c));
        }
      } catch (error) { console.error(error); }
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    const fetchStates = async () => {
      if (!formData.country) {
        setStateProvinceOptions([]);
        return;
      }
      try {
        const token = localStorage.getItem('access_token');
        const url = `${API_BASE_URL}/states?country=${formData.country}&t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}`, 'Cache-Control': 'no-cache' }
        });
        if (response.ok) {
          const data = await response.json();
          const rawStates = data.states || data.data || data.message || (Array.isArray(data) ? data : []);
          setStateProvinceOptions(rawStates.map(state => state.name || state.state_name || state));
        }
      } catch (error) { console.error(error); }
    };
    fetchStates();
  }, [formData.country]);

  useEffect(() => {
    const fetchMarketSegments = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/market-segments`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          const rawSegments = data.data || data.message || (Array.isArray(data) ? data : []);
          setMarketSegmentOptions(rawSegments.map(seg => seg.name || seg.market_segment || seg));
        }
      } catch (error) { console.error(error); }
    };
    fetchMarketSegments();
  }, []);

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/industries`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          const rawIndustries = data.data || data.message || (Array.isArray(data) ? data : []);
          setIndustryOptions(rawIndustries.map(ind => ind.name || ind.industry_name || ind));
        }
      } catch (error) { console.error(error); }
    };
    fetchIndustries();
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/users`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          const rawUsers = data.users || [];
          setOwnerOptions(rawUsers.map(user => ({
            email: user.email || user.name || user.id || "No Email",
            name: user.full_name || user.first_name || user.username || ""
          })));
        }
      } catch (error) { console.error(error); }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    const fetchOppTypes = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/opportunity-types`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setOppTypeOptions(data.length > 0 && typeof data[0] === 'object' ? data.map(item => item.name || item.id || "") : data);
          } else if (data && data.data && Array.isArray(data.data)) {
            setOppTypeOptions(data.data.map(item => item.name || item));
          }
        }
      } catch (error) { console.error(error); }
    };
    fetchOppTypes();
  }, []);

  useEffect(() => {
    const fetchLeadSources = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/sources`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setLeadSourceOptions(data.length > 0 && typeof data[0] === 'object' ? data.map(item => item.name || item.id || "") : data);
          } else if (data && data.data && Array.isArray(data.data)) {
            setLeadSourceOptions(data.data.map(item => item.name || item));
          }
        }
      } catch (error) { console.error(error); }
    };
    fetchLeadSources();
  }, []);

  useEffect(() => {
    const fetchSalesStages = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/sales-stages`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setStageOptions(data.length > 0 && typeof data[0] === 'object' ? data.map(item => item.name || item.id || "") : data);
          } else if (data && data.data && Array.isArray(data.data)) {
            setStageOptions(data.data.map(item => item.name || item));
          }
        }
      } catch (error) { console.error(error); }
    };
    fetchSalesStages();
  }, []);

  useEffect(() => {
    const fetchParties = async () => {
      const token = localStorage.getItem('access_token');
      const headers = { 'Authorization': `Bearer ${token}` };
      try {
        const leadRes = await fetch(`${API_BASE_URL}/leads`, { headers });
        if (leadRes.ok) {
          const leadData = await leadRes.json();
          let rawLeads = Array.isArray(leadData) ? leadData : (leadData?.data || []);
          setLeadFullData(rawLeads);
          let parsedLeads = rawLeads.map(l => l.name || l.first_name || l.id || l);
          setLeadOptions(parsedLeads);
        }

        const custRes = await fetch(`${API_BASE_URL}/customers`, { headers });
        if (custRes.ok) {
          const custData = await custRes.json();
          let rawCusts = Array.isArray(custData) ? custData : (custData?.data || []);
          setCustomerFullData(rawCusts);
          let parsedCusts = rawCusts.map(c => c.name || c.customer_name || c.id || c);
          setCustomerOptions(parsedCusts);
        }
      } catch (error) { console.error(error); }
    };
    fetchParties();
  }, []);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const url = `${API_BASE_URL}/companies?t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}`, 'Cache-Control': 'no-cache' }
        });

        if (response.ok) {
          const data = await response.json();
          const rawCompanies = data.companies || data.data || data.message || (Array.isArray(data) ? data : []);
          const companiesList = rawCompanies.map(c => c.name || c.company_name || c);
          setCompanyOptions(companiesList);
        } else {
          // 500 പോലുള്ള എറർ വന്നാൽ ആപ്പ് സേഫ് ആയി നിൽക്കാൻ ഇത് സഹായിക്കും
          console.warn(`Companies API returned an error: ${response.status}`);
          setCompanyOptions([]);
        }
      } catch (error) {
        // നെറ്റ്‍വർക്ക് പ്രശ്നങ്ങളോ മറ്റോ വന്നാൽ 
        console.error("Fetch companies failed:", error);
        setCompanyOptions([]);
      }
    };
    fetchCompanies();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const expectedRevenue = formData.dealValue && formData.probability
    ? (parseFloat(formData.dealValue) * parseFloat(formData.probability)) / 100
    : null;

  const formatRevenue = (val) => {
    if (isNaN(val)) return '—';
    const currencyCode = formData.currency ? formData.currency.toUpperCase().trim() : '';
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currencyCode,
        maximumFractionDigits: 0,
      }).format(val);
    } catch (error) {
      return `${currencyCode} ${Number(val).toLocaleString('en-IN')}`;
    }
  };

  const fetchAttachments = async () => {
    if (!id || id === 'new') return;
    setAttachmentsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/document-attachments/opportunities/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const fixedAttachments = data.map(att => ({
          ...att,
          url: att.url.replace('/api', '')
        }));
        setAttachments(fixedAttachments);
      } else if (response.status === 404) {
        // Route not yet implemented — silent fallback
        setAttachments([]);
      } else {
        console.warn(`Attachments API error: ${response.status}`);
        setAttachments([]);
      }
    } catch (error) {
      console.error("Failed to fetch attachments:", error);
      setAttachments([]);
    } finally {
      setAttachmentsLoading(false);
    }
  };


  const handleFileUpload = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const token = localStorage.getItem('access_token');
    const formData = new FormData();
    formData.append('file', files[0]);

    setAttachmentsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/document-attachments/opportunities/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (response.ok) {
        const newAttachment = await response.json();
        const fixedAttachment = {
          ...newAttachment,
          url: newAttachment.url.replace('/api', '')
        };
        setAttachments(prev => [...prev, fixedAttachment]);
        event.target.value = '';
        alert('File uploaded successfully!');
      } else {
        const error = await response.json();
        alert(error.detail || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Network error during upload");
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm("Are you sure you want to delete this attachment?")) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/document-attachments/${attachmentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setAttachments(prev => prev.filter(a => a.id !== attachmentId));
        alert('Attachment deleted successfully');
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to delete attachment");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Network error during delete");
    }
  };



  const filteredSearchOptions = addressOptions.filter(addr =>
    addr.address_title?.toLowerCase().includes(addressSearchQuery.toLowerCase()) ||
    addr.city?.toLowerCase().includes(addressSearchQuery.toLowerCase())
  );

  const selectExistingAddressRow = (selectedAddr) => {
    if (!addresses.some(a => a.id === selectedAddr.id || a.address_title === selectedAddr.address_title)) {
      setAddresses(prev => [...prev, {
        address_id: selectedAddr.id,
        address_title: selectedAddr.address_title,
        city: selectedAddr.city,
        country: selectedAddr.country,
        address_type: selectedAddr.address_type || "Office",
        is_primary_address: selectedAddr.is_primary_address || false,
        is_shipping_address: selectedAddr.is_shipping_address || false
      }]);
    }
    setAddressSearchQuery('');
    setShowAddressDropdown(false);
  };

  const updateAddressField = (index, field, value) => {
    setAddresses(prev => prev.map((addr, i) => (i === index ? { ...addr, [field]: value } : addr)));
  };

  const launchDirectAddressCreationForm = () => {
    setShowAddressDropdown(false);
    setShowAddressModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        series: formData.series,
        title: formData.title,
        opportunity_from: formData.opportunityFrom,
        lead_name: formData.leadName,
        status: formData.status,
        visit_id: formData.visitId,
        company: formData.company,
        contact_person: formData.contactPerson,
        job_title: formData.jobTitle,
        contact_email: formData.contactEmail,

        contact_phone: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}` : '',
        primary_contact_number: formData.primaryContactNumber ? `${formData.primaryContactCode || ''} ${formData.primaryContactNumber}` : '',
        alternative_number: formData.alternativeNumber ? `${formData.alternativeNumberCode || ''} ${formData.alternativeNumber}` : '',
        whatsapp: formData.whatsapp ? `${formData.whatsappCode || ''} ${formData.whatsapp}` : '',

        opportunity_date: formData.opportunityDate || null,
        deal_value: formData.dealValue ? parseFloat(formData.dealValue) : 0,
        currency: formData.currency,
        stage: formData.stage,
        probability: formData.probability ? parseFloat(formData.probability) : 0,
        closing_date: formData.closingDate || null,
        loss_reason: formData.stage === "Closed Lost" ? formData.lossReason : '',
        pipeline: formData.pipeline,
        opportunity_type: formData.opportunityType,
        source: formData.leadSource,
        opportunity_owner: formData.opportunityOwner,
        assigned_to: formData.assignedTo,
        priority: formData.priority,
        no_of_employees: formData.noOfEmployees,
        industry: formData.industry,
        city: formData.city,
        annual_revenue: formData.annualRevenue ? parseFloat(formData.annualRevenue) : 0,
        market_segment: formData.marketSegment,
        state_province: formData.stateProvince,
        website: formData.website,
        country: formData.country,
        territory: formData.territory,
        print_language: formData.printLanguage,
        addresses: addresses.length > 0 ? addresses : [],
        address: formData.address,
        products: formData.products,
        tags: formData.tags,
        notes: formData.notes,
        items: items.map(item => ({
          item_code: item.item_code || item.itemCode,
          description: item.description || item.item_name || '',
          qty: item.qty,
          rate: item.rate,
          amount: item.qty * item.rate
        }))
      };

      const response = await fetch(`${API_BASE_URL}/opportunities/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Opportunity successfully updated!");
        navigate(-1);
      } else {
        alert("Failed to update opportunity.");
      }
    } catch (error) {
      console.error("Error updating opportunity:", error);
      alert("An error occurred while updating.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f4f5fa', fontFamily: "'DM Sans', sans-serif" }}>Loading Details...</div>;
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="page-container">
        {/* ── HEADER ── */}
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button type="button" className="back-btn" onClick={() => navigate(-1)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            </button>
            <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: "24px", fontWeight: 700, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "10px" }}>
              {formData.company || "Company Name"}
              <span style={{ fontSize: "14px", color: "#64748b", fontWeight: 400, fontFamily: "'Inter', sans-serif", borderLeft: "1px solid #cbd5e1", paddingLeft: "10px" }}>
                {formData.title || formData.series}
              </span>
            </h2>
          </div>

          {/* 👇 ബട്ടണുകൾ ഒന്നിച്ച് നിർത്താൻ പുതിയ flex div 👇 */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>

            {/* Create Button Menu */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setIsTopCreateMenuOpen(!isTopCreateMenuOpen)}
                style={{
                  display: "flex", alignItems: "center", gap: "6px",
                  padding: "8px 16px", background: "#f8fafc", border: "1px solid #cbd5e1",
                  borderRadius: "8px", fontSize: "14px", fontWeight: "600",
                  color: "#0f172a", cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#f1f5f9"; e.currentTarget.style.borderColor = "#94a3b8"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#cbd5e1"; }}
              >
                <span>+ Create</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isTopCreateMenuOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.2s" }}>
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>

              {/* Dropdown Menu */}
              {isTopCreateMenuOpen && (
                <>
                  <div
                    onClick={() => setIsTopCreateMenuOpen(false)}
                    style={{ position: "fixed", inset: 0, zIndex: 99998 }}
                  ></div>
                  <div style={{
                    position: "absolute", top: "100%", right: 0, marginTop: "8px",
                    background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.15)", minWidth: "160px",
                    zIndex: 99999, overflow: "hidden", display: "flex", flexDirection: "column"
                  }}>
                    <div
                      onClick={() => {
                        setIsTopCreateMenuOpen(false);
                        const customerData = {
                          customer_name: formData.leadName || formData.company,
                          customer_type: 'Individual',
                          customer_group: '',
                          territory: formData.territory || 'All Territories',
                          email_id: formData.contactEmail || '',
                          mobile_no: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}` : '',
                          primary_contact_number: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}` : '',
                          opportunity_id: id
                        };
                        sessionStorage.setItem('customerPrefillData', JSON.stringify(customerData));
                        navigate(`/customers/new?opportunity_id=${id}`);
                      }}
                      style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", color: "#1e293b", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                      onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                      onMouseLeave={(e) => e.target.style.background = "transparent"}
                    >
                      Customer
                    </div>
                    <div
                      onClick={() => {
                        setIsTopCreateMenuOpen(false);
                        const quotationData = {
                          opportunity_id: id,
                          lead_id: formData.opportunityFrom === 'Lead' ? formData.leadId : null,
                          party: formData.opportunityFrom === 'Lead' ? formData.leadId : (formData.leadName || formData.company),
                          customer_name: formData.leadName || formData.company,
                          company: formData.company,
                          email: formData.contactEmail,
                          phone: formData.contactPhone,
                          currency: formData.currency || '',
                          territory: formData.territory || '',
                          sales_person: formData.assignedTo || '',
                          addresses: addresses || []
                        };
                        sessionStorage.setItem('quotationPrefillData', JSON.stringify(quotationData));
                        sessionStorage.removeItem('quotationCreateFormState');
                        sessionStorage.removeItem('fetchedOpportunityId');
                        navigate(`/quotations/new?opportunity_id=${id}`);
                      }}
                      style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", color: "#1e293b", cursor: "pointer" }}
                      onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                      onMouseLeave={(e) => e.target.style.background = "transparent"}
                    >
                      Quotation
                    </div>
                  </div>
                </>
              )}
            </div>
            {/* 👆 Create Menu അവസാനിക്കുന്നു 👆 */}



            {/* 👇 പുതിയ Three Dot Menu 👇 */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  height: "38px", width: "38px", background: "#ffffff",
                  border: "1px solid #cbd5e1", borderRadius: "8px",
                  color: "#475569", cursor: "pointer", transition: "all 0.2s"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#94a3b8"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "#ffffff"; e.currentTarget.style.borderColor = "#cbd5e1"; }}
              >
                {/* 3 Dots SVG Icon */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="1"></circle>
                  <circle cx="12" cy="5" r="1"></circle>
                  <circle cx="12" cy="19" r="1"></circle>
                </svg>
              </button>

              {/* Three Dot Dropdown Menu */}
              {isMoreMenuOpen && (
                <>
                  <div onClick={() => setIsMoreMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 99998 }}></div>
                  <div style={{
                    position: "absolute", top: "100%", right: 0, marginTop: "8px",
                    background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.15)", minWidth: "160px",
                    zIndex: 99999, overflow: "hidden", display: "flex", flexDirection: "column"
                  }}>

                    {/* 1. Customize Form */}
                    <div
                      onClick={() => { setIsMoreMenuOpen(false); setIsCustomizeMode(true); }}
                      style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", color: "#1e293b", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                      onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                      onMouseLeave={(e) => e.target.style.background = "transparent"}
                    >
                      <span>⚙️</span> Customize Form
                    </div>

                    {/* 2. Print */}
                    <div
                      onClick={() => { setIsMoreMenuOpen(false); window.print(); }}
                      style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", color: "#1e293b", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                      onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                      onMouseLeave={(e) => e.target.style.background = "transparent"}
                    >
                      <span>🖨️</span> Print
                    </div>

                    {/* 3. Delete */}
                    <div
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        if (window.confirm("Are you sure you want to delete this Opportunity?")) {
                          // നിങ്ങളുടെ delete ലോജിക് ഇവിടെ നൽകുക
                          console.log("Delete triggered");
                        }
                      }}
                      style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", color: "#ef4444", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", borderTop: "1px solid #f1f5f9" }}
                      onMouseEnter={(e) => e.target.style.background = "#fef2f2"}
                      onMouseLeave={(e) => e.target.style.background = "transparent"}
                    >
                      <span>🗑️</span> Delete
                    </div>

                  </div>
                </>
              )}


            </div>
            {/* 👆 Three Dot Menu തീർന്നു 👆 */}


            <div style={{ width: "1px", height: "24px", background: "#cbd5e1", margin: "0 4px" }} />

            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)} disabled={isSaving} style={{ height: '38px', padding: '0 16px', fontSize: '13px' }}>
              Cancel
            </button>

            <button type="button" className="btn btn-primary" onClick={handleUpdate} disabled={isSaving} style={{ height: '38px', padding: '0 16px', fontSize: '13px' }}>
              {isSaving ? "Saving..." : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><polyline points="20 6 9 17 4 12" /></svg>
                  Update
                </>
              )}
            </button>




          </div>
        </div>




        <div style={{ display: 'flex', flex: 1, minHeight: '0' }}>

          {/* 👇 PASTE LEFT PANEL HERE 👇 */}
          <div className="left-panel">
            {/* Avatar Section */}
            <div className="avatar-box">
              <div
                className="avatar-circle"
                title={companyNameForAvatar}
              >
                <div style={{ fontSize: '44px', fontWeight: 700, lineHeight: 1 }}>
                  {initials}
                </div>
                <div style={{ fontSize: '12px', fontWeight: 500, maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '4px' }}>
                  {companyNameForAvatar.substring(0, 16)}
                </div>
              </div>
            </div>

            <div className="sidebar-tabs">
              {/* ആദ്യത്തെ 3 ടാബുകൾ (Details, Address, Items) */}
              {['Details', 'Address', 'Items'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`sidebar-tab-button ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}

              {/* 👇 4. Connections (Dropdown in Sidebar) 👇 */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <button
                  type="button"
                  className={`sidebar-tab-button ${activeTab === 'Connections' ? 'active' : ''}`}
                  onClick={() => setIsSidebarConnectionsOpen(!isSidebarConnectionsOpen)}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}
                >
                  Connections
                  <ChevronDown
                    size={16}
                    style={{ transform: isSidebarConnectionsOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.2s" }}
                  />
                </button>

                {/* ഡ്രോപ്പ്ഡൗൺ വിരിയുമ്പോൾ വരുന്ന ഭാഗം */}
                {isSidebarConnectionsOpen && (
                  <div style={{ display: "flex", flexDirection: "column", paddingLeft: "16px", marginTop: "4px", gap: "4px" }}>

                    {/* Customer */}
                    <div
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <span onClick={() => { sessionStorage.setItem('returnToOppScreen', 'true'); navigate(`/customers?opportunity_id=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Customer</span>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{customerCount}</span>
                        <button type="button" onClick={(e) => {
                          e.stopPropagation();
                          const customerData = {
                            customer_name: formData.leadName || formData.company,
                            customer_type: 'Individual',
                            customer_group: '',
                            territory: formData.territory || 'All Territories',
                            email_id: formData.contactEmail || '',
                            mobile_no: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}` : '',
                            primary_contact_number: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}` : '',
                            opportunity_id: id
                          };
                          sessionStorage.setItem('customerPrefillData', JSON.stringify(customerData));
                          navigate(`/customers/new?opportunity_id=${id}`);
                        }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                      </div>
                    </div>

                    {/* Quotation */}
                    <div
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <span onClick={() => { sessionStorage.setItem('returnToOppScreen', 'true'); navigate(`/quotations?opportunity_id=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Quotation</span>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{quotationCount}</span>
                        <button type="button" onClick={(e) => { e.stopPropagation(); sessionStorage.removeItem('quotationCreateFormState'); sessionStorage.removeItem('fetchedOpportunityId'); navigate(`/quotations/new?opportunity_id=${id}`); }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                      </div>
                    </div>

                  </div>
                )}
              </div>
              {/* 👆 Connections Dropdown കഴിഞ്ഞു 👆 */}
            </div>

            {/* Meta Items */}
            <div className="meta-items">

              <RecordSidebar
                doctype="opportunities"
                docId={id}
                assignedTo={formData.assignedTo || ""}
                onAssignedTo={(email) => setFormData(prev => ({ ...prev, assignedTo: email }))}
                ownerOptions={ownerOptions}
                tags={formData.tags || ""}
                onTagsChange={(newTags) => {
                  setFormData(prev => ({ ...prev, tags: newTags }));
                  autoSaveTags(newTags);
                }}
                onShareClick={() => setShowShareModal(true)}
                sharedWith={[]}
                onAddToDoClick={() => setShowAddToDoModal(true)}
              />

              <div className="meta-divider" />

              {/* Footer Stats */}
              <div className="meta-footer">
                <div style={{ display: 'flex', gap: '20px', fontSize: '14px', color: '#64748b' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Heart size={16} />
                    <span>0</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MessageSquare size={16} />
                    <span>0</span>
                  </div>
                </div>

                {/* <button className="follow-btn" style={{ marginTop: '16px' }}>
                  FOLLOW
                </button> */}
              </div>
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', overflowX: 'hidden', height: 'calc(100vh - 64px)', minWidth: 0 }}>







            {/* <div className="tabs-container">
          {['Details', 'Address', 'Items'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`tab-button ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div> */}

            {activeTab === "Details" ? (
              <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
                <div className="page-body">
                  <div className="two-column-dashboard">
                    {/* LEFT COLUMN */}
                    <div className="dashboard-column">
                      {/* Section 1: Opportunity Details */}
                      <div className="form-section-card">
                        <div className="section-title-wrapper">
                          <div className="section-icon">1</div>
                          <div className="section-title">Opportunity Details</div>
                        </div>
                        <div className="four-col-grid">
                          <div className="form-group">
                            <label>Series <span className="required-star">*</span></label>
                            <ClickToCopy text={formData.series} disabled={formData.status === "Closed" || formData.status === "Lost" || false}>
                              <select name="series" value={formData.series} onChange={handleChange} required style={{ appearance: "auto" }}>
                                <option value="CRM-OPP-.YYYY.-">CRM-OPP-.YYYY.-</option>
                                <option value="CRM-OPP-.YYYY.-.#####">CRM-OPP-.YYYY.-.#####</option>
                                <option value="CRM-OPP-.YYYYMM.-">CRM-OPP-.YYYYMM.-</option>
                                <option value="CRM-OPP-.YYYYMM.-.#####">CRM-OPP-.YYYYMM.-.#####</option>
                              </select>
                            </ClickToCopy>
                          </div>

                          <div className="form-group">
                            <label>Opportunity Date</label>
                            <input
                              type="date"
                              name="opportunityDate"
                              value={formData.opportunityDate}
                              onChange={handleChange}
                              onClick={(e) => e.target.showPicker && e.target.showPicker()} /* 👈 ക്ലിക്ക് ചെയ്യുമ്പോൾ കലണ്ടർ വരാൻ */
                              style={{ cursor: "pointer" }} /* 👈 മൗസ് ഐക്കൺ പോയിന്റർ ആകാൻ */
                            />
                          </div>


                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Opportunity From <span className="required-star">*</span></label>
                            <div
                              onClick={() => setIsOppFromDropdownOpen(!isOppFromDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isOppFromDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.opportunityFrom ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isOppFromDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.opportunityFrom || "Select..."}
                            </div>
                            {isOppFromDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                              }}>

                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1 }}>
                                  {oppFromOptionsList.filter(opt => opt.label.toLowerCase().includes(oppFromSearchTerm.toLowerCase())).map((opt, index) => (
                                    <div key={index} onClick={() => { if (formData.opportunityFrom !== opt.label) { setFormData(prev => ({ ...prev, opportunityFrom: opt.label, leadName: "" })); } else { setFormData(prev => ({ ...prev, opportunityFrom: opt.label })); } setIsOppFromDropdownOpen(false); setOppFromSearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                                      <div style={{ fontSize: "14px", fontWeight: formData.opportunityFrom === opt.label ? "700" : "600", color: "#0f172a" }}>{opt.label}</div>
                                      <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>{opt.category}</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>




                          {/* CORRECTED PARTY DROPDOWN - NOW AUTO-FILLS ALL FIELDS */}
                          <div className="form-group" style={{ position: "relative" }}>
                            <label>
                              {formData.opportunityFrom === 'Customer' ? 'Customer' : 'Lead'}
                              <span className="required-star"> *</span>
                            </label>

                            <ClickToCopy text={formData.leadName} disabled={formData.status === "Closed" || formData.status === "Lost" || false}>
                              <div
                                onClick={() => setIsPartyDropdownOpen(!isPartyDropdownOpen)}
                                style={{
                                  height: "44px", padding: "0 16px",
                                  border: `1px solid ${isPartyDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                  borderRadius: "8px", fontSize: "14px",
                                  color: formData.leadName ? "#1e293b" : "#94a3b8",
                                  background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                  boxShadow: isPartyDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none",
                                  transition: "all 0.2s ease"
                                }}
                              >
                                {formData.leadName || (formData.opportunityFrom === 'Customer' ? "Select Customer..." : "Select Lead...")}
                              </div>
                            </ClickToCopy>

                            {isPartyDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px",
                                background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px",
                                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50
                              }}>


                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {(formData.opportunityFrom === 'Customer' ? customerOptions : leadOptions)
                                    .filter(item => item?.toLowerCase().includes(partySearchTerm.toLowerCase()))
                                    .map((item, index) => {
                                      let mappedCompany = "";
                                      let additionalData = {};

                                      if (formData.opportunityFrom === 'Customer') {
                                        const custObj = customerFullData.find(c => (c.name || c.customer_name || c.id || c) === item);
                                        if (custObj) {
                                          mappedCompany = custObj.company || custObj.customer_name || "";
                                          additionalData = {
                                            contactEmail: custObj.email_id || custObj.email || "",
                                            contactPhone: custObj.mobile_no || custObj.phone || "",
                                            territory: custObj.territory || formData.territory,
                                            website: custObj.website || "",
                                            city: custObj.city || "",
                                            stateProvince: custObj.state_province || custObj.state || formData.stateProvince,
                                            country: custObj.country || formData.country,
                                            leadSource: custObj.source || custObj.lead_source || formData.leadSource,
                                            industry: custObj.industry || formData.industry,
                                            marketSegment: custObj.market_segment || custObj.marketSegment || formData.marketSegment,
                                          };
                                        }
                                      } else {
                                        const leadObj = leadFullData.find(l => (l.name || l.first_name || l.id || l) === item);
                                        if (leadObj) {
                                          mappedCompany = leadObj.organization_name || leadObj.organizationName || leadObj.company || "";
                                          additionalData = {
                                            contactPerson: `${leadObj.first_name || ""} ${leadObj.last_name || ""}`.trim(),
                                            contactEmail: leadObj.email_id || leadObj.email || "",
                                            contactPhone: leadObj.mobile_no || leadObj.phone || "",
                                            territory: leadObj.territory || formData.territory,
                                            industry: leadObj.industry || formData.industry,
                                            marketSegment: leadObj.market_segment || leadObj.marketSegment || formData.marketSegment,
                                            country: leadObj.country || formData.country,
                                            stateProvince: leadObj.state_province || leadObj.state || formData.stateProvince,
                                            leadSource: leadObj.source || leadObj.lead_source || formData.leadSource,
                                            noOfEmployees: leadObj.no_of_employees || formData.noOfEmployees,
                                            annualRevenue: leadObj.annual_revenue || formData.annualRevenue,
                                            website: leadObj.website || "",
                                            city: leadObj.city || "",
                                          };
                                        }
                                      }

                                      return (
                                        <div
                                          key={index}
                                          onClick={() => {
                                            setFormData(prev => ({
                                              ...prev,
                                              leadName: item,
                                              title: item,
                                              company: mappedCompany || prev.company,
                                              ...additionalData
                                            }));
                                            setIsPartyDropdownOpen(false);
                                            setPartySearchTerm("");
                                          }}
                                          style={{
                                            padding: "10px 16px", fontSize: "14px", color: "#334155",
                                            cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                                            fontWeight: formData.leadName === item ? "700" : "500"
                                          }}
                                          onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                          onMouseLeave={(e) => e.target.style.background = "transparent"}
                                        >
                                          {item}
                                        </div>
                                      );
                                    })}
                                </div>
                              </div>
                            )}
                          </div>




                          <div className="form-group">
                            <label>Opportunity Title <span className="required-star">*</span></label>
                            <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Acme Corp — Enterprise License" />
                          </div>

                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Company <span className="required-star">*</span></label>
                            <div onClick={() => setIsCompanyDropdownOpen(!isCompanyDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isCompanyDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.company ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isCompanyDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.company || "Select Company..."}
                            </div>
                            {isCompanyDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column" }}>

                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {companyOptions.filter(opt => opt?.toLowerCase().includes(companySearchTerm.toLowerCase())).map((opt, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, company: opt })); setIsCompanyDropdownOpen(false); setCompanySearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px", fontSize: "14px", fontWeight: formData.company === opt ? "700" : "600", color: "#0f172a", background: formData.company === opt ? "#f1f5f9" : "transparent" }} onMouseEnter={(e) => { if (formData.company !== opt) e.currentTarget.style.background = "#f8fafc" }} onMouseLeave={(e) => { if (formData.company !== opt) e.currentTarget.style.background = "transparent" }}>{opt}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div onClick={() => { setIsCompanyDropdownOpen(false); navigate('/companies/new'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}><span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new Company</div>
                                  <div onClick={() => { setIsCompanyDropdownOpen(false); setIsCompanyAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="form-group">
                            <label>Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} style={{ appearance: "auto" }}>
                              <option value="Open">Open</option>
                              <option value="Quotation">Quotation</option>
                              <option value="Converted">Converted</option>
                              <option value="Lost">Lost</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label>Contact Person</label>
                            <ClickToCopy text={formData.contactPerson} disabled={formData.status === "Closed" || formData.status === "Lost" || false}>
                              <input type="text" name="contactPerson" value={formData.contactPerson} onChange={handleChange} placeholder="Primary contact" />
                            </ClickToCopy>
                          </div>
                          <div className="form-group">
                            <label>Job Title</label>
                            <input
                              type="text"
                              name="jobTitle"
                              value={formData.jobTitle || ''}
                              onChange={handleChange}
                              placeholder="e.g. Sales Manager"
                            />
                          </div>
                          <div className="form-group">
                            <label>Contact Email</label>
                            <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} placeholder="email@example.com" />
                          </div>
                          {/* 1. Contact Phone */}


                          {/* 1. Contact Phone */}
                          <div className="form-group">
                            <label>Contact Phone</label>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <select
                                name="contactPhoneCode"
                                value={formData.contactPhoneCode || ''}
                                onChange={handleChange}
                                style={{ width: "60px", height: "44px", padding: "0 8px", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc", outline: "none", color: "#475569", fontSize: "14px" }}
                              >
                                {[...new Set([formData.contactPhoneCode || '', ''])].filter(c => c !== null && c !== undefined).map((code, idx) => (
                                  <option key={idx} value={code || ''}>{code || '+XX'}</option>
                                ))}
                              </select>
                              <input
                                type="tel"
                                name="contactPhone"
                                value={formData.contactPhone || ''}
                                onChange={handleChange}
                                placeholder="XXXXX XXXXX"
                                style={{ flex: 1 }}
                              />
                            </div>
                          </div>

                          {/* 2. Primary Contact Number */}
                          <div className="form-group">
                            <label>Primary Contact Number</label>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <select
                                name="primaryContactCode"
                                value={formData.primaryContactCode || ''}
                                onChange={handleChange}
                                style={{ width: "60px", height: "44px", padding: "0 8px", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc", outline: "none", color: "#475569", fontSize: "14px" }}
                              >
                                {[...new Set([formData.primaryContactCode || '', ''])].filter(c => c !== null && c !== undefined).map((code, idx) => (
                                  <option key={idx} value={code || ''}>{code || '+XX'}</option>
                                ))}
                              </select>
                              <input
                                type="tel"
                                name="primaryContactNumber"
                                value={formData.primaryContactNumber || ''}
                                onChange={handleChange}
                                placeholder="XXXXX XXXXX"
                                style={{ flex: 1 }}
                              />
                            </div>
                          </div>

                          {/* 3. Alternative Number */}
                          <div className="form-group">
                            <label>Alternative Number</label>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <select
                                name="alternativeNumberCode"
                                value={formData.alternativeNumberCode || ''}
                                onChange={handleChange}
                                style={{ width: "60px", height: "44px", padding: "0 8px", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc", outline: "none", color: "#475569", fontSize: "14px" }}
                              >
                                {[...new Set([formData.alternativeNumberCode || '', ''])].filter(c => c !== null && c !== undefined).map((code, idx) => (
                                  <option key={idx} value={code || ''}>{code || '+XX'}</option>
                                ))}
                              </select>
                              <input
                                type="tel"
                                name="alternativeNumber"
                                value={formData.alternativeNumber || ''}
                                onChange={handleChange}
                                placeholder="XXXXX XXXXX"
                                style={{ flex: 1 }}
                              />
                            </div>
                          </div>

                          {/* 4. WhatsApp */}
                          <div className="form-group">
                            <label>WhatsApp</label>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <select
                                name="whatsappCode"
                                value={formData.whatsappCode || ''}
                                onChange={handleChange}
                                style={{ width: "60px", height: "44px", padding: "0 8px", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc", outline: "none", color: "#475569", fontSize: "14px" }}
                              >
                                {[...new Set([formData.whatsappCode || '', ''])].filter(c => c !== null && c !== undefined).map((code, idx) => (
                                  <option key={idx} value={code || ''}>{code || '+XX'}</option>
                                ))}
                              </select>
                              <input
                                type="tel"
                                name="whatsapp"
                                value={formData.whatsapp || ''}
                                onChange={handleChange}
                                placeholder="XXXXX XXXXX"
                                style={{ flex: 1 }}
                              />
                            </div>
                          </div>



                        </div>
                      </div>

                      {/* Section 2: Deal Information */}
                      <div className="form-section-card">
                        <div className="section-title-wrapper">
                          <div className="section-icon">2</div>
                          <div className="section-title">Deal Information</div>
                        </div>
                        <div className="four-col-grid">
                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Territory</label>
                            <div onClick={() => setIsTerritoryDropdownOpen(!isTerritoryDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isTerritoryDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.territory ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isTerritoryDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.territory || "e.g. All Territories"}
                            </div>
                            {isTerritoryDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column" }}>

                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {territoryOptions.filter(opt => opt?.toLowerCase().includes(territorySearchTerm.toLowerCase())).map((opt, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, territory: opt })); setIsTerritoryDropdownOpen(false); setTerritorySearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px", fontSize: "14px", fontWeight: formData.territory === opt ? "700" : "600", color: "#0f172a", background: formData.territory === opt ? "#f1f5f9" : "transparent" }} onMouseEnter={(e) => { if (formData.territory !== opt) e.currentTarget.style.background = "#f8fafc" }} onMouseLeave={(e) => { if (formData.territory !== opt) e.currentTarget.style.background = "transparent" }}>{opt}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div onClick={() => { setIsTerritoryDropdownOpen(false); navigate('/territories/new'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}><span>+</span> Create a new Territory</div>
                                  <div onClick={() => { setIsTerritoryDropdownOpen(false); setIsTerritoryAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Currency</label>
                            <div onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isCurrencyDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.currency ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isCurrencyDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.currency || "Select Currency..."}
                            </div>
                            {isCurrencyDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {currencyOptions.filter(opt => opt?.toLowerCase().includes(currencySearchTerm.toLowerCase())).map((opt, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, currency: opt })); setIsCurrencyDropdownOpen(false); setCurrencySearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px", fontSize: "14px", fontWeight: formData.currency === opt ? "700" : "600", color: "#0f172a", background: formData.currency === opt ? "#f1f5f9" : "transparent" }} onMouseEnter={(e) => { if (formData.currency !== opt) e.currentTarget.style.background = "#f8fafc" }} onMouseLeave={(e) => { if (formData.currency !== opt) e.currentTarget.style.background = "transparent" }}>{opt}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div onClick={() => { setIsCurrencyDropdownOpen(false); navigate('/currencies/new'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}><span>+</span> Create a new Currency</div>
                                  <div onClick={() => { setIsCurrencyDropdownOpen(false); setIsCurrencyAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Sales Stage</label>
                            <div onClick={() => setIsStageDropdownOpen(!isStageDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isStageDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.stage ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isStageDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.stage || "Select a stage..."}
                            </div>
                            {isStageDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50 }}>
                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {stageOptions.filter(s => s?.toLowerCase().includes(stageSearchTerm.toLowerCase())).map((s, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, stage: s })); setIsStageDropdownOpen(false); setStageSearchTerm(""); }} style={{ padding: "10px 16px", fontSize: "14px", color: "#334155", cursor: "pointer", borderBottom: "1px solid #f1f5f9", fontWeight: formData.stage === s ? "700" : "500" }} onMouseEnter={(e) => e.target.style.background = "#f8fafc"} onMouseLeave={(e) => e.target.style.background = "transparent"}>{s}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", borderBottomLeftRadius: "8px", borderBottomRightRadius: "8px" }}>
                                  <div onClick={() => { setIsStageDropdownOpen(false); navigate('/sales-stages/create'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "8px" }}><span>+</span> Create a new Sales Stage</div>
                                  <div onClick={() => { setIsStageDropdownOpen(false); setIsStageAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#099268", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="form-group">
                            <label>Probability (%)</label>
                            <input type="number" name="probability" min="0" max="100" value={formData.probability} onChange={handleChange} placeholder="0" />
                          </div>

                          <div className="form-group">
                            <label>Opportunity Amount</label>
                            <input type="number" name="dealValue" className="revenue-input" value={formData.dealValue || ''} onChange={handleChange} placeholder="Enter Amount" />
                          </div>

                          <div className="form-group">
                            <label>Closing Date <span className="required-star">*</span></label>
                            <input type="date" name="closingDate" value={formData.closingDate} onChange={handleChange} min={new Date().toISOString().split('T')[0]} required />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="dashboard-column">
                      {/* Section 3: Source & Assignment */}
                      <div className="form-section-card">
                        <div className="section-title-wrapper">
                          <div className="section-icon">3</div>
                          <div className="section-title">Source &amp; Assignment</div>
                        </div>
                        <div className="four-col-grid">

                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Lead Source</label>
                            <div onClick={() => setIsDropdownOpen(!isDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.leadSource ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.leadSource || "Select source..."}
                            </div>
                            {isDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden" }}>
                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {leadSourceOptions.filter(source => source?.toLowerCase().includes(searchTerm.toLowerCase())).map((source, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, leadSource: source })); setIsDropdownOpen(false); setSearchTerm(""); }} style={{ padding: "10px 16px", fontSize: "14px", color: "#334155", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }} onMouseEnter={(e) => e.target.style.background = "#f8fafc"} onMouseLeave={(e) => e.target.style.background = "transparent"}>{source}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
                                  <div onClick={() => { setIsDropdownOpen(false); setIsAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer" }} onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}>Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Opportunity Type</label>
                            <div onClick={() => setIsOppTypeDropdownOpen(!isOppTypeDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isOppTypeDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.opportunityType ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isOppTypeDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.opportunityType || "Select type..."}
                            </div>
                            {isOppTypeDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden" }}>
                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {oppTypeOptions.filter(type => type?.toLowerCase().includes(oppTypeSearchTerm.toLowerCase())).map((type, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, opportunityType: type })); setIsOppTypeDropdownOpen(false); setOppTypeSearchTerm(""); }} style={{ padding: "10px 16px", fontSize: "14px", color: "#334155", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }} onMouseEnter={(e) => e.target.style.background = "#f8fafc"} onMouseLeave={(e) => e.target.style.background = "transparent"}>{type}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
                                  <div onClick={() => { setIsOppTypeDropdownOpen(false); navigate('/opportunity-types/create'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0" }} onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}>+ Create Opportunity Type</div>
                                  <div onClick={() => { setIsOppTypeDropdownOpen(false); setIsOppTypeAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer" }} onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}>Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Opportunity Owner</label>
                            <div onClick={() => setIsOwnerDropdownOpen(!isOwnerDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isOwnerDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.opportunityOwner ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isOwnerDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.opportunityOwner || "Select user..."}
                            </div>
                            {isOwnerDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1 }}>
                                  {ownerOptions.filter(opt => (opt.email && opt.email.toLowerCase().includes(ownerSearchTerm.toLowerCase())) || (opt.name && opt.name.toLowerCase().includes(ownerSearchTerm.toLowerCase()))).map((opt, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, opportunityOwner: opt.email })); setIsOwnerDropdownOpen(false); setOwnerSearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                                      <div style={{ fontSize: "14px", fontWeight: formData.opportunityOwner === opt.email ? "700" : "600", color: "#0f172a" }}>{opt.email}</div>
                                      <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>{opt.name}</div>
                                    </div>
                                  ))}
                                </div>
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div onClick={() => { setIsOwnerDropdownOpen(false); navigate('/users/create'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}><span>+</span> Create a new User</div>
                                  <div onClick={() => { setIsOwnerDropdownOpen(false); setIsOwnerAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Section 4: Organization Details */}
                      <div className="form-section-card">
                        <div className="section-title-wrapper">
                          <div className="section-icon">4</div>
                          <div className="section-title">Organization Details</div>
                        </div>
                        <div className="four-col-grid">
                          <div className="form-group">
                            <label>No of Employees</label>
                            <select name="noOfEmployees" value={formData.noOfEmployees} onChange={handleChange} style={{ appearance: "auto" }}>
                              <option value="">Select...</option>
                              <option value="1-10">1-10</option>
                              <option value="11-50">11-50</option>
                              <option value="51-200">51-200</option>
                              <option value="201-500">201-500</option>
                              <option value="500+">500+</option>
                            </select>
                          </div>
                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Industry</label>
                            <div onClick={() => setIsIndustryDropdownOpen(!isIndustryDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isIndustryDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.industry ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isIndustryDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.industry || "Select Industry..."}
                            </div>
                            {isIndustryDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1 }}>
                                  {industryOptions.filter(opt => opt?.toLowerCase().includes(industrySearchTerm.toLowerCase())).map((opt, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, industry: opt })); setIsIndustryDropdownOpen(false); setIndustrySearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9", fontSize: "14px", fontWeight: formData.industry === opt ? "700" : "600", color: "#0f172a" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>{opt}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div onClick={() => { setIsIndustryDropdownOpen(false); navigate('/industries/new'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}><span>+</span> Create a new Industry Type</div>
                                  <div onClick={() => { setIsIndustryDropdownOpen(false); setIsIndustryAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="form-group">
                            <label>Annual Revenue</label>
                            <input type="number" name="annualRevenue" value={formData.annualRevenue} onChange={handleChange} placeholder="0.00" />
                          </div>
                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Market Segment</label>
                            <div onClick={() => setIsMarketSegmentDropdownOpen(!isMarketSegmentDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isMarketSegmentDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.marketSegment ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isMarketSegmentDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.marketSegment || "Select Market Segment..."}
                            </div>
                            {isMarketSegmentDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {marketSegmentOptions.filter(opt => opt?.toLowerCase().includes(marketSegmentSearchTerm.toLowerCase())).map((opt, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, marketSegment: opt })); setIsMarketSegmentDropdownOpen(false); setMarketSegmentSearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px", fontSize: "14px", fontWeight: formData.marketSegment === opt ? "700" : "600", color: "#0f172a", background: formData.marketSegment === opt ? "#f1f5f9" : "transparent" }} onMouseEnter={(e) => { if (formData.marketSegment !== opt) e.currentTarget.style.background = "#f8fafc" }} onMouseLeave={(e) => { if (formData.marketSegment !== opt) e.currentTarget.style.background = "transparent" }}>{opt}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div onClick={() => { setIsMarketSegmentDropdownOpen(false); navigate('/market-segments/new'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}><span>+</span> Create a new Market Segment</div>
                                  <div onClick={() => { setIsMarketSegmentDropdownOpen(false); setIsMarketSegmentAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="form-group">
                            <label>Website</label>
                            <input type="text" name="website" value={formData.website} onChange={handleChange} placeholder="www.example.com" />
                          </div>






                          <div className="form-group" style={{ position: "relative" }}>
                            <label>Country</label>
                            <div onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isCountryDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.country ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isCountryDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.country || "e.g. United Arab Emirates"}
                            </div>
                            {isCountryDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {countryOptions.filter(opt => opt?.toLowerCase().includes(countrySearchTerm.toLowerCase())).map((opt, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, country: opt, stateProvince: "" })); setIsCountryDropdownOpen(false); setCountrySearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px", fontSize: "14px", fontWeight: formData.country === opt ? "700" : "600", color: "#0f172a", background: formData.country === opt ? "#f1f5f9" : "transparent" }} onMouseEnter={(e) => { if (formData.country !== opt) e.currentTarget.style.background = "#f8fafc" }} onMouseLeave={(e) => { if (formData.country !== opt) e.currentTarget.style.background = "transparent" }}>{opt}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div onClick={() => { setIsCountryDropdownOpen(false); setIsCountryAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="form-group" style={{ position: "relative" }}>
                            <label>{formData.country === "United Arab Emirates" ? "Emirate" : "State/Province"}</label>
                            <div onClick={() => setIsStateProvinceDropdownOpen(!isStateProvinceDropdownOpen)} style={{ height: "44px", padding: "0 16px", border: `1px solid ${isStateProvinceDropdownOpen ? "#099268" : "#cbd5e1"}`, borderRadius: "8px", fontSize: "14px", color: formData.stateProvince ? "#1e293b" : "#94a3b8", background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer", boxShadow: isStateProvinceDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease" }}>
                              {formData.stateProvince || "Select State/Province..."}
                            </div>
                            {isStateProvinceDropdownOpen && (
                              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {stateProvinceOptions.filter(opt => opt?.toLowerCase().includes(stateProvinceSearchTerm.toLowerCase())).map((opt, index) => (
                                    <div key={index} onClick={() => { setFormData(prev => ({ ...prev, stateProvince: opt })); setIsStateProvinceDropdownOpen(false); setStateProvinceSearchTerm(""); }} style={{ padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px", fontSize: "14px", fontWeight: formData.stateProvince === opt ? "700" : "600", color: "#0f172a", background: formData.stateProvince === opt ? "#f1f5f9" : "transparent" }} onMouseEnter={(e) => { if (formData.stateProvince !== opt) e.currentTarget.style.background = "#f8fafc" }} onMouseLeave={(e) => { if (formData.stateProvince !== opt) e.currentTarget.style.background = "transparent" }}>{opt}</div>
                                  ))}
                                </div>
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div onClick={() => { setIsStateProvinceDropdownOpen(false); navigate('/states/new'); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}><span>+</span> Create a new State/Province</div>
                                  <div onClick={() => { setIsStateProvinceDropdownOpen(false); setIsStateAdvSearchOpen(true); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Advanced Search</div>
                                </div>
                              </div>
                            )}
                          </div>


                          <div className="form-group">
                            <label>City</label>
                            <input type="text" name="city" value={formData.city} onChange={handleChange} />
                          </div>




                        </div>
                      </div>


                    </div>
                  </div>
                </div>


              </form>
            ) : activeTab === "Address" ? (
              <div className="page-body">
                <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "6px", display: "flex", flexDirection: "column", padding: "20px 24px" }}>
                  <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: "0 0 20px 0" }}>Address</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "24px", alignItems: "start" }}>



                  </div>


                  <div className="search-field-control-container" style={{ marginBottom: '20px', position: 'relative' }}>
                    <label className="search-box-label" style={{ fontSize: "13px", fontWeight: "400", color: "#475569", display: "block", marginBottom: "8px" }}>Select Address Link Entry Node (Type to search, or open options pool) *</label>
                    <input
                      type="text"
                      className="search-as-you-type-input-box"
                      placeholder="🔍 Search address title or city locations..."
                      value={addressSearchQuery}
                      onFocus={() => setShowAddressDropdown(true)}
                      onBlur={() => setTimeout(() => setShowAddressDropdown(false), 200)}
                      onChange={(e) => setAddressSearchQuery(e.target.value)}
                      style={{ width: "100%", height: "40px", padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                    />

                    {showAddressDropdown && (
                      <div className="dropdown-options-floating-matrix-box" style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, maxHeight: "250px", overflowY: "auto" }}>
                        {filteredSearchOptions.length > 0 ? (
                          filteredSearchOptions.map(mAddr => (
                            <div key={mAddr.id} className="dropdown-option-row-item" onMouseDown={(e) => { e.preventDefault(); selectExistingAddressRow(mAddr); }} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}>
                              <div className="title-bold" style={{ fontWeight: 600, fontSize: "13px", color: "#1e293b" }}>{mAddr.address_title}</div>
                              <div className="sub-details" style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>{mAddr.address_line1}, {mAddr.city}, {mAddr.country}</div>
                            </div>
                          ))
                        ) : (
                          <div className="no-records-matched-row" style={{ padding: "12px 16px", fontSize: "13px", color: "#64748b" }}>No matching records registered in data rows.</div>
                        )}
                        <div className="dropdown-action-option-footer-row" onMouseDown={(e) => { e.preventDefault(); launchDirectAddressCreationForm(); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
                          ✨ ➕ Create New Address Node Inline ↗
                        </div>
                      </div>
                    )}
                  </div>

                  {addresses.length === 0 ? (
                    <div className="workspace-empty-grid-notice" style={{ padding: "20px", background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "8px", textAlign: "center", fontSize: "13px", color: "#64748b" }}>
                      No physical address nodes mapped to this opportunity yet. Use the search input box above to generate records layout.
                    </div>
                  ) : (
                    <div className="grid-layout-2-cols-fixed" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: '16px' }}>
                      {addresses.map((addr, idx) => (
                        <div key={idx} className="sub-input-matrix-card clean-white-border" style={{ border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
                          <div className="card-inner-removal-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                            <h4
                              className="card-index-header-title hover:text-blue-600 transition-colors"
                              style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "#0f172a", cursor: "pointer", textDecoration: "underline" }}
                              onClick={() => navigate(`/addresses/${addr.id || addr.address_id}`)}
                            >
                              Linked Corporate Address Card #{idx + 1}
                            </h4>
                            <button type="button" onClick={() => setAddresses(prev => prev.filter((_, i) => i !== idx))} className="btn-drop-card-cross" style={{ background: "none", border: "none", fontSize: "18px", color: "#94a3b8", cursor: "pointer", padding: "0 4px" }}>&times;</button>
                          </div>
                          <div className="address-linked-summary-preview-card" style={{ padding: "16px" }}>
                            <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#334155" }}><strong>Title Identifier:</strong> {addr.address_title}</p>
                            <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Mapped Site Target Location:</strong> {addr.city} ({addr.country})</p>
                            <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Address Link Usage Role Type:</strong> {addr.address_type || "Office"}</p>
                          </div>
                          <div className="card-checkbox-toggles-row" style={{ display: "flex", gap: "16px", padding: "12px 16px", background: "#f8fafc", borderTop: "1px solid #e2e8f0", fontSize: "12px", color: "#475569" }}>
                            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                              <input type="checkbox" checked={addr.is_primary_address || false} onChange={(e) => updateAddressField(idx, 'is_primary_address', e.target.checked)} />
                              Primary Billing
                            </label>
                            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                              <input type="checkbox" checked={addr.is_shipping_address || false} onChange={(e) => updateAddressField(idx, 'is_shipping_address', e.target.checked)} />
                              Preferred Shipping
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : activeTab === "Items" ? (
              // ITEMS TAB
              <div className="page-body">
                <ItemTable items={items} setItems={setItems} currency={formData.currency || ""} />
              </div>
            ) : null}


            {activeTab === "Connections" && (
              <div className="page-body">
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "400px" }}>

                  {/* --- CONNECTIONS ACCORDION --- */}
                  <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>

                    {/* Accordion Header */}
                    <div
                      onClick={() => {
                        // ഇതിനായി മുകളിൽ ഒരു സ്റ്റേറ്റ് വേണം: const [isConnectionsOpen, setIsConnectionsOpen] = useState(true);
                        setIsConnectionsOpen(!isConnectionsOpen);
                      }}
                      style={{
                        padding: "16px 20px", display: "flex", justifyContent: "space-between",
                        alignItems: "center", cursor: "pointer", background: isConnectionsOpen ? "#f8fafc" : "#ffffff",
                        borderBottom: isConnectionsOpen ? "1px solid #e2e8f0" : "none", transition: "all 0.2s"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <LinkIcon size={16} color="#64748b" />
                        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b', margin: 0, fontFamily: "'Inter', sans-serif" }}>
                          Connections
                        </h3>
                      </div>
                      <ChevronDown
                        size={18}
                        color="#64748b"
                        style={{ transform: isConnectionsOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.3s" }}
                      />
                    </div>

                    {/* Accordion Body (Dropdown Content) */}
                    {isConnectionsOpen && (
                      <div style={{ padding: "16px 20px", display: 'flex', flexDirection: 'column', gap: '12px', background: "#ffffff" }}>

                        {/* 1. CUSTOMER CONNECTION */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div
                            style={{ flex: 1, background: '#f1f5f9', border: "1px solid #e2e8f0", borderRadius: '6px', padding: '8px 12px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center' }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#e2e8f0'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                            onClick={() => {
                              sessionStorage.setItem('returnToOppScreen', 'true');
                              sessionStorage.setItem('activeTab', 'Connections');
                              navigate(`/customers?opportunity_id=${id}`);
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
                              <span style={{ fontSize: '13px', fontWeight: 500, color: '#334155' }}>Customer</span>
                              <span style={{ fontSize: '11px', fontWeight: 600, color: '#ffffff', background: '#0ea5e9', padding: '2px 6px', borderRadius: '12px', marginLeft: 'auto' }}>
                                {customerCount}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const customerData = {
                                opportunity_id: id,
                                customer_name: formData.leadName || formData.company,
                                email_id: formData.contactEmail,
                                mobile_no: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}` : '',
                                primary_contact_number: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}` : '',
                                territory: formData.territory || '',
                                sales_person: formData.assignedTo || ''
                              };
                              sessionStorage.setItem('customerPrefillData', JSON.stringify(customerData));
                              navigate(`/customers/new?opportunity_id=${id}`);
                            }}
                            style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', transition: 'all 0.2s', flexShrink: 0 }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#099268'; e.currentTarget.style.borderColor = '#099268'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                            title="Create Customer"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        {/* 2. QUOTATION CONNECTION */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div
                            style={{ flex: 1, background: '#f1f5f9', border: "1px solid #e2e8f0", borderRadius: '6px', padding: '8px 12px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center' }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#e2e8f0'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                            onClick={() => {
                              sessionStorage.setItem('returnToOppScreen', 'true');
                              sessionStorage.setItem('activeTab', 'Connections');
                              navigate(`/quotations?opportunity_id=${id}`);
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
                              <span style={{ fontSize: '13px', fontWeight: 500, color: '#334155' }}>Quotation</span>
                              <span style={{ fontSize: '11px', fontWeight: 600, color: '#ffffff', background: '#0ea5e9', padding: '2px 6px', borderRadius: '12px', marginLeft: 'auto' }}>
                                {quotationCount}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const quotationData = {
                                opportunity_id: id,
                                lead_id: formData.opportunityFrom === 'Lead' ? formData.leadId : null,
                                party: formData.opportunityFrom === 'Lead' ? formData.leadId : (formData.leadName || formData.company),
                                customer_name: formData.leadName || formData.company,
                                company: formData.company,
                                email: formData.contactEmail,
                                phone: formData.contactPhone,
                                currency: formData.currency || 'USD',
                                territory: formData.territory || '',
                                sales_person: formData.assignedTo || '',
                                addresses: addresses || []
                              };
                              sessionStorage.setItem('quotationPrefillData', JSON.stringify(quotationData));
                              sessionStorage.removeItem('quotationCreateFormState');
                              sessionStorage.removeItem('fetchedOpportunityId');
                              navigate(`/quotations/new?opportunity_id=${id}`);
                            }}
                            style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', transition: 'all 0.2s', flexShrink: 0 }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#099268'; e.currentTarget.style.borderColor = '#099268'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                            title="Create Quotation"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}






          </div>





          {/* 👇 ഇത് പുതിയതായി ചേർക്കുന്ന RIGHT SIDEBAR 👇 */}


          <div className="right-sidebar">
            {/* CRM Panel Header */}
            <div style={{ marginBottom: '4px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '12px', fontWeight: 500 }}>
                {formData.series}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9', marginBottom: '8px' }}>
                <div style={{
                  width: '52px', height: '52px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #e2e8f0, #cbd5e1)',
                  color: '#64748b', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '18px', fontWeight: 700, marginBottom: '10px'
                }}>
                  {initials}
                </div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
                  {formData.title || formData.leadName || 'Opportunity'}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {/* Call */}
                  <a href={formData.contactPhone ? `tel:${formData.contactPhoneCode}${formData.contactPhone}` : undefined}
                    style={{
                      width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #e2e8f0',
                      background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#64748b', cursor: 'pointer', textDecoration: 'none', transition: 'all 0.15s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#0f172a'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#64748b'; }}
                    title="Call">
                    <Phone size={15} />
                  </a>
                  {/* Email */}
                  <a href={formData.contactEmail ? `mailto:${formData.contactEmail}` : undefined}
                    style={{
                      width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #e2e8f0',
                      background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#64748b', cursor: 'pointer', textDecoration: 'none', transition: 'all 0.15s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#0f172a'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#64748b'; }}
                    title="Email">
                    <Mail size={15} />
                  </a>
                  {/* Website */}
                  {formData.website && (
                    <a href={formData.website.startsWith('http') ? formData.website : `https://${formData.website}`}
                      target="_blank" rel="noreferrer"
                      style={{
                        width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #e2e8f0',
                        background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#64748b', cursor: 'pointer', textDecoration: 'none', transition: 'all 0.15s'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#0f172a'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#64748b'; }}
                      title="Website">
                      <Globe size={15} />
                    </a>
                  )}
                  {/* WhatsApp */}
                  {formData.whatsapp && (
                    <a href={`https://wa.me/${formData.whatsappCode?.replace('+', '')}${formData.whatsapp}`}
                      target="_blank" rel="noreferrer"
                      style={{
                        width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #e2e8f0',
                        background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#64748b', cursor: 'pointer', textDecoration: 'none', transition: 'all 0.15s'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#0f172a'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#64748b'; }}
                      title="WhatsApp">
                      {/* WhatsApp icon */}
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Section 1: Deal Details */}
            <div>
              <div
                onClick={() => toggleSidebarSection('deal')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', cursor: 'pointer', marginTop: '8px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                  <ChevronRight size={14} style={{ color: '#94a3b8', transition: 'transform 0.2s', transform: sidebarCollapsed.deal ? 'rotate(0deg)' : 'rotate(90deg)' }} />
                  Deal Details
                </div>
              </div>
              {!sidebarCollapsed.deal && (
                <div>
                  <EditableField label="Tags" value={formData.tags}
                    onChange={v => handleChange({ target: { name: 'tags', value: v } })} placeholder="Add tags..." />
                  <EditableField label="Opportunity Title" value={formData.title}
                    onChange={v => handleChange({ target: { name: 'title', value: v } })} placeholder="Add title..." />
                  <EditableField label="Stage" value={formData.stage}
                    onChange={v => handleChange({ target: { name: 'stage', value: v } })}
                    options={stageOptions} placeholder="Select stage..." />
                  <EditableField label="Status" value={formData.status}
                    onChange={v => handleChange({ target: { name: 'status', value: v } })}
                    options={['Open', 'Quotation', 'Converted', 'Lost']} />
                  <EditableField label="Priority" value={formData.priority}
                    onChange={v => handleChange({ target: { name: 'priority', value: v } })}
                    options={['High', 'Medium', 'Low']} />
                  <EditableField label="Probability (%)" value={formData.probability?.toString()}
                    onChange={v => handleChange({ target: { name: 'probability', value: v } })}
                    type="number" placeholder="0" />
                  <EditableField label="Deal Value" value={formData.dealValue?.toString()}
                    onChange={v => handleChange({ target: { name: 'dealValue', value: v } })}
                    type="number" placeholder="0.00" />
                  <EditableField label="Currency" value={formData.currency}
                    onChange={v => handleChange({ target: { name: 'currency', value: v } })}
                    options={currencyOptions} placeholder="Select..." />
                  <EditableField label="Closing Date" value={formData.closingDate}
                    onChange={v => handleChange({ target: { name: 'closingDate', value: v } })}
                    type="date" />
                  <EditableField label="Assigned To" value={formData.assignedTo}
                    onChange={v => handleChange({ target: { name: 'assignedTo', value: v } })}
                    options={ownerOptions.map(o => o.email)} placeholder="Select owner..." />
                  <EditableField label="Lead Source" value={formData.leadSource}
                    onChange={v => handleChange({ target: { name: 'leadSource', value: v } })}
                    options={leadSourceOptions} placeholder="Select source..." />
                  <EditableField label="Opportunity Type" value={formData.opportunityType}
                    onChange={v => handleChange({ target: { name: 'opportunityType', value: v } })}
                    options={oppTypeOptions} placeholder="Select type..." />
                  <EditableField label="Territory" value={formData.territory}
                    onChange={v => handleChange({ target: { name: 'territory', value: v } })}
                    options={territoryOptions} placeholder="Select territory..." />
                </div>
              )}
            </div>

            {/* Section 2: Contact */}
            <div>
              <div
                onClick={() => toggleSidebarSection('contact')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', cursor: 'pointer', marginTop: '8px', borderTop: '1px solid #f1f5f9' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                  <ChevronRight size={14} style={{ color: '#94a3b8', transition: 'transform 0.2s', transform: sidebarCollapsed.contact ? 'rotate(0deg)' : 'rotate(90deg)' }} />
                  Contact
                </div>
              </div>
              {!sidebarCollapsed.contact && (
                <div>
                  <ClickToCopy text={formData.leadName} disabled={formData.status === "Closed" || formData.status === "Lost" || false}>
                    <EditableField label="Lead" value={formData.leadName}
                      onChange={v => handleChange({ target: { name: 'leadName', value: v } })} placeholder="Add name..." />
                  </ClickToCopy>
                  <ClickToCopy text={formData.company} disabled={formData.status === "Closed" || formData.status === "Lost" || false}>
                    <EditableField label="Company" value={formData.company}
                      onChange={v => handleChange({ target: { name: 'company', value: v } })} placeholder="Add company..." />
                  </ClickToCopy>
                  <ClickToCopy text={formData.contactPerson} disabled={formData.status === "Closed" || formData.status === "Lost" || false}>
                    <EditableField label="Contact Person" value={formData.contactPerson}
                      onChange={v => handleChange({ target: { name: 'contactPerson', value: v } })} placeholder="Add contact..." />
                  </ClickToCopy>
                  <EditableField label="Email" value={formData.contactEmail}
                    onChange={v => handleChange({ target: { name: 'contactEmail', value: v } })}
                    type="email" placeholder="email@example.com" />
                  <EditableField label="Phone" value={formData.contactPhone}
                    onChange={v => handleChange({ target: { name: 'contactPhone', value: v } })}
                    type="tel" placeholder="Add phone..." />
                  <EditableField label="WhatsApp" value={formData.whatsapp}
                    onChange={v => handleChange({ target: { name: 'whatsapp', value: v } })}
                    type="tel" placeholder="Add WhatsApp..." />
                  <EditableField label="Website" value={formData.website}
                    onChange={v => handleChange({ target: { name: 'website', value: v } })} placeholder="www.example.com" />
                </div>
              )}
            </div>

            {/* Section 3: Organization */}
            <div>
              <div
                onClick={() => toggleSidebarSection('org')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', cursor: 'pointer', marginTop: '8px', borderTop: '1px solid #f1f5f9' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                  <ChevronRight size={14} style={{ color: '#94a3b8', transition: 'transform 0.2s', transform: sidebarCollapsed.org ? 'rotate(0deg)' : 'rotate(90deg)' }} />
                  Organization
                </div>
              </div>
              {!sidebarCollapsed.org && (
                <div>
                  <EditableField label="Industry" value={formData.industry}
                    onChange={v => handleChange({ target: { name: 'industry', value: v } })}
                    options={industryOptions} placeholder="Select industry..." />
                  <EditableField label="Market Segment" value={formData.marketSegment}
                    onChange={v => handleChange({ target: { name: 'marketSegment', value: v } })}
                    options={marketSegmentOptions} placeholder="Select segment..." />
                  <EditableField label="No. of Employees" value={formData.noOfEmployees}
                    onChange={v => handleChange({ target: { name: 'noOfEmployees', value: v } })}
                    options={['1-10', '11-50', '51-200', '201-500', '500+']} />
                  <EditableField label="Annual Revenue" value={formData.annualRevenue?.toString()}
                    onChange={v => handleChange({ target: { name: 'annualRevenue', value: v } })}
                    type="number" placeholder="0.00" />
                  <EditableField label="Country" value={formData.country}
                    onChange={v => handleChange({ target: { name: 'country', value: v } })}
                    options={countryOptions} placeholder="Select country..." />
                  <EditableField label="State/Province" value={formData.stateProvince}
                    onChange={v => handleChange({ target: { name: 'stateProvince', value: v } })} placeholder="Add state..." />
                  <EditableField label="City" value={formData.city}
                    onChange={v => handleChange({ target: { name: 'city', value: v } })} placeholder="Add city..." />
                </div>
              )}
            </div>

            {/* Section 4: Additional */}
            <div>
              <div
                onClick={() => toggleSidebarSection('additional')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', cursor: 'pointer', marginTop: '8px', borderTop: '1px solid #f1f5f9' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                  <ChevronRight size={14} style={{ color: '#94a3b8', transition: 'transform 0.2s', transform: sidebarCollapsed.additional ? 'rotate(0deg)' : 'rotate(90deg)' }} />
                  Additional
                </div>
              </div>
              {!sidebarCollapsed.additional && (
                <div>
                  <EditableField label="Pipeline" value={formData.pipeline}
                    onChange={v => handleChange({ target: { name: 'pipeline', value: v } })}
                    options={['Sales', 'Pre-Sales', 'Post-Sales']} />

                  <EditableField label="Products" value={formData.products}
                    onChange={v => handleChange({ target: { name: 'products', value: v } })} placeholder="Add products..." />
                  <EditableField label="Notes" value={formData.notes}
                    onChange={v => handleChange({ target: { name: 'notes', value: v } })} placeholder="Add notes..." />
                </div>
              )}
            </div>
          </div>


          {/* 👆 RIGHT SIDEBAR ഇവിടെ തീർന്നു 👆 */}



        </div>
      </div>





      {/* ADVANCED SEARCH MODALS (unchanged) */}
      {isAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600 }}>Advanced Search: Lead Source</h3>
              <button onClick={() => setIsAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={advSearchTerm} onChange={(e) => setAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Source Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leadSourceOptions.filter(s => s?.toLowerCase().includes(advSearchTerm.toLowerCase())).map((s, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{s}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, leadSource: s })); setIsAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {isOppTypeAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Opportunity Type</h3>
              <button onClick={() => setIsOppTypeAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={oppTypeAdvSearchTerm} onChange={(e) => setOppTypeAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Type Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {oppTypeOptions.filter(t => t?.toLowerCase().includes(oppTypeAdvSearchTerm.toLowerCase())).map((t, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{t}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, opportunityType: t })); setIsOppTypeAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}



      {isStageAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Sales Stage</h3>
              <button onClick={() => setIsStageAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={stageAdvSearchTerm} onChange={(e) => setStageAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Stage Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stageOptions.filter(s => s?.toLowerCase().includes(stageAdvSearchTerm.toLowerCase())).map((s, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{s}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, stage: s })); setIsStageAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}



      {isOwnerAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "600px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Opportunity Owner</h3>
              <button onClick={() => setIsOwnerAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={ownerAdvSearchTerm} onChange={(e) => setOwnerAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Email</th>
                    <th style={{ padding: "12px 16px" }}>Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ownerOptions.filter(o => o.email?.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase()) || o.name?.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase())).map((o, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 600 }}>{o.email}</td>
                      <td style={{ padding: "12px 16px", fontSize: "13px", color: "#64748b" }}>{o.name}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, opportunityOwner: o.email })); setIsOwnerAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}



      {isIndustryAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Industry</h3>
              <button onClick={() => setIsIndustryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={industryAdvSearchTerm} onChange={(e) => setIndustryAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Industry Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {industryOptions.filter(i => i?.toLowerCase().includes(industryAdvSearchTerm.toLowerCase())).map((i, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{i}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, industry: i })); setIsIndustryAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}



      {isMarketSegmentAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Market Segment</h3>
              <button onClick={() => setIsMarketSegmentAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={marketSegmentAdvSearchTerm} onChange={(e) => setMarketSegmentAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Segment Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {marketSegmentOptions.filter(m => m?.toLowerCase().includes(marketSegmentAdvSearchTerm.toLowerCase())).map((m, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{m}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, marketSegment: m })); setIsMarketSegmentAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}{isStateAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: State/Province</h3>
              <button onClick={() => setIsStateAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={stateAdvSearchTerm} onChange={(e) => setStateAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>State Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stateProvinceOptions.filter(s => s?.toLowerCase().includes(stateAdvSearchTerm.toLowerCase())).map((s, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{s}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, stateProvince: s })); setIsStateAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {isCountryAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Country</h3>
              <button onClick={() => setIsCountryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={countryAdvSearchTerm} onChange={(e) => setCountryAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Country Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {countryOptions.filter(c => c?.toLowerCase().includes(countryAdvSearchTerm.toLowerCase())).map((c, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{c}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, country: c, stateProvince: "" })); setIsCountryAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {isTerritoryAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Territory</h3>
              <button onClick={() => setIsTerritoryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={territoryAdvSearchTerm} onChange={(e) => setTerritoryAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Territory Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {territoryOptions.filter(t => t?.toLowerCase().includes(territoryAdvSearchTerm.toLowerCase())).map((t, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{t}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, territory: t })); setIsTerritoryAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {isCurrencyAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Currency</h3>
              <button onClick={() => setIsCurrencyAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={currencyAdvSearchTerm} onChange={(e) => setCurrencyAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Currency Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currencyOptions.filter(c => c?.toLowerCase().includes(currencyAdvSearchTerm.toLowerCase())).map((c, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{c}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, currency: c })); setIsCurrencyAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {isCompanyAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Company</h3>
              <button onClick={() => setIsCompanyAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={companyAdvSearchTerm} onChange={(e) => setCompanyAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Company Name</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {companyOptions.filter(c => c?.toLowerCase().includes(companyAdvSearchTerm.toLowerCase())).map((c, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{c}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { setFormData(prev => ({ ...prev, company: c })); setIsCompanyAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {isItemAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3>Advanced Search: Item</h3>
              <button onClick={() => setIsItemAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={itemAdvSearchTerm} onChange={(e) => setItemAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "12px 16px" }}>Item Code</th>
                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsOptions.filter(i => i?.toLowerCase().includes(itemAdvSearchTerm.toLowerCase())).map((i, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500 }}>{i}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => { const selectedData = itemsFullData.find(it => (it.item_code || it.name) === i); handleItemChange(activeItemAdvSearch, 'item_code', i); if (selectedData) { handleItemChange(activeItemAdvSearch, 'description', selectedData.item_name || selectedData.description || ""); handleItemChange(activeItemAdvSearch, 'rate', selectedData.standard_rate || selectedData.rate || 0); } setIsItemAdvSearchOpen(false); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {isAddressAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={() => setIsAddressAdvSearchOpen(false)}>
          <div className="form-section-card" style={{ width: "550px", background: "#ffffff", padding: "24px" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3>Advanced Search: Address</h3>
              <button onClick={() => setIsAddressAdvSearchOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>×</button>
            </div>
            <input type="text" placeholder="Type to filter..." value={addressAdvSearchTerm} onChange={(e) => setAddressAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            <div style={{ maxHeight: "280px", overflowY: "auto", marginTop: "16px" }}>
              {addressOptions.filter(addr => addr?.toLowerCase().includes(addressAdvSearchTerm.toLowerCase())).map((addr, idx) => (
                <div key={idx} onClick={() => { setFormData(prev => ({ ...prev, address: addr })); setIsAddressAdvSearchOpen(false); }} style={{ padding: "12px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}>
                  {addr}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}


      {showAddToDoModal && (
        <AddToDoModal
          onClose={() => setShowAddToDoModal(false)}
          onSubmit={async (todoData) => {
            try {
              const token = localStorage.getItem('access_token');
              // നിങ്ങളുടെ Opportunity ToDo API ഇവിടെ കൊടുക്കുക 
              const response = await fetch(`${API_BASE_URL}/opportunities/${id}/todos`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                  assigned_to: todoData.assignedTo,
                  assigned_group: todoData.assignToGroup,
                  due_date: todoData.completeBy,
                  priority: todoData.priority,
                  comment: todoData.comment,
                  opportunity_id: id // 👈 Lead ID ക്ക് പകരം Opportunity ID
                })
              });

              if (response.ok) {
                // ആവശ്യമെങ്കിൽ ടാസ്ക് ലിസ്റ്റ് റിഫ്രഷ് ചെയ്യാനുള്ള കോഡ് കൊടുക്കാം
                setShowAddToDoModal(false);
              } else {
                const error = await response.json();
                alert(error.detail || "Failed to create todo");
              }
            } catch (error) {
              console.error("Error creating todo:", error);
              alert("Network error. Please try again.");
            }
          }}
          leadId={id} // നിങ്ങളുടെ മോഡൽ കോഡിൽ leadId എന്നാണെങ്കിൽ അത് തന്നെ ഉപയോഗിക്കാം
        />
      )}

      {/* Share Modal */}
      {showShareModal && (
        <ShareModal
          onClose={() => setShowShareModal(false)}
          entityType="opportunities"
          entityId={id}
          leadSeries={formData?.series || "Opportunity"}
        />
      )}


      {showAddressModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99999 }}>
          <AddressModal
            isOpen={showAddressModal}
            onClose={() => setShowAddressModal(false)}
            onSubmit={(newAddress) => {
              if (newAddress) {
                setAddressOptions(prev => [...prev, newAddress]);
                selectExistingAddressRow(newAddress);
              }
              const fetchAddresses = async () => {
                try {
                  const token = localStorage.getItem('access_token');
                  const response = await fetch(`${API_BASE_URL}/addresses`, { headers: { 'Authorization': `Bearer ${token}` } });
                  if (response.ok) {
                    const data = await response.json();
                    setAddressOptions(data.data || data);
                  }
                } catch (e) { }
              };
              fetchAddresses();
              setShowAddressModal(false);
            }}
          />
        </div>
      )}

      <CustomizeFormModal
        isOpen={isCustomizeMode}
        onClose={() => setIsCustomizeMode(false)}
        doctype="Opportunity"
        onSave={() => {
          console.log("Opportunity Details Form layout saved");
          setIsCustomizeMode(false);
        }}
      />

      <input
        type="file"
        id="global-attachment-upload"
        style={{ display: 'none' }}
        onChange={handleFileUpload}
      />


    </>
  );
}
