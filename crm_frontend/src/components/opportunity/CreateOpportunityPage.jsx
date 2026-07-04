import { API_BASE_URL } from "../../config";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import CustomizeFormModal from "../CustomizeFormModal";
import ItemModal from "../item/ItemModal";
import { User, Paperclip, Plus, Tag, Share2, Heart, MessageSquare, ChevronDown, FileText, X, Search } from "lucide-react";
import OpportunityTypeModal from "../opportunity/OpportunityTypeModal"
import SalesStageModal from "../salesStage/SalesStageModal"
import AddressModal from "../addressList/AddressModal";


const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── OVERLAY & MODAL CONTAINER ── */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(8px);
    animation: fadeIn 0.3s ease-out;
  }

  @keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-8px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
    input[type="date"]::-webkit-calendar-picker-indicator {
    display: none;
    -webkit-appearance: none;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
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

  .modal-container {
    background: #f4f5fa;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'Inter', sans-serif; /* 👈 Changed */
    line-height: 1.5; /* 👈 Added */
    position: relative;
    animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(30px); }
    to   { opacity: 1; transform: translateY(0); }
  }
    @keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

  /* ── HEADER ── */
  .modal-header {
    height: 58px;
    padding: 0 40px;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 10;
  }

  .close-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #64748b;
    font-size: 16px;
    font-weight: 700;
    transition: all 0.2s ease;
  }

  .close-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
    transform: scale(1.05);
    border-color: #cbd5e1;
  }



  /* ── TABS NAVIGATION ── */

  /* ── LEFT PANEL & TABS NAVIGATION ── */
  .left-panel {
    width: 250px;
    background: #ffffff;
    border-right: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    overflow-y: auto;
  }

  .sidebar-tabs {
    display: flex;
    flex-direction: column;
    padding: 24px 16px;
    gap: 8px;
  }


  /* ── AVATAR & META ITEMS (NEW) ── */
  .avatar-box { padding: 32px 24px 24px; display: flex; flex-direction: column; align-items: center; gap: 16px; border-bottom: 1px solid #e2e8f0; }
  .avatar-circle { width: 120px; height: 120px; background: linear-gradient(135deg, #e2e8f0, #cbd5e1); border-radius: 24px; display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 700; color: #64748b; box-shadow: 0 4px 12px rgba(0,0,0,0.08); flex-direction: column; gap: 8px; }
  .meta-items { flex: 1; display: flex; flex-direction: column; padding-bottom: 20px;}
  .meta-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; cursor: pointer; transition: all 0.2s; color: #1e293b; font-size: 14px; font-weight: 500; }
  .meta-row:hover { background: #f8fafc; }
  .meta-row-left { display: flex; align-items: center; gap: 12px; }
  .meta-add { background: #f1f5f9; border: none; cursor: pointer; color: #64748b; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 8px; transition: all 0.2s; }
  .meta-add:hover { background: #099268; color: white; }
  .meta-divider { height: 1px; background: #e2e8f0; margin: 8px 24px; }
  .meta-footer { padding: 20px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; margin-top: auto; }
  .follow-btn { width: 100%; padding: 10px; background: white; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 13px; font-weight: 700; color: #1e293b; cursor: pointer; transition: all 0.2s; }
  .follow-btn:hover { border-color: #099268; color: #099268; }

  
  .sidebar-tab-button {
    background: transparent;
    border: none;
    padding: 12px 16px;
    font-size: 14px;
    font-weight: 500; /* 👈 Changed from 600 */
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



  /* ── BODY ── */
  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 12px 16px;
    scroll-behavior: smooth;
    background: #f4f5fa;
  }

  .modal-body::-webkit-scrollbar { width: 6px; }
  .modal-body::-webkit-scrollbar-track { background: transparent; }
  .modal-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  .modal-body::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

  /* ── TWO COLUMN LAYOUT ── */
  .two-column-dashboard {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }
  .dashboard-column {
    display: contents; 
  }

  /* ── SECTION CARD ── */
  .form-section-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 12px;
    padding: 16px 20px;
    box-shadow: 0 4px 10px rgba(15, 14, 30, 0.01);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .form-section-card:hover {
    box-shadow: 0 6px 15px rgba(15, 14, 30, 0.02);
  }

  .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    padding-bottom: 8px;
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
    font-size: 18px; /* 👈 Changed from 15px */
    font-weight: 600; /* 👈 Changed from 700 */
    color: #0f172a;
    letter-spacing: -0.3px;
  }

  /* ── FORM GRID ── */
  .four-col-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr)); 
    gap: 12px 24px;
  }

  .full-width {
    grid-column: span 3;
  }

  @media (max-width: 1200px) {
    .four-col-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .full-width { grid-column: span 2; }
  }

  /* ── FORM GROUP & LABELS ── */
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .form-group label {
    font-family: 'Inter', sans-serif; /* 👈 Added */
    font-size: 14px; /* 👈 Changed from 11px */
    font-weight: 500; /* 👈 Changed from 700 */
    color: #334155; /* 👈 Slightly darker for better readability */
    display: flex;
    align-items: center;
    gap: 4px;
    /* text-transform ഉം letter-spacing ഉം ഡിലീറ്റ് ചെയ്തു */
  }

  .required-star {
    color: #ef4444;
    font-size: 14px;
    font-weight: 700;
  }

  /* ── INPUTS, SELECTS, TEXTAREA ── */
  .form-group input,
  .form-group select,
  .form-group textarea {
    height: 44px;
    padding: 0 16px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 14px;
    font-family: 'Inter', sans-serif; /* 👈 Changed */
    font-weight: 400; /* 👈 Added */
    font-variant-numeric: tabular-nums; /* 👈 Added for neat columns */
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
    background: #ffffff;
  }

  /* Currency row specific */
  .currency-row { display: flex; gap: 12px; }
  .currency-row select { width: 95px; flex-shrink: 0; background-color: #f8fafc; }
  .currency-row input { flex: 1; }

  /* Expected revenue display */
  .revenue-display {
    height: 44px; padding: 0 16px; border: 1px solid #a7f3d0; border-radius: 8px;
    font-size: 15px; font-family: 'Sora', sans-serif; font-weight: 700;
    color: #047857; background: #ecfdf5; display: flex; align-items: center; letter-spacing: -0.3px;
  }

  /* Probability slider row */
  .prob-row { display: flex; align-items: center; gap: 14px; width: 100%; }
  .prob-row input[type="number"] { width: 72px; flex-shrink: 0; text-align: center; font-weight: 600; }
  .prob-bar { flex: 1; height: 8px; background: #e2e8f0; border-radius: 10px; overflow: hidden; position: relative; }
  .prob-fill { height: 100%; border-radius: 10px; background: linear-gradient(90deg, #099268, #10b981); transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1); }

  /* Stage pills */
  .stage-pills { display: flex; gap: 8px; flex-wrap: wrap; width: 100%; }
  .stage-pill {
    padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600;
    cursor: pointer; border: 1px solid #cbd5e1; background: #f8fafc; color: #475569;
    transition: all 0.2s ease; font-family: 'DM Sans', sans-serif; user-select: none; outline: none;
  }
  .stage-pill:hover { border-color: #94a3b8; background: #f1f5f9; }
  .stage-pill.active-Prospecting   { background: #eff6ff; border-color: #3b82f6; color: #1d4ed8; }
  .stage-pill.active-Qualification { background: #faf5ff; border-color: #a855f7; color: #6b21a8; }
  .stage-pill.active-Proposal      { background: #fffbeb; border-color: #f59e0b; color: #b45309; }
  .stage-pill.active-Negotiation   { background: #fff7ed; border-color: #f97316; color: #c2410c; }
  .stage-pill.active-Closed\\ Won  { background: #ecfdf5; border-color: #10b981; color: #047857; }
  .stage-pill.active-Closed\\ Lost { background: #fef2f2; border-color: #ef4444; color: #b91c1c; }

  /* Loss reason banner */
  .loss-banner { background: #fef2f2; border: 1px solid #fca5a5; border-radius: 12px; padding: 16px; margin-top: 8px; }
  .loss-banner-title { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
  .loss-badge { font-size: 10px; font-weight: 700; font-family: 'Sora', sans-serif; background: #fee2e2; color: #dc2626; padding: 3px 10px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
  .loss-label { font-size: 11px; font-weight: 700; color: #dc2626; text-transform: uppercase; letter-spacing: 0.5px; }

  /* Priority pills */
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

  /* Footer */
  .modal-footer {
    height: 76px; padding: 0 40px; border-top: 1px solid #e2e8f0; background: #ffffff;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 10;
  }
  .modal-footer-hint { font-size: 13px; color: #64748b; font-weight: 500; }
  .modal-footer-hint span { color: #ef4444; font-weight: 700; }
  .modal-footer-actions { display: flex; gap: 12px; }

  /* Buttons */
  .btn {
    height: 44px; padding: 0 24px; border-radius: 8px; font-size: 14px; font-weight: 600;
    cursor: pointer; font-family: 'Inter', sans-serif; /* 👈 Changed */
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none; display: flex; align-items: center; gap: 8px; outline: none;
  }
  .btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
  .btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; color: #0f172a; }
  .btn-primary { background: #099268; color: #ffffff; font-family: 'Sora', sans-serif; box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2); }
  .btn-primary { background: #099268; color: #ffffff; font-family: 'Inter', sans-serif; /* 👈 Changed */ box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2); }

  /* Responsive */
  @media (max-width: 1024px) {
    .two-column-dashboard { grid-template-columns: 1fr; gap: 16px; }
    .modal-body { padding: 24px; }
    .form-section-card { padding: 20px; }
  }
  @media (max-width: 640px) {
    .four-col-grid { grid-template-columns: 1fr; }
    .stage-pills { gap: 6px; }
    .stage-pill { font-size: 12px; padding: 5px 12px; }
    .modal-footer { padding: 0 20px; }
  }
`;

const STAGES = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
const CLOSED_LOST = "Closed Lost";

const defaultFormState = {
  series: 'CRM-OPP-.YYYY.-',
  title: '',
  opportunityFrom: '',
  leadName: '',
  lead_id: '',
  status: 'Open',
  visitId: '',
  company: '',
  contactPerson: '',
  contactEmail: '',
  opportunityDate: new Date().toISOString().split('T')[0],
  dealValue: '',
  currency: '',
  stage: '',
  probability: 50,
  closingDate: '',
  lossReason: '',
  pipeline: 'Sales',
  opportunityType: '',
  leadSource: '',
  opportunityOwner: '',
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
  jobTitle: '',
  contactPhoneCode: '+91',
  primaryContactCode: '+91',
  alternativeNumberCode: '+91',
  whatsappCode: '+91',
};

export default function CreateOpportunityPage({ initialData, onSubmit, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const pageInitialData = initialData || location.state?.initialData;
  const isEditMode = !!pageInitialData;

  const [showOppTypeModal, setShowOppTypeModal] = useState(false);
  const [showSalesStageModal, setShowSalesStageModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  // ഫോം സ്റ്റേറ്റ് ഡിക്ലയർ ചെയ്തതിന് ശേഷം താഴെ ഈ വരി ചേർക്കുക
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(() => {
    // 1. ബ്രൗസർ ബാക്ക് അടിച്ചു വരുമ്പോൾ പഴയ ഡാറ്റ എടുക്കാൻ
    const savedData = sessionStorage.getItem('oppFormData');
    if (savedData) {
      try {
        return JSON.parse(savedData);
      } catch (e) {
        console.error("Error parsing stored form data", e);
      }
    }

    if (pageInitialData) {
      return {
        series: pageInitialData.series || "CRM-OPP-.YYYY.-",
        title: pageInitialData.title || "",
        party: pageInitialData.party || pageInitialData.leadName || pageInitialData.company || "",
        leadName: pageInitialData.leadName || pageInitialData.party || "",
        opportunityOwner: pageInitialData.opportunityOwner || pageInitialData.opportunity_owner || "",
        assignedTo: pageInitialData.assignedTo || pageInitialData.assigned_to || "",
        stage: pageInitialData.stage || "Qualification",
        opportunityType: pageInitialData.opportunityType || "Sales",
        opportunityDate: pageInitialData.opportunityDate || new Date().toISOString().split('T')[0],
        closingDate: pageInitialData.closingDate || pageInitialData.closing_date || "",
        currency: pageInitialData.currency || "INR",
        opportunityAmount: pageInitialData.opportunityAmount || pageInitialData.deal_value || "",
        status: pageInitialData.status || "Open",
        probability: pageInitialData.probability || "",
      };
    }
    // 2. സേവ് ചെയ്ത ഡാറ്റ ഇല്ലെങ്കിൽ മാത്രം Default നൽകുക
    return {
      ...defaultFormState,
      company: localStorage.getItem("setup_company_name") || ""
    };
  });

  // ഫോമിൽ എന്ത് മാറ്റം വന്നാലും അത് അപ്പപ്പോൾ sessionStorage-ൽ സേവ് ചെയ്യാൻ
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (e.target.closest('.company-sub-modal-overlay') || e.target.closest('.modal-overlay')) {
        return;
      }
      const dropdownContainer = e.target.closest('.dropdown-container-class');
      if (!dropdownContainer) {
        setIsOppTypeDropdownOpen(false);
        setIsStageDropdownOpen(false);
        setIsPartyDropdownOpen(false);
        setIsOppFromDropdownOpen(false);
        setIsOwnerDropdownOpen(false);
        setIsIndustryDropdownOpen(false);
        setIsMarketSegmentDropdownOpen(false);
        setIsStateProvinceDropdownOpen(false);
        setIsCountryDropdownOpen(false);
        setIsTerritoryDropdownOpen(false);
        setIsCurrencyDropdownOpen(false);
        setIsAddressDropdownOpen(false);
        setIsSeriesDropdownOpen(false);
        setIsDropdownOpen(false);
      } else {
        const activeId = dropdownContainer.getAttribute('data-dropdown-id');
        if (activeId !== 'oppType') setIsOppTypeDropdownOpen(false);
        if (activeId !== 'stage') setIsStageDropdownOpen(false);
        if (activeId !== 'party') setIsPartyDropdownOpen(false);
        if (activeId !== 'oppFrom') setIsOppFromDropdownOpen(false);
        if (activeId !== 'owner') setIsOwnerDropdownOpen(false);
        if (activeId !== 'industry') setIsIndustryDropdownOpen(false);
        if (activeId !== 'marketSegment') setIsMarketSegmentDropdownOpen(false);
        if (activeId !== 'stateProvince') setIsStateProvinceDropdownOpen(false);
        if (activeId !== 'country') setIsCountryDropdownOpen(false);
        if (activeId !== 'territory') setIsTerritoryDropdownOpen(false);
        if (activeId !== 'currency') setIsCurrencyDropdownOpen(false);
        if (activeId !== 'address') setIsAddressDropdownOpen(false);
        if (activeId !== 'series') setIsSeriesDropdownOpen(false);
        if (activeId !== 'source') setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    sessionStorage.setItem('oppFormData', JSON.stringify(formData));
  }, [formData]);

  // 👇 പുതിയതായി ചേർക്കേണ്ട ഭാഗം: പേജ് റിഫ്രഷ് ചെയ്യുമ്പോൾ ഡാറ്റ ക്ലിയർ ചെയ്യാൻ
  useEffect(() => {
    const clearDataOnRefresh = () => {
      sessionStorage.removeItem('oppFormData');
      sessionStorage.removeItem('oppItemsData');
    };
    window.addEventListener('beforeunload', clearDataOnRefresh);

    return () => {
      window.removeEventListener('beforeunload', clearDataOnRefresh);
    };
  }, []);
  // 👆 പുതിയ ഭാഗം ഇവിടെ തീർന്നു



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

  // Advanced Search States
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
  const [isOwnerDropdownOpen, setIsOwnerDropdownOpen] = useState(false);
  const [ownerSearchTerm, setOwnerSearchTerm] = useState("");
  const [isOwnerAdvSearchOpen, setIsOwnerAdvSearchOpen] = useState(false);

  // API-ൽ നിന്ന് വരുന്ന ഡാറ്റ സേവ് ചെയ്യാൻ
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [ownerAdvSearchTerm, setOwnerAdvSearchTerm] = useState("");

  // Industry Dropdown States
  const [industryOptions, setIndustryOptions] = useState([]);
  const [isIndustryDropdownOpen, setIsIndustryDropdownOpen] = useState(false);
  const [industrySearchTerm, setIndustrySearchTerm] = useState("");

  // Advanced Search States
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

  // Advanced Search States for State/Province
  const [isStateAdvSearchOpen, setIsStateAdvSearchOpen] = useState(false);
  const [stateAdvSearchTerm, setStateAdvSearchTerm] = useState("");

  // Country Dropdown States
  const [countryOptions, setCountryOptions] = useState([]);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearchTerm, setCountrySearchTerm] = useState("");

  // Advanced Search States for Country
  const [isCountryAdvSearchOpen, setIsCountryAdvSearchOpen] = useState(false);
  const [countryAdvSearchTerm, setCountryAdvSearchTerm] = useState("");

  // Territory Dropdown States
  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [isTerritoryDropdownOpen, setIsTerritoryDropdownOpen] = useState(false);
  const [territorySearchTerm, setTerritorySearchTerm] = useState("");

  // Advanced Search States for Territory
  const [isTerritoryAdvSearchOpen, setIsTerritoryAdvSearchOpen] = useState(false);
  const [territoryAdvSearchTerm, setTerritoryAdvSearchTerm] = useState("");


  // Currency Dropdown States
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [currencySearchTerm, setCurrencySearchTerm] = useState("");

  // Advanced Search States for Currency
  const [isCurrencyAdvSearchOpen, setIsCurrencyAdvSearchOpen] = useState(false);
  const [currencyAdvSearchTerm, setCurrencyAdvSearchTerm] = useState("");

  const [activeTab, setActiveTab] = useState(() => {
    if (sessionStorage.getItem('oppCreatedItem')) {
      return "Items";
    }
    return "Details";
  });
  const [items, setItems] = useState(() => {
    const savedItems = sessionStorage.getItem('oppItemsData');
    if (savedItems) {
      try { return JSON.parse(savedItems); } catch (e) { }
    }
    return pageInitialData?.items || [];
  });

  useEffect(() => {
    sessionStorage.setItem('oppItemsData', JSON.stringify(items));
  }, [items]);


  // Item States
  const [itemsFullData, setItemsFullData] = useState([]); // API-യിൽ നിന്നുള്ള മുഴുവൻ ഡാറ്റ
  const [itemsOptions, setItemsOptions] = useState([]); // ഡ്രോപ്പ്ഡൗണിൽ കാണിക്കാനുള്ള പേരുകൾ (Item Codes)
  const [activeItemRowId, setActiveItemRowId] = useState(null); // ഏത് വരിയിലെ ഡ്രോപ്പ്ഡൗൺ ആണ് തുറന്നിരിക്കുന്നത് എന്ന് തിരിച്ചറിയാൻ
  const [itemSearchTerm, setItemSearchTerm] = useState("");
  const [isItemAdvSearchOpen, setIsItemAdvSearchOpen] = useState(false);
  const [activeItemAdvSearch, setActiveItemAdvSearch] = useState(null);
  const [itemAdvSearchTerm, setItemAdvSearchTerm] = useState("");
  const [isCustomizeMode, setIsCustomizeMode] = useState(false);

  const [isCreateItemModalOpen, setIsCreateItemModalOpen] = useState(false);


  // Address States
  const [addressOptions, setAddressOptions] = useState([]);
  const [isAddressDropdownOpen, setIsAddressDropdownOpen] = useState(false);
  const [addressSearchTerm, setAddressSearchTerm] = useState("");
  const [isAddressAdvSearchOpen, setIsAddressAdvSearchOpen] = useState(false);
  const [addressAdvSearchTerm, setAddressAdvSearchTerm] = useState("");
  const [addressLoading, setAddressLoading] = useState(false);

  // Dynamic Mapped Office Locations States
  const [addresses, setAddresses] = useState(initialData?.addresses || []);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);

  // Series Dropdown States
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [isSeriesDropdownOpen, setIsSeriesDropdownOpen] = useState(false);
  const [seriesSearchTerm, setSeriesSearchTerm] = useState("");
  const [isSeriesAdvSearchOpen, setIsSeriesAdvSearchOpen] = useState(false);
  const [seriesAdvSearchTerm, setSeriesAdvSearchTerm] = useState("");

  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);


  const companyNameForAvatar = formData.company || formData.leadName || 'New';
  const initials = companyNameForAvatar.substring(0, 2).toUpperCase();

  const [isTopCreateMenuOpen, setIsTopCreateMenuOpen] = useState(false);
  const [isSavedLocally, setIsSavedLocally] = useState(false); // 👈 Save ആയോ എന്ന് നോക്കാൻ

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
        address_type: "Office",
        is_primary_address: false,
        is_shipping_address: false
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






  const oppFromOptionsList = [
    { label: "Customer", category: "Selling" },
    { label: "Lead", category: "CRM" }
  ];

  const handleAddRow = () => {
    const newItem = {
      id: Date.now(), // Unique ID for key
      itemCode: '',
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

  // Auto-fill newly created item from navigation flow
  useEffect(() => {
    const oppCreatedItemStr = sessionStorage.getItem('oppCreatedItem');
    const oppCreatingItemRowId = sessionStorage.getItem('oppCreatingItemRowId');
    if (oppCreatedItemStr && oppCreatingItemRowId) {
      const newlyCreatedItem = JSON.parse(oppCreatedItemStr);
      const rowId = Number(oppCreatingItemRowId);

      // setTimeout ensures this runs after formData state is restored if any
      setTimeout(() => {
        handleItemChange(rowId, 'itemCode', newlyCreatedItem.item_code);
        handleItemChange(rowId, 'description', newlyCreatedItem.item_name || newlyCreatedItem.description || "");
        handleItemChange(rowId, 'rate', newlyCreatedItem.standard_rate || 0);

        sessionStorage.removeItem('oppCreatedItem');
        sessionStorage.removeItem('oppCreatingItemRowId');
      }, 100);
    }
  }, []);


  const handleRemoveRow = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  useEffect(() => {
    const fetchNamingSeries = async () => {
      try {
        const token = localStorage.getItem('access_token');
        // 'Opportunity' doctype-ന്റെ naming series എടുക്കാൻ:
        const response = await fetch(`${API_BASE_URL}/naming-series-setup/Opportunity`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();

          if (data && data.series_list) {
            // ലൈൻ ബ്രേക്ക് (\n) വെച്ച് സ്പ്ലിറ്റ് ചെയ്ത് അറേ (Array) ആക്കുന്നു
            const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);

            // Default ആയ 'CRM-OPP-.YYYY.-.#####' അതിൽ ഇല്ലെങ്കിൽ കൂട്ടിച്ചേർക്കുന്നു
            if (!seriesArray.includes('CRM-OPP-.YYYY.-.#####')) {
              seriesArray.unshift('CRM-OPP-.YYYY.-.#####');
            }

            setSeriesOptions(seriesArray);

            // നിലവിൽ സെലക്ട് ചെയ്ത series ഇല്ലെങ്കിൽ ആദ്യത്തേത് സെലക്ട് ആവാൻ
            if (!formData.series || formData.series === 'CRM-OPP-.YYYY.-') {
              setFormData(prev => ({ ...prev, series: seriesArray[0] }));
            }
          }
        }
      } catch (error) {
        console.error("Error fetching naming series:", error);
      }
    };
    fetchNamingSeries();
  }, []);


  // ഇതാണ് നിങ്ങളുടെ പുതിയ fetchAddresses ഫംഗ്ഷൻ
  const fetchAddresses = async () => {
    setAddressLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      // 👇 ?t=${Date.now()} ചേർത്താൽ ബ്രൗസർ പഴയ ഡാറ്റ കാണിക്കില്ല
      const response = await fetch(`${API_BASE_URL}/addresses?t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAddressOptions(data);
      }
    } catch (err) { console.error("Failed to fetch addresses:", err); }
    finally { setAddressLoading(false); }
  };

  // പഴയ useEffect-ൽ ചെറിയ മാറ്റം:
  useEffect(() => {
    fetchAddresses();
  }, []);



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

        // ഡ്രോപ്പ്ഡൗണിൽ കാണിക്കാൻ Item Code അല്ലെങ്കിൽ Item Name എടുക്കുന്നു
        setItemsOptions(rawItems.map(item => item.item_code || item.name || ""));
      } else {
        console.error("API Request Failed with status:", response.status);
      }
    } catch (error) {
      console.error("Error fetching items:", error);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);



  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const token = localStorage.getItem('access_token');

        // Cache പ്രശ്നം ഒഴിവാക്കാൻ t=... ചേർക്കുന്നു
        const url = `${API_BASE_URL}/currencies?t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const rawCurrencies = data.currencies || data.data || data.message || (Array.isArray(data) ? data : []);

          // പേര് മാത്രം എടുക്കുന്നു
          const currenciesList = rawCurrencies.map(c => c.name || c.currency_name || c);
          setCurrencyOptions(currenciesList);
        } else {
          console.error("Failed to fetch currencies, Status:", response.status);
        }
      } catch (error) {
        console.error("Error fetching currencies:", error);
      }
    };

    fetchCurrencies();
  }, []);










  useEffect(() => {
    const fetchTerritories = async () => {
      try {
        const token = localStorage.getItem('access_token');

        // Cache പ്രശ്നം ഒഴിവാക്കാൻ t=... ചേർക്കുന്നു
        const url = `${API_BASE_URL}/territories?t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const rawTerritories = data.territories || data.data || data.message || (Array.isArray(data) ? data : []);

          // പേര് മാത്രം എടുക്കുന്നു
          const territoriesList = rawTerritories.map(t => t.name || t.territory_name || t);
          setTerritoryOptions(territoriesList);
        } else {
          console.error("Failed to fetch territories, Status:", response.status);
        }
      } catch (error) {
        console.error("Error fetching territories:", error);
      }
    };

    fetchTerritories();
  }, []);


  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const token = localStorage.getItem('access_token');

        // Cache പ്രശ്നം ഒഴിവാക്കാൻ t=... ചേർക്കുന്നു
        const url = `${API_BASE_URL}/countries?t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const rawCountries = data.countries || data.data || data.message || (Array.isArray(data) ? data : []);

          // പേര് മാത്രം എടുക്കുന്നു
          const countriesList = rawCountries.map(c => c.name || c.country_name || c);
          setCountryOptions(countriesList);
        } else {
          console.error("Failed to fetch countries, Status:", response.status);
        }
      } catch (error) {
        console.error("Error fetching countries:", error);
      }
    };

    fetchCountries();
  }, []);


  useEffect(() => {
    const fetchStates = async () => {
      // 422 എറർ ഒഴിവാക്കാൻ: Country ഫീൽഡിൽ എന്തെങ്കിലും ഉണ്ടെങ്കിൽ മാത്രമേ API കാൾ ചെയ്യാവൂ
      if (!formData.country) {
        setStateProvinceOptions([]); // Country ഇല്ലെങ്കിൽ സ്റ്റേറ്റ് ലിസ്റ്റ് കാലിയാക്കുക
        return;
      }

      try {
        const token = localStorage.getItem('access_token');

        // ഇപ്പോൾ കൃത്യമായി country parameter ബാക്കെൻഡിലേക്ക് പോകും
        const url = `${API_BASE_URL}/states?country=${formData.country}&t=${new Date().getTime()}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log("States API Response:", data);

          // API തരുന്ന ഡാറ്റ എടുക്കുന്നു
          const rawStates = data.states || data.data || data.message || (Array.isArray(data) ? data : []);

          const statesList = rawStates.map(state => state.name || state.state_name || state);
          setStateProvinceOptions(statesList);

        } else {
          console.error("Failed to fetch states, Status:", response.status);
        }
      } catch (error) {
        console.error("Error fetching states:", error);
      }
    };

    // Country മാറുമ്പോഴെല്ലാം ഈ കോഡ് വീണ്ടും റൺ ആകും
    fetchStates();
  }, [formData.country]);


  useEffect(() => {
    const fetchMarketSegments = async () => {
      try {
        const token = localStorage.getItem('access_token');
        // നിങ്ങളുടെ Market Segment API endpoint ഇവിടെ കൊടുക്കുക 
        const response = await fetch(`${API_BASE_URL}/market-segments`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          // API തരുന്ന response ഘടന അനുസരിച്ച് താഴെയുള്ള വരി മാറ്റാം (ഇവിടെ data.data എന്ന് കരുതുന്നു)
          const rawSegments = data.data || data.message || (Array.isArray(data) ? data : []);

          // പേര് മാത്രം എടുക്കുന്നു
          const segmentsList = rawSegments.map(seg => seg.name || seg.market_segment || seg);
          setMarketSegmentOptions(segmentsList);
        }
      } catch (error) {
        console.error("Error fetching market segments:", error);
      }
    };

    fetchMarketSegments();
  }, []);



  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const token = localStorage.getItem('access_token');
        // നിങ്ങളുടെ Industry API endpoint (ഉദാഹരണത്തിന് `/api/resource/Industry` അല്ലെങ്കിൽ നിങ്ങളുടെ കസ്റ്റം റൂട്ട്)
        const response = await fetch(`${API_BASE_URL}/industries`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          // ഡാറ്റ എടുക്കുന്ന രീതി നിങ്ങളുടെ API-ക്ക് അനുസരിച്ച് മാറ്റാം (ഇവിടെ data.data എന്ന് കരുതുന്നു)
          const rawIndustries = data.data || data.message || (Array.isArray(data) ? data : []);

          // നമ്മൾക്ക് ആവശ്യമുള്ള പേര് മാത്രം എടുക്കുന്നു
          const industriesList = rawIndustries.map(ind => ind.name || ind.industry_name || ind);
          setIndustryOptions(industriesList);
        }
      } catch (error) {
        console.error("Error fetching industries:", error);
      }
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

          // ഇവിടെയാണ് മാറ്റം വരുത്തിയത് (data.users എന്നാണ് നിങ്ങളുടെ API തരുന്നത്)
          const rawUsers = data.users || [];

          const usersList = rawUsers.map(user => ({
            // മിക്കവാറും ഇമെയിലിന് 'email' ഉം പേരിന് 'name' അല്ലെങ്കിൽ 'full_name' ആയിരിക്കും കീ. 
            // ഇതിൽ മാറ്റമുണ്ടെങ്കിൽ നിങ്ങളുടെ ഡാറ്റ നോക്കി മാറ്റുക.
            email: user.email || user.name || user.id || "No Email",
            name: user.full_name || user.first_name || user.username || ""
          }));

          setOwnerOptions(usersList);
        } else {
          console.error("Failed to fetch users, Status:", response.status);
        }
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, []);



  const fetchOppTypes = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/opportunity-types`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          if (data.length > 0 && typeof data[0] === 'object') {
            setOppTypeOptions(data.map(item => item.name || item.id || ""));
          } else {
            setOppTypeOptions(data);
          }
        } else if (data && data.data && Array.isArray(data.data)) {
          setOppTypeOptions(data.data.map(item => item.name || item));
        }
      }
    } catch (error) {
      console.error("Error fetching opportunity types:", error);
    }
  };

  useEffect(() => {
    fetchOppTypes();
  }, []);

  useEffect(() => {
    const fetchLeadSources = async () => {
      try {
        const token = localStorage.getItem('access_token');

        const response = await fetch(`${API_BASE_URL}/sources`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            if (data.length > 0 && typeof data[0] === 'object') {
              setLeadSourceOptions(data.map(item => item.name || item.id || ""));
            } else {
              setLeadSourceOptions(data);
            }
          } else if (data && data.data && Array.isArray(data.data)) {
            setLeadSourceOptions(data.data.map(item => item.name || item));
          }
        } else {
          console.error("API Request Failed with status:", response.status);
        }
      } catch (error) {
        console.error("Error fetching lead sources:", error);
      }
    };
    fetchLeadSources();
  }, []);

  // 1. ഫംഗ്ഷനെ പുറത്തേക്ക് മാറ്റുന്നു (അപ്പോൾ മറ്റ് സ്ഥലങ്ങളിൽ നിന്നും ഇതിനെ വിളിക്കാം)
  const fetchSalesStages = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/sales-stages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // ഡാറ്റയുടെ ഫോർമാറ്റ് അനുസരിച്ച് മാപ്പ് ചെയ്യുക 
        if (Array.isArray(data)) {
          if (data.length > 0 && typeof data[0] === 'object') {
            setStageOptions(data.map(item => item.name || item.id || ""));
          } else {
            setStageOptions(data);
          }
        } else if (data && data.data && Array.isArray(data.data)) {
          setStageOptions(data.data.map(item => item.name || item));
        }
      }
    } catch (error) {
      console.error("Error fetching sales stages:", error);
    }
  };

  // 2. പേജ് ലോഡ് ആകുമ്പോൾ ഈ ഫംഗ്ഷൻ വിളിക്കാൻ useEffect ഉപയോഗിക്കുന്നു
  useEffect(() => {
    fetchSalesStages();
  }, []);



  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };


  const [pendingAttachments, setPendingAttachments] = useState([]);

  const handlePendingFileUpload = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      // നിലവിലുള്ള ഫയലുകളുടെ കൂടെ പുതിയ ഫയൽ കൂടി ചേർക്കുന്നു
      setPendingAttachments(prev => [...prev, files[0]]);
    }
  };

  const removePendingAttachment = (indexToRemove) => {
    setPendingAttachments(prev => prev.filter((_, index) => index !== indexToRemove));
  };






  const isClosedLost = formData.stage === CLOSED_LOST;

  const expectedRevenue = formData.dealValue && formData.probability
    ? (parseFloat(formData.dealValue) * parseFloat(formData.probability)) / 100
    : null;

  const formatRevenue = (val) => {
    if (isNaN(val)) return '—';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: formData.currency,
      maximumFractionDigits: 0,
    }).format(val);
  };

  useEffect(() => {
    const fetchParties = async () => {
      const token = localStorage.getItem('access_token');
      const headers = { 'Authorization': `Bearer ${token}` };

      try {
        // Fetch Leads
        const leadRes = await fetch(`${API_BASE_URL}/leads`, { headers });
        if (leadRes.ok) {
          const leadData = await leadRes.json();
          // ഡാറ്റയുടെ അറേ കണ്ടെത്തുന്നു
          let rawLeads = Array.isArray(leadData) ? leadData : (leadData?.data || []);

          setLeadFullData(rawLeads); // 👈 മുഴുവൻ ഡാറ്റയും ഇവിടെ സേവ് ചെയ്യുന്നു

          let parsedLeads = rawLeads.map(l => l.name || l.first_name || l.id || l);
          setLeadOptions(parsedLeads);
        }

        // Fetch Customers
        const custRes = await fetch(`${API_BASE_URL}/customers`, { headers });
        if (custRes.ok) {
          const custData = await custRes.json();
          // ഡാറ്റയുടെ അറേ കണ്ടെത്തുന്നു
          let rawCusts = Array.isArray(custData) ? custData : (custData?.data || []);

          setCustomerFullData(rawCusts); // 👈 മുഴുവൻ ഡാറ്റയും ഇവിടെ സേവ് ചെയ്യുന്നു

          let parsedCusts = rawCusts.map(c => c.name || c.customer_name || c.id || c);
          setCustomerOptions(parsedCusts);
        }
      } catch (error) {
        console.error("Error fetching leads/customers:", error);
      }
    };
    fetchParties();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.opportunityFrom) {
      setActiveTab("Details"); // തനിയെ Details ടാബിലേക്ക് മാറാൻ 
      alert("Please select 'Opportunity From' (Lead or Customer)");
      return;
    }
    if (!formData.leadName) {
      setActiveTab("Details");
      alert("Please select 'Party / Lead Name'");
      return;
    }
    if (!formData.title) {
      setActiveTab("Details");
      alert("Please enter 'Opportunity Title'");
      return;
    }
    if (!formData.company) {
      setActiveTab("Details");
      alert("Please enter 'Company / Organization'");
      return;
    }
    if (!formData.closingDate) {
      setActiveTab("Details");
      alert("Please select 'Closing Date'");
      return;
    }
    if (!formData.stage) {
      setActiveTab("Details");
      alert("Please select 'Sales Stage'");
      return;
    }

    // അടിസ്ഥാന വിവരങ്ങൾ
    const payload = {
      series: formData.series,
      opportunity_from: formData.opportunityFrom,
      title: formData.title,
      company: formData.company,
      status: formData.status,

      // ── കോൺടാക്ട് വിവരങ്ങൾ ──
      contact_person: formData.contactPerson,
      job_title: formData.jobTitle, // 👈 Job Title പുതിയതായി ചേർത്തു
      contact_email: formData.contactEmail,
      contact_phone: formData.contactPhone
        ? `${formData.contactPhoneCode || '+91'} ${formData.contactPhone}`
        : '',
      primary_contact_number: formData.primaryContactNumber
        ? `${formData.primaryContactCode || '+91'} ${formData.primaryContactNumber}`
        : '',
      alternative_number: formData.alternativeNumber
        ? `${formData.alternativeNumberCode || '+91'} ${formData.alternativeNumber}`
        : '',
      whatsapp: formData.whatsapp
        ? `${formData.whatsappCode || '+91'} ${formData.whatsapp}`
        : '',

      territory: formData.territory,
      currency: formData.currency,
      probability: formData.probability ? parseFloat(formData.probability) : 0,
      deal_value: formData.dealValue ? parseFloat(formData.dealValue) : 0,
      closing_date: formData.closingDate || null,
      source: formData.leadSource,
      opportunity_type: formData.opportunityType,
      opportunity_owner: formData.opportunityOwner,
      assigned_to: formData.assignedTo,
      no_of_employees: formData.noOfEmployees,
      industry: formData.industry,
      annual_revenue: formData.annualRevenue ? parseFloat(formData.annualRevenue) : 0,
      market_segment: formData.marketSegment,
      website: formData.website,
      city: formData.city,
      state_province: formData.stateProvince,
      country: formData.country,
      stage: formData.stage,
      print_language: formData.printLanguage,
      opportunity_date: formData.opportunityDate || null,

      addresses: addresses.length > 0 ? addresses : [],
      items: items.length > 0 ? items : [],
      attachments: pendingAttachments,
      lead_id: formData.lead_id || null
    };

    // data

    // The backend uses 'lead_name' to store the Party Name, whether it's a Customer or a Lead.
    payload.lead_name = formData.leadName;

    console.log("Submitting Payload to Backend:", payload);

    if (onSubmit) {
      onSubmit(payload);
    } else {
      // Act as a page - do the POST or PUT directly
      const token = localStorage.getItem('access_token');
      const isEdit = isEditMode && pageInitialData?.id;
      const url = isEdit ? `${API_BASE_URL}/opportunities/${pageInitialData.id}` : `${API_BASE_URL}/opportunities`;

      fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify(payload)
      }).then(async res => {
        if (!res.ok) {
          const errText = await res.text();
          console.error("Backend Error:", errText);
          throw new Error(errText || (isEdit ? "Failed to update opportunity" : "Failed to create opportunity"));
        }
        return res.json();
      }).then(async data => {
        if (payload.lead_id && !isEdit) {
          try {
            await fetch(`${API_BASE_URL}/leads/${payload.lead_id}/status`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                "Authorization": token ? `Bearer ${token}` : ""
              },
              body: JSON.stringify({ status: "Opportunity" })
            });
          } catch (e) {
            console.error("Failed to update lead status:", e);
          }
        }
        alert(`Opportunity successfully ${isEdit ? "updated" : "created"}!`);
        navigate('/opportunity');
      }).catch(err => {
        console.error(err);
        alert(`Failed to ${isEdit ? "update" : "create"} opportunity: ` + err.message);
      });
    }

    setIsSavedLocally(true);
  };

  const handleCloseModal = () => {
    sessionStorage.removeItem('oppFormData');
    sessionStorage.removeItem('oppItemsData');
    if (onClose) {
      onClose();
    } else {
      navigate(-1);
    }
  };

  // TWO

  useEffect(() => {
    // മോഡൽ തുറക്കുമ്പോഴും pageInitialData ലഭ്യമാകുമ്പോഴും മാത്രം പ്രവർത്തിക്കുക
    if (pageInitialData) {
      console.log("Modal Received pageInitialData:", pageInitialData);

      let formattedDate = '';
      if (pageInitialData.closingDate || pageInitialData.closing_date) {
        const dateVal = pageInitialData.closingDate || pageInitialData.closing_date;
        const dateObj = new Date(dateVal);
        formattedDate = dateObj.toISOString().split('T')[0];
      }

      let formattedOppDate = new Date().toISOString().split('T')[0];
      if (pageInitialData.opportunityDate || pageInitialData.opportunity_date) {
        const dateVal = pageInitialData.opportunityDate || pageInitialData.opportunity_date;
        const oppDateObj = new Date(dateVal);
        formattedOppDate = oppDateObj.toISOString().split('T')[0];
      }

      setFormData({
        // 1. Opportunity Details
        series: pageInitialData.series || 'CRM-OPP-.YYYY.-',
        title: pageInitialData.title || pageInitialData.leadName || pageInitialData.lead_name || pageInitialData.party || '',
        opportunityFrom: pageInitialData.opportunityFrom || pageInitialData.opportunity_from || '',
        leadName: pageInitialData.leadName || pageInitialData.lead_name || pageInitialData.party || '',
        lead_id: pageInitialData.lead_id || pageInitialData.leadId || '',
        company: pageInitialData.company || pageInitialData.organization_name || pageInitialData.organizationName || "",
        custom_fields: pageInitialData.custom_fields || {},
        status: pageInitialData.status || 'Open',
        contactPerson: pageInitialData.contactPerson || pageInitialData.contact_person || '',
        contactEmail: pageInitialData.contactEmail || pageInitialData.contact_email || pageInitialData.email || '',
        contactPhone: pageInitialData.contactPhone || pageInitialData.contact_phone || pageInitialData.phone || '',

        // 2. Deal Information
        territory: pageInitialData.territory || '',
        currency: pageInitialData.currency || 'INR',
        probability: pageInitialData.probability || 50,
        dealValue: (pageInitialData.dealValue || pageInitialData.deal_value)
          ? String(pageInitialData.dealValue || pageInitialData.deal_value).replace(/,/g, '')
          : '',
        closingDate: formattedDate,

        // 3. Source & Assignment
        leadSource: pageInitialData.leadSource || pageInitialData.source || '',
        opportunityType: pageInitialData.opportunityType || pageInitialData.opportunity_type || '',
        opportunityOwner: pageInitialData.opportunityOwner || pageInitialData.opportunity_owner || '',
        assignedTo: pageInitialData.assignedTo || pageInitialData.assigned_to || '',

        // 4. Organization Details
        noOfEmployees: pageInitialData.noOfEmployees || pageInitialData.no_of_employees || '',
        industry: pageInitialData.industry || '',
        annualRevenue: (pageInitialData.annualRevenue || pageInitialData.annual_revenue)
          ? String(pageInitialData.annualRevenue || pageInitialData.annual_revenue).replace(/,/g, '')
          : '',
        marketSegment: pageInitialData.marketSegment || pageInitialData.market_segment || '',
        website: pageInitialData.website || '',
        city: pageInitialData.city || '',
        stateProvince: pageInitialData.stateProvince || pageInitialData.state_province || '',
        country: pageInitialData.country || '',

        // 5. Additional Information
        stage: pageInitialData.stage || 'Qualification',
        printLanguage: pageInitialData.printLanguage || pageInitialData.print_language || 'English',
        opportunityDate: formattedOppDate,
        jobTitle: pageInitialData.jobTitle || pageInitialData.job_title || '',
        whatsapp: pageInitialData.whatsapp || '',
      });
    } else {
      // 🟢 മാറ്റം: ബ്രൗസർ ബാക്ക് അടിച്ചു വരുമ്പോൾ ഡാറ്റ പോവാതിരിക്കാൻ sessionStorage-ൽ ഡാറ്റ ഇല്ലെങ്കിൽ മാത്രം Default State കൊടുക്കുക
      const hasSavedData = sessionStorage.getItem('oppFormData');
      if (!hasSavedData) {
        setFormData({
          ...defaultFormState,
          company: localStorage.getItem("setup_company_name") || ""
        });
      }
    }
  }, [pageInitialData]);







  return (
    <>
      <style>{modalCss}</style>
      <div className="erp-page-viewport-wrapper text-layout-system" style={{ height: 'calc(100vh - 64px)', overflow: 'hidden', padding: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
          {/* Header */}


          {/* ── HEADER ── */}





          {/* ── ENTIRE CONTENT WRAPPED IN FORM ── */}


          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>

            {/* ── ACTION BAR ── */}
            <div style={{
              display: "flex",
              justifyContent: "space-between", /* 👈 ഇത് space-between ആക്കി */
              alignItems: "center",
              padding: "10px 40px",
              background: "#ffffff",
              borderBottom: "1px solid #e2e8f0",
              flexShrink: 0,
              zIndex: 10
            }}>

              {/* ── LEFT SIDE: Icon & Title ── */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{
                  width: "32px", height: "32px", borderRadius: "8px",
                  background: "linear-gradient(135deg, #0e8a66, #0a6b50)", display: "flex",
                  alignItems: "center", justifyContent: "center", flexShrink: 0
                }}>
                  <svg viewBox="0 0 24 24" style={{ width: "15px", height: "15px", stroke: "#fff", fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }}>
                    <path d="M12 2v4M12 22v-4M4 12H2M6 12H4M20 12h-2M22 12h-2M19.07 4.93l-2.83 2.83M4.93 19.07l2.83-2.83M19.07 19.07l-2.83-2.83M4.93 4.93l2.83 2.83" />
                    <circle cx="12" cy="12" r="4" />
                  </svg>
                </div>
                <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: "24px", fontWeight: 700, color: "#1c1b2e", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                  {isEditMode ? "Edit Opportunity" : "Create New Opportunity"}
                  <span style={{ fontSize: "12px", color: "#9b98b8", fontWeight: 400, fontFamily: "'Inter', sans-serif" }}>· Fill all required fields</span>
                </h2>
              </div>


              {/* ── RIGHT SIDE: Action Buttons ── */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>

                {/* 👇 Save / Create ബട്ടൺ ലോജിക് 👇 */}
                {!isSavedLocally ? (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="btn btn-primary"
                    style={{ height: "36px", padding: "0 16px", fontSize: "13px", background: "#099268", border: "none" }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px" }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {isEditMode ? "Save" : "Save"}
                  </button>
                ) : (
                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() => setIsTopCreateMenuOpen(!isTopCreateMenuOpen)}
                      style={{
                        display: "flex", alignItems: "center", gap: "6px",
                        height: "36px", padding: "0 16px", background: "#099268",
                        border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: "600",
                        color: "#ffffff", cursor: "pointer", transition: "all 0.2s"
                      }}
                    >
                      <span>Create</span>
                      <ChevronDown size={14} style={{ transform: isTopCreateMenuOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.2s" }} />
                    </button>

                    {isTopCreateMenuOpen && (
                      <>
                        <div onClick={() => setIsTopCreateMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 99998 }}></div>
                        <div style={{
                          position: "absolute", top: "100%", right: 0, marginTop: "8px",
                          background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px",
                          boxShadow: "0 10px 25px rgba(0,0,0,0.15)", minWidth: "160px", zIndex: 99999
                        }}>
                          <div
                            onClick={() => { setIsTopCreateMenuOpen(false); navigate(`/customers/new`); }}
                            style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                          >
                            <User size={16} color="#64748b" /> Customer
                          </div>
                          <div
                            onClick={() => {
                              setIsTopCreateMenuOpen(false);
                              const quotationData = { opportunity_id: id, party: formData.leadName || formData.company, customer_name: formData.leadName || formData.company, company: formData.company, email: formData.contactEmail, phone: formData.contactPhone, currency: formData.currency || 'USD', territory: formData.territory || '', sales_person: formData.assignedTo || '' };
                              sessionStorage.setItem('quotationPrefillData', JSON.stringify(quotationData));
                              navigate(`/quotations/new`);
                            }}
                            style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                          >
                            <FileText size={16} color="#64748b" /> Quotation
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}




                {/* 4. Customize (3-dots) Menu */}
                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                    style={{
                      width: "36px", height: "36px", borderRadius: "8px",
                      background: isMoreMenuOpen ? "#099268" : "#f8fafc",
                      border: isMoreMenuOpen ? "none" : "1px solid #cbd5e1",
                      color: isMoreMenuOpen ? "#ffffff" : "#64748b",
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s ease"
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="5" r="2.5" />
                      <circle cx="12" cy="12" r="2.5" />
                      <circle cx="12" cy="19" r="2.5" />
                    </svg>
                  </button>

                  {isMoreMenuOpen && (
                    <>
                      {/* പുറത്ത് ക്ലിക്ക് ചെയ്യുമ്പോൾ ക്ലോസ് ആവാനുള്ള അദൃശ്യമായ ലെയർ */}
                      <div
                        onClick={() => setIsMoreMenuOpen(false)}
                        style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 99998 }}
                      ></div>

                      {/* യഥാർത്ഥ ഡ്രോപ്പ്ഡൗൺ മെനു */}
                      <div style={{ position: "absolute", top: "100%", right: 0, marginTop: "8px", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", boxShadow: "0 10px 25px rgba(0,0,0,0.15)", minWidth: "160px", zIndex: 99999 }}>
                        <div
                          onClick={() => { setIsMoreMenuOpen(false); setShowCustomizeModal(true); }}
                          style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                          onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                          onMouseLeave={(e) => e.target.style.background = "transparent"}
                        >
                          <span>⚙️</span> Customize
                        </div>
                      </div>
                    </>
                  )}

                </div>

              </div>
            </div>



            {/* ── LAYOUT WRAPPER: LEFT PANEL + RIGHT CONTENT ── */}
            <div style={{ display: 'flex', flex: 1, minHeight: '0' }}>

              {/* 👇 LEFT PANEL WITH TABS 👇 */}


              <div className="left-panel">

                {/* Avatar Section */}
                <div className="avatar-box">
                  <div className="avatar-circle" title={companyNameForAvatar}>
                    <div style={{ fontSize: '40px', fontWeight: 700, lineHeight: 1 }}>
                      {initials}
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 500, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '4px' }}>
                      {companyNameForAvatar.substring(0, 16)}
                    </div>
                  </div>
                </div>

                {/* Tabs Navigation */}
                <div className="sidebar-tabs">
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
                </div>

                {/* Meta Items (Assigned To, Attachments, etc.) */}
                <div className="meta-items">

                  {/* Assigned To */}
                  <div className="meta-row" onClick={() => setIsOwnerAdvSearchOpen(true)}>
                    <div className="meta-row-left">
                      <User size={18} />
                      <span>Assigned To</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>
                        {formData.assignedTo ? formData.assignedTo.split('@')[0].substring(0, 8) + "..." : 'Unassigned'}
                      </span>
                      <button type="button" className="meta-add" onClick={(e) => {
                        e.stopPropagation();
                        // Assigned to action
                      }}>
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Attachments */}
                  <div className="meta-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="meta-row-left">
                        <Paperclip size={18} />
                        <span>Attachments</span>
                      </div>
                      <button
                        type="button"
                        className="meta-add"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Hidden file input ട്രിഗർ ചെയ്യുന്നു
                          document.getElementById('create-attachment-upload').click();
                        }}
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    {/* സെലക്ട് ചെയ്ത ഫയലുകൾ താഴെ കാണിക്കാൻ */}
                    {pendingAttachments.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                        {pendingAttachments.map((file, index) => (
                          <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', border: '1px solid #e2e8f0' }}>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '150px' }}>{file.name}</span>
                            <button type="button" onClick={() => removePendingAttachment(index)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="meta-row">
                    <div className="meta-row-left">
                      <Tag size={18} />
                      <span>Tags</span>
                    </div>
                    <button type="button" className="meta-add">
                      <Plus size={16} />
                    </button>
                  </div>

                  {/* Share */}
                  <div className="meta-row">
                    <div className="meta-row-left">
                      <Share2 size={18} />
                      <span>Share</span>
                    </div>
                    <button type="button" className="meta-add">
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="meta-divider" />

                  {/* Footer Stats & Follow Button */}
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
                    {/* <button type="button" className="follow-btn" style={{ marginTop: '16px' }}>
                      FOLLOW
                    </button> */}
                  </div>

                </div>
              </div>







              {/* 👆 LEFT PANEL ENDS 👆 */}

              {/* ── MAIN SCROLLING CONTENT AREA ── */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>





                {/* ── DETAILS TAB CONTENT ── */}
                {activeTab === "Details" && (
                  <div className="modal-body">
                    <div className="two-column-dashboard">

                      {/* ── LEFT COLUMN ── */}

                      {/* Section 1: Opportunity Details */}
                      <div className="form-section-card">
                        <div className="section-title-wrapper">
                          <div className="section-icon">1</div>
                          <div className="section-title">Opportunity Details</div>
                        </div>
                        <div className="four-col-grid">

                          <div className="form-group dropdown-container-class" data-dropdown-id="series" style={{ position: "relative" }}>
                            <label>Series <span className="required-star">*</span></label>
                            <div
                              onClick={() => setIsSeriesDropdownOpen(!isSeriesDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isSeriesDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.series ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isSeriesDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.series || "Select Series..."}
                            </div>

                            {isSeriesDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden"
                              }}>

                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {seriesOptions
                                    .filter(s => s?.toLowerCase().includes(seriesSearchTerm.toLowerCase()))
                                    .map((s, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, series: s }));
                                          setIsSeriesDropdownOpen(false);
                                          setSeriesSearchTerm("");
                                        }}
                                        style={{ padding: "10px 16px", fontSize: "14px", color: "#334155", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                                        onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                        onMouseLeave={(e) => e.target.style.background = "transparent"}
                                      >
                                        {s}
                                      </div>
                                    ))}
                                  {seriesOptions.filter(s => s?.toLowerCase().includes(seriesSearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No series found</div>
                                  )}
                                </div>
                                <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
                                  <div
                                    onClick={() => { setIsSeriesDropdownOpen(false); navigate('/naming-series/new'); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0" }}
                                    onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}
                                  >
                                    + Create a new Series
                                  </div>
                                  <div
                                    onClick={() => { setIsSeriesDropdownOpen(false); setIsSeriesAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer" }}
                                    onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}
                                  >
                                    Advanced Search
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>


                          <div className="form-group">
                            <label>Opportunity Date</label>
                            <input
                              type="date"
                              name="opportunityDate"
                              value={formData.opportunityDate}
                              onChange={handleChange}
                              onClick={(e) => e.target.showPicker && e.target.showPicker()}
                              style={{ cursor: "pointer" }}
                            />
                          </div>


                          <div className="form-group dropdown-container-class" data-dropdown-id="oppFrom" style={{ position: "relative" }}>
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


                                {/* Options List */}
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1 }}>
                                  {oppFromOptionsList
                                    .filter(opt => opt.label.toLowerCase().includes(oppFromSearchTerm.toLowerCase()))
                                    .map((opt, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          // Opportunity From മാറ്റുമ്പോൾ, നേരത്തെ സെലക്ട് ചെയ്ത പേര് (leadName) ഡിലീറ്റ് ആവാൻ 
                                          if (formData.opportunityFrom !== opt.label) {
                                            setFormData(prev => ({ ...prev, opportunityFrom: opt.label, leadName: "" }));
                                          } else {
                                            setFormData(prev => ({ ...prev, opportunityFrom: opt.label }));
                                          }
                                          setIsOppFromDropdownOpen(false);
                                          setOppFromSearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9"
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                      >
                                        <div style={{ fontSize: "14px", fontWeight: formData.opportunityFrom === opt.label ? "700" : "600", color: "#0f172a" }}>
                                          {opt.label}
                                        </div>
                                        <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
                                          {opt.category}
                                        </div>
                                      </div>
                                    ))}
                                </div>


                                {/* Footer Actions */}
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new DocType
                                  </div>
                                  <div
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
                                </div>

                              </div>
                            )}
                          </div>



                          <div className="form-group dropdown-container-class" data-dropdown-id="party" style={{ position: "relative" }}>
                            <label>
                              {formData.opportunityFrom === 'Customer' ? 'Customer' : 'Party / Lead Name'}
                              <span className="required-star"> *</span>
                            </label>

                            <div
                              onClick={() => setIsPartyDropdownOpen(!isPartyDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isPartyDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.leadName ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isPartyDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.leadName || (formData.opportunityFrom === 'Customer' ? "Select Customer..." : "Select Lead...")}
                            </div>

                            {isPartyDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50
                              }}>

                                {/* Options List */}

                                {/* Options List */}
                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {(formData.opportunityFrom === 'Customer' ? customerOptions : leadOptions)
                                    .filter(item => item?.toLowerCase().includes(partySearchTerm.toLowerCase()))
                                    .map((item, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          let mappedCompany = "";
                                          let additionalData = {};

                                          if (formData.opportunityFrom === 'Customer') {
                                            const custObj = customerFullData.find(c => (c.name || c.customer_name || c.id || c) === item);
                                            mappedCompany = custObj?.company || custObj?.customer_name || "";
                                            if (custObj) {
                                              additionalData = {
                                                lead_id: "",
                                                contactEmail: custObj.email_id || custObj.email || "",
                                                contactPhone: custObj.mobile_no || custObj.phone || "",
                                                // All required fields
                                                territory: custObj.territory || formData.territory,
                                                industry: custObj.industry || formData.industry,
                                                marketSegment: custObj.market_segment || custObj.marketSegment || formData.marketSegment,
                                                country: custObj.country || formData.country,
                                                stateProvince: custObj.state_province || custObj.state || formData.stateProvince,
                                                leadSource: custObj.source || custObj.lead_source || formData.leadSource,
                                                website: custObj.website || "",
                                                city: custObj.city || "",
                                                custom_fields: custObj.custom_fields || {}
                                              };
                                            }
                                          } else {
                                            // Lead case
                                            const leadObj = leadFullData.find(l => (l.name || l.first_name || l.id || l) === item);
                                            mappedCompany = leadObj?.organization_name || leadObj?.organizationName || leadObj?.company || "";
                                            if (leadObj) {
                                              additionalData = {
                                                lead_id: leadObj.id || leadObj.name || "",
                                                contactPerson: `${leadObj.first_name || ""} ${leadObj.last_name || ""}`.trim(),
                                                contactEmail: leadObj.email_id || leadObj.email || "",
                                                contactPhone: leadObj.mobile_no || leadObj.phone || "",
                                                // All required fields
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
                                                custom_fields: leadObj.custom_fields || {}
                                              };
                                            }
                                          }

                                          setFormData(prev => ({
                                            ...prev,
                                            leadName: item,
                                            title: item,
                                            company: mappedCompany || prev.company,
                                            ...additionalData,
                                            custom_fields: {
                                              ...(prev.custom_fields || {}),
                                              ...(additionalData.custom_fields || {})
                                            }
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
                                    ))}
                                  {/* No options found text */}
                                  {(formData.opportunityFrom === 'Customer' ? customerOptions : leadOptions).filter(item => item?.toLowerCase().includes(partySearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>
                                      No options found
                                    </div>
                                  )}
                                </div>




                              </div>
                            )}
                          </div>


                          <div className="form-group">
                            <label>Opportunity Title <span className="required-star">*</span></label>
                            <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Acme Corp — Enterprise License" />
                          </div>






                          <div className="form-group">
                            <label>Company / Organization <span className="required-star">*</span></label>
                            <input
                              type="text"
                              name="company"
                              value={formData.company}
                              onChange={handleChange}
                              required

                            />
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
                            <input type="text" name="contactPerson" value={formData.contactPerson} onChange={handleChange} placeholder="Primary contact" />
                          </div>
                          <div className="form-group">
                            <label>Job Title</label>
                            <input type="text" name="jobTitle" value={formData.jobTitle || ''} onChange={handleChange} placeholder="e.g. Sales Manager" />
                          </div>
                          <div className="form-group">
                            <label>Contact Email</label>
                            <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} placeholder="email@example.com" />
                          </div>
                          {/* 1. Contact Phone */}
                          <div className="form-group">
                            <label>Contact Phone</label>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <select
                                name="contactPhoneCode"
                                value={formData.contactPhoneCode || '+91'}
                                onChange={handleChange}
                                style={{ width: "60px", height: "44px", padding: "0 8px", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc", outline: "none", color: "#475569", fontSize: "14px" }}
                              >
                                <option value="+91">+91</option>
                                <option value="+971">+971</option>
                                <option value="+1">+1 </option>
                                <option value="+44">+44 </option>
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
                                value={formData.primaryContactCode || '+91'}
                                onChange={handleChange}
                                style={{ width: "60px", height: "44px", padding: "0 8px", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc", outline: "none", color: "#475569", fontSize: "14px" }}
                              >
                                <option value="+91">+91</option>
                                <option value="+971">+971</option>
                                <option value="+1">+1 </option>
                                <option value="+44">+44 </option>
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
                                value={formData.alternativeNumberCode || '+91'}
                                onChange={handleChange}
                                style={{ width: "60px", height: "44px", padding: "0 8px", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc", outline: "none", color: "#475569", fontSize: "14px" }}
                              >
                                <option value="+91">+91</option>
                                <option value="+971">+971</option>
                                <option value="+1">+1</option>
                                <option value="+44">+44</option>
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
                                value={formData.whatsappCode || '+91'}
                                onChange={handleChange}
                                style={{ width: "60px", height: "44px", padding: "0 8px", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc", outline: "none", color: "#475569", fontSize: "14px" }}
                              >
                                <option value="+91">+91</option>
                                <option value="+971">+971</option>
                                <option value="+1">+1 </option>
                                <option value="+44">+44 </option>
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

                          <div className="form-group dropdown-container-class" data-dropdown-id="territory" style={{ position: "relative" }}>
                            <label>Territory</label>
                            <div
                              onClick={() => setIsTerritoryDropdownOpen(!isTerritoryDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isTerritoryDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.territory ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isTerritoryDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.territory || "e.g. All Territories"}
                            </div>

                            {isTerritoryDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                              }}>


                                {/* Options List */}
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {territoryOptions
                                    .filter(opt => opt?.toLowerCase().includes(territorySearchTerm.toLowerCase()))
                                    .map((opt, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, territory: opt }));
                                          setIsTerritoryDropdownOpen(false);
                                          setTerritorySearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px",
                                          fontSize: "14px", fontWeight: formData.territory === opt ? "700" : "600", color: "#0f172a",
                                          background: formData.territory === opt ? "#f1f5f9" : "transparent"
                                        }}
                                        onMouseEnter={(e) => { if (formData.territory !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                        onMouseLeave={(e) => { if (formData.territory !== opt) e.currentTarget.style.background = "transparent" }}
                                      >
                                        {opt}
                                      </div>
                                    ))}
                                  {territoryOptions.filter(opt => opt?.toLowerCase().includes(territorySearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No territories found</div>
                                  )}
                                </div>

                                {/* Footer Actions */}
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div
                                    onClick={() => { setIsTerritoryDropdownOpen(false); navigate('/territories/new'); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new Territory
                                  </div>
                                  <div
                                    onClick={() => { setIsTerritoryDropdownOpen(false); setIsTerritoryAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
                                </div>

                              </div>
                            )}
                          </div>



                          {/* Currency Field (Probability ഡിസൈനിൽ) */}
                          <div className="form-group dropdown-container-class" data-dropdown-id="currency" style={{ position: "relative" }}>
                            <label>Currency</label>
                            <div
                              onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isCurrencyDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.currency ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isCurrencyDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.currency || "Select Currency..."}
                            </div>

                            {isCurrencyDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                              }}>


                                {/* Options List */}
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {currencyOptions
                                    .filter(opt => opt?.toLowerCase().includes(currencySearchTerm.toLowerCase()))
                                    .map((opt, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, currency: opt }));
                                          setIsCurrencyDropdownOpen(false);
                                          setCurrencySearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px",
                                          fontSize: "14px", fontWeight: formData.currency === opt ? "700" : "600", color: "#0f172a",
                                          background: formData.currency === opt ? "#f1f5f9" : "transparent"
                                        }}
                                        onMouseEnter={(e) => { if (formData.currency !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                        onMouseLeave={(e) => { if (formData.currency !== opt) e.currentTarget.style.background = "transparent" }}
                                      >
                                        {opt}
                                      </div>
                                    ))}
                                  {currencyOptions.filter(opt => opt?.toLowerCase().includes(currencySearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No currencies found</div>
                                  )}
                                </div>

                                {/* Footer Actions */}
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div
                                    onClick={() => { setIsCurrencyDropdownOpen(false); navigate('/currencies/new'); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new Currency
                                  </div>
                                  <div
                                    onClick={() => { setIsCurrencyDropdownOpen(false); setIsCurrencyAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
                                </div>

                              </div>
                            )}
                          </div>

                          <div className="form-group dropdown-container-class" data-dropdown-id="stage" style={{ position: "relative" }}>
                            <label>Sales Stage <span className="required-star">*</span></label>
                            <div
                              onClick={() => setIsStageDropdownOpen(!isStageDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isStageDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.stage ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isStageDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.stage || "Select a stage..."}
                            </div>

                            {isStageDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50
                              }}>


                                {/* Scrollable List */}
                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {stageOptions
                                    .filter(s => s?.toLowerCase().includes(stageSearchTerm.toLowerCase()))
                                    .map((s, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, stage: s }));
                                          setIsStageDropdownOpen(false);
                                          setStageSearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", fontSize: "14px", color: "#334155",
                                          cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                                          fontWeight: formData.stage === s ? "700" : "500"
                                        }}
                                        onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                        onMouseLeave={(e) => e.target.style.background = "transparent"}
                                      >
                                        {s}
                                      </div>
                                    ))}
                                  {stageOptions.filter(s => s?.toLowerCase().includes(stageSearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No options found</div>
                                  )}
                                </div>

                                {/* Footer Options */}
                                <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", borderBottomLeftRadius: "8px", borderBottomRightRadius: "8px" }}>
                                  <div
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation(); // 👈 ഫോം സബ്മിറ്റ് ആവാതിരിക്കാൻ
                                      setIsStageDropdownOpen(false);
                                      setShowSalesStageModal(true); // 👈 മോഡൽ ഓപ്പൺ ചെയ്യുന്നു
                                    }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.target.style.background = "#f1f5f9"}
                                    onMouseLeave={(e) => e.target.style.background = "transparent"}
                                  >
                                    <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new Sales Stage
                                  </div>
                                  <div
                                    onClick={() => { setIsStageDropdownOpen(false); setIsStageAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#099268", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="form-group">
                            <label>Probability (%)</label>
                            <input
                              type="number"
                              name="probability"
                              min="0"
                              max="100"
                              value={formData.probability}
                              onChange={handleChange}
                              placeholder="0"
                            />
                          </div>
                          <div className="form-group">
                            <label>Opportunity Amount</label>
                            <input
                              type="number"
                              name="dealValue" /* നിങ്ങളുടെ ഡാറ്റാബേസിലെ ഫീൽഡ് ഏതാണോ ആ പേര് നൽകുക (ഉദാ: dealValue അല്ലെങ്കിൽ expectedRevenue) */
                              className="revenue-input"
                              value={formData.dealValue || ''}
                              onChange={handleChange}
                              placeholder="Enter Amount"
                            />
                          </div>
                          <div className="form-group">
                            <label>Closing Date <span className="required-star">*</span></label>
                            <input
                              type="date"
                              name="closingDate"
                              value={formData.closingDate}
                              onChange={handleChange}
                              required
                              onClick={(e) => e.target.showPicker && e.target.showPicker()}
                              style={{ cursor: "pointer" }}
                            />
                          </div>
                        </div>
                      </div>


                      {/* ── RIGHT COLUMN ── */}


                      {/* Section 3: Source & Assignment */}
                      <div className="form-section-card">
                        <div className="section-title-wrapper">
                          <div className="section-icon">3</div>
                          <div className="section-title">Source &amp; Assignment</div>
                        </div>
                        <div className="four-col-grid">


                          <div className="form-group dropdown-container-class" data-dropdown-id="source" style={{ position: "relative" }}>
                            <label>Lead Source</label>
                            <div
                              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.leadSource ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.leadSource || "Select source..."}
                            </div>
                            {isDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden"
                              }}>

                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {leadSourceOptions
                                    .filter(source => source?.toLowerCase().includes(searchTerm.toLowerCase()))
                                    .map((source, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, leadSource: source }));
                                          setIsDropdownOpen(false); setSearchTerm("");
                                        }}
                                        style={{ padding: "10px 16px", fontSize: "14px", color: "#334155", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                                        onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                        onMouseLeave={(e) => e.target.style.background = "transparent"}
                                      >
                                        {source}
                                      </div>
                                    ))}
                                </div>
                                <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>


                                  <div
                                    onClick={() => { setIsDropdownOpen(false); setIsAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer" }}
                                    onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}
                                  >
                                    Advanced Search
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>







                          <div className="form-group dropdown-container-class" data-dropdown-id="oppType" style={{ position: "relative" }}>
                            <label>Opportunity Type</label>
                            <div
                              onClick={() => setIsOppTypeDropdownOpen(!isOppTypeDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isOppTypeDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.opportunityType ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isOppTypeDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.opportunityType || "Select type..."}
                            </div>
                            {isOppTypeDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden"
                              }}>

                                <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                  {oppTypeOptions
                                    .filter(type => type?.toLowerCase().includes(oppTypeSearchTerm.toLowerCase()))
                                    .map((type, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, opportunityType: type }));
                                          setIsOppTypeDropdownOpen(false); setOppTypeSearchTerm("");
                                        }}
                                        style={{ padding: "10px 16px", fontSize: "14px", color: "#334155", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                                        onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                        onMouseLeave={(e) => e.target.style.background = "transparent"}
                                      >
                                        {type}
                                      </div>
                                    ))}
                                </div>
                                <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
                                  <div
                                    onClick={() => {
                                      setIsOppTypeDropdownOpen(false);
                                      setShowOppTypeModal(true); // 👈 Navigate ഒഴിവാക്കി Modal open ചെയ്യുന്നു
                                    }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0" }}
                                    onMouseEnter={(e) => e.target.style.background = "#f1f5f9"}
                                    onMouseLeave={(e) => e.target.style.background = "transparent"}
                                  >
                                    + Create Opportunity Type
                                  </div>
                                  <div
                                    onClick={() => { setIsOppTypeDropdownOpen(false); setIsOppTypeAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer" }}
                                    onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}
                                  >
                                    Advanced Search
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>






                          <div className="form-group dropdown-container-class" data-dropdown-id="owner" style={{ position: "relative" }}>
                            <label>Opportunity Owner</label>
                            <div
                              onClick={() => setIsOwnerDropdownOpen(!isOwnerDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isOwnerDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.opportunityOwner ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isOwnerDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.opportunityOwner || "Select user..."}
                            </div>

                            {isOwnerDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                              }}>


                                {/* Options List (Fetched from User Doctype) */}
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1 }}>
                                  {ownerOptions
                                    .filter(opt =>
                                      (opt.email && opt.email.toLowerCase().includes(ownerSearchTerm.toLowerCase())) ||
                                      (opt.name && opt.name.toLowerCase().includes(ownerSearchTerm.toLowerCase()))
                                    )
                                    .map((opt, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          // ഡാറ്റാബേസിൽ സേവ് ചെയ്യാൻ വേണ്ട ഫീൽഡ് (email അല്ലെങ്കിൽ പേര്) ഇവിടെ സെറ്റ് ചെയ്യുക
                                          setFormData(prev => ({ ...prev, opportunityOwner: opt.email }));
                                          setIsOwnerDropdownOpen(false);
                                          setOwnerSearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9"
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                      >
                                        <div style={{ fontSize: "14px", fontWeight: formData.opportunityOwner === opt.email ? "700" : "600", color: "#0f172a" }}>
                                          {opt.email}
                                        </div>
                                        <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>
                                          {opt.name}
                                        </div>
                                      </div>
                                    ))}

                                  {ownerOptions.filter(opt => (opt.email && opt.email.toLowerCase().includes(ownerSearchTerm.toLowerCase())) || (opt.name && opt.name.toLowerCase().includes(ownerSearchTerm.toLowerCase()))).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No users found</div>
                                  )}
                                </div>

                                {/* Footer Actions */}
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div
                                    onClick={() => { setIsOwnerDropdownOpen(false); navigate('/users/create'); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new User
                                  </div>
                                  <div
                                    onClick={() => { setIsOwnerDropdownOpen(false); setIsOwnerAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>



                        </div>
                      </div>


                      {/* Section 4: Organization Details (NEW) */}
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
                              <option value="501-1000">501-1000</option>
                              <option value="1000+">1000+</option>
                            </select>
                          </div>
                          <div className="form-group dropdown-container-class" data-dropdown-id="industry" style={{ position: "relative" }}>
                            <label>Industry</label>
                            <div
                              onClick={() => setIsIndustryDropdownOpen(!isIndustryDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isIndustryDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.industry ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isIndustryDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.industry || "Select Industry..."}
                            </div>

                            {isIndustryDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                              }}>

                                {/* Options List */}
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1 }}>
                                  {industryOptions
                                    .filter(opt => opt?.toLowerCase().includes(industrySearchTerm.toLowerCase()))
                                    .map((opt, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, industry: opt }));
                                          setIsIndustryDropdownOpen(false);
                                          setIndustrySearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                                          fontSize: "14px", fontWeight: formData.industry === opt ? "700" : "600", color: "#0f172a"
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                      >
                                        {opt}
                                      </div>
                                    ))}
                                  {industryOptions.filter(opt => opt?.toLowerCase().includes(industrySearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No industries found</div>
                                  )}
                                </div>

                                {/* Footer Actions */}
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div
                                    onClick={() => { setIsIndustryDropdownOpen(false); navigate('/industries/new'); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new Industry Type
                                  </div>
                                  <div
                                    onClick={() => { setIsIndustryDropdownOpen(false); setIsIndustryAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
                                </div>

                              </div>
                            )}
                          </div>
                          <div className="form-group">
                            <label>Annual Revenue</label>
                            <input type="number" name="annualRevenue" value={formData.annualRevenue} onChange={handleChange} placeholder="0.00" />
                          </div>
                          <div className="form-group dropdown-container-class" data-dropdown-id="marketSegment" style={{ position: "relative" }}>
                            <label>Market Segment</label>
                            <div
                              onClick={() => setIsMarketSegmentDropdownOpen(!isMarketSegmentDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isMarketSegmentDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.marketSegment ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isMarketSegmentDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.marketSegment || "Select Market Segment..."}
                            </div>

                            {isMarketSegmentDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                              }}>


                                {/* Options List */}
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {marketSegmentOptions
                                    .filter(opt => opt?.toLowerCase().includes(marketSegmentSearchTerm.toLowerCase()))
                                    .map((opt, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, marketSegment: opt }));
                                          setIsMarketSegmentDropdownOpen(false);
                                          setMarketSegmentSearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px",
                                          fontSize: "14px", fontWeight: formData.marketSegment === opt ? "700" : "600", color: "#0f172a",
                                          background: formData.marketSegment === opt ? "#f1f5f9" : "transparent"
                                        }}
                                        onMouseEnter={(e) => { if (formData.marketSegment !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                        onMouseLeave={(e) => { if (formData.marketSegment !== opt) e.currentTarget.style.background = "transparent" }}
                                      >
                                        {opt}
                                      </div>
                                    ))}
                                  {marketSegmentOptions.filter(opt => opt?.toLowerCase().includes(marketSegmentSearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No options found</div>
                                  )}
                                </div>

                                {/* Footer Actions */}
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div
                                    onClick={() => { setIsMarketSegmentDropdownOpen(false); navigate('/market-segments/new'); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new Market Segment
                                  </div>
                                  <div
                                    onClick={() => { setIsMarketSegmentDropdownOpen(false); setIsMarketSegmentAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
                                </div>

                              </div>
                            )}
                          </div>
                          <div className="form-group">
                            <label>Website</label>
                            <input type="text" name="website" value={formData.website} onChange={handleChange} placeholder="www.example.com" />
                          </div>



                          <div className="form-group dropdown-container-class" data-dropdown-id="country" style={{ position: "relative" }}>
                            <label>Country</label>
                            <input
                              type="text"
                              onFocus={() => setIsCountryDropdownOpen(true)}
                              onBlur={() => setTimeout(() => setIsCountryDropdownOpen(false), 200)}
                              value={isCountryDropdownOpen ? countrySearchTerm : (formData.country || "")}
                              onChange={(e) => {
                                setIsCountryDropdownOpen(true);
                                setCountrySearchTerm(e.target.value);
                              }}
                              placeholder={isCountryDropdownOpen ? "Search Country..." : "e.g. United Arab Emirates"}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isCountryDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.country || isCountryDropdownOpen ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "text",
                                boxShadow: isCountryDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease",
                                width: "100%", outline: "none"
                              }}
                            />

                            {isCountryDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                              }}>

                                {/* Options List */}
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {countryOptions
                                    .filter(opt => opt?.toLowerCase().includes(countrySearchTerm.toLowerCase()))
                                    .map((opt, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          // Country മാറുമ്പോൾ State റീസെറ്റ് ആവാൻ കൂടെ ചേർക്കുന്നു
                                          setFormData(prev => ({ ...prev, country: opt, stateProvince: "" }));
                                          setIsCountryDropdownOpen(false);
                                          setCountrySearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px",
                                          fontSize: "14px", fontWeight: formData.country === opt ? "700" : "600", color: "#0f172a",
                                          background: formData.country === opt ? "#f1f5f9" : "transparent"
                                        }}
                                        onMouseEnter={(e) => { if (formData.country !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                        onMouseLeave={(e) => { if (formData.country !== opt) e.currentTarget.style.background = "transparent" }}
                                      >
                                        {opt}
                                      </div>
                                    ))}
                                  {countryOptions.filter(opt => opt?.toLowerCase().includes(countrySearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No countries found</div>
                                  )}
                                </div>

                                {/* Footer Actions */}
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  {/* <div 
                                        onClick={() => { setIsCountryDropdownOpen(false); navigate('/countries/new'); }}
                                        style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                      >
                                        <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new Country
                                      </div> */}
                                  <div
                                    onClick={() => { setIsCountryDropdownOpen(false); setIsCountryAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
                                </div>

                              </div>
                            )}
                          </div>







                          <div className="form-group dropdown-container-class" data-dropdown-id="stateProvince" style={{ position: "relative" }}>
                            <label>{formData.country === "United Arab Emirates" ? "Emirate" : "State/Province"}</label>
                            <div
                              onClick={() => setIsStateProvinceDropdownOpen(!isStateProvinceDropdownOpen)}
                              style={{
                                height: "44px", padding: "0 16px", border: `1px solid ${isStateProvinceDropdownOpen ? "#099268" : "#cbd5e1"}`,
                                borderRadius: "8px", fontSize: "14px", color: formData.stateProvince ? "#1e293b" : "#94a3b8",
                                background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                                boxShadow: isStateProvinceDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                              }}
                            >
                              {formData.stateProvince || "Select State/Province..."}
                            </div>

                            {isStateProvinceDropdownOpen && (
                              <div style={{
                                position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                                border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                              }}>

                                {/* Options List */}
                                <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                  {stateProvinceOptions
                                    .filter(opt => opt?.toLowerCase().includes(stateProvinceSearchTerm.toLowerCase()))
                                    .map((opt, index) => (
                                      <div
                                        key={index}
                                        onClick={() => {
                                          setFormData(prev => ({ ...prev, stateProvince: opt }));
                                          setIsStateProvinceDropdownOpen(false);
                                          setStateProvinceSearchTerm("");
                                        }}
                                        style={{
                                          padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px",
                                          fontSize: "14px", fontWeight: formData.stateProvince === opt ? "700" : "600", color: "#0f172a",
                                          background: formData.stateProvince === opt ? "#f1f5f9" : "transparent"
                                        }}
                                        onMouseEnter={(e) => { if (formData.stateProvince !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                        onMouseLeave={(e) => { if (formData.stateProvince !== opt) e.currentTarget.style.background = "transparent" }}
                                      >
                                        {opt}
                                      </div>
                                    ))}
                                  {stateProvinceOptions.filter(opt => opt?.toLowerCase().includes(stateProvinceSearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No options found</div>
                                  )}
                                </div>

                                {/* Footer Actions */}
                                <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                  <div
                                    onClick={() => { setIsStateProvinceDropdownOpen(false); navigate('/states/new'); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new State/Province
                                  </div>
                                  <div
                                    onClick={() => { setIsStateProvinceDropdownOpen(false); setIsStateAdvSearchOpen(true); }}
                                    style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8"></circle>
                                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    Advanced Search
                                  </div>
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

                      {/* Section 5: Additional Information */}
                      <div className="form-section-card">
                        <div className="section-title-wrapper">
                          <div className="section-icon">5</div>
                          <div className="section-title">Additional Information</div>
                        </div>
                        <div className="four-col-grid">

                          <div className="form-group">
                            <label>Print Language</label>
                            <input type="text" name="printLanguage" value={formData.printLanguage} onChange={handleChange} placeholder="e.g. English" />
                          </div>


                        </div>
                      </div>


                    </div>
                  </div>
                )}

                {/* ── CONTACTS TAB CONTENT ── */}
                {activeTab === "Address" && (
                  <div className="modal-body">
                    <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "6px", display: "flex", flexDirection: "column" }}>

                      {/* Primary Contact Section */}
                      <div style={{ padding: "20px 24px" }}>
                        <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: "0 0 20px 0" }}>Primary Contact</h3>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "24px", alignItems: "start" }}>

                          {/* Column 1 */}






                          {/* Column 3 */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

                          </div>

                        </div>
                      </div>



                      {/* Dynamic Mapped Office Locations block replacing the old dropdown */}
                      <div className="workspace-data-card" style={{ marginTop: '20px' }}>
                        <h3 className="card-group-title">Dynamic Mapped Office Locations</h3>

                        <div className="search-field-control-container" style={{ marginBottom: '20px', position: 'relative' }}>
                          <label className="search-box-label" style={{ fontSize: "13px", fontWeight: "400", color: "#475569", display: "block", marginBottom: "8px" }}>Select Address Link Entry Node (Type to search, or open options pool) *</label>
                          <input
                            type="text"
                            className="search-as-you-type-input-box"
                            placeholder="🔍 Search address title or city locations..."
                            value={addressSearchQuery}
                            onFocus={() => setShowAddressDropdown(true)}
                            onChange={(e) => setAddressSearchQuery(e.target.value)}
                            style={{ width: "100%", height: "40px", padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                          />

                          {showAddressDropdown && (
                            <div className="dropdown-options-floating-matrix-box" style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, maxHeight: "250px", overflowY: "auto" }}>
                              {filteredSearchOptions.length > 0 ? (
                                filteredSearchOptions.map(mAddr => (
                                  <div key={mAddr.id} className="dropdown-option-row-item" onClick={() => selectExistingAddressRow(mAddr)} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}>
                                    <div className="title-bold" style={{ fontWeight: 600, fontSize: "13px", color: "#1e293b" }}>{mAddr.address_title}</div>
                                    <div className="sub-details" style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>{mAddr.address_line1}, {mAddr.city}, {mAddr.country}</div>
                                  </div>
                                ))
                              ) : (
                                <div className="no-records-matched-row" style={{ padding: "12px 16px", fontSize: "13px", color: "#64748b" }}>No matching records registered in data rows.</div>
                              )}
                              <div className="dropdown-action-option-footer-row" onClick={launchDirectAddressCreationForm} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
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
                                  <h4 className="card-index-header-title" style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "#0f172a" }}>Linked Corporate Address Card #{idx + 1}</h4>
                                  <button type="button" onClick={() => setAddresses(prev => prev.filter((_, i) => i !== idx))} className="btn-drop-card-cross" style={{ background: "none", border: "none", fontSize: "18px", color: "#94a3b8", cursor: "pointer", padding: "0 4px" }}>&times;</button>
                                </div>
                                <div className="address-linked-summary-preview-card" style={{ padding: "16px" }}>
                                  <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#334155" }}><strong>Title Identifier:</strong> {addr.address_title}</p>
                                  <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Mapped Site Target Location:</strong> {addr.city} ({addr.country})</p>
                                  <div className="input-field-element mt-2">
                                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#64748b", marginBottom: "6px" }}>Address Link Usage Role Type *</label>
                                    <select
                                      value={addr.address_type || "Office"}
                                      onChange={(e) => updateAddressField(idx, 'address_type', e.target.value)}
                                      style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#fff" }}
                                    >
                                      <option value="Office">Office Hub</option>
                                      <option value="Billing">Billing Head</option>
                                      <option value="Shipping">Shipping Dock</option>
                                      <option value="Warehouse">Warehouse Yard</option>
                                    </select>
                                  </div>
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
                  </div>
                )}






                {/* ── ITEMS TAB CONTENT ── */}
                {activeTab === "Items" && (
                  <div className="modal-body">
                    <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "6px", display: "flex", flexDirection: "column", padding: "16px 20px" }}>

                      <h3 style={{ fontSize: "14px", fontWeight: "400", color: "#475569", margin: "0 0 8px 0" }}>Items</h3>

                      {/* Table Container */}
                      <div style={{ border: "1px solid #1e293b", borderRadius: "6px", overflow: "visible", marginBottom: "12px" }}>

                        {/* Table Header */}
                        <div style={{ display: "grid", gridTemplateColumns: "40px 50px 1fr 2fr 80px 120px 120px 40px", background: "#f8fafc", borderBottom: items.length > 0 ? "1px solid #1e293b" : "none", fontSize: "14px", fontWeight: "600", color: "#64748b" }}>
                          <div style={{ padding: "10px", borderRight: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <input type="checkbox" style={{ width: "14px", height: "14px", borderRadius: "4px", border: "1px solid #cbd5e1" }} />
                          </div>
                          <div style={{ padding: "10px", borderRight: "1px solid #1e293b", textAlign: "center" }}>No.</div>
                          <div style={{ padding: "10px", borderRight: "1px solid #1e293b" }}>Item Code</div>
                          <div style={{ padding: "10px", borderRight: "1px solid #1e293b" }}>Description</div>
                          <div style={{ padding: "10px", borderRight: "1px solid #1e293b", textAlign: "right" }}>Qty</div>
                          <div style={{ padding: "10px", borderRight: "1px solid #1e293b", textAlign: "right" }}>Rate (AED) <span style={{ color: "#ef4444" }}>*</span></div>
                          <div style={{ padding: "10px", borderRight: "1px solid #1e293b", textAlign: "right" }}>Amount (AED) <span style={{ color: "#ef4444" }}>*</span></div>
                          <div style={{ padding: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="3"></circle>
                              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                            </svg>
                          </div>
                        </div>

                        {/* Table Body */}
                        {items.length === 0 ? (
                          /* Empty State */
                          <div style={{ padding: "60px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#64748b", borderTop: "1px solid #1e293b" }}>
                            <div style={{ padding: "12px", border: "2px solid #cbd5e1", borderRadius: "8px", marginBottom: "8px" }}>
                              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="8" y1="6" x2="21" y2="6"></line>
                                <line x1="8" y1="12" x2="21" y2="12"></line>
                                <line x1="8" y1="18" x2="21" y2="18"></line>
                                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                                <line x1="3" y1="18" x2="3.01" y2="18"></line>
                              </svg>
                            </div>
                            <span style={{ fontSize: "14px", fontWeight: "500" }}>No Data</span>
                          </div>
                        ) : (
                          /* Render Added Rows */
                          <div style={{ display: "flex", flexDirection: "column" }}>
                            {items.map((item, index) => (
                              <div key={item.id} style={{ display: "grid", gridTemplateColumns: "40px 50px 1fr 2fr 80px 120px 120px 40px", borderTop: "1px solid #1e293b", background: "#ffffff", alignItems: "stretch" }}>
                                <div style={{ padding: "10px", display: "flex", alignItems: "center", justifyContent: "center", borderRight: "1px solid #1e293b" }}>
                                  <input type="checkbox" style={{ width: "14px", height: "14px" }} />
                                </div>
                                <div style={{ padding: "10px", display: "flex", alignItems: "center", justifyContent: "center", borderRight: "1px solid #1e293b", fontSize: "13px", color: "#64748b" }}>
                                  {index + 1}
                                </div>


                                <div style={{ padding: "0", borderRight: "1px solid #1e293b", position: "relative" }}>
                                  {activeItemRowId === item.id ? (
                                    <input
                                      autoFocus
                                      type="text"
                                      placeholder="Search Item..."
                                      value={itemSearchTerm}
                                      onChange={(e) => setItemSearchTerm(e.target.value)}
                                      style={{
                                        width: "100%", height: "100%", minHeight: "38px", padding: "10px",
                                        fontSize: "13px", color: "#0f172a", outline: "none", background: "#ffffff",
                                        border: "1px solid #10b981", borderRadius: "4px"
                                      }}
                                      onBlur={() => {
                                        setTimeout(() => {
                                          setActiveItemRowId(null);
                                          setItemSearchTerm("");
                                        }, 200);
                                      }}
                                    />
                                  ) : (
                                    <div
                                      onClick={() => {
                                        setActiveItemRowId(item.id);
                                        setItemSearchTerm("");
                                      }}
                                      style={{
                                        width: "100%", height: "100%", minHeight: "38px", padding: "10px",
                                        fontSize: "13px", color: item.itemCode ? "#0f172a" : "#94a3b8",
                                        cursor: "pointer", display: "flex", alignItems: "center"
                                      }}
                                    >
                                      {item.itemCode || "Select Item..."}
                                    </div>
                                  )}

                                  {activeItemRowId === item.id && (
                                    <div style={{
                                      position: "absolute", top: "100%", left: 0, marginTop: "4px", background: "#ffffff",
                                      border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                                      zIndex: 9999, overflow: "hidden", width: "260px" /* 👈 വീതി കൂട്ടി, വലതുവശത്തേക്ക് പോകാതിരിക്കാൻ */
                                    }}>

                                      {/* Options List */}
                                      <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                        {itemsOptions
                                          .filter(opt => opt?.toLowerCase().includes(itemSearchTerm.toLowerCase()))
                                          .map((opt, index) => (
                                            <div
                                              key={index}
                                              onMouseDown={(e) => { /* 👈 onClick മാറ്റി onMouseDown ആക്കി */
                                                e.preventDefault();
                                                e.stopPropagation();

                                                const selectedData = itemsFullData.find(i => (i.item_code || i.name) === opt);
                                                handleItemChange(item.id, 'itemCode', opt);

                                                if (selectedData) {
                                                  handleItemChange(item.id, 'description', selectedData.item_name || selectedData.description || "");
                                                  handleItemChange(item.id, 'rate', selectedData.standard_rate || selectedData.rate || 0);
                                                }

                                                setActiveItemRowId(null);
                                                setItemSearchTerm("");
                                              }}
                                              style={{ padding: "10px 16px", fontSize: "13px", color: "#334155", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                                              onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                              onMouseLeave={(e) => e.target.style.background = "transparent"}
                                            >
                                              {opt}
                                            </div>
                                          ))}
                                        {itemsOptions.filter(opt => opt?.toLowerCase().includes(itemSearchTerm.toLowerCase())).length === 0 && (
                                          <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No items found</div>
                                        )}
                                      </div>

                                      {/* Footer Actions */}
                                      <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
                                        <div
                                          onMouseDown={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setActiveItemRowId(null);

                                            // 1. ഇതുവരെ ഫോമിൽ ടൈപ്പ് ചെയ്ത ഡാറ്റ നഷ്ടപ്പെടാതിരിക്കാൻ സേവ് ചെയ്യുന്നു
                                            sessionStorage.setItem('oppFormData', JSON.stringify(formData));
                                            sessionStorage.setItem('returnToLeadScreen', 'true');
                                            sessionStorage.setItem('oppCreatingItemRowId', item.id);
                                            sessionStorage.setItem('oppReturnUrl', window.location.pathname + window.location.search);

                                            // 2. Item ക്രിയേറ്റ് ചെയ്യുന്ന പേജിലേക്ക് പോകുന്നു
                                            // ശ്രദ്ധിക്കുക: നിങ്ങളുടെ Item Create പേജിന്റെ ശരിയായ URL ഇവിടെ മാറ്റിക്കൊടുക്കുക
                                            navigate('/items/new');
                                          }}
                                          style={{ padding: "10px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0" }}
                                          onMouseEnter={(e) => e.target.style.background = "#f1f5f9"}
                                          onMouseLeave={(e) => e.target.style.background = "transparent"}
                                        >
                                          + Create a new Item
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>




                                <div style={{ padding: "0", borderRight: "1px solid #1e293b", display: "flex", alignItems: "center" }}>
                                  <input type="text" value={item.description} onChange={(e) => handleItemChange(item.id, 'description', e.target.value)} style={{ width: "100%", height: "100%", border: "none", padding: "10px", outline: "none", fontSize: "13px", background: "transparent" }} />
                                </div>

                                <div style={{ padding: "0", borderRight: "1px solid #1e293b", display: "flex", alignItems: "center" }}>
                                  <input
                                    type="number"
                                    value={item.qty}
                                    onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)}
                                    onFocus={(e) => {
                                      // ക്ലിക്ക് ചെയ്യുമ്പോൾ 0 ആണെങ്കിൽ ക്ലിയർ ചെയ്യുക
                                      if (item.qty === 0 || item.qty === '0') {
                                        handleItemChange(item.id, 'qty', '');
                                      }
                                    }}
                                    onBlur={(e) => {
                                      // പുറത്ത് ക്ലിക്ക് ചെയ്യുമ്പോൾ ഫീൽഡ് കാലിയാണെങ്കിൽ വീണ്ടും 0 ആക്കുക
                                      if (e.target.value === '') {
                                        handleItemChange(item.id, 'qty', 0);
                                      }
                                    }}
                                    style={{ width: "100%", height: "100%", border: "none", padding: "10px", textAlign: "right", outline: "none", fontSize: "13px", background: "transparent" }}
                                  />
                                </div>

                                <div style={{ padding: "0", borderRight: "1px solid #1e293b", display: "flex", alignItems: "center" }}>
                                  <input
                                    type="number"
                                    value={item.rate}
                                    onChange={(e) => handleItemChange(item.id, 'rate', e.target.value)}
                                    onFocus={(e) => {
                                      // ക്ലിക്ക് ചെയ്യുമ്പോൾ 0 ആണെങ്കിൽ ക്ലിയർ ചെയ്യുക
                                      if (item.rate === 0 || item.rate === '0') {
                                        handleItemChange(item.id, 'rate', '');
                                      }
                                    }}
                                    onBlur={(e) => {
                                      // പുറത്ത് ക്ലിക്ക് ചെയ്യുമ്പോൾ ഫീൽഡ് കാലിയാണെങ്കിൽ വീണ്ടും 0 ആക്കുക
                                      if (e.target.value === '') {
                                        handleItemChange(item.id, 'rate', 0);
                                      }
                                    }}
                                    style={{ width: "100%", height: "100%", border: "none", padding: "10px", textAlign: "right", outline: "none", fontSize: "13px", background: "transparent" }}
                                  />
                                </div>

                                <div style={{ padding: "10px", borderRight: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "flex-end", fontSize: "13px", fontWeight: "500", color: "#0f172a" }}>
                                  {(Number(item.qty) * Number(item.rate)).toFixed(2)}
                                </div>
                                <div style={{ padding: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                  <button type="button" onClick={() => handleRemoveRow(item.id)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "16px", fontWeight: "bold" }}>×</button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Add Buttons */}
                      <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                        <button type="button" onClick={handleAddRow} style={{ padding: "8px 12px", background: "#ffffff", border: "1px solid #1e293b", borderRadius: "4px", fontSize: "13px", fontWeight: "500", color: "#1e293b", cursor: "pointer", transition: "0.2s" }} onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "#ffffff"}>
                          Add Row
                        </button>
                        <button type="button" style={{ padding: "8px 12px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "4px", fontSize: "13px", fontWeight: "500", color: "#475569", cursor: "pointer", transition: "0.2s" }} onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "#f8fafc"}>
                          Add Multiple
                        </button>
                      </div>

                      {/* Remarks Field */}
                      <div className="form-group">
                        <label style={{ fontSize: "13px", fontWeight: "400", textTransform: "none", color: "#475569" }}>Remarks</label>
                        <textarea name="remarks" rows="2" style={{ minHeight: "50px", padding: "8px 12px", background: "#ffffff", borderColor: "#93c5fd", borderRadius: "6px" }}></textarea>
                      </div>

                    </div>
                  </div>
                )}


                {/* ── DUMMY CONTENT FOR OTHER TABS ── */}
                {activeTab !== "Details" && activeTab !== "Address" && activeTab !== "Items" && (
                  <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", background: "#f4f5fa" }}>
                    <div style={{ textAlign: "center", color: "#64748b", fontFamily: "'DM Sans', sans-serif" }}>
                      <h2 style={{ fontSize: "24px", fontWeight: "600", marginBottom: "8px", color: "#0f172a" }}>{activeTab}</h2>
                      <p style={{ fontSize: "15px" }}>This section is currently under development.</p>
                    </div>
                  </div>
                )}

                <input
                  type="file"
                  id="create-attachment-upload"
                  style={{ display: 'none' }}
                  onChange={handlePendingFileUpload}
                />
              </div>
            </div>

          </form>
        </div>
      </div>

      {/* --- Advanced Search Sub-Modal for Lead Source --- */}
      {isAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Inter', sans-serif", fontSize: "18px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Lead Source
              </h3>
              <button type="button" onClick={() => setIsAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter acquisition channels..." value={advSearchTerm} onChange={(e) => setAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Source Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leadSourceOptions
                    .filter(source => source?.toLowerCase().includes(advSearchTerm.toLowerCase()))
                    .map((source, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{source}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => { setFormData(prev => ({ ...prev, leadSource: source })); setIsAdvSearchOpen(false); setAdvSearchTerm(""); }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {leadSourceOptions.filter(source => source?.toLowerCase().includes(advSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No sources match your search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Opportunity Type --- */}
      {isOppTypeAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Opportunity Type
              </h3>
              <button type="button" onClick={() => setIsOppTypeAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter opportunity types..." value={oppTypeAdvSearchTerm} onChange={(e) => setOppTypeAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Type Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {oppTypeOptions
                    .filter(type => type?.toLowerCase().includes(oppTypeAdvSearchTerm.toLowerCase()))
                    .map((type, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{type}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => { setFormData(prev => ({ ...prev, opportunityType: type })); setIsOppTypeAdvSearchOpen(false); setOppTypeAdvSearchTerm(""); }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {oppTypeOptions.filter(type => type?.toLowerCase().includes(oppTypeAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No opportunity types match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Sales Stage --- */}
      {isStageAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Sales Stage
              </h3>
              <button type="button" onClick={() => setIsStageAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter sales stages..."
                value={stageAdvSearchTerm}
                onChange={(e) => setStageAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Stage Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stageOptions
                    .filter(stage => stage?.toLowerCase().includes(stageAdvSearchTerm.toLowerCase()))
                    .map((stage, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{stage}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, stage: stage }));
                              setIsStageAdvSearchOpen(false);
                              setStageAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {stageOptions.filter(stage => stage?.toLowerCase().includes(stageAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No sales stages match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {/* --- Advanced Search Sub-Modal for Opportunity Owner --- */}
      {isOwnerAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "600px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Opportunity Owner
              </h3>
              <button type="button" onClick={() => setIsOwnerAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter users by name or email..."
                value={ownerAdvSearchTerm}
                onChange={(e) => setOwnerAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Email</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ownerOptions
                    .filter(opt =>
                      (opt.email && opt.email.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase())) ||
                      (opt.name && opt.name.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase()))
                    )
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 600, color: "#0f172a" }}>{opt.email}</td>
                        <td style={{ padding: "12px 16px", fontSize: "13px", color: "#64748b" }}>{opt.name}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, opportunityOwner: opt.email }));
                              setIsOwnerAdvSearchOpen(false);
                              setOwnerAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {ownerOptions.filter(opt => (opt.email && opt.email.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase())) || (opt.name && opt.name.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase()))).length === 0 && (
                    <tr>
                      <td colSpan="3" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No users match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Industry --- */}
      {isIndustryAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Industry
              </h3>
              <button type="button" onClick={() => setIsIndustryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter industries..."
                value={industryAdvSearchTerm}
                onChange={(e) => setIndustryAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Industry Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {industryOptions
                    .filter(opt => opt?.toLowerCase().includes(industryAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, industry: opt }));
                              setIsIndustryAdvSearchOpen(false);
                              setIndustryAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {industryOptions.filter(opt => opt?.toLowerCase().includes(industryAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No industries match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Market Segment --- */}
      {isMarketSegmentAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Market Segment
              </h3>
              <button type="button" onClick={() => setIsMarketSegmentAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter segments..."
                value={marketSegmentAdvSearchTerm}
                onChange={(e) => setMarketSegmentAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Segment Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {marketSegmentOptions
                    .filter(opt => opt?.toLowerCase().includes(marketSegmentAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, marketSegment: opt }));
                              setIsMarketSegmentAdvSearchOpen(false);
                              setMarketSegmentAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {marketSegmentOptions.filter(opt => opt?.toLowerCase().includes(marketSegmentAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No segments match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for State/Province --- */}
      {isStateAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: State/Province
              </h3>
              <button type="button" onClick={() => setIsStateAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter states..."
                value={stateAdvSearchTerm}
                onChange={(e) => setStateAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>State Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stateProvinceOptions
                    .filter(opt => opt?.toLowerCase().includes(stateAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, stateProvince: opt }));
                              setIsStateAdvSearchOpen(false);
                              setStateAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {stateProvinceOptions.filter(opt => opt?.toLowerCase().includes(stateAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No states match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Country --- */}
      {isCountryAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Country
              </h3>
              <button type="button" onClick={() => setIsCountryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter countries..."
                value={countryAdvSearchTerm}
                onChange={(e) => setCountryAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Country Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {countryOptions
                    .filter(opt => opt?.toLowerCase().includes(countryAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, country: opt, stateProvince: "" }));
                              setIsCountryAdvSearchOpen(false);
                              setCountryAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {countryOptions.filter(opt => opt?.toLowerCase().includes(countryAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No countries match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Territory --- */}
      {isTerritoryAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Territory
              </h3>
              <button type="button" onClick={() => setIsTerritoryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter territories..."
                value={territoryAdvSearchTerm}
                onChange={(e) => setTerritoryAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Territory Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {territoryOptions
                    .filter(opt => opt?.toLowerCase().includes(territoryAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, territory: opt }));
                              setIsTerritoryAdvSearchOpen(false);
                              setTerritoryAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {territoryOptions.filter(opt => opt?.toLowerCase().includes(territoryAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No territories match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Currency --- */}
      {isCurrencyAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Currency
              </h3>
              <button type="button" onClick={() => setIsCurrencyAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter currencies..."
                value={currencyAdvSearchTerm}
                onChange={(e) => setCurrencyAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Currency Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currencyOptions
                    .filter(opt => opt?.toLowerCase().includes(currencyAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, currency: opt }));
                              setIsCurrencyAdvSearchOpen(false);
                              setCurrencyAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {currencyOptions.filter(opt => opt?.toLowerCase().includes(currencyAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No currencies match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Series --- */}
      {isSeriesAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Series
              </h3>
              <button type="button" onClick={() => setIsSeriesAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Type to filter series..."
                value={seriesAdvSearchTerm}
                onChange={(e) => setSeriesAdvSearchTerm(e.target.value)}
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Series Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {seriesOptions
                    .filter(opt => opt?.toLowerCase().includes(seriesAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, series: opt }));
                              setIsSeriesAdvSearchOpen(false);
                              setSeriesAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {seriesOptions.filter(opt => opt?.toLowerCase().includes(seriesAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No series match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}



      {/* --- Advanced Search Sub-Modal for Item --- */}
      {isItemAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Item
              </h3>
              <button type="button" onClick={() => setIsItemAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter items..." value={itemAdvSearchTerm} onChange={(e) => setItemAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Item Code</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsOptions
                    .filter(opt => opt?.toLowerCase().includes(itemAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => {
                              // തിരികെ വരുമ്പോൾ ഡാറ്റ ഫിൽ ചെയ്യണം
                              const selectedData = itemsFullData.find(i => (i.item_code || i.name) === opt);
                              handleItemChange(activeItemAdvSearch, 'itemCode', opt);
                              if (selectedData) {
                                handleItemChange(activeItemAdvSearch, 'description', selectedData.item_name || selectedData.description || "");
                                handleItemChange(activeItemAdvSearch, 'rate', selectedData.standard_rate || selectedData.rate || 0);
                              }
                              setIsItemAdvSearchOpen(false);
                              setItemAdvSearchTerm("");
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {itemsOptions.filter(opt => opt?.toLowerCase().includes(itemAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No items match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}





      {isAddressAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={() => setIsAddressAdvSearchOpen(false)}>
          <div className="form-section-card" style={{ width: "550px", background: "#ffffff", padding: "24px" }} onClick={e => e.stopPropagation()}>
            <h3>Advanced Search: Address</h3>
            <input type="text" placeholder="Search..." value={addressAdvSearchTerm} onChange={(e) => setAddressAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", marginTop: "10px", marginBottom: "16px", padding: "0 14px" }} />
            <div style={{ maxHeight: "280px", overflowY: "auto" }}>
              {addressOptions
                .filter(addr => addr?.toLowerCase().includes(addressAdvSearchTerm.toLowerCase()))
                .map((addr, idx) => (
                  <div key={idx} onClick={() => { setFormData(prev => ({ ...prev, address: addr })); setIsAddressAdvSearchOpen(false); }}
                    style={{ padding: "12px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}>
                    {addr}
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      <CustomizeFormModal
        isOpen={isCustomizeMode}
        onClose={() => setIsCustomizeMode(false)}
        doctype="Opportunity"
        onSave={() => {
          console.log("Create Opportunity Form layout saved");
          setIsCustomizeMode(false);
        }}
      />

      {/* --- Item Creation Sub-Modal --- */}
      {isCreateItemModalOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ItemModal
            isOpen={isCreateItemModalOpen}
            onClose={() => setIsCreateItemModalOpen(false)}
            onSubmit={async (itemData) => {
              try {
                const token = localStorage.getItem('access_token');
                const response = await fetch(`${API_BASE_URL}/items`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify(itemData)
                });

                if (response.ok) {
                  alert("Item created successfully!");
                  setIsCreateItemModalOpen(false);
                  fetchItems();
                } else {
                  // 👇 സ്ക്രീനിൽ കൃത്യമായ എറർ കാണിക്കാനുള്ള മാറ്റം 👇
                  const errorData = await response.json();
                  const errorMessage = errorData.detail || "Failed to create item.";
                  alert("Error: " + errorMessage); // സ്ക്രീനിൽ "Error: Item 'apple14' already exists" എന്ന് വരും!
                }
              } catch (error) {
                console.error("Error creating item:", error);
              }
            }}
          />
        </div>
      )}

      {showOppTypeModal && (
        <OpportunityTypeModal
          isOpen={showOppTypeModal}
          onClose={() => setShowOppTypeModal(false)}
          isEditing={false}
          onSuccess={() => {
            // പുതിയ Type create ചെയ്തു കഴിഞ്ഞാൽ ഉടനെ list അപ്ഡേറ്റ് ചെയ്യാൻ
            fetchOppTypes();
            setShowOppTypeModal(false);
          }}
        />
      )}

      {/* --- Sales Stage Sub-Modal --- */}
      {showSalesStageModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99999 }}> {/* 👈 ഈ div കൂട്ടിച്ചേർക്കുക */}
          <SalesStageModal
            isOpen={showSalesStageModal}
            onClose={() => setShowSalesStageModal(false)}
            isEditing={false}
            onSuccess={(newStageName) => {
              // 1. ലിസ്റ്റ് പുതുക്കാൻ ഫംഗ്ഷൻ വിളിക്കുക
              fetchSalesStages();

              // 2. പുതിയതായി ഉണ്ടാക്കിയ സ്റ്റേജ് ഫോമിലേക്ക് സെലക്ട് ആവാൻ
              setFormData(prev => ({ ...prev, stage: newStageName }));

              // 3. മോഡൽ ക്ലോസ് ചെയ്യുക
              setShowSalesStageModal(false);
            }}
          />
        </div>
      )}



      {showAddressModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99999 }}>
          <AddressModal
            isOpen={showAddressModal}
            onClose={() => setShowAddressModal(false)}
            // 👇 ഇവിടെ onSuccess എന്നതിന് പകരം onSubmit എന്ന് കൊടുക്കുക 👇
            onSubmit={(newAddress) => {
              // 1. ലിസ്റ്റിലേക്ക് ഉടനെ തന്നെ പുതിയ അഡ്രസ്സ് ചേർക്കുന്നു
              if (newAddress) {
                setAddressOptions(prev => [...prev, newAddress]);
              }

              // 2. ബാക്കെൻഡിൽ നിന്നും ലേറ്റസ്റ്റ് ഡാറ്റ കിട്ടാൻ ഇത് വിളിക്കാം
              fetchAddresses();

              setShowAddressModal(false);
            }}
          />
        </div>
      )}


      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Opportunity"
        onSave={() => {
          console.log("Create Opportunity Form layout saved");
          setShowCustomizeModal(false);
        }}
      />

    </>
  );
}