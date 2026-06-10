import { API_BASE_URL } from "../../config";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── PAGE CONTAINER ── full viewport coverage */
  .page-container {
    background: #f4f5fa;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    position: fixed;
    inset: 0;
    z-index: 100;
  }

  /* ── HEADER ── reduced side padding for more space */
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

  /* ── TABS NAVIGATION ── */
  .tabs-container {
    display: flex;
    padding: 0 24px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    gap: 32px;
    flex-shrink: 0;
    z-index: 5;
    box-shadow: 0 2px 10px rgba(0,0,0,0.02);
  }
  
  .tab-button {
    background: transparent;
    border: none;
    padding: 16px 0;
    font-size: 14px;
    font-weight: 600;
    color: #64748b;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    transition: color 0.2s ease;
  }
  
  .tab-button:hover {
    color: #0f172a;
  }
  
  .tab-button.active {
    color: #099268;
  }
  
  .tab-button.active::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 2px;
    background: #099268;
  }

  /* ── BODY ── no side padding → full width */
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

  /* ── TWO COLUMN LAYOUT ── full width, no max-width restriction */
  .two-column-dashboard {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    align-items: start;
    width: 100%;
    margin: 0;
  }

  .dashboard-column {
    display: flex;
    flex-direction: column;
    gap: 24px;
    min-width: 0; /* prevents overflow */
  }

  /* ── SECTION CARD ── slightly tighter but still spacious */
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
    font-family: 'Sora', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.3px;
  }

  /* ── FORM GRID ── */
  .four-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px 24px;
  }

  .full-width {
    grid-column: span 2;
  }

  /* ── FORM GROUP & LABELS ── */
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-group label {
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    display: flex;
    align-items: center;
    gap: 4px;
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
    font-family: 'DM Sans', sans-serif;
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

  /* Expected revenue display */
  .revenue-display {
    height: 44px; padding: 0 16px; border: 1px solid #a7f3d0; border-radius: 8px;
    font-size: 15px; font-family: 'Sora', sans-serif; font-weight: 700;
    color: #047857; background: #ecfdf5; display: flex; align-items: center; letter-spacing: -0.3px;
  }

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

  /* Footer – reduced side padding */
  .page-footer {
    height: 76px; padding: 0 24px; border-top: 1px solid #e2e8f0; background: #ffffff;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 10;
  }
  .page-footer-hint { font-size: 13px; color: #64748b; font-weight: 500; }
  .page-footer-hint span { color: #ef4444; font-weight: 700; }
  .page-footer-actions { display: flex; gap: 12px; }

  /* Buttons */
  .btn {
    height: 44px; padding: 0 24px; border-radius: 8px; font-size: 14px; font-weight: 600;
    cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none; display: flex; align-items: center; gap: 8px; outline: none;
  }
  .btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
  .btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; color: #0f172a; }
  .btn-primary { background: #099268; color: #ffffff; font-family: 'Sora', sans-serif; box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2); }
  .btn-primary:hover { background: #087f5b; box-shadow: 0 6px 16px rgba(9, 146, 104, 0.3); transform: translateY(-1px); }
  .btn-primary:disabled { background: #94a3b8; cursor: not-allowed; box-shadow: none; transform: none; }

  /* Advanced Search Modals */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(15, 14, 30, 0.35); display: flex; align-items: center; justify-content: center; z-index: 1100; backdrop-filter: blur(8px);
  }

  /* Responsive – adjust padding on smaller screens */
  @media (max-width: 1024px) {
    .two-column-dashboard { grid-template-columns: 1fr; gap: 16px; }
    .page-body { padding: 20px; }
    .page-header, .page-footer { padding: 0 20px; }
  }
`;


const CLOSED_LOST = "Closed Lost";

const defaultFormState = {
  series: 'CRM-OPP-.YYYY.-',
  title: '',
  opportunityFrom: '', 
  leadName: '',
  status: 'Open', 
  visitId: '', 
  company: '',
  contactPerson: '',
  contactEmail: '',
  contactPhone: '',
  opportunityDate: '', 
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
};

export default function DetailOpportunityPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  // Active Tab State (Details, Activities, Notes, Attachments, Connections)
  const [activeTab, setActiveTab] = useState("Details");

  const [formData, setFormData] = useState(defaultFormState);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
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
  const [customerOptions, setCustomerOptions] = useState([]);
  const [isPartyDropdownOpen, setIsPartyDropdownOpen] = useState(false);
  const [partySearchTerm, setPartySearchTerm] = useState("");

  // Opportunity From States
  const [isOppFromDropdownOpen, setIsOppFromDropdownOpen] = useState(false);
  const [oppFromSearchTerm, setOppFromSearchTerm] = useState("");

  // Opportunity Owner States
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

  const [companyOptions, setCompanyOptions] = useState([]);
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [companySearchTerm, setCompanySearchTerm] = useState("");
  
  // Advanced Search States for Company
  const [isCompanyAdvSearchOpen, setIsCompanyAdvSearchOpen] = useState(false);
  const [companyAdvSearchTerm, setCompanyAdvSearchTerm] = useState("");

  const oppFromOptionsList = [
    { label: "Customer", category: "Selling" },
    { label: "Lead", category: "CRM" }
  ];

  // ==========================================
  // API FETCH LOGIC FOR OPPORTUNITY DETAILS
  // ==========================================



  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const url = `${API_BASE_URL}/companies?t=${new Date().getTime()}`;
        const response = await fetch(url, { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const rawCompanies = data.companies || data.data || data.message || (Array.isArray(data) ? data : []);
          const companiesList = rawCompanies.map(c => c.name || c.company_name || c);
          setCompanyOptions(companiesList);
        } else {
          console.error("Failed to fetch companies, Status:", response.status);
        }
      } catch (error) {
        console.error("Error fetching companies:", error);
      }
    };
    
    fetchCompanies();
  }, []);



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

          let formattedOppDate = '';
          if (initialData.opportunity_date || initialData.opportunityDate) {
            const oppDateObj = new Date(initialData.opportunity_date || initialData.opportunityDate);
            formattedOppDate = oppDateObj.toISOString().split('T')[0];
          }

          setFormData({
            series: initialData.series || 'CRM-OPP-.YYYY.-',
            title: initialData.title || '',
            opportunityFrom: initialData.opportunity_from || '',
            leadName: initialData.lead_name || '',
            status: initialData.status || 'Open',
            visitId: initialData.visit_id || '',
            company: initialData.company || '',
            contactPerson: initialData.contact_person || '',
            contactEmail: initialData.contact_email || '',
            contactPhone: initialData.contact_phone || '',
            opportunityDate: formattedOppDate,
            dealValue: initialData.deal_value || '',
            currency: initialData.currency || 'INR',
            stage: initialData.stage || 'Qualification',
            probability: initialData.probability || 50,
            closingDate: formattedDate,
            lossReason: initialData.loss_reason || '',
            pipeline: initialData.pipeline || 'Sales',
            opportunityType: initialData.opportunity_type || '',
            leadSource: initialData.source || '',
            assignedTo: initialData.opportunity_owner || '', 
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
        }
      } catch (error) {
        console.error("Error fetching opportunity details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOpportunityDetails();
  }, [id]);


  // ==========================================
  // OPTIONS FETCHING LOGIC 
  // ==========================================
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
          let parsedLeads = [];
          if (Array.isArray(leadData)) {
              parsedLeads = leadData.length > 0 && typeof leadData[0] === 'object' ? leadData.map(l => l.name || l.first_name || l.id) : leadData;
          } else if (leadData?.data && Array.isArray(leadData.data)) {
              parsedLeads = leadData.data.map(l => l.name || l.first_name || l);
          }
          setLeadOptions(parsedLeads);
        }

        const custRes = await fetch(`${API_BASE_URL}/customers`, { headers });
        if (custRes.ok) {
          const custData = await custRes.json();
          let parsedCusts = [];
          if (Array.isArray(custData)) {
              parsedCusts = custData.length > 0 && typeof custData[0] === 'object' ? custData.map(c => c.name || c.customer_name || c.id) : custData;
          } else if (custData?.data && Array.isArray(custData.data)) {
              parsedCusts = custData.data.map(c => c.name || c.customer_name || c);
          }
          setCustomerOptions(parsedCusts);
        }
      } catch (error) { console.error(error); }
    };
    fetchParties();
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
    
    const currencyCode = formData.currency ? formData.currency.toUpperCase().trim() : 'INR';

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

  // ==========================================
  // SUBMIT (UPDATE) API LOGIC
  // ==========================================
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
      contact_email: formData.contactEmail,
      contact_phone: formData.contactPhone,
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
      opportunity_owner: formData.assignedTo, 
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
      products: formData.products,
      tags: formData.tags,
      notes: formData.notes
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
    return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', background:'#f4f5fa', fontFamily:"'DM Sans', sans-serif" }}>Loading Details...</div>;
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="page-container">
        
        {/* ── HEADER ── */}
        <div className="page-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button type="button" className="back-btn" onClick={() => navigate(-1)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            </button>
            <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: "18px", fontWeight: 700, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "10px" }}>
              Opportunity Details
              <span style={{ fontSize: "14px", color: "#64748b", fontWeight: 500, fontFamily: "'DM Sans', sans-serif", borderLeft: "1px solid #cbd5e1", paddingLeft: "10px" }}>
                {formData.title || formData.series}
              </span>
            </h2>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="tabs-container">
          {['Details', 'Contacts', 'Items'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`tab-button ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── CONDITIONALLY RENDER CONTENT ── */}
        {activeTab === "Details" ? (
          /* Form Body - Shows only if "Details" is active */
          <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
            <div className="page-body">

              <div className="two-column-dashboard">
                
                {/* ── LEFT COLUMN ── */}
                <div className="dashboard-column">
                  {/* Section 1: Opportunity Details */}
                  <div className="form-section-card">
                    <div className="section-title-wrapper">
                      <div className="section-icon">1</div>
                      <div className="section-title">Opportunity Details</div>
                    </div>
                    <div className="four-col-grid">
                      <div className="form-group full-width">
                        <label>Series <span className="required-star">*</span></label>
                        <select name="series" value={formData.series} onChange={handleChange} required style={{ appearance: "auto" }}>
                          <option value="CRM-OPP-.YYYY.-">CRM-OPP-.YYYY.-</option>
                          <option value="CRM-OPP-.YYYY.-.#####">CRM-OPP-.YYYY.-.#####</option>
                          <option value="CRM-OPP-.YYYYMM.-">CRM-OPP-.YYYYMM.-</option>
                          <option value="CRM-OPP-.YYYYMM.-.#####">CRM-OPP-.YYYYMM.-.#####</option>
                        </select>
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
                              <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                                <input 
                                  type="text" placeholder="Search..." value={oppFromSearchTerm} onChange={(e) => setOppFromSearchTerm(e.target.value)}
                                  style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                                />
                              </div>
                              <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1 }}>
                                {oppFromOptionsList
                                  .filter(opt => opt.label.toLowerCase().includes(oppFromSearchTerm.toLowerCase()))
                                  .map((opt, index) => (
                                    <div 
                                      key={index}
                                      onClick={() => {
                                        if (formData.opportunityFrom !== opt.label) {
                                          setFormData(prev => ({ ...prev, opportunityFrom: opt.label, leadName: "" }));
                                        } else {
                                          setFormData(prev => ({ ...prev, opportunityFrom: opt.label }));
                                        }
                                        setIsOppFromDropdownOpen(false); 
                                        setOppFromSearchTerm("");
                                      }}
                                      style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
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
                            </div>
                          )}
                        </div>

                         <div className="form-group" style={{ position: "relative" }}>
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
                              <div style={{ padding: "8px", borderBottom: "1px solid #e2e8f0" }}>
                                <input 
                                  type="text" placeholder="Search..." value={partySearchTerm} onChange={(e) => setPartySearchTerm(e.target.value)}
                                  style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                                />
                              </div>
                              <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                                {(formData.opportunityFrom === 'Customer' ? customerOptions : leadOptions)
                                  .filter(item => item?.toLowerCase().includes(partySearchTerm.toLowerCase()))
                                  .map((item, index) => (
                                    <div 
                                      key={index}
                                      onClick={() => {
                                        setFormData(prev => ({ ...prev, leadName: item }));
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
                                {(formData.opportunityFrom === 'Customer' ? customerOptions : leadOptions).filter(item => item?.toLowerCase().includes(partySearchTerm.toLowerCase())).length === 0 && (
                                  <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No options found</div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        
                      <div className="form-group full-width">
                        <label>Opportunity Title <span className="required-star">*</span></label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Acme Corp — Enterprise License" />
                      </div>
                       
                      <div className="form-group" style={{ position: "relative" }}>
                          <label>Company <span className="required-star">*</span></label>
                          <div 
                            onClick={() => setIsCompanyDropdownOpen(!isCompanyDropdownOpen)}
                            style={{
                              height: "44px", padding: "0 16px", border: `1px solid ${isCompanyDropdownOpen ? "#099268" : "#cbd5e1"}`,
                              borderRadius: "8px", fontSize: "14px", color: formData.company ? "#1e293b" : "#94a3b8",
                              background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                              boxShadow: isCompanyDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                            }}
                          >
                            {formData.company || "Select Company..."}
                          </div>

                          {isCompanyDropdownOpen && (
                            <div style={{
                              position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                              border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                            }}>
                              
                              {/* Search Box */}
                              <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                                <input 
                                  type="text" placeholder="Search..." value={companySearchTerm} onChange={(e) => setCompanySearchTerm(e.target.value)}
                                  style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                                />
                              </div>

                              {/* Options List */}
                              <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                                {companyOptions
                                  .filter(opt => opt?.toLowerCase().includes(companySearchTerm.toLowerCase()))
                                  .map((opt, index) => (
                                    <div 
                                      key={index}
                                      onClick={() => {
                                        setFormData(prev => ({ ...prev, company: opt })); 
                                        setIsCompanyDropdownOpen(false); 
                                        setCompanySearchTerm("");
                                      }}
                                      style={{ 
                                        padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px",
                                        fontSize: "14px", fontWeight: formData.company === opt ? "700" : "600", color: "#0f172a",
                                        background: formData.company === opt ? "#f1f5f9" : "transparent"
                                      }}
                                      onMouseEnter={(e) => { if(formData.company !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                      onMouseLeave={(e) => { if(formData.company !== opt) e.currentTarget.style.background = "transparent" }}
                                    >
                                      {opt}
                                    </div>
                                  ))}
                                  {companyOptions.filter(opt => opt?.toLowerCase().includes(companySearchTerm.toLowerCase())).length === 0 && (
                                    <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No companies found</div>
                                  )}
                              </div>

                              {/* Footer Actions */}
                              <div style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", flexShrink: 0 }}>
                                <div 
                                  onClick={() => { setIsCompanyDropdownOpen(false); navigate('/companies/new'); }}
                                  style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#475569", cursor: "pointer", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "8px" }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                >
                                  <span style={{ fontSize: "16px", fontWeight: "bold" }}>+</span> Create a new Company
                                </div>
                                <div 
                                  onClick={() => { setIsCompanyDropdownOpen(false); setIsCompanyAdvSearchOpen(true); }}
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
                        <label>Contact Email</label>
                        <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} placeholder="email@example.com" />
                      </div>
                      <div className="form-group full-width">
                        <label>Contact Phone</label>
                        <input type="tel" name="contactPhone" value={formData.contactPhone} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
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


                         {/* Territory Field */}
                      <div className="form-group full-width" style={{ position: "relative" }}>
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
                            <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                              <input 
                                type="text" placeholder="Search..." value={territorySearchTerm} onChange={(e) => setTerritorySearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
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
                                    onMouseEnter={(e) => { if(formData.territory !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                    onMouseLeave={(e) => { if(formData.territory !== opt) e.currentTarget.style.background = "transparent" }}
                                  >
                                    {opt}
                                  </div>
                                ))}
                            </div>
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

                    
                      {/* Currency Field */}
                      <div className="form-group full-width" style={{ position: "relative" }}>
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
                            
                            <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                              <input 
                                type="text" placeholder="Search..." value={currencySearchTerm} onChange={(e) => setCurrencySearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>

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
                                    onMouseEnter={(e) => { if(formData.currency !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                    onMouseLeave={(e) => { if(formData.currency !== opt) e.currentTarget.style.background = "transparent" }}
                                  >
                                    {opt}
                                  </div>
                                ))}
                                {currencyOptions.filter(opt => opt?.toLowerCase().includes(currencySearchTerm.toLowerCase())).length === 0 && (
                                  <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No currencies found</div>
                                )}
                            </div>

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
                    
                     <div className="form-group full-width">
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


                    <div className="form-group full-width">
  <label>Opportunity Amount</label>
  <input 
    type="number" 
    name="dealValue" 
    className="revenue-input"
    value={formData.dealValue || ''} 
    onChange={handleChange} 
    placeholder="Enter Amount"
  />
</div>
                      <div className="form-group">
                        <label>Closing Date <span className="required-star">*</span></label>
                        <input type="date" name="closingDate" value={formData.closingDate} onChange={handleChange} required />
                      </div>
                      
                    </div>
                  </div>
                </div>

                {/* ── RIGHT COLUMN ── */}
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
                            <div style={{ padding: "8px" }}>
                              <input 
                                type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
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
                                onClick={() => { setIsDropdownOpen(false); navigate('/create-source'); }}
                                style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0" }}
                                onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}
                              >
                                + Create a new Source
                              </div>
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

                      <div className="form-group" style={{ position: "relative" }}>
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
                            <div style={{ padding: "8px" }}>
                              <input 
                                type="text" placeholder="Search..." value={oppTypeSearchTerm} onChange={(e) => setOppTypeSearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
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
                                onClick={() => { setIsOppTypeDropdownOpen(false); navigate('/opportunity-types/new'); }}
                                style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0" }}
                                onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}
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
                      
                     

                      <div className="form-group full-width" style={{ position: "relative" }}>
                        <label>Opportunity Owner</label>
                        <div 
                          onClick={() => setIsOwnerDropdownOpen(!isOwnerDropdownOpen)}
                          style={{
                            height: "44px", padding: "0 16px", border: `1px solid ${isOwnerDropdownOpen ? "#099268" : "#cbd5e1"}`,
                            borderRadius: "8px", fontSize: "14px", color: formData.assignedTo ? "#1e293b" : "#94a3b8",
                            background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                            boxShadow: isOwnerDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                          }}
                        >
                          {formData.assignedTo || "Select user..."}
                        </div>

                        {isOwnerDropdownOpen && (
                          <div style={{
                            position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                            border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                          }}>
                            <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                              <input 
                                type="text" placeholder="Search..." value={ownerSearchTerm} onChange={(e) => setOwnerSearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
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
                                      setFormData(prev => ({ ...prev, assignedTo: opt.email })); 
                                      setIsOwnerDropdownOpen(false); 
                                      setOwnerSearchTerm("");
                                    }}
                                    style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                  >
                                    <div style={{ fontSize: "14px", fontWeight: formData.assignedTo === opt.email ? "700" : "600", color: "#0f172a" }}>
                                      {opt.email}
                                    </div>
                                    <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>
                                      {opt.name}
                                    </div>
                                  </div>
                                ))}
                            </div>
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
                      
                      {/* Industry Field */}
                      <div className="form-group" style={{ position: "relative" }}>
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
                            <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                              <input 
                                type="text" placeholder="Search..." value={industrySearchTerm} onChange={(e) => setIndustrySearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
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
                            </div>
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
                      
                      {/* Market Segment Field */}
                      <div className="form-group" style={{ position: "relative" }}>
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
                            <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                              <input 
                                type="text" placeholder="Search..." value={marketSegmentSearchTerm} onChange={(e) => setMarketSegmentSearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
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
                                    onMouseEnter={(e) => { if(formData.marketSegment !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                    onMouseLeave={(e) => { if(formData.marketSegment !== opt) e.currentTarget.style.background = "transparent" }}
                                  >
                                    {opt}
                                  </div>
                                ))}
                            </div>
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
                      
                      <div className="form-group">
                        <label>City</label>
                        <input type="text" name="city" value={formData.city} onChange={handleChange} />
                      </div>

                      {/* State/Province Field */}
                      <div className="form-group" style={{ position: "relative" }}>
                        <label>State/Province</label>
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
                            <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                              <input 
                                type="text" placeholder="Search..." value={stateProvinceSearchTerm} onChange={(e) => setStateProvinceSearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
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
                                    onMouseEnter={(e) => { if(formData.stateProvince !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                    onMouseLeave={(e) => { if(formData.stateProvince !== opt) e.currentTarget.style.background = "transparent" }}
                                  >
                                    {opt}
                                  </div>
                                ))}
                            </div>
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

                      {/* Country Field */}
                      <div className="form-group" style={{ position: "relative" }}>
                        <label>Country</label>
                        <div 
                          onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                          style={{
                            height: "44px", padding: "0 16px", border: `1px solid ${isCountryDropdownOpen ? "#099268" : "#cbd5e1"}`,
                            borderRadius: "8px", fontSize: "14px", color: formData.country ? "#1e293b" : "#94a3b8",
                            background: "#ffffff", display: "flex", alignItems: "center", cursor: "pointer",
                            boxShadow: isCountryDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease"
                          }}
                        >
                          {formData.country || "e.g. United Arab Emirates"}
                        </div>
                        {isCountryDropdownOpen && (
                          <div style={{
                            position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                            border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden", display: "flex", flexDirection: "column"
                          }}>
                            <div style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", flexShrink: 0 }}>
                              <input 
                                type="text" placeholder="Search..." value={countrySearchTerm} onChange={(e) => setCountrySearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
                            <div style={{ maxHeight: "180px", overflowY: "auto", flex: 1, padding: "8px 0" }}>
                              {countryOptions
                                .filter(opt => opt?.toLowerCase().includes(countrySearchTerm.toLowerCase()))
                                .map((opt, index) => (
                                  <div 
                                    key={index}
                                    onClick={() => {
                                      setFormData(prev => ({ ...prev, country: opt, stateProvince: "" })); 
                                      setIsCountryDropdownOpen(false); 
                                      setCountrySearchTerm("");
                                    }}
                                    style={{ 
                                      padding: "10px 16px", cursor: "pointer", margin: "0 8px 4px 8px", borderRadius: "6px",
                                      fontSize: "14px", fontWeight: formData.country === opt ? "700" : "600", color: "#0f172a",
                                      background: formData.country === opt ? "#f1f5f9" : "transparent"
                                    }}
                                    onMouseEnter={(e) => { if(formData.country !== opt) e.currentTarget.style.background = "#f8fafc" }}
                                    onMouseLeave={(e) => { if(formData.country !== opt) e.currentTarget.style.background = "transparent" }}
                                  >
                                    {opt}
                                  </div>
                                ))}
                            </div>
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

                    </div>
                  </div>

                  {/* Section 5: Additional Information */}
                  <div className="form-section-card">
                    <div className="section-title-wrapper">
                      <div className="section-icon">5</div>
                      <div className="section-title">Additional Information</div>
                    </div>
                    <div className="four-col-grid">

                         <div className="form-group full-width" style={{ position: "relative" }}>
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
                            <div style={{ padding: "8px", borderBottom: "1px solid #e2e8f0" }}>
                              <input 
                                type="text" placeholder="Search..." value={stageSearchTerm} onChange={(e) => setStageSearchTerm(e.target.value)}
                                style={{ width: "100%", height: "36px", padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                              />
                            </div>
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
                            </div>
                            <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", borderBottomLeftRadius: "8px", borderBottomRightRadius: "8px" }}>
                              <div 
                                onClick={() => { setIsStageDropdownOpen(false); navigate('/sales-stages/create'); }}
                                style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "600", color: "#099268", cursor: "pointer", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "8px" }}
                                onMouseEnter={(e) => e.target.style.background = "#f1f5f9"} onMouseLeave={(e) => e.target.style.background = "transparent"}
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

                      <div className="form-group full-width">
                        <label>Print Language</label>
                        <input type="text" name="printLanguage" value={formData.printLanguage} onChange={handleChange} placeholder="e.g. English" />
                      </div>

                       <div className="form-group">
                        <label>Opportunity Date</label>
                        <input type="date" name="opportunityDate" value={formData.opportunityDate} onChange={handleChange} />
                      </div>
                      
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="page-footer">
              <div className="page-footer-hint">Fields marked <span>*</span> are required</div>
              <div className="page-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)} disabled={isSaving}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? "Saving..." : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Update Opportunity
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* Dummy Content for Other Tabs */
          <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", background: "#f4f5fa" }}>
            <div style={{ textAlign: "center", color: "#64748b", fontFamily: "'DM Sans', sans-serif" }}>
              <h2 style={{ fontSize: "24px", fontWeight: "600", marginBottom: "8px", color: "#0f172a" }}>{activeTab}</h2>
              <p style={{ fontSize: "15px" }}>This section is currently under development.</p>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================
          ALL ADVANCED SEARCH MODALS 
      ========================================================= */}
      {/* Advanced Search Sub-Modal for Lead Source */}
      {isAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Lead Source</h3>
              <button type="button" onClick={() => setIsAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={advSearchTerm} onChange={(e) => setAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {leadSourceOptions.filter(s => s?.toLowerCase().includes(advSearchTerm.toLowerCase())).map((source, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{source}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, leadSource: source })); setIsAdvSearchOpen(false); setAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for Opportunity Type */}
      {isOppTypeAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Opportunity Type</h3>
              <button type="button" onClick={() => setIsOppTypeAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={oppTypeAdvSearchTerm} onChange={(e) => setOppTypeAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {oppTypeOptions.filter(type => type?.toLowerCase().includes(oppTypeAdvSearchTerm.toLowerCase())).map((type, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{type}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, opportunityType: type })); setIsOppTypeAdvSearchOpen(false); setOppTypeAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for Sales Stage */}
      {isStageAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Sales Stage</h3>
              <button type="button" onClick={() => setIsStageAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={stageAdvSearchTerm} onChange={(e) => setStageAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {stageOptions.filter(stage => stage?.toLowerCase().includes(stageAdvSearchTerm.toLowerCase())).map((stage, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{stage}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, stage: stage })); setIsStageAdvSearchOpen(false); setStageAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for Opportunity Owner */}
      {isOwnerAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "600px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Opportunity Owner</h3>
              <button type="button" onClick={() => setIsOwnerAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={ownerAdvSearchTerm} onChange={(e) => setOwnerAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase" }}>Email</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase" }}>Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ownerOptions.filter(opt => (opt.email && opt.email.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase())) || (opt.name && opt.name.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase()))).map((opt, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 600, color: "#0f172a" }}>{opt.email}</td>
                      <td style={{ padding: "12px 16px", fontSize: "13px", color: "#64748b" }}>{opt.name}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, assignedTo: opt.email })); setIsOwnerAdvSearchOpen(false); setOwnerAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for Industry */}
      {isIndustryAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Industry</h3>
              <button type="button" onClick={() => setIsIndustryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={industryAdvSearchTerm} onChange={(e) => setIndustryAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {industryOptions.filter(opt => opt?.toLowerCase().includes(industryAdvSearchTerm.toLowerCase())).map((opt, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, industry: opt })); setIsIndustryAdvSearchOpen(false); setIndustryAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for Market Segment */}
      {isMarketSegmentAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Market Segment</h3>
              <button type="button" onClick={() => setIsMarketSegmentAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={marketSegmentAdvSearchTerm} onChange={(e) => setMarketSegmentAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {marketSegmentOptions.filter(opt => opt?.toLowerCase().includes(marketSegmentAdvSearchTerm.toLowerCase())).map((opt, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, marketSegment: opt })); setIsMarketSegmentAdvSearchOpen(false); setMarketSegmentAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for State/Province */}
      {isStateAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: State/Province</h3>
              <button type="button" onClick={() => setIsStateAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={stateAdvSearchTerm} onChange={(e) => setStateAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {stateProvinceOptions.filter(opt => opt?.toLowerCase().includes(stateAdvSearchTerm.toLowerCase())).map((opt, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, stateProvince: opt })); setIsStateAdvSearchOpen(false); setStateAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for Country */}
      {isCountryAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Country</h3>
              <button type="button" onClick={() => setIsCountryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={countryAdvSearchTerm} onChange={(e) => setCountryAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {countryOptions.filter(opt => opt?.toLowerCase().includes(countryAdvSearchTerm.toLowerCase())).map((opt, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, country: opt, stateProvince: "" })); setIsCountryAdvSearchOpen(false); setCountryAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for Territory */}
      {isTerritoryAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Territory</h3>
              <button type="button" onClick={() => setIsTerritoryAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={territoryAdvSearchTerm} onChange={(e) => setTerritoryAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {territoryOptions.filter(opt => opt?.toLowerCase().includes(territoryAdvSearchTerm.toLowerCase())).map((opt, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, territory: opt })); setIsTerritoryAdvSearchOpen(false); setTerritoryAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Sub-Modal for Currency */}
      {isCurrencyAdvSearchOpen && (
        <div className="modal-overlay">
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>Advanced Search: Currency</h3>
              <button type="button" onClick={() => setIsCurrencyAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>×</button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input type="text" placeholder="Type to filter..." value={currencyAdvSearchTerm} onChange={(e) => setCurrencyAdvSearchTerm(e.target.value)} style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} />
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
                  {currencyOptions.filter(opt => opt?.toLowerCase().includes(currencyAdvSearchTerm.toLowerCase())).map((opt, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, currency: opt })); setIsCurrencyAdvSearchOpen(false); setCurrencyAdvSearchTerm(""); }} style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}>Select</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Advanced Search Sub-Modal for Company --- */}
      {isCompanyAdvSearchOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="form-section-card" style={{ width: "550px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                Advanced Search: Company
              </h3>
              <button type="button" onClick={() => setIsCompanyAdvSearchOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                ×
              </button>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input 
                type="text" 
                placeholder="Type to filter companies..." 
                value={companyAdvSearchTerm} 
                onChange={(e) => setCompanyAdvSearchTerm(e.target.value)} 
                style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px" }} 
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "280px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Company Name</th>
                    <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {companyOptions
                    .filter(opt => opt?.toLowerCase().includes(companyAdvSearchTerm.toLowerCase()))
                    .map((opt, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#0f172a" }}>{opt}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <button 
                            type="button"
                            onClick={() => { 
                              setFormData(prev => ({ ...prev, company: opt })); 
                              setIsCompanyAdvSearchOpen(false); 
                              setCompanyAdvSearchTerm(""); 
                            }}
                            style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                            onMouseEnter={(e) => e.target.style.background = "#087f5b"} onMouseLeave={(e) => e.target.style.background = "#099268"}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  {companyOptions.filter(opt => opt?.toLowerCase().includes(companyAdvSearchTerm.toLowerCase())).length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                        No companies match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </>
  );
}